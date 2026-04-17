import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import styles from './NewCampaign.module.css';

const NewCampaign = () => {
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useContext(AuthContext);
  
  const [campName, setCampName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [rawBio, setRawBio] = useState(''); 
  
  const [pitch, setPitch] = useState('');
  const [painPoint, setPainPoint] = useState('');
  
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);

  // 1. ANALYZE
  const handleAnalyze = async () => {
    if(!rawBio) return alert("Please enter company bio/text first");
    setAnalyzing(true);
    try {
        const res = await axios.post('http://localhost:5000/api/leads/analyze', { rawBio });
        const data = res.data.data;
        
        setPitch(data.pitch_category);
        setPainPoint(data.pain_point);
    } catch (e) {
        alert("Analysis failed. Is Backend running?");
    } finally {
        setAnalyzing(false);
    }
  };

  // 2. GENERATE (This is where you had the 404)
  const handleGenerate = async () => {
    if(!user) return alert("Please login");
    if(!campName) return alert("Enter Campaign Name");
    
    setGenerating(true);
    try {
      // A. Create Campaign
      const campRes = await axios.post('http://localhost:5000/api/campaigns', {
        userId: user.id,
        name: campName
      });
      
      const newCampaignId = campRes.data.id;

      // B. Create Lead & Generate Email
      const leadRes = await axios.post('http://localhost:5000/api/leads/process', {
        campaignId: newCampaignId,
        companyName: companyName,
        pitchCategory: pitch,
        painPoints: painPoint
      }, getAuthHeaders());

      // C. Navigate
      navigate('/campaign-review', { state: { leadData: leadRes.data } });

    } catch (error) {
      console.error(error);
      alert("Generation failed. Check console.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>New AI Campaign</h1>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem'}}>
        
        <Card>
            <h3>1. Input Data</h3>
            <Input value={campName} onChange={e=>setCampName(e.target.value)} placeholder="Campaign Name" style={{marginBottom:'10px'}}/>
            <Input value={companyName} onChange={e=>setCompanyName(e.target.value)} placeholder="Target Company Name" style={{marginBottom:'10px'}}/>
            
            <textarea 
                rows="8"
                value={rawBio}
                onChange={e=>setRawBio(e.target.value)}
                placeholder="Paste raw text here..."
                style={{width: '100%', padding: '10px', marginTop:'10px'}}
            />
            
            <div style={{marginTop:'15px'}}>
                <Button onClick={handleAnalyze} disabled={analyzing}>
                    {analyzing ? "AI Analyzing..." : "Analyze Needs ⚡"}
                </Button>
            </div>
        </Card>

        <Card>
            <h3>2. AI Strategy</h3>
            <label style={{display:'block', marginTop:'10px'}}>Recommended Pitch:</label>
            <input value={pitch} onChange={e=>setPitch(e.target.value)} style={{width: '100%', padding:'8px'}}/>

            <label style={{display:'block', marginTop:'10px'}}>Detected Pain Point:</label>
            <textarea rows="4" value={painPoint} onChange={e=>setPainPoint(e.target.value)} style={{width: '100%', padding:'8px'}}/>

            <div style={{marginTop:'20px'}}>
                <Button onClick={handleGenerate} disabled={generating || !painPoint}>
                    {generating ? "Generating..." : "Generate Email 🚀"}
                </Button>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default NewCampaign;