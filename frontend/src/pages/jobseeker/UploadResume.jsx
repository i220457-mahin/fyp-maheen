import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { FiUpload, FiFileText, FiLoader, FiCheckCircle, FiEye, FiRefreshCw } from 'react-icons/fi';
import styles from './UploadResume.module.css';

const UploadResume = () => {
  const navigate = useNavigate();
  const { user, resumeText, setResumeText } = useContext(AuthContext);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showReplace, setShowReplace] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'application/pdf') {
      setFile(selected);
    } else {
      alert('Please upload a valid PDF file.');
    }
  };

  const handleUpload = async () => {
    if (!file) return alert('Please select a file first.');
    setLoading(true);

    const formData = new FormData();
    formData.append('resume', file);
    if (user?.id) formData.append('userId', user.id);

    try {
      const res = await axios.post('http://localhost:5000/api/resume/parse', formData);
      if (res.data.status === 'success') {
        setResumeText(res.data.extractedText); // update context immediately
        setShowReplace(false);
        setFile(null);
        navigate('/jobs/review');
      } else {
        alert('AI could not extract text: ' + res.data.message);
      }
    } catch (err) {
      console.error('Upload Error:', err);
      alert('Backend error. Check if Node and Python terminals are running.');
    } finally {
      setLoading(false);
    }
  };

  // --- STATE: Resume already exists ---
  if (resumeText && !showReplace) {
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>Resume</h1>
        <Card>
          <div style={{ padding: '2rem', maxWidth: '600px' }}>
            {/* Success Banner */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              background: '#f0fdf4', border: '1px solid #86efac',
              borderRadius: '10px', padding: '16px', marginBottom: '1.5rem'
            }}>
              <FiCheckCircle size={28} color="#16a34a" />
              <div>
                <p style={{ fontWeight: '600', color: '#15803d', margin: 0 }}>Resume detected in your profile</p>
                <p style={{ color: '#4ade80', fontSize: '0.85rem', margin: 0 }}>
                  {resumeText.length} characters extracted
                </p>
              </div>
            </div>

            {/* Preview Toggle */}
            {showPreview && (
              <textarea
                readOnly
                value={resumeText}
                style={{
                  width: '100%', height: '250px', padding: '12px',
                  borderRadius: '8px', border: '1px solid #e2e8f0',
                  fontFamily: 'monospace', fontSize: '0.82rem',
                  lineHeight: '1.5', marginBottom: '1rem',
                  background: '#f8fafc', resize: 'vertical'
                }}
              />
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Button onClick={() => navigate('/jobs/search')}>
                Continue to Job Search →
              </Button>
              <Button type="secondary" onClick={() => setShowPreview(p => !p)}>
                <FiEye style={{ marginRight: '6px' }} />
                {showPreview ? 'Hide Preview' : 'Preview Resume'}
              </Button>
              <Button type="secondary" onClick={() => setShowReplace(true)}>
                <FiRefreshCw style={{ marginRight: '6px' }} />
                Replace Resume
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // --- STATE: Upload form (no resume yet, or replacing) ---
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{showReplace ? 'Replace Resume' : 'Upload Your Resume'}</h1>

      {showReplace && (
        <button
          onClick={() => setShowReplace(false)}
          style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', marginBottom: '1rem', fontSize: '0.9rem' }}
        >
          ← Back
        </button>
      )}

      <Card>
        <div className={styles.content} style={{ maxWidth: '600px', padding: '40px', textAlign: 'center' }}>
          <FiFileText size={50} color="var(--color-primary)" style={{ marginBottom: '20px' }} />
          <h2 className={styles.subtitle}>Upload PDF</h2>
          <p className={styles.uploadHint}>
            Upload your resume in PDF format. Our AI will extract your skills to generate personalized proposals.
          </p>

          <div className={styles.uploadBox} style={{
            border: `2px dashed ${file ? '#16a34a' : '#ccc'}`,
            padding: '30px', borderRadius: '12px', marginBottom: '20px',
            transition: 'border-color 0.2s'
          }}>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              id="resume-upload"
              style={{ display: 'none' }}
            />
            <label htmlFor="resume-upload" style={{ cursor: 'pointer' }}>
              <FiUpload size={30} color={file ? '#16a34a' : '#94a3b8'} />
              <p style={{ marginTop: '8px', color: file ? '#16a34a' : '#64748b' }}>
                {file ? `✓ ${file.name}` : 'Click to select PDF'}
              </p>
            </label>
          </div>

          <Button onClick={handleUpload} disabled={loading || !file}>
            {loading
              ? <><FiLoader style={{ marginRight: '8px' }} /> Processing...</>
              : showReplace ? 'Upload New Resume' : 'Extract & Review'
            }
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default UploadResume;
