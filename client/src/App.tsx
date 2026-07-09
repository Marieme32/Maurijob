import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Jobs from "./pages/Jobs";
import MyApplications from "./pages/MyApplications";
import Profile from "./pages/Profile";
import CreateJob from "./pages/CreateJob";
import CompanyProfile from "./pages/CompanyProfile";
import JobDetails from "./pages/JobDetails";
import CompanyPublicProfile from "./pages/CompanyPublicProfile";
import Applicants from "./pages/Applicants";
import EditJob from "./pages/EditJob";
import CandidatePublicProfile from "./pages/CandidatePublicProfile";


import "./App.css";

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(
  JSON.parse(localStorage.getItem("user") || "null")
);

useEffect(() => {
  const storedUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  setUser(storedUser);

  console.log("USER APP =", storedUser);
}, [location.pathname]);
  console.log("USER APP =", user);
  console.log("USER =", user);
  
  const [search, setSearch] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get("search") || "");
  }, [location.search]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);

    const params = new URLSearchParams();

    if (value.trim()) {
      params.set("search", value.trim());
    }

    navigate({
      pathname: "/jobs",
      search: params.toString(),
    });
  };

  return (
    <>
    {!["/", "/login", "/register"].includes(location.pathname) && (
      <nav className="mj-navbar">
        <div className="nav-left">
          <NavLink to="/dashboard" className="mj-logo-link">
            <div className="mj-logo">
              <svg className="mj-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              <span className="mj-logo-text">Mauri<span>Job</span></span>
            </div>
          </NavLink>
          <div className="nav-search-container">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              className="nav-search"
              placeholder="Rechercher des offres, entreprises, villes..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        <div className="nav-center">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <span className="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </span>
            <span>Accueil</span>
          </NavLink>

          {user?.role !== "company" && (
            <NavLink
              to="/jobs"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                </svg>
              </span>
              <span>Emplois</span>
            </NavLink>
          )}

          {user?.role === "candidate" && (
            <NavLink
              to="/my-applications"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </span>
              <span>Candidatures</span>
            </NavLink>
          )}

          <NavLink
            to={user?.role === "company" ? "/company-profile" : "/profile"}
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <span className="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </span>
            <span>Vous</span>
          </NavLink>

          {user?.role === "company" && (
            <NavLink
              to="/create-job"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="16"></line>
                  <line x1="8" y1="12" x2="16" y2="12"></line>
                </svg>
              </span>
              <span>Publier</span>
            </NavLink>
          )}

          {user && (
            <button
              className="nav-logout"
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.href = "/";
              }}
            >
              Déconnexion
            </button>
          )}
        </div>
      </nav>
    )}

      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/my-applications" element={<MyApplications />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/create-job" element={<CreateJob />} />
          <Route path="/edit-job/:id" element={<EditJob />} />
          <Route path="/company-profile" element={<CompanyProfile />} />
          <Route path="/company/:id" element={<CompanyPublicProfile />} />
          <Route path="/candidate/:id" element={<CandidatePublicProfile />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/applicants/:jobId" element={<Applicants />} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
