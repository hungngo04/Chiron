from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class ApplicationProceduralAgent:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = f"[Application/Procedural Node] Step-by-step for: '{user_query}'..."
        return Command(
            update={"messages": [
                {"role": "assistant", "content": answer, "name": "application_procedural"}
            ]},
            goto=END,
        )
