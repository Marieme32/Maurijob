import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/login", formData);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      if (res.data.user.role === "company") {
        navigate("/company-profile");
      } else {
        navigate("/dashboard");
      }
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Error");
    }
  };

  return (
    <div className="form-card">
      <p className="section-eyebrow">Bienvenue à nouveau !</p>
      <h2 className="page-title">Se connecter</h2>
      <p className="muted">Accédez à votre espace de recrutement MauriJob.</p>

      {message && <p className="message">{message}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Saisissez votre adresse e-mail"
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Saisissez votre mot de passe"
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn">
          Connexion
        </button>
      </form>
    </div>
  );
}

export default Login;
