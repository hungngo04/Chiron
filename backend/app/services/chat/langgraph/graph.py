import logging
from typing import Annotated, List, TypedDict

from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, StateGraph, START
from langgraph.prebuilt import tools_condition
from langgraph.graph import MessagesState

from app.services.chat.utils.helper import create_tool_node_with_fallback
from app.core.settings import ModelSettings, ToolSettings
from app.services.chat.expert_agent.expert_agent_manager import AgentManager
from app.services.chat.supervisor_agent.supervisor import SupervisorAgent
from app.services.chat.expert_agent.expert_agent_creator import ExpertAgentCreator
from app.services.chat.evaluation_agent.evaluators import HintOnlyEvaluator
from app.services.chat.other_agents.human import human_node
from app.models.message_states import CustomMessageState
from app.services.chat.other_agents.conversational_redirector import ConversationalRedirector

logger = logging.getLogger(__name__)

# Initialize settings, state graph, and logging
model_settings = ModelSettings()
tool_settings = ToolSettings()
builder = StateGraph(CustomMessageState)
builder.add_edge(START, "supervisor")

# Create and add the supervisor agent
supervisor = SupervisorAgent(model=model_settings.supervisor_model)
builder.add_node("supervisor", supervisor.route)

# Initialize the AgentManager
agent_manager = AgentManager()

# Instantiate our ExpertAgentCreator helper with the agent manager, state graph, and tools condition.
expert_agent_creator = ExpertAgentCreator(agent_manager, builder, tools_condition)

# Create the default expert agents from the provided configuration.
expert_agents = expert_agent_creator.create_default_expert_agents()

# Create the evaluators
evaluators = HintOnlyEvaluator()

# Create the conversational redirector
conversational_redirector = ConversationalRedirector()

# Create and add the tools node.
builder.add_node("tools", create_tool_node_with_fallback(tool_settings.available_tools))
builder.add_node("hint_only_evaluator", evaluators.route)
builder.add_node("human", human_node)
builder.add_node("conversational_redirector", conversational_redirector.route)

builder.add_edge("application_procedural_agent", "hint_only_evaluator")
builder.add_edge("analysis_reasoning_agent", "hint_only_evaluator")
# builder.add_edge("hint_only_evaluator", "supervisor")
# builder.add_edge("hint_only_evaluator", END)

# Compile the state graph with memory checkpointing.
memory = MemorySaver()
app = builder.compile(checkpointer=memory)

# Attempt to generate and save a visualization of the state graph.
output_file = "state_graph_visualization.png"
try:
    png_data = app.get_graph(xray=True).draw_mermaid_png()
    with open(output_file, "wb") as f:
        f.write(png_data)
except Exception as e:
    logger.warning(f"Failed to save the graph as PNG: {e}")
