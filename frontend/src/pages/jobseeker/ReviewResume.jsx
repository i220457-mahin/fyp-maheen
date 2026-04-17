import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const ReviewResume = () => {
  const { resumeText, setResumeText } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      <h1>Step 2: Review Your AI-Extracted Profile</h1>
      <p style={{ marginBottom: '20px', color: '#555' }}>
        We used <b>Visual Layout OCR</b> to map your CV. Please verify your skills and projects below. 
        Add any missing keywords to help the Llama model write a better proposal.
      </p>
      <Card>
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          style={{
            width: '100%', height: '500px', padding: '20px',
            fontSize: '15px', lineHeight: '1.6', borderRadius: '8px',
            border: '1px solid #ddd', fontFamily: 'monospace', backgroundColor: '#fff'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          <Button onClick={() => navigate('/jobs')} variant="secondary">Re-upload PDF</Button>
          <Button onClick={() => navigate('/jobs/search')}>Confirm & Find Jobs</Button>
        </div>
      </Card>
    </div>
  );
};

export default ReviewResume;