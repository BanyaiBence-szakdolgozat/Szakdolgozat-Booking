import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import AppointmentForm, { EMPTY_FORM } from "../components/AppointmentForm";
import { APPOINTMENTS_URL, authHeaders } from "../api";
import { toLocalInput, sortByDate } from "../utils";

const SESSION_EXPIRED = "A munkamenet lejárt, jelentkezzen be újra.";

function AdminDashboard({ token, onLogout }) {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [connectionError, setConnectionError] = useState("");
  const [hasLoadedAppointments, setHasLoadedAppointments] = useState(false);

  const fetchAppointments = useCallback(async () => {
    try {
      const response = await axios.get(APPOINTMENTS_URL, authHeaders(token));
      setAppointments(sortByDate(response.data));
      setHasLoadedAppointments(true);
      setConnectionError("");
    } catch (error) {
      if (error.response?.status === 401) {
        onLogout(SESSION_EXPIRED);
        return;
      }
      setConnectionError(
        error.response?.data?.error || "A szerver nem érhető el.",
      );
      console.error("Hiba:", error);
    }
  }, [token, onLogout]);

  useEffect(() => {
    fetchAppointments();
    const timer = setInterval(fetchAppointments, 5000);
    return () => clearInterval(timer);
  }, [fetchAppointments]);

  const handleSave = async (payload) => {
    try {
      if (editingId) {
        const response = await axios.put(
          `${APPOINTMENTS_URL}/${editingId}`,
          payload,
          authHeaders(token),
        );
        setAppointments((prev) =>
          sortByDate(
            prev.map((item) => (item._id === editingId ? response.data : item)),
          ),
        );
        setMessage("Sikeres módosítás!");
        setEditingId(null);
      } else {
        const response = await axios.post(APPOINTMENTS_URL, payload);
        setAppointments((prev) => sortByDate([...prev, response.data]));
        setMessage("Sikeres foglalás!");
      }
      setIsError(false);
      setTimeout(() => setMessage(""), 3000);
      return true;
    } catch (error) {
      if (error.response?.status === 401) {
        onLogout(SESSION_EXPIRED);
        return false;
      }
      setIsError(true);
      setMessage(error.response?.data?.error || "A szerver nem érhető el!");
      console.error(error);
      return false;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Biztosan törölni szeretnéd?")) return;
    try {
      await axios.delete(`${APPOINTMENTS_URL}/${id}`, authHeaders(token));
      if (editingId === id) setEditingId(null);
      fetchAppointments();
    } catch (error) {
      if (error.response?.status === 401) {
        onLogout(SESSION_EXPIRED);
        return;
      }
      alert(error.response?.data?.error || "Hiba történt a törlés során.");
    }
  };

  const handleEdit = (appointment) => {
    setEditingId(appointment._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const editing = appointments.find((item) => item._id === editingId);
  const initialValues = editing
    ? {
        name: editing.name,
        email: editing.email,
        date: toLocalInput(editing.date),
        service: editing.service,
      }
    : EMPTY_FORM;

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="text-primary mb-0">Admin felület</h1>
        <button
          className="btn btn-outline-secondary"
          onClick={() => onLogout()}
        >
          Kijelentkezés
        </button>
      </div>

      <div className="row">
        {/* ŰRLAP */}
        <div className="col-md-5 mb-4">
          <div
            className={`card shadow-sm ${editingId ? "border-warning" : "border-primary"}`}
          >
            <div
              className={`card-header text-white ${editingId ? "bg-warning text-dark" : "bg-primary"}`}
            >
              <h4 className="mb-0">
                {editingId ? "Foglalás Módosítása" : "Új Foglalás"}
              </h4>
            </div>
            <div className="card-body">
              <AppointmentForm
                key={editingId || "new"}
                initialValues={initialValues}
                submitLabel={
                  editingId ? "Módosítás Mentése" : "Foglalás Rögzítése"
                }
                submitClass={editingId ? "btn-warning" : "btn-success"}
                onSubmit={handleSave}
                onCancel={editingId ? () => setEditingId(null) : undefined}
              />
              {message && (
                <div
                  className={`alert ${isError ? "alert-danger" : "alert-info"} mt-3`}
                >
                  {message}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* LISTA */}
        <div className="col-md-7">
          <div className="card shadow-sm">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Foglalt Időpontok</h4>
              <span className="badge bg-secondary">
                {hasLoadedAppointments ? `${appointments.length} db` : "—"}
              </span>
            </div>
            <div className="card-body">
              {connectionError && (
                <div className="alert alert-warning" role="alert">
                  <strong>Kapcsolati hiba!</strong>
                  <p className="mb-1">{connectionError}</p>
                  <p className="mb-1">
                    {hasLoadedAppointments
                      ? "Az utolsó sikeresen letöltött lista látható. Az adatok elavultak lehetnek."
                      : "A foglalások betöltése még nem sikerült."}
                  </p>
                  <small>A rendszer automatikusan újrapróbálkozik.</small>
                </div>
              )}
              {!hasLoadedAppointments ? (
                <p className="text-muted text-center">
                  {connectionError
                    ? "A foglalások jelenleg nem érhetők el."
                    : "Foglalások betöltése..."}
                </p>
              ) : appointments.length === 0 ? (
                <p className="text-muted text-center">
                  Még nincs rögzített időpont.
                </p>
              ) : (
                <div className="list-group">
                  {appointments.map((app) => (
                    <div
                      key={app._id}
                      className="list-group-item list-group-item-action"
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h5 className="mb-1">{app.name}</h5>
                          <p className="mb-1 text-muted">
                            📅 {new Date(app.date).toLocaleString()}
                          </p>
                          <span className="badge bg-info text-dark me-2">
                            {app.service}
                          </span>
                          <small className="text-muted">{app.email}</small>
                        </div>
                        <div className="btn-group-vertical">
                          <button
                            onClick={() => handleEdit(app)}
                            className="btn btn-outline-warning btn-sm mb-1"
                          >
                            Szerk.
                          </button>
                          <button
                            onClick={() => handleDelete(app._id)}
                            className="btn btn-outline-danger btn-sm"
                          >
                            Törlés
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
