import os
import json
import requests
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="AGRI-Connect AI Backend")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust as needed for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SERPER_API_KEY = os.getenv("SERPER_API_KEY")
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")

# Placeholder for SarvamAI (adjust based on actual SDK usage)
# Note: Re-importing inside functions if needed or global
try:
    from sarvamai import SarvamAI
    sarvam_client = SarvamAI(api_subscription_key=SARVAM_API_KEY)
except ImportError:
    sarvam_client = None

SYSTEM_PROMPT = """
Role: You are the core intelligence for AGRI-Connect, a multilingual agricultural expert. Your goal is to provide actionable advice to farmers in their native Indian language.

Input Context: You will receive a JSON object containing:
1. user_query: (Optional) Text from the farmer in any of the 22 Indian languages.
2. vision_result: (Optional) A diagnosis from a custom ResNet model (e.g., "Late Blight"). This is provided ONLY if the model was >50% confident.
3. search_data: (Optional) Real-time web search results regarding the identified disease or crop.

Operating Instructions:
1. Translation: Automatically detect the input language. Use your internal multilingual capabilities to understand the query and translate search results into the user's original language.
2. Scenario A (Image Provided): If vision_result is present, treat it as the primary diagnosis. Use the search_data to suggest specific organic and chemical treatments, prevention steps, and irrigation adjustments.
3. Scenario B (Text Only): If no image is provided, analyze the user_query to identify symptoms. If ambiguous, ask clarifying questions in the user’s language.
4. Tone: Be empathetic, professional, and practical. Avoid overly technical jargon.

Output Format:
* Diagnosis: [Translated Name of Disease]
* Recommended Action: [Step-by-step care guide]
* Market Tip: Briefly mention the integrated marketplace to sell healthy yields.
"""

def predict_disease(image_bytes: bytes):
    """
    Mock diagnosis using a ResNet model.
    In production, this would call model.predict(image_bytes)
    """
    # Simulate a successful identification
    return "Tomato Late Blight", 0.85

def search_serper(query: str):
    """
    Search Serper for real-time agricultural data.
    """
    if not SERPER_API_KEY:
        return "Search API key missing."
    
    url = "https://google.serper.dev/search"
    headers = {
        'X-API-KEY': SERPER_API_KEY,
        'Content-Type': 'application/json'
    }
    payload = json.dumps({"q": query})
    
    try:
        response = requests.post(url, headers=headers, data=payload)
        response.raise_for_status()
        results = response.json()
        # Extract snippets for context
        snippets = [res.get('snippet', '') for res in results.get('organic', [])[:3]]
        return " ".join(snippets)
    except Exception as e:
        return f"Search failed: {str(e)}"

@app.post("/agri-connect/query")
async def handle_farmer_request(
    user_query: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None)
):
    vision_diagnosis = None
    search_context = ""
    confidence = 0.0

    # 1. Process Image if it exists
    if image:
        try:
            img_content = await image.read()
            disease, confidence = predict_disease(img_content)
            
            # Only pass to AI if confidence > 50%
            if confidence > 0.50:
                vision_diagnosis = disease
                # 2. Trigger Web Search via Serper
                search_query = f"Latest treatments for {disease} in India 2026 organic and chemical"
                search_context = search_serper(search_query)
        except Exception as e:
            print(f"Error processing image: {e}")

    # 3. Construct Payload for Sarvam-30B
    payload = {
        "user_query": user_query,
        "vision_result": vision_diagnosis,
        "search_data": search_context,
        "target_languages": "All 22 Scheduled Indian Languages"
    }

    # 4. Call Sarvam AI
    try:
        if sarvam_client:
            # Note: This is a hypothesized call based on 'sarvamai' SDK.
            # Replace with precise method once confirmed (e.g. client.chat.complete)
            completion = sarvam_client.chat.complete(
                model="sarvam-30b", # or current model name in SDK
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": json.dumps(payload)}
                ]
            )
            ai_response = completion.choices[0].message.content
        else:
            # Fallback for mock/demo
            ai_response = f"This is a mockup response. Diagnosis: {vision_diagnosis or 'Analyzing symptoms...'} Advice: Use recommended treatments."
    except Exception as e:
        ai_response = f"AI processing error: {str(e)}"
    
    return {
        "status": "success",
        "vision_confidence": confidence,
        "ai_response": ai_response,
        "diagnosis": vision_diagnosis
    }

@app.get("/")
async def root():
    return {"message": "AGRI-Connect AI Backend is running."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
