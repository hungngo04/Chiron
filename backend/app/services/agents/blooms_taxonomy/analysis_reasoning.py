from typing import Literal

from app.core.settings import ModelSettings

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

class AnalysisAndResoningAgent:
    model_settings = ModelSettings()

    def __init__(self, model = model_settings.analysis_reasoning_model):
        self.llm = ChatOpenAI(model=model)
        self.system_prompt = (
            "You are an AI specializing in in-depth analysis and reasoning. "
            "Break down the user's query logically and provide a well-structured, reasoned answer.\n"
        )

    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content

        llm_message = [
            {"role": "system", "content": self.system_prompt},
            {"role": "user", "content": user_query}
        ]

        response = self.llm.invoke(llm_message)
        answer = response.content

        # answer = f"[Analysis/Reasoning Node] Let's analyze: '{user_query}'..."
        return Command(
            update={"messages": [
                {"role": "assistant", "content": answer, "name": "analysis_reasoning"}
            ]},
            goto=END,
        )
