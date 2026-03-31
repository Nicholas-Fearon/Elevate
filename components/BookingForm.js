"use client";

import { useState } from "react";

const initialState = {
  participantName: "",
  participantAge: "",
  guardianName: "",
  guardianEmail: "",
  guardianPhone: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  medicalNotes: "",
  consentAccepted: false
};

export default function BookingForm({ camp }) {
  const [formData, setFormData] = useState(initialState);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch("/api/bookings/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          campId: camp.id,
          ...formData
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Unable to start checkout.");
      }

      window.location.href = payload.url;
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Unable to start checkout." });
    } finally {
      setIsSubmitting(false);
    }
  }

  const messageTone = status.type === "error" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700";

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="participantName">
            Participant full name
          </label>
          <input className="field-input mt-2" id="participantName" name="participantName" value={formData.participantName} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="participantAge">
            Participant age
          </label>
          <input className="field-input mt-2" id="participantAge" name="participantAge" type="number" min="5" max="18" value={formData.participantAge} onChange={updateField} required />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="guardianName">
            Parent or guardian name
          </label>
          <input className="field-input mt-2" id="guardianName" name="guardianName" value={formData.guardianName} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="guardianEmail">
            Parent or guardian email
          </label>
          <input className="field-input mt-2" id="guardianEmail" name="guardianEmail" type="email" value={formData.guardianEmail} onChange={updateField} required />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="guardianPhone">
            Parent or guardian phone
          </label>
          <input className="field-input mt-2" id="guardianPhone" name="guardianPhone" value={formData.guardianPhone} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="emergencyContactName">
            Emergency contact name
          </label>
          <input className="field-input mt-2" id="emergencyContactName" name="emergencyContactName" value={formData.emergencyContactName} onChange={updateField} required />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="emergencyContactPhone">
          Emergency contact phone
        </label>
        <input className="field-input mt-2" id="emergencyContactPhone" name="emergencyContactPhone" value={formData.emergencyContactPhone} onChange={updateField} required />
      </div>

      <div>
        <label className="field-label" htmlFor="medicalNotes">
          Medical notes or allergies
        </label>
        <textarea className="field-input mt-2 min-h-28" id="medicalNotes" name="medicalNotes" value={formData.medicalNotes} onChange={updateField} />
      </div>

      <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
        <input className="mt-1 h-4 w-4 rounded border-slate-300 text-court focus:ring-court" type="checkbox" name="consentAccepted" checked={formData.consentAccepted} onChange={updateField} required />
        <span>I confirm that I am the parent or guardian and consent to this camp booking and the storage of the submitted details for booking administration.</span>
      </label>

      {status.message ? <div className={`rounded-2xl border px-4 py-3 text-sm ${messageTone}`}>{status.message}</div> : null}

      <button className="button-primary w-full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Starting secure checkout..." : `Continue to pay £${Number(camp.price_gbp).toFixed(2)}`}
      </button>
    </form>
  );
}
