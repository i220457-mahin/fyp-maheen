require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const cors = require('cors');
const axios = require('axios');
const fileUpload = require('express-fileupload'); // Required for PDF Resume upload
const pdf = require('pdf-parse'); // Required for extracting text from PDF
const pdfParse = require('pdf-parse'); 

const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const FormData = require('form-data'); // Ensure this is installed: npm install form-data
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user; // Now req.user.id is available
        next();
    });
};
const app = express();
const PORT = 5000;

// --- MIDDLEWARE ---
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(fileUpload()); // Enable file handling

// --- DATABASE CONNECTION ---
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: { rejectUnauthorized: false } // Crucial for Supabase
});

// --- CONFIGURATION ---
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const JWT_SECRET = process.env.JWT_SECRET;
const AI_SERVICE_URL = 'http://127.0.0.1:8000'; // Python Service URL

// ==================================================================
//  SECTION 1: AUTHENTICATION
// ==================================================================

// Google Login
app.post('/api/auth/google', async (req, res) => {
    const { credential } = req.body;
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID 
        });
        const payload = ticket.getPayload();
        const { sub: google_id, email, name, picture } = payload;
        
        // 1. Check if user exists
        let userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        let user = userResult.rows[0];
        
        if (user) { 
            // 2. Update existing user (Sync their latest Google name/picture)
            const updateRes = await pool.query(
                'UPDATE users SET google_id = $1, avatar_url = $2, name = $3 WHERE email = $4 RETURNING *', 
                [google_id, picture, name, email]
            );
            user = updateRes.rows[0];
        } else {
            // 3. Register New User from Google
            const newUser = await pool.query(
                'INSERT INTO users (name, email, google_id, avatar_url) VALUES ($1, $2, $3, $4) RETURNING *', 
                [name, email, google_id, picture]
            );
            user = newUser.rows[0];
        }
        
        // 4. Generate Token for THIS specific user
        const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
        
        res.json({ 
            success: true, 
            token, 
            user: { id: user.id, name: user.name, email: user.email, avatar_url: user.avatar_url } 
        });
    } catch (error) { 
        console.error("Google Auth Error:", error); 
        res.status(500).json({ message: 'Google Authentication Failed' }); 
    }
});
// Standard Login
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(401).json({ message: "Invalid credentials" });
        
        const user = result.rows[0];
        if (!user.password) return res.status(401).json({ message: "Please log in with Google" });
        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });
        
        const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, avatar_url: user.avatar_url } });
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ message: "Server Error" }); 
    }
});

// Register
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) return res.status(400).json({ message: "User already exists" });
        
        const hashed = await bcrypt.hash(password, 10);
        const result = await pool.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *', [name, email, hashed]);
        const user = result.rows[0];
        
        const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) { 
        console.error(err); 
        res.status(500).json({ message: "Registration Error" }); 
    }
});

// ==================================================================
//  SECTION 2: CAMPAIGN MANAGEMENT
// ==================================================================

app.post('/api/campaigns', async (req, res) => {
    const { userId, name } = req.body;
    try {
        const result = await pool.query('INSERT INTO campaigns (user_id, name) VALUES ($1, $2) RETURNING *', [userId, name]);
        res.json(result.rows[0]);
    } catch (err) { res.status(500).json({ error: "Creation failed" }); }
});

app.get('/api/campaigns/user/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const query = `SELECT c.id, c.name, c.status, c.created_at, COUNT(l.id) as lead_count FROM campaigns c LEFT JOIN leads l ON c.id = l.campaign_id WHERE c.user_id = $1 GROUP BY c.id ORDER BY c.created_at DESC`;
        const result = await pool.query(query, [userId]);
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: "Fetch failed" }); }
});


app.get('/api/campaigns/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const campRes = await pool.query('SELECT * FROM campaigns WHERE id = $1', [id]);
        const leadsRes = await pool.query('SELECT * FROM leads WHERE campaign_id = $1 ORDER BY id DESC', [id]);
        res.json({ campaign: campRes.rows[0], leads: leadsRes.rows });
    } catch (err) { res.status(500).json({ error: "Fetch details failed" }); }
});
app.get('/api/campaigns', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT c.*, COUNT(l.id) as lead_count FROM campaigns c LEFT JOIN leads l ON c.id = l.campaign_id WHERE c.user_id = $1 GROUP BY c.id',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: "Fetch failed" }); }
});
// ==================================================================
//  SECTION 3: MARKETER AI PIPELINE
// ==================================================================

// 1. ANALYST AGENT (Calls Python /analyze)
app.post('/api/leads/analyze', async (req, res) => {
    const { rawBio } = req.body;
    try {
        // FIX: The Python Pydantic model expects "raw_text", NOT "raw_bio"
        const aiRes = await axios.post(`${AI_SERVICE_URL}/analyze`, { raw_text: rawBio });
        res.json(aiRes.data);
    } catch (err) {
        console.error("Analyst Error:", err.message);
        res.status(500).json({ error: "Analysis failed. Ensure Python is running." });
    }
});
// app.post('/api/leads/process', authenticateToken, async (req, res) => {
//     const { campaignId, companyName, pitchCategory, painPoints } = req.body;
//     try {
//         const leadInsert = await pool.query(
//             'INSERT INTO leads (campaign_id, user_id, company_name, pitch_category, pain_points, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
//             [campaignId, req.user.id, companyName, pitchCategory, painPoints, 'Draft']
//         );
        
//         // Call Python Generation...
//         const aiRes = await axios.post(`${AI_SERVICE_URL}/generate_email`, { 
//             pitch_strategy: pitchCategory, 
//             pain_point: painPoints,
//             marketer_bio: "Professional Agency" // Ideally fetch from user table
//         });

//         await pool.query('UPDATE leads SET generated_email = $1 WHERE id = $2', [JSON.stringify(aiRes.data.data), leadInsert.rows[0].id]);
//         res.json({ success: true, lead: leadInsert.rows[0] });
//     } catch (err) { res.status(500).json({ error: "Lead processing failed" }); }
// });
// 2. WRITER AGENT (Calls Python /generate_email)
// ADDED: authenticateToken to ensure we know which user is calling
app.post('/api/leads/process', authenticateToken, async (req, res) => {
    const { campaignId, companyName, pitchCategory, painPoints } = req.body;
    
    try {
        // 1. SECURITY: Fetch the Marketer's own profile/bio from the DB
        // We use this to tell Llama who is sending the email for hyper-personalization
        const userProfile = await pool.query(
            'SELECT name, resume_text FROM users WHERE id = $1', 
            [req.user.id]
        );
        const marketerBio = userProfile.rows[0]?.resume_text || "A professional digital agency";

        // 2. PERSISTENCE: Create Lead in DB linked to BOTH Campaign and User
        const leadInsert = await pool.query(
            `INSERT INTO leads 
            (campaign_id, user_id, company_name, pitch_category, pain_points, status) 
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [campaignId || 1, req.user.id, companyName, pitchCategory, painPoints, 'Processing']
        );
        const leadId = leadInsert.rows[0].id;

        // 3. AI CALL: Send context to Python -> Ngrok -> Colab
        // ADDED: marketer_bio to the payload for 1000% personalization
        const aiRes = await axios.post(`${AI_SERVICE_URL}/generate_email`, { 
            pitch_strategy: pitchCategory, 
            pain_point: painPoints,
            marketer_bio: marketerBio // Pass the sender's bio
        });

        // 4. PERSISTENCE: Update Lead (Save AI result as Draft)
        const updatedLead = await pool.query(
            'UPDATE leads SET generated_email = $1, status = $2 WHERE id = $3 RETURNING *',
            [JSON.stringify(aiRes.data.data), 'Draft', leadId]
        );

        // 5. ISOLATION: Return the lead that belongs ONLY to this user
        res.json(updatedLead.rows[0]);

    } catch (err) {
        console.error("❌ Writer Agent Error:", err.message);
        const status = err.response ? err.response.status : 500; 
        res.status(status).json({ 
            error: "Generation failed", 
            details: "Ensure Colab is running and your database user exists." 
        });
    }
});

// 3. Save/Update Draft
app.post('/api/email/update', async (req, res) => {
    const { leadId, finalBody, finalSubject, status } = req.body;
    try {
        await pool.query(
            'UPDATE leads SET status = $1, generated_email = $2 WHERE id = $3',
            [status, JSON.stringify({ subject: finalSubject, body: finalBody }), leadId]
        );
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: "Update failed" }); }
});

// 4. Send Email Simulation
app.post('/api/email/send', async (req, res) => {
    const { leadId, finalBody, finalSubject } = req.body;
    try {
        await pool.query('UPDATE leads SET status = $1, generated_email = $2 WHERE id = $3', ['Sent', JSON.stringify({ subject: finalSubject, body: finalBody }), leadId]);
        setTimeout(() => res.json({ success: true }), 1000);
    } catch (err) { res.status(500).json({ error: "Send failed" }); }
});

// ==================================================================
//  SECTION 4: JOB SEEKER PIPELINE
// ==================================================================

// 1. Parse Resume PDF → extract text → save to users table
app.post('/api/resume/parse', async (req, res) => {
    if (!req.files || !req.files.resume) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    try {
        const resumeFile = req.files.resume;
        const form = new FormData();
        form.append('file', resumeFile.data, { filename: resumeFile.name });

        console.log("-> Forwarding PDF to Python OCR Service...");
        const pythonRes = await axios.post(`${AI_SERVICE_URL}/parse_resume`, form, {
            headers: { ...form.getHeaders() }
        });

        if (pythonRes.data.status !== 'success') {
            return res.status(500).json({ error: "Python extraction failed", message: pythonRes.data.message });
        }

        const extractedText = pythonRes.data.extractedText;

        // Persist resume text to DB if userId provided
        const userId = req.body.userId || req.query.userId;
        if (userId) {
            await pool.query(
                'UPDATE users SET resume_text = $1 WHERE id = $2',
                [extractedText, userId]
            );
            console.log(`✅ Resume saved to DB for user ${userId}`);
        }

        res.json({ status: 'success', extractedText });
    } catch (err) {
        console.error("❌ Bridge Error:", err.message);
        res.status(500).json({ error: "Local Python Service (OCR) not responding." });
    }
});

// 2. Proposal Generation (Calls Python /generate_proposal)
// app.post('/api/proposals/generate', authenticateToken, async (req, res) => {
//     const { jobTitle, jobDescription, userResumeText } = req.body;
//      if (!req.user || !req.user.id) {
//         return res.status(401).json({ error: "User authentication failed. Please re-login." });
//     }
   

//     try {
//         console.log(`Generating proposal for job: ${jobTitle} for user: ${req.user.id}`);
//         const aiRes = await axios.post(`${AI_SERVICE_URL}/generate_proposal`, {
//             job_title: jobTitle,
//             job_description: jobDescription,
//             user_resume_text: userResumeText
//         }),{ timeout: 300000 });
        
        
//         // PERSISTENCE: Save to history
//         await pool.query(
//         'INSERT INTO proposals (user_id, job_title, job_description, generated_content) VALUES ($1, $2, $3, $4)',
//         [req.user.id, jobTitle, jobDescription, JSON.stringify(aiRes.data.data)]
//     );
//     res.json(aiRes.data.data); 
//     } catch (err) {
//         console.error("Proposal Error:", err.message);
//         res.status(500).json({ error: "Proposal generation failed" });
//     }
// });
app.post('/api/proposals/generate', authenticateToken, async (req, res) => {
    const { jobTitle, jobDescription, userResumeText } = req.body;

    // 1. Validation check
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "User authentication failed. Please re-login." });
    }

    try {
        console.log(`📡 Sending request to AI Service for: ${jobTitle} (User ID: ${req.user.id})`);

        // FIX: Corrected parenthesis placement and config object
        const aiRes = await axios.post(`${AI_SERVICE_URL}/generate_proposal`, {
            job_title: jobTitle,
            job_description: jobDescription,
            user_resume_text: userResumeText
        }, { 
            timeout: 300000 // 5 Minutes
        });
        
        // 2. Extract the data (Python returns { status: 'success', data: { ... } })
        const generatedProposalData = aiRes.data.data;

        // 3. PERSISTENCE: Save to database history
        await pool.query(
            `INSERT INTO proposals (user_id, job_title, job_description, generated_content) 
             VALUES ($1, $2, $3, $4)`,
            [req.user.id, jobTitle, jobDescription, JSON.stringify(generatedProposalData)]
        );

        // 4. Return the data to the frontend
        res.json(generatedProposalData); 

    } catch (err) {
        console.error("❌ Proposal Route Error:", err.message);
        const status = err.code === 'ECONNABORTED' ? 504 : 500;
        res.status(status).json({ 
            error: "AI generation timed out or failed. Please check if Colab is running." 
        });
    }
});

app.post('/api/proposals/save', authenticateToken, async (req, res) => {
    const { jobTitle, jobDescription, generatedProposal } = req.body;
    try {
        await pool.query(
            'INSERT INTO proposals (user_id, job_title, job_description, generated_content) VALUES ($1, $2, $3, $4)',
            [req.user.id, jobTitle, jobDescription, JSON.stringify(generatedProposal)]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Save failed" });
    }
});


// ==================================================================
//  SECTION 5: USER PROFILE (Aggregated Data)
// ==================================================================

// GET /api/auth/profile - fetch resume, campaigns, and proposals for logged-in user
// app.get('/api/auth/profile', async (req, res) => {
//     const { userId } = req.query;
//
//     if (!userId) {
//         return res.status(400).json({ error: "userId is required." });
//     }
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        // 1. User base data + resume
        const userRes = await pool.query(
            'SELECT id, name, email, avatar_url, resume_text, writing_style FROM users WHERE id = $1',
            [userId]
        );
        if (userRes.rows.length === 0) return res.status(404).json({ error: "User not found." });

        // 2. Campaigns with lead counts
        const campaignsRes = await pool.query(
            `SELECT c.id, c.name, c.status, c.created_at, COUNT(l.id) as lead_count
             FROM campaigns c
             LEFT JOIN leads l ON c.id = l.campaign_id
             WHERE c.user_id = $1
             GROUP BY c.id
             ORDER BY c.created_at DESC`,
            [userId]
        );

        // 3. Past proposals
        const proposalsRes = await pool.query(
            'SELECT * FROM proposals WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );

        res.json({
            user: userRes.rows[0],
            campaigns: campaignsRes.rows,
            proposals: proposalsRes.rows
        });
    } catch (err) {
        console.error("Profile Fetch Error:", err.message);
        res.status(500).json({ error: "Failed to fetch profile." });
    }
});
// app.get('/api/history', authenticateToken, async (req, res) => {
//     try {
//         const result = await pool.query('SELECT * FROM proposals WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
//         res.json(result.rows);
//     } catch (err) { res.status(500).json({ error: "Fetch failed" }); }
// });
app.get('/api/history', authenticateToken, async (req, res) => {
    try {
        // req.user.id comes from the JWT token. This ensures 100% privacy.
        const result = await pool.query(
            'SELECT * FROM proposals WHERE user_id = $1 ORDER BY created_at DESC', 
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) { 
        res.status(500).json({ error: "Fetch failed" }); 
    }
});

const server = app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
server.setTimeout(600000); // 10 minutes timeout to allow long Upwork Selenium scraping
app.get('/api/jobs/matched', authenticateToken, async (req, res) => {
    try {
        const userRes = await pool.query('SELECT resume_text FROM users WHERE id = $1', [req.user.id]);
        const resumeText = userRes.rows[0]?.resume_text;
        if (!resumeText) return res.status(400).json({ error: "Please upload resume first" });

        // --- RUNTIME SCRAPER TRIGGER ---
        const { spawn } = require('child_process');
        console.log("🚀 Starting runtime scraper with UI popup...");
        
        await new Promise((resolve, reject) => {
            const pythonPath = path.join(__dirname, '../ai_service/venv/Scripts/python.exe');
            const scraperPath = path.join(__dirname, 'scraper.py');
            const pythonProcess = spawn(pythonPath, [scraperPath]);
            
            pythonProcess.stdout.on('data', (data) => console.log(`Scraper: ${data}`));
            pythonProcess.stderr.on('data', (data) => console.error(`Scraper Error: ${data}`));
            
            pythonProcess.on('close', (code) => {
                console.log(`Scraper process exited with code ${code}`);
                if (code !== 0) {
                    reject(new Error(`Python scraper crashed (Exit Code ${code}). The browser may have been closed prematurely.`));
                } else {
                    resolve();
                }
            });
        });
        console.log("✅ Scraper finished successfully. Parsing fresh CSV data...");
        // -------------------------------

        const jobs = [];
        // CRITICAL: Ensure this file is in C:\Users\HP\Desktop\PITCH-PERFECT-MONOREPO2\backend\
        const csvFilePath = path.join(__dirname, 'upwork_jobs67.csv'); 

        // SAFETY CHECK: Prevent the crash if file is missing
        if (!fs.existsSync(csvFilePath)) {
            console.error("❌ CSV FILE NOT FOUND AT:", csvFilePath);
            return res.status(500).json({ 
                error: "CSV file missing. Place 'upwork_jobs67.csv' in the backend folder." 
            });
        }

        fs.createReadStream(csvFilePath)
            .on('error', (err) => {
                console.error("Stream Error:", err);
                if (!res.headersSent) res.status(500).json({ error: "File read error" });
            })
            .pipe(csv())
            .on('data', (row) => {
                // Ensure the column names match exactly what is in your CSV (Case Sensitive!)
                if (row['Title'] && row['Description']) {
                    jobs.push({
                        id: jobs.length + 1,
                        title: row['Title'],
                        description: row['Description'],
                        company: "Upwork Client",
                        location: "Remote",
                        link: row['Job Link'] || "#"
                    });
                }
            })
            .on('end', async () => {
                if (jobs.length === 0) return res.status(200).json([]);
                
                try {
                    const pythonRes = await axios.post(`${AI_SERVICE_URL}/calculate_matches`, {
                        resume_text: resumeText,
                        jobs: jobs
                    });
                    const matchedJobs = jobs.map(job => {
                        const matchInfo = pythonRes.data.matches.find(m => m.jobId === job.id);
                        return { ...job, matchScore: matchInfo ? matchInfo.matchScore : 0 };
                    });
                    matchedJobs.sort((a, b) => b.matchScore - a.matchScore);
                    res.json(matchedJobs.slice(0, 50));
                } catch (aiErr) {
                    res.status(500).json({ error: "AI matching failed" });
                }
            });
    } catch (err) {
        res.status(500).json({ error: "System error" });
    }
});