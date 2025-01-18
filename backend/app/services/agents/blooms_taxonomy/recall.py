from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class RecallKnowledgeAgent:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = (
            f"[Recall Node] I received your question: '{user_query}'\n"
            "Here's a short factual response..."
        )
        return Command(
            update={
                "messages": [
                    {"role": "assistant", "content": answer, "name": "recall_basic_knowledge"}
                ]
            },
            goto=END,
        )
