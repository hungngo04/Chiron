import logging
from typing import Literal, List

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage, SystemMessage
from langgraph.graph import MessagesState, END
from langgraph.types import Command

from app.core.settings import ModelSettings, ToolSettings
from app.services.agents.base_agent import BaseAgent

logger = logging.getLogger(__name__)

class FallbackAgent(BaseAgent):
    def __init__(self, model=None):
        model_settings = ModelSettings()
        if not model:
            model = model_settings.recall_model

        available_tools = ToolSettings().available_tools
        system_prompt = (
            "You are the Fallback Agent.\n"
            "If the user query does not fit Bloom’s taxonomy categories (or is out-of-scope), you handle it.\n"
        )

        super().__init__(
            model_name=model,
            available_tools=available_tools,
            system_prompt=system_prompt
        )

        self.conversations = [
            SystemMessage(content=system_prompt)
        ]

    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        logger.debug("FallbackAgent handling new message state.")

        new_messages = state["messages"][-1].content

        print("New msg: ", new_messages)

        self.conversations.append(new_messages)

        logger.debug("Conversation so far: %s", self.conversations)
        response = self._invoke_llm(self.conversations)

        tool_messages = self._execute_tool_calls(response.tool_calls)
        self.conversations.append(
            AIMessage(content=response.content, tool_calls=response.tool_calls)
        )
        self.conversations.extend(tool_messages)

        self.conversations.append(HumanMessage(content="Now provide a final answer."))
        final_response = self._invoke_llm(self.conversations)

        print("Debug final prompt: ", self.conversations)

        assistant_message = self._create_assistant_message(
            content=final_response.content,
            agent_name="fallback_agent",
            tool_results=tool_messages if tool_messages else []
        )
        self.conversations.append(assistant_message)

        return Command(
            update={
                "messages": self.conversations
            },
            goto=END,
        )
