import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";

export default function ImageUpload({ onFileSelect, preview, label }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    onFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const clear = (e) => {
    e.stopPropagation();
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      className={`upload-zone${dragOver ? " drag-over" : ""}${preview ? " has-image" : ""}`}
      onClick={() => !preview && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {preview ? (
        <div style={{ position: "relative" }}>
          <img src={preview} alt="Preview" className="preview-image" />
          <button
            type="button"
            onClick={clear}
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              background: "var(--danger)",
              color: "white",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <div className="upload-icon">
            <Upload size={40} />
          </div>
          <p>
            {label || "Drag & drop an image here, or "}
            <span>browse files</span>
          </p>
          <p style={{ fontSize: "0.8rem", marginTop: "0.5rem", color: "var(--text-muted)" }}>
            JPG, PNG — max 10MB
          </p>
        </>
      )}
    </div>
  );
}
