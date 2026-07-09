import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

type Role = "candidate" | "company";

function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("candidate");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    bio: "",
    city: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role,
        bio: formData.bio,
        city: formData.city,
      });

      setMessage(res.data.message || "Register successful");
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Error");
    }
  };

  return (
    <div className="auth-card">
      <p className="section-eyebrow">Rejoindre MauriJob</p>
      <h1>Creer un compte</h1>
      <p className="muted">Choisissez votre rôle et complétez votre profil.</p>

      {message && <p className="message">{message}</p>}

      <div className="role-choice">
        <button
          type="button"
          className={role === "candidate" ? "role-btn active-role" : "role-btn"}
          onClick={() => setRole("candidate")}
        >
          Je suis candidat
        </button>

        <button
          type="button"
          className={role === "company" ? "role-btn active-role" : "role-btn"}
          onClick={() => setRole("company")}
        >
          Je suis entreprise
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <label>{role === "company" ? "Nom de l'entreprise" : "Nom complet"}</label>
        <input
          type="text"
          name="name"
          placeholder={role === "company" ? "Ex: MauriTech" : "Ex: Marieme"}
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          placeholder="email@example.com"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label>Mot de passe</label>
        <input
          type="password"
          name="password"
          placeholder="Mot de passe"
          value={formData.password}
          onChange={handleChange}
          required
        />

        {role === "company" && (
          <>
            <label>Description de l'entreprise</label>
            <textarea
              name="bio"
              placeholder="Ex: Societe specialisee dans le developpement web"
              value={formData.bio}
              onChange={handleChange}
            />

            <label>Ville</label>
            <input
              type="text"
              name="city"
              placeholder="Ex: Nouakchott"
              value={formData.city}
              onChange={handleChange}
            />
          </>
        )}

        <button className="btn" type="submit">
          S'inscrire
        </button>
      </form>
    </div>
  );
}

export default Register;
