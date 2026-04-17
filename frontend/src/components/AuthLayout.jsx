// import React from 'react';
// import BackgroundImage from '../assets/plexus-background.jpg'; // Verify this filename matches your asset
// import styles from './AuthLayout.module.css';
// import Card from './common/Card';

// const AuthLayout = ({ children }) => {
//   return (
//     <div 
//       className={styles.container}
//       style={{ backgroundImage: `url(${BackgroundImage})` }}
//     >
//       <div className={styles.overlay}></div>
//       <div className={styles.content}>
//         <h1 className={styles.title}>
//           Pitch Perfect
//         </h1>
//         <p className={styles.subtitle}>
//           Personalized Outreach & Job Matching Platform
//         </p>
//         <Card className={styles.authCard}>
//           {children}
//         </Card>
//       </div>
//     </div>
//   );
// };

// export default AuthLayout;

import React from 'react';
import styles from './AuthLayout.module.css';

const AuthLayout = ({ children }) => {
  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;