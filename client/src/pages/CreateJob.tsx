import { useState } from "react";
import api from "../services/api";

function CreateJob() {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    description: "",
    location: "",
    requirements: "",
    startDate: "",
    endDate: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Vous devez vous connecter.");
      return;
    }

    try {
      const res = await api.post(
        "/jobs",
        {
          title: formData.title,
          company: formData.company,
          description: formData.description,
          location: formData.location,
          startDate: formData.startDate,
          endDate: formData.endDate,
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

      setFormData({
        title: "",
        company: "",
        description: "",
        location: "",
        requirements: "",
        startDate: "",
        endDate: "",
      });
    } catch (error: any) {
      setMessage(
        error.response?.data?.message ||
          "Erreur lors de la publication"
      );
    }
  };

  return (
    <div className="create-job-page">
      <div className="create-job-card">
        <p className="section-eyebrow">Entreprise</p>

        <h1>Publier une offre d'emploi</h1>

        <p className="muted">
          Remplissez les informations ci-dessous pour publier
          une nouvelle offre.
        </p>

        {message && <p className="message">{message}</p>}

        <form
          onSubmit={handleSubmit}
          className="create-job-form"
        >
          <label>Titre du poste</label>
          <input
            type="text"
            name="title"
            placeholder="Ex: Frontend Developer"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label>Nom de l'entreprise</label>
          <input
            type="text"
            name="company"
            placeholder="Ex: MauriTech"
            value={formData.company}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            placeholder="Décrivez les missions du poste..."
            value={formData.description}
            onChange={handleChange}
            required
          />

          <label>Localisation</label>
          <input
            type="text"
            name="location"
            placeholder="Ex: Nouakchott"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <label>Compétences requises</label>
          <input
            type="text"
            name="requirements"
            placeholder="Ex: React, Node.js, MongoDB"
            value={formData.requirements}
            onChange={handleChange}
          />

          <label>Date de début</label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            required
          />

          <label>Date de fin</label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            required
          />

          <button className="btn" type="submit">
            Publier l'offre
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateJob;