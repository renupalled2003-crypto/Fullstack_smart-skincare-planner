import { isRoutineCompletedToday } from "../utils/routine";

export default function RoutineList({ title, items, onToggle, onDelete, onEdit, icon }) {
  return (
    <section className="routine-card">
      <div className="list-title">
        <div className="round-icon">{icon}</div>
        <div><h3>{title}</h3><p>{items.length} {items.length === 1 ? "step" : "steps"}</p></div>
      </div>
      {items.length === 0 ? (
        <div className="empty-state"><span>🌿</span><p>No steps yet. Add your first product using the form.</p></div>
      ) : (
        <div className="steps">
          {items.map(item => {
            const completedToday = isRoutineCompletedToday(item);
            return (
              <article className={`step ${completedToday ? "is-done" : ""}`} key={item._id}>
                <button className="check-button" onClick={() => onToggle(item, completedToday)}
                  aria-label={`${completedToday ? "Mark incomplete" : "Mark complete"}: ${item.productName}`}>
                  {completedToday ? "✓" : ""}
                </button>
                <div className="step-info">
                  <strong>{item.productName}</strong>
                  <div className="chips"><span>{item.category}</span><span>{item.skinType}</span></div>
                  {item.concern && <small>Concern: {item.concern}</small>}
                  {item.notes && <small>{item.notes}</small>}
                </div>
                <div className="step-actions">
                  <button className="icon-button" onClick={() => onEdit(item)} aria-label={`Edit ${item.productName}`}>✎</button>
                  <button className="delete-button" onClick={() => onDelete(item._id)} aria-label={`Delete ${item.productName}`}>×</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
