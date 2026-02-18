# Project Constitution


## Data Schemas

### 1. Test Case Generation Request
```json
{
  "userPrompt": "string",
  "model": "deepseek-r1:8b",
  "templateId": "default"
}
```

### 2. Test Case Generation Response
```json
{
  "testCases": [
    {
      "id": "string",
      "title": "string",
      "preconditions": "string",
      "steps": ["string"],
      "expectedResult": "string"
    }
  ],
  "rawOutput": "string"
}
```

### 3. Ollama API Request (Internal)
```json
{
  "model": "deepseek-r1:8b",
  "prompt": "string",
  "stream": false
}
```

## Behavioral Rules
1.  **System Pilot Identity**: Prioritize reliability over speed. Never guess business logic.
2.  **BLAST Protocol**: Follow Blueprint, Link, Architect, Stylize, Trigger.
3.  **A.N.T. Architecture**: Use 3-layer architecture.
4.  **Halt Execution**: No scripts in `tools/` until Discovery, Data Schema, and Blueprint are approved.

## Architectural Invariants
## Architectural Invariants
1. **Local-First**: All processing must happen locally via Ollama. No external API calls to cloud LLMs.
2. **Template-Driven**: Test cases must be generated using a strict, pre-defined template to ensure consistency.
3. **Stateless Processing**: Each request is independent. The system does not need to maintain long-term conversation history for this V1.
4. **Error Resilience**: If Ollama fails or returns malformed data, the UI must show a friendly error message, not a raw stack trace.
