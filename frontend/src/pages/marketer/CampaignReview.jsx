import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import styles from './CampaignReview.module.css';

const CampaignReview = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const leadData = location.state?.leadData;

  // State for individual parts
  const [subject, setSubject] = useState('');
  const [intro, setIntro] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [proof, setProof] = useState('');
  const [cta, setCta] = useState('');
  
  // State for the Full Email Body
  const [fullBody, setFullBody] = useState('');
  const [sending, setSending] = useState(false);

  // 1. LOAD DATA (Parse the JSON from Python)
  useEffect(() => {
    if (leadData && leadData.generated_email) {
      const email = leadData.generated_email;
      
      setSubject(email.subject || "Strategic Partnership");
      setIntro(email.intro || "");
      setProblem(email.problem || "");
      setSolution(email.solution || "");
      setProof(email.proof || "");
      setCta(email.cta || "");
    }
  }, [leadData]);

  // 2. CONSTRUCT THE READABLE EMAIL (The Logic You Asked For)
  useEffect(() => {
    // This logic ensures proper spacing between paragraphs
    const combined = `
Hi [Name],

${intro}

${problem}

${solution}

${proof}

${cta}

Best regards,
[Your Name]
    `.trim();
    
    setFullBody(combined);
  }, [intro, problem, solution, proof, cta]);

  const handleUpdate = async (status) => {
    setSending(true);
    try {
        await axios.post('http://localhost:5000/api/email/update', {
            leadId: leadData.id,
            finalSubject: subject,
            finalBody: fullBody,
            status: status 
        });
        if (status === 'Sent') alert("Email Sent Successfully!");
        else alert("Draft Saved!");
        navigate('/dashboard'); 
    } catch (error) {
        alert("Action failed.");
    } finally {
        setSending(false);
    }
  };

  if (!leadData) return <div style={{padding: '2rem'}}>No data found.</div>;

  return (
    <div>
      <h1 className={styles.title}>Campaign Review</h1>
      <div className={styles.layout}>
        
        {/* Left Side: Lead Details */}
        <div className={styles.sidebar}>
          <Card>
            <h2 className={styles.sidebarTitle}>Lead Details</h2>
            <p><strong>Company:</strong> {leadData.company_name}</p>
            <p><strong>Strategy:</strong> {leadData.pitch_category}</p>
            <p style={{fontSize:'0.9rem', color:'#666', marginTop:'10px'}}>
                <strong>Context:</strong> {leadData.pain_points}
            </p>
          </Card>
        </div>

        {/* Right Side: The Editor */}
        <div className={styles.mainContent}>
          
          {/* Step 1: Edit Specific Parts (AI Output) */}
          <Card>
             <h3 style={{marginBottom:'15px'}}>1. AI Generated Components</h3>
             
             <div style={{display:'flex', flexDirection:'column', gap:'15px'}}>
                <div>
                    <label className={styles.fieldLabel}>Subject Line</label>
                    <input className={styles.inputField} value={subject} onChange={e=>setSubject(e.target.value)} />
                </div>
                <div>
                    <label className={styles.fieldLabel}>The Hook</label>
                    <textarea className={styles.textAreaField} rows="2" value={intro} onChange={e=>setIntro(e.target.value)} />
                </div>
                <div>
                    <label className={styles.fieldLabel}>The Problem</label>
                    <textarea className={styles.textAreaField} rows="2" value={problem} onChange={e=>setProblem(e.target.value)} />
                </div>
                <div>
                    <label className={styles.fieldLabel}>The Solution</label>
                    <textarea className={styles.textAreaField} rows="3" value={solution} onChange={e=>setSolution(e.target.value)} />
                </div>
                <div>
                    <label className={styles.fieldLabel}>Social Proof</label>
                    <textarea className={styles.textAreaField} rows="2" value={proof} onChange={e=>setProof(e.target.value)} />
                </div>
                <div>
                    <label className={styles.fieldLabel}>Call To Action</label>
                    <input className={styles.inputField} value={cta} onChange={e=>setCta(e.target.value)} />
                </div>
             </div>
          </Card>

          {/* Step 2: Final Review (The Readable Email) */}
          <div style={{marginTop: '30px'}}>
              <h3 style={{marginBottom:'15px'}}>2. Final Email Preview</h3>
              <Card>
                <div style={{background: 'white', padding: '20px', border: '1px solid #e5e7eb', borderRadius: '8px'}}>
                    <div style={{borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '15px'}}>
                        <strong>To:</strong> contact@{leadData.company_name.toLowerCase().replace(/ /g,'')}.com<br/>
                        <strong>Subject:</strong> {subject}
                    </div>
                    
                    {/* The Full Body Editor */}
                    <textarea 
                        value={fullBody}
                        onChange={(e) => setFullBody(e.target.value)}
                        style={{
                            width: '100%',
                            height: '350px',
                            border: 'none',
                            outline: 'none',
                            fontSize: '15px',
                            lineHeight: '1.6',
                            color: '#334155',
                            resize: 'vertical',
                            fontFamily: 'Arial, sans-serif'
                        }}
                    />
                </div>
                
                <div className={styles.actionButtons} style={{marginTop: '20px', display:'flex', justifyContent:'flex-end', gap:'10px'}}>
                    <Button type="secondary" onClick={() => handleUpdate('Draft')}>Save Draft</Button>
                    <Button onClick={() => handleUpdate('Sent')}>Approve & Send</Button>
                </div>
              </Card>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CampaignReview;