from typing import Literal
from app.core.settings import ModelSettings

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

class FallbackAgent:
    model_settings = ModelSettings()

    def __init__(self, model = model_settings.fallback_model):
        self.llm = ChatOpenAI(model=model)
        self.system_prompt = (
            "You are the Fallback Agent.\n"
            "If the user query does not fit Bloom’s taxonomy categories (or is out-of-scope), you handle it.\n"
            "Provide a helpful response, or politely explain if the query is unanswerable or disallowed.\n"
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
                {"role": "assistant", "content": answer, "name": "fallback"}
            ]},
            goto=END,
        )
