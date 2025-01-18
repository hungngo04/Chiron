from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class CreationSynthesisNode:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = (
            f"[Creation/Synthesis Node] Brainstorming or designing ideas for: '{user_query}'..."
        )
        return Command(
            update={
                "messages": [
                    {"role": "assistant", "content": answer, "name": "creation_synthesis"}
                ]
            },
            goto=END,
        )
