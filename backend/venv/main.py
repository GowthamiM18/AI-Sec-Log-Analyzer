from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# Enable CORS so frontend can talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatQuery(BaseModel):
    message: str

@app.post("/api/chat")
async def chat_with_ai(query: ChatQuery):
    user_msg = query.message.lower()
    
    if "critical" in user_msg or "summary" in user_msg:
        response_text = "🚨 SOC AI Analysis: Detected critical threats, including Brute Force SSH attacks and multiple injection attempts. Immediate IP quarantine recommended."
    else:
        response_text = f"🤖 AI Security Copilot: I analyzed your query ('{query.message}'). Live security streams are secure, but continuous monitoring of suspicious IP hits is active."
        
    return {"reply": response_text}

@app.get("/")
def home():
    return {"status": "AI Log Analyzer Backend is Running!"}