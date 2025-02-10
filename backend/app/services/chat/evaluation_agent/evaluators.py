from langgraph.graph import MessagesState
from typing import Literal
from pydantic import BaseModel, Field

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY, ModelSettings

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
            "Does this answer provide only vague hints or suggestions without directly answering the question"
            "Return 1 if it does, 0 if it doesn't:\n"
            "No extra text or explanation."
        )

    def route(self, state: MessagesState):
        """
        Reads the conversation so far (state), uses the LLM to choose the next worker,
        and returns a Command that either goes to that worker or ends the flow.
        """
        last_msg = state["messages"][-1].content

        # Invoke the LLM with the required structured output
        response = self.llm.with_structured_output(HintResponse).invoke(last_msg)

        is_hint_only = response.is_hint_only

        if is_hint_only:
            goto = "FINISH"
        else:
            goto = "supervisor" 

        return Command(goto=goto)
