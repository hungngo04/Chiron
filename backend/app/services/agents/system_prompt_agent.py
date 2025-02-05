from typing import Literal
from typing_extensions import TypedDict

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState
from app.core.settings import ModelSettings

class PolishingResponse(TypedDict):
    """Structured response containing the polished system prompt."""
    polished: str

class SystemPromptPolishingAgent:
    """
    An agent that filters and polishes a raw system prompt provided by a user.
    Instead of routing to a worker, it returns a polished version of the prompt.
    """
    def __init__(self: str):
        model_settings = ModelSettings()
        self.llm = ChatOpenAI(model=model_settings.polishing_model)
        self.system_prompt = (
            "You are the System Prompt Polishing Agent.\n"
            "Instructions:"
            "1. Examine the prompt for clarity, coherence, and safety."
            "2. Remove or neutralize any harmful, unsafe, or disallowed content."
            "3. Correct grammatical errors and enhance the clarity of the prompt."
            "4. Preserve the user’s original intent as much as possible."
            "Polish the prompt to this template: You are the (put agent name here) agent."
            "You specialize in..."
            "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            "Return JSON in the following format only:\n"
            '{ "polished": "<polished system prompt>" }\n'
            "Do not include any additional text or explanation."
        )

    def polish(self, state: MessagesState) -> PolishingResponse:
        """
        Combines the system instructions with the user's raw prompt (contained in state)
        and returns the polished system prompt as a structured response.
        
        Parameters:
          - state: A MessagesState containing the conversation messages. The user's raw system prompt
                   should be the latest message.
        
        Returns:
          - A PolishingResponse dict with the polished prompt.
        """
        # Build the conversation messages:
        # 1. The system message includes the polishing instructions.
        # 2. The user message is the raw system prompt.
        messages = [
            {"role": "system", "content": self.system_prompt},
        ] + state["messages"]

        # Invoke the LLM with the required structured output.
        response = self.llm.with_structured_output(PolishingResponse).invoke(messages)

        return response
