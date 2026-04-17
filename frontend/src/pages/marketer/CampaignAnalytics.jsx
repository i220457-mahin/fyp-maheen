import React from 'react';
import Card from '../../components/common/Card';
import styles from './CampaignAnalytics.module.css';
import { FaEnvelopeOpenText, FaReply, FaChartPie } from 'react-icons/fa';

const CampaignAnalytics = () => {
  return (
    <div className={styles.analytics}>
      <h1 className={styles.title}>Analytics for "Q4 ABC Company Campaign"</h1>

      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <FaEnvelopeOpenText className={styles.icon} />
          <div>
            <p className={styles.statLabel}>Opened Rate</p>
            <p className={styles.statValue}>68%</p>
          </div>
        </Card>
        <Card className={styles.statCard}>
          <FaReply className={styles.icon} />
          <div>
            <p className={styles.statLabel}>Reply Rate</p>
            <p className={styles.statValue}>12%</p>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className={styles.chartTitle}>Lead Conversion</h2>
        <div className={styles.chartPlaceholder}>
          <FaChartPie className={styles.chartIcon} />
          <p>Pie chart data would be displayed here.</p>
        </div>
      </Card>
    </div>
  );
};

export default CampaignAnalytics;