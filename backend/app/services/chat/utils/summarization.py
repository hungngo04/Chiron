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

DEFAULT_SEMAPHORE_LIMIT = 3  # Default concurrency limit
semaphore = asyncio.Semaphore(DEFAULT_SEMAPHORE_LIMIT)


async def get_openai_limits():
    """Fetch OpenAI rate limits and adjust concurrency dynamically."""
    try:
        response = await asyncio.to_thread(client.models.list)
        if response:
            # Assume token limits per minute (TPM) are in the response headers
            rate_limits = response.get("rate_limits", {})
            max_tpm = rate_limits.get("gpt-4o", {}).get("tokens_per_minute", 30000)
            used_tpm = rate_limits.get("gpt-4o", {}).get("tokens_used", 0)

            remaining_tpm = max_tpm - used_tpm
            if remaining_tpm < 5000:
                new_limit = 1  # Slow down requests
            elif remaining_tpm < 10000:
                new_limit = 2  # Medium pace
            else:
                new_limit = DEFAULT_SEMAPHORE_LIMIT  # Full speed

            global semaphore
            semaphore = asyncio.Semaphore(new_limit)  # Adjust concurrency dynamically
            logging.info(f"Adjusted concurrency to {new_limit} based on remaining TPM.")
    except Exception as e:
        logging.warning(f"Failed to fetch OpenAI rate limits: {e}")


def truncate_text(text, max_length=4000):
    """Truncate text without cutting words abruptly."""
    if len(text) <= max_length:
        return text
    return text[:max_length].rsplit(" ", 1)[0]  # Ensures no words are cut


async def summarize_text(text: str, retries=5):
    """Summarize text with OpenAI API, handling rate limits dynamically."""
    for attempt in range(retries):
        async with semaphore:
            try:
                response = await asyncio.to_thread(
                    client.chat.completions.create,
                    model="gpt-4o",
                    messages=[
                        {"role": "system", "content": "You are an AI Teaching Assistant that summarizes student queries for the professor. Summarize this text concisely. If there are any mathematical expressions, format them using LaTeX notation. For inline math, use \\( and \\) delimiters. For block math, use \\[ and \\] delimiters. Additionally, if a student asks a coding-related question, you must generate and include relevant code snippets in properly formatted Markdown blocks."},
                        {"role": "user", "content": truncate_text(text)}
                    ],
                    temperature=0.7,
                    max_tokens=300,
                    timeout=30
                )
                return response.choices[0].message.content

            except RateLimitError as e:
                wait_time = 2 ** attempt  # Exponential backoff (2s → 4s → 8s…)
                logging.warning(f"Rate limit hit. Retrying in {wait_time}s. Error: {e}")
                await asyncio.sleep(wait_time)
                await get_openai_limits()  # Fetch new limits on retry

    raise RuntimeError("Max retries reached due to rate limit errors.")


async def recursive_summary(messages: List[dict], chunk_size=15):
    """Summarizes chat messages efficiently with rate-limit handling."""
    
    await get_openai_limits()  # Get real-time OpenAI limits before starting

    texts = [msg["text"] for msg in messages]
    embeddings = embedding_model.encode(texts, convert_to_tensor=False)

    num_clusters = max(1, len(messages) // chunk_size)
    clustering_model = KMeans(n_clusters=num_clusters, random_state=42, n_init="auto")
    clustering_model.fit(np.array(embeddings))

    grouped_messages = {i: [] for i in range(num_clusters)}
    for idx, label in enumerate(clustering_model.labels_):
        grouped_messages[label].append(messages[idx])

    # Batch summarization with dynamic rate-limit control
    summaries = await asyncio.gather(
        *[summarize_text(" ".join([msg["text"] for msg in cluster])) for cluster in grouped_messages.values()]
    )

    return summaries[0] if len(summaries) == 1 else await summarize_text(" ".join(summaries))
