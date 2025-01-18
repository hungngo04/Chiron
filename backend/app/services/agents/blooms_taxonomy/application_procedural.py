from typing import Literal

from app.core.settings import ModelSettings

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

class ApplicationProceduralAgent:
    model_settings = ModelSettings()

    def __init__(self, model = model_settings.application_procedural_model):
        self.llm = ChatOpenAI(model=model)
        self.system_prompt = (
            "You are the Application/Procedural Agent.\n"
            "You excel at step-by-step instructions, methods, demonstrations, or calculations.\n"
            "When faced with a how-to question, outline the procedure or solution step by step.\n"
            "Keep your explanations systematic and methodical."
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
                {"role": "assistant", "content": answer, "name": "application_procedural_agent"}
            ]},
            goto=END,
        )
