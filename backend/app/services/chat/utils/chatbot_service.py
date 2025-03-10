import os
import uuid
import json
import logging
from dotenv import load_dotenv
from typing import List, Dict, Optional, Any, Set
from collections import defaultdict

from langchain_core.messages import AIMessage
from langgraph.store.memory import InMemoryStore

from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

class ChatService:
    """
    Service to handle chat responses using a provided graph application.
    """

    def __init__(self, app) -> None:
        """
        Initialize the ChatService with a given graph application.
        
        Args:
            app: The graph application instance to use for generating chat responses.
        """
        self.app = app

    def _collect_text_event(self, event: dict, seen_messages: Set) -> Optional[str]:
        """
        Collects text from the event's message.
        
        Args:
            event (dict): Event containing message data.
            seen_messages (set): Set of already seen message IDs.
        
        Returns:
            Optional[str]: The text message if new, else None.
        """
        message = event.get("messages")
        if not message:
            return None

        if isinstance(message, list):
            message = message[-1]  # Use the last message if a list

        return message.pretty_repr(html=False)

    def _collect_metadata_event(self, event: dict, seen_messages: Set) -> Optional[Dict[str, Optional[Any]]]:
        logger.info("Collecting metadata from event")

        if not isinstance(event, dict):
            logger.error(f"Expected event to be a dictionary, got: {type(event)}")
            return None

        message = event.get("messages")

        if not message:
            logger.error("No messages found in event.")
            return None
        if isinstance(message, list):
            message = message[-1]

        response_metadata = message.response_metadata

        if not response_metadata:
            logger.error("No response metadata found in event.")
            return None
        
        agent_name = response_metadata.get("agent_name", None)
        tool_results = response_metadata.get("tool_call_result", [])

        if not agent_name:
            logger.error("No agent name found in response metadata.")
            return None
        
        if not tool_results:
            logger.error("No tool results found in response metadata.")
            return None
        
        parsed_tool_results = []
        
        for result in tool_results:
            json_str = result.get("tool_results")

            if isinstance(json_str, str):
                try:
                    parsed_data = json.loads(json_str)
                    parsed_tool_results.append(parsed_data)
                except json.JSONDecodeError:
                    # print(f"Skipping invalid JSON: {json_str}")
                    parsed_tool_results.append(json_str)

        return {
            "agent_name": agent_name,
            "tool_results": parsed_tool_results
        }

    def _upload_debug_info(self, debug_info: Dict) -> None:
        """
        Placeholder for uploading debug information.
        
        Args:
            debug_info (Dict): Debug information to store.
        """
        logger.info("Uploading debug information to placeholder database...")
        # logger.info("Debug info: %s", debug_info)

    def _sanitize_response_text(self, response_text: str) -> str:
        """
        Remove tool call details and debug info from the response text.
        
        Args:
            response_text (str): Raw response text.
        
        Returns:
            str: Sanitized response text.
        """
        sanitized_text = response_text.split("================================== Ai Message ==================================")[-1]
        # TODO: Handle this properly
        if "Human Message" in sanitized_text:
            return ""
        return sanitized_text.strip()

    async def get_chat_response(self, request) -> Dict[str, Any]:
        """
        Generate a chatbot response based on the user's message.
        
        Args:
            request: An object containing the user's message, user_id, and thread_id.
        
        Returns:
            Dict[str, Any]: A dictionary with the response content, agent name, and tool results.
        """
        user_message = request.message
        user_id = request.user_id
        thread_id = request.thread_id
        class_id = request.class_id
        qdrant_collection_name = request.qdrant_collection_name
        topK = request.topK
        isInternetSearch = request.isInternetSearch

        if not user_message:
            logger.error("User message is empty")
            return {"content": "Invalid input. Please provide a valid message."}

        try:
            config = {
                "configurable": {
                    "student_id": "placeholder_student_id",
                    "qdrant_collection_name": qdrant_collection_name,
                    "thread_id": thread_id,
                    "class_id": class_id,
                    "top_k": topK,
                    "isInternetSearch": isInternetSearch
                }
            }

            seen_messages: Set = set()

            events = self.app.astream(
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
            agent_name = None
            tool_results = []

            async for event in events:
                text = self._collect_text_event(event, seen_messages)
                metadata = self._collect_metadata_event(event, seen_messages)

                if metadata:
                    agent_name = metadata.get('agent_name')
                    tool_results = metadata.get('tool_results')

                debug_info["tool_events"].append(event)
                if text:
                    all_text_parts.append(text)

            response_text = " ".join(all_text_parts)
            sanitized_text = self._sanitize_response_text(response_text)
            logger.info("Response generated successfully.")
            self._upload_debug_info(debug_info)

            parsed_tool_results = []
            if tool_results:
                for result_str in tool_results:
                    try:
                        parsed = json.loads(result_str)
                        parsed_tool_results.append(parsed)
                    except Exception:
                        parsed_tool_results.append(result_str)

            return {
                "content": sanitized_text if sanitized_text else "",
                "agent_name": agent_name,
                "tool_results": parsed_tool_results
            }

        except Exception as e:
            import traceback
            logger.error(f"Error generating chat response: {e}")
            logger.error(f"Traceback: {traceback.format_exc()}")
            return {"content": "An error occurred while generating a response."}
