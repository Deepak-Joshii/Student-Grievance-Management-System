import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../utils/api";

function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await API.get("/api/grievances"); 
        // if this works → token is valid
        if (res.status === 200) setIsAuth(true);
      } catch {
        setIsAuth(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) return <h2 style={{ textAlign: "center" }}>Loading...</h2>;

  if (!isAuth) return <Navigate to="/login" />;

  return children;
}

export default ProtectedRoute;