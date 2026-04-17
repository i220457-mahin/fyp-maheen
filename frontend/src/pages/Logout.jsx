import React from 'react';
import { Link } from 'react-router-dom';
import { FiLogOut, FiArrowLeft } from 'react-icons/fi'; // Catchy icons
import BackgroundImage from '../assets/plexus-background.jpg';
import styles from './Logout.module.css';

const Logout = () => {
  return (
    <div 
      className={styles.container}
      style={{ backgroundImage: `url(${BackgroundImage})` }}
    >
      <div className={styles.overlay}></div>
      
      <div className={styles.content}>
        <div className={styles.iconCircle}>
          <FiLogOut size={40} />
        </div>
        
        <h1 className={styles.title}>Session Ended. <br/><span>Pitch Perfected.</span></h1>
        <p className={styles.subtitle}>You have been successfully logged out. Ready to win more leads?</p>
        
        <Link to="/" className={styles.loginBtn}>
          <FiArrowLeft style={{marginRight: '10px'}} /> Log Back In
        </Link>
      </div>
    </div>
  );
};

export default Logout;