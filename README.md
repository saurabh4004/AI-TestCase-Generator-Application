# Local AI Test Case Generator

A privacy-first, fully local tool for generating comprehensive QA test cases using Ollama (DeepSeek/Qwen) and a modern React frontend. This project utilizes a **3-Layer Architecture** to ensure separation of concerns between the UI, the Orchestration logic, and the Intelligence engine.

## 🏗️ 3-Layer Architecture

The application is built on three distinct layers:

```mermaid
graph TD
    %% Styling
    classDef client fill:#e1f5fe,stroke:#01579b,stroke-width:2px;
    classDef middle fill:#fff3e0,stroke:#ff6f00,stroke-width:2px;
    classDef backend fill:#f3e5f5,stroke:#4a148c,stroke-width:2px;

    subgraph "Layer 1: Presentation (Client)"
        UI[React Interface]:::client
        State[State Manager]:::client
        Formatter[Markdown/HTML Export]:::client
    end

    subgraph "Layer 2: Orchestration (Integration)"
        Proxy[Vite API Proxy]:::middle
        CLI[Python Generators]:::middle
        Sanitizer[JSON Cleaner]:::middle
    end

    subgraph "Layer 3: Intelligence (Engine)"
        Service[Ollama Service]:::backend
        Model((Local LLM)):::backend
    end

    %% Flows
    UI -->|User Prompt| Proxy
    Proxy -->|Forward Request| Service
    CLI -->|Command Line| Service
    Service <-->|Inference| Model
    Service -->|Raw Response| Sanitizer
    Sanitizer -->|Structured JSON| UI
    
    %% Descriptions within graph (optional, keeping clean)
```

1.  **Layer 1: Presentation (Client)**
    *   **Tech**: React, Vite, Lucide Icons.
    *   **Role**: Handles user interaction, visualizes test cases, and manages export formats (Markdown/HTML).
    *   **Path**: `/client`

2.  **Layer 2: Orchestration (Middleware/Tools)**
    *   **Tech**: Node.js Proxy, Python Scripts (`tools/`).
    *   **Role**: Bridges the frontend to the backend, handles CORS, sanitizes JSON outputs, and enables CLI usage.
    *   **Path**: `/tools`

3.  **Layer 3: Intelligence (Engine)**
    *   **Tech**: Ollama, DeepSeek-R1 / Qwen2.5.
    *   **Role**: raw processing and deterministic generation of test logic.
    *   **Path**: `External Service (Port 11434)`

## ✨ Features
- **Local & Private**: No data leaves your machine.
- **Dual Interface**: Use the **Web UI** for interactive sessions or **CLI** for pipelining.
- **Smart Formatting**: Auto-cleans Markdown from JSON responses to prevent parsing errors.
- **Flexible Models**: Optimized for `qwen2.5:0.5b` (Speed) and `deepseek-r1:8b` (Reasoning).

## 🚀 Getting Started

### Prerequisites
1.  **Ollama**: [Download Ollama](https://ollama.com/)
2.  **Node.js**: v16+ (for Client)
3.  **Python 3.10+**: (Optional, for CLI)

### Installation

1.  **Clone the repository**
    ```bash
    git clone <your-repo-url>
    cd Project1-LocalTestCaseGenerator
    ```

2.  **Install Client Dependencies**
    ```bash
    cd client
    npm install
    ```

3.  **Setup AI Model**
    ```bash
    ollama pull qwen2.5:0.5b
    ```

### Running the App

1.  **Start AI Service**: `ollama serve`
2.  **Start Frontend**: 
    ```bash
    cd client
    npm run dev
    ```
3.  **Access**: Open `http://localhost:5173`

## 🛠️ Configuration
- **Timeout**: The Vite proxy (`client/vite.config.js`) is configured with a **5-minute timeout** to support local CPU inference.

## 📝 License
MIT
