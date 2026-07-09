import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

function Applicants() {
  const { jobId } = useParams();

  const [applications, setApplications] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
  const token = localStorage.getItem("token");

  try {
    const res = await api.get(`/applications/job/${jobId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("APPLICATIONS =", res.data);

    if (res.data.length > 0) {
      console.log("FIRST APPLICATION =", res.data[0]);
      console.log("CV DATA =", res.data[0].cv);
      console.log("CV PATH =", res.data[0].cv?.path);
    }

    setApplications(res.data);
  } catch (error: any) {
    console.log(error);

    setMessage(
      error.response?.data?.message ||
      "Error loading applicants"
    );
  }
};

  const updateStatus = async (
    applicationId: string,
    status: string
  ) => {
    const token = localStorage.getItem("token");

    try {
      await api.put(
        `/applications/${applicationId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchApplications();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Error updating status");
    }
  };

  const viewCv = async (applicationId: string) => {
    const token = localStorage.getItem("token");

    try {
      const res = await api.get(`/applications/${applicationId}/cv`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      const file = new Blob([res.data], { type: "application/pdf" });
      const fileUrl = URL.createObjectURL(file);
      window.open(fileUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(fileUrl), 30000);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Error opening CV");
    }
  };

  return (
    <div className="applicants-page">
  <main className="applicants-main">
        <section className="jobs-header-card">
          <p className="section-eyebrow">Gestion des candidatures</p>
          <h2>Candidats</h2>
          <p className="muted">Examiner les CV et mettre a jour le statut des candidats.</p>

          {message && <p className="message">{message}</p>}

          {applications.length === 0 ? (
            <p className="empty-state">Aucun candidat pour cette offre.</p>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="applicant-card">
                <div className="job-logo">
                  {app.user?.name?.charAt(0)?.toUpperCase() || "C"}
                </div>

                <div className="applicant-info">
                  <h3>{app.user?.name}</h3>
                  <p>{app.user?.email}</p>
                  
                  {app.user?.phone && <p>{app.user.phone}</p>}
                  {app.user?.city && <p>{app.user.city}</p>}
                  {app.user?.skills?.length > 0 && (
                    <p>
                      {app.user.skills.map((skill: string) => (
                        <span key={skill} className="skill-badge">
                          {skill}
                        </span>
                      ))}
                    </p>
                  )}

                  <p>
                    Statut :{" "}
                    <span className={`status-badge status-${app.status}`}>
                      {app.status}
                    </span>
                  </p>

                  <div className="applicant-actions">
                    {app.cv?.path && (
                      <button
                        className="outline-btn"
                        onClick={() => viewCv(app._id)}
                      >
                        Voir CV
                      </button>
                    )}

                    <button
                      className="btn"
                      onClick={() =>
                        updateStatus(app._id, "accepted")
                      }
                    >
                      Accepter
                    </button>

                    <button
                      className="outline-btn"
                      onClick={() =>
                        updateStatus(app._id, "rejected")
                      }
                    >
                      Refuser
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default Applicants;
