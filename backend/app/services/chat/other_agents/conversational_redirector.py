# from langgraph.graph import MessagesState
# from typing import Literal
# from pydantic import BaseModel, Field

# from langchain_openai import ChatOpenAI
# from langgraph.graph import MessagesState, END
# from langgraph.types import Command

# from app.core.settings import OPENAI_API_KEY, ANTH_API_KEY, ModelSettings
# from app.services.chat.utils.chatbot_service import config

# class RedirectResponse(BaseModel):
#     continue_conversation: bool = Field(description="Does this answer provide only vague hints or suggestions without directly answering the question?")

# class ConversationalRedirector:
#     """
#     A class-based supervisor that:
#       1. Categorizes the student's question into one of the workers.
#       2. Routes to that worker.
#       3. Decides when the conversation can finish. - not available
#     """
#     def __init__(self, model="gpt-4o-mini"):
#         model_settings = ModelSettings()
#         self.llm = ChatOpenAI(model=model_settings.supervisor_model)
#         self.system_prompt = (
#             "You are a redirector agent tasked with evaluating the conversation so far and see if the previous agent has finished the job to answering the question or no"
#             "Return 1 if it does, 0 if it doesn't:\n"
#             "No extra text or explanation."
#         )

#     def route(self, state: MessagesState):
#         """
#         Reads the conversation so far (state), uses the LLM to choose the next worker,
#         and returns a Command that either goes to that worker or ends the flow.
#         """
#         last_msg = state["messages"][-1].content

#         # Previous agent name
#         langgraph_triggers = config["metadata"]["langgraph_triggers"]
#         previous_agent = langgraph_triggers[0].split(":")[1]

#         # Invoke the LLM with the required structured output
#         response = self.llm.with_structured_output(RedirectResponse).invoke(last_msg)

#         is_continue_conversation = response.continue_conversation

#         if is_continue_conversation:
#             goto = previous_agent;
#         else:
#             goto = END 

#         return Command(goto=goto)
