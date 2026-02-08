export default function JobCard({
  job,
  isCritical,
  onDelete,
  onStatusChange,
  onEditJob,
  getStatusColor,
  getJobHealth,
  getHealthColor,
  getNextAction,
  isOverdue,
  isJobStale,
  isHighHealthIgnored,
}) {
  const healthScore = getJobHealth(job);

  return (
    <li
      style={{
        listStyle: "none",
        padding: 14,
        marginBottom: 12,
        borderRadius: 10,
        border: isCritical ? "2px solid red" : "1px solid #ecc1c1",
        background: isHighHealthIgnored(job)
          ? "#d4c9bc"
          : isJobStale(job)
          ? "#ebbaba"
          : "#2a2d2f",
      }}
    >
      <h3 style={{ marginBottom: 6 }}>
        {job.role} @ {job.company}
      </h3>

      {/* STATUS */}
      <p style={{ color: getStatusColor(job.status) }}>
        <b>Status:</b> {job.status}
      </p>

      {/* HEALTH */}
      <p style={{ color: getHealthColor(healthScore) }}>
        <b>Health:</b> {healthScore}%
      </p>

      {/* WARNINGS */}
      {isOverdue(job) && (
        <p style={{ color: "red" }}>
          ⚠️ Overdue follow-up needed
        </p>
      )}

      {isHighHealthIgnored(job) && (
        <p style={{ color: "#b45309" }}>
          🔥 High-potential job ignored too long
        </p>
      )}

      {/* NEXT ACTION */}
      <p>
        <b>Next action:</b> {getNextAction(job.status)}
      </p>

      {/* CONTROLS */}
      <div style={{ marginTop: 10 }}>
        <select
          value={job.status}
          onChange={e =>
            onStatusChange(job.id, e.target.value)
          }
        >
          <option>Applied</option>
          <option>Interview</option>
          <option>Offer</option>
          <option>Rejected</option>
        </select>

        <button
          style={{ marginLeft: 8 }}
          onClick={() => onDelete(job.id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
