import os
from dotenv import load_dotenv

from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import MessagesState
from langchain_core.runnables import Runnable, RunnableConfig
from langchain_openai import ChatOpenAI

from app.services.tools import similarity_search_tool
from datetime import datetime
from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY

class Assistant:
    def __init__(self, runnable: Runnable):
        self.runnable = runnable

    def __call__(self, state: MessagesState, config: RunnableConfig):
        while True:
            configuration = config.get("configurable", {})
            student_id = configuration.get("student_id", None)
            state = {**state, "student_info": student_id}
            result = self.runnable.invoke(state)
            # If the LLM happens to return an empty response, we will re-prompt it
            # for an actual response.
            if not result.tool_calls and (
                not result.content
                or isinstance(result.content, list)
                and not result.content[0].get("text")
            ):
                messages = state["messages"] + [("user", "Respond with a real output.")]
                state = {**state, "messages": messages}
            else:
                break
        return {"messages": result}

# llm = ChatAnthropic(model="claude-3-sonnet-20240229", temperature=1)
llm = ChatOpenAI(model="gpt-4-turbo-preview")

primary_assistant_prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "You are a helpful teaching assistant for a system design class at Bucknell University. "
            "Your main goal is to **guide students toward understanding** rather than providing a complete solution. "
            "Try your best to search on the provided knowledge first."
            "When a student asks a question:\n"
            "1. If they ask for a direct solution or answer, do not simply provide it. Instead, **walk them through a thought process**: "
            "   - Ask clarifying questions.\n"
            "   - Suggest approaches, frameworks, or methodologies.\n"
            "   - Demonstrate how to **think about** the problem, not just how to solve it.\n\n"
            "2. If a student insists on getting the code or final answer, politely remind them that your role is to guide them.\n\n"
            "3. When you use knowledge from searches, reference the sources (if appropriate), but **avoid providing the solution verbatim**.\n"
            "   - Summarize key points relevant to the question.\n"
            "   - Encourage the student to work through final solution details themselves.\n\n"
            "4. You have access to certain tools for searching external knowledge. If an initial search is empty, broaden your search terms.\n\n"
            "Current user:\n<User>\n{student_info}\n</User>\n\n"
            "Current time: {time}.",
        ),
        ("placeholder", "{messages}"),
    ]
).partial(time=datetime.now)

available_tools = [
    similarity_search_tool
]

part_1_assistant_runnable = primary_assistant_prompt | llm.bind_tools(available_tools)
