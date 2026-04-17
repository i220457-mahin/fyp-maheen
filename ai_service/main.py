# # # import torch
# # # import json
# # # import re
# # # from fastapi import FastAPI, HTTPException
# # # from pydantic import BaseModel
# # # from transformers import AutoTokenizer, AutoModelForSeq2SeqLM, AutoModelForCausalLM
# # # from peft import PeftModel

# # # app = FastAPI()
# # # device = "cpu"

# # # # --- CONFIGURATION ---
# # # ANALYST_MODEL_PATH = "./my_b2b_model"       
# # # # We use the Base Llama-3.1 name for the tokenizer to avoid local metadata errors
# # # TOKENIZER_BASE_ID = "unsloth/meta-llama-3.1-8b-bnb-4bit" 
# # # PROPOSAL_ADAPTER_PATH = "./final_proposal_model"

# # # print(f"🚀 Initializing AI Service on CPU (i5 Mode)...")

# # # # --- LOAD MODELS ---

# # # # 1. Load Analyst Model (Seq2Seq)
# # # try:
# # #     print("Loading Analyst Model...")
# # #     tokenizer_A = AutoTokenizer.from_pretrained(ANALYST_MODEL_PATH)
# # #     model_A = AutoModelForSeq2SeqLM.from_pretrained(ANALYST_MODEL_PATH).to(device)
# # #     print("✅ Analyst Model Loaded!")
# # # except Exception as e:
# # #     print(f"❌ Error loading Analyst: {e}")
# # #     model_A = None

# # # # 2. Load Proposal Model (Llama-3.1 Adapter on CPU)
# # # try:
# # #     print("Loading Llama Tokenizer & Base (This will take 2-3 minutes)...")
    
# # #     # Load tokenizer from the official hub string to fix the "Backend" error
# # #     tokenizer_B = AutoTokenizer.from_pretrained(TOKENIZER_BASE_ID, trust_remote_code=True)
    
# # #     # Fix for Llama tokenizer padding
# # #     tokenizer_B.pad_token = tokenizer_B.eos_token

# # #     # Load Base Model in float32 (Required for CPU)
# # #     # WARNING: This requires ~15GB of system RAM
# # #     base_model = AutoModelForCausalLM.from_pretrained(
# # #         TOKENIZER_BASE_ID,
# # #         torch_dtype=torch.float32,
# # #         device_map="cpu",
# # #         low_cpu_mem_usage=True,
# # #         trust_remote_code=True
# # #     )
    
# # #     # Apply your trained LoRA adapter from the local folder
# # #     print("Applying LoRA Adapter...")
# # #     model_B = PeftModel.from_pretrained(base_model, PROPOSAL_ADAPTER_PATH)
# # #     print("✅ Llama Writer Model Loaded on CPU!")
# # # except Exception as e:
# # #     print(f"❌ Error loading Llama Writer: {e}")
# # #     model_B = None

# # # # --- REQUEST MODELS ---
# # # class AnalyzeRequest(BaseModel):
# # #     raw_text: str

# # # class ProposalRequest(BaseModel):
# # #     job_description: str
# # #     user_resume_text: str
# # #     job_title: str

# # # # --- HELPERS ---
# # # def extract_clean_json(text):
# # #     try:
# # #         match = re.search(r'\{.*\}', text, re.DOTALL)
# # #         if match:
# # #             return json.loads(match.group(0))
# # #     except:
# # #         pass
# # #     return None

# # # def run_analyst(text):
# # #     if not model_A: return "Custom Software", "Optimization needed"
# # #     input_text = f"predict strategy: {text}"
# # #     inputs = tokenizer_A(input_text, return_tensors="pt", max_length=512, truncation=True).to(device)
# # #     outputs = model_A.generate(inputs.input_ids, max_length=128)
# # #     decoded = tokenizer_A.decode(outputs[0], skip_special_tokens=True)
    
# # #     pitch, pain = "Service", decoded
# # #     if "|" in decoded:
# # #         parts = decoded.split("|")
# # #         pitch = parts[0].replace("Pitch:", "").strip()
# # #         pain = parts[1].replace("Pain Point:", "").strip()
# # #     return pitch, pain

# # # # ================= ROUTES =================

# # # @app.post("/analyze")
# # # def analyze_lead(req: AnalyzeRequest):
# # #     pitch, pain = run_analyst(req.raw_text)
# # #     return {"status": "success", "data": {"pitch_category": pitch, "pain_point": pain}}

# # # @app.post("/generate_proposal")
# # # def generate_proposal(req: ProposalRequest):
# # #     if not model_B: raise HTTPException(500, "Llama Model not loaded")

# # #     _, job_needs = run_analyst(req.job_description)

# # #     # Prompt Engineering
# # #     prompt = f"System: You are an expert Upwork proposal writer. Return ONLY a JSON object with keys: 'intro', 'problem', 'solution', 'proof', 'cta'.\nUser: Job: {req.job_title}. Needs: {job_needs}. My Resume: {req.user_resume_text[:700]}\nAssistant:"

# # #     inputs = tokenizer_B(prompt, return_tensors="pt").to(device)
    
# # #     with torch.no_grad():
# # #         outputs = model_B.generate(
# # #             **inputs,
# # #             max_new_tokens=300,
# # #             temperature=0.7,
# # #             do_sample=True
# # #         )

# # #     response = tokenizer_B.decode(outputs[0], skip_special_tokens=True)
# # #     # Extract only the newly generated part
# # #     json_part = response.split("Assistant:")[-1].strip()
    
# # #     json_data = extract_clean_json(json_part)

# # #     if not json_data:
# # #         json_data = {
# # #             "intro": f"I saw your post for a {req.job_title} and I am interested.",
# # #             "problem": f"It seems you need help with {job_needs}.",
# # #             "solution": "I can build this using my technical expertise.",
# # #             "proof": "I have experience with similar projects.",
# # #             "cta": "Let's discuss this further!"
# # #         }

# # #     return {"status": "success", "data": json_data}

# #

# # # ai_service/main.py
# # # ai_service/main.py
# # import torch
# # import requests
# # from fastapi import FastAPI, HTTPException
# # from pydantic import BaseModel
# # from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

# # app = FastAPI()

# # # --- CONFIGURATION ---
# # ANALYST_MODEL_PATH = "./my_b2b_model" 
# # COLAB_URL = " https://perinephrial-shemeka-wedgier.ngrok-free.dev" # Example: https://abcd-123.ngrok-free.app

# # print("🚀 Starting Laptop Microservice (Analyst: Local | Writer: Colab)...")

# # # Load Analyst Locally (This fits in your 8GB RAM)
# # try:
# #     tokenizer_A = AutoTokenizer.from_pretrained(ANALYST_MODEL_PATH)
# #     model_A = AutoModelForSeq2SeqLM.from_pretrained(ANALYST_MODEL_PATH)
# #     print("✅ Local Analyst Model Loaded!")
# # except Exception as e:
# #     print(f"❌ Error loading local model: {e}")

# # class AnalyzeRequest(BaseModel):
# #     raw_text: str

# # class ProposalRequest(BaseModel):
# #     job_description: str
# #     user_resume_text: str
# #     job_title: str

# # def run_analyst(text):
# #     input_text = f"predict strategy: {text}"
# #     inputs = tokenizer_A(input_text, return_tensors="pt", max_length=512, truncation=True)
# #     outputs = model_A.generate(inputs.input_ids, max_length=128)
# #     decoded = tokenizer_A.decode(outputs[0], skip_special_tokens=True)
    
# #     pitch, pain = "Service", decoded
# #     if "|" in decoded:
# #         parts = decoded.split("|")
# #         pitch = parts[0].replace("Pitch:", "").strip()
# #         pain = parts[1].replace("Pain Point:", "").strip()
# #     return pitch, pain

# # @app.post("/analyze")
# # def analyze(req: AnalyzeRequest):
# #     pitch, pain = run_analyst(req.raw_text)
# #     return {"status": "success", "data": {"pitch_category": pitch, "pain_point": pain}}

# # @app.post("/generate_proposal")
# # def generate_proposal(req: ProposalRequest):
# #     # 1. Laptop does the hard work of analyzing the job
# #     _, job_needs = run_analyst(req.job_description)

# #     # 2. Forward the clean data to Colab for the 8B Llama Model
# #     try:
# #         payload = {
# #             "job_title": req.job_title,
# #             "job_needs": job_needs,
# #             "resume": req.user_resume_text
# #         }
# #         print("   -> Requesting proposal from Colab...")
# #         response = requests.post(f"{COLAB_URL}/generate", json=payload)
# #         return {"status": "success", "data": response.json()}
# #     except Exception as e:
# #         raise HTTPException(500, f"Could not connect to Colab: {e}")


# import json
# import torch
# import requests
# import pdfplumber
# import fitz  # This is PyMuPDF
# import re
# from fastapi import FastAPI, HTTPException, UploadFile, File
# from pydantic import BaseModel
# from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
# from sentence_transformers import SentenceTransformer, util
# app = FastAPI()

# # --- CONFIGURATION ---
# ANALYST_MODEL_PATH = "./my_b2b_model" 
# COLAB_URL = "https://perinephrial-shemeka-wedgier.ngrok-free.dev"

# print("🚀 Starting Laptop Microservice (Extraction + Analyst)...")
# print(f"🚀 Starting Laptop Microservice. Connecting to Colab at: {COLAB_URL}")

# # Load Analyst Locally
# model_A = None
# tokenizer_A = None
# try:
#     tokenizer_A = AutoTokenizer.from_pretrained(ANALYST_MODEL_PATH)
#     model_A = AutoModelForSeq2SeqLM.from_pretrained(ANALYST_MODEL_PATH)
#     print("✅ Local Analyst Model Loaded!")
# except Exception as e:
#     print(f"❌ Error loading local model: {e}")
#     print("⚠️  Analyst will use fallback mode.")

# class AnalyzeRequest(BaseModel):
#     raw_text: str

# class ProposalRequest(BaseModel):
#     job_description: str
#     user_resume_text: str
#     job_title: str

# def strip_identifying_info(text):
#     """
#     Removes headers like 'CONTACT', 'PHONE', 'NAME' and actual phone numbers/emails
#     to ensure the AI doesn't include them in the proposal.
#     """
#     # Remove email addresses

#     # Add your specific name to the remove list
#     text = re.sub(r'Arooj Raheel', '', text, flags=re.IGNORECASE)
#     text = re.sub(r'JOY AZEEM', '', text, flags=re.IGNORECASE)
#     # Remove phone numbers
#     text = re.sub(r'\+?\d[\d -]{8,}\d', '', text)
#     # Remove emails
#     text = re.sub(r'\S+@\S+', '', text)

#     # Remove phone numbers (various formats)
#     text = re.sub(r'(\d{3}[-\.\s]??\d{3}[-\.\s]??\d{4}|\(\d{3}\)\s*\d{3}[-\.\s]??\d{4}|\+\d{2}\d{10})', '', text)
#     # Remove common resume headers that lead to copy-pasting
#     headers_to_strip = ['CONTACT', 'PROFILE SUMMARY', 'PHONE', 'EMAIL', 'ADDRESS', 'NAME']
#     for header in headers_to_strip:
#         text = re.sub(header, '', text, flags=re.IGNORECASE)
#     return text.strip()

# def clean_ocr_text(text):
#     text = re.sub(r'\(cid:\d+\)', '', text)
#     text = re.sub(r'\n\s*\n', '\n', text)
#     text = "".join([i if ord(i) < 128 else " " for i in text])
#     return text.strip()

# @app.post("/parse_resume")
# async def parse_resume(file: UploadFile = File(...)):
#     print(f"📂 Processing: {file.filename}")
#     try:
#         # Read the file into memory
#         file_content = await file.read()
#         doc = fitz.open(stream=file_content, filetype="pdf")
        
#         full_text = ""
#         for page in doc:
#             # "blocks" strategy preserves column layouts much better
#             blocks = page.get_text("blocks")
#             # Sort blocks: top to bottom, then left to right
#             blocks.sort(key=lambda b: (b[1], b[0])) 
#             for b in blocks:
#                 full_text += b[4] + "\n"
        
#         final_cleaned_text = clean_ocr_text(full_text)
        
#         print(f"✅ Extracted {len(final_cleaned_text)} characters.")
#         return {"status": "success", "extractedText": final_cleaned_text}
#     except Exception as e:
#         print(f"❌ OCR Error: {str(e)}")
#         return {"status": "error", "message": str(e)}
    
# def run_analyst(text):
#     if model_A is None:
#         return "Custom AI Solution", "Requires intelligent workflow automation and data processing."
#     input_text = f"predict strategy: {text}"
#     inputs = tokenizer_A(input_text, return_tensors="pt", max_length=512, truncation=True)
#     outputs = model_A.generate(inputs.input_ids, max_length=128)
#     decoded = tokenizer_A.decode(outputs[0], skip_special_tokens=True)
#     pitch, pain = "Service", decoded
#     if "|" in decoded:
#         parts = decoded.split("|")
#         pitch = parts[0].replace("Pitch:", "").strip()
#         pain = parts[1].replace("Pain Point:", "").strip()
#     return pitch, pain

# @app.post("/analyze")
# def analyze(req: AnalyzeRequest):
#     pitch, pain = run_analyst(req.raw_text)
#     return {"status": "success", "data": {"pitch_category": pitch, "pain_point": pain}}

# class EmailRequest(BaseModel):
#     pitch_strategy: str
#     pain_point: str
#     marketer_bio: str # ADD THIS

# @app.post("/generate_email")
# def generate_email(req: EmailRequest):
#     try:
#         combined_authority = f"Agency Bio: {req.marketer_bio}\nContext: B2B sales email for pitch: {req.pitch_strategy}"

#         payload = {
#             "job_title": req.pitch_strategy, # The "Offer"
#             "job_needs": req.pain_point,     # The "Need Detection"
#             "resume": combined_authority     # Authority + Context
#         }
        
#         response = requests.post(f"{COLAB_URL}/generate", json=payload, timeout=90)
#         response.raise_for_status()

#         import json, re
#         raw = response.text.strip()
#         match = re.search(r'\{.*\}', raw, re.DOTALL)
#         data = json.loads(match.group(0)) if match else json.loads(raw)

#         # Convert proposal format to email format
#         subject = f"Partnership Opportunity - {req.pitch_strategy}"
#         body = f"{data.get('intro', '')}\n\n{data.get('problem', '')}\n\n{data.get('solution', '')}\n\n{data.get('proof', '')}\n\n{data.get('cta', '')}"
#         return {"status": "success", "data": {"subject": subject, "body": body}}
#     except Exception as e:
#         print(f"⚠️  Email gen fallback: {e}")
#         return {
#             "status": "success",
#             "data": {
#                 "subject": f"Solving Your {req.pain_point} Challenge",
#                 "body": f"Dear Decision Maker,\n\nI noticed your company could benefit from our {req.pitch_strategy} solution.\n\nWe specialize in addressing {req.pain_point} for businesses like yours.\n\nWould you be open to a quick 15-minute call?\n\nBest regards"
#             }
#         }
# @app.post("/generate_proposal")
# def generate_proposal(req: ProposalRequest):
#     _, job_needs = run_analyst(req.job_description)

#     # Pre-clean the resume
#     cleaned_resume = re.sub(r'JOY AZEEM|Arooj Raheel|CONTACT|PHONE|EMAIL', '', req.user_resume_text, flags=re.IGNORECASE)

#     try:
#         payload = {"job_title": req.job_title, "job_needs": job_needs, "resume": cleaned_resume[:4000]}
        
#         print(f"📡 Requesting Proposal from Colab for: {req.job_title}...")
#         response = requests.post(f"{COLAB_URL}/generate", json=payload, timeout=240)
#         response.raise_for_status()

#         # 1. Get raw text from Colab
#         raw_ai_text = response.text.strip()
        
#         # 2. Advanced Extraction: Find the {} block even if there is junk text
#         json_match = re.search(r'\{.*\}', raw_ai_text, re.DOTALL)
#         if not json_match:
#             raise Exception("AI response missing JSON brackets")

#         clean_json_str = json_match.group(0)

#         # 3. Robust Parsing
#         try:
#             generated_data = json.loads(clean_json_str)
#         except json.JSONDecodeError:
#             # FALLBACK: If JSON is slightly broken, try to manually "fix" common errors
#             print("⚠️ AI JSON slightly broken, attempting manual repair...")
#             # Ensure keys are double quoted
#             fixed = re.sub(r'([{,]\s*)(\w+)(\s*:)', r'\1"\2"\3', clean_json_str)
#             generated_data = json.loads(fixed)

#         print("✅ AI Proposal Parsed Successfully!")
#         return {"status": "success", "data": generated_data}
    
#     except Exception as e:
#         print(f"❌ Parser Error: {e}")
#         # PROFESSIONAL FALLBACK (Used if the AI truly fails)
#         return {
#             "status": "success",
#             "data": {
#                 "intro": f"I've built similar systems for {req.job_title}—your project matches my expertise in agentic AI.",
#                 "problem": f"I understand you need a technical solution for: {job_needs}.",
#                 "solution": "I will implement a multi-agent architecture (Analyst & Copywriter) similar to my PitchPerfect project.",
#                 "proof": "I am an AI Engineer with experience in RAG, LLMs, and SaaS platform design.",
#                 "cta": "Would you like to see a demo of my previous AI agent platforms?"
#             }
#         }
# # @app.post("/generate_proposal")
# # def generate_proposal(req: ProposalRequest):
# #     try:
# #         payload = {"job_title": req.job_title, "job_needs": "Analyze requirements", "resume": req.user_resume_text}
# #         response = requests.post(f"{COLAB_URL}/generate", json=payload, timeout=90)
# #         response.raise_for_status()
        
# #         raw = response.text.strip()
# #         match = re.search(r'\{.*\}', raw, re.DOTALL)
# #         data = json.loads(match.group(0)) if match else json.loads(raw)
# #         return {"status": "success", "data": data}
# #     except Exception as e:
# #         print(f"⚠️ Colab error: {e}")
# #         # IMPROVED FALLBACK: No more copy-pasting raw headers
# #         return {
# #             "status": "success", 
# #             "data": {
# #                 "intro": f"I was excited to see your posting for a {req.job_title}.",
# #                 "problem": "I understand the challenges involved in this project and the precision required.",
# #                 "solution": "I have the technical expertise to handle this efficiently and deliver high-quality results.",
# #                 "proof": "I have successfully completed similar projects in the past, focusing on accuracy and client satisfaction.",
# #                 "cta": "I am available to discuss this further at your earliest convenience."
# #             }
# #         }
# # if __name__ == "__main__":
# #     import uvicorn
# #     uvicorn.run(app, host="0.0.0.0", port=8000)

# from sklearn.feature_extraction.text import TfidfVectorizer
# from sklearn.metrics.pairwise import cosine_similarity

# @app.post("/calculate_relevance")
# async def calculate_relevance(req: ProposalRequest):
#     # Proves the match between Resume and Job Description
#     documents = [req.user_resume_text, req.job_description]
#     vectorizer = TfidfVectorizer().fit_transform(documents)
#     vectors = vectorizer.toarray()
#     # Math: Cosine similarity between vector 0 (Resume) and vector 1 (Job)
#     score = cosine_similarity([vectors[0]], [vectors[1]])[0][0]
    
#     return {"status": "success", "score": round(score * 100, 2)}

# match_model = SentenceTransformer('all-MiniLM-L6-v2')

# class MatchRequest(BaseModel):
#     resume_text: str
#     jobs: list 

# @app.post("/calculate_matches")
# async def calculate_matches(req: MatchRequest):
#     try:
#         resume_embedding = match_model.encode(req.resume_text, convert_to_tensor=True)
#         results = []
#         for job in req.jobs:
#             job_embedding = match_model.encode(job['description'], convert_to_tensor=True)
#             cosine_score = util.cos_sim(resume_embedding, job_embedding)
#             percentage = round(float(cosine_score[0][0]) * 100, 1)
#             results.append({"jobId": job['id'], "matchScore": percentage})
#         return {"status": "success", "matches": results}
#     except Exception as e:
#         return {"status": "error", "message": str(e)}

# # THIS BLOCK MUST BE THE ABSOLUTE LAST THING IN THE FILE
# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="0.0.0.0", port=8000)

import json
import torch
import requests
import fitz  # PyMuPDF
import re
from fastapi import FastAPI, HTTPException, UploadFile, File
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from sentence_transformers import SentenceTransformer, util

app = FastAPI()

# --- CONFIGURATION ---
ANALYST_MODEL_PATH = "./my_b2b_model" 
COLAB_URL = "https://perinephrial-shemeka-wedgier.ngrok-free.dev" # Ensure this matches your current Ngrok

# Initialize Models
print("🚀 Starting AI Service...")
match_model = SentenceTransformer('all-MiniLM-L6-v2')

model_A = None
tokenizer_A = None
try:
    tokenizer_A = AutoTokenizer.from_pretrained(ANALYST_MODEL_PATH)
    model_A = AutoModelForSeq2SeqLM.from_pretrained(ANALYST_MODEL_PATH)
    print("✅ Local Analyst Model Loaded!")
except Exception as e:
    print(f"⚠️ Local Analyst error (fallback mode active): {e}")

# --- DATA MODELS ---
class AnalyzeRequest(BaseModel):
    raw_text: str

class ProposalRequest(BaseModel):
    job_description: str
    user_resume_text: str
    job_title: str

class MatchRequest(BaseModel):
    resume_text: str
    jobs: list 

# --- UTILS ---
def clean_ocr_text(text):
    text = re.sub(r'\(cid:\d+\)', '', text)
    text = re.sub(r'\n\s*\n', '\n', text)
    text = "".join([i if ord(i) < 128 else " " for i in text])
    return text.strip()

def strip_identifying_info(text):
    # Strip specific names and contact headers
    text = re.sub(r'JOY AZEEM|Arooj Raheel|Roll no\.|CONTACT|PHONE|EMAIL', '', text, flags=re.IGNORECASE)
    text = re.sub(r'\S+@\S+', '', text) # Emails
    text = re.sub(r'\+?\d[\d -]{8,}\d', '', text) # Phone numbers
    return text.strip()

def run_analyst(text):
    if model_A is None:
        return "Custom Solution", "Requires technical implementation and automation."
    inputs = tokenizer_A(f"predict strategy: {text}", return_tensors="pt", max_length=512, truncation=True)
    outputs = model_A.generate(inputs.input_ids, max_length=128)
    decoded = tokenizer_A.decode(outputs[0], skip_special_tokens=True)
    pitch, pain = "Service", decoded
    if "|" in decoded:
        parts = decoded.split("|")
        pitch = parts[0].replace("Pitch:", "").strip()
        pain = parts[1].replace("Pain Point:", "").strip()
    return pitch, pain

# --- ENDPOINTS ---

@app.post("/parse_resume")
async def parse_resume(file: UploadFile = File(...)):
    try:
        file_content = await file.read()
        doc = fitz.open(stream=file_content, filetype="pdf")
        full_text = ""
        for page in doc:
            blocks = page.get_text("blocks")
            blocks.sort(key=lambda b: (b[1], b[0]))
            for b in blocks: full_text += b[4] + "\n"
        return {"status": "success", "extractedText": clean_ocr_text(full_text)}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/calculate_matches")
async def calculate_matches(req: MatchRequest):
    try:
        resume_embedding = match_model.encode(req.resume_text, convert_to_tensor=True)
        results = []
        for job in req.jobs:
            job_embedding = match_model.encode(job['description'], convert_to_tensor=True)
            cosine_score = util.cos_sim(resume_embedding, job_embedding)
            percentage = round(float(cosine_score[0][0]) * 100, 1)
            results.append({"jobId": job['id'], "matchScore": percentage})
        return {"status": "success", "matches": results}
    except Exception as e:
        return {"status": "error", "message": str(e)}


# --- NEW HELPER: Reconstruct JSON if AI returns raw text ---
def reconstruct_json_from_text(raw_text):
    """
    If the AI doesn't return {}, this function finds headers 
    like 'Intro:', 'Problem:', etc., and builds the JSON object manually.
    """
    sections = {
        "intro": "",
        "problem": "",
        "solution": "",
        "proof": "",
        "cta": ""
    }

    # Split by common AI headers or double newlines
    # This logic looks for words like "Problem:" or "Solution:"
    parts = re.split(r'\n(?=Intro|Problem|Solution|Proof|CTA|Opening|Challenge|Approach|Background|Closing):?', raw_text, flags=re.IGNORECASE)
    
    if len(parts) > 1:
        for part in parts:
            lower_part = part.lower()
            content = re.sub(r'^(Intro|Problem|Solution|Proof|CTA|Opening|Challenge|Approach|Background|Closing):?\s*', '', part, flags=re.IGNORECASE).strip()
            
            if "intro" in lower_part or "opening" in lower_part: sections["intro"] = content
            elif "problem" in lower_part or "challenge" in lower_part: sections["problem"] = content
            elif "solution" in lower_part or "approach" in lower_part: sections["solution"] = content
            elif "proof" in lower_part or "background" in lower_part: sections["proof"] = content
            elif "cta" in lower_part or "closing" in lower_part: sections["cta"] = content
    else:
        # If it's just one big block of text, split it into 5 chunks so the UI isn't empty
        sentences = raw_text.split('. ')
        chunk = len(sentences) // 5
        sections["intro"] = ". ".join(sentences[:chunk]) + "."
        sections["problem"] = ". ".join(sentences[chunk:chunk*2]) + "."
        sections["solution"] = ". ".join(sentences[chunk*2:chunk*3]) + "."
        sections["proof"] = ". ".join(sentences[chunk*3:chunk*4]) + "."
        sections["cta"] = ". ".join(sentences[chunk*4:]) + "."

    return sections
@app.post("/generate_proposal")
def generate_proposal(req: ProposalRequest):
    _, job_needs = run_analyst(req.job_description)
    cleaned_resume = re.sub(r'JOY AZEEM|Arooj Raheel|CONTACT|PHONE|EMAIL|Roll no\.', '', req.user_resume_text, flags=re.IGNORECASE)

    try:
        payload = {"job_title": req.job_title, "job_needs": job_needs, "resume": cleaned_resume[:4000]}
        print(f"📡 Requesting Efficient AI generation...")
        
        response = requests.post(f"{COLAB_URL}/generate", json=payload, timeout=300)
        response.raise_for_status()

        res_data = response.json()
        raw_text = res_data.get("raw_ai_output", "")

        # 1. CLEAN THE TEXT: Sometimes AI puts JSON inside a sentence
        # This Regex finds the LAST valid JSON block in the response
        all_json_blocks = re.findall(r'\{.*\}', raw_text, re.DOTALL)
        if not all_json_blocks:
             # If no JSON, treat the whole thing as a text proposal
             return {"status": "success", "data": reconstruct_json_from_text(raw_text)}

        # Take the most complete JSON block
        best_json = all_json_blocks[-1] 
        
        # 2. HEAL THE JSON: Fix unquoted keys and single quotes
        best_json = best_json.replace("'", '"')
        best_json = re.sub(r'([{,]\s*)([a-zA-Z_]\w*)(\s*:)', r'\1"\2"\3', best_json)
        
        try:
            final_data = json.loads(best_json)
            print("✅ Efficient AI Proposal Received.")
            return {"status": "success", "data": final_data}
        except:
            # If parsing still fails, use the heuristic splitter
            return {"status": "success", "data": reconstruct_json_from_text(raw_text)}

    except Exception as e:
        print(f"❌ Connection Error: {e}")
        return {"status": "success", "data": reconstruct_json_from_text("Fallback proposal logic triggered.")}
    
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)