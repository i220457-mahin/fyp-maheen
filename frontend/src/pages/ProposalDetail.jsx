import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const ProposalDetail = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const proposal = state?.proposal;
  const [body, setBody] = useState('');

  useEffect(() => {
    if (!proposal) return;
    const data = proposal.generated_proposal;
    const formatted = `Subject: Proposal for ${proposal.job_title || 'Role'}

Dear Hiring Manager,

${data?.intro || ''}

${data?.problem || ''}

${data?.solution || ''}

${data?.proof || ''}

${data?.cta || 'I look forward to discussing this further.'}

Best regards,
[Your Name]`.trim();
    setBody(formatted);
  }, [proposal]);

  if (!proposal) return (
    <div style={{ padding: '2rem' }}>
      Proposal not found. <button onClick={() => navigate('/history')}>Go back</button>
    </div>
  );

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '8px' }}>{proposal.job_title || 'Proposal'}</h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Saved on {new Date(proposal.created_at).toLocaleDateString()}
      </p>
      <Card>
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          style={{
            width: '100%', height: '500px', padding: '1.5rem',
            lineHeight: '1.6', fontSize: '1rem',
            border: '1px solid #e2e8f0', borderRadius: '8px',
            fontFamily: 'sans-serif', resize: 'vertical'
          }}
        />
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Button type="secondary" onClick={() => navigate('/history')}>Back to History</Button>
          <Button onClick={() => navigator.clipboard.writeText(body).then(() => alert("Copied!"))}>
            Copy Text
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ProposalDetail;
