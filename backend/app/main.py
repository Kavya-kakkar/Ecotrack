# Patch bcrypt compatibility issues with passlib before other imports
import bcrypt
if not hasattr(bcrypt, "_patched"):
    if not hasattr(bcrypt, "__about__"):
        class BcryptAbout:
            __version__ = getattr(bcrypt, "__version__", "4.0.0")
        bcrypt.__about__ = BcryptAbout()
    
    _orig_hashpw = bcrypt.hashpw
    def _patched_hashpw(password, salt):
        if isinstance(password, bytes) and len(password) > 72:
            password = password[:72]
        elif isinstance(password, str) and len(password.encode("utf-8")) > 72:
            password = password.encode("utf-8")[:72]
        return _orig_hashpw(password, salt)
    
    bcrypt.hashpw = _patched_hashpw
    bcrypt._patched = True

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
from app.db.database import engine, Base
from app.api import auth, activities, dashboard

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Carbon Footprint Platform API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(activities.router, prefix="/api/activities", tags=["Activities"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])

# Mount frontend
# We assume uvicorn is run from the /backend directory
frontend_path = os.path.join(os.path.dirname(__file__), "../../frontend")
if os.path.exists(frontend_path):
    app.mount("/app", StaticFiles(directory=frontend_path, html=True), name="frontend")

@app.get("/")
def root():
    return RedirectResponse(url="/app/index.html")
