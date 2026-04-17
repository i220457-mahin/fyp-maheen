import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import AuthContext from '../../context/AuthContext';
import { jsPDF } from "jspdf";
import { FiCopy, FiDownload, FiSave, FiTrash2 } from 'react-icons/fi';

const ProposalViewer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, fetchProfile, getAuthHeaders } = useContext(AuthContext);
  const { proposalData, jobInfo } = location.state || {};
  
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  

  useEffect(() => {
    if (proposalData && user) {
      // 1. Determine data shape (Handle nesting or flat objects)
      const d = proposalData.data || proposalData;

      // 2. Extract sections
      const intro    = d.intro    || d.opening   || '';
      const problem  = d.problem  || d.challenge || '';
      const solution = d.solution || d.approach  || '';
      const proof    = d.proof    || d.experience|| '';
      const cta      = d.cta      || d.closing   || 'I look forward to hearing from you.';

      // 3. Proper Upwork Formatting Logic
      // We join sections with double newlines but remove the robotic headers
      const sections = [intro, problem, solution, proof].filter(s => s.trim().length > 10);
      
      const formatted = `
Hi there!

${sections.join('\n\n')}

${cta}

Best regards,
${user.name || '[Your Name]'}
`.trim();

      setBody(formatted);
    }
  }, [proposalData, jobInfo, user]);

  const handleSave = async () => {
    if (!user?.id) return alert("Session expired. Please login again.");
    setSaving(true);
    try {
      await axios.post('http://localhost:5000/api/proposals/save', {
        jobTitle: jobInfo?.title || 'Job Proposal',
        jobDescription: jobInfo?.description || '',
        generatedProposal: proposalData
      }, getAuthHeaders());
      
      setSaved(true);
      fetchProfile(); // Refresh history
    } catch (err) {
      alert("Failed to save to history.");
    } finally {
      setSaving(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(16);
    doc.text(`Proposal: ${jobInfo?.title || 'Job'}`, 20, 20);
    doc.setFontSize(11);
    const splitText = doc.splitTextToSize(body, 170);
    doc.text(splitText, 20, 40);
    doc.save(`${jobInfo?.title?.replace(/\s+/g, '_')}_Proposal.pdf`);
  };

  if (!proposalData) return <div style={{color:'white', padding:'2rem'}}>No proposal found.</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', color: 'white' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>Review AI Proposal</h1>
      
      <Card>
        <div style={{ marginBottom: '10px', fontSize: '0.9rem', color: '#888' }}>
            Targeting: <strong>{jobInfo?.title}</strong>
        </div>
        
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          style={{
            width: '100%', height: '550px', padding: '2rem',
            lineHeight: '1.7', fontSize: '1.05rem',
            background: '#0f0f0f', color: '#e2e8f0',
            border: '1px solid #333', borderRadius: '12px',
            fontFamily: 'Inter, sans-serif', resize: 'vertical',
            outline: 'none'
          }}
        />

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Button type="secondary" onClick={() => navigate('/jobs/search')}>
               <FiTrash2 style={{marginRight: '8px'}}/> Discard
            </Button>
            <Button type="secondary" onClick={handleSave} disabled={saving || saved}>
               <FiSave style={{marginRight: '8px'}}/> {saved ? 'Saved' : 'Save History'}
            </Button>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <Button type="secondary" onClick={downloadPDF}>
               <FiDownload style={{marginRight: '8px'}}/> PDF
            </Button>
            <Button onClick={() => {
                const rawUrl = jobInfo?.link || 'https://www.upwork.com/';
                
                // SKIPPING UPWORK'S "APPLY NOW" CLICK BLOCKER:
                // We extract the unique job ID from the URL (always starts with ~)
                // and construct the direct Application URL!
                let mappedUrl = rawUrl;
                const upworkIdMatch = rawUrl.match(/(~[0-9a-zA-Z]+)/);
                if (upworkIdMatch && upworkIdMatch[0]) {
                    mappedUrl = `https://www.upwork.com/ab/proposals/job/${upworkIdMatch[0]}/apply/`;
                }

                // Dispatch hidden payload to Pitch Perfect Chrome Extension
                window.postMessage({
                    type: 'AUTO_SUBMIT_UPWORK',
                    payload: {
                        jobUrl: mappedUrl, // Now directly routes to the submit page!
                        proposalText: body
                    }
                }, '*');

                // Fallback to clipboard just in case
                navigator.clipboard.writeText(body);
                alert("Proposal copied to clipboard! If you installed the Pitch Perfect Chrome Extension, the Upwork Application tab will open automatically. Otherwise, you can manually go to Upwork and paste it!");
            }}>
               <FiCopy style={{marginRight: '8px'}}/> Copy & Submit
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProposalViewer;