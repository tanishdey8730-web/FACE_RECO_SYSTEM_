import { NavLink, Outlet } from "react-router-dom";
import { ScanFace, UserPlus, Search, Users, LayoutDashboard } from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/register", icon: UserPlus, label: "Register Face" },
  { to: "/recognize", icon: Search, label: "Recognize" },
  { to: "/manage", icon: Users, label: "Manage" },
];

export default function Layout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ScanFace size={22} />
          </div>
          <div className="brand-text">
            <h1>FaceReco</h1>
            <span>AI System</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `nav-link${isActive ? " active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          Face Recognition v1.0
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
