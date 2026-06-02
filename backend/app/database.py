import json
import sqlite3
from pathlib import Path
from typing import Optional

DB_PATH = Path(__file__).resolve().parent.parent / "data" / "faces.db"


def get_connection() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS persons (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                embedding TEXT NOT NULL,
                image_path TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.commit()


def add_person(name: str, embedding: list[float], image_path: Optional[str] = None) -> int:
    with get_connection() as conn:
        cursor = conn.execute(
            "INSERT INTO persons (name, embedding, image_path) VALUES (?, ?, ?)",
            (name.strip(), json.dumps(embedding), image_path),
        )
        conn.commit()
        return int(cursor.lastrowid)


def get_all_persons() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, name, image_path, created_at FROM persons ORDER BY name"
        ).fetchall()
        return [dict(row) for row in rows]


def get_person_by_id(person_id: int) -> Optional[dict]:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, name, embedding, image_path, created_at FROM persons WHERE id = ?",
            (person_id,),
        ).fetchone()
        return dict(row) if row else None


def get_all_embeddings() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute("SELECT id, name, embedding FROM persons").fetchall()
        result = []
        for row in rows:
            result.append(
                {
                    "id": row["id"],
                    "name": row["name"],
                    "embedding": json.loads(row["embedding"]),
                }
            )
        return result


def delete_person(person_id: int) -> bool:
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM persons WHERE id = ?", (person_id,))
        conn.commit()
        return cursor.rowcount > 0


def person_exists(name: str) -> bool:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT 1 FROM persons WHERE LOWER(name) = LOWER(?)", (name.strip(),)
        ).fetchone()
        return row is not None
