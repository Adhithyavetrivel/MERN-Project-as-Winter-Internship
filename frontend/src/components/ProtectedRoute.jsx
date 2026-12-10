import { cloneElement, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api, { apiMessage } from "../services/api";

function ProtectedRoute({ children, roles }) {
  const [session, setSession] = useState(null);

  useEffect(() => {
    const request = new AbortController();
    api.get("/auth/me", { signal: request.signal })
      .then(({ data }) => setSession(data))
      .catch((error) => {
        if (!request.signal.aborted) {
          setSession(error.response?.status === 401
            ? { signedOut: true }
            : { error: apiMessage(error, "Unable to check your session. Reload to try again.") });
        }
      });
    return () => request.abort();
  }, []);

  if (!session) return <p role="status">Checking session…</p>;
  if (session.signedOut) return <Navigate to="/login" replace />;
  if (session.error) return <p role="alert">{session.error}</p>;
  if (roles && !roles.includes(session.user.role)) return <Navigate to="/dashboard" replace />;
  return cloneElement(children, { user: session.user });
}

export default ProtectedRoute;
