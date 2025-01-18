from typing import Literal

from langgraph.graph import MessagesState, END
from langgraph.types import Command

class AnalysisAndResoningAgent:
    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content
        answer = f"[Analysis/Reasoning Node] Let's analyze: '{user_query}'..."
        return Command(
            update={"messages": [
                {"role": "assistant", "content": answer, "name": "analysis_reasoning"}
            ]},
            goto=END,
        )
