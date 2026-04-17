# Pitch Perfect: AI-Driven Multi-Agent Personalization Platform

Pitch Perfect is an AI-powered platform designed to automate research and personalization for marketers and job seekers. It uses a **Hybrid Multi-Agent Architecture** to perform visual PDF extraction, job intent analysis, and hyper-personalized content generation.

## 🚀 System Architecture
The system operates as a distributed microservice architecture:
1. **Frontend:** React (Vite) - User Interface.
2. **Backend:** Node.js (Express) - Orchestrator & Database Bridge (Supabase).
3. **Local AI Service:** Python (FastAPI) - Performs Visual OCR and Intent Analysis (Local Models).
4. **Cloud Generation Agent:** Google Colab (Llama 3.1 8B) - Generates high-quality proposals using T4 GPU.

---

## 🛠️ Setup Instructions

### 1. Local AI Service (Laptop)
- **Folder:** `ai_service/`
- **Responsibilities:** Visual PDF parsing (`pdfplumber`) and Job Need Detection.
- **Run:**
  ```bash
  cd ai_service
  pip install -r requirements.txt
  python main.py
2. Backend (Node.js)
Folder: backend/
Responsibilities: Auth (Google OAuth), Supabase integration, Bridge to AI services.
Run:
code
Bash
cd backend
npm install
node server.js
3. Frontend (React)
Folder: frontend/
Responsibilities: User workflow, State persistence (localStorage).
Run:
code
Bash
cd frontend
npm install
npm run dev
4. Cloud Generator (Google Colab)
Task: Writing Agent (Llama 8B).
Setup: Open the provided notebook, select T4 GPU, and run the server cell.
Important: Copy the generated Ngrok URL into ai_service/main.py under COLAB_URL.
🔄 User Flow (Job Seeker)
Upload Resume: User uploads a 2-column PDF CV.
Visual OCR Agent: Local Python service extracts text while preserving column layout.
Human-in-the-Loop: User reviews and edits the extracted text on the "Review Page."
Intent Analysis Agent: Local Python model analyzes a job description to find the "Pain Point."
Writing Agent (Llama 8B): Cleaned resume + job pain points are sent to the Cloud Agent to generate a tailored proposal.
🧪 Testing Cases
TC-01: Verify Visual Column Extraction accuracy from PDF.
TC-02: Verify State Persistence of resume data across page refreshes.
TC-03: Verify successful Laptop-to-Cloud communication via Ngrok tunnel.
TC-04: Verify Llama-3.1 output matches the user's manually edited keywords.



To help your friend get started and make your FYP project professional, follow these three steps.
Step 1: Make the Repository Editable by her
To allow her to push code to your repository:
Go to your repository on GitHub.com.
Click on Settings (top tab).
Click on Collaborators (left sidebar).
Click Add people and enter her GitHub username or email.
She will receive an email invitation. She must accept it to edit the code.
Step 2: Upload the Colab Llama File
Open your Google Colab notebook.
Go to File > Download > Download .ipynb.
Rename it to Llama_Writer_Agent.ipynb.
Move this file into your PITCH-PERFECT-MONOREPO2 root folder.
In Git Bash, run:
code
Bash
git add Llama_Writer_Agent.ipynb
git commit -m "Added Colab Llama model notebook"
git push
Step 3: Send this message to her (Guide for your friend)
You can copy-paste the text below to your friend. It explains what is done and how she can run it.
Project Name: Pitch Perfect - AI Multi-Agent Personalization Platform
What is done in this FYP:
Hybrid Multi-Agent Architecture: A system that split tasks between your laptop (Local Agent) and the cloud (Cloud Agent) to save RAM.
Visual OCR Agent: Uses Python pdfplumber to extract text from 2-column resumes without jumbling the data.
Human-in-the-loop Editing: A React workflow where users can review and edit extracted data before the AI writes the proposal.
Intent Analyst Agent: A local model that reads job descriptions and identifies the "Core Problem/Pain Point."
Llama-3.1 8B Writing Agent: Cleaned data is sent via Ngrok to a T4 GPU (Colab) to generate hyper-personalized Upwork proposals.
How to run it on your system:
1. Prerequisites:
Install Node.js and Python 3.11+.
Get a free Ngrok token from dashboard.ngrok.com.
2. Start the Writing Agent (Cloud):
Upload the Llama_Writer_Agent.ipynb to Google Colab.
Change Runtime to T4 GPU.
Paste your Ngrok token in the server cell and run it.
Copy the generated URL (e.g., https://xxxx.ngrok-free.app).
3. Start the Local AI Service:
Open a terminal in /ai_service.
Paste the Colab URL into main.py inside the COLAB_URL variable.
Run: pip install -r requirements.txt then python main.py.
4. Start the Backend:
Open a terminal in /backend.
Run: npm install then node server.js.
(Note: You need the .env file for Supabase connection, I will send it to you privately).
5. Start the Frontend:
Open a terminal in /frontend.
Run: npm install then npm run dev.
Open http://localhost:5173.
