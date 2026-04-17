import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom'; // Added
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import Card from '../../components/common/Card';
import { FiTarget, FiZap, FiSearch, FiLoader } from 'react-icons/fi';
import styles from './JobSearch.module.css';
import { jobs as dummyJobs } from '../../data/dummyData';
const JobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getAuthHeaders } = useContext(AuthContext);
  const navigate = useNavigate();


  useEffect(() => {
    const fetchMatchedJobs = async () => {
      setLoading(true);
      try {
        const res = await axios.get('http://localhost:5000/api/jobs/matched', getAuthHeaders());
        // STICK TO THE DATA FROM CSV
        setJobs(res.data);
      } catch (err) {
        console.error("Fetch error:", err);
        alert("Could not load jobs from CSV. Ensure backend is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchMatchedJobs();
  }, []);


  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; // Green (High Probability)
    if (score >= 50) return '#F9D423'; // Yellow (Mid Probability)
    return '#ef4444'; // Red (Low Probability)
  };

  return (
    <div className={styles.searchPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>Intelligent Matcher <span>Agent</span></h1>
        <p className={styles.subtitle}>
          Proving relevance using <b>Semantic Embeddings</b>. We sort projects so you apply where your skills win.
        </p>
      </div>

      {loading ? (
        <div className={styles.loaderBox}>
          <FiLoader className={styles.spinner} />
          <p>Analyzing job market against your profile...</p>
        </div>
      ) : (
        <Card className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Relevance Score</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className={styles.row}>
                    <td className={styles.jobTitleCell}>
                      <FiTarget className={styles.rowIcon} /> {job.title}
                    </td>
                    <td className={styles.scoreCell}>
                      <div className={styles.scorePill} style={{ border: `1px solid ${getScoreColor(job.matchScore)}` }}>
                        <FiZap color={getScoreColor(job.matchScore)} />
                        <span style={{ color: getScoreColor(job.matchScore) }}>{job.matchScore}% Match</span>
                      </div>
                    </td>
                    <td>{job.company}</td>
                    <td>{job.location}</td>
                    <td>

                      <button
                        className={styles.viewBtn}
                        onClick={() => navigate(`/jobs/${job.id}`, { state: { job } })}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default JobSearch;