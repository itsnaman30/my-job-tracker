import { useState, useEffect } from "react";
import JobCard from "./JobCard";

export default function App() {
  /* -------------------- STATE -------------------- */
  const [jobs, setJobs] = useState([]);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Applied");
  const [category, setCategory] = useState("Frontend");
  const [filter, setFilter] = useState("All");
  const [hasLoaded, setHasLoaded] = useState(false);

  /* -------------------- LOAD / SAVE -------------------- */
  useEffect(() => {
    const saved = localStorage.getItem("jobs");
    if (saved) setJobs(JSON.parse(saved));
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (hasLoaded) {
      localStorage.setItem("jobs", JSON.stringify(jobs));
    }
  }, [jobs, hasLoaded]);

  /* -------------------- CORE ACTIONS -------------------- */
  function handleAddJob(e) {
    e.preventDefault();
    if (!company || !role) {
      alert("Company and Role required");
      return;
    }

    setJobs([
      ...jobs,
      {
        id: crypto.randomUUID(),
        company,
        role,
        status,
        category,
        createdAt: Date.now(),
        lastUpdated: Date.now(),
      },
    ]);

    setCompany("");
    setRole("");
    setStatus("Applied");
    setCategory("Frontend");
  }

  function handleDeleteJob(id) {
    setJobs(jobs.filter(job => job.id !== id));
  }

  function handleStatusChange(id, newStatus) {
    setJobs(
      jobs.map(job =>
        job.id === id
          ? { ...job, status: newStatus, lastUpdated: Date.now() }
          : job
      )
    );
  }

  function handleEditJob(updatedJob) {
    setJobs(
      jobs.map(job =>
        job.id === updatedJob.id ? updatedJob : job
      )
    );
  }

  /* -------------------- INTELLIGENCE -------------------- */
  function getStatusColor(status) {
    if (status === "Applied") return "blue";
    if (status === "Interview") return "orange";
    if (status === "Offer") return "green";
    if (status === "Rejected") return "red";
    return "black";
  }

  function getJobHealth(job) {
    let score = 0;

    if (job.status === "Offer") score += 100;
    else if (job.status === "Interview") score += 75;
    else if (job.status === "Applied") score += 40;
    else score += 10;

    if (job.category === "AI / ML") score += 15;
    if (job.category === "Frontend") score += 10;

    return Math.min(score, 100);
  }

  function getHealthColor(score) {
    if (score >= 80) return "green";
    if (score >= 50) return "orange";
    return "red";
  }

  function getNextAction(status) {
    if (status === "Applied") return "Follow up or apply similar roles";
    if (status === "Interview") return "Prepare deeply for next round";
    if (status === "Offer") return "Evaluate and negotiate";
    if (status === "Rejected") return "Reflect and improve";
    return "";
  }

  function isOverdue(job) {
    const days = (Date.now() - job.createdAt) / (1000 * 60 * 60 * 24);
    return job.status === "Applied" && days > 14;
  }

  function isJobStale(job) {
    const days =
      (Date.now() - job.lastUpdated) / (1000 * 60 * 60 * 24);
    return job.status === "Applied" && days > 7;
  }

  function isHighHealthIgnored(job) {
    const days =
      (Date.now() - job.lastUpdated) / (1000 * 60 * 60 * 24);

    return getJobHealth(job) >= 70 && days >= 5;
  }

  function getPriorityScore(job) {
    let score = getJobHealth(job);

    if (isHighHealthIgnored(job)) score += 100;
    if (job.status === "Interview") score += 30;
    if (job.status === "Offer") score += 50;

    return score;
  }

  /* -------------------- FILTERING -------------------- */
  const filteredJobs =
    filter === "All"
      ? jobs
      : jobs.filter(job => job.status === filter);

  const sortedJobs = [...filteredJobs].sort(
    (a, b) => getPriorityScore(b) - getPriorityScore(a)
  );

  const bestJob =
    jobs.length === 0
      ? null
      : [...jobs].sort(
          (a, b) => getJobHealth(b) - getJobHealth(a)
        )[0];

  /* -------------------- UI -------------------- */
  return (
    <div style={{ maxWidth: 650, margin: "0 auto", padding: 20 }}>
      <h2>Job Tracker</h2>

      {bestJob && (
        <div
          style={{
            padding: 12,
            marginBottom: 20,
            borderRadius: 8,
            background: "#111827",
            color: "white",
          }}
        >
          🎯 <strong>Focus Job</strong>
          <br />
          {bestJob.role} at <b>{bestJob.company}</b>
        </div>
      )}

      {/* FILTER */}
      <div style={{ marginBottom: 12 }}>
        {["All", "Applied", "Interview", "Offer", "Rejected"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              marginRight: 6,
              background: filter === f ? "#2563eb" : "#eee",
              color: filter === f ? "white" : "black",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* FORM */}
      <form onSubmit={handleAddJob}>
        <input
          placeholder="Company"
          value={company}
          onChange={e => setCompany(e.target.value)}
        />
        <br /><br />

        <input
          placeholder="Role"
          value={role}
          onChange={e => setRole(e.target.value)}
        />
        <br /><br />

        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option>Applied</option>
          <option>Interview</option>
          <option>Offer</option>
          <option>Rejected</option>
        </select>
        <br /><br />

        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option>Frontend</option>
          <option>Backend</option>
          <option>AI / ML</option>
          <option>Product</option>
          <option>Core CS</option>
        </select>
        <br /><br />

        <button>Add Job</button>
      </form>

      <hr />

      <ul style={{ padding: 0 }}>
        {sortedJobs.map(job => (
          <JobCard
            key={job.id}
            job={job}
            isCritical={getPriorityScore(job) >= 180}
            onDelete={handleDeleteJob}
            onStatusChange={handleStatusChange}
            onEditJob={handleEditJob}
            getStatusColor={getStatusColor}
            getJobHealth={getJobHealth}
            getHealthColor={getHealthColor}
            getNextAction={getNextAction}
            isOverdue={isOverdue}
            isJobStale={isJobStale}
            isHighHealthIgnored={isHighHealthIgnored}
            getPriorityScore={getPriorityScore}
          />
        ))}
      </ul>
    </div>
  );
}
