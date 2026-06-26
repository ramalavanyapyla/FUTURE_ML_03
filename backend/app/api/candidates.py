from fastapi import APIRouter
from typing import List

router = APIRouter()

# In-memory store for demo purposes
_candidate_store: List[dict] = []

@router.get("/")
async def get_candidates():
    return {"candidates": _candidate_store, "total": len(_candidate_store)}

@router.post("/store")
async def store_candidates(data: dict):
    global _candidate_store
    _candidate_store = data.get("candidates", [])
    return {"success": True, "stored": len(_candidate_store)}

@router.delete("/clear")
async def clear_candidates():
    global _candidate_store
    _candidate_store = []
    return {"success": True, "message": "All candidates cleared"}
