import urllib.request
from pathlib import Path

import cv2
import numpy as np

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
UPLOADS_DIR = Path(__file__).resolve().parent.parent / "data" / "uploads"

MODEL_URLS = {
    "face_detection_yunet.onnx": (
        "https://github.com/opencv/opencv_zoo/raw/main/models/"
        "face_detection_yunet/face_detection_yunet_2023mar.onnx"
    ),
    "face_recognition_sface.onnx": (
        "https://github.com/opencv/opencv_zoo/raw/main/models/"
        "face_recognition_sface/face_recognition_sface_2021dec.onnx"
    ),
}

RECOGNITION_THRESHOLD = 0.363
DETECTOR_INPUT_SIZE = (320, 320)


class FaceService:
    def __init__(self) -> None:
        MODELS_DIR.mkdir(parents=True, exist_ok=True)
        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        self._ensure_models()
        self.detector = cv2.FaceDetectorYN.create(
            str(MODELS_DIR / "face_detection_yunet.onnx"),
            "",
            DETECTOR_INPUT_SIZE,
            score_threshold=0.7,
            nms_threshold=0.3,
            top_k=5000,
        )
        self.recognizer = cv2.FaceRecognizerSF.create(
            str(MODELS_DIR / "face_recognition_sface.onnx"),
            "",
        )

    def _ensure_models(self) -> None:
        for filename, url in MODEL_URLS.items():
            path = MODELS_DIR / filename
            if not path.exists():
                print(f"Downloading {filename}...")
                urllib.request.urlretrieve(url, path)
                print(f"Saved {filename}")

    def _read_image(self, image_bytes: bytes) -> np.ndarray:
        arr = np.frombuffer(image_bytes, dtype=np.uint8)
        image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Invalid image file. Please upload a valid JPG or PNG.")
        return image

    def _detect_largest_face(self, image: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        h, w = image.shape[:2]
        self.detector.setInputSize((w, h))
        _, faces = self.detector.detect(image)

        if faces is None or len(faces) == 0:
            raise ValueError("No face detected. Please use a clear front-facing photo.")

        areas = []
        for face in faces:
            x, y, fw, fh = face[:4].astype(int)
            areas.append(fw * fh)

        best_idx = int(np.argmax(areas))
        face = faces[best_idx]
        x, y, fw, fh = face[:4].astype(int)
        x, y = max(0, x), max(0, y)
        aligned = self.recognizer.alignCrop(image, face)
        return aligned, np.array([x, y, fw, fh], dtype=int)

    def extract_embedding(self, image_bytes: bytes) -> tuple[list[float], np.ndarray]:
        image = self._read_image(image_bytes)
        aligned, _ = self._detect_largest_face(image)
        feature = self.recognizer.feature(aligned)
        embedding = feature.flatten().tolist()
        return embedding, aligned

    def compare_embeddings(
        self, query: list[float], stored: list[float]
    ) -> float:
        q = np.array(query, dtype=np.float32).reshape(1, -1)
        s = np.array(stored, dtype=np.float32).reshape(1, -1)
        return float(cv2.FaceRecognizerSF.match(q, s, cv2.FaceRecognizerSF_FR_COSINE))

    def recognize_faces(
        self, image_bytes: bytes, known_faces: list[dict]
    ) -> tuple[list[dict], np.ndarray]:
        image = self._read_image(image_bytes)
        h, w = image.shape[:2]
        self.detector.setInputSize((w, h))
        _, faces = self.detector.detect(image)

        if faces is None or len(faces) == 0:
            return [], image

        results = []
        output = image.copy()

        for face in faces:
            x, y, fw, fh = face[:4].astype(int)
            x, y = max(0, x), max(0, y)
            aligned = self.recognizer.alignCrop(image, face)
            feature = self.recognizer.feature(aligned)
            query = feature.flatten().tolist()

            best_name = "Unknown"
            best_score = -1.0
            best_id = None

            for person in known_faces:
                score = self.compare_embeddings(query, person["embedding"])
                if score > best_score:
                    best_score = score
                    best_name = person["name"]
                    best_id = person["id"]

            if best_score < RECOGNITION_THRESHOLD:
                best_name = "Unknown"
                best_id = None

            confidence = max(0.0, min(100.0, best_score * 100)) if best_id else 0.0
            color = (0, 200, 0) if best_id else (0, 0, 255)
            label = f"{best_name} ({confidence:.0f}%)" if best_id else "Unknown"

            cv2.rectangle(output, (x, y), (x + fw, y + fh), color, 2)
            cv2.putText(
                output,
                label,
                (x, max(y - 10, 20)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                color,
                2,
            )

            results.append(
                {
                    "name": best_name,
                    "person_id": best_id,
                    "confidence": round(confidence, 2),
                    "bbox": {"x": int(x), "y": int(y), "w": int(fw), "h": int(fh)},
                }
            )

        return results, output

    def save_upload(self, filename: str, image_bytes: bytes) -> str:
        path = UPLOADS_DIR / filename
        path.write_bytes(image_bytes)
        return str(path)

    def aligned_to_base64(self, aligned: np.ndarray) -> str:
        import base64

        _, buffer = cv2.imencode(".jpg", aligned)
        return base64.b64encode(buffer).decode("utf-8")

    def image_to_base64(self, image: np.ndarray) -> str:
        import base64

        _, buffer = cv2.imencode(".jpg", image)
        return base64.b64encode(buffer).decode("utf-8")
