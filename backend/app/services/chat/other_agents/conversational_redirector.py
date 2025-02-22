from langgraph.graph import MessagesState
from typing import Literal
from pydantic import BaseModel, Field

from langchain_core.messages import SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY, ModelSettings
from app.models.message_states import CustomMessageState

class RedirectResponse(BaseModel):
    continue_conversation: bool = Field(description="Has the user's question been fully answered or resolved?")

class ConversationalRedirector:
    """
    A class-based supervisor that:
      1. Categorizes the student's question into one of the workers.
      2. Routes to that worker.
      3. Decides when the conversation can finish. - not available
    """
    def __init__(self, model="gpt-4o-mini"):
        model_settings = ModelSettings()
        self.llm = ChatOpenAI(model=model_settings.supervisor_model)
        self.system_prompt = (
            "You are a redirector agent. Your job is to examine the conversation so far "
            "and decide if the user's question has been fully answered or resolved.\n\n"
            "If everything is complete (the final answer or conclusion has been provided), "
            "return '1'.\n"
            "If more user interaction or additional steps are still needed, return '0'.\n\n"
            "Return only a single digit (1 or 0) with no extra text or explanation."
        )

    def route(self, state: CustomMessageState):
        """
        Reads the conversation so far (state), uses the LLM to choose the next worker,
        and returns a Command that either goes to that worker or ends the flow.
        """
        conversation_history = "\n".join([msg.content for msg in state["messages"]])

        messages = [
            ("system", self.system_prompt),
            ("human", f"Conversation history:\n{conversation_history}")
        ]

        # Invoke the LLM with the required structured output
        response = self.llm.with_structured_output(RedirectResponse).invoke(messages)

        is_continue_conversation = response.continue_conversation

        if is_continue_conversation:
            goto = "human"
        else:
            goto = END 

        return Command(
            update={
                "messages": state["messages"],
                "previous_agent": state["previous_agent"]
            },
            goto=goto
        )
        