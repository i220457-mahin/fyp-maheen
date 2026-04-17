import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import styles from './RoleSelection.module.css';
import { FiMail, FiSearch, FiArrowRight } from 'react-icons/fi';

// Asset
import PageBG from '../assets/rbg.jpg'; 

const RoleSelection = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  return (
    <div className={styles.container} style={{ backgroundImage: `url(${PageBG})` }}>
      <div className={styles.overlay}></div>
      
      <div className={styles.content}>
        <h1 className={styles.heading}>
          Welcome, <span>{user?.name || 'User'}</span>! <br/> Choose your focus today.
        </h1>

        <div className={styles.cardGrid}>
          {/* MARKETER CARD */}
          <div className={styles.roleCard} onClick={() => navigate('/dashboard')}>
            <div className={styles.iconCircle}>
              <FiMail size={32} />
            </div>
            <h2 className={styles.cardTitle}>Digital Marketer</h2>
            <p className={styles.cardSubtitle}>
              Automate lead research, analyze company requirements, and generate high-conversion outreach campaigns.
            </p>
            <div className={styles.cardFooter}>
              Open Dashboard <FiArrowRight />
            </div>
          </div>

          {/* JOB SEEKER CARD */}
          <div className={styles.roleCard} onClick={() => navigate('/jobs')}>
            <div className={styles.iconCircle}>
              <FiSearch size={32} />
            </div>
            <h2 className={styles.cardTitle}>Job Seeker</h2>
            <p className={styles.cardSubtitle}>
              Match your unique skills with relevant projects and write hyper-personalized winning proposals.
            </p>
            <div className={styles.cardFooter}>
              Start Search <FiArrowRight />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;