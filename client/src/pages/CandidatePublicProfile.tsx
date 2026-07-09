import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

type Post = {
  _id: string;
  content: string;
  image?: string;
  reactions: string[];
  createdAt: string;
};

type Rating = {
  company: {
    _id: string;
    name: string;
  };
  stars: number;
  comment: string;
  createdAt: string;
};

type Candidate = {
  _id: string;
  name: string;
  email: string;
  bio?: string;
  city?: string;
  phone?: string;
  skills: string[];
  experience?: string;
  education?: string;
  website?: string;
  ratings: Rating[];
  cvPath?: string | null;
  isCvAvailable: boolean;
};

function CandidatePublicProfile() {
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Rating states
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [hasRated, setHasRated] = useState(false);

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setErrorMsg("Vous devez être connecté pour accéder à cette page.");
      setLoading(false);
      return;
    }
    
    try {
      const res = await api.get(`/users/candidates/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const candidateData = res.data.candidate;
      setCandidate(candidateData);
      setPosts(res.data.posts || []);
      
      // Check if this company already rated the candidate
      const companyId = user.id || user._id;
      const alreadyRated = candidateData.ratings.some(
        (r: any) => String(r.company?._id || r.company) === String(companyId)
      );
      setHasRated(alreadyRated);
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || 
        "Erreur lors de la récupération du profil candidat."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProfile();
    }
  }, [id]);

  const handleRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidate) return;
    
    const token = localStorage.getItem("token");
    if (!token) return;

    setSubmittingRating(true);
    try {
      await api.post(
        `/users/candidates/${candidate._id}/rate`,
        { stars, comment },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("Évaluation enregistrée avec succès !");
      setComment("");
      setHasRated(true);
      fetchProfile(); // Reload data
    } catch (err: any) {
      alert(err.response?.data?.message || "Erreur lors de l'évaluation");
    } finally {
      setSubmittingRating(false);
    }
  };

  const downloadCv = async () => {
    if (!candidate) return;
    const token = localStorage.getItem("token");
    try {
      const res = await api.get(`/applications/cv-by-user/${candidate._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      const file = new Blob([res.data], { type: "application/pdf" });
      const fileUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = fileUrl;
      link.setAttribute("download", `cv-${candidate.name.replace(/\s+/g, "-")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (error) {
      alert("Erreur lors du téléchargement du CV.");
    }
  };

  const getAverageRatingInfo = (ratings: Rating[]) => {
    if (!ratings || ratings.length === 0) return { avg: "0.0", count: 0, starsStr: "☆☆☆☆☆" };
    const sum = ratings.reduce((acc, r) => acc + r.stars, 0);
    const avg = (sum / ratings.length).toFixed(1);
    const starsNum = Math.round(Number(avg));
    const starsStr = "★".repeat(starsNum) + "☆".repeat(5 - starsNum);
    return { avg, count: ratings.length, starsStr };
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "40px" }}>
        <p className="loading-placeholder">Chargement du profil candidat en cours...</p>
      </div>
    );
  }

  if (errorMsg || !candidate) {
    return (
      <div className="container" style={{ maxWidth: "600px", margin: "40px auto", textAlign: "center" }}>
        <p className="message message-mj-alert">{errorMsg || "Candidat introuvable"}</p>
        <Link to="/dashboard" className="btn btn-primary-mj" style={{ marginTop: "16px" }}>
          Retourner au tableau de bord
        </Link>
      </div>
    );
  }

  const ratingInfo = getAverageRatingInfo(candidate.ratings);

  return (
    <div className="profile-page-linkedin">
      {/* Top Main Card (Hero) */}
      <div className="profile-main-card">
        <div className="profile-cover" style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)", borderBottom: "4px solid var(--secondary)" }}></div>
        
        <div className="profile-content">
          <div className="profile-avatar" style={{ border: "4px solid var(--card)", boxShadow: "var(--shadow-md)" }}>
            {candidate.name.charAt(0).toUpperCase()}
          </div>
          
          <div className="candidate-header-info">
            <span className="user-role-badge role-candidate" style={{ background: "var(--primary-light)", color: "var(--primary)" }}>Candidat</span>
            <h1>{candidate.name}</h1>
            
            {/* Rating Stars Summary */}
            <div className="candidate-rating-display" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "8px 0" }}>
              <span style={{ color: "var(--secondary)", fontSize: "20px", fontWeight: "bold" }}>
                {ratingInfo.starsStr}
              </span>
              <span style={{ fontSize: "15px", fontWeight: "700", color: "var(--text)" }}>
                {ratingInfo.avg}/5 ({ratingInfo.count} {ratingInfo.count > 1 ? "évaluations" : "évaluation"})
              </span>
            </div>
            
            <p className="profile-title" style={{ fontSize: "16px", fontWeight: "600", margin: "4px 0" }}>
              {candidate.bio || "Chercheur d'emploi actif"}
            </p>
            
            <p className="muted" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px" }}>
              📍 {candidate.city || "Mauritanie"}
            </p>
            
            <div className="candidate-contact-info" style={{ display: "flex", gap: "16px", flexWrap: "wrap", margin: "12px 0", fontSize: "13.5px" }}>
              <span>✉️ <strong>Email:</strong> {candidate.email}</span>
              {candidate.phone && <span>📞 <strong>Téléphone:</strong> {candidate.phone}</span>}
              {candidate.website && (
                <span>🌐 <strong>Site web:</strong> <a href={candidate.website.startsWith("http") ? candidate.website : `https://${candidate.website}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary)", fontWeight: "600" }}>{candidate.website}</a></span>
              )}
            </div>

            {/* CV Download button */}
            <div style={{ marginTop: "16px" }}>
              {candidate.isCvAvailable ? (
                <button className="btn btn-primary-mj" onClick={downloadCv} style={{ background: "var(--primary)" }}>
                  📄 Télécharger le CV
                </button>
              ) : (
                <span className="muted text-sm" style={{ background: "var(--line-soft)", padding: "8px 12px", borderRadius: "var(--radius-sm)" }}>
                  CV non téléversé par le candidat
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row columns layout */}
      <div className="profile-row-layout" style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "24px", marginTop: "24px" }}>
        
        {/* Left Side: Experience, Education, and Candidate Posts */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* Bio section */}
          <div className="profile-main-card" style={{ padding: "24px" }}>
            <h3 style={{ borderBottom: "2px solid var(--line-soft)", paddingBottom: "8px", margin: "0 0 12px" }}>Biographie</h3>
            <p style={{ lineHeight: "1.6", color: "var(--text)", margin: 0 }}>
              {candidate.bio || "Ce candidat n'a pas encore rédigé sa biographie."}
            </p>
          </div>

          {/* Experience & Education */}
          <div className="profile-main-card" style={{ padding: "24px" }}>
            <h3 style={{ borderBottom: "2px solid var(--line-soft)", paddingBottom: "8px", margin: "0 0 16px" }}>Parcours Professionnel</h3>
            
            <div style={{ marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 6px", color: "var(--primary)" }}>Expérience professionnelle</h4>
              <p style={{ lineHeight: "1.5", color: "var(--text)", whiteSpace: "pre-wrap" }}>
                {candidate.experience || "Aucune expérience renseignée."}
              </p>
            </div>
            
            <hr className="divider-soft" style={{ margin: "16px 0" }} />
            
            <div>
              <h4 style={{ margin: "0 0 6px", color: "var(--primary)" }}>Éducation & Formations</h4>
              <p style={{ lineHeight: "1.5", color: "var(--text)", whiteSpace: "pre-wrap" }}>
                {candidate.education || "Aucun diplôme ou formation renseignée."}
              </p>
            </div>
          </div>

          {/* Competences / Skills */}
          <div className="profile-main-card" style={{ padding: "24px" }}>
            <h3 style={{ borderBottom: "2px solid var(--line-soft)", paddingBottom: "8px", margin: "0 0 12px" }}>Compétences</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {candidate.skills && candidate.skills.length > 0 ? (
                candidate.skills.map((skill) => (
                  <span key={skill} className="skill-badge" style={{ background: "var(--primary-light)", color: "var(--primary)", border: "1px solid rgba(0, 98, 51, 0.15)", padding: "6px 12px", borderRadius: "999px", fontWeight: "600", fontSize: "13px" }}>
                    {skill}
                  </span>
                ))
              ) : (
                <span className="muted text-sm">Aucune compétence déclarée.</span>
              )}
            </div>
          </div>

          {/* Candidate Posts Feed */}
          <div className="profile-main-card" style={{ padding: "24px" }}>
            <h3 style={{ borderBottom: "2px solid var(--line-soft)", paddingBottom: "8px", margin: "0 0 16px" }}>Publications de {candidate.name}</h3>
            
            {posts.length === 0 ? (
              <p className="empty-state">Ce candidat n'a pas encore publié d'actualité.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {posts.map((post) => (
                  <div key={post._id} style={{ border: "1px solid var(--line-soft)", borderRadius: "var(--radius-md)", padding: "16px", background: "var(--background)" }}>
                    <p className="muted text-xs" style={{ margin: "0 0 8px" }}>
                      Publié le {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                    <p style={{ fontSize: "14px", lineHeight: "1.5", color: "var(--text)", margin: "0 0 8px" }}>
                      {post.content}
                    </p>
                    {post.image && (
                      <div style={{ borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid var(--line-soft)", margin: "8px 0" }}>
                        <img src={`http://localhost:5000${post.image}`} alt="Publication" style={{ width: "100%", maxHeight: "240px", objectFit: "contain", display: "block" }} />
                      </div>
                    )}
                    <span className="muted text-xs">👍 {post.reactions?.length || 0} réactions</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Rating Widget & History */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* Submit Rating Form */}
          {user.role === "company" && (
            <div className="profile-main-card" style={{ padding: "24px" }}>
              <h3 style={{ borderBottom: "2px solid var(--line-soft)", paddingBottom: "8px", margin: "0 0 12px" }}>
                Évaluer le collaborateur
              </h3>
              
              {hasRated ? (
                <div style={{ background: "var(--primary-light)", border: "1px solid rgba(0, 98, 51, 0.2)", borderRadius: "var(--radius-md)", padding: "12px", textAlign: "center" }}>
                  <p style={{ color: "var(--primary)", fontWeight: "600", margin: 0 }}>
                    ✅ Vous avez déjà noté ce candidat.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRate} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "6px" }}>Note (Étoiles) :</label>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setStars(num)}
                          style={{
                            background: "transparent",
                            border: 0,
                            padding: 0,
                            cursor: "pointer",
                            fontSize: "26px",
                            color: num <= stars ? "var(--secondary)" : "#cbd5e1",
                            transition: "color 0.1s ease"
                          }}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "6px" }}>Commentaire optionnel :</label>
                    <textarea
                      placeholder="Partagez vos impressions sur votre collaboration..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      style={{
                        minHeight: "70px",
                        fontSize: "13.5px",
                        border: "1px solid var(--line)",
                        borderRadius: "var(--radius-sm)",
                        padding: "8px"
                      }}
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={submittingRating}
                    className="btn btn-primary-mj"
                    style={{ width: "100%", background: "var(--primary)" }}
                  >
                    {submittingRating ? "Enregistrement..." : "Soumettre la note"}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Ratings List / Evaluation History */}
          <div className="profile-main-card" style={{ padding: "24px" }}>
            <h3 style={{ borderBottom: "2px solid var(--line-soft)", paddingBottom: "8px", margin: "0 0 16px" }}>
              Historique des évaluations
            </h3>
            
            {candidate.ratings && candidate.ratings.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {candidate.ratings.map((rate, idx) => {
                  const companyName = rate.company?.name || "Entreprise MauriJob";
                  const starsStr = "★".repeat(rate.stars) + "☆".repeat(5 - rate.stars);
                  return (
                    <div key={idx} style={{ borderBottom: "1px solid var(--line-soft)", paddingBottom: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                        <strong style={{ fontSize: "13.5px", color: "var(--text)" }}>{companyName}</strong>
                        <span style={{ color: "var(--secondary)", fontSize: "14px" }}>{starsStr}</span>
                      </div>
                      <p style={{ margin: "2px 0 0", fontSize: "13px", color: "var(--muted)", fontStyle: rate.comment ? "normal" : "italic" }}>
                        {rate.comment ? `"${rate.comment}"` : "Aucun commentaire écrit."}
                      </p>
                      <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                        Le {new Date(rate.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="empty-state">Aucun avis déposé pour le moment.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CandidatePublicProfile;
