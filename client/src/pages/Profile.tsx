import { useEffect, useState } from "react";
import api from "../services/api";

function Profile() {
  const [formData, setFormData] = useState({
  name: "",
  bio: "",
  skills: "",
  city: "",
  phone: "",
  experience: "",
  education: "",
  website: "",
});
  const [message, setMessage] = useState("");
  const [showEditForm, setShowEditForm] = useState(false);
  const [ratings, setRatings] = useState<any[]>([]);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("You must login first");
        return;
      }

      try {
        const res = await api.get("/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

       setFormData({
  name: res.data.name || "",
  bio: res.data.bio || "",
  skills: res.data.skills ? res.data.skills.join(", ") : "",
  city: res.data.city || "",
  phone: res.data.phone || "",
  experience: res.data.experience || "",
  education: res.data.education || "",
  website: res.data.website || "",
});
       setRatings(res.data.ratings || []);
      } catch (error: any) {
        setMessage(error.response?.data?.message || "Error");
      }
    };

    fetchProfile();
  }, []);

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

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("You must login first");
      return;
    }

    try {
      const res = await api.put(
        "/users/me",
        {
          name: formData.name,
          bio: formData.bio,
          skills: formData.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter((skill) => skill !== ""),
          city: formData.city,
          phone: formData.phone,
experience: formData.experience,
education: formData.education,
website: formData.website,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(res.data.message);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Error");
    }
  };

  const skills = formData.skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  return (
    <div className="profile-page-linkedin">
      <div className="profile-main-card">
        <div className="profile-cover"></div>

        <div className="profile-content">
          <div className="profile-avatar">
            {formData.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <p className="section-eyebrow">Candidate profile</p>
          <h1>{formData.name || "Nom utilisateur"}</h1>
          {ratings && ratings.length > 0 ? (() => {
            const sum = ratings.reduce((acc: number, r: any) => acc + r.stars, 0);
            const avg = (sum / ratings.length).toFixed(1);
            const starsNum = Math.round(Number(avg));
            const starsStr = "★".repeat(starsNum) + "☆".repeat(5 - starsNum);
            return (
              <div className="candidate-rating-display" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "8px 0" }}>
                <span style={{ color: "#d4af37", fontSize: "18px", fontWeight: "bold" }}>{starsStr}</span>
                <span style={{ fontSize: "14px", fontWeight: "700" }}>{avg}/5 ({ratings.length} avis)</span>
              </div>
            );
          })() : (
            <p className="muted text-xs" style={{ margin: "4px 0" }}>Aucune évaluation pour le moment</p>
          )}
          <p className="profile-title">
            {skills.length > 0 ? skills.join(" / ") : "Developpeuse Web"}
          </p>
          <p className="muted">{formData.city || "Nouakchott, Mauritanie"}</p>
          <p className="muted">{formData.phone}</p>

{formData.website && (
  <p>
    <strong>Website:</strong> {formData.website}
  </p>
)}

{formData.experience && (
  <p>
    <strong>Experience:</strong> {formData.experience}
  </p>
)}

{formData.education && (
  <p>
    <strong>Education:</strong> {formData.education}
  </p>
)}

          <p className="profile-bio">{formData.bio}</p>

          {skills.length > 0 && (
            <p>
              {skills.map((skill) => (
                <span key={skill} className="skill-badge">
                  {skill}
                </span>
              ))}
            </p>
          )}

          <div className="profile-actions">
            <button
  className="outline-btn"
  onClick={() => setShowEditForm(!showEditForm)}
>
  {showEditForm ? "Fermer" : "Modifier le profil"}
</button>
          </div>
        </div>
      </div>

      {showEditForm && (
  <div className="profile-edit-card">
        <p className="section-eyebrow">Profile settings</p>
        <h2>Modifier mon profil</h2>

        {message && <p className="message">{message}</p>}

        <form onSubmit={handleSubmit}>
          <label>Nom complet</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />

          <label>Biographie</label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
          />

          <label>Compétences</label>
          <input
            type="text"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            placeholder="React, Node.js, MongoDB"
          />

          <label>Ville</label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
          />
          <label>Téléphone</label>
<input
  type="text"
  name="phone"
  value={formData.phone}
  onChange={handleChange}
/>

<label>Expérience professionnelle</label>
<textarea
  name="experience"
  value={formData.experience}
  onChange={handleChange}
/>

<label>Formation</label>
<textarea
  name="education"
  value={formData.education}
  onChange={handleChange}
/>

<label>Site web</label>
<input
  type="text"
  name="website"
  value={formData.website}
  onChange={handleChange}
/>

          <button className="btn" type="submit">
            Mettre a jour le profil
          </button>
        </form>
      </div>
      )}
    </div>
  );
}

export default Profile;
