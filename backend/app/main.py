import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database import (
    add_person,
    delete_person,
    get_all_embeddings,
    get_all_persons,
    get_person_by_id,
    init_db,
    person_exists,
)
from app.face_service import FaceService

face_service: FaceService


@asynccontextmanager
async def lifespan(app: FastAPI):
    global face_service
    init_db()
    face_service = FaceService()
    yield


app = FastAPI(
    title="Face Recognition API",
    description="Professional face registration and recognition system",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health():
    persons = get_all_persons()
    return {
        "status": "ok",
        "registered_faces": len(persons),
        "message": "Face Recognition API is running",
    }


@app.get("/api/persons")
async def list_persons():
    return {"persons": get_all_persons()}


@app.post("/api/register")
async def register_person(
    name: str = Form(...),
    image: UploadFile = File(...),
):
    if not name or not name.strip():
        raise HTTPException(status_code=400, detail="Name is required")

    if person_exists(name):
        raise HTTPException(
            status_code=409,
            detail=f"A person named '{name.strip()}' is already registered",
        )

    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    image_bytes = await image.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image must be under 10MB")

    try:
        embedding, aligned = face_service.extract_embedding(image_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    ext = image.filename.split(".")[-1] if image.filename and "." in image.filename else "jpg"
    filename = f"{uuid.uuid4().hex}.{ext}"
    image_path = face_service.save_upload(filename, image_bytes)

    person_id = add_person(name.strip(), embedding, image_path)

    return {
        "success": True,
        "person_id": person_id,
        "name": name.strip(),
        "message": f"Successfully registered {name.strip()}",
        "face_preview": face_service.aligned_to_base64(aligned),
    }


@app.post("/api/recognize")
async def recognize_person(image: UploadFile = File(...)):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    image_bytes = await image.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image must be under 10MB")

    known_faces = get_all_embeddings()
    if not known_faces:
        raise HTTPException(
            status_code=400,
            detail="No registered faces. Please register at least one person first.",
        )

    try:
        results, annotated = face_service.recognize_faces(image_bytes, known_faces)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {
        "faces_detected": len(results),
        "results": results,
        "annotated_image": face_service.image_to_base64(annotated),
    }


@app.delete("/api/persons/{person_id}")
async def remove_person(person_id: int):
    person = get_person_by_id(person_id)
    if not person:
        raise HTTPException(status_code=404, detail="Person not found")

    delete_person(person_id)
    return {"success": True, "message": f"Removed {person['name']}"}


@app.get("/api/stats")
async def stats():
    persons = get_all_persons()
    return {
        "total_registered": len(persons),
        "persons": persons,
    }
