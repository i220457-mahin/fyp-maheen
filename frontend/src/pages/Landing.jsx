import React, { useState } from 'react';
import styles from './Landing.module.css';
import Login from './Login';
import SignUp from './SignUp';
import { FiX, FiCheck, FiArrowRight } from 'react-icons/fi';

// Assets
import MainBG from '../assets/plexus-background.jpg';
import EmailSectionBG from '../assets/homepageemail.jpg';
import JobSectionBG from '../assets/homepagejob.jpg';
import EmailIllustration from '../assets/ke1.png';
import JobIllustration from '../assets/jk1.jpg';

const Landing = () => {
  const [authMode, setAuthMode] = useState(null); // 'login' or 'signup'

  return (
    <div className={styles.wrapper}>
      {/* --- HERO SECTION --- */}
      <section className={styles.hero} style={{ backgroundImage: `url(${MainBG})` }}>
        <div className={styles.overlayMain}></div>
        
        <nav className={styles.navbar}>
          <div className={styles.logo}>Pitch<span>Perfect</span></div>
          <div className={styles.navActions}>
            <button onClick={() => setAuthMode('login')} className={styles.btnGhost}>Login</button>
            <button onClick={() => setAuthMode('signup')} className={styles.btnPrimary}>Sign Up Free</button>
          </div>
        </nav>

        <div className={styles.heroContent}>
          <h1 className={styles.headline}>AI-Powered <br/><span>Precision Outreach</span></h1>
          <p className={styles.subtext}>The ultimate platform for Digital Marketers to close leads and Job Seekers to land dream roles through hyper-personalization.</p>
          <button onClick={() => setAuthMode('signup')} className={styles.btnCTA}>Start Your Journey <FiArrowRight /></button>
        </div>
      </section>

      {/* --- EMAIL MARKETING SECTION --- */}
      <section className={styles.featureSection} style={{ backgroundImage: `url(${EmailSectionBG})` }}>
        <div className={styles.overlaySection}></div>
        <div className={styles.container}>
          <div className={styles.contentBox}>
            <div className={styles.badge}>For Marketers</div>
            <h2>Automate Your Outreach</h2>
            <p>Stop wasting hours on manual research. Pitch Perfect does the heavy lifting for you.</p>
            
            <div className={styles.kpiGrid}>
              <div className={styles.glassCard}>
                <FiCheck className={styles.cardIcon}/>
                <h4>90% Time Saved</h4>
                <p>Automated lead analysis and need detection in seconds.</p>
              </div>
              <div className={styles.glassCard}>
                <FiCheck className={styles.cardIcon}/>
                <h4>Hyper-Personalized</h4>
                <p>Emails written specifically for each client's unique problems.</p>
              </div>
            </div>
          </div>
          <div className={styles.imageBox}>
            <img src={EmailIllustration} alt="Marketing" className={styles.mainImg} />
          </div>
        </div>
      </section>

      {/* --- JOB SEEKER SECTION --- */}
      <section className={styles.featureSection} style={{ backgroundImage: `url(${JobSectionBG})` }}>
        <div className={styles.overlaySection}></div>
        <div className={styles.container + " " + styles.reverse}>
          <div className={styles.contentBox}>
            <div className={styles.badge}>For Job Seekers</div>
            <h2>Land Jobs with Ease</h2>
            <p>Don't just apply. Apply where you have the highest mathematical chance of success.</p>
            
            <div className={styles.kpiGrid}>
              <div className={styles.glassCard}>
                <FiCheck className={styles.cardIcon}/>
                <h4>Relevant Search</h4>
                <p>Only see projects that perfectly match your tech stack.</p>
              </div>
              <div className={styles.glassCard}>
                <FiCheck className={styles.cardIcon}/>
                <h4>Proposals That Win</h4>
                <p>Llama 3.1 drafts persuasive proposals based on your unique skills.</p>
              </div>
            </div>
          </div>
          <div className={styles.imageBox}>
            <img src={JobIllustration} alt="Job Seek" className={styles.mainImg} />
          </div>
        </div>
      </section>

      {/* --- SIDE AUTH DRAWER --- */}
      <div className={`${styles.drawer} ${authMode ? styles.drawerOpen : ''}`}>
        <button className={styles.closeBtn} onClick={() => setAuthMode(null)}><FiX /></button>
        <div className={styles.authContainer}>
          {authMode === 'login' ? (
            <Login switchMode={() => setAuthMode('signup')} />
          ) : (
            <SignUp switchMode={() => setAuthMode('login')} />
          )}
        </div>
      </div>

      {authMode && <div className={styles.backdrop} onClick={() => setAuthMode(null)}></div>}
    </div>
  );
};

export default Landing;