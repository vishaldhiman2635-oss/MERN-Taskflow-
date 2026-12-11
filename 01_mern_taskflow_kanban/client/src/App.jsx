import React, { useEffect, useState } from "react";
import api from "./api/client";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user, loading, login, register, logout } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [boards, setBoards] = useState([]);
  const [activeBoard, setActiveBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [newTask, setNewTask] = useState({ title: "", priority: "medium", column: "Todo" });
  const [priorityFilter, setPriorityFilter] = useState("all");

  useEffect(() => {
    if (user) {
      api.get("/boards").then((res) => {
        setBoards(res.data);
        if (res.data.length > 0) loadBoard(res.data[0]._id);
      });
    }
  }, [user]);

  const loadBoard = async (boardId) => {
    const { data } = await api.get(`/boards/${boardId}`);
    setActiveBoard(data.board);
    setTasks(data.tasks);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (isRegister) await register(authForm.name, authForm.email, authForm.password);
    else await login(authForm.email, authForm.password);
  };

  const createBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    const { data } = await api.post("/boards", { title: newBoardTitle });
    setBoards([data, ...boards]);
    setNewBoardTitle("");
    loadBoard(data._id);
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!activeBoard || !newTask.title.trim()) return;
    const { data } = await api.post("/tasks", { boardId: activeBoard._id, ...newTask });
    setTasks([...tasks, data]);
    setNewTask({ title: "", priority: "medium", column: "Todo" });
  };

  const moveTask = async (taskId, nextColumn) => {
    setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, column: nextColumn } : t)));
    await api.patch(`/tasks/${taskId}/move`, { column: nextColumn });
  };

  if (loading) return <div className="center-box">Loading TaskFlow...</div>;

  if (!user) {
    return (
      <div className="auth-card">
        <h1>TaskFlow Kanban</h1>
        <form onSubmit={handleAuthSubmit}>
          {isRegister && (
            <input
              placeholder="Full Name"
              value={authForm.name}
              onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={authForm.email}
            onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={authForm.password}
            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            required
          />
          <button type="submit">{isRegister ? "Create Account" : "Sign In"}</button>
        </form>
        <button className="link-btn" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Already have an account? Sign in" : "Need an account? Register"}
        </button>
      </div>
    );
  }

  const visibleTasks = tasks.filter((t) => priorityFilter === "all" || t.priority === priorityFilter);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <strong>TaskFlow</strong> — {user.name}
        </div>
        <div className="topbar-actions">
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <h3>Boards</h3>
          <form onSubmit={createBoard} className="inline-form">
            <input
              placeholder="New board..."
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
            />
            <button type="submit">+</button>
          </form>
          <ul>
            {boards.map((b) => (
              <li
                key={b._id}
                className={activeBoard?._id === b._id ? "active" : ""}
                onClick={() => loadBoard(b._id)}
              >
                {b.title}
              </li>
            ))}
          </ul>
        </aside>

        <main className="board-area">
          {activeBoard ? (
            <>
              <div className="board-header">
                <h2>{activeBoard.title}</h2>
                <form onSubmit={createTask} className="inline-form">
                  <input
                    placeholder="Add task title..."
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  />
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                  <button type="submit">Add Task</button>
                </form>
              </div>
              <div className="columns-grid">
                {activeBoard.columns.map((col) => (
                  <div key={col} className="column">
                    <h4>{col}</h4>
                    {visibleTasks
                      .filter((t) => t.column === col)
                      .map((task) => (
                        <div key={task._id} className={`task-card priority-${task.priority}`}>
                          <div className="task-title">{task.title}</div>
                          <div className="task-meta">
                            <span>{task.priority}</span>
                            <select
                              value={task.column}
                              onChange={(e) => moveTask(task._id, e.target.value)}
                            >
                              {activeBoard.columns.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p>Create or select a board to get started.</p>
          )}
        </main>
      </div>
    </div>
  );
}
