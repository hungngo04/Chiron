import os
import uuid
import logging
from dotenv import load_dotenv
from typing import List, Dict, Optional
from collections import defaultdict

from app.services.graph import app
from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY

from langchain_core.messages import HumanMessage, AIMessage

import uuid

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s') 

# Helper function to collect event messages
def _collect_text_event(event: dict, seen_messages: set) -> Optional[str]:
    """
    Collect the text from the event's message.

    Args:
        event (dict): Event containing message data.
        seen_messages (set): Set of already seen message IDs.

    Returns:
        Optional[str]: The collected text message, if new.
    """
    message = event.get("messages")
    if not message:
        return None

    if isinstance(message, list):
        message = message[-1]  # Take the last message if list

    return message.pretty_repr(html=False)

def _collect_metadata_event(event: dict, seen_messages: set) -> Optional[Dict[str, Optional[str]]]:
    """
    Collect the metadata from the event's message. Metadata contains agent_name and tool_results.

    Args:
        event (dict): Event containing message data.
        seen_messages (set): Set of already seen message IDs.

    Returns:
        Optional[Dict[str, Optional[str]]]: The collected metadata, if new.
    """
    logging.info("Collecting metadata from event")
    if not isinstance(event, dict):
        logging.error(f"Expected event to be a dictionary, got: {type(event)}")
        return None

    message = event.get("messages")
    if not message:
        logging.error("No messages found in event.")
        return None

    if isinstance(message, list):
        message = message[-1]  # Take the last message if it's a list

    if not hasattr(message, 'id'):
        logging.error(f"Message object does not have an 'id': {message}")
        return None

    # Extract metadata
    response_metadata = message.additional_kwargs.get('response_metadata', [])
    agent_name = None
    tool_results = []

    if isinstance(response_metadata, list) and len(response_metadata) > 0:
        agent_name = response_metadata[0].get('agent_name', None)

        # Safely extract tool_call_result
        tool_call_result = response_metadata[0].get('tool_call_result', [])
        if isinstance(tool_call_result, list) and len(tool_call_result) > 0:
            first_tool_call = tool_call_result[0]
            tool_results = first_tool_call.get('tool_results', [])
            if not isinstance(tool_results, list):
                logging.warning(f"Invalid tool_results format: {tool_results}")
                tool_results = []  # Fallback to an empty list

    return {
        "agent_name": agent_name,
        "tool_results": tool_results,
    }

# TODO: Upload debug information to the debug database
def _upload_debug_info(debug_info: Dict):
    """
    Placeholder function to upload debug information to a debug database.

    Args:
        debug_info (Dict): Debug information to store.
    """
    logging.info("Uploading debug information to placeholder database...")
    logging.info("Debug info: %s", debug_info)

def _sanitize_response_text(response_text: str) -> str:
    """
    Clean up the response text by removing tool call details and debug information.

    Args:
        response_text (str): Raw response text containing tool call details.

    Returns:
        str: Sanitized response text for user display.
    """
    # Remove sections like "Tool Calls" and "Tool Message"
    sanitized_text = response_text.split("================================== Ai Message ==================================")[-1]
    sanitized_text = sanitized_text.strip()
    return sanitized_text

async def get_chat_response(request):
    """
    Generate a chatbot response based on the user's message.

    Args:
        request: Incoming user request object with a message attribute.

    Returns:
        str: The chatbot's response.
    """

    user_message = request.message
    if not user_message:
        logging.error("User message is empty")
        return "Invalid input. Please provide a valid message."

    try:
        # TODO - Hung: Implement actual chat creation feature to stop generating new thread_id for every new message
        # thread_id = str(uuid.uuid4())
        thread_id = "abc12345"

        config = {
            "configurable": {
                "student_id": "3442 587242",
                "thread_id": thread_id,
            }
        }

        print("==== State history ====\n", list(app.get_state_history(config)))

        seen_messages = set()
        events = app.stream(
            {"messages": ("user", user_message)},
            config,
            stream_mode="values"
        )

        all_text_parts = []
        debug_info = {
            "tool_events": [],
            "user_message": user_message,
            "response_thread_id": thread_id
        }
        for event in events:
            text = _collect_text_event(event, seen_messages)
            metadata = _collect_metadata_event(event, seen_messages)

            if (metadata):
                agent_name = metadata.get('agent_name')
                tool_results = metadata.get('tool_results')

            debug_info["tool_events"].append(event)
            if text:
                all_text_parts.append(text)

        response_text = " ".join(all_text_parts)
        sanitized_text = _sanitize_response_text(response_text)
        logging.info("Response generated successfully.")
        _upload_debug_info(debug_info)

        return {
            "content": sanitized_text if sanitized_text else "No response generated.",
            "agent_name": agent_name,
            "tool_results": tool_results
        }

    except Exception as e:
        logging.error(f"Error generating chat response: {e}")
        return "An error occurred while generating a response."
