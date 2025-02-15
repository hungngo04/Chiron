from pydantic import BaseModel, Field
from langchain_openai import ChatOpenAI
from typing import List

from langchain_core.messages import SystemMessage

from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY, ModelSettings
from app.models.db_models import ChatMessage

class SummaryResponse(BaseModel):
    top_asked_topic: str = Field(description="What is the most asked topic by the student?")
    confusion_topic: str = Field(description="What is the most confusing topic for the student?")
    summary: str = Field(description="Summarize the conversation between the student and the chatbot.")

class StudentSummarizer:
    def __init__(self, model="o1-mini"):
        model_settings = ModelSettings()
        self.llm = ChatOpenAI(model=model_settings.summarizer_model)
        self.system_prompt = (
            "You are an summarizer agent that summarizes the conversation between the student and the chatbot."
            "Read the conversation and return the most asked topic, the most confusing topic, and summary the entire conversation."
        )

    def route(self, conversation: List[ChatMessage]):
        """
        Reads the conversation so far (state), uses the LLM to choose the next worker,
        and returns a Command that either goes to that worker or ends the flow.
        """

        agent_conversation = [SystemMessage(self.system_prompt)]
        agent_conversation.extend(conversation)

        response = self.llm.with_structured_output(SummaryResponse).invoke(agent_conversation)

        return response
