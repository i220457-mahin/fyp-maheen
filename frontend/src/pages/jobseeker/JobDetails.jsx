import React, { useState, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom'; // ADD: useLocation
import axios from 'axios';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import AuthContext from '../../context/AuthContext';
import { FiExternalLink, FiZap, FiTag } from 'react-icons/fi'; // Icons for better UI
import styles from './JobDetails.module.css';

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation(); // Initialize useLocation
  const { resumeText, getAuthHeaders } = useContext(AuthContext); 
  const [generating, setGenerating] = useState(false);

  // FIX: Get the job object from the router state
  const job = location.state?.job;

  const handleGenerateProposal = async () => 
    {
      if (!resumeText) {
          alert("Please upload your resume first!");
          navigate('/jobs');
          return;
      }

      setGenerating(true);
      try {
          // FIX: Merge getAuthHeaders() into the Axios config AND set a client-side timeout
          const response = await axios.post('http://localhost:5000/api/proposals/generate', 
              {
                  jobTitle: job.title,
                  jobDescription: job.description,
                  userResumeText: resumeText
              }, 
              { 
                  ...getAuthHeaders(), // Pulls in { headers: { Authorization: ... } }
                  timeout: 300000      // 5 Minute timeout for the browser
              }
          );

          // response.data is now the clean proposal object from our corrected backend
          navigate(`/jobs/${jobId}/proposal`, { 
              state: { proposalData: response.data, jobInfo: job } 
          });

      } catch (error) {
          console.error("Generation Error:", error);
          if (error.code === 'ECONNABORTED') {
              alert("The AI is taking a long time. Please check your terminal/Colab.");
          } else {
              alert("Generation failed. Check if the server is running.");
          }
      } finally {
          setGenerating(false);
      }
    };
  // If the user refreshed the page and state is lost, handle it
  if (!job) return (
    <div style={{padding:'2rem', textAlign:'center', color:'white'}}>
        <h2>Job details lost.</h2>
        <Button onClick={() => navigate('/jobs/search')}>Go Back to Search</Button>
    </div>
  );

  return (
    <div className={styles.container}>
      <Card>
        {/* Match Score Badge */}
        <div style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'1rem'}}>
            <div style={{
                background: 'rgba(255, 215, 0, 0.1)', border: '1px solid gold', 
                padding: '5px 15px', borderRadius: '20px', color: 'gold', fontWeight:'bold'
            }}>
                <FiZap style={{marginRight: '5px'}}/> {job.matchScore}% Relevance
            </div>
        </div>

        <h1 className={styles.title}>{job.title}</h1>
        <h3 className={styles.company}>{job.company}</h3>

        {/* Tags Section */}
        <div style={{display:'flex', flexWrap:'wrap', gap:'8px', margin: '1rem 0'}}>
            {job.tags && job.tags.split(',').map((tag, i) => (
                <span key={i} style={{
                    background: '#1a1a1a', padding: '4px 12px', 
                    borderRadius: '4px', fontSize: '0.8rem', border: '1px solid #333'
                }}>
                   <FiTag size={12} style={{marginRight:'5px'}}/> {tag.trim()}
                </span>
            ))}
        </div>

        <h4 className={styles.sectionTitle}>Description</h4>
        <p className={styles.description}>{job.description}</p>

        <div style={{marginTop: '2rem', display:'flex', gap: '1rem'}}>
            <Button onClick={handleGenerateProposal} disabled={generating}>
                {generating ? "AI Thinking..." : "Generate AI Proposal"}
            </Button>
            
            {/* Clickable Job Link */}
            <a href={job.link} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
                <Button type="secondary">
                    View on Upwork <FiExternalLink style={{marginLeft:'8px'}}/>
                </Button>
            </a>
        </div>
      </Card>
    </div>
  );
};

export default JobDetails;