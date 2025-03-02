# Run the backend

# For production

We are using a VM on DigitalOcean (Droplet). Contact Chang Min for instructions.

# For development

```bash
cd backend
python -m venv ./venv  # Create a virtual environment

# Activate the virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows (Command Prompt):
venv\Scripts\activate.bat
# On Windows (PowerShell):
venv\Scripts\Activate.ps1

# Install dependencies (REFER TO GOOGLE DRIVE FOR LATEST REQUIREMENTS.TXT)
python -m pip install -r requirements.txt

#if this is not working, install this then install dependecies
python -m pip install thinc --no-build-isolation
python -m pip install --upgrade pip setuptools wheel

# Run the application
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

# how can we make the terminations to unwanted gate

lsof -i :8000
kill -9 <ID>

# Extract and store embeddings in local vector storage

Send a POST request to the `/add_pdf_to_storage` endpoint with the AddPDFRequest body structure (models folder)

# How to terminate a running server 8000

lsof -i :8000
kill -9 PID number

# Update the requirement list

Download pipreqs using

```bash
pip install pipreqs
```

Use `pipreqs . --force` when you are in the `backend` directory

OR

After installing a new package, use `pip freeze > requirements.txt` to update the requirements.txt file (while you are in the `venv`)

# Debug the AI chain in LangGraph platform

```bash
langgraph dev
```

# View all the available endpoints (may not be relevant anymore)

In order to view all the available endpoints, go to `http://127.0.0.1:{port_number}/docs#/`

# Workflow

- User request for creating a new thread_id -> Call this action after an user presses the "New Chat" button/load a new chat
- Pass that thread_id into the /chat endpoint -> Receive a response

# Backend structure

```
backend/
│
├── app/
│   ├── main.py                     # FastAPI entry point
│   ├── routers/                    # Directory for API routes
│   │   ├── __init__.py
|   |   ├── qdrant.py               # Route for vectordb-related logic
│   │   └── chatbot.py              # Route for chatbot-related logic
│   ├── services/                   # LangGraph and external service logic
│   │   ├── __init__.py
│   │   └── agents/
            └── blooms_taxonomy/
                └── analysis_reasoning.py
                └── recall.py
                └── ... (expert agents)
            └── fallback/
                └── fallback.py
        └── db/
            └── qdrant_service.py   # Handler for vectorizing/adding pdf to vector db/storage
│   │   └── chatbot_service.py
│   │   └── chat_agent.py
│   │   └── chatbot_state.py
│   │   └── graph.py                # Define LangGraph graph
│   │   └── tools.py                # Langchain tools
│   ├── models/                     # Pydantic models for request/response
│   │   ├── __init__.py
│   │   └── chatbot_models.py
│   ├── core/                       # Configuration and constants
│   │   └── settings.py
│   └── utils/                      # Helper functions, middleware
│       └── logger.py
        └── helper.py
        └── chatbot_helper.py
├── local_storage/                  # Local storage for materials/PDFs
├── qdrant_storage/                 # Local vector storage
└── requirements.txt                # Dependency management
```

# TODO

Authentication using http_only_cookies with JWT

Redis for caching (to be implemented)

Celery and RabbitMQ to offload long tasks (may implement own message queue)

NGINX for reverse proxy (done) and load balancing (to be implemented)
