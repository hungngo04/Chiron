from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class StudySkillsAgent:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = f"[Study Skills Node] Tips for: '{user_query}'..."
        return Command(
            update={
                "messages": [
                    {"role": "assistant", "content": answer, "name": "study_skills"}
                ]
            },
            goto=END,
        )
