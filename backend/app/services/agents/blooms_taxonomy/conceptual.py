from typing import Literal

from app.core.settings import ModelSettings
from app.core.settings import ToolSettings

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

class ConceptualAgent:
    model_settings = ModelSettings()

    def __init__(self, model = model_settings.conceptual_model):
        self.available_tools = ToolSettings().available_tools
        self.llm = ChatOpenAI(model=model).bind_tools(self.available_tools)
        self.system_prompt = (
            "You are the Conceptual Clarification Agent.\n"
            "Your goal is to clarify deeper concepts, explain principles, compare related ideas, and provide context.\n"
            "Use more in-depth explanations than the Recall Agent.\n"
            "Focus on understanding and clarifying relationships, ideas, or terms."
        )

    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content

        llm_message = [
            {"role": "system", "content": self.system_prompt},
            {"role": "user", "content": user_query}
        ]

        response = self.llm.invoke(llm_message)
        answer = response.content

        return Command(
            update={"messages": [
                {"role": "assistant", "content": answer, "name": "conceptual_clarification"}
            ]},
            goto=END,
        )
