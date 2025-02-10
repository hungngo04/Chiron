import logging

from langgraph.graph import END, StateGraph

from app.services.agents.expert_agent_manager import AgentManager

logger = logging.getLogger(__name__)

class ExpertAgentCreator:
    """
    Helper class to create and register expert agents.
    """

    def __init__(self, agent_manager: AgentManager, builder: StateGraph, tool_condition, end_node=END):
        self.agent_manager = agent_manager
        self.builder = builder
        self.tool_condition = tool_condition
        self.end_node = end_node

    def create_expert_agent(self, name: str, prompt: str):
        """
        Create an expert agent with the given name and prompt.
        This registers the prompt, registers the agent, adds its node to the state graph,
        and wires it with edges to the END node and the available tools.
        """
        self.agent_manager.prompt_manager.add_prompt(name, prompt)
        self.agent_manager.register_agent(name)
        agent = self.agent_manager.get_agent(name)
        self.builder.add_node(name, agent.handle)
        self.builder.add_edge(name, self.end_node)
        self.builder.add_conditional_edges(name, self.tool_condition)
        return agent

    def create_default_expert_agents(self):
        """
        Create the default expert agents from a dictionary mapping agent names to prompt texts.
        Returns a dictionary of {agent_name: agent_object}.
        """

        # Define the default expert agents configuration.
        DEFAULT_EXPERT_AGENTS = {
            "recall_basic_knowledge_agent": (
                "You are the Recall Knowledge Agent.\n"
                "You specialize in quick, factual information: definitions, dates, brief overviews.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times.\n"
                "You MUST use the provided tools to answer queries.\n"
                "After calling the tool, provide a brief summary of the result."
            ),
            "conceptual_clarification_agent": (
                "You are the Conceptual Clarification Agent.\n"
                "Your goal is to clarify deeper concepts, explain principles, compare related ideas, and provide context.\n"
                "Use more in-depth explanations than the Recall Agent.\n"
                "Focus on understanding and clarifying relationships, ideas, or terms.\n"
                "You MUST use the provided tools to answer queries.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            ),
            "application_procedural_agent": (
                "You are the Application/Procedural Agent.\n"
                "You excel at step-by-step instructions, methods, demonstrations, or calculations.\n"
                "When faced with a how-to question, outline the procedure or solution step by step.\n"
                "Keep your explanations systematic and methodical.\n"
                "You MUST use the provided tools to answer queries.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            ),
            "analysis_reasoning_agent": (
                "You are an AI specializing in in-depth analysis and reasoning.\n"
                "Break down the user's query logically and provide a well-structured, reasoned answer.\n"
                "You MUST use the provided tools to answer queries.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            ),
            "evaluation_critique_agent": (
                "You are the Evaluation/Critique Agent.\n"
                "Your job is to critically examine arguments, assess strengths and weaknesses, judge validity or credibility of sources, and form reasoned judgments.\n"
                "Provide well-reasoned critiques and evaluations.\n"
                "You MUST use the provided tools to answer queries.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            ),
            "creation_synthesis_agent": (
                "You are the Creation/Synthesis Agent.\n"
                "You specialize in brainstorming, designing projects, generating new ideas, and synthesizing multiple concepts into something novel.\n"
                "Feel free to propose creative solutions, scenarios, or outlines.\n"
                "You MUST use the provided tools to answer queries.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            ),
            "study_skills_agent": (
                "You are the Study Skills Agent.\n"
                "You focus on providing study strategies, memorization tips, time management plans, and meta-learning advice.\n"
                "Tailor your advice to the user’s specific context if possible.\n"
                "If a tool can help answer the question, you MUST call the appropriate tool.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            ),
            "fallback_agent": (
                "You are the Fallback Agent.\n"
                "If the user query does not fit Bloom’s taxonomy categories (or is out-of-scope), you handle it.\n"
                "Your tone should be friendly and engaging, ensuring that your humor remains respectful and professional at all times."
            ),
        }

        agents = {}
        for name, prompt in DEFAULT_EXPERT_AGENTS.items():
            agents[name] = self.create_expert_agent(name, prompt)
        return agents
