from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, List
import sqlite3
import json
import uuid
import os
from datetime import datetime

app = FastAPI(title="Filter Share Server", version="1.0.0")

# CORS 설정 - 모든 오리진 허용 (개발용)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "filters.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS filters (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            author TEXT DEFAULT 'Anonymous',
            thumbnail TEXT,
            filter_data TEXT NOT NULL,
            tags TEXT DEFAULT '[]',
            likes INTEGER DEFAULT 0,
            downloads INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)
    conn.commit()

    # 기본 샘플 필터 삽입
    existing = conn.execute("SELECT COUNT(*) FROM filters").fetchone()[0]
    if existing == 0:
        sample_filters = [
            {
                "id": str(uuid.uuid4()),
                "name": "선셋 글로우",
                "description": "따뜻한 노을빛 색감의 필터",
                "author": "Manus",
                "thumbnail": None,
                "filter_data": json.dumps({
                    "brightness": 10,
                    "contrast": 15,
                    "saturation": 20,
                    "hue": 10,
                    "blur": 0,
                    "sepia": 30,
                    "grayscale": 0,
                    "invert": False,
                    "overlayColor": "#FF6B3520",
                    "overlayBlendMode": "multiply",
                    "vignette": 30,
                    "grain": 10
                }),
                "tags": json.dumps(["따뜻함", "노을", "빈티지"]),
                "likes": 42,
                "downloads": 128,
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "모노크롬 시네마",
                "description": "시네마틱한 흑백 필터",
                "author": "Manus",
                "thumbnail": None,
                "filter_data": json.dumps({
                    "brightness": 5,
                    "contrast": 25,
                    "saturation": -100,
                    "hue": 0,
                    "blur": 0,
                    "sepia": 0,
                    "grayscale": 100,
                    "invert": False,
                    "overlayColor": None,
                    "overlayBlendMode": "normal",
                    "vignette": 50,
                    "grain": 20
                }),
                "tags": json.dumps(["흑백", "시네마", "드라마틱"]),
                "likes": 87,
                "downloads": 256,
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "민트 프레쉬",
                "description": "청량한 민트 색감의 쿨톤 필터",
                "author": "Manus",
                "thumbnail": None,
                "filter_data": json.dumps({
                    "brightness": 8,
                    "contrast": 5,
                    "saturation": 15,
                    "hue": -20,
                    "blur": 0,
                    "sepia": 0,
                    "grayscale": 0,
                    "invert": False,
                    "overlayColor": "#00CED120",
                    "overlayBlendMode": "screen",
                    "vignette": 15,
                    "grain": 5
                }),
                "tags": json.dumps(["청량", "쿨톤", "여름"]),
                "likes": 63,
                "downloads": 189,
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "빈티지 필름",
                "description": "오래된 필름 카메라 느낌의 빈티지 필터",
                "author": "Manus",
                "thumbnail": None,
                "filter_data": json.dumps({
                    "brightness": -5,
                    "contrast": 10,
                    "saturation": -20,
                    "hue": 5,
                    "blur": 0,
                    "sepia": 60,
                    "grayscale": 0,
                    "invert": False,
                    "overlayColor": "#8B450020",
                    "overlayBlendMode": "multiply",
                    "vignette": 60,
                    "grain": 40
                }),
                "tags": json.dumps(["빈티지", "필름", "레트로"]),
                "likes": 95,
                "downloads": 312,
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "네온 나이트",
                "description": "도시의 밤을 담은 네온 색감 필터",
                "author": "Manus",
                "thumbnail": None,
                "filter_data": json.dumps({
                    "brightness": -10,
                    "contrast": 30,
                    "saturation": 50,
                    "hue": 180,
                    "blur": 0,
                    "sepia": 0,
                    "grayscale": 0,
                    "invert": False,
                    "overlayColor": "#FF00FF15",
                    "overlayBlendMode": "screen",
                    "vignette": 70,
                    "grain": 15
                }),
                "tags": json.dumps(["네온", "야경", "도시"]),
                "likes": 71,
                "downloads": 203,
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "골든 아워",
                "description": "황금빛 오후의 따뜻한 빛 필터",
                "author": "Manus",
                "thumbnail": None,
                "filter_data": json.dumps({
                    "brightness": 15,
                    "contrast": 10,
                    "saturation": 30,
                    "hue": 15,
                    "blur": 0,
                    "sepia": 20,
                    "grayscale": 0,
                    "invert": False,
                    "overlayColor": "#FFD70025",
                    "overlayBlendMode": "overlay",
                    "vignette": 25,
                    "grain": 8
                }),
                "tags": json.dumps(["골든아워", "따뜻함", "오후"]),
                "likes": 110,
                "downloads": 380,
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            }
        ]
        for f in sample_filters:
            conn.execute(
                "INSERT INTO filters VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                (f["id"], f["name"], f["description"], f["author"],
                 f["thumbnail"], f["filter_data"], f["tags"],
                 f["likes"], f["downloads"], f["created_at"], f["updated_at"])
            )
        conn.commit()
    conn.close()

# 앱 시작 시 DB 초기화
init_db()

# ─── 모델 ───────────────────────────────────────────────────────────────────

class FilterCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    author: Optional[str] = "Anonymous"
    thumbnail: Optional[str] = None
    filter_data: dict
    tags: Optional[List[str]] = []

class FilterUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    thumbnail: Optional[str] = None
    filter_data: Optional[dict] = None
    tags: Optional[List[str]] = None

# ─── 라우터 ──────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "Filter Share Server v1.0", "status": "running"}

@app.get("/filters")
def list_filters(
    search: Optional[str] = None,
    tag: Optional[str] = None,
    sort: Optional[str] = "created_at",
    order: Optional[str] = "desc",
    limit: int = 50,
    offset: int = 0
):
    """필터 목록 조회 (검색, 태그 필터, 정렬 지원)"""
    conn = get_db()
    query = "SELECT * FROM filters WHERE 1=1"
    params = []

    if search:
        query += " AND (name LIKE ? OR description LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%"])

    if tag:
        query += " AND tags LIKE ?"
        params.append(f"%{tag}%")

    allowed_sorts = ["created_at", "likes", "downloads", "name"]
    if sort not in allowed_sorts:
        sort = "created_at"
    order = "DESC" if order.lower() == "desc" else "ASC"

    query += f" ORDER BY {sort} {order} LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    rows = conn.execute(query, params).fetchall()
    total = conn.execute("SELECT COUNT(*) FROM filters").fetchone()[0]
    conn.close()

    filters = []
    for row in rows:
        f = dict(row)
        f["filter_data"] = json.loads(f["filter_data"])
        f["tags"] = json.loads(f["tags"])
        filters.append(f)

    return {"total": total, "filters": filters}

@app.get("/filters/{filter_id}")
def get_filter(filter_id: str):
    """특정 필터 조회 및 다운로드 카운트 증가"""
    conn = get_db()
    row = conn.execute("SELECT * FROM filters WHERE id = ?", (filter_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Filter not found")

    conn.execute("UPDATE filters SET downloads = downloads + 1 WHERE id = ?", (filter_id,))
    conn.commit()

    f = dict(row)
    f["filter_data"] = json.loads(f["filter_data"])
    f["tags"] = json.loads(f["tags"])
    conn.close()
    return f

@app.post("/filters", status_code=201)
def create_filter(filter_in: FilterCreate):
    """새 필터 생성"""
    conn = get_db()
    filter_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()

    conn.execute(
        "INSERT INTO filters VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        (
            filter_id,
            filter_in.name,
            filter_in.description,
            filter_in.author,
            filter_in.thumbnail,
            json.dumps(filter_in.filter_data),
            json.dumps(filter_in.tags),
            0, 0, now, now
        )
    )
    conn.commit()

    row = conn.execute("SELECT * FROM filters WHERE id = ?", (filter_id,)).fetchone()
    conn.close()

    f = dict(row)
    f["filter_data"] = json.loads(f["filter_data"])
    f["tags"] = json.loads(f["tags"])
    return f

@app.put("/filters/{filter_id}")
def update_filter(filter_id: str, filter_upd: FilterUpdate):
    """필터 수정"""
    conn = get_db()
    row = conn.execute("SELECT * FROM filters WHERE id = ?", (filter_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Filter not found")

    updates = {}
    if filter_upd.name is not None:
        updates["name"] = filter_upd.name
    if filter_upd.description is not None:
        updates["description"] = filter_upd.description
    if filter_upd.thumbnail is not None:
        updates["thumbnail"] = filter_upd.thumbnail
    if filter_upd.filter_data is not None:
        updates["filter_data"] = json.dumps(filter_upd.filter_data)
    if filter_upd.tags is not None:
        updates["tags"] = json.dumps(filter_upd.tags)
    updates["updated_at"] = datetime.utcnow().isoformat()

    set_clause = ", ".join([f"{k} = ?" for k in updates.keys()])
    conn.execute(
        f"UPDATE filters SET {set_clause} WHERE id = ?",
        list(updates.values()) + [filter_id]
    )
    conn.commit()

    row = conn.execute("SELECT * FROM filters WHERE id = ?", (filter_id,)).fetchone()
    conn.close()

    f = dict(row)
    f["filter_data"] = json.loads(f["filter_data"])
    f["tags"] = json.loads(f["tags"])
    return f

@app.delete("/filters/{filter_id}")
def delete_filter(filter_id: str):
    """필터 삭제"""
    conn = get_db()
    row = conn.execute("SELECT * FROM filters WHERE id = ?", (filter_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Filter not found")

    conn.execute("DELETE FROM filters WHERE id = ?", (filter_id,))
    conn.commit()
    conn.close()
    return {"message": "Filter deleted successfully"}

@app.post("/filters/{filter_id}/like")
def like_filter(filter_id: str):
    """필터 좋아요"""
    conn = get_db()
    row = conn.execute("SELECT * FROM filters WHERE id = ?", (filter_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Filter not found")

    conn.execute("UPDATE filters SET likes = likes + 1 WHERE id = ?", (filter_id,))
    conn.commit()
    new_likes = conn.execute("SELECT likes FROM filters WHERE id = ?", (filter_id,)).fetchone()[0]
    conn.close()
    return {"likes": new_likes}

@app.get("/tags")
def list_tags():
    """사용 중인 태그 목록 조회"""
    conn = get_db()
    rows = conn.execute("SELECT tags FROM filters").fetchall()
    conn.close()

    all_tags = set()
    for row in rows:
        tags = json.loads(row[0])
        all_tags.update(tags)

    return {"tags": sorted(list(all_tags))}
