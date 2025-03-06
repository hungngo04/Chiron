import logging
from typing import Literal
from typing_extensions import TypedDict

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command
from langchain_core.runnables import RunnableConfig
from langchain_core.messages import AIMessage

from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY, ModelSettings
from app.models.message_states import CustomMessageState

logger = logging.getLogger(__name__)

members = [
    "recall_basic_knowledge_agent",
    "conceptual_clarification_agent",
    "application_procedural_agent",
    "analysis_reasoning_agent",
    "evaluation_critique_agent",
    "creation_synthesis_agent",
    "study_skills_agent",
]

class RouterOutput(TypedDict):
    """Worker to route to next. If no further work is needed, route to FINISH."""
    next: Literal["recall_basic_knowledge_agent", "conceptual_clarification_agent", 
                  "application_procedural_agent", "analysis_reasoning_agent", 
                  "evaluation_critique_agent", "creation_synthesis_agent", 
                  "study_skills_agent"]

class SupervisorAgent:
    """
    A class-based supervisor that:
      1. Categorizes the student's question into one of the workers.
      2. Routes to that worker.
      3. Decides when the conversation can finish. - not available
    """
    def __init__(self, model):
        model_settings = ModelSettings()
        self.llm = ChatOpenAI(model=model_settings.supervisor_model)
        self.members = members
        self.system_prompt = (
            "You are a supervisor tasked with managing a conversation between the "
            f"following workers: {members}. Each worker corresponds to exactly one Bloom-like category.\n\n"
            "Given the following user request, choose the single best worker using these priority rules:\n"
            "1) recall_basic_knowledge: Short, factual queries (definitions, quick facts).\n"
            "2) conceptual_clarification: More in-depth conceptual explanations or comparisons.\n"
            "3) application_procedural: Step-by-step procedures, calculations, or demonstrations.\n"
            "4) analysis_reasoning: Breaking down a complex problem, comparing/contrasting ideas.\n"
            "5) evaluation_critique: Judging, assessing methods, critiquing positions or sources.\n"
            "6) creation_synthesis: Brainstorming, designing projects, generating new ideas.\n"
            "7) study_skills: Advice on study methods, memorization, self-assessment strategies.\n"
        )

    def route(self, state: CustomMessageState, config: RunnableConfig):
        """
        Reads the conversation so far (state), uses the LLM to choose the next worker,
        and returns a Command that either goes to that worker or ends the flow.
        """
        # Combine our system prompt with the conversation
        recent_messages = state["messages"][-3:] if len(state["messages"]) > 3 else state["messages"]
        messages = [
            {"role": "system", "content": self.system_prompt},
            *recent_messages
        ]

        # Invoke the LLM with the required structured output
        try:
            response = self.llm.with_structured_output(RouterOutput).invoke(messages)
        except Exception as e:
            logger.debug(f"Error invoking LLM: {e}")
            state["messages"].append(AIMessage(content="Something went wrong! Please create a new chat"))
            goto = END 

        if not response.get("next"):
            state["messages"].append(AIMessage(content="Sorry this is out of my scope. Plese contact your Professor for assistance!"))
            goto = END 
        else:
            goto = response.get("next")

        if goto not in self.members:
            state["messages"].append(AIMessage(content="Sorry this is out of my scope. Plese contact your Professor for assistance!"))
            goto = END

        return Command(goto=goto)
