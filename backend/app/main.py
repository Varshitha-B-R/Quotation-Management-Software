
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import init_db
from fastapi.staticfiles import StaticFiles

# Import all routers
from app.api.routes import projects, machines, excel_upload, cost_versions, miscellaneous_costs, auth, submitted_rfqs, notification

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Cost Estimation Software with Machine Data Upload and Cost Versioning"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(projects.router, prefix=settings.API_V1_STR)
app.include_router(machines.router, prefix=settings.API_V1_STR)
app.include_router(excel_upload.router, prefix=settings.API_V1_STR)
app.include_router(cost_versions.router, prefix=settings.API_V1_STR)
app.include_router(miscellaneous_costs.router, prefix=settings.API_V1_STR)
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(submitted_rfqs.router, prefix=settings.API_V1_STR)
app.include_router(notification.router, prefix=settings.API_V1_STR)

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup (non-fatal)"""
    try:
        init_db()
    except Exception as e:
        print(f"DB startup failed: {e}")
        print("Server continues without DB")

@app.get("/")
async def root():
    return {
        "message": "Cost Estimation Software API",
        "version": settings.VERSION,
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")