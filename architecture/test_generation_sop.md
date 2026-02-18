# SOP: Test Case Generation Logic

## 1. Goal
Generate structured, professional test cases from a natural language user description using a local LLM (Ollama).

## 2. Inputs
-   **User Prompt**: A string describing the feature or user story (e.g., "Login page with email validation").
-   **Model**: fixed to `deepseek-r1:8b`.
-   **Template**: A strict system prompt enforcing JSON output.

## 3. Process Flow
1.  **Receive Input**: User submits text via the React UI.
2.  **Construct Prompt**: Combine `SYSTEM_PROMPT` (from `templates.js`) with the `User Prompt`.
    -   *Crucial Step*: The system prompt must explicitly demand JSON format and forbid markdown fencing to reduce parsing errors.
3.  **Call Ollama**: Send a POST request to `/api/generate` (proxied to `http://localhost:11434/api/generate`).
    -   `model`: "deepseek-r1:8b"
    -   `stream`: `false` (for atomic response)
    -   `format`: "json" (Ollama's native JSON mode)
4.  **Validate Response**:
    -   Check HTTP 200 OK.
    -   Parse the `response` field from the body.
    -   Verify the specific JSON structure (`{ testCases: [...] }`).
5.  **Error Handling**:
    -   If Ollama is offline -> Return "Connection Failed".
    -   If Model is missing -> Return "Model Missing".
    -   If JSON parse fails -> Return "Generation Error" with raw output for debugging.

## 4. Outputs
-   **Success**: A JSON object containing an array of test cases.
-   **Failure**: An error message object to be displayed in the chat UI.

## 5. Edge Cases
-   **Empty Input**: Prevent submission in UI.
-   **Very Long Input**: Truncate if exceeding context window (future consideration).
-   **Hallucinated JSON**: If the LLM returns invalid JSON (rare with `format: "json"`), the parse step will catch it.
