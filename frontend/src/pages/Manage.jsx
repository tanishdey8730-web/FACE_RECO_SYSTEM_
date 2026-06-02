import { useEffect, useState } from "react";
import { Trash2, Users, RefreshCw } from "lucide-react";
import { getPersons, deletePerson } from "../api/client";

export default function Manage() {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [message, setMessage] = useState(null);

  const loadPersons = () => {
    setLoading(true);
    getPersons()
      .then((res) => setPersons(res.data.persons))
      .catch(() => setMessage({ type: "error", text: "Failed to load persons" }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPersons();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from the database?`)) return;

    setDeleting(id);
    try {
      await deletePerson(id);
      setMessage({ type: "success", text: `Removed ${name}` });
      setPersons((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setMessage({ type: "error", text: "Failed to delete person" });
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2>Manage Faces</h2>
          <p>View and remove registered people from the database</p>
        </div>
        <button className="btn btn-primary" onClick={loadPersons} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {message && (
        <div className={`alert alert-${message.type === "success" ? "success" : "error"}`}>
          {message.text}
        </div>
      )}

      <div className="card">
        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Loading...</p>
        ) : persons.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <p>No registered faces yet.</p>
          </div>
        ) : (
          <table className="persons-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {persons.map((p) => (
                <tr key={p.id}>
                  <td style={{ color: "var(--text-muted)" }}>#{p.id}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div className="person-avatar">
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <strong>{p.name}</strong>
                    </div>
                  </td>
                  <td style={{ color: "var(--text-muted)" }}>
                    {new Date(p.created_at).toLocaleString()}
                  </td>
                  <td>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(p.id, p.name)}
                      disabled={deleting === p.id}
                    >
                      {deleting === p.id ? (
                        <span className="spinner" />
                      ) : (
                        <>
                          <Trash2 size={16} /> Remove
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
