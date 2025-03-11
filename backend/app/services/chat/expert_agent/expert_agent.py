import logging
import json
import asyncio
from typing import Literal

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage

from langgraph.graph import END
from langgraph.types import Command
from langchain_core.runnables import RunnableConfig

from app.core.settings import ModelSettings, ToolSettings
from app.services.chat.expert_agent.base_agent import BaseAgent
from app.models.message_states import CustomMessageState
from app.routers.db.mongodb.class_routes import read_class
from app.routers.db.mongodb.chat_routes import read_chat

logger = logging.getLogger(__name__)

class ExpertAgent(BaseAgent):
    """
    Generic expert agent that initializes dynamically with a unique system prompt.
    """
    def __init__(self, agent_name: str, system_prompt: str, model=None):
        model_settings = ModelSettings()
        if not model:
            model = model_settings.default_model

        available_tools = ToolSettings().available_tools

        self.agent_name = agent_name
        self.system_prompt = system_prompt

        super().__init__(
            model_name=model,
            available_tools=available_tools,
            system_prompt=system_prompt
        )

    def update_system_prompt(self, new_prompt: str):
        """
        Dynamically updates the system prompt for this agent.
        """
        logger.info(f"Updating system prompt for agent '{self.agent_name}'")
        self.system_prompt = new_prompt

    def parsed_tool_message(self, tool_message):
        tool_message_content = tool_message.content
        tool_name = tool_message.name if tool_message.name else ""
        tool_call_id = tool_message.tool_call_id

        if tool_name == "similarity_search_tool":
            try:
                parsed_data = json.loads(tool_message_content)
                return [item["content"] for item in parsed_data], tool_call_id, tool_name
            except: 
                return "No tool results available", tool_call_id, tool_name
        elif tool_name == "get_class_information_tool":
            return tool_message_content, tool_call_id, tool_name
        
    def number_citation_message(self, citation_message):
        if citation_message == "No tool results available":
            return "No tool results available"

        numbered_msg = ""
        for i, string in enumerate(citation_message, 1):
            numbered_msg += f"**Source {i}**: \n {string} \n"
        return numbered_msg

    async def handle(self, state: CustomMessageState, config: RunnableConfig) -> Command[Literal["supervisor"]]:
        logger.info(f"{self.agent_name} ..")

        # Clean the metadata in the message history
        if len(state["messages"]) > 1:
            last_ai_message = state["messages"][-2]
            print("\nLAST AI MESSAGE\n", last_ai_message)
            if hasattr(last_ai_message, "content"):
                state["messages"][-2] = {"role": "assistant", "content": last_ai_message.content}

        conversations = [SystemMessage(self.system_prompt)]
        conversations.extend(state["messages"])

        # Forcing tool calls to search in the documents
        response = await self._invoke_llm(conversations, is_tool_calls=True)

        tool_messages = []
        
        if hasattr(response, 'tool_calls') and response.tool_calls and len(response.tool_calls) > 0:
            tool_messages_coroutine = self._execute_tool_calls(response.tool_calls)
            tool_messages = await tool_messages_coroutine
            
            conversations.append(
                AIMessage(content=response.content, tool_calls=response.tool_calls)
            )

            # Make sure we have tool messages for each tool call
            for i, tool_call in enumerate(response.tool_calls):
                if i < len(tool_messages):
                    parsed_tool_message, tool_call_id, tool_name = self.parsed_tool_message(tool_messages[i])
                    
                    if (tool_name == "similarity_search_tool"):
                        citation_format_message = self.number_citation_message(parsed_tool_message)

                        formated_tool_message = ToolMessage(
                            content=citation_format_message,
                            tool_call_id=tool_call_id
                        )
                        conversations.append(formated_tool_message)
                    else:
                        formated_tool_message = ToolMessage(
                            content=parsed_tool_message,
                            tool_call_id=tool_call_id
                        )
                        conversations.append(formated_tool_message)
                else:
                    # Add an empty response for this tool call
                    conversations.append(ToolMessage(
                        content="No tool results available",
                        tool_call_id=tool_call.id
                    ))
        else:
            # No tool calls were made
            conversations.append(AIMessage(content=response.content))
            conversations.append(HumanMessage(content="No relevant information was found. Provide a final message"))

        conversations.append(HumanMessage(content="Now provide a final answer."))

        print("\n=== Current convo:\n", conversations)

        final_response = await self._invoke_llm(conversations, is_tool_calls=False)

        # Use tool_results only if tool_messages exists and has elements
        tool_results = tool_messages[0].content if tool_messages and len(tool_messages) > 0 else []
        
        assistant_message = self._create_assistant_message(
            content=final_response.content,
            agent_name=self.agent_name,
            tool_results=tool_results
        )
        conversations.append(assistant_message)

        conversations = self._remove_system_message(conversations)

        regeneration_attempts = state.get("regeneration_attempts", 0)

        if self.agent_name in ["creation_synthesis_agent"]: 
            goto = END # TODO - Hung: Handle the evaluator - Currently it is too strict, so we'll just skip it
        else:
            goto = END

        return Command(
            update={
                "messages": conversations, 
                "previous_agent": self.agent_name,
                "regeneration_attempts": regeneration_attempts
            },
            goto=goto
        )
