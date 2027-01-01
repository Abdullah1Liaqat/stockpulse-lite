from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class AskIn(BaseModel):
    question: str


@router.post("/assistant/ask")
def ask(body: AskIn):
    return {
        "answer": "The assistant is not available yet.",
        "route": "KNOWLEDGE",
        "sources": [],
    }