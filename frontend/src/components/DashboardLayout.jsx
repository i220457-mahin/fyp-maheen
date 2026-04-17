import React from 'react';
import { Outlet } from 'react-router-dom'; // <--- 1. IMPORT Outlet
import Header from './Header';
import styles from './DashboardLayout.module.css';

const DashboardLayout = () => { // <--- 2. We don't need to pass `children` as a prop anymore
  return (
    <div className={styles.layout}>
      <Header />
      <main>
        <div className={styles.container}>
          <Outlet /> {/* <--- 3. RENDER the Outlet component here */}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;