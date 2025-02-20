import openai
from typing import List
from sentence_transformers import SentenceTransformer
from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY, ModelSettings

openai.api_key = OPENAI_API_KEY
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")  # Small but efficient transformer model

async def summarize_text(text: str):
    response = openai.ChatCompletion.create(
        model="gpt-4",
        messages=[{"role": "system", "content": "Summarize this text concisely:"},
                  {"role": "user", "content": text}]
    )
    return response["choices"][0]["message"]["content"]

async def recursive_summary(messages: List[dict], chunk_size=5):
    """
    Recursively summarizes chat messages using embeddings to maintain key details.
    - `messages`: list of message dicts.
    - `chunk_size`: optimal chunk size for processing.
    """

    # Step 1: Convert messages to embeddings
    texts = [msg["text"] for msg in messages]
    embeddings = embedding_model.encode(texts, convert_to_tensor=True)

    # Step 2: Identify semantically similar messages (to prevent duplicate summarization)
    from sklearn.cluster import KMeans
    num_clusters = max(1, len(messages) // chunk_size)
    clustering_model = KMeans(n_clusters=num_clusters, random_state=42)
    clustering_model.fit(embeddings.cpu().numpy())
    
    grouped_messages = {i: [] for i in range(num_clusters)}
    for idx, label in enumerate(clustering_model.labels_):
        grouped_messages[label].append(messages[idx])

    summaries = []
    
    # Step 3: Summarize each cluster
    for cluster in grouped_messages.values():
        chunk = " ".join([msg["text"] for msg in cluster])
        summary = await summarize_text(chunk)
        summaries.append(summary)

    # Step 4: If there are multiple clusters, summarize again
    final_summary = await summarize_text(" ".join(summaries)) if len(summaries) > 1 else summaries[0]

    return final_summary
