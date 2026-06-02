import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Register from "./pages/Register";
import Recognize from "./pages/Recognize";
import Manage from "./pages/Manage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="register" element={<Register />} />
        <Route path="recognize" element={<Recognize />} />
        <Route path="manage" element={<Manage />} />
      </Route>
    </Routes>
  );
}
