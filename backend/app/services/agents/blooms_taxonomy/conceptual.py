from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class ConceptualAgent:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = f"[Conceptual Clarification Node] Breaking down your question: '{user_query}'..."
        return Command(
            update={"messages": [
                {"role": "assistant", "content": answer, "name": "conceptual_clarification"}
            ]},
            goto=END,
        )
