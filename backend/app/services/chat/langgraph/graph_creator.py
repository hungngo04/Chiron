import logging

from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, StateGraph, START
from langgraph.prebuilt import tools_condition
from langgraph.graph import MessagesState

from app.utils.helper import create_tool_node_with_fallback
from app.core.settings import ModelSettings, ToolSettings

from app.services.agents.supervisor import SupervisorAgent
from backend.app.services.chat.expert_agent.expert_agent_creator import CustomizedAgents

class GraphCreator:
    """
    A class to create and compile a state graph with a supervisor node,
    a tools node, and a set of expert agents. The expert agents are provided
    via a CreateCustomizedAgents instance to allow flexibility.
    """

    def __init__(self, model_settings=None, tool_settings=None, customized_agents=None):
        """
        :param model_settings: Instance of ModelSettings. If None, a default instance is created.
        :param tool_settings: Instance of ToolSettings. If None, a default instance is created.
        :param customized_agents: Instance of CreateCustomizedAgents. If None, a default instance is created.
        """
        self.logger = logging.getLogger(__name__)
        self.model_settings = model_settings or ModelSettings()
        self.tool_settings = tool_settings or ToolSettings()
        self.customized_agents = CustomizedAgents()
        self.builder = StateGraph(MessagesState)
        self.memory = MemorySaver()
        self.agent_manager = None

    def build_graph(self):
        """Builds and compiles the state graph with the necessary nodes and edges."""

        # Add the starting edge that leads to the supervisor node.
        self.builder.add_edge(START, "supervisor")

        # Create and add the supervisor node.
        supervisor = SupervisorAgent(model=self.model_settings.supervisor_model)
        self.builder.add_node("supervisor", supervisor.route)

        # Create customized expert agents.
        self.customized_agents.create_default_customized_agents()
        self.agent_manager = self.customized_agents.get_agent_manager()

        # Define the expert agents to be added.
        expert_agent_names = [
            "recall_basic_knowledge_agent",
            "conceptual_clarification_agent",
            "application_procedural_agent",
            "analysis_reasoning_agent",
            "evaluation_critique_agent",
            "creation_synthesis_agent",
            "study_skills_agent",
            "fallback_agent",
        ]

        # Add nodes for each expert agent and define their edges.
        for agent_name in expert_agent_names:
            agent = self.agent_manager.get_agent(agent_name)
            self.builder.add_node(agent_name, agent.handle)
            # Edge to signal the end of processing.
            self.builder.add_edge(agent_name, END)
            # Conditional edges for tool usage.
            self.builder.add_conditional_edges(agent_name, tools_condition)

        # Always add the tools node with fallback logic.
        tools_node = create_tool_node_with_fallback(self.tool_settings.available_tools)
        self.builder.add_node("tools", tools_node)

        # Compile the state graph with memory persistence.
        app = self.builder.compile(checkpointer=self.memory)
        return app

    def save_visualization(self, app, output_file="state_graph_visualization.png"):
        """Attempts to save a visualization of the state graph as a PNG image."""
        try:
            png_data = app.get_graph(xray=True).draw_mermaid_png()
            with open(output_file, "wb") as f:
                f.write(png_data)
        except Exception as e:
            self.logger.warning(f"Failed to save the graph as PNG: {e}")
