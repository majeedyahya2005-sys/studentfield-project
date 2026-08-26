import { useMemo, useState } from "react";
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import "./App.css";
import { demoAppState, demoUsers } from "./data/demoData";
import { hasSupabaseConfig, supabaseStatus } from "./lib/supabase";

const userRoles = ["student", "supervisor", "admin"];

function App() {
  const [auth, setAuth] = useState({ user: null });
  const [users, setUsers] = useState(demoUsers);
  const [placements, setPlacements] = useState(demoAppState.placements);
  const [logbooks, setLogbooks] = useState(demoAppState.logbooks);

  const currentUser = auth.user;

  const loginAs = (role) => {
    const match = users.find((user) => user.role === role);
    if (!match) return;
    setAuth({ user: match });
  };

  const logout = () => {
    setAuth({ user: null });
  };

  const addPlacement = (payload) => {
    const newEntry = {
      id: `placement-${Date.now()}`,
      student_id: currentUser.id,
      supervisor_id: null,
      organization_name: payload.organization_name,
      location: payload.location,
      start_date: payload.start_date,
      end_date: payload.end_date,
      description: payload.description,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    setPlacements((prev) => [newEntry, ...prev]);
  };

  const updatePlacementStatus = (placementId, status) => {
    setPlacements((prev) =>
      prev.map((item) => {
        if (item.id !== placementId) return item;
        return {
          ...item,
          status,
          supervisor_id: currentUser?.id ?? item.supervisor_id,
        };
      }),
    );
  };

  const addSupervisorFeedback = (logbookId, feedbackText) => {
    setLogbooks((prev) =>
      prev.map((item) =>
        item.id === logbookId
          ? { ...item, supervisor_feedback: feedbackText }
          : item,
      ),
    );
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="gov-header">
          <img
            src="/government-identity-banner.png"
            alt="Government of Zanzibar identity banner"
          />
        </header>

        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                user={currentUser}
                loginAs={loginAs}
                logout={logout}
                hasSupabase={hasSupabaseConfig}
                supabaseStatus={supabaseStatus}
              />
            }
          />
          <Route
            path="/login"
            element={
              <AuthPage
                onLogin={(user) => setAuth({ user })}
                user={currentUser}
                roles={userRoles}
                users={users}
                setUsers={setUsers}
              />
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute role="student" user={currentUser}>
                <StudentDashboard
                  user={currentUser}
                  placements={placements.filter(
                    (item) => item.student_id === currentUser?.id,
                  )}
                  onSubmitPlacement={addPlacement}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/supervisor"
            element={
              <ProtectedRoute role="supervisor" user={currentUser}>
                <SupervisorDashboard
                  user={currentUser}
                  placements={placements}
                  logbooks={logbooks}
                  onUpdateStatus={updatePlacementStatus}
                  onAddFeedback={addSupervisorFeedback}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin" user={currentUser}>
                <AdminDashboard
                  user={currentUser}
                  placements={placements}
                  users={users}
                />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function ProtectedRoute({ user, role, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== role) {
    return <Navigate to={user.role ? `/${user.role}` : "/login"} replace />;
  }
  return children;
}

function LandingPage({ user, loginAs, logout, hasSupabase, supabaseStatus }) {
  const navigate = useNavigate();

  const openDemoDashboard = (role) => {
    loginAs(role);
    navigate(`/${role}`);
  };

  return (
    <main className="landing-page">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">eGAZ • Student Field Attachment System</p>
          <h2>Register and track your field attachment application.</h2>
          <p>
            A secure platform connecting students, supervisors, and system
            administrators for applications, approvals, and progress tracking.
          </p>

          <div className="cta-row">
            {!user ? (
              <>
                <button
                  className="primary-btn"
                  onClick={() => navigate("/login")}
                >
                  Register
                </button>
                <button
                  className="secondary-btn"
                  onClick={() => navigate("/login")}
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                <button
                  className="primary-btn"
                  onClick={() => navigate(`/${user.role}`)}
                >
                  Dashboard
                </button>
                <button className="secondary-btn" onClick={logout}>
                  Sign out
                </button>
              </>
            )}
          </div>

          <div className="mini-status">
            <span className="status-chip">
              {hasSupabase ? "Supabase ready" : "Demo mode"}
            </span>
            <small>{supabaseStatus}</small>
          </div>
        </div>

        <div className="hero-card">
          <div className="card-topline">
            <span>System Overview</span>
            <span className="pulse-dot" />
          </div>
          <div className="card-body">
            <strong>123</strong>
            <p>Student applications received</p>
            <ul>
              <li>Pending: 32</li>
              <li>Approved: 81</li>
              <li>Rejected: 10</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="role-grid">
        <RoleCard
          title="Student"
          desc="Submit applications, track status, and add weekly updates."
          onClick={() => openDemoDashboard("student")}
        />
        <RoleCard
          title="Supervisor"
          desc="Review applications, approve or reject, and give logbook feedback."
          onClick={() => openDemoDashboard("supervisor")}
        />
        <RoleCard
          title="System Administrator"
          desc="View system-wide statistics and manage all users."
          onClick={() => openDemoDashboard("admin")}
        />
      </section>
    </main>
  );
}

function RoleCard({ title, desc, onClick }) {
  return (
    <button className="role-card" onClick={onClick}>
      <span className="card-tag">{title}</span>
      <h3>{title}</h3>
      <p>{desc}</p>
    </button>
  );
}

function AuthPage({ onLogin, user, roles, users, setUsers }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "student",
    registration_no: "",
  });

  const handleSubmit = (event) => {
    event.preventDefault();

    if (mode === "login") {
      const matched = users.find(
        (entry) =>
          entry.email.toLowerCase() === form.email.toLowerCase() &&
          entry.role === form.role,
      );

      const demoUser = matched || {
        id: `demo-${form.role}-${Date.now()}`,
        full_name: form.email.split("@")[0] || form.role,
        email: form.email,
        role: form.role,
        registration_no: `${form.role.toUpperCase()}/DEMO/${Date.now()}`,
      };

      if (!matched) {
        setUsers((prev) => [demoUser, ...prev]);
      }
      onLogin(demoUser);
      navigate(`/${demoUser.role}`);
      return;
    }

    const profile = {
      id: `user-${Date.now()}`,
      full_name: form.full_name,
      email: form.email,
      role: form.role,
      registration_no:
        form.registration_no || `${form.role.toUpperCase()}/2026/${Date.now()}`,
    };

    setUsers((prev) => [profile, ...prev]);
    onLogin(profile);
    navigate(`/${profile.role}`);
  };

  if (user) return <Navigate to={`/${user.role}`} replace />;

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => setMode("login")}
          >
            Sign in
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "register" && (
            <>
              <label>
                Full name
                <input
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                  required
                />
              </label>
              <label>
                Registration number
                <input
                  value={form.registration_no}
                  onChange={(e) =>
                    setForm({ ...form, registration_no: e.target.value })
                  }
                />
              </label>
            </>
          )}

          <label>
            Email address
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>

          <label>
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <p className="form-hint">
            Demo mode: sign in with any email and choose the role you need.
          </p>

          <button className="primary-btn full" type="submit">
            {mode === "login" ? "Sign in to the system" : "Register now"}
          </button>
        </form>
      </div>
    </main>
  );
}

function StudentDashboard({ user, placements, onSubmitPlacement }) {
  const [form, setForm] = useState({
    organization_name: "",
    location: "",
    start_date: "",
    end_date: "",
    description: "",
  });
  const [emergencyContact, setEmergencyContact] = useState({
    full_name: "",
    relationship: "",
    phone: "",
    address: "",
  });
  const [contactSaved, setContactSaved] = useState(false);

  const onSubmit = (event) => {
    event.preventDefault();
    onSubmitPlacement(form);
    setForm({
      organization_name: "",
      location: "",
      start_date: "",
      end_date: "",
      description: "",
    });
  };

  const onEmergencyContactSubmit = (event) => {
    event.preventDefault();
    setContactSaved(true);
  };

  return (
    <main className="dashboard-layout">
      <aside className="sidebar">
        <h3>Student</h3>
        <nav>
          <NavLink to="/student#applications">Applications</NavLink>
          <NavLink to="/student#emergency-contact">Emergency contact</NavLink>
        </nav>
      </aside>

      <section className="content-panel wide">
        <div className="page-header">
          <div>
            <p className="eyebrow">Student</p>
            <h2>Application dashboard</h2>
          </div>
          <span className="user-pill">{user.full_name}</span>
        </div>

        <form id="applications" onSubmit={onSubmit} className="form-grid">
          <h3>Apply for Field Attachment</h3>
          <label>
            Organization name
            <input
              value={form.organization_name}
              onChange={(e) =>
                setForm({ ...form, organization_name: e.target.value })
              }
              required
            />
          </label>
          <label>
            Location
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </label>
          <label>
            Start date
            <input
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              required
            />
          </label>
          <label>
            End date
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              required
            />
          </label>
          <label className="full-span">
            Description
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows="4"
              required
            />
          </label>
          <button type="submit" className="primary-btn">
            Submit application
          </button>
        </form>

        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Organization</th>
                <th>Location</th>
                <th>Period</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {placements.length ? (
                placements.map((placement) => (
                  <tr key={placement.id}>
                    <td>{placement.organization_name}</td>
                    <td>{placement.location}</td>
                    <td>
                      {placement.start_date} - {placement.end_date}
                    </td>
                    <td>
                      <span className={`status-badge ${placement.status}`}>
                        {placement.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No applications submitted.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div id="emergency-contact" className="table-card">
          <h3>Emergency Contact Details</h3>
          <p className="section-note">
            Provide a trusted contact we can reach in case of an emergency
            during your attachment.
          </p>
          <form
            onSubmit={onEmergencyContactSubmit}
            className="form-grid compact"
          >
            <label>
              Full name
              <input
                value={emergencyContact.full_name}
                onChange={(e) =>
                  setEmergencyContact({
                    ...emergencyContact,
                    full_name: e.target.value,
                  })
                }
                required
              />
            </label>
            <label>
              Relationship
              <input
                value={emergencyContact.relationship}
                onChange={(e) =>
                  setEmergencyContact({
                    ...emergencyContact,
                    relationship: e.target.value,
                  })
                }
                required
              />
            </label>
            <label>
              Phone number
              <input
                type="tel"
                value={emergencyContact.phone}
                onChange={(e) =>
                  setEmergencyContact({
                    ...emergencyContact,
                    phone: e.target.value,
                  })
                }
                required
              />
            </label>
            <label>
              Address
              <textarea
                value={emergencyContact.address}
                onChange={(e) =>
                  setEmergencyContact({
                    ...emergencyContact,
                    address: e.target.value,
                  })
                }
                rows="2"
                required
              />
            </label>
            <button type="submit" className="primary-btn">
              Save emergency contact
            </button>
          </form>
          {contactSaved && (
            <p className="success-message">Emergency contact details saved.</p>
          )}
        </div>
      </section>
    </main>
  );
}

function SupervisorDashboard({
  user,
  placements,
  logbooks,
  onUpdateStatus,
  onAddFeedback,
}) {
  const [selectedPlacement, setSelectedPlacement] = useState(null);
  const [feedback, setFeedback] = useState("");

  const pendingPlacements = placements.filter(
    (item) => item.status === "pending",
  );
  const assignedLogbooks = logbooks.filter(
    (entry) => entry.placement_id === selectedPlacement?.id,
  );

  return (
    <main className="dashboard-layout">
      <aside className="sidebar">
        <h3>Supervisor</h3>
        <nav>
          <button
            className="nav-button"
            onClick={() => setSelectedPlacement(null)}
          >
            Pending applications
          </button>
        </nav>
      </aside>

      <section className="content-panel wide">
        <div className="page-header">
          <div>
            <p className="eyebrow">Supervisor</p>
            <h2>Student applications</h2>
          </div>
          <span className="user-pill">{user.full_name}</span>
        </div>

        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Organization</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingPlacements.length ? (
                pendingPlacements.map((placement) => (
                  <tr key={placement.id}>
                    <td>{placement.student_id}</td>
                    <td>{placement.organization_name}</td>
                    <td>{placement.location}</td>
                    <td>
                      <span className="status-badge pending">pending</span>
                    </td>
                    <td>
                      <div className="inline-actions">
                        <button
                          className="small-btn success"
                          onClick={() =>
                            onUpdateStatus(placement.id, "approved")
                          }
                        >
                          Approve
                        </button>
                        <button
                          className="small-btn danger"
                          onClick={() =>
                            onUpdateStatus(placement.id, "rejected")
                          }
                        >
                          Reject
                        </button>
                        <button
                          className="small-btn"
                          onClick={() => setSelectedPlacement(placement)}
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No pending applications.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selectedPlacement && (
          <div className="table-card detail-box">
            <h3>{selectedPlacement.organization_name}</h3>
            <p>{selectedPlacement.description}</p>
            <div className="summary-row">
              <span>{selectedPlacement.location}</span>
              <span>
                {selectedPlacement.start_date} to {selectedPlacement.end_date}
              </span>
            </div>

            <div className="feedback-box">
              <h4>Student logbook</h4>
              {assignedLogbooks.length ? (
                assignedLogbooks.map((entry) => (
                  <div key={entry.id} className="logbook-item">
                    <strong>{entry.entry_date}</strong>
                    <p>{entry.activities}</p>
                    <small>{entry.hours} hours</small>
                    <textarea
                      rows="3"
                      value={feedback || entry.supervisor_feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Write supervisor feedback..."
                    />
                    <button
                      className="small-btn"
                      onClick={() => {
                        onAddFeedback(
                          entry.id,
                          feedback || entry.supervisor_feedback,
                        );
                        setFeedback("");
                      }}
                    >
                      Save feedback
                    </button>
                  </div>
                ))
              ) : (
                <p>No logbook entries for this placement.</p>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function AdminDashboard({ user, placements, users }) {
  const stats = useMemo(() => {
    const total = users.length;
    const pending = placements.filter(
      (item) => item.status === "pending",
    ).length;
    const approved = placements.filter(
      (item) => item.status === "approved",
    ).length;
    const rejected = placements.filter(
      (item) => item.status === "rejected",
    ).length;
    return { total, pending, approved, rejected };
  }, [users, placements]);

  return (
    <main className="dashboard-layout">
      <aside className="sidebar">
        <h3>Admin</h3>
        <nav>
          <button className="nav-button">Statistics</button>
          <button className="nav-button">Users</button>
        </nav>
      </aside>

      <section className="content-panel wide">
        <div className="page-header">
          <div>
            <p className="eyebrow">System Administrator</p>
            <h2>System dashboard</h2>
          </div>
          <span className="user-pill">{user.full_name}</span>
        </div>

        <div className="stats-grid">
          <StatCard label="Users" value={stats.total} />
          <StatCard label="Pending" value={stats.pending} />
          <StatCard label="Approved" value={stats.approved} />
          <StatCard label="Rejected" value={stats.rejected} />
        </div>

        <div className="table-card">
          <h3>All applications</h3>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Organization</th>
                <th>Location</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {placements.map((placement) => (
                <tr key={placement.id}>
                  <td>{placement.student_id}</td>
                  <td>{placement.organization_name}</td>
                  <td>{placement.location}</td>
                  <td>
                    <span className={`status-badge ${placement.status}`}>
                      {placement.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
