import logging
from typing import Dict, Literal, List, Type

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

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

    def handle(self, state: CustomMessageState) -> Command[Literal["supervisor"]]:
        logger.debug(f"{self.agent_name} handling new message state.")

        conversations = [SystemMessage(self.system_prompt)]

        conversations.extend(state["messages"])

        # Forcing tool calls to search in the documents
        response = self._invoke_llm(conversations, is_tool_calls=True)

        tool_messages = self._execute_tool_calls(response.tool_calls)

        # print("------ Tool messages content in expert agent------\n", tool_messages[0].content)
        # print("------ Tool messages content passing into AIMessage ------\n", response.tool_calls)

        conversations.append(
            AIMessage(content=response.content, tool_calls=response.tool_calls)
        )

        print("------ Tool messages content in expert agent------\n", tool_messages)

        conversations.extend(tool_messages)

        conversations.append(HumanMessage(content="Now provide a final answer."))

        final_response = self._invoke_llm(conversations, is_tool_calls=False)

        # TODO: Modify the tool_results later to support multiple tool calls
        assistant_message = self._create_assistant_message(
            content=final_response.content,
            agent_name=self.agent_name,
            tool_results=tool_messages[0].content if tool_messages else [] # this is a list of strings
        )
        conversations.append(assistant_message)

        print("------ Conversations ------\n", conversations)
        # for message in conversations:
            # print(message + "\n")

        conversations = self._remove_system_message(conversations)

        if self.agent_name == "application_procedural_agent" or self.agent_name == "analysis_reasoning_agent":
            goto = "hint_only_evaluator"
        else:
            goto = END

        return Command(
            update={
                "messages": conversations, 
                "previous_agent": self.agent_name
            },
            goto=goto # TODO - Hung: Return to END for now. Later, define a clear node to return to.
        )
