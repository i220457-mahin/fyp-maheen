import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import styles from './History.module.css';

const History = () => {
  const { campaigns, proposals, profileLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('proposals');

  if (profileLoading) return <div className={styles.loading}>Loading history...</div>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>History</h1>

      {/* TABS */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'proposals' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('proposals')}
        >
          Proposals ({proposals.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'campaigns' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('campaigns')}
        >
          Campaigns ({campaigns.length})
        </button>
      </div>

      {/* PROPOSALS TAB */}
      {activeTab === 'proposals' && (
        <Card>
          {proposals.length === 0 ? (
            <div className={styles.empty}>
              <p>No proposals saved yet.</p>
              <Button onClick={() => navigate('/jobs')}>Generate a Proposal</Button>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Date</th>
                  <th>Preview</th>
                </tr>
              </thead>
              <tbody>
                {proposals.map(p => (
                  <tr key={p.id}>
                    <td className={styles.bold}>{p.job_title || 'Untitled'}</td>
                    <td>{new Date(p.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className={styles.viewBtn}
                        onClick={() => navigate(`/history/proposal/${p.id}`, { state: { proposal: p } })}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}

      {/* CAMPAIGNS TAB */}
      {activeTab === 'campaigns' && (
        <Card>
          {campaigns.length === 0 ? (
            <div className={styles.empty}>
              <p>No campaigns yet.</p>
              <Button onClick={() => navigate('/new-campaign')}>Create a Campaign</Button>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Campaign Name</th>
                  <th>Status</th>
                  <th>Leads</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id}>
                    <td className={styles.bold}>{c.name}</td>
                    <td>
                      <span className={`${styles.badge} ${c.status === 'Active' ? styles.active : styles.done}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>{c.lead_count}</td>
                    <td>{new Date(c.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className={styles.viewBtn}
                        onClick={() => navigate(`/campaigns/${c.id}`)}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}
    </div>
  );
};

export default History;
