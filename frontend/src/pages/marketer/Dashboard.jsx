import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { FaPercent, FaHistory, FaHourglassHalf } from 'react-icons/fa';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import AuthContext from '../../context/AuthContext';
import styles from './Dashboard.module.css';
import AnalyticsIllustration from '../../assets/analytics-illustration.png';

// StatCard component (Keep as is)
const StatCard = ({ icon, label, value }) => (
  <Card className={styles.statCard}>
    <div className={styles.statIconWrapper}>{icon}</div>
    <div>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value}</p>
    </div>
  </Card>
);

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH REAL DATA ON LOAD
  useEffect(() => {
    const fetchCampaigns = async () => {
      if (user) {
        try {
          const res = await axios.get(`http://localhost:5000/api/campaigns/user/${user.id}`);
          setCampaigns(res.data);
        } catch (error) {
          console.error("Error fetching campaigns", error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchCampaigns();
  }, [user]);

  return (
    <div className={styles.dashboard}>
      {/* WELCOME BANNER */}
      <div className={styles.welcomeBanner}>
        <div>
          <h2 className={styles.bannerTitle}>Welcome back, {user ? user.name : 'Marketer'}!</h2>
          <p className={styles.bannerText}>Ready to launch your next winning campaign?</p>
        </div>
        <img src={AnalyticsIllustration} alt="Analytics Illustration" className={styles.bannerImage} />
      </div>

      {/* HEADER */}
      <div className={styles.header}>
        <h1 className={styles.title}>Campaigns</h1>
        <Button to="/new-campaign">+ New Campaign</Button>
      </div>

      {/* STATS GRID (Calculated from Real Data) */}
      <div className={styles.statsGrid}>
        <StatCard icon={<FaPercent className={styles.icon} />} label="Total Campaigns" value={campaigns.length} />
        <StatCard icon={<FaHistory className={styles.icon} />} label="Active" value={campaigns.filter(c => c.status === 'Active').length} />
        <StatCard icon={<FaHourglassHalf className={styles.icon} />} label="Completed" value={campaigns.filter(c => c.status === 'Completed').length} />
      </div>

      {/* RECENT CAMPAIGNS TABLE */}
      <Card>
        <h2 className={styles.tableTitle}>Recent Campaigns</h2>
        {loading ? <p>Loading data...</p> : (
            <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                <tr>
                    <th>Campaign Name</th>
                    <th>Status</th>
                    <th>Leads Generated</th>
                    <th>Date</th>
                </tr>
                </thead>
                <tbody>
                {campaigns.length === 0 ? (
                    <tr><td colSpan="4">No campaigns yet. Create one!</td></tr>
                ) : (
                    campaigns.map((campaign) => (
                        <tr key={campaign.id}>
                        <td className={styles.campaignName}>{campaign.name}</td>
                        <td>
                            <span className={`${styles.statusBadge} ${styles.active}`}>
                            {campaign.status}
                            </span>
                        </td>
                        <td>{campaign.lead_count}</td>
                        <td>{new Date(campaign.created_at).toLocaleDateString()}</td>
                        </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;