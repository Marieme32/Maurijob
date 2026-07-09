import { useEffect, useState } from "react";
import api from "../services/api";
import { Link, Navigate, useSearchParams } from "react-router-dom";

type Job = {
  _id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  status?: string;
};

function Jobs() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const [jobs, setJobs] = useState<Job[]>([]);
  const [message, setMessage] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);

  // Stats and profile states
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);
  const [userStats, setUserStats] = useState({
    postsCount: 0,
    applicationsCount: 0,
    averageRating: 0,
    ratingsCount: 0,
  });

  const fetchUserStats = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await api.get("/users/me/stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserStats(res.data);
    } catch (error) {
      console.error("Error loading user stats:", error);
    }
  };

  const fetchCurrentUserProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await api.get("/users/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCurrentUserProfile(res.data);
    } catch (error) {
      console.error("Error loading user profile:", error);
    }
  };

  useEffect(() => {
    fetchUserStats();
    fetchCurrentUserProfile();
  }, []);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get("/jobs", {
          params: search ? { search } : {},
        });
        setJobs(Array.isArray(res.data) ? res.data : res.data.jobs || []);
      } catch (error: any) {
        setMessage(
          error.response?.data?.message ||
          error.message ||
          "Erreur lors de la récupération des offres"
        );
      }
    };

    fetchJobs();
  }, [search]);

  if (user?.role === "company") {
    return <Navigate to="/company-profile" />;
  }

  const handleApply = async (jobId: string) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Vous devez vous connecter pour postuler");
      return;
    }

    if (!cvFile) {
      setMessage("Veuillez sélectionner votre CV au format PDF");
      return;
    }

    if (cvFile.type !== "application/pdf") {
      setMessage("Seuls les fichiers PDF sont autorisés");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("cv", cvFile);

      const res = await api.post(
        `/applications/${jobId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setMessage(res.data.message);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Erreur lors de la candidature");
    }
  };

  const programmingKeywords = [
    "developer",
    "frontend",
    "backend",
    "fullstack",
    "web",
    "react",
    "javascript",
    "ui",
    "ux",
    "designer",
    "programmer",
    "developpeur",
  ];

  const personalizedJobs = jobs.filter((job) =>
    programmingKeywords.some((keyword) =>
      `${job.title} ${job.description}`.toLowerCase().includes(keyword)
    )
  );

  const otherJobs = jobs.filter(
    (job) => !personalizedJobs.some((pJob) => pJob._id === job._id)
  );

  return (
    <div className="jobs-layout">
      {/* Sidebar Profile Card */}
      <aside className="jobs-left">
        <div className="profile-summary-card linkedin-styled-card">
          <div className="profile-cover-pattern flag-accent-border"></div>
          <div className="profile-avatar-large-circular">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          
          <div className="profile-summary-content" style={{ marginTop: "55px", textAlign: "center", padding: "0 16px 16px" }}>
            <h3 style={{ margin: "4px 0 2px", fontSize: "18px", fontWeight: "700", color: "var(--text)" }}>{user?.name || "Candidat"}</h3>
            
            <span className="badge-role-pill badge-candidat">Candidat</span>

            <p className="profile-location" style={{ fontSize: "12.5px", margin: "8px 0 12px" }}>
              📍 {currentUserProfile?.city || user?.city || "Nouakchott, Mauritanie"}
            </p>

            <hr className="divider-soft" style={{ margin: "12px 0" }} />

            {/* Realtime Stats block */}
            <div className="profile-sidebar-stats" style={{ display: "flex", flexDirection: "column", gap: "8px", textAlign: "left", fontSize: "13px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted">Publications</span>
                <strong style={{ color: "var(--primary)" }}>{userStats.postsCount}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted">Candidatures</span>
                <strong style={{ color: "var(--primary)" }}>{userStats.applicationsCount}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="muted">Note moyenne</span>
                <strong style={{ color: "var(--secondary)", display: "flex", alignItems: "center", gap: "2px" }}>
                  ★ {userStats.averageRating > 0 ? `${userStats.averageRating}/5` : "Aucune"}
                </strong>
              </div>
            </div>

            <hr className="divider-soft" style={{ margin: "12px 0" }} />

            <div className="sidebar-links" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <Link to="/profile" className="sidebar-link-item btn btn-secondary-mj btn-sm" style={{ width: "100%", minHeight: "32px", fontSize: "12px" }}>
                Gérer mon profil
              </Link>
            </div>
          </div>
        </div>

        <div className="sidebar-action-box" style={{ marginTop: "16px" }}>
          <h4 style={{ margin: "0 0 10px" }}>Filtres de recherche</h4>
          <p className="muted text-sm">Consultez et postulez aux offres d'emploi selon vos préférences.</p>
        </div>
      </aside>

      {/* Main Jobs Listing */}
      <main className="jobs-main">
        {message && <p className="message message-mj-alert">{message}</p>}

        {/* Personalized Jobs Section */}
        <section className="jobs-header-card-modern">
          <div className="section-title-flex">
            <div>
              <span className="section-eyebrow">Sélection Personnalisée</span>
              <h2>Recommandations pour vous</h2>
              <p className="muted">
                Offres d'emploi qui correspondent à votre profil et compétences de développement ou tech.
              </p>
            </div>
          </div>

          {personalizedJobs.length === 0 ? (
            <p className="empty-state">Aucune offre personnalisée trouvée.</p>
          ) : (
            <div className="jobs-list-container">
              {personalizedJobs.map((job) => {
                const isClosed = new Date(job.endDate) < new Date();
                return (
                  <div key={job._id} className="job-card-modern">
                    <div className="job-card-top">
                      <div className="job-card-logo">
                        {job.company?.charAt(0)?.toUpperCase() || "M"}
                      </div>
                      <div className="job-card-titles">
                        <Link to={`/jobs/${job._id}`} className="job-title-link-modern">
                          <h3>{job.title}</h3>
                        </Link>
                        <p className="job-company-name">{job.company}</p>
                      </div>
                      <span className={`status-badge-modern ${isClosed ? "badge-closed" : "badge-open"}`}>
                        {isClosed ? "Fermée" : "Ouverte"}
                      </span>
                    </div>

                    <p className="job-description-text">{job.description}</p>

                    <div className="job-meta-grid">
                      <div className="job-meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <span>{job.location}</span>
                      </div>
                      <div className="job-meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="16" y1="2" x2="16" y2="6"></line>
                          <line x1="8" y1="2" x2="8" y2="6"></line>
                          <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>Début: {new Date(job.startDate).toLocaleDateString()}</span>
                      </div>
                      <div className="job-meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>Fin: {new Date(job.endDate).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {!isClosed && (
                      <div className="apply-section-modern">
                        <div className="file-upload-styled">
                          <label className="file-upload-label">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                            </svg>
                            <span>{cvFile ? cvFile.name : "Téléverser mon CV (PDF)"}</span>
                            <input
                              type="file"
                              accept=".pdf"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  setCvFile(e.target.files[0]);
                                }
                              }}
                            />
                          </label>
                        </div>
                        <button
                          className="btn btn-primary-mj"
                          onClick={() => handleApply(job._id)}
                        >
                          Postuler
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Other Jobs Section */}
        <section className="jobs-header-card-modern" style={{ marginTop: "24px" }}>
          <div className="section-title-flex">
            <div>
              <span className="section-eyebrow">Toutes les offres</span>
              <h2>Plus d'offres d'emploi</h2>
              <p className="muted">Parcourez d'autres opportunités professionnelles disponibles.</p>
            </div>
          </div>

          {otherJobs.length === 0 ? (
            <p className="empty-state">Aucune autre offre disponible.</p>
          ) : (
            <div className="jobs-list-container">
              {otherJobs.map((job) => {
                const isClosed = new Date(job.endDate) < new Date();
                return (
                  <div key={job._id} className="job-card-modern">
                    <div className="job-card-top">
                      <div className="job-card-logo">
                        {job.company?.charAt(0)?.toUpperCase() || "M"}
                      </div>
                      <div className="job-card-titles">
                        <Link to={`/jobs/${job._id}`} className="job-title-link-modern">
                          <h3>{job.title}</h3>
                        </Link>
                        <p className="job-company-name">{job.company}</p>
                      </div>
                      <span className={`status-badge-modern ${isClosed ? "badge-closed" : "badge-open"}`}>
                        {isClosed ? "Fermée" : "Ouverte"}
                      </span>
                    </div>

                    <p className="job-description-text">{job.description}</p>

                    <div className="job-meta-grid">
                      <div className="job-meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <span>{job.location}</span>
                      </div>
                      <div className="job-meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="16" y1="2" x2="16" y2="6"></line>
                          <line x1="8" y1="2" x2="8" y2="6"></line>
                          <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>Début: {new Date(job.startDate).toLocaleDateString()}</span>
                      </div>
                      <div className="job-meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>Fin: {new Date(job.endDate).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {!isClosed && (
                      <div className="apply-section-modern">
                        <div className="file-upload-styled">
                          <label className="file-upload-label">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                            </svg>
                            <span>{cvFile ? cvFile.name : "Téléverser mon CV (PDF)"}</span>
                            <input
                              type="file"
                              accept=".pdf"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  setCvFile(e.target.files[0]);
                                }
                              }}
                            />
                          </label>
                        </div>
                        <button
                          className="btn btn-primary-mj"
                          onClick={() => handleApply(job._id)}
                        >
                          Postuler
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Jobs;
