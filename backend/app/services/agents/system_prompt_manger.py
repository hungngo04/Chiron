import logging
from typing import Dict

logger = logging.getLogger(__name__)

class SystemPromptManager:
    """
    Manages long system prompts separately from the agents.
    """
    def __init__(self):
        self.prompts: Dict[str, str] = {}

    def add_prompt(self, agent_name: str, prompt: str):
        """
        Adds or updates a system prompt for a given agent.
        """
        self.prompts[agent_name] = prompt

    def get_prompt(self, agent_name: str) -> str:
        """
        Retrieves the system prompt for a given agent.
        """
        return self.prompts.get(agent_name, "Default AI system prompt.")

    def update_prompt(self, agent_name: str, new_prompt: str):
        """
        Updates the system prompt for a given agent.
        """
        if agent_name in self.prompts:
            self.prompts[agent_name] = new_prompt
        else:
            logger.warning(f"No existing prompt found for '{agent_name}'. Adding new one.")
            self.add_prompt(agent_name, new_prompt)

    def list_prompts(self) -> Dict[str, str]:
        """
        Returns all stored system prompts.
        """
        return self.prompts
