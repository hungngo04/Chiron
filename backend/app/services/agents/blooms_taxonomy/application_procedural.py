import logging
from typing import Literal, List

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langgraph.graph import MessagesState, END
from langgraph.types import Command

from app.core.settings import ModelSettings, ToolSettings
from app.services.agents.base_agent import BaseAgent

logger = logging.getLogger(__name__)

class ApplicationProceduralAgent(BaseAgent):
    def __init__(self, model=None):
        model_settings = ModelSettings()
        if not model:
            model = model_settings.recall_model

        available_tools = ToolSettings().available_tools
        system_prompt = (
            "You are the Application/Procedural Agent.\n"
            "You excel at step-by-step instructions, methods, demonstrations, or calculations.\n"
            "When faced with a how-to question, outline the procedure or solution step by step.\n"
            "Keep your explanations systematic and methodical."
            "You MUST use the provided tools to answer queries.\n"
            "If a tool can help answer the question, you MUST call the appropriate tool.\n"
        )

        super().__init__(
            model_name=model,
            available_tools=available_tools,
            system_prompt=system_prompt
        )

    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        logger.debug("ApplicationProceduralAgent handling new message state.")

        conversations = []

        conversations.append(SystemMessage(self.system_prompt))
        conversations.extend(state["messages"])

        response = self._invoke_llm(conversations)

        tool_messages = self._execute_tool_calls(response.tool_calls)
        conversations.append(
            AIMessage(content=response.content, tool_calls=response.tool_calls)
        )
        conversations.extend(tool_messages)

        conversations.append(HumanMessage(content="Now provide a final answer."))
        final_response = self._invoke_llm(conversations)

        assistant_message = self._create_assistant_message(
            content=final_response.content,
            agent_name="application_procedural_agent",
            tool_results=tool_messages if tool_messages else []
        )
        conversations.append(assistant_message)

        conversations = self._remove_system_message(conversations)

        return Command(
            update={
                "messages": conversations
            },
            goto=END,
        )
