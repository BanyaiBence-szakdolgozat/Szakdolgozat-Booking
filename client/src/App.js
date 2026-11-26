import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; 

const API_URL = `http://${window.location.hostname}:5000/api/appointments`;

const toLocalInput = (IsoString) => {
  const d = new Date(IsoString);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const sortByDate = (list) => [...list].sort((a, b) => new Date(a.date) - new Date(b.date));

function App() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    date: '',
    service: 'Hajvágás'
  });
  
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [appointments, setAppointments] = useState([]);
  
  const [editingId, setEditingId] = useState(null);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(API_URL);
      setAppointments(sortByDate(response.data));
    } catch (error) {
      console.error('Hiba:', error);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Biztosan törölni szeretnéd?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchAppointments();
      if (editingId === id) handleCancel();
    } catch (error) {
      alert(error.response?.data?.error || 'Hiba történt a törlés során.');
    }
  };

  const handleEdit = (appointment) => {
    setEditingId(appointment._id);
    setFormData({
      name: appointment.name,
      email: appointment.email,
      date: toLocalInput(appointment.date),
      service: appointment.service
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', date: '', service: 'Hajvágás' });
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, date: new Date(formData.date).toISOString() };

    try {
      if (editingId) {
        const response = await axios.put(`${API_URL}/${editingId}`, payload);
        setMessage('Sikeres módosítás!');
        setAppointments(prev => sortByDate(prev.map(item => item._id === editingId ? response.data : item)));
      } else {
        const response = await axios.post(API_URL, payload);
        setMessage('Sikeres foglalás!');
        setAppointments(prev => sortByDate([...prev, response.data]));
      }

      setIsError(false);
      setTimeout(() => setMessage(''), 3000);
      handleCancel();
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.error || 'A szerver enm érhető el');
      console.error(error);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="text-center mb-4 text-primary">Időpontfoglaló Rendszer</h1>
      
      <div className="row">
        {/* ŰRLAP */}
        <div className="col-md-5 mb-4">
          <div className={`card shadow-sm ${editingId ? 'border-warning' : 'border-primary'}`}>
            <div className={`card-header text-white ${editingId ? 'bg-warning text-dark' : 'bg-primary'}`}>
              <h4 className="mb-0">
                {editingId ? 'Foglalás Módosítása' : 'Új Foglalás'}
              </h4>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Név</label>
                  <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
                </div>
                
                <div className="mb-3">
                  <label className="form-label">Email cím</label>
                  <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                </div>

                <div className="mb-3">
                  <label className="form-label">Dátum</label>
                  <input type="datetime-local" className="form-control" name="date" value={formData.date} onChange={handleChange} required />
                </div>

                <div className="mb-3">
                  <label className="form-label">Szolgáltatás</label>
                  <select className="form-select" name="service" value={formData.service} onChange={handleChange}>
                    <option value="Hajvágás">Hajvágás</option>
                    <option value="Masszázs">Masszázs</option>
                    <option value="Manikűr">Manikűr</option>
                  </select>
                </div>

                {/* GOMBOK */}
                <div className="d-grid gap-2">
                  <button type="submit" className={`btn ${editingId ? 'btn-warning' : 'btn-success'}`}>
                    {editingId ? 'Módosítás Mentése' : 'Foglalás Rögzítése'}
                  </button>
                  
                  {editingId && (
                    <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                      Mégse
                    </button>
                  )}
                </div>

              </form>
              
              {message && <div className={`alert ${isError ? 'alert-danger' : 'alert-info'} mt-3`}>{message}</div>}
            </div>
          </div>
        </div>

        {/* LISTA */}
        <div className="col-md-7">
          <div className="card shadow-sm">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Foglalt Időpontok</h4>
              <span className="badge bg-secondary">{appointments.length} db</span>
            </div>
            <div className="card-body">
              {appointments.length === 0 ? (
                <p className="text-muted text-center">Még nincs rögzített időpont.</p>
              ) : (
                <div className="list-group">
                  {appointments.map((app) => (
                    <div key={app._id} className="list-group-item list-group-item-action">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h5 className="mb-1">{app.name}</h5>
                          <p className="mb-1 text-muted">📅 {new Date(app.date).toLocaleString()}</p>
                          <span className="badge bg-info text-dark me-2">{app.service}</span>
                          <small className="text-muted">{app.email}</small>
                        </div>
                        
                        {/* GOMB CSOPORT */}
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

export default App;