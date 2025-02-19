import logging
from typing import List, Optional

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage, BaseMessage, SystemMessage
from langgraph.graph import MessagesState
from langchain_openai import ChatOpenAI

logger = logging.getLogger(__name__)

class BaseAgent:
    """
    A shared base class for all agents that interact with an LLM and may call tools.
    Provides reusable methods for preparing messages, invoking the LLM, and
    executing tool calls.
    """

    def __init__(self, 
                 model_name: str, 
                 available_tools: Optional[List] = None, 
                 system_prompt: str = "") -> None:
        """
        :param model_name: The name or path of the model to be used by ChatOpenAI.
        :param available_tools: An optional list of tools that may be bound to this agent.
        :param system_prompt: A system prompt to be prepended to the conversation.
        """
        self.model_name = model_name
        self.available_tools = available_tools if available_tools else []
        self.llm = ChatOpenAI(model=model_name)
        self.system_prompt = system_prompt

    def _prepare_messages(self, state: MessagesState) -> List[dict]:
        """
        Prepare the conversation messages for the LLM, including the system prompt
        and the latest user query.

        :param state: The current MessagesState from which to extract the user query.
        :return: A list of message dicts to be fed to the LLM.
        """
        logger.debug("Preparing messages for LLM.")

        return [
            {"role": "system", "content": self.system_prompt},
            {"role": "user", "content": state["messages"][-1].content}
        ]

    def _invoke_llm(self, messages: List[BaseMessage], is_tool_calls: bool) -> AIMessage:
        """
        Invoke the LLM with the given messages and return the AIMessage response.

        :param messages: A list of message dictionaries for the LLM.
        :return: An AIMessage containing the LLM's response and any tool calls.
        """
        logger.debug("Invoking LLM with provided messages.")

        if is_tool_calls:
            self.llm = self.llm.bind_tools(self.available_tools, tool_choice="any")
        else:
            self.llm = self.llm.bind_tools(self.available_tools)
        
        return self.llm.invoke(messages)

    def _execute_tool_calls(self, tool_calls: List[dict]) -> List[ToolMessage]:
        """
        Execute each tool call and gather the results as ToolMessages.

        :param tool_calls: A list of dictionaries describing the tool calls (name, args, id).
        :return: A list of ToolMessages containing the results of each tool invocation.
        """
        if not tool_calls:
            return []

        logger.info("Processing tool calls in BaseAgent.")
        tool_messages = []

        # tool_calls example:  [{'name': 'similarity_search_tool', 'args': {'query': 'proof by contrapositive', 'collect_name': 'test_docs'}, 'id': 'call_eZKNqNBpaKbYb3fdOGXi4iqk', 'type': 'tool_call'}]
        for call in tool_calls:
            tool_name = call.get('name')
            tool_args = call.get('args', {})
            tool_id = call.get('id')

            tool = next((t for t in self.available_tools if t.name == tool_name), None)
            if not tool:
                logger.error(f"Tool '{tool_name}' not found among the available tools.")
                continue
            
            logger.debug(f"Invoking tool '{tool_name}' with args: {tool_args}")
            try:
                tool_result = tool.invoke(tool_args) # tool_result is a list of strings
                print("------ Tool result aaaaa ------\n", tool_result)
                tool_message = ToolMessage(
                    content=tool_result,
                    tool_call_id=tool_id,
                    name=tool_name
                )

                # print("------ Tool message ------\n", tool_message) # content was converted to a string representation of a list of strings
                # print("------ Content as list: ------\n", tool_message.content)
                tool_messages.append(tool_message)
            except Exception as e:
                logger.exception(f"Error invoking tool '{tool_name}': {e}")

        return tool_messages
    
    def _remove_system_message(self, conversations: List) -> List:
        """
        Remove SystemMessage from current response to pass to another agents, making sure that other agents don't be confused

        :param conversations: A list of past conversations
        :return: A removed list of conversations
        """
        for i in range(len(conversations) - 1, -1, -1):
            if isinstance(conversations[i], SystemMessage):
                del conversations[i]
                break
        
        return conversations
    
    @staticmethod
    def _create_assistant_message(content: str, agent_name: str, tool_results: List[str]) -> dict:
        """
        Constructs a standardized assistant message dictionary with metadata.

        :param content: The content of the assistant's message.
        :param agent_name: The name of the agent handling the response.
        :param vector_search: The result from the vector search tool.
        :return: A dictionary representing the assistant message with metadata.
        """
        return {
            "role": "assistant",
            "content": content,
            "response_metadata": [
                {
                    "agent_name": agent_name,
                    "tool_call_result": [
                        {
                            "tool_results": tool_results,
                        }
                    ]
                }
            ]
        }
    