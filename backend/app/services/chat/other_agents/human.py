# from langgraph.graph import MessagesState
# from langgraph.types import Command, interrupt
# from app.services.chat.utils.chatbot_service import config

# def human_node(
#     state: MessagesState
# ) -> Command[Literal["analysis_reasoning_agent", "evaluation_critique_agent", "application_procedural_agent", "human"]]:
#     """A node for collecting user input."""

#     user_input = interrupt(value="Ready for user input.")

#     langgraph_triggers = config["metadata"]["langgraph_triggers"]
#     if len(langgraph_triggers) != 1:
#         raise AssertionError("Expected exactly 1 trigger in human node")

#     active_agent = langgraph_triggers[0].split(":")[1]

#     return Command(
#         update={
#             "messages": [
#                 {
#                     "role": "human",
#                     "content": user_input,
#                 }
#             ]
#         },
#         goto=active_agent,
#     )
