import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

type Job = {
  _id: string;
  title: string;
  location: string;
  description: string;
  startDate: string;
  endDate: string;
};

type Company = {
  _id: string;
  name: string;
  bio: string;
  city: string;
  website?: string;
  email: string;
};

function CompanyPublicProfile() {
  const { id } = useParams();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsCount, setJobsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchCompanyProfile = async () => {
      try {
        const res = await api.get(`/users/companies/${id}`);
        setCompany(res.data.company);
        setJobs(res.data.jobs);
        setJobsCount(res.data.jobsCount);
      } catch (error: any) {
        setMessage(
          error.response?.data?.message || "Erreur lors du chargement du profil"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "40px" }}>
        <p className="loading-placeholder">Chargement du profil de l'entreprise...</p>
      </div>
    );
  }

  if (message || !company) {
    return (
      <div className="container" style={{ maxWidth: "600px", margin: "40px auto", textAlign: "center" }}>
        <p className="message">{message || "Entreprise introuvable"}</p>
        <Link to="/dashboard" className="btn btn-primary-mj" style={{ marginTop: "16px" }}>
          Retourner au tableau de bord
        </Link>
      </div>
    );
  }

  return (
    <div className="company-page">
      <div className="company-card">
        <div className="company-cover" style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)" }}></div>
        
        <div className="company-logo">
          {company.name.charAt(0).toUpperCase()}
        </div>

        <p className="section-eyebrow">Profil Recruteur Public</p>
        <h1>{company.name}</h1>
        <p className="muted" style={{ fontSize: "16px", margin: "8px 0" }}>{company.bio || "Aucune description fournie."}</p>
        
        <div className="company-meta-info" style={{ display: "flex", gap: "20px", flexWrap: "wrap", margin: "16px 0", fontSize: "14px" }}>
          <p className="profile-location" style={{ margin: 0 }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px", color: "var(--secondary)" }}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            {company.city || "Non spécifiée"}
          </p>
          {company.website && (
            <p style={{ margin: 0, color: "var(--primary)", fontWeight: "600" }}>
              🌐 <a href={company.website.startsWith("http") ? company.website : `https://${company.website}`} target="_blank" rel="noopener noreferrer">{company.website}</a>
            </p>
          )}
          <p style={{ margin: 0 }}>
            ✉️ {company.email}
          </p>
        </div>

        <div className="company-stats">
          <div className="stat-card">
            <span className="stat-value">{jobsCount}</span>
            <span className="muted">Offres publiées</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{jobs.filter(j => new Date(j.endDate) >= new Date()).length}</span>
            <span className="muted">Offres actives</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">Mauritanie</span>
            <span className="muted">Zone de recrutement</span>
          </div>
        </div>
      </div>

      <div className="company-jobs-card" style={{ marginTop: "24px" }}>
        <p className="section-eyebrow">Offres disponibles</p>
        <h2>Emplois proposés par {company.name}</h2>

        {jobs.length === 0 ? (
          <p className="empty-state" style={{ marginTop: "16px" }}>Aucune offre d'emploi n'est disponible chez ce recruteur actuellement.</p>
        ) : (
          <div className="jobs-list-container" style={{ marginTop: "16px" }}>
            {jobs.map((job) => {
              const isClosed = new Date(job.endDate) < new Date();
              return (
                <div key={job._id} className="job-card-modern" style={{ boxShadow: "none", background: "var(--background)" }}>
                  <div className="job-card-top">
                    <div className="job-card-logo">
                      {company.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="job-card-titles">
                      <Link to={`/jobs/${job._id}`} className="job-title-link-modern">
                        <h3>{job.title}</h3>
                      </Link>
                      <p className="job-company-name">{company.name} • {job.location}</p>
                    </div>
                    <span className={`status-badge-modern ${isClosed ? "badge-closed" : "badge-open"}`}>
                      {isClosed ? "Fermée" : "Ouverte"}
                    </span>
                  </div>
                  
                  <p className="job-description-text">{job.description}</p>
                  
                  <div className="job-meta-grid" style={{ border: 0, padding: 0 }}>
                    <div className="job-meta-item">
                      Début: {new Date(job.startDate).toLocaleDateString()}
                    </div>
                    <div className="job-meta-item">
                      Fin: {new Date(job.endDate).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ marginTop: "12px", textAlign: "right" }}>
                    <Link to={`/jobs/${job._id}`} className="btn btn-primary-mj btn-sm">
                      Voir les détails
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default CompanyPublicProfile;
