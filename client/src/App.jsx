import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import API from "./services/api";

function Auth({ register }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (register) {
        await API.post("/auth/register", form);
        alert("Registration successful. Please login.");
        navigate("/login");
      } else {
        const response = await API.post("/auth/login", {
          email: form.email,
          password: form.password
        });

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        navigate("/dashboard");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>TeamFlow</h1>

        <p>{register ? "Create your account" : "Welcome back"}</p>

        {register && (
          <input
            placeholder="Full Name"
            required
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />
        )}

        <input
          type="email"
          placeholder="Email Address"
          required
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="Password (minimum 8 characters)"
          minLength={8}
          required
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        <button type="submit">
          {register ? "Register" : "Login"}
        </button>

        <p>
          {register ? "Already registered?" : "New user?"}

          <span
            className="link"
            onClick={() =>
              navigate(register ? "/login" : "/register")
            }
          >
            {register ? " Login" : " Register"}
          </span>
        </p>
      </form>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: ""
  });

  const loadTasks = async () => {
    try {
      const response = await API.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
      } else {
        alert("Could not load tasks");
      }
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const createTask = async (e) => {
    e.preventDefault();

    try {
      await API.post("/tasks", form);

      setForm({
        title: "",
        description: "",
        priority: "Medium",
        dueDate: ""
      });

      loadTasks();
    } catch (error) {
      alert(error.response?.data?.message || "Task creation failed");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/tasks/${id}`, { status });
      loadTasks();
    } catch {
      alert("Status update failed");
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      await API.delete(`/tasks/${id}`);
      loadTasks();
    } catch {
      alert("Delete failed");
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      filter === "All" || task.status === filter;

    return matchesSearch && matchesStatus;
  });

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  return (
    <div className="dashboard">

      <header className="navbar">
        <h2>TeamFlow</h2>

        <div>
          <span>Welcome, {user.name}</span>
          <button className="logout" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">

        <h1>Dashboard</h1>
        <p>Manage your tasks and track your progress.</p>

        <div className="stats">

          <div className="stat-card">
            <h3>Total Tasks</h3>
            <h1>{tasks.length}</h1>
          </div>

          <div className="stat-card">
            <h3>Pending</h3>
            <h1>{pending}</h1>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <h1>{inProgress}</h1>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <h1>{completed}</h1>
          </div>

        </div>

        <section className="task-form">

          <h2>Create New Task</h2>

          <form onSubmit={createTask}>

            <input
              placeholder="Task Title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            <textarea
              placeholder="Task Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <select
              value={form.priority}
              onChange={(e) =>
                setForm({ ...form, priority: e.target.value })
              }
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input
              type="date"
              value={form.dueDate}
              onChange={(e) =>
                setForm({ ...form, dueDate: e.target.value })
              }
            />

            <button type="submit">Add Task</button>

          </form>

        </section>

        <section className="task-list">

          <h2>My Tasks</h2>

          <div className="filters">

            <input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>

          </div>

          {filteredTasks.length === 0 ? (
            <p>No tasks found.</p>
          ) : (
            filteredTasks.map((task) => (

              <div className="task-card" key={task._id}>

                <div>
                  <h3>{task.title}</h3>

                  <p>{task.description}</p>

                  <small>
                    Priority: {task.priority}
                  </small>

                  <p>
                    Status: {task.status}
                  </p>
                </div>

                <div className="task-actions">

                  <select
                    value={task.status}
                    onChange={(e) =>
                      updateStatus(task._id, e.target.value)
                    }
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>

                  <button
                    className="delete"
                    onClick={() => deleteTask(task._id)}
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))
          )}

        </section>

      </main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  return localStorage.getItem("token")
    ? children
    : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/register" element={<Auth register={true} />} />

      <Route path="/login" element={<Auth register={false} />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}