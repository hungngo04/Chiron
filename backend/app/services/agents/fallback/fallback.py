from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class FallbackAgent:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = f"[Fallback Node] This is a fallback state'{user_query}'..."
        return Command(
            update={
                "messages": [
                    {"role": "assistant", "content": answer, "name": "fallback"}
                ]
            },
            goto=END,
        )
