# Face Recognition System

A professional full-stack face recognition web application with a **React** frontend and **Python FastAPI** backend powered by **OpenCV** deep learning models (YuNet + SFace).

## Features

- **Register faces** — Add people with name and photo
- **Recognize faces** — Upload images to detect and identify registered people
- **Manage database** — View and delete registered persons
- **Dashboard** — System overview and quick actions
- **AI models** — OpenCV YuNet (detection) + SFace (128-d embedding recognition)

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, React Router, Axios |
| Backend  | FastAPI, OpenCV, SQLite, NumPy      |
| AI       | YuNet face detector + SFace recognizer |

## Project Structure

```
face reco/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI routes
│   │   ├── face_service.py  # OpenCV face AI logic
│   │   └── database.py      # SQLite storage
│   ├── models/              # Auto-downloaded ONNX models
│   ├── data/                # Database & uploads
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/           # Dashboard, Register, Recognize, Manage
│   │   ├── components/
│   │   └── api/
│   └── package.json
└── README.md
```

## Setup & Run

### Prerequisites

- Python 3.10+
- Node.js 18+

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

On first run, OpenCV models (~15MB) download automatically to `backend/models/`.

API docs: http://127.0.0.1:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Usage

1. **Register** — Go to *Register Face*, enter a name, upload a clear front-facing photo.
2. **Recognize** — Go to *Recognize*, upload a photo with one or more faces.
3. **Manage** — View or remove registered people from *Manage*.

## API Endpoints

| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| GET    | `/api/health`      | Health check             |
| GET    | `/api/persons`     | List registered persons  |
| POST   | `/api/register`    | Register a new face      |
| POST   | `/api/recognize`   | Recognize faces in image |
| DELETE | `/api/persons/{id}`| Remove a person          |

## Tips for Best Accuracy

- Use well-lit, front-facing photos
- One face per registration photo
- Avoid sunglasses, masks, or heavy shadows
- Register multiple people before testing recognition
