import React, { useState } from "react";
import axios from "axios";
import AppointmentForm from "../components/AppointmentForm";
import { APPOINTMENTS_URL } from "../api";

function BookingPage() {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleCreate = async (payload) => {
    try {
      await axios.post(APPOINTMENTS_URL, payload);
      setIsError(false);
      setMessage("Sikeres foglalás! Az időpontját rögzítettük.");
      return true;
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.error || "A szerver nem érhető el!");
      console.error(error);
      return false;
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="text-center mb-4 text-primary">Időpontfoglalás</h1>

      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm border-primary">
            <div className="card-header text-white bg-primary">
              <h4 className="mb-0">Új Foglalás</h4>
            </div>
            <div className="card-body">
              <AppointmentForm
                submitLabel="Foglalás Rögzítése"
                onSubmit={handleCreate}
              />
              {message && (
                <div
                  className={`alert ${isError ? "alert-danger" : "alert-success"} mt-3`}
                >
                  {message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingPage;
