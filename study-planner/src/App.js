import { useState, useEffect } from "react";
import "./styles.css";
import ChartComponent from "./ChartComponent";

function App() {
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState("");
  const [hours, setHours] = useState("");
  const [examDate, setExamDate] = useState("");
  const [priority, setPriority] = useState("");
  const [limit, setLimit] = useState(5);
  const [editIndex, setEditIndex] = useState(null);
  const [theme, setTheme] = useState("dark");

  const todayKey = new Date().toDateString();

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const calculateDaysLeft = (date) => {
    const today = new Date();
    const exam = new Date(date);
    const diff = exam - today;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 1;
  };

  const calculatePlan = () => {
    let totalDaily = 0;

    const base = subjects.map((sub) => {
      let weight =
        sub.priority === "High"
          ? 1.5
          : sub.priority === "Low"
          ? 0.7
          : 1;

      const daysLeft = calculateDaysLeft(sub.examDate);
      const completedToday = sub.completed?.[todayKey];

      let remainingHours = sub.hours;

      if (completedToday) {
        remainingHours -= sub.lastDaily || 0;
      }

      if (remainingHours < 0) remainingHours = 0;

      const adjustedDays = completedToday ? daysLeft : daysLeft - 1;
      const safeDays = adjustedDays > 0 ? adjustedDays : 1;

      const daily = (remainingHours * weight) / safeDays;
      totalDaily += daily;

      return { ...sub, daily, lastDaily: daily };
    });

    if (totalDaily <= limit) return base;

    const scale = limit / totalDaily;

    return base.map((sub) => ({
      ...sub,
      daily: sub.daily * scale,
    }));
  };

  const formatTime = (hours) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const addOrUpdateSubject = () => {
    if (!name || !hours || !examDate || !priority) return;

    const newSub = {
      name,
      hours: Number(hours),
      examDate,
      priority,
      completed: {},
      lastDaily: 0,
    };

    if (editIndex !== null) {
      const updated = [...subjects];
      updated[editIndex] = { ...updated[editIndex], ...newSub };
      setSubjects(updated);
      setEditIndex(null);
    } else {
      setSubjects([...subjects, newSub]);
    }

    setName("");
    setHours("");
    setExamDate("");
    setPriority("");
  };

  const editSubject = (index) => {
    const sub = subjects[index];
    setName(sub.name);
    setHours(sub.hours);
    setExamDate(sub.examDate);
    setPriority(sub.priority);
    setEditIndex(index);
  };

  const deleteSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const toggleComplete = (index) => {
    const updated = [...subjects];
    const sub = updated[index];
    const completed = sub.completed || {};
    completed[todayKey] = !completed[todayKey];
    updated[index] = { ...sub, completed };
    setSubjects(updated);
  };

  const cancelEdit = () => {
    setEditIndex(null);
    setName("");
    setHours("");
    setExamDate("");
    setPriority("");
  };

  useEffect(() => {
    localStorage.setItem("subjects", JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("subjects"));
    if (data) setSubjects(data);
  }, []);

  const plan = calculatePlan();

  return (
    <div className="container">
      <button className="theme-toggle" onClick={toggleTheme}>
        {theme === "dark" ? "🌞 Light Mode" : "🌙 Dark Mode"}
      </button>

      <h1>📚 Smart Study Planner</h1>

      <div className="card">
        <input
          placeholder="Subject"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Total Hours"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
        />

        <div className="exam-row">
          <span className="exam-label">Exam Date</span>
          <input
            type="date"
            className="exam-input"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
          />
        </div>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="" disabled>
            Study Priority
          </option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <div style={{ marginTop: "10px" }}>
          Daily Study Hours: {limit}h
        </div>

        <input
          type="range"
          min="1"
          max="24"
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
        />

        <button onClick={addOrUpdateSubject}>
          {editIndex !== null ? "Update Subject" : "Add Subject"}
        </button>

        {editIndex !== null && (
          <button onClick={cancelEdit} style={{ background: "#ef4444" }}>
            Cancel
          </button>
        )}
      </div>

      {plan.length > 0 && <ChartComponent plan={plan} />}

      <h2>📊 Daily Plan</h2>

      {plan.map((sub, i) => {
        const isDone = sub.completed?.[todayKey];

        return (
          <div key={i} className="card">
            <h3>{sub.name}</h3>
            <p>{formatTime(sub.daily)} / day</p>
            <small>
              Priority: {sub.priority} | Exam in{" "}
              {calculateDaysLeft(sub.examDate)} days
            </small>

            <br />

            <button
              onClick={() => toggleComplete(i)}
              style={{
                background: isDone ? "#22c55e" : "#3b82f6",
              }}
            >
              {isDone ? "Completed ✔" : "Mark Completed"}
            </button>

            <br />

            <button onClick={() => editSubject(i)}>Edit</button>
            <button
              onClick={() => deleteSubject(i)}
              style={{ background: "#ef4444", marginLeft: "8px" }}
            >
              Delete
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default App;