import { Link } from "react-router-dom";
import heroImage from "../assets/hero.png";

function Home() {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <header className="home-hero">
        <div className="home-hero-left">
          <div className="section-eyebrow">
            <span className="eyebrow-accent">🇲🇷</span> MauriJob
          </div>

          <h1 className="home-title">
            Trouvez l'emploi qui vous correspond en <span>Mauritanie</span>
          </h1>

          <p className="home-note">
            La passerelle directe entre les talents mauritaniens et les entreprises en pleine croissance. Publiez des offres, déposez vos CV et propulsez votre carrière.
          </p>

          <div className="home-buttons">
            <Link to="/register" className="btn btn-primary-mj">
              Créer un compte
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </Link>
            <Link to="/login" className="btn btn-secondary-mj">
              Connexion
            </Link>
          </div>

          {/* Quick Stats Grid */}
          <div className="home-stats-inline">
            <div className="stat-item">
              <span className="stat-number">150+</span>
              <span className="stat-label">Offres actives</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">80+</span>
              <span className="stat-label">Recruteurs</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">500+</span>
              <span className="stat-label">Candidats</span>
            </div>
          </div>
        </div>

        <div className="home-hero-right">
          <div className="home-illustration-wrapper">
            <div className="glowing-circle green"></div>
            <div className="glowing-circle gold"></div>
            <img
              src={heroImage}
              alt="MauriJob Recrutement et Talents"
              className="home-hero-image"
            />
          </div>
        </div>
      </header>

      {/* "Comment ça marche ?" Section */}
      <section className="home-how-section">
        <div className="section-header">
          <span className="section-eyebrow-center">Processus</span>
          <h2 className="section-title-center">Comment ça marche ?</h2>
          <p className="section-desc-center">
            Suivez ces 4 étapes simples pour décrocher votre prochain emploi ou recruter vos futurs collaborateurs.
          </p>
        </div>

        <div className="how-steps-grid">
          {/* Step 1 */}
          <div className="step-card">
            <div className="step-number">01</div>
            <div className="step-icon-box card-green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
            </div>
            <h3>Créer un compte</h3>
            <p>Inscrivez-vous gratuitement en tant que candidat ou recruteur et complétez votre profil en quelques minutes.</p>
          </div>

          {/* Step 2 */}
          <div className="step-card">
            <div className="step-number">02</div>
            <div className="step-icon-box card-gold">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                <path d="M8 11h6"></path>
              </svg>
            </div>
            <h3>Rechercher une offre</h3>
            <p>Explorez les opportunités par compétences, villes ou mots-clés grâce à nos filtres de recherche avancés.</p>
          </div>

          {/* Step 3 */}
          <div className="step-card">
            <div className="step-number">03</div>
            <div className="step-icon-box card-green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="12" y1="18" x2="12" y2="12"></line>
                <polyline points="9 15 12 12 15 15"></polyline>
              </svg>
            </div>
            <h3>Envoyer son CV</h3>
            <p>Postulez instantanément en téléversant votre CV au format PDF de manière simple, sécurisée et rapide.</p>
          </div>

          {/* Step 4 */}
          <div className="step-card">
            <div className="step-number">04</div>
            <div className="step-icon-box card-red">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                <polyline points="9 11 12 14 22 4"></polyline>
              </svg>
            </div>
            <h3>Recevoir une réponse</h3>
            <p>Suivez l'état de votre candidature en temps réel et recevez des notifications directes des employeurs intéressés.</p>
          </div>
        </div>
      </section>

      {/* Target Audiences / Features */}
      <section className="home-audiences-section">
        <div className="audience-card card-green-gradient">
          <div className="audience-badge">Candidats</div>
          <h2>Trouvez votre job idéal</h2>
          <p>MauriJob rassemble les offres des meilleures entreprises locales et internationales implantées en Mauritanie.</p>
          <ul className="audience-features">
            <li><span>✓</span> Alertes d'emploi personnalisées</li>
            <li><span>✓</span> Candidature en un clic avec CV PDF</li>
            <li><span>✓</span> Tableau de bord de suivi en temps réel</li>
          </ul>
          <Link to="/register" className="audience-btn btn-white">
            Commencer ma recherche
          </Link>
        </div>

        <div className="audience-card card-gold-gradient">
          <div className="audience-badge badge-gold">Entreprises</div>
          <h2>Recrutez les meilleurs talents</h2>
          <p>Bénéficiez d'une visibilité maximale pour vos offres d'emploi et d'un outil simple de gestion des candidatures.</p>
          <ul className="audience-features">
            <li><span>✓</span> Publication d'offres simple et rapide</li>
            <li><span>✓</span> Filtrage intelligent des CV reçus</li>
            <li><span>✓</span> Suivi des candidats en un coup d'œil</li>
          </ul>
          <Link to="/register" className="audience-btn btn-dark">
            Publier une offre d'emploi
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;