import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    description: "",
    location: "",
    requirements: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        if (!id) {
          setMessage("Job id is missing");
          setLoading(false);
          return;
        }

        const res = await api.get(`/jobs/${id}`);
        const userId = user?.id || user?._id;

        if (String(res.data.createdBy) !== String(userId)) {
          setMessage("You can only edit your own jobs");
          setLoading(false);
          return;
        }

        setFormData({
          title: res.data.title || "",
          company: res.data.company || "",
          description: res.data.description || "",
          location: res.data.location || "",
          requirements: Array.isArray(res.data.requirements)
            ? res.data.requirements.join(", ")
            : "",
        });
      } catch (error: any) {
        setMessage(error.response?.data?.message || "Error loading job");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, user?.id, user?._id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.company.trim() ||
      !formData.description.trim() ||
      !formData.location.trim()
    ) {
      setMessage("Title, company, description, and location are required");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("You must login first");
      return;
    }

    try {
      const res = await api.put(
        `/jobs/${id}`,
        {
          title: formData.title.trim(),
          company: formData.company.trim(),
          description: formData.description.trim(),
          location: formData.location.trim(),
          requirements: formData.requirements
            .split(",")
            .map((item) => item.trim())
            .filter((item) => item !== ""),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(res.data.message);
      navigate("/company-profile");
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Error updating job");
    }
  };

  if (loading) {
    return <p className="empty-state">Loading...</p>;
  }

  return (
    <div className="create-job-page">
      <div className="create-job-card">
        <p className="section-eyebrow">Company hiring</p>
        <h1>Modifier l'offre d'emploi</h1>

        {message && <p className="message">{message}</p>}

        <form onSubmit={handleSubmit} className="create-job-form">
          <label>Titre du poste</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label>Nom de l'entreprise</label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <label>Localisation</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <label>Competences requises</label>
          <input
            type="text"
            name="requirements"
            value={formData.requirements}
            onChange={handleChange}
            placeholder="React, Node.js, MongoDB"
          />

          <button className="btn" type="submit">
            Enregistrer
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditJob;
