from fastapi import APIRouter
from pydantic import BaseModel

from app.services.assistant import ask as run_assistant

router = APIRouter()


class AskIn(BaseModel):
    question: str


@router.post("/assistant/ask")
def ask(body: AskIn):
    return run_assistant(body.question)