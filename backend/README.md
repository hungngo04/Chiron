# Run the backend

```bash
pip install -r requirements.txt

source venv/bin/activate

uvicorn app.main:app --host 0.0.0.0 --port {port_number} --reload
```

# Update the requirement list

After installing a new package, use ```pip freeze > requirements.txt``` to update the requirements.txt file

# Debug the AI chain in LangGraph platform

```bash
langgraph dev
```

# View all the available endpoints

In order to view all the available endpoints, go to ```http://127.0.0.1:{port_number}/docs#/```

# Workflow

- User request for creating a new thread_id -> Call this action after an user presses the "New Chat" button/load a new chat
- Pass that thread_id into the /chat endpoint -> Receive a response

# Backend structure

```
backend/
│
├── app/
│   ├── main.py                 # FastAPI entry point
│   ├── routers/                # Directory for API routes
│   │   ├── __init__.py
│   │   └── chatbot.py          # Route for chatbot-related logic
│   ├── services/               # LangGraph and external service logic
│   │   ├── __init__.py
│   │   └── agents/    
            └── blooms_taxonomy/
                └── analysis_reasoning.py
                └── recall.py
                └── ... (expert agents)
            └── fallback/
                └── fallback.py
│   │   └── chatbot_service.py
│   │   └── chat_agent.py
│   │   └── chatbot_state.py
│   │   └── graph.py            # Define LangGraph graph
│   │   └── tools.py            # Langchain tools
│   ├── models/                 # Pydantic models for request/response
│   │   ├── __init__.py
│   │   └── chatbot_model.py
│   ├── core/                   # Configuration and constants
│   │   └── settings.py
│   └── utils/                  # Helper functions, middleware
│       └── logger.py
└── requirements.txt            # Dependency management
```

# TODO
Database Connection using SQLAlchemy/Tortoise ORM

Authentication using OAuth2 with JWT - fastapi.security

Redis for caching

Celery and RabbitMQ to offload long tasks

NGINX for reverse proxy and load balancing
