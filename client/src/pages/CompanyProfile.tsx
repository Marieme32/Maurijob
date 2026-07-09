import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

type Job = {
  _id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  createdBy: string;
};

function CompanyProfile() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get("/jobs");
        const userId = user?.id || user?._id;

        const companyJobs = res.data.filter(
          (job: Job) => String(job.createdBy) === String(userId)
        );

        setJobs(companyJobs);
      } catch (error) {
        console.log(error);
      }
    };

    fetchJobs();
  }, [user?.id, user?._id]);

  const handleDelete = async (jobId: string) => {
    const confirmed = window.confirm(
      "etes-vous sur de vouloir supprimer cette offre d'emploi?"
    );

    if (!confirmed) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("vous devez d'abord vous connecter");
      return;
    }

    try {
      const res = await api.delete(`/jobs/${jobId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessage(res.data.message);
      setJobs((currentJobs) =>
        currentJobs.filter((job) => job._id !== jobId)
      );
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Erreur lors de la suppression de l'offre  d'emploi");
    }
  };

  return (
    <div className="company-page">
      <div className="company-card">
        <div className="company-cover"></div>

        <div className="company-logo">
          {user?.name?.charAt(0)?.toUpperCase() || "C"}
        </div>

        <p className="section-eyebrow">Profil de l'entreprise</p>
        <h1>{user?.name || "Company Name"}</h1>
        <p className="muted">{user?.bio || "Description de l'entreprise"}</p>
        <p>{user?.city || "Nouakchott"}</p>

        <div className="company-stats">
          <div className="stat-card">
            <span className="stat-value">{jobs.length}</span>
            <span className="muted">Offres publiees</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{jobs.length}</span>
            <span className="muted">Offres actives</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">0</span>
            <span className="muted">Nouveaux candidats</span>
          </div>
        </div>

        <div className="company-actions">
          <button className="btn" onClick={() => navigate("/create-job")}>
            Publier une offre
          </button>
        </div>
      </div>

      <div className="company-jobs-card">
        <p className="section-eyebrow">Recruitment dashboard</p>
        <h2>Offres publiees</h2>

        {message && <p className="message">{message}</p>}

        {jobs.length === 0 ? (
          <p className="empty-state">Aucune offre publiee pour le moment.</p>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="company-job-item">
              <h3>{job.title}</h3>

              <p>
                <strong>{job.location}</strong>
              </p>

              <p className="muted">{job.description}</p>

              <div className="company-actions">
                <button
                  className="btn"
                  onClick={() => navigate(`/applicants/${job._id}`)}
                >
                  Voir les candidats
                </button>
                <button
                  className="outline-btn"
                  onClick={() => navigate(`/edit-job/${job._id}`)}
                >
                  Modifier
                </button>
                <button
                  className="outline-btn"
                  onClick={() => handleDelete(job._id)}
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CompanyProfile;
