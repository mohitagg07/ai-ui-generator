"""
MongoDB Database Module with SSL Fix
"""

import os
import certifi
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

class Database:
    client: AsyncIOMotorClient = None

db = Database()

async def connect_to_mongo():
    """Connect to MongoDB Atlas with proper SSL"""
    mongo_url = os.getenv("MONGODB_URL")
    if not mongo_url:
        raise ValueError("MONGODB_URL not found in environment variables")
    
    try:
        # Use certifi for SSL certificate verification
        db.client = AsyncIOMotorClient(
            mongo_url,
            tlsCAFile=certifi.where(),
            serverSelectionTimeoutMS=5000
        )
        
        # Test connection
        await db.client.admin.command('ping')
        print("✅ Successfully connected to MongoDB Atlas")
    except Exception as e:
        print(f"❌ Failed to connect to MongoDB: {e}")
        print("⚠️  Continuing without MongoDB (using in-memory storage)")
        db.client = None

async def close_mongo_connection():
    """Close MongoDB connection"""
    if db.client:
        db.client.close()
        print("✅ MongoDB connection closed")

def get_database():
    """Get database instance"""
    if db.client:
        return db.client.ui_generator
    return None

async def create_version(session_id: str, version_data: dict):
    """Create version (with fallback if MongoDB unavailable)"""
    if not db.client:
        return  # Skip if MongoDB not available
        
    try:
        version = {
            "session_id": session_id,
            "version_id": version_data["version_id"],
            "timestamp": datetime.fromisoformat(version_data["timestamp"]),
            "user_request": version_data["user_request"],
            "code": version_data["code"],
            "explanation": version_data["explanation"],
            "plan": version_data["plan"],
            "created_at": datetime.utcnow()
        }
        await get_database().versions.insert_one(version)
    except Exception as e:
        print(f"MongoDB write error: {e}")

async def get_versions_by_session(session_id: str):
    """Get versions (with fallback)"""
    if not db.client:
        return []
        
    try:
        cursor = get_database().versions.find(
            {"session_id": session_id}
        ).sort("created_at", -1)
        
        versions = []
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            doc["timestamp"] = doc["timestamp"].isoformat()
            versions.append(doc)
        return versions
    except Exception as e:
        print(f"MongoDB read error: {e}")
        return []

async def update_session_access(session_id: str):
    """Update session (with fallback)"""
    if not db.client:
        return
        
    try:
        await get_database().sessions.update_one(
            {"session_id": session_id},
            {
                "$set": {"last_accessed": datetime.utcnow()},
                "$inc": {"version_count": 1}
            },
            upsert=True
        )
    except Exception as e:
        print(f"MongoDB update error: {e}")