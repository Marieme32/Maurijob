import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

type Job = {
  _id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  createdBy: string;
};

type CompanyType = {
  _id: string;
  name: string;
  bio: string;
  city: string;
  jobsCount?: number;
};

type PostType = {
  _id: string;
  author: {
    _id: string;
    name: string;
    role: string;
    city: string;
    bio?: string;
    profilePicture?: string;
  };
  content: string;
  image: string;
  reactions: string[];
  createdAt: string;
};

type CandidateType = {
  _id: string;
  name: string;
  city: string;
  skills: string[];
  isCvAvailable: boolean;
  ratings: {
    company: {
      _id: string;
      name: string;
    };
    stars: number;
    comment: string;
  }[];
};

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  
  // Dashboard States
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<CompanyType[]>([]);
  const [candidates, setCandidates] = useState<CandidateType[]>([]);
  const [posts, setPosts] = useState<PostType[]>([]);
  
  // User Profile & Stats States
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);
  const [userStats, setUserStats] = useState({
    postsCount: 0,
    applicationsCount: 0,
    averageRating: 0,
    ratingsCount: 0,
  });

  // Form States
  const [postText, setPostText] = useState("");
  const [postImageFile, setPostImageFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<"feed" | "candidates">("feed");
  const [loading, setLoading] = useState(true);
  const [uploadingPost, setUploadingPost] = useState(false);

  const isCompany = user.role === "company";
  const userId = user.id || user._id;

  // Dynamic Data Loaders
  const fetchJobs = async () => {
    try {
      const res = await api.get("/jobs");
      setJobs(Array.isArray(res.data) ? res.data : res.data.jobs || []);
    } catch (error) {
      console.error("Error loading jobs:", error);
    }
  };

  const fetchCompanies = async () => {
    try {
      // Fetch companies sorted by job count from the new backend endpoint
      const res = await api.get("/users/featured-companies");
      setCompanies(res.data);
    } catch (error) {
      console.error("Error loading companies:", error);
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await api.get("/users/candidates");
      setCandidates(res.data);
    } catch (error) {
      console.error("Error loading candidates:", error);
    }
  };

  const fetchPosts = async () => {
    try {
      const res = await api.get("/posts");
      setPosts(res.data);
    } catch (error) {
      console.error("Error loading posts:", error);
    }
  };

  const fetchUserStats = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await api.get("/users/me/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUserStats(res.data);
    } catch (error) {
      console.error("Error loading user stats:", error);
    }
  };

  const fetchCurrentUserProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await api.get("/users/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCurrentUserProfile(res.data);
      // Refresh localstorage to keep it updated with details like city/bio if changed
      const updatedUserObj = {
        ...user,
        city: res.data.city,
        bio: res.data.bio,
      };
      localStorage.setItem("user", JSON.stringify(updatedUserObj));
    } catch (error) {
      console.error("Error loading user profile:", error);
    }
  };

  useEffect(() => {
    if (user && user.name) {
      const initLoad = async () => {
        setLoading(true);
        await Promise.all([
          fetchJobs(),
          fetchCompanies(),
          fetchPosts(),
          fetchUserStats(),
          fetchCurrentUserProfile(),
          isCompany ? fetchCandidates() : Promise.resolve(),
        ]);
        setLoading(false);
      };
      initLoad();
    }
  }, []);

  if (!user || !user.name) {
    return (
      <div className="home-container">
        <div className="auth-card" style={{ maxWidth: "480px", margin: "40px auto", textAlign: "center" }}>
          <div className="section-eyebrow">MauriJob</div>
          <h1 className="home-title" style={{ fontSize: "28px" }}>Accès restreint</h1>
          <p className="muted" style={{ marginBottom: "24px" }}>
            Veuillez vous connecter pour accéder à votre espace de recrutement.
          </p>
          <Link to="/login" className="btn btn-primary-mj" style={{ display: "inline-flex" }}>
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  // Dynamic Recruiting Cities Aggregation
  const cityCounts: { [key: string]: number } = {};
  jobs.forEach((job) => {
    if (job.location) {
      const city = job.location.trim();
      cityCounts[city] = (cityCounts[city] || 0) + 1;
    }
  });
  const recruitingCities = Object.entries(cityCounts)
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count);

  // Time ago calculation helper
  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return "À l'instant";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `Il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Il y a ${hours} h`;
    const days = Math.floor(hours / 24);
    if (days === 1) return "Il y a 1 jour";
    return `Il y a ${days} jours`;
  };

  // Create Candidate Post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim()) return;

    setUploadingPost(true);
    const token = localStorage.getItem("token");

    try {
      const formData = new FormData();
      formData.append("content", postText);
      if (postImageFile) {
        formData.append("image", postImageFile);
      }

      await api.post("/posts", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setPostText("");
      setPostImageFile(null);
      await Promise.all([fetchPosts(), fetchUserStats()]);
    } catch (error: any) {
      alert(error.response?.data?.message || "Erreur lors de la publication");
    } finally {
      setUploadingPost(false);
    }
  };

  // Delete Own Post
  const handleCancelPost = async (postId: string) => {
    const confirmed = window.confirm("Voulez-vous vraiment supprimer cette publication ?");
    if (!confirmed) return;

    const token = localStorage.getItem("token");
    try {
      await api.delete(`/posts/${postId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      alert("Publication supprimée avec succès !");
      await Promise.all([fetchPosts(), fetchUserStats()]);
    } catch (error: any) {
      alert(error.response?.data?.message || "Erreur de suppression");
    }
  };

  // React/Like Post
  const handleReactToPost = async (postId: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Vous devez vous connecter pour réagir");
      return;
    }

    try {
      const res = await api.post(`/posts/${postId}/react`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data : p)));
    } catch (error) {
      console.error("Error reacting to post:", error);
    }
  };

  // Submit Rating Feedback for Candidate
  const handleRateCandidate = async (candidateId: string, stars: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const comment = prompt("Ajouter un commentaire facultatif pour cette évaluation :");
    
    try {
      await api.post(
        `/users/candidates/${candidateId}/rate`,
        { stars, comment: comment || "" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("Candidat évalué avec succès !");
      fetchCandidates();
    } catch (error: any) {
      alert(error.response?.data?.message || "Erreur d'évaluation");
    }
  };

  // Download CV PDF by candidate ID
  const downloadCandidateCv = async (candidateId: string, candidateName: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await api.get(`/applications/cv-by-user/${candidateId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      const file = new Blob([res.data], { type: "application/pdf" });
      const fileUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = fileUrl;
      link.setAttribute("download", `cv-${candidateName.replace(/\s+/g, "-")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (error) {
      alert("Ce candidat n'a pas encore téléversé de CV.");
    }
  };

  // Helper: Average Rating calculator
  const getAverageRatingInfo = (ratings: any[]) => {
    if (!ratings || ratings.length === 0) return { avg: "0.0", count: 0, stars: "☆☆☆☆☆" };
    const sum = ratings.reduce((acc, r) => acc + r.stars, 0);
    const avg = (sum / ratings.length).toFixed(1);
    const starsNum = Math.round(Number(avg));
    const starsStr = "★".repeat(starsNum) + "☆".repeat(5 - starsNum);
    return { avg, count: ratings.length, stars: starsStr };
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar PROFILE INFO */}
      <aside className="dashboard-sidebar">
        <div className="profile-summary-card linkedin-styled-card">
          <div className="profile-cover-pattern flag-accent-border"></div>
          <div className="profile-avatar-large-circular">
            {user.name.charAt(0).toUpperCase()}
          </div>
          
          <div className="profile-summary-content" style={{ marginTop: "55px", textAlign: "center", padding: "0 16px 16px" }}>
            <h3 style={{ margin: "4px 0 2px", fontSize: "18px", fontWeight: "700", color: "var(--text)" }}>{user.name}</h3>
            
            <span className={`badge-role-pill ${isCompany ? "badge-recruteur" : "badge-candidat"}`}>
              {isCompany ? "Recruteur" : "Candidat"}
            </span>

            <p className="profile-location" style={{ fontSize: "12.5px", margin: "8px 0 12px" }}>
              📍 {currentUserProfile?.city || user.city || "Nouakchott, Mauritanie"}
            </p>

            <hr className="divider-soft" style={{ margin: "12px 0" }} />

            {/* Realtime Stats block */}
            <div className="profile-sidebar-stats" style={{ display: "flex", flexDirection: "column", gap: "8px", textAlign: "left", fontSize: "13px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted">Publications</span>
                <strong style={{ color: "var(--primary)" }}>{userStats.postsCount}</strong>
              </div>
              
              {isCompany ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span className="muted">Candidatures reçues</span>
                    <strong style={{ color: "var(--primary)" }}>{userStats.applicationsCount}</strong>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span className="muted">Candidatures</span>
                    <strong style={{ color: "var(--primary)" }}>{userStats.applicationsCount}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="muted">Note moyenne</span>
                    <strong style={{ color: "var(--secondary)", display: "flex", alignItems: "center", gap: "2px" }}>
                      ★ {userStats.averageRating > 0 ? `${userStats.averageRating}/5` : "Aucune"}
                    </strong>
                  </div>
                </>
              )}
            </div>

            <hr className="divider-soft" style={{ margin: "12px 0" }} />

            <div className="sidebar-links" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <Link to={isCompany ? "/company-profile" : "/profile"} className="sidebar-link-item btn btn-secondary-mj btn-sm" style={{ width: "100%", minHeight: "32px", fontSize: "12px" }}>
                Gérer mon profil
              </Link>
              {!isCompany && (
                <Link to="/my-applications" className="sidebar-link-item btn btn-secondary-mj btn-sm" style={{ width: "100%", minHeight: "32px", fontSize: "12px", background: "none", border: 0, color: "var(--primary)" }}>
                  Mes candidatures
                </Link>
              )}
            </div>
          </div>
        </div>

        {isCompany ? (
          <div className="sidebar-action-box" style={{ marginTop: "16px" }}>
            <h4>Publier un emploi</h4>
            <p className="muted text-sm">Remplissez le formulaire d'offre pour recruter des profils.</p>
            <button className="btn btn-primary-mj w-full" onClick={() => navigate("/create-job")}>
              Publier une offre
            </button>
          </div>
        ) : (
          <div className="sidebar-action-box" style={{ marginTop: "16px" }}>
            <h4>Mettre à jour mon profil</h4>
            <p className="muted text-sm">Ajoutez vos compétences et mettez à jour votre localisation.</p>
            <button className="btn btn-secondary-mj w-full" onClick={() => navigate("/profile")}>
              Modifier mon profil
            </button>
          </div>
        )}
      </aside>

      {/* Main content pane */}
      <main className="dashboard-main-content">
        <div className="dashboard-welcome-banner">
          <div>
            <h2>Bonjour, {user.name} 👋</h2>
            <p className="muted">Espace de recrutement MauriJob connecté.</p>
          </div>
          {isCompany && (
            <button className="btn btn-primary-mj" onClick={() => navigate("/create-job")}>
              + Publier un poste
            </button>
          )}
        </div>

        {/* Tab Controls for Company Dashboard */}
        {isCompany && (
          <div className="dashboard-tabs" style={{ display: "flex", gap: "16px", marginBottom: "16px", borderBottom: "1px solid var(--line-soft)", paddingBottom: "12px" }}>
            <button
              className={`btn ${activeTab === "feed" ? "btn-primary-mj" : "btn-secondary-mj"}`}
              style={{ minHeight: "36px", padding: "6px 16px", borderRadius: "var(--radius-md)" }}
              onClick={() => setActiveTab("feed")}
            >
              Fil d'actualité candidats
            </button>
            <button
              className={`btn ${activeTab === "candidates" ? "btn-primary-mj" : "btn-secondary-mj"}`}
              style={{ minHeight: "36px", padding: "6px 16px", borderRadius: "var(--radius-md)" }}
              onClick={() => setActiveTab("candidates")}
            >
              Candidats & Évaluations
            </button>
          </div>
        )}

        {/* Dynamic Display Panels */}
        {loading ? (
          <div className="dashboard-content-card" style={{ textAlign: "center" }}>
            <p className="loading-placeholder">Chargement des données en temps réel...</p>
          </div>
        ) : isCompany && activeTab === "candidates" ? (
          /* COMPANY SPACE: CANDIDATE DIRECTORY */
          <div className="dashboard-content-card">
            <div className="card-header-flex" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3>Profils des candidats disponibles</h3>
              <span className="badge-open" style={{ padding: "4px 12px", borderRadius: "10px", fontSize: "12px", fontWeight: "bold", background: "var(--primary-light)", color: "var(--primary)" }}>
                {candidates.length} Profils
              </span>
            </div>

            {candidates.length === 0 ? (
              <p className="empty-state">Aucun candidat enregistré dans la base de données.</p>
            ) : (
              <div className="candidates-directory-list" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {candidates.map((cand) => {
                  const ratingInfo = getAverageRatingInfo(cand.ratings);
                  return (
                    <div key={cand._id} className="job-card-modern" style={{ background: "var(--card)", border: "1px solid var(--line-soft)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                        <div>
                          <h4 style={{ fontSize: "17px", fontWeight: "800", color: "var(--text)", margin: "0 0 4px" }}>
                            {cand.name}
                          </h4>
                          <p className="muted text-sm" style={{ margin: "2px 0" }}>📍 Ville: {cand.city || "Non spécifiée"}</p>
                          
                          {/* Rating display */}
                          <div className="candidate-rating-display" style={{ display: "flex", alignItems: "center", gap: "8px", margin: "6px 0" }}>
                            <span style={{ color: "#d4af37", fontSize: "16px", fontWeight: "bold" }}>
                              {ratingInfo.stars}
                            </span>
                            <span style={{ fontSize: "13px", fontWeight: "700" }}>
                              {ratingInfo.avg}/5 ({ratingInfo.count} avis)
                            </span>
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <Link to={`/candidate/${cand._id}`} className="btn btn-secondary-mj btn-sm">
                            👁️ Voir Profil
                          </Link>

                          {/* CV download action */}
                          {cand.isCvAvailable ? (
                            <button
                              className="btn btn-primary-mj btn-sm"
                              onClick={() => downloadCandidateCv(cand._id, cand.name)}
                            >
                              📄 Télécharger CV
                            </button>
                          ) : (
                            <span className="muted text-xs" style={{ background: "#f1f5f9", padding: "6px 10px", borderRadius: "6px" }}>
                              CV non téléversé
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Candidate Skills */}
                      <div className="candidate-skills" style={{ margin: "10px 0 16px" }}>
                        {cand.skills && cand.skills.length > 0 ? (
                          cand.skills.map((skill) => (
                            <span key={skill} className="skill-badge" style={{ background: "#ffffff", border: "1px solid var(--line-soft)" }}>
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="muted text-xs">Aucune compétence spécifiée.</span>
                        )}
                      </div>

                      <hr className="divider-soft" style={{ margin: "12px 0" }} />

                      {/* rating action stars */}
                      <div className="candidate-rating-action" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
                        <span className="muted text-xs" style={{ fontWeight: "bold" }}>Évaluer ce collaborateur :</span>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              style={{ background: "transparent", border: 0, padding: "2px", cursor: "pointer", fontSize: "20px", color: "#d4af37" }}
                              onClick={() => handleRateCandidate(cand._id, star)}
                              title={`Évaluer ${star} étoiles`}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* PUBLICATIONS FEED & POST FORM */
          <div className="feed-pane" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            
            {/* Create Post Form (Candidates only) */}
            {!isCompany && (
              <div className="dashboard-content-card">
                <h3>Partager votre actualité</h3>
                <form onSubmit={handleCreatePost} style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "12px" }}>
                  <textarea
                    placeholder="De quoi voulez-vous parler ? Partagez vos projets, certifications, recherches d'emploi ou disponibilités..."
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    required
                    style={{ border: "1px solid var(--line)", borderRadius: "var(--radius-md)", padding: "12px", minHeight: "80px" }}
                  />
                  
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                    <div className="file-upload-styled" style={{ maxWidth: "260px" }}>
                      <label className="file-upload-label" style={{ padding: "6px 12px" }}>
                        📷 {postImageFile ? postImageFile.name : "Ajouter une photo"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              setPostImageFile(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                    </div>
                    
                    <button
                      type="submit"
                      disabled={uploadingPost || !postText.trim()}
                      className="btn btn-primary-mj btn-sm"
                    >
                      {uploadingPost ? "Publication..." : "Publier"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Posts Timeline Feed */}
            <div className="dashboard-content-card">
              <h3>Fil d'actualité de la communauté</h3>
              <p className="muted text-sm">Publications récentes de nos candidats mauritaniens.</p>

              {posts.length === 0 ? (
                <p className="empty-state" style={{ marginTop: "20px" }}>Aucune publication pour le moment. Soyez le premier à publier !</p>
              ) : (
                <div className="posts-list-timeline" style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "20px" }}>
                  {posts.map((post) => {
                    const hasReacted = post.reactions.includes(userId);
                    return (
                      <div key={post._id} className="post-item-card linkedin-styled-post" style={{ padding: "20px", border: "1px solid var(--line-soft)", borderRadius: "var(--radius-lg)", background: "var(--card)", boxShadow: "var(--shadow-sm)" }}>
                        
                        {/* Author info */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                            {/* Round avatar */}
                            <div className="post-avatar-round" style={{ width: "48px", height: "48px", borderRadius: "50%", background: "var(--primary-light)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: "800", border: "2px solid var(--primary)" }}>
                              {post.author?.name?.charAt(0).toUpperCase() || "C"}
                            </div>
                            
                            <div>
                              <strong style={{ fontSize: "15px", color: "var(--text)", display: "block" }}>{post.author?.name}</strong>
                              {post.author?.bio && (
                                <span style={{ fontSize: "12.5px", color: "var(--muted)", display: "block", fontWeight: "600", margin: "1px 0" }}>
                                  {post.author.bio}
                                </span>
                              )}
                              <span style={{ fontSize: "11.5px", color: "var(--muted)", display: "block" }}>
                                Candidat • {post.author?.city || "Mauritanie"} • {timeAgo(post.createdAt)}
                              </span>
                            </div>
                          </div>

                          {/* Delete Own Post Button */}
                          {String(post.author?._id || post.author) === String(userId) && (
                            <button
                              onClick={() => handleCancelPost(post._id)}
                              style={{ background: "transparent", color: "var(--accent)", border: 0, cursor: "pointer", fontSize: "12.5px", fontWeight: "700" }}
                            >
                              ❌ Supprimer
                            </button>
                          )}
                        </div>

                        {/* Post content */}
                        <p style={{ fontSize: "14.5px", lineHeight: "1.6", color: "var(--text)", margin: "0 0 12px", whiteSpace: "pre-wrap" }}>
                          {post.content}
                        </p>

                        {/* Optional post image */}
                        {post.image && (
                          <div className="post-media-wrapper" style={{ margin: "12px 0", borderRadius: "var(--radius-md)", overflow: "hidden", border: "1px solid var(--line-soft)" }}>
                            <img
                              src={`http://localhost:5000${post.image}`}
                              alt="Publication"
                              style={{ width: "100%", height: "auto", display: "block", maxHeight: "340px", objectFit: "contain" }}
                            />
                          </div>
                        )}

                        <hr className="divider-soft" style={{ margin: "14px 0 10px" }} />

                        {/* Post footer interactions */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span className="muted text-xs">{post.reactions.length} réactions 👍</span>
                          <div style={{ display: "flex", gap: "10px" }}>
                            {isCompany && (
                              <Link
                                to={`/candidate/${post.author?._id}`}
                                className="btn btn-secondary-mj btn-sm"
                                style={{ minHeight: "30px", padding: "4px 14px", fontSize: "12px" }}
                              >
                                Voir Profil
                              </Link>
                            )}
                            <button
                              className={`btn btn-sm ${hasReacted ? "btn-primary-mj" : "btn-secondary-mj"}`}
                              onClick={() => handleReactToPost(post._id)}
                              style={{ minHeight: "30px", padding: "4px 14px", fontSize: "12px" }}
                            >
                              {hasReacted ? "👍 J'aime" : "👍 Réagir"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Right Sidebar DYNAMIC STATS / RECRUITERS / CITIES */}
      <aside className="dashboard-aside-suggestions">
        
        {/* Dynamic Recruteurs en vedette */}
        <div className="aside-box-modern">
          <h4>Recruteurs en vedette</h4>
          <p className="muted text-xs" style={{ marginBottom: "16px" }}>Entreprises actives sur MauriJob</p>
          
          {companies.length === 0 ? (
            <p className="muted text-xs">Aucune entreprise enregistrée.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {companies.map((comp) => (
                <div key={comp._id} className="suggestion-item-modern" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <div className="suggestion-logo green-bg" style={{ fontSize: "16px", fontWeight: "bold", width: "40px", height: "40px", borderRadius: "8px", background: "var(--primary)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {comp.name.charAt(0).toUpperCase()}
                  </div>
                  
                  <div className="suggestion-details" style={{ flex: 1 }}>
                    <Link to={`/company/${comp._id}`} style={{ textDecoration: "none", color: "var(--text)" }}>
                      <strong className="featured-company-name" style={{ fontSize: "13.5px", fontWeight: "700" }}>{comp.name}</strong>
                    </Link>
                    <p className="muted text-xs" style={{ margin: "2px 0 4px" }}>📍 {comp.city || "Mauritanie"}</p>
                    <span className="badge-jobs-count" style={{ fontSize: "11px", fontWeight: "700", color: "var(--primary)", background: "var(--primary-light)", padding: "2px 6px", borderRadius: "4px" }}>
                      {comp.jobsCount || 0} {comp.jobsCount && comp.jobsCount > 1 ? "offres" : "offre"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic Recruiting Cities */}
        <div className="aside-box-modern" style={{ marginTop: "16px" }}>
          <h4>Villes qui recrutent</h4>
          <p className="muted text-xs" style={{ marginBottom: "12px" }}>Filtrer les offres par ville</p>
          
          {recruitingCities.length === 0 ? (
            <p className="muted text-xs">Aucune offre disponible.</p>
          ) : (
            <div className="location-recruitment-tags" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {recruitingCities.map(({ city, count }) => (
                <Link
                  key={city}
                  to={`/jobs?search=${encodeURIComponent(city)}`}
                  className="location-tag"
                  style={{ textDecoration: "none", display: "inline-flex", gap: "4px", background: "var(--background)", border: "1px solid var(--line)", padding: "4px 10px", borderRadius: "999px", fontSize: "12.5px" }}
                >
                  {city} <span style={{ opacity: 0.8, fontWeight: "800", color: "var(--primary)" }}>({count})</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export default Dashboard;