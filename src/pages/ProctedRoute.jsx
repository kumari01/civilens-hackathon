import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("civilens_auth_token");

  if (!token) {
    return <Navigate to="/dept-admin-login" replace />;
  }

  return children;
};

export default ProtectedRoute;