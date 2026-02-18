
import requests
import json
import time

url = "http://localhost:11434/api/generate"
payload = {
    "model": "deepseek-r1:8b",
    "prompt": "Say hello",
    "stream": False,
    "format": "json"
}

print(f"Testing connection to {url}...")
start = time.time()
try:
    response = requests.post(url, json=payload, timeout=120)  # 2 minute timeout
    duration = time.time() - start
    print(f"Status Code: {response.status_code}")
    print(f"Duration: {duration:.2f} seconds")
    print(f"Response: {response.text[:200]}...")
except Exception as e:
    print(f"Error: {e}")
