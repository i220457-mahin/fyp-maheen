import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import styles from './Dashboard.module.css'; // Reuse dashboard styles

const CampaignDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const res = await axios.get(`http://localhost:5000/api/campaigns/${id}`);
      setCampaign(res.data.campaign);
      setLeads(res.data.leads);
    };
    fetchData();
  }, [id]);

  const openLead = (lead) => {
    // Navigate to Review page to edit/send the draft
    navigate('/campaign-review', { state: { leadData: lead } });
  };

  if (!campaign) return <div>Loading...</div>;

  return (
    <div className={styles.dashboard}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <h1>{campaign.name}</h1>
          <Button to="/new-campaign">Add New Lead</Button>
      </div>

      <Card>
        <h3 style={{marginBottom:'1rem'}}>Campaign Inbox</h3>
        <table className={styles.table}>
            <thead>
                <tr>
                    <th>Company</th>
                    <th>Strategy</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                {leads.map(lead => (
                    <tr key={lead.id} style={{cursor:'pointer'}} onClick={() => openLead(lead)}>
                        <td style={{fontWeight:'bold'}}>{lead.company_name}</td>
                        <td>{lead.pitch_category}</td>
                        <td>
                            <span style={{
                                padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                                backgroundColor: lead.status === 'Sent' ? '#dcfce7' : '#fef9c3',
                                color: lead.status === 'Sent' ? '#166534' : '#854d0e'
                            }}>
                                {lead.status}
                            </span>
                        </td>
                        <td>
                            <button style={{background:'none', border:'none', color:'#2563EB', cursor:'pointer'}}>
                                {lead.status === 'Sent' ? 'View' : 'Edit Draft'}
                            </button>
                        </td>
                    </tr>
                ))}
                {leads.length === 0 && <tr><td colSpan="4">No leads yet.</td></tr>}
            </tbody>
        </table>
      </Card>
    </div>
  );
};

export default CampaignDetails;