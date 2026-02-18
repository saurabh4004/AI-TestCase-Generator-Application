
import requests
import json
import time
import sys

# We want to test the Vite Proxy endpoint, not Ollama directly
url = "http://localhost:5173/api/generate"

payload = {
    "model": "qwen2.5:0.5b",
    "prompt": "You are a QA Engineer. Output valid JSON with one test case for a login page.",
    "stream": False,
    "format": "json"
}

print(f"1. Sending request to {url}...")
print(f"   Payload: {json.dumps(payload)}")

start_time = time.time()

try:
    # Use a long timeout to match the vite config
    response = requests.post(url, json=payload, timeout=300)
    
    end_time = time.time()
    duration = end_time - start_time
    
    print(f"\n2. Response received in {duration:.2f} seconds.")
    print(f"   Status Code: {response.status_code}")
    
    try:
        data = response.json()
        print("\n3. Response Body (JSON Parsed):")
        print(json.dumps(data, indent=2))
        
        if "response" in data:
            print("\n4. 'response' field content:")
            print(data["response"])
            
            # Try parsing the inner JSON
            try:
                inner = json.loads(data["response"])
                print("\n5. Inner JSON is VALID.")
            except json.JSONDecodeError as je:
                 print(f"\n5. Inner JSON is INVALID: {je}")

    except json.JSONDecodeError:
        print("\n3. Response Body is NOT valid JSON:")
        print(response.text)

except requests.exceptions.Timeout:
    print(f"\nERROR: Request timed out after {time.time() - start_time:.2f} seconds.")
except requests.exceptions.ConnectionError:
    print(f"\nERROR: Could not connect to {url}. Is the Vite server (npm run dev) running?")
except Exception as e:
    print(f"\nERROR: {e}")
