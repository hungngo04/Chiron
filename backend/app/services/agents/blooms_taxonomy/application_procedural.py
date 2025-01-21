import logging
from typing import Literal, List

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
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

        messages = self._prepare_messages(state)
        logger.debug(f"Prepared messages for LLM: {messages}")

        response = self._invoke_llm(messages)
        logger.info(f"Initial LLM response content: {response.content}")
        logger.info(f"Initial LLM response tool calls: {response.tool_calls}")

        tool_messages = self._execute_tool_calls(response.tool_calls)
        
        if tool_messages:
            logger.debug(f"Tool messages generated: {tool_messages}")

            final_messages = [
                HumanMessage(content=self.system_prompt),
                HumanMessage(content=state["messages"][-1].content),
                AIMessage(content=response.content, tool_calls=response.tool_calls),
                *tool_messages,
                HumanMessage(content="Now please provide a concise, factual final answer.")
            ]
            final_response = self._invoke_llm(final_messages)
            logger.info(f"Final LLM response content: {final_response.content}")
            final_answer = final_response.content
        else:
            final_answer = response.content

        assistant_message = self._create_assistant_message(
            content=final_answer,
            agent_name="application_procedural_agent",
            tool_results=tool_messages if tool_messages else []
        )

        return Command(
            update={
                "messages": [assistant_message]
            },
            goto=END,
        )
