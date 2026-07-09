import { useEffect, useState } from "react";
import api from "../services/api";

type Application = {
  _id: string;
  status: string;
  job: {
    title: string;
    company: string;
    location: string;
  };
};

function MyApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("You must login first");
        return;
      }

      try {
        const res = await api.get("/applications/my-applications", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setApplications(res.data);
      } catch (error: any) {
        setMessage(error.response?.data?.message || "Error");
      }
    };

    fetchApplications();
  }, []);

  return (
    <div className="applications-page">
      <div className="applications-container">
        <p className="section-eyebrow">Espace candidat</p>
        <h2>Mes candidatures</h2>

        <p className="muted">Suivez l'etat de toutes vos candidatures.</p>

        {message && <p className="message">{message}</p>}

        {applications.length === 0 ? (
          <p className="empty-state">Aucune candidature trouvee.</p>
        ) : (
          applications.map((app) => (
            <div key={app._id} className="application-card">
              <div className="application-header">
                <div className="application-logo">
                  {app.job?.company?.charAt(0)?.toUpperCase() || "M"}
                </div>

                <div>
                  <h3>{app.job?.title}</h3>

                  <p>
                    <strong>{app.job?.company}</strong>
                  </p>

                  <p>{app.job?.location}</p>

                  <p>
                    Statut :{" "}
                    <span className={`status-badge status-${app.status}`}>
                      {app.status}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyApplications;
