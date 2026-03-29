from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from config import engine, CORS_ORIGINS
from models import Base
import auth_routes
import family_routes
import person_routes
import relation_routes
import tree_routes

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Family Tree API",
    description="A comprehensive family tree management system",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_routes.router)
app.include_router(family_routes.router)
app.include_router(person_routes.router)
app.include_router(relation_routes.router)
app.include_router(tree_routes.router)

# Serve uploaded files
import os

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/")
def root():
    return {
        "message": "Family Tree API",
        "version": "1.0.0",
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
