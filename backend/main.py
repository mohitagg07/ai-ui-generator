"""
FastAPI Backend with Groq AI and MongoDB
FIXED VERSION - All errors resolved
"""

import os
from datetime import datetime
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv

# Load .env FIRST
load_dotenv()

from database.mongodb import (
    connect_to_mongo, 
    close_mongo_connection, 
    create_version, 
    get_versions_by_session, 
    update_session_access
)
from agents.planner import PlannerAgent
from agents.generator import GeneratorAgent
from agents.explainer import ExplainerAgent

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown"""
    await connect_to_mongo()
    yield
    await close_mongo_connection()

app = FastAPI(title="AI UI Generator - Groq + MongoDB", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Agents with Groq
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY not found in .env file!")

planner = PlannerAgent(GROQ_API_KEY)
generator = GeneratorAgent(GROQ_API_KEY)
explainer = ExplainerAgent(GROQ_API_KEY)

# Request Model
class GenerateRequest(BaseModel):
    user_request: str
    current_code: Optional[str] = None
    session_id: str = "default"

@app.get("/")
async def root():
    return {
        "status": "healthy",
        "service": "AI UI Generator",
        "ai_engine": "Groq (Llama 3.3 70B)",
        "database": "MongoDB Atlas"
    }

@app.post("/api/generate")
async def generate_ui(request: GenerateRequest):
    """Main generation endpoint"""
    try:
        print(f"\n[PLANNER] Processing: {request.user_request[:50]}...")
        plan = planner.create_plan(request.user_request, request.current_code)
        
        print(f"[GENERATOR] Generating React code...")
        code = generator.generate_code(plan, request.current_code)
        
        print(f"[EXPLAINER] Generating explanation...")
        explanation = explainer.generate_explanation(
            request.user_request, 
            plan, 
            code
        )
        
        # Create version
        version_data = {
            "version_id": f"v_{os.urandom(4).hex()}",
            "timestamp": datetime.utcnow().isoformat(),
            "user_request": request.user_request,
            "code": code,
            "explanation": explanation,
            "plan": plan
        }
        
        # Save to MongoDB (non-blocking if fails)
        await create_version(request.session_id, version_data)
        await update_session_access(request.session_id)
        
        print(f"[SUCCESS] Generated {version_data['version_id']}\n")
        
        return {**version_data, "success": True}
        
    except Exception as e:
        print(f"[ERROR] {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/versions/{session_id}")
async def get_history(session_id: str):
    """Get version history"""
    return await get_versions_by_session(session_id)

if __name__ == "__main__":
    import uvicorn
    
    print("""
╔════════════════════════════════════════════╗
║   AI UI Generator - WORKING VERSION        ║
║                                            ║
║   🤖 Groq AI (Llama 3.3 70B)              ║
║   💾 MongoDB Atlas                         ║
║   ⚡ FastAPI                               ║
╚════════════════════════════════════════════╝

🚀 Starting server on http://localhost:8000
📚 API docs: http://localhost:8000/docs

""")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )