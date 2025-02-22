from langgraph.graph import MessagesState
from typing import Literal
from pydantic import BaseModel, Field

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langchain_core.messages import HumanMessage
from langgraph.types import Command

from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY, ModelSettings
from app.models.message_states import CustomMessageState

class HintResponse(BaseModel):
    is_hint_only: bool = Field(description="Does this answer provide only vague hints or suggestions without directly answering the question?")

class HintOnlyEvaluator:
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
            "You are an evaluator agent tasked with evaluating the answer provided by the expert agent based on this criteria:"
            "Does this answer provide only hints/steps or suggestions without directly solving the problem for the student?"
            "Return 1 if it does, 0 if it doesn't:\n"
            "No extra text or explanation."
        )

    def route(self, state: CustomMessageState):
        """
        Reads the conversation so far (state), uses the LLM to choose the next worker,
        and returns a Command that either goes to that worker or ends the flow.
        """
        last_msg = state["messages"][-1].content

        messages = [
            ("system", self.system_prompt),
            ("human", last_msg)
        ]

        # Invoke the LLM with the required structured output
        response = self.llm.with_structured_output(HintResponse).invoke(messages)

        regeneration_attempts = state["regeneration_attempts"]

        is_hint_only = response.is_hint_only

        goto = END
        if not is_hint_only and regeneration_attempts <= 3:
            goto = state["previous_agent"]
            state["messages"].append(HumanMessage(content="The previous answer provided a direct answer. Please provide only hints or suggestions."))
            regeneration_attempts += 1

        return Command(
            update={
                "messages": state["messages"],
                "previous_agent": state["previous_agent"],
                "regeneration_attempts": regeneration_attempts
            },
            goto=goto
        )
