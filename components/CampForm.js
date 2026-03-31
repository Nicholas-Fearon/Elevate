"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const defaultState = {
  title: "",
  shortDescription: "",
  description: "",
  campDate: "",
  startTime: "",
  endTime: "",
  location: "",
  ageGroup: "",
  priceGbp: "",
  capacity: "",
  imageUrl: "",
  isPublished: true
};

export default function CampForm({ initialValues = defaultState, mode = "create", campId }) {
  const router = useRouter();
  const [values, setValues] = useState({
    ...defaultState,
    ...initialValues
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const submitLabel = useMemo(() => {
    if (mode === "edit") {
      return isSaving ? "Saving changes..." : "Save changes";
    }

    return isSaving ? "Creating camp..." : "Create camp";
  }, [isSaving, mode]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handleImageUpload(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Image upload failed.");
      }

      setValues((current) => ({
        ...current,
        imageUrl: payload.url
      }));
    } catch (uploadError) {
      setError(uploadError.message || "Image upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      const response = await fetch(mode === "edit" ? `/api/admin/camps/${campId}` : "/api/admin/camps", {
        method: mode === "edit" ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(values)
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Unable to save camp.");
      }

      router.push("/admin");
      router.refresh();
    } catch (submitError) {
      setError(submitError.message || "Unable to save camp.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (mode !== "edit" || !campId) {
      return;
    }

    if (!window.confirm("Delete this camp? Existing bookings will remain for audit, but the camp will be removed from public listings.")) {
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/camps/${campId}`, {
        method: "DELETE"
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Unable to delete camp.");
      }

      router.push("/admin");
      router.refresh();
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete camp.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="panel px-6 py-6 sm:px-8" onSubmit={handleSubmit}>
      <div className="mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight text-slateBlue">
          {mode === "edit" ? "Edit camp" : "Create a new camp"}
        </h1>
        <p className="text-sm leading-7 text-slate-500">
          Keep the public listing accurate. Capacity, pricing, and published status control what parents see.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="title">Title</label>
          <input className="field-input mt-2" id="title" name="title" value={values.title} onChange={updateField} required />
        </div>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="shortDescription">Short description</label>
          <textarea className="field-input mt-2 min-h-24" id="shortDescription" name="shortDescription" value={values.shortDescription} onChange={updateField} required />
        </div>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="description">Full description</label>
          <textarea className="field-input mt-2 min-h-40" id="description" name="description" value={values.description} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="campDate">Date</label>
          <input className="field-input mt-2" id="campDate" name="campDate" type="date" value={values.campDate} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="location">Location</label>
          <input className="field-input mt-2" id="location" name="location" value={values.location} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="startTime">Start time</label>
          <input className="field-input mt-2" id="startTime" name="startTime" type="time" value={values.startTime} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="endTime">End time</label>
          <input className="field-input mt-2" id="endTime" name="endTime" type="time" value={values.endTime} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="ageGroup">Age group</label>
          <input className="field-input mt-2" id="ageGroup" name="ageGroup" value={values.ageGroup} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="priceGbp">Price (GBP)</label>
          <input className="field-input mt-2" id="priceGbp" name="priceGbp" type="number" min="1" step="0.01" value={values.priceGbp} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="capacity">Capacity</label>
          <input className="field-input mt-2" id="capacity" name="capacity" type="number" min="1" step="1" value={values.capacity} onChange={updateField} required />
        </div>
        <div>
          <label className="field-label" htmlFor="imageUrl">Image URL</label>
          <input className="field-input mt-2" id="imageUrl" name="imageUrl" value={values.imageUrl} onChange={updateField} placeholder="https://..." />
        </div>
        <div>
          <label className="field-label" htmlFor="imageUpload">Upload image</label>
          <input className="field-input mt-2 file:mr-4 file:rounded-full file:border-0 file:bg-slateBlue file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" id="imageUpload" type="file" accept="image/*" onChange={handleImageUpload} />
          {isUploading ? <p className="mt-2 text-sm text-slate-500">Uploading image...</p> : null}
        </div>
      </div>

      <label className="mt-5 flex items-center gap-3 text-sm text-slate-600">
        <input className="h-4 w-4 rounded border-slate-300 text-court focus:ring-court" name="isPublished" type="checkbox" checked={values.isPublished} onChange={updateField} />
        Publish this camp on the public website
      </label>

      {error ? <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <button className="button-primary" type="submit" disabled={isSaving || isUploading}>
          {submitLabel}
        </button>
        {mode === "edit" ? (
          <button className="button-danger" type="button" onClick={handleDelete} disabled={isSaving}>
            Delete camp
          </button>
        ) : null}
      </div>
    </form>
  );
}
