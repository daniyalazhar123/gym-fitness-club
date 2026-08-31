import logging
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from slowapi import Limiter
from slowapi.util import get_remote_address
from services.rag_agent import run_rag
from security import sanitize_text_input

logger = logging.getLogger(__name__)
limiter = Limiter(key_func=get_remote_address)

router = APIRouter(prefix="/api/v1/agent", tags=["agent"])


class AgentQuery(BaseModel):
    query: str = Field(max_length=500)
    tenant_slug: str = Field(default="default", max_length=100)


class AgentResponse(BaseModel):
    status: str
    answer: str
    sources: list[str]
    confidence: float


@router.post("/chat", response_model=AgentResponse)
@limiter.limit("20/minute")
async def chat(request: Request, payload: AgentQuery):
    try:
        # SECURITY: Sanitize input
        clean_query = sanitize_text_input(payload.query, max_length=500)
        clean_tenant = sanitize_text_input(payload.tenant_slug, max_length=100)

        if not clean_query:
            raise HTTPException(status_code=400, detail="Query cannot be empty")

        result = await run_rag(clean_query, tenant_slug=clean_tenant)
        return AgentResponse(
            status="success",
            answer=result.answer,
            sources=result.sources,
            confidence=result.confidence,
        )
    except HTTPException:
        raise
    except Exception as err:
        logger.error("Chat error: %s", err, exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")
