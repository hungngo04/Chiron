from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, StateGraph, START
from langgraph.prebuilt import tools_condition
from app.services.chatbot_state import State
from app.services.agents.chat_agent import Assistant, part_1_assistant_runnable, available_tools
from app.utils.helper import create_tool_node_with_fallback
from app.core.settings import ModelSettings

from app.services.agents.supervisor import SupervisorAgent
from app.services.agents.blooms_taxonomy.recall import RecallKnowledgeAgent
from app.services.agents.blooms_taxonomy.conceptual import ConceptualAgent
from app.services.agents.blooms_taxonomy.application_procedural import ApplicationProceduralAgent
from app.services.agents.blooms_taxonomy.analysis_reasoning import AnalysisAndResoningAgent
from app.services.agents.blooms_taxonomy.evaluation_critique import EvaluationCritiqueAgent
from app.services.agents.blooms_taxonomy.creation_synthesis import CreationSynthesisNode
from app.services.agents.blooms_taxonomy.study_skills import StudySkillsAgent
from app.services.agents.fallback.fallback import FallbackAgent

model_settings = ModelSettings()
builder = StateGraph(State)

# Define edges: these determine how the control flow moves
builder.add_edge(START, "supervisor")

supervisor = SupervisorAgent(model=model_settings.supervisor_model)

recall_agent = RecallKnowledgeAgent(model=model_settings.recall_model)
conceptual_agent = ConceptualAgent(model=model_settings.conceptual_model)
application_agent = ApplicationProceduralAgent(model=model_settings.application_procedural_model)
analysis_agent = AnalysisAndResoningAgent(model=model_settings.analysis_reasoning_model)
evaluation_agent = EvaluationCritiqueAgent(model=model_settings.evaluation_critique_model)
creation_agent = CreationSynthesisNode(model=model_settings.creation_synthesis_model)
study_skills_agent = StudySkillsAgent(model=model_settings.study_skills_model)
fallback_agent = FallbackAgent(model=model_settings.fallback_model)

# Create agent nodes
builder.add_node("supervisor", supervisor.route)
builder.add_node("recall_basic_knowledge_agent", recall_agent.handle)
builder.add_node("conceptual_clarification_agent", conceptual_agent.handle)
builder.add_node("application_procedural_agent", application_agent.handle)
builder.add_node("analysis_reasoning_agent", analysis_agent.handle)
builder.add_node("evaluation_critique_agent", evaluation_agent.handle)
builder.add_node("creation_synthesis_agent", creation_agent.handle)
builder.add_node("study_skills_agent", study_skills_agent.handle)
builder.add_node("fallback_agent", fallback_agent.handle)
builder.add_node("tools", create_tool_node_with_fallback(available_tools))

# Add edges from expert agents to END
builder.add_edge("recall_basic_knowledge_agent", END)
builder.add_edge("conceptual_clarification_agent", END)
builder.add_edge("application_procedural_agent", END)
builder.add_edge("analysis_reasoning_agent", END)
builder.add_edge("evaluation_critique_agent", END)
builder.add_edge("creation_synthesis_agent", END)
builder.add_edge("study_skills_agent", END)
builder.add_edge("fallback_agent", END)

# Add edges from expert agents to available tools
builder.add_conditional_edges("recall_basic_knowledge_agent", tools_condition)
builder.add_conditional_edges("conceptual_clarification_agent", tools_condition)
builder.add_conditional_edges("application_procedural_agent", tools_condition)
builder.add_conditional_edges("analysis_reasoning_agent", tools_condition)
builder.add_conditional_edges("evaluation_critique_agent", tools_condition)
builder.add_conditional_edges("creation_synthesis_agent", tools_condition)
builder.add_conditional_edges("study_skills_agent", tools_condition)
builder.add_conditional_edges("fallback_agent", tools_condition)

# The checkpointer lets the graph persist its state
# this is a complete memory for the entire graph.
memory = MemorySaver()
part_1_graph = builder.compile(checkpointer=memory)

output_file = "state_graph_visualization.png" 
try:
    png_data = part_1_graph.get_graph(xray=True).draw_mermaid_png()
    with open("state_graph_visualization.png", "wb") as f:
        f.write(png_data)
    print("Graph PNG saved to state_graph_visualization.png in the current directory.")
except Exception as e:
    print(f"Failed to save the graph as PNG: {e}")
