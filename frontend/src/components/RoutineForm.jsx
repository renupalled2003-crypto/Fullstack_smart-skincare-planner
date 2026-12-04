import { useEffect, useState } from "react";

const initialForm = {
  timeOfDay: "Morning",
  productName: "",
  category: "Cleanser",
  skinType: "Not sure",
  concern: "",
  notes: ""
};

const categories = ["Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Night cream", "Other"];
const skinTypes = ["Not sure", "Normal", "Dry", "Oily", "Combination", "Sensitive"];

export default function RoutineForm({ onAdd, onUpdate, onCancel, editingRoutine }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(editingRoutine ? {
      timeOfDay: editingRoutine.timeOfDay,
      productName: editingRoutine.productName,
      category: editingRoutine.category,
      skinType: editingRoutine.skinType,
      concern: editingRoutine.concern || "",
      notes: editingRoutine.notes || ""
    } : initialForm);
  }, [editingRoutine]);

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const succeeded = editingRoutine
        ? await onUpdate(editingRoutine._id, form)
        : await onAdd(form);
      if (succeeded && !editingRoutine) setForm(initialForm);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="routine-form" onSubmit={submit}>
      <div className="form-heading">
        <span className="eyebrow">{editingRoutine ? "REFINE YOUR ROUTINE" : "BUILD YOUR ROUTINE"}</span>
        <h2>{editingRoutine ? "Edit routine step" : "Add a routine step"}</h2>
        <p>Keep track of the products you use each day.</p>
      </div>
      <label>Time of day
        <select name="timeOfDay" value={form.timeOfDay} onChange={update}>
          <option>Morning</option><option>Evening</option>
        </select>
      </label>
      <label>Product name
        <input name="productName" value={form.productName} onChange={update}
          placeholder="e.g. Gentle daily cleanser" maxLength="120" required />
      </label>
      <div className="two-fields">
        <label>Product category
          <select name="category" value={form.category} onChange={update}>
            {categories.map(category => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>Skin type
          <select name="skinType" value={form.skinType} onChange={update}>
            {skinTypes.map(skinType => <option key={skinType}>{skinType}</option>)}
          </select>
        </label>
      </div>
      <label>Skin concern <span className="optional">(optional)</span>
        <input name="concern" value={form.concern} onChange={update} placeholder="e.g. dryness, dullness" maxLength="200" />
      </label>
      <label>Notes <span className="optional">(optional)</span>
        <textarea name="notes" value={form.notes} onChange={update} placeholder="How does the product feel?" rows="3" maxLength="1000" />
      </label>
      <button className="primary-button" disabled={saving}>{saving ? "Saving..." : editingRoutine ? "Save changes" : "+ Add to my routine"}</button>
      {editingRoutine && <button className="secondary-button" type="button" onClick={onCancel} disabled={saving}>Cancel editing</button>}
    </form>
  );
}
