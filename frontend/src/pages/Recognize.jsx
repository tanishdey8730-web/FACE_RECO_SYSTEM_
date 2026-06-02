import { useState } from "react";
import { Search, ScanFace } from "lucide-react";
import ImageUpload from "../components/ImageUpload";
import { recognizeFace } from "../api/client";

export default function Recognize() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [annotatedImage, setAnnotatedImage] = useState(null);

  const handleFileSelect = (selected) => {
    setFile(selected);
    setResults(null);
    setAnnotatedImage(null);
    setError(null);
    if (selected) {
      setPreview(URL.createObjectURL(selected));
    } else {
      setPreview(null);
    }
  };

  const handleRecognize = async () => {
    if (!file) {
      setError("Please upload an image first");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);
    setAnnotatedImage(null);

    try {
      const res = await recognizeFace(file);
      setResults(res.data.results);
      setAnnotatedImage(`data:image/jpeg;base64,${res.data.annotated_image}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Recognition failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Recognize Faces</h2>
        <p>Upload a photo to detect and identify registered people</p>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Upload Image</h3>

          {error && <div className="alert alert-error">{error}</div>}

          <ImageUpload
            preview={preview}
            onFileSelect={handleFileSelect}
            label="Upload a photo with one or more faces"
          />

          <button
            className="btn btn-primary"
            style={{ marginTop: "1.25rem", width: "100%" }}
            onClick={handleRecognize}
            disabled={loading || !file}
          >
            {loading ? (
              <>
                <span className="spinner" /> Analyzing...
              </>
            ) : (
              <>
                <Search size={18} /> Recognize Faces
              </>
            )}
          </button>
        </div>

        <div className="card">
          <h3 className="card-title">Results</h3>

          {results === null ? (
            <div className="empty-state">
              <ScanFace size={48} />
              <p>Upload an image and click Recognize to see results</p>
            </div>
          ) : results.length === 0 ? (
            <div className="empty-state">
              <p>No faces detected in the image</p>
            </div>
          ) : (
            <>
              {annotatedImage && (
                <img
                  src={annotatedImage}
                  alt="Annotated result"
                  className="preview-image"
                  style={{ marginBottom: "1.25rem" }}
                />
              )}
              <div className="results-list">
                {results.map((r, i) => (
                  <div
                    key={i}
                    className={`result-item ${r.person_id ? "known" : "unknown"}`}
                  >
                    <div>
                      <div className="result-name">{r.name}</div>
                      <div className="result-confidence">
                        {r.person_id
                          ? `Confidence: ${r.confidence}%`
                          : "Not in database"}
                      </div>
                    </div>
                    <span
                      className={`badge ${r.person_id ? "badge-known" : "badge-unknown"}`}
                    >
                      {r.person_id ? "Identified" : "Unknown"}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
