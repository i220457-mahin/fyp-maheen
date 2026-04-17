import React from 'react';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { jobs } from '../../data/dummyData';
import styles from './JobSeekerDashboard.module.css';
import { FiSearch } from 'react-icons/fi';

const JobSeekerDashboard = () => {
  return (
    <div className={styles.dashboard}>
      <h1 className={styles.title}>Job Search</h1>
      <p className={styles.subtitle}>Find opportunities tailored to your profile.</p>

      <div className={styles.searchBar}>
        <FiSearch className={styles.searchIcon} />
        <Input placeholder="Search job titles, companies, or keywords..." className={styles.searchInput} />
        <Button>Search</Button>
      </div>

      <Card>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => (
                <tr key={job.id}>
                  <td className={styles.jobTitle}>{job.title}</td>
                  <td>{job.company}</td>
                  <td>{job.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default JobSeekerDashboard;