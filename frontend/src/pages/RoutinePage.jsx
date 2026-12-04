import { useEffect, useMemo, useState } from "react";
import RoutineForm from "../components/RoutineForm";
import RoutineList from "../components/RoutineList";
import { apiRequest } from "../api";
import { getLocalDate, isRoutineCompletedToday } from "../utils/routine";

export default function RoutinePage() {
  const [routines, setRoutines] = useState([]);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadRoutines() {
      try {
        const data = await apiRequest("/routines");
        if (active) setRoutines(data);
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not load routines.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadRoutines();
    return () => { active = false; };
  }, []);

  async function addRoutine(data) {
    try {
      const created = await apiRequest("/routines", { method: "POST", body: data });
      setRoutines(current => [...current, created]);
      setError("");
      return true;
    } catch (requestError) {
      setError(requestError.message || "Could not save routine step.");
      return false;
    }
  }

  async function updateRoutine(id, data) {
    try {
      const updated = await apiRequest(`/routines/${id}`, { method: "PATCH", body: data });
      setRoutines(current => current.map(routine => routine._id === updated._id ? updated : routine));
      setEditingRoutine(null);
      setError("");
      return true;
    } catch (requestError) {
      setError(requestError.message || "Could not update routine step.");
      return false;
    }
  }

  async function toggleRoutine(item, completedToday) {
    try {
      const updated = await apiRequest(`/routines/${item._id}`, {
        method: "PATCH",
        body: {
          completed: !completedToday,
          completedDate: !completedToday ? getLocalDate() : ""
        }
      });
      setRoutines(current => current.map(routine => routine._id === updated._id ? updated : routine));
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Could not update routine progress.");
    }
  }

  async function deleteRoutine(id) {
    try {
      await apiRequest(`/routines/${id}`, { method: "DELETE" });
      setRoutines(current => current.filter(routine => routine._id !== id));
      if (editingRoutine?._id === id) setEditingRoutine(null);
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Could not delete routine step.");
    }
  }

  const morning = useMemo(() => routines.filter(item => item.timeOfDay === "Morning"), [routines]);
  const evening = useMemo(() => routines.filter(item => item.timeOfDay === "Evening"), [routines]);
  const completedCount = routines.filter(isRoutineCompletedToday).length;
  const progress = routines.length ? Math.round((completedCount / routines.length) * 100) : 0;

  return (
    <main className="page">
      <span className="eyebrow">YOUR DAILY RITUAL</span>
      <h1>My skincare routine</h1>
      <p>Small, consistent steps make a routine easier to follow.</p>
      <section className="progress-card" aria-label="Today's routine progress">
        <div className="progress-copy">
          <div><strong>Today's progress</strong><span>{completedCount} of {routines.length} steps complete</span></div>
          <strong>{progress}%</strong>
        </div>
        <progress value={progress} max="100" aria-label={`${progress}% of today's routine complete`} />
      </section>
      {error && <div className="alert" role="alert">{error}</div>}
      {loading ? <p className="loading">Loading your saved routines...</p> : (
        <div className="content-grid">
          <div>
            <RoutineList title="Morning routine" icon="☀" items={morning} onToggle={toggleRoutine}
              onDelete={deleteRoutine} onEdit={setEditingRoutine} />
            <RoutineList title="Evening routine" icon="☾" items={evening} onToggle={toggleRoutine}
              onDelete={deleteRoutine} onEdit={setEditingRoutine} />
          </div>
          <aside>
            <RoutineForm onAdd={addRoutine} onUpdate={updateRoutine} editingRoutine={editingRoutine}
              onCancel={() => setEditingRoutine(null)} />
          </aside>
        </div>
      )}
    </main>
  );
}
