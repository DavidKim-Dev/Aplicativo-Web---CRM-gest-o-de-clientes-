from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
import secrets
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Any

from fastapi import FastAPI, APIRouter, Request, Response, HTTPException, Depends, Query
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

# ------------------------------ MongoDB ------------------------------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# ------------------------------ App ---------------------------------
app = FastAPI(title="Seu CRM API")
api = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"
JWT_SECRET = os.environ["JWT_SECRET"]

# ------------------------------ Utils --------------------------------
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

def new_id() -> str:
    return str(uuid.uuid4())

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "type": "access",
               "exp": datetime.now(timezone.utc) + timedelta(hours=12)}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "type": "refresh",
               "exp": datetime.now(timezone.utc) + timedelta(days=7)}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def set_auth_cookies(response: Response, access: str, refresh: str) -> None:
    response.set_cookie("access_token", access, httponly=True, secure=True,
                        samesite="none", max_age=60 * 60 * 12, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=True,
                        samesite="none", max_age=60 * 60 * 24 * 7, path="/")

def clear_auth_cookies(response: Response) -> None:
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")

def sanitize_user(u: dict) -> dict:
    return {
        "id": u["id"],
        "email": u["email"],
        "name": u.get("name", ""),
        "role": u.get("role", "user"),
        "created_at": u.get("created_at"),
    }

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Não autenticado")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Tipo de token inválido")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Usuário não encontrado")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")

# ------------------------------ Models -------------------------------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1, max_length=80)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class ClientIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    email: Optional[str] = ""
    phone: Optional[str] = ""
    company: Optional[str] = ""
    role: Optional[str] = ""
    tags: List[str] = []
    status: str = "active"  # active | inactive | lead
    notes: Optional[str] = ""

class DealIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: str
    client_id: Optional[str] = None
    client_name: Optional[str] = ""
    value: float = 0.0
    stage: str = "lead"  # lead | qualified | proposal | negotiation | won | lost
    probability: int = 20
    expected_close: Optional[str] = None  # ISO date

class DealStageIn(BaseModel):
    stage: str

class TaskIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: str
    description: Optional[str] = ""
    due_date: Optional[str] = None  # ISO date
    priority: str = "medium"  # low | medium | high
    status: str = "pending"  # pending | done
    client_id: Optional[str] = None
    client_name: Optional[str] = ""

class TaskToggleIn(BaseModel):
    status: str

class NoteIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    client_id: str
    kind: str = "note"  # note | call | email | meeting
    content: str

# ------------------------------ Auth ---------------------------------
@api.post("/auth/register")
async def register(payload: RegisterIn, response: Response):
    email = payload.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email já cadastrado")
    user = {
        "id": new_id(),
        "email": email,
        "name": payload.name.strip(),
        "role": "user",
        "password_hash": hash_password(payload.password),
        "created_at": now_iso(),
    }
    await db.users.insert_one(user)
    access = create_access_token(user["id"], user["email"])
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    return sanitize_user(user)

@api.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")
    access = create_access_token(user["id"], user["email"])
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    return sanitize_user(user)

@api.post("/auth/logout")
async def logout(response: Response, user: dict = Depends(get_current_user)):
    clear_auth_cookies(response)
    return {"ok": True}

@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return sanitize_user(user)

# ------------------------------ Clients ------------------------------
@api.get("/clients")
async def list_clients(search: str = "", status: str = "", user: dict = Depends(get_current_user)):
    query: dict = {"owner_id": user["id"]}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"company": {"$regex": search, "$options": "i"}},
        ]
    docs = await db.clients.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs

@api.post("/clients")
async def create_client(payload: ClientIn, user: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    doc.update({
        "id": new_id(),
        "owner_id": user["id"],
        "created_at": now_iso(),
        "updated_at": now_iso(),
    })
    await db.clients.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.get("/clients/{client_id}")
async def get_client(client_id: str, user: dict = Depends(get_current_user)):
    doc = await db.clients.find_one({"id": client_id, "owner_id": user["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Cliente não encontrado")
    return doc

@api.put("/clients/{client_id}")
async def update_client(client_id: str, payload: ClientIn, user: dict = Depends(get_current_user)):
    updates = payload.model_dump()
    updates["updated_at"] = now_iso()
    r = await db.clients.update_one({"id": client_id, "owner_id": user["id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(404, "Cliente não encontrado")
    doc = await db.clients.find_one({"id": client_id}, {"_id": 0})
    return doc

@api.delete("/clients/{client_id}")
async def delete_client(client_id: str, user: dict = Depends(get_current_user)):
    r = await db.clients.delete_one({"id": client_id, "owner_id": user["id"]})
    if r.deleted_count == 0:
        raise HTTPException(404, "Cliente não encontrado")
    await db.notes.delete_many({"client_id": client_id, "owner_id": user["id"]})
    return {"ok": True}

# ------------------------------ Deals --------------------------------
STAGES = ["lead", "qualified", "proposal", "negotiation", "won", "lost"]

@api.get("/deals")
async def list_deals(user: dict = Depends(get_current_user)):
    docs = await db.deals.find({"owner_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs

@api.post("/deals")
async def create_deal(payload: DealIn, user: dict = Depends(get_current_user)):
    if payload.stage not in STAGES:
        raise HTTPException(400, "Estágio inválido")
    doc = payload.model_dump()
    # attach client name if possible
    if payload.client_id and not payload.client_name:
        c = await db.clients.find_one({"id": payload.client_id, "owner_id": user["id"]}, {"_id": 0, "name": 1})
        if c:
            doc["client_name"] = c["name"]
    doc.update({
        "id": new_id(),
        "owner_id": user["id"],
        "created_at": now_iso(),
        "updated_at": now_iso(),
    })
    await db.deals.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.put("/deals/{deal_id}")
async def update_deal(deal_id: str, payload: DealIn, user: dict = Depends(get_current_user)):
    if payload.stage not in STAGES:
        raise HTTPException(400, "Estágio inválido")
    updates = payload.model_dump()
    updates["updated_at"] = now_iso()
    r = await db.deals.update_one({"id": deal_id, "owner_id": user["id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(404, "Negócio não encontrado")
    return await db.deals.find_one({"id": deal_id}, {"_id": 0})

@api.patch("/deals/{deal_id}/stage")
async def move_deal_stage(deal_id: str, payload: DealStageIn, user: dict = Depends(get_current_user)):
    if payload.stage not in STAGES:
        raise HTTPException(400, "Estágio inválido")
    r = await db.deals.update_one(
        {"id": deal_id, "owner_id": user["id"]},
        {"$set": {"stage": payload.stage, "updated_at": now_iso()}},
    )
    if r.matched_count == 0:
        raise HTTPException(404, "Negócio não encontrado")
    return await db.deals.find_one({"id": deal_id}, {"_id": 0})

@api.delete("/deals/{deal_id}")
async def delete_deal(deal_id: str, user: dict = Depends(get_current_user)):
    r = await db.deals.delete_one({"id": deal_id, "owner_id": user["id"]})
    if r.deleted_count == 0:
        raise HTTPException(404, "Negócio não encontrado")
    return {"ok": True}

# ------------------------------ Tasks --------------------------------
@api.get("/tasks")
async def list_tasks(user: dict = Depends(get_current_user)):
    docs = await db.tasks.find({"owner_id": user["id"]}, {"_id": 0}).sort("due_date", 1).to_list(1000)
    return docs

@api.post("/tasks")
async def create_task(payload: TaskIn, user: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    if payload.client_id and not payload.client_name:
        c = await db.clients.find_one({"id": payload.client_id, "owner_id": user["id"]}, {"_id": 0, "name": 1})
        if c:
            doc["client_name"] = c["name"]
    doc.update({
        "id": new_id(),
        "owner_id": user["id"],
        "created_at": now_iso(),
    })
    await db.tasks.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.patch("/tasks/{task_id}")
async def toggle_task(task_id: str, payload: TaskToggleIn, user: dict = Depends(get_current_user)):
    r = await db.tasks.update_one(
        {"id": task_id, "owner_id": user["id"]},
        {"$set": {"status": payload.status}},
    )
    if r.matched_count == 0:
        raise HTTPException(404, "Tarefa não encontrada")
    return await db.tasks.find_one({"id": task_id}, {"_id": 0})

@api.delete("/tasks/{task_id}")
async def delete_task(task_id: str, user: dict = Depends(get_current_user)):
    r = await db.tasks.delete_one({"id": task_id, "owner_id": user["id"]})
    if r.deleted_count == 0:
        raise HTTPException(404, "Tarefa não encontrada")
    return {"ok": True}

# ------------------------------ Notes / Interactions -----------------
@api.get("/clients/{client_id}/notes")
async def list_notes(client_id: str, user: dict = Depends(get_current_user)):
    docs = await db.notes.find(
        {"client_id": client_id, "owner_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(500)
    return docs

@api.post("/notes")
async def create_note(payload: NoteIn, user: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    doc.update({
        "id": new_id(),
        "owner_id": user["id"],
        "created_at": now_iso(),
    })
    await db.notes.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api.delete("/notes/{note_id}")
async def delete_note(note_id: str, user: dict = Depends(get_current_user)):
    r = await db.notes.delete_one({"id": note_id, "owner_id": user["id"]})
    if r.deleted_count == 0:
        raise HTTPException(404, "Anotação não encontrada")
    return {"ok": True}

# ------------------------------ Dashboard ----------------------------
@api.get("/dashboard/metrics")
async def dashboard_metrics(user: dict = Depends(get_current_user)):
    owner = {"owner_id": user["id"]}
    total_clients = await db.clients.count_documents(owner)
    active_clients = await db.clients.count_documents({**owner, "status": "active"})
    open_deals_count = await db.deals.count_documents({**owner, "stage": {"$nin": ["won", "lost"]}})
    won_deals = await db.deals.find({**owner, "stage": "won"}, {"_id": 0}).to_list(5000)
    open_deals = await db.deals.find({**owner, "stage": {"$nin": ["won", "lost"]}}, {"_id": 0}).to_list(5000)
    lost_deals = await db.deals.find({**owner, "stage": "lost"}, {"_id": 0}).to_list(5000)
    won_value = sum(float(d.get("value", 0)) for d in won_deals)
    pipeline_value = sum(float(d.get("value", 0)) for d in open_deals)
    total_closed = len(won_deals) + len(lost_deals)
    conversion = (len(won_deals) / total_closed * 100.0) if total_closed else 0.0

    # pipeline distribution
    stages = {s: 0 for s in STAGES}
    stages_value = {s: 0.0 for s in STAGES}
    all_deals = await db.deals.find(owner, {"_id": 0}).to_list(5000)
    for d in all_deals:
        s = d.get("stage", "lead")
        if s in stages:
            stages[s] += 1
            stages_value[s] += float(d.get("value", 0))

    # revenue over last 6 months (won deals grouped by month of updated_at)
    now = datetime.now(timezone.utc)
    months = []
    for i in range(5, -1, -1):
        y = now.year
        m = now.month - i
        while m <= 0:
            m += 12
            y -= 1
        months.append((y, m))
    labels = [f"{y:04d}-{m:02d}" for (y, m) in months]
    revenue = {lab: 0.0 for lab in labels}
    for d in won_deals:
        ts = d.get("updated_at") or d.get("created_at")
        if not ts:
            continue
        try:
            dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
            key = f"{dt.year:04d}-{dt.month:02d}"
            if key in revenue:
                revenue[key] += float(d.get("value", 0))
        except Exception:
            continue

    upcoming_tasks = await db.tasks.find(
        {**owner, "status": "pending"}, {"_id": 0}
    ).sort("due_date", 1).to_list(5)

    return {
        "total_clients": total_clients,
        "active_clients": active_clients,
        "open_deals_count": open_deals_count,
        "pipeline_value": pipeline_value,
        "won_value": won_value,
        "conversion_rate": round(conversion, 1),
        "stages_count": stages,
        "stages_value": stages_value,
        "revenue_series": [{"month": lab, "value": revenue[lab]} for lab in labels],
        "upcoming_tasks": upcoming_tasks,
    }

# ------------------------------ Health -------------------------------
@api.get("/")
async def root():
    return {"service": "Seu CRM", "status": "ok"}

# ------------------------------ Startup ------------------------------
async def seed_admin() -> None:
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com").lower().strip()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    admin_name = os.environ.get("ADMIN_NAME", "Admin")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": new_id(),
            "email": admin_email,
            "name": admin_name,
            "role": "admin",
            "password_hash": hash_password(admin_password),
            "created_at": now_iso(),
        })
    else:
        # keep password in sync with env
        if not verify_password(admin_password, existing.get("password_hash", "")):
            await db.users.update_one(
                {"email": admin_email},
                {"$set": {"password_hash": hash_password(admin_password), "name": admin_name}},
            )

@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.clients.create_index([("owner_id", 1), ("created_at", -1)])
    await db.deals.create_index([("owner_id", 1), ("stage", 1)])
    await db.tasks.create_index([("owner_id", 1), ("due_date", 1)])
    await db.notes.create_index([("client_id", 1), ("created_at", -1)])
    await seed_admin()

# CORS
_origins_env = os.environ.get("CORS_ORIGINS", "")
_origins = [o.strip() for o in _origins_env.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins or ["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
