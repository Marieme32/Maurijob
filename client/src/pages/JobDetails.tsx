import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

type Job = {
  _id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  requirements?: string[];
};

function JobDetails() {
  const { id } = useParams();
  const [job, setJob] = useState<Job | null>(null);
  const [message, setMessage] = useState("");
  const [cv, setCv] = useState<File | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data);
      } catch (error: any) {
        setMessage(error.response?.data?.message || "Error");
      }
    };

    fetchJob();
  }, [id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("You must login first");
      return;
    }

    if (!cv) {
      setMessage("Please select your PDF CV first");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("cv", cv);

      const res = await api.post(
        `/applications/${id}`,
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
      setMessage(error.response?.data?.message || "Error");
    }
  };

  if (!job) {
    return <p className="empty-state">Loading...</p>;
  }

  return (
    <div className="job-details-page">
      <div className="job-details-card">
        {message && <p className="message">{message}</p>}

        <div className="job-header">
          <div className="company-avatar">
            {job.company?.charAt(0)?.toUpperCase() || "M"}
          </div>

          <div>
            <p className="section-eyebrow">Job details</p>
            <h1>{job.title}</h1>
            <h3>{job.company}</h3>
            <p className="muted">{job.location}</p>
          </div>
        </div>
        <hr />

        <h2>Description du poste</h2>
        <p>{job.description}</p>

        <h2>Competences demandees</h2>
        {job.requirements && job.requirements.length > 0 ? (
          <p>
            {job.requirements.map((req) => (
              <span key={req} className="skill-badge">
                {req}
              </span>
            ))}
          </p>
        ) : (
          <p className="muted">Aucune competence precisee.</p>
        )}

        <hr />

        <h2>Postuler a cette offre</h2>

        <form onSubmit={handleApply} className="apply-form">
          <label>Ajouter votre CV</label>
          <div className="file-upload">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setCv(e.target.files?.[0] || null)}
            />
          </div>

          {cv && <p className="message">CV selectionne : {cv.name}</p>}

          <button className="btn" type="submit">
            Envoyer ma candidature
          </button>
        </form>
      </div>
    </div>
  );
}

export default JobDetails;
