import logging
from typing import Dict, List

from app.services.chat.expert_agent.expert_agent import ExpertAgent
from app.services.chat.expert_agent.system_prompt_manger import SystemPromptManager

logger = logging.getLogger(__name__)

class AgentManager:
    """
    Manages multiple expert agents dynamically, allowing updates to system prompts.
    """
    def __init__(self):
        self.agents: Dict[str, ExpertAgent] = {}
        self.prompt_manager = SystemPromptManager()

    def register_agent(self, agent_name: str):
        """
        Registers a new agent, fetching its system prompt dynamically.
        """
        system_prompt = self.prompt_manager.get_prompt(agent_name)
        if agent_name in self.agents:
            logger.warning(f"Agent '{agent_name}' already exists. Overwriting.")

        self.agents[agent_name] = ExpertAgent(agent_name, system_prompt)

    def get_agent(self, agent_name: str) -> ExpertAgent:
        """
        Retrieves an agent by name.
        """
        return self.agents.get(agent_name, None)

    def update_agent_prompt(self, agent_name: str, new_prompt: str) -> bool:
        """
        Updates the system prompt of an existing agent.
        """
        self.prompt_manager.update_prompt(agent_name, new_prompt)

        agent = self.get_agent(agent_name)
        if agent:
            agent.update_system_prompt(new_prompt)
            return True
        else:
            logger.warning(f"Agent '{agent_name}' not found.")
            return False

    def list_agents(self) -> List[str]:
        """
        Returns a list of all registered agents.
        """
        return list(self.agents.keys())
