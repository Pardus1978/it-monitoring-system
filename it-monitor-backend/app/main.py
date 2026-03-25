import os
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy import select
from app.database import init_db, async_session
from app.models import User
from app.auth import get_password_hash
from app.routes.auth_routes import router as auth_router
from app.routes.devices import router as devices_router
from app.routes.services import router as services_router
from app.routes.alerts import router as alerts_router
from app.routes.dashboard import router as dashboard_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    # Create default admin if not exists
    async with async_session() as session:
        result = await session.execute(select(User).where(User.email == "admin@reykjalundur.is"))
        if not result.scalar_one_or_none():
            admin = User(
                name="Kerfisstjóri",
                email="admin@reykjalundur.is",
                password_hash=get_password_hash("admin123"),
                role="admin",
            )
            session.add(admin)
            await session.commit()
    yield


app = FastAPI(title="IT Eftirlitskerfi Reykjalundar", lifespan=lifespan)

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

app.include_router(auth_router)
app.include_router(devices_router)
app.include_router(services_router)
app.include_router(alerts_router)
app.include_router(dashboard_router)


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}


# Serve frontend static files
static_dir = Path(__file__).parent.parent / "static"
if static_dir.exists():
    app.mount("/assets", StaticFiles(directory=str(static_dir / "assets")), name="static-assets")

    @app.get("/{full_path:path}")
    async def serve_spa(request: Request, full_path: str):
        file_path = static_dir / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(str(file_path))
        return FileResponse(str(static_dir / "index.html"))
