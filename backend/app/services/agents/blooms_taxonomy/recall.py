from typing import Literal

from app.core.settings import ModelSettings, ToolSettings

from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, END
from langgraph.types import Command

class RecallKnowledgeAgent:
    model_settings = ModelSettings()

    def __init__(self, model = model_settings.recall_model):
        self.available_tools = ToolSettings().available_tools
        self.llm = ChatOpenAI(model=model).bind_tools(self.available_tools)
        self.system_prompt = (
            "You are the Recall Knowledge Agent.\n"
            "You specialize in quick, factual information: definitions, dates, brief overviews.\n"
            "You MUST use the provided tools to answer queries.\n"
            "If a tool can help answer the question, you MUST call the appropriate tool.\n"
            "Keep your answers concise and factual.\n"
        )

    def handle(self, state: MessagesState) -> Command[Literal["supervisor"]]:
        user_query = state["messages"][-1].content

        llm_message = [
            {"role": "system", "content": self.system_prompt},
            {"role": "user", "content": user_query}
        ]

        response = self.llm.invoke(llm_message)
        print(" ===== Response from Recall agent: =====\n")
        print(response)
        answer = response.content

        return Command(
            update={"messages": [
                {"role": "assistant", "content": answer, "name": "recall_basic_knowledge_agent"}
            ]},
            goto=END,
        )
