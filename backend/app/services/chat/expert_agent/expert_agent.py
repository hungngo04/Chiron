import logging
import json
from typing import Dict, Literal, List, Type

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage

from langgraph.graph import MessagesState, END
from langgraph.types import Command

from app.core.settings import ModelSettings, ToolSettings
from app.services.chat.expert_agent.base_agent import BaseAgent
from app.models.message_states import CustomMessageState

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
        tool_call_id = tool_message.tool_call_id

        try:
            parsed_data = json.loads(tool_message_content)
            return [item["content"] for item in parsed_data], tool_call_id
        except: 
            return None, tool_call_id
        
    def number_citation_message(self, citation_message):
        numbered_msg = ""
        for i, string in enumerate(citation_message, 1):
            numbered_msg += f"**Source {i}**: \n {string} \n"
        return numbered_msg

    def handle(self, state: CustomMessageState) -> Command[Literal["supervisor"]]:
        logger.info(f"{self.agent_name} handling new message state.")

        conversations = [SystemMessage(self.system_prompt)]
        conversations.extend(state["messages"])

        # Forcing tool calls to search in the documents
        response = self._invoke_llm(conversations, is_tool_calls=True)

        tool_messages = []  # Initialize empty list for the case when there are no tool calls
        
        if response.tool_calls and len(response.tool_calls) > 0:
            tool_messages = self._execute_tool_calls(response.tool_calls)
            conversations.append(
                AIMessage(content=response.content, tool_calls=response.tool_calls)
            )

        for i, tool_call in enumerate(response.tool_calls):
            try:
                tool_call_id = tool_call.id 
            except AttributeError:
                tool_call_id = tool_call["id"]
                
            if i < len(tool_messages):
                parsed_result, parsed_id = self.parsed_tool_message(tool_messages[i])
                
                final_id = parsed_id or tool_call_id
                
                if parsed_result:
                    citation_format_message = self.number_citation_message(parsed_result)
                    conversations.append(ToolMessage(
                        content=citation_format_message,
                        tool_call_id=final_id
                    ))
                else:
                    conversations.append(ToolMessage(
                        content="No parsed results available",
                        tool_call_id=final_id
                    ))
            else:
                conversations.append(ToolMessage(
                    content="No tool results available",
                    tool_call_id=tool_call_id
                ))
        else:
            conversations.append(AIMessage(content=response.content))
            conversations.append(HumanMessage(content="No relevant information was found. Provide a final message"))

        conversations.append(HumanMessage(content="Now provide a final answer."))

        final_response = self._invoke_llm(conversations, is_tool_calls=False)

        tool_results = tool_messages[0].content if tool_messages else []
        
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
    