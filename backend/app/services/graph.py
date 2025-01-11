from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, StateGraph, START
from langgraph.prebuilt import tools_condition
from app.services.chatbot_state import State
from app.services.chat_agent import Assistant, part_1_assistant_runnable, available_tools
from app.utils.helper import create_tool_node_with_fallback
# from IPython.display import Image, display

builder = StateGraph(State)

# Define nodes: these do the work
builder.add_node("assistant", Assistant(part_1_assistant_runnable))
builder.add_node("tools", create_tool_node_with_fallback(available_tools))

# Define edges: these determine how the control flow moves
builder.add_edge(START, "assistant")
builder.add_conditional_edges(
    "assistant",
    tools_condition,
)
builder.add_edge("tools", "assistant")

# The checkpointer lets the graph persist its state
# this is a complete memory for the entire graph.
memory = MemorySaver()
part_1_graph = builder.compile(checkpointer=memory)

output_file = "state_graph_visualization.png" 
try:
    png_data = part_1_graph.get_graph(xray=True).draw_mermaid_png()
    # Write the bytes to a file
    with open("state_graph_visualization.png", "wb") as f:
        f.write(png_data)
    print("Graph PNG saved to state_graph_visualization.png in the current directory.")
except Exception as e:
    print(f"Failed to save the graph as PNG: {e}")
