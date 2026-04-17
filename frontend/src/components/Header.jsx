import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import styles from './Header.module.css';
import UserAvatar from '../assets/user-avatar.png';
import AuthContext from '../context/AuthContext'; // Import Context

const Header = () => {
  const { user } = useContext(AuthContext); // Get user from state

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.left}>
          <Link to="/dashboard" className={styles.logo}>
            Pitch Perfect
          </Link>
          <span className={styles.dashboardTitle}>Dashboard</span>
        </div>
        <div className={styles.right}>
          {/* Display Dynamic User Name */}
          <Link to="/history" className={styles.historyLink}>History</Link>
          <span className={styles.userName}>{user ? user.name : 'Guest'}</span>
          <Link to="/settings">
            <img src={user?.avatar_url || UserAvatar} alt="User Avatar" className={styles.avatar} />
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;