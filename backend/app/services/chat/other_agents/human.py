from typing import Literal

from langgraph.graph import MessagesState
from langgraph.types import Command, interrupt

from app.models.message_states import CustomMessageState

def human_node(state: CustomMessageState) -> Command[Literal["analysis_reasoning_agent", "application_procedural_agent"]]:
    """A node for collecting user input."""

    user_input = interrupt(value="Ready for user input.")

    print("------ State in human node ------\n", state)

    previous_agent = state["previous_agent"]

    print("------ Previous agent from human node ------\n", previous_agent)

    return Command(
        update={
            "messages": [
                {
                    "role": "human",
                    "content": user_input,
                }
            ]
        },
        goto=previous_agent,
    )
