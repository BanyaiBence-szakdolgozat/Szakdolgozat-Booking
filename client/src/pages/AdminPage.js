import React, { useState, useCallback } from "react";
import axios from "axios";
import AdminDashboard from "./AdminDashboard";
import { API_BASE, authHeaders } from "../api";

function AdminPage() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("adminToken") || "",
  );
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_BASE}/login`, { password });
      sessionStorage.setItem("adminToken", response.data.token);
      setToken(response.data.token);
      setPassword("");
      setNotice("");
    } catch (error) {
      setNotice(error.response?.data?.error || "A szerver nem érhető el!");
    }
  };

  const handleLogout = useCallback(
    async (reason = "") => {
      try {
        await axios.post(`${API_BASE}/logout`, {}, authHeaders(token));
      } catch (error) {}
      sessionStorage.removeItem("adminToken");
      setToken("");
      setNotice(typeof reason === "string" ? reason : "");
    },
    [token],
  );

  if (token) {
    return <AdminDashboard token={token} onLogout={handleLogout} />;
  }

  return (
    <div className="container mt-5 mb-5">
      <h1 className="text-center mb-4 text-primary">Admin belépés</h1>
      <div className="row justify-content-center">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="password">
                    Jelszó
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="d-grid">
                  <button type="submit" className="btn btn-primary">
                    Belépés
                  </button>
                </div>
              </form>
              {notice && (
                <div className="alert alert-danger mt-3">{notice}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPage;
