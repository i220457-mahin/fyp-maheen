// import React, { useContext } from 'react';
// import { useNavigate } from 'react-router-dom';
// import Card from '../components/common/Card';
// import Button from '../components/common/Button';
// import UserAvatar from '../assets/user-avatar.png';
// import styles from './Settings.module.css';
// import AuthContext from '../context/AuthContext'; // Import context

// const Settings = () => {
//   const navigate = useNavigate();
//   // FIX: Extract user and logout from context
//   const { user, logout } = useContext(AuthContext); 

//   const handleLogout = () => {
//     logout(); // Call the actual logout function from context
//     navigate('/logout');
//   };

//   return (
//     <div className={styles.settings}>
//       <h1 className={styles.title}>Settings</h1>
//       <Card>
//         <div className={styles.gridContainer}>
//           <div className={styles.infoSection}>
//             <h2 className={styles.sectionTitle}>Account Details</h2>
//             <div className={styles.detailGroup}>
//               <p className={styles.label}>Username</p>
//               <p className={styles.value}>{user?.name || 'Guest User'}</p>
//             </div>
//             <div className={styles.detailGroup}>
//               <p className={styles.label}>Email</p>
//               <p className={styles.value}>{user?.email || 'Not Logged In'}</p>
//             </div>
//           </div>

//           <div className={styles.avatarSection}>
//             <div className={styles.avatarContainer}>
//               {/* Use Google photo if available, otherwise default */}
//               <img src={user?.avatar_url || UserAvatar} alt="Profile" className={styles.avatar} />
//             </div>
//           </div>
//         </div>
//         <div className={styles.logoutContainer}>
//             <Button type="outline" onClick={handleLogout}>Log Out</Button>
//         </div>
//       </Card>
//     </div>
//   );
// };

// export default Settings;

import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import UserAvatar from '../assets/user-avatar.png';
import styles from './Settings.module.css';
import AuthContext from '../context/AuthContext'; // Import context

const Settings = () => {
  const navigate = useNavigate();
  
  // FIX: Destructure the user and logout functions here!
  const { user, logout } = useContext(AuthContext); 

  const handleLogout = () => {
    logout(); // Use the logout function from AuthContext
    navigate('/logout');
  };

  if (!user) return <div style={{padding: '2rem'}}>Loading profile...</div>;

  return (
    <div className={styles.settings}>
      <h1 className={styles.title}>Settings</h1>
      <Card>
        <div className={styles.gridContainer}>
          <div className={styles.infoSection}>
            <h2 className={styles.sectionTitle}>Account Details</h2>
            <div className={styles.detailGroup}>
              <p className={styles.label}>Username</p>
              {/* This is now dynamic! No more hardcoded names */}
              <p className={styles.value}>{user.name || 'User'}</p>
            </div>
            <div className={styles.detailGroup}>
              <p className={styles.label}>Email</p>
              <p className={styles.value}>{user.email || 'N/A'}</p>
            </div>
            <a href="#" className={styles.link}>Change Password?</a>
          </div>

          <div className={styles.avatarSection}>
            <div className={styles.avatarContainer}>
              {/* Shows the Google profile picture if it exists */}
              <img src={user.avatar_url || UserAvatar} alt="Profile" className={styles.avatar} />
            </div>
            <Button type="secondary">Edit Profile Picture</Button>
          </div>
        </div>
        <div className={styles.logoutContainer}>
            <Button type="outline" onClick={handleLogout}>Log Out</Button>
        </div>
      </Card>
    </div>
  );
};

export default Settings;