import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, ScanFace, UserPlus, Search, Activity } from "lucide-react";
import { getStats } from "../api/client";

export default function Dashboard() {
  const [stats, setStats] = useState({ total_registered: 0, persons: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of your face recognition system</p>
      </div>

      <div className="hero-card">
        <h2>Welcome to FaceReco</h2>
        <p>
          Register faces, then upload photos to identify people instantly using
          AI-powered facial recognition with OpenCV deep learning models.
        </p>
        <div className="quick-actions">
          <Link to="/register" className="quick-action-btn">
            <UserPlus size={16} /> Register a Face
          </Link>
          <Link to="/recognize" className="quick-action-btn">
            <Search size={16} /> Recognize Now
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>{loading ? "—" : stats.total_registered}</h3>
            <p>Registered Faces</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">
            <ScanFace size={24} />
          </div>
          <div className="stat-info">
            <h3>Active</h3>
            <p>System Status</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">
            <Activity size={24} />
          </div>
          <div className="stat-info">
            <h3>SFace</h3>
            <p>AI Model</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Recently Registered</h3>
        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Loading...</p>
        ) : stats.persons.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <p>No faces registered yet. Start by registering someone.</p>
            <Link to="/register" className="btn btn-primary" style={{ marginTop: "1rem" }}>
              <UserPlus size={16} /> Register First Face
            </Link>
          </div>
        ) : (
          <table className="persons-table">
            <thead>
              <tr>
                <th>Person</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {stats.persons.slice(0, 5).map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div className="person-avatar">
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      {p.name}
                    </div>
                  </td>
                  <td style={{ color: "var(--text-muted)" }}>
                    {new Date(p.created_at).toLocaleDateString()}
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
