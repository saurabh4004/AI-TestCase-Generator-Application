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

## Maintenance Log
| Date | Version | Type | Change Description |
|------|---------|------|--------------------|
| 2026-02-18 | v1.0.0 | Release | Initial Release of Local Test Case Generator. |
| 2026-02-18 | v1.0.0 | Config | Switched default model to `qwen2.5:0.5b` for performance optimization. |
| 2026-02-18 | v1.0.0 | Fix | Increased Vite Proxy timeout to 5 minutes to support local CPU inference. |
| 2026-02-18 | v1.0.0 | Feature | Added `start_app.bat` for one-click deployment. |
