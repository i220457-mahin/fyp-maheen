import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from './CampaignProcessing.module.css';

const CampaignProcessing = () => {
  const navigate = useNavigate();
  const location = useLocation(); // <-- 1. Get location to access state

  // 2. Check if we're in the job seeker flow or marketer flow
  const isJobSeekerFlow = location.pathname.includes('proposal');
  const message = location.state?.message || 'Researching websites and generating personalized emails.';
  
  useEffect(() => {
    // Simulate a 3-second processing time
    const timer = setTimeout(() => {
      // 3. Navigate to the correct destination
      if (isJobSeekerFlow) {
        navigate('/jobs/1/proposal'); // Static for now, would be dynamic in a real app
      } else {
        navigate('/campaign-review');
      }
    }, 3000);

    return () => clearTimeout(timer); // Cleanup timer on unmount
  }, [navigate, isJobSeekerFlow]);

  return (
    <div className={styles.container}>
      <div className={styles.spinner}></div>
      <h2 className={styles.heading}>Generating...</h2>
      <p className={styles.subheading}>{message}</p>
    </div>
  );
};

export default CampaignProcessing;