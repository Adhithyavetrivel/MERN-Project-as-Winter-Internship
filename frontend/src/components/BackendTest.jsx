import { useState } from "react";
import api from "../services/api";

function BackendTest() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const testBackend = async () => {
    try {
      setLoading(true);

      const response = await api.get("/hello");

      setMessage(response.data.message);
    } catch (error) {
      console.error(error);
      setMessage("Backend connection failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <button
        onClick={testBackend}
        disabled={loading}
        className="rounded-lg bg-orange-500 px-5 py-2 text-white"
      >
        {loading ? "Connecting..." : "Test Backend"}
      </button>

      <p className="mt-3 text-white">{message}</p>
    </div>
  );
}

export default BackendTest;