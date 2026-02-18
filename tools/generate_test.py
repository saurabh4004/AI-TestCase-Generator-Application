import sys
import json
import requests

# Configuration
OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "deepseek-r1:8b"

SYSTEM_PROMPT = """
You are an expert QA Automation Engineer.
Your task is to generate detailed test cases based on the provided requirements.
You must output a JSON object with the following structure:
{
  "testCases": [
    {
      "id": "TC-001",
      "title": "Test Case Title",
      "preconditions": "Preconditions...",
      "steps": ["Step 1", "Step 2"],
      "expectedResult": "Expected Result"
    }
  ]
}
Return ONLY valid JSON.
"""

def generate_test_cases(user_prompt):
    full_prompt = f"{SYSTEM_PROMPT}\n\nRequirements:\n{user_prompt}"
    
    payload = {
        "model": MODEL,
        "prompt": full_prompt,
        "stream": False,
        "format": "json"
    }

    try:
        response = requests.post(OLLAMA_URL, json=payload)
        response.raise_for_status()
        
        result = response.json()
        generated_text = result.get("response", "")
        
        # Parse the inner JSON to ensure validity
        parsed_json = json.loads(generated_text)
        return parsed_json
        
    except requests.exceptions.RequestException as e:
        print(f"Error connecting to Ollama: {e}")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON response: {e}")
        print(f"Raw Output: {generated_text}")
        sys.exit(1)

import argparse

def to_markdown(data):
    md_output: list[str] = []
    for tc in data.get("testCases", []):
        md_output.append(f"### {tc.get('id', 'TC')}: {tc.get('title')}")
        md_output.append(f"**Preconditions:** {tc.get('preconditions', 'None')}")
        steps = tc.get('steps', [])
        md_output.append("**Steps:**")
        if isinstance(steps, list):
            for i, step in enumerate(steps, 1):
                md_output.append(f"{i}. {step}")
        else:
            md_output.append(f"1. {steps}")
        md_output.append(f"**Expected Result:** {tc.get('expectedResult')}")
        md_output.append("---")
    return "\n\n".join(md_output)

def to_html(data):
    html_output: list[str] = []
    for tc in data.get("testCases", []):
        steps_html = ""
        steps = tc.get('steps', [])
        if isinstance(steps, list):
            steps_html = "".join([f"<li>{s}</li>" for s in steps])
        else:
            steps_html = f"<li>{steps}</li>"
            
        html_output.append(f"""
        <div style="margin-bottom: 20px; border: 1px solid #ddd; padding: 15px; border-radius: 8px;">
            <h3 style="color: #333;">{tc.get('id', 'TC')}: {tc.get('title')}</h3>
            <p><strong>Preconditions:</strong> {tc.get('preconditions', 'None')}</p>
            <div style="margin: 10px 0;"><strong>Steps:</strong>
                <ol>{steps_html}</ol>
            </div>
            <p style="color: green;"><strong>Expected Result:</strong> {tc.get('expectedResult')}</p>
        </div>
        """)
    return "\n".join(html_output)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate test cases using local LLM.")
    parser.add_argument("feature", nargs="+", help="Feature description to generate tests for.")
    parser.add_argument("--format", choices=["json", "markdown", "html"], default="json", help="Output format.")
    
    args = parser.parse_args()
    prompt = " ".join(args.feature)
    
    print(f"Generating test cases for: '{prompt}'... (Format: {args.format})\n", file=sys.stderr)
    
    try:
        test_cases = generate_test_cases(prompt)
        
        if args.format == "json":
            print(json.dumps(test_cases, indent=2))
        elif args.format == "markdown":
            print(to_markdown(test_cases))
        elif args.format == "html":
            print(to_html(test_cases))
            
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)
