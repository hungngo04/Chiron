import asyncio
import logging
import numpy as np
from openai import OpenAI, RateLimitError
from typing import List
from sentence_transformers import SentenceTransformer
from sklearn.cluster import KMeans
from app.core.settings import OPENAI_API_KEY

# Suppress OpenAI SDK info logs
logging.getLogger("openai").setLevel(logging.WARNING)

client = OpenAI(api_key=OPENAI_API_KEY)
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

DEFAULT_SEMAPHORE_LIMIT = 3
semaphore = asyncio.Semaphore(DEFAULT_SEMAPHORE_LIMIT)


async def get_openai_limits():
    """Fetch OpenAI rate limits and adjust concurrency dynamically."""
    try:
        response = await asyncio.to_thread(client.models.list)
        if response:
            rate_limits = response.get("rate_limits", {})
            max_tpm = rate_limits.get("gpt-4o", {}).get("tokens_per_minute", 30000)
            used_tpm = rate_limits.get("gpt-4o", {}).get("tokens_used", 0)

            remaining_tpm = max_tpm - used_tpm
            new_limit = 1 if remaining_tpm < 5000 else 2 if remaining_tpm < 10000 else DEFAULT_SEMAPHORE_LIMIT

            global semaphore
            semaphore = asyncio.Semaphore(new_limit)
            logging.info(f"Adjusted concurrency to {new_limit} based on remaining TPM.")
    except Exception as e:
        logging.warning(f"Failed to fetch OpenAI rate limits: {e}")


def truncate_text(text, max_length=4000):
    """Truncate text without cutting words abruptly."""
    return text if len(text) <= max_length else text[:max_length].rsplit(" ", 1)[0]


def split_text_into_chunks(text: str, max_chunk_size: int = 1000) -> List[str]:
    """Split text into smaller chunks to handle long token sequences."""
    words = text.split()
    chunks = []
    current_chunk = []
    current_length = 0
    for word in words:
        if current_length + len(word) + 1 > max_chunk_size:
            chunks.append(" ".join(current_chunk))
            current_chunk = [word]
            current_length = len(word)
        else:
            current_chunk.append(word)
            current_length += len(word) + 1
    if current_chunk:
        chunks.append(" ".join(current_chunk))
    return chunks


async def summarize_text(text: str, retries=5):
    """Summarize text with OpenAI API, handling rate limits dynamically."""
    chunks = split_text_into_chunks(text)
    summaries = []
    for chunk in chunks:
        for attempt in range(retries):
            async with semaphore:
                try:
                    response = await asyncio.to_thread(
                        client.chat.completions.create,
                        model="gpt-4o",  # Use GPT-4 if available
                        messages=[
                            {
                                "role": "system",
                                "content": (
                                    "You are an agent that summarizes the conversation between a student and a chatbot for a professor on a high level.\n"
                                    "Follow these rules:\n"
                                    "- Only provide the most essential points—focus on the key ideas (high level overview). Strictly limit your summary to no more than 8 sentences.\n" 
                                    "- If there are any mathematical expressions, format them using LaTeX notation.\n" 
                                    "- For inline math, use \( and \) delimiters. For block math, use \[ and \] delimiters.\n"
                                    "- If code snippets appear, convert them into short textual descriptions without reproducing the full code. Do not exceed the 8-sentence limit, and do not include additional commentary beyond these instructions.\n"
                                ),
                            }, 
                            {
                                "role": "user",
                                "content": truncate_text(chunk),
                            },
                        ],
                        temperature=0.7,
                        max_tokens=300,
                        timeout=30,
                    )
                    summaries.append(response.choices[0].message.content)
                    break

                except RateLimitError as e:
                    wait_time = 2 ** attempt
                    logging.warning(f"Rate limit hit. Retrying in {wait_time}s. Error: {e}")
                    await asyncio.sleep(wait_time)
                    await get_openai_limits()

    if not summaries:
        raise RuntimeError("Max retries reached due to rate limit errors.")

    return " ".join(summaries)


async def recursive_summary(messages: List[dict], chunk_size=15):
    """Summarizes chat messages efficiently with rate-limit handling."""
    
    await get_openai_limits()

    texts = [msg["text"] for msg in messages]
    embeddings = embedding_model.encode(texts, convert_to_tensor=False)

    num_clusters = max(1, len(messages) // chunk_size)
    clustering_model = KMeans(n_clusters=num_clusters, random_state=42, n_init="auto")
    clustering_model.fit(np.array(embeddings))

    grouped_messages = {i: [] for i in range(num_clusters)}
    for idx, label in enumerate(clustering_model.labels_):
        grouped_messages[label].append(messages[idx])

    summaries = await asyncio.gather(
        *[summarize_text(" ".join([msg["text"] for msg in cluster])) for cluster in grouped_messages.values()]
    )

    return summaries[0] if len(summaries) == 1 else await summarize_text(" ".join(summaries))


async def filter_top_questions(questions: List[str], top_n: int) -> List[str]:
    """
    Use OpenAI's API to filter and return the top N most essential questions from a list.
    """
    try:
        # Build an explicit user prompt that clearly states the instructions
        questions_str = "\n".join(questions)
        user_prompt = (
            f"Please review the following questions and rank them in order of importance or relevance "
            f"to the conversation. Then return only the top {top_n} questions in an enumerated list, "
            f"without providing any additional commentary.\n\n"
            f"{questions_str}"
        )
        
        # Create the chat completion request
        response = await asyncio.to_thread(
            client.chat.completions.create,
            model="gpt-3.5-turbo",  # or "gpt-4" if available
            messages=[
                {
                    "role": "system", 
                    "content": (
                        "You are an AI assistant that ranks questions by their importance or relevance. "
                        "You should provide only the top questions in a simple enumerated list, "
                        "with no additional commentary."
                    )
                },
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.8,
            max_tokens=150,
            timeout=30
        )
        
        # Print or log the raw response for debugging
        print(response)

        # Split the model's output by lines and take the top_n items
        ranked_questions = response.choices[0].message.content.split("\n")
        return [q.strip() for q in ranked_questions if q.strip()][:top_n]

    except Exception as e:
        logging.warning(f"Failed to rank questions using OpenAI API: {e}")
        # Fallback to a simple heuristic if API call fails (e.g., pick the longest questions)
        sorted_questions = sorted(questions, key=len, reverse=True)
        return sorted_questions[:top_n]
    