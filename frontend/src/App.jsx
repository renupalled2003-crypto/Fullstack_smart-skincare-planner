import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import RoutinePage from "./pages/RoutinePage";
import SkinProfile from "./pages/SkinProfile";
import ProductGuide from "./pages/ProductGuide";
import UserProfile from "./pages/UserProfile";
import RecommendedProducts from "./pages/RecommendedProducts";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="loading">Checking your session...</p>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/routine" element={<Protected><RoutinePage /></Protected>} />
          <Route path="/skin-profile" element={<Protected><SkinProfile /></Protected>} />
          <Route path="/products" element={<Protected><ProductGuide /></Protected>} />
          <Route path="/recommendations" element={<Protected><RecommendedProducts /></Protected>} />
          <Route path="/profile" element={<Protected><UserProfile /></Protected>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
