import React, { useState } from 'react';

export const EMPTY_FORM = { name: '', email: '', date: '', service: 'Hajvágás' };


function AppointmentForm({ initialValues = EMPTY_FORM, submitLabel, submitClass = 'btn-success', onSubmit, onCancel }) {
  const [formData, setFormData] = useState(initialValues);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

   const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = { ...formData, date: new Date(formData.date).toISOString() };
    const ok = await onSubmit(payload);
    if (ok) setFormData(EMPTY_FORM);
  };
return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label className="form-label" htmlFor="name">Név</label>
        <input id="name" type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="email">Email cím</label>
        <input id="email" type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="date">Dátum</label>
        <input id="date" type="datetime-local" className="form-control" name="date" value={formData.date} onChange={handleChange} required />
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="service">Szolgáltatás</label>
        <select id="service" className="form-select" name="service" value={formData.service} onChange={handleChange}>
          <option value="Hajvágás">Hajvágás</option>
          <option value="Masszázs">Masszázs</option>
          <option value="Manikűr">Manikűr</option>
        </select>
      </div>

      <div className="d-grid gap-2">
        <button type="submit" className={`btn ${submitClass}`}>{submitLabel}</button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Mégse</button>
        )}
      </div>
    </form>
  );
}

export default AppointmentForm;