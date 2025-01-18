from typing import Literal
from app.core.settings import ModelSettings

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

class StudySkillsAgent:
    model_settings = ModelSettings()

    def __init__(self, model = model_settings.study_skills_model):
        self.llm = ChatOpenAI(model=model)
        self.system_prompt = (
            "You are the Study Skills Agent.\n"
            "You focus on providing study strategies, memorization tips, time management plans, and meta-learning advice.\n"
            "Tailor your advice to the user’s specific context if possible.\n"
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
                {"role": "assistant", "content": answer, "name": "evaluation_critique_agent"}
            ]},
            goto=END,
        )
