import { useState } from "react";
import { UserPlus, CheckCircle } from "lucide-react";
import ImageUpload from "../components/ImageUpload";
import { registerPerson } from "../api/client";

export default function Register() {
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [facePreview, setFacePreview] = useState(null);

  const handleFileSelect = (selected) => {
    setFile(selected);
    setSuccess(null);
    setError(null);
    setFacePreview(null);
    if (selected) {
      setPreview(URL.createObjectURL(selected));
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a name");
      return;
    }
    if (!file) {
      setError("Please upload a photo");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await registerPerson(name.trim(), file);
      setSuccess(res.data.message);
      setFacePreview(`data:image/jpeg;base64,${res.data.face_preview}`);
      setName("");
      setFile(null);
      setPreview(null);
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Register Face</h2>
        <p>Add a new person to the recognition database with a clear front-facing photo</p>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Person Details</h3>

          {success && (
            <div className="alert alert-success">
              <CheckCircle size={18} />
              {success}
            </div>
          )}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                className="form-input"
                type="text"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Face Photo</label>
              <ImageUpload
                preview={preview}
                onFileSelect={handleFileSelect}
                label="Upload a clear front-facing photo"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" /> Processing...
                </>
              ) : (
                <>
                  <UserPlus size={18} /> Register Face
                </>
              )}
            </button>
          </form>
        </div>

        <div className="card">
          <h3 className="card-title">Detected Face Preview</h3>
          {facePreview ? (
            <img
              src={facePreview}
              alt="Aligned face"
              className="preview-image"
              style={{ margin: "0 auto" }}
            />
          ) : (
            <div className="empty-state">
              <UserPlus size={48} />
              <p>After registration, the aligned face crop will appear here</p>
            </div>
          )}

          <div style={{ marginTop: "1.5rem", padding: "1rem", background: "var(--bg-secondary)", borderRadius: "var(--radius)" }}>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.5rem", fontWeight: 600 }}>
              Tips for best results
            </p>
            <ul style={{ fontSize: "0.8rem", color: "var(--text-muted)", paddingLeft: "1.25rem", lineHeight: 1.8 }}>
              <li>Use a well-lit, front-facing photo</li>
              <li>Only one face should be visible</li>
              <li>Avoid sunglasses, masks, or heavy shadows</li>
              <li>Higher resolution images work better</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
