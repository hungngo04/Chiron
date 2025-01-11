from langchain_core.tools import tool

@tool
def lookup_knowledge(query: str) -> str:
    """
    Look up knowledge for a given query using the knowledge base.

    Args:
        query (str): The query to look up.

    Returns:
        str: The result from the knowledge base.
    """

    docs = retriever.query(query, k=2)
    return "\n\n".join([doc["page_content"] for doc in docs])
