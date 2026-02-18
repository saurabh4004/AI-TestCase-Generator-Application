# Local AI Test Case Generator

A privacy-first, local tool for generating comprehensive QA test cases using Ollama and a modern React frontend. This project allows you to generate structured test cases (JSON, Markdown, HTML) without sending data to the cloud.

## 🏗️ Architecture

```mermaid
graph LR
    User[User] -->|Interact| Client[React Frontend (Port 5173)]
    Client -->|HTTP Request| Proxy{Vite Proxy}
    Proxy -->|Forward| Ollama[Ollama Service (Port 11434)]
    Ollama -->|Inference| Model((LLM: qwen2.5 / deepseek))
    Model -->|Generate| Ollama
    Ollama -->|Response| Client
    Client -->|Render| User
```

## ✨ Features
- **Local & Private**: Runs entirely on your machine using Ollama.
- **Modern UI**: Built with React, Vite, and Lucide Icons.
- **Multiple Formats**: Export test cases as Markdown (for Jira/Notion), HTML (for email), or JSON.
- **Customizable Models**: Supports `qwen2.5:0.5b` (fast) or `deepseek-r1:8b` (reasoning).

## 🚀 Getting Started

### Prerequisites
1.  **Ollama**: [Download and install Ollama](https://ollama.com/)
2.  **Node.js**: [Download Node.js](https://nodejs.org/) (v16+)
3.  **Python**: (Optional, for CLI tools)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/local-test-generator.git
    cd local-test-generator
    ```

2.  **Install Frontend Dependencies**
    ```bash
    cd client
    npm install
    ```

3.  **Prepare the AI Model**
    Pull the recommended lightweight model:
    ```bash
    ollama pull qwen2.5:0.5b
    ```

### Running the Application

1.  **Start Ollama** (if not already running)
    ```bash
    ollama serve
    ```

2.  **Start the Frontend**
    ```bash
    # From the client directory
    npm run dev
    ```

3.  **Open in Browser**
    Navigate to `http://localhost:5173`.

## 🛠️ Configuration

- **Proxy Settings**: Configured in `client/vite.config.js`. Default timeout is set to 5 minutes to accommodate local inference.
- **Model Selection**: You can change the default model in `client/src/services/ollama.js`.

## 📝 License
MIT
