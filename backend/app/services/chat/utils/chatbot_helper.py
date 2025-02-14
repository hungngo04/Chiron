import logging
from typing import Dict, Optional

def collect_text_event(event: dict, seen_messages: set) -> Optional[str]:
    """
    Collect the text from the event's message, ensuring no duplicates.
    """
    message = event.get("messages")
    if not message:
        return None

    if isinstance(message, list):
        # If it's a list, take the last message
        message = message[-1]

    if message.id in seen_messages:
        return None  # Skip duplicate messages

    seen_messages.add(message.id)
    return message.pretty_repr(html=False)

def sanitize_response_text(response_text: str) -> str:
    """
    Remove extra debug/tool call details, leaving only the user-facing text.
    """
    sanitized_text = response_text.split("================================== Ai Message ==================================")[-1]
    return sanitized_text.strip()

def upload_debug_info(debug_info: Dict):
    """
    Placeholder function to upload debug information to a debug database.
    """
    logging.info("Uploading debug information to placeholder database...")
    logging.info(debug_info)
