import React from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import BookingPage from "./pages/BookingPage";
import AdminPage from "./pages/AdminPage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <nav className="navbar navbar-expand navbar-dark bg-dark">
        <div className="container">
          <span className="navbar-brand">Időpontfoglaló Rendszer</span>
          <div className="navbar-nav">
            <NavLink to="/" end className="nav-link">
              Foglalás
            </NavLink>

            <NavLink to="/admin" className="nav-link">
              Admin
            </NavLink>
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<BookingPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route
          path="*"
          element={<p className="text-center mt-5">Az oldal nem található.</p>}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
