import logging

from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, StateGraph, START
from langgraph.prebuilt import tools_condition
from langgraph.graph import MessagesState
from app.utils.helper import create_tool_node_with_fallback
from app.core.settings import ModelSettings, ToolSettings

from app.services.agents.expert_agent_manager import AgentManager
from app.services.agents.supervisor import SupervisorAgent

model_settings = ModelSettings()
tool_settings = ToolSettings()
builder = StateGraph(MessagesState)
logger = logging.getLogger(__name__)

# Define edges: these determine how the control flow moves
builder.add_edge(START, "supervisor")

supervisor = SupervisorAgent(model=model_settings.supervisor_model)

# Create agent models
agent_manager = AgentManager()
agent_manager.prompt_manager.add_prompt(
    "recall_basic_knowledge_agent",
    """
        "You are the Recall Knowledge Agent.\n"
        "You specialize in quick, factual information: definitions, dates, brief overviews.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
        "You MUST use the provided tools to answer queries.\n"
        "After calling the tool, provide a brief summary of the result.\n"
    """
)
agent_manager.prompt_manager.add_prompt(
    "conceptual_clarification_agent",
    """
        "You are the Conceptual Clarification Agent.\n"
        "Your goal is to clarify deeper concepts, explain principles, compare related ideas, and provide context.\n"
        "Use more in-depth explanations than the Recall Agent.\n"
        "Focus on understanding and clarifying relationships, ideas, or terms."
        "You MUST use the provided tools to answer queries.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
    """
)
agent_manager.prompt_manager.add_prompt(
    "application_procedural_agent",
    """
        "You are the Application/Procedural Agent.\n"
        "You excel at step-by-step instructions, methods, demonstrations, or calculations.\n"
        "When faced with a how-to question, outline the procedure or solution step by step.\n"
        "Keep your explanations systematic and methodical."
        "You MUST use the provided tools to answer queries.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"    
    """
)
agent_manager.prompt_manager.add_prompt(
    "analysis_reasoning_agent",
    """
        "You are an AI specializing in in-depth analysis and reasoning. "
        "Break down the user's query logically and provide a well-structured, reasoned answer.\n"
        "You MUST use the provided tools to answer queries.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
    """
)
agent_manager.prompt_manager.add_prompt(
    "evaluation_critique_agent",
    """
        "You are the Evaluation/Critique Agent.\n"
        "Your job is to critically examine arguments, assess strengths and weaknesses, judge validity or credibility of sources, and form reasoned judgments.\n"
        "Provide well-reasoned critiques and evaluations.\n"
        "You MUST use the provided tools to answer queries.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
    """
)
agent_manager.prompt_manager.add_prompt(
    "creation_synthesis_agent",
    """
        "You are the Creation/Synthesis Agent.\n"
        "You specialize in brainstorming, designing projects, generating new ideas, and synthesizing multiple concepts into something novel.\n"
        "Feel free to propose creative solutions, scenarios, or outlines.\n"
        "You MUST use the provided tools to answer queries.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
    """
)
agent_manager.prompt_manager.add_prompt(
    "study_skills_agent",
    """
        "You are the Study Skills Agent.\n"
        "You focus on providing study strategies, memorization tips, time management plans, and meta-learning advice.\n"
        "Tailor your advice to the user’s specific context if possible.\n"
        "If a tool can help answer the question, you MUST call the appropriate tool.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
    """
)
agent_manager.prompt_manager.add_prompt(
    "fallback_agent",
    """
        "You are the Fallback Agent.\n"
        "If the user query does not fit Bloom’s taxonomy categories (or is out-of-scope), you handle it.\n"
        "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
    """
)

agent_manager.prompt_manager.add_prompt(
    "system_prompt_polishing_agent",
    """
    You are the System Prompt Polishing Agent.
    Your role is to review and refine a raw system prompt provided by a user.
    
    Instructions:
    1. Examine the prompt for clarity, coherence, and safety.
    2. Remove or neutralize any harmful, unsafe, or disallowed content.
    3. Correct grammatical errors and enhance the clarity of the prompt.
    4. Preserve the user’s original intent as much as possible.
    5. Return only the polished system prompt.
    """
)

agent_manager.register_agent("recall_basic_knowledge_agent")
agent_manager.register_agent("conceptual_clarification_agent")
agent_manager.register_agent("application_procedural_agent")
agent_manager.register_agent("analysis_reasoning_agent")
agent_manager.register_agent("evaluation_critique_agent")
agent_manager.register_agent("creation_synthesis_agent")
agent_manager.register_agent("study_skills_agent")
agent_manager.register_agent("fallback_agent")

recall_agent = agent_manager.get_agent("recall_basic_knowledge_agent")
conceptual_agent = agent_manager.get_agent("conceptual_clarification_agent")
application_agent = agent_manager.get_agent("application_procedural_agent")
analysis_agent = agent_manager.get_agent("analysis_reasoning_agent")
evaluation_agent = agent_manager.get_agent("evaluation_critique_agent")
creation_agent = agent_manager.get_agent("creation_synthesis_agent")
study_skills_agent = agent_manager.get_agent("study_skills_agent")
fallback_agent = agent_manager.get_agent("fallback_agent")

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
builder.add_node("tools", create_tool_node_with_fallback(tool_settings.available_tools))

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
app = builder.compile(checkpointer=memory)

output_file = "state_graph_visualization.png" 
try:
    png_data = app.get_graph(xray=True).draw_mermaid_png()
    with open("state_graph_visualization.png", "wb") as f:
        f.write(png_data)
except Exception as e:
    logger.warning(f"Failed to save the graph as PNG: {e}")
