from typing import Literal
from app.core.settings import ModelSettings

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

class CreationSynthesisNode:
    model_settings = ModelSettings()

    def __init__(self, model = model_settings.creation_synthesis_model):
        self.llm = ChatOpenAI(model=model)
        self.system_prompt = (
            "You are the Creation/Synthesis Agent.\n"
            "You specialize in brainstorming, designing projects, generating new ideas, and synthesizing multiple concepts into something novel.\n"
            "Feel free to propose creative solutions, scenarios, or outlines.\n"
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
                {"role": "assistant", "content": answer, "name": "creation_synthesis_agent"}
            ]},
            goto=END,
        )
