import React, { useState, useRef } from "react";

export const EMPTY_FORM = {
  name: "",
  email: "",
  date: "",
  service: "Hajvágás",
};

function AppointmentForm({
  initialValues = EMPTY_FORM,
  submitLabel,
  submitClass = "btn-success",
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const submittingRef = useRef(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submittingRef.current) return;

    const date = new Date(formData.date);

    if (Number.isNaN(date.getTime())) {
      setFormError("Érvénytelen dátum.");
      return;
    }

    if (!formData.name.trim()) {
      setFormError("A név megadása kötelező.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFormError("");

    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        date: date.toISOString(),
      };

      const ok = await onSubmit(payload);

      if (ok) {
        setFormData({ ...EMPTY_FORM });
      }
    } catch (error) {
      console.error(error);

      setFormError("Váratlan hiba történt a mentés során.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={isSubmitting}>
        <div className="mb-3">
          <label className="form-label" htmlFor="name">
            Név
          </label>
          <input
            id="name"
            type="text"
            className="form-control"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            E-mail-cím
          </label>
          <input
            id="email"
            type="email"
            className="form-control"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="date">
            Dátum
          </label>
          <input
            id="date"
            type="datetime-local"
            className="form-control"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="service">
            Szolgáltatás
          </label>
          <select
            id="service"
            className="form-select"
            name="service"
            value={formData.service}
            onChange={handleChange}
          >
            <option value="Hajvágás">Hajvágás</option>

            <option value="Masszázs">Masszázs</option>

            <option value="Manikűr">Manikűr</option>
          </select>
        </div>
        <div className="d-grid gap-2">
          <button type="submit" className={`btn ${submitClass}`}>
            {isSubmitting ? "Mentés folyamatban..." : submitLabel}
          </button>
          {onCancel && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
            >
              Mégse
            </button>
          )}
        </div>
      </fieldset>
      {formError && (
        <div className="alert alert-danger mt-3" role="alert">
          {formError}
        </div>
      )}
    </form>
  );
}

export default AppointmentForm;
