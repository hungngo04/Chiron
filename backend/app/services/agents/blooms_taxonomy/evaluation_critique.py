from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class EvaluationCritiqueAgent:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = f"[Evaluation/Critique Node] Evaluating: '{user_query}'..."
        return Command(
            update={
                "messages": [
                    {"role": "assistant", "content": answer, "name": "evaluation_critique"}
                ]
            },
            goto=END,
        )
