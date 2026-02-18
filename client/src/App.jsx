import { useState, useEffect, useRef } from 'react';
import { Send, FileText, CheckCircle, AlertCircle, RefreshCw, Cpu, Database, Play, Download, Copy, FileJson, FileType } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { checkOllamaStatus, generateTestCases } from './services/ollama';

function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('checking'); // checking|ready|offline|model_missing
  const [isGenerating, setIsGenerating] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    checkConnection();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const checkConnection = async () => {
    setStatus('checking');
    const result = await checkOllamaStatus();
    setStatus(result);
  };

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMsg = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsGenerating(true);

    try {
      const response = await generateTestCases(userMsg.content);

      // Check if response is JSON (which it should be per our service)
      // Usually it's { testCases: [...] }
      const aiMsg = {
        role: 'ai',
        content: response, // Keeps structured data
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg = {
        role: 'error',
        content: "Failed to generate test cases. " + error.message,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStatus = () => {
    switch (status) {
      case 'ready':
        return <span className="status-badge success"><CheckCircle size={16} /> System Active</span>;
      case 'offline':
        return <span className="status-badge error"><AlertCircle size={16} /> Ollama Offline</span>;
      case 'model_missing':
        return <span className="status-badge warning"><Database size={16} /> Model Missing (deepseek-r1:8b)</span>;
      default:
        return <span className="status-badge"><RefreshCw className="spin" size={16} /> Connecting...</span>;
    }
  };

  return (
    <div className="app-container">
      <header className="glass-panel header">
        <div className="logo">
          <Cpu className="icon-glow" size={32} />
          <div>
            <h1>AutoTest <span className="highlight">Generator</span></h1>
            <p className="subtitle">Powered by Local LLM</p>
          </div>
        </div>
        <div className="status-container">
          {renderStatus()}
          {status !== 'ready' && (
            <button onClick={checkConnection} className="icon-btn" title="Retry Connection">
              <RefreshCw size={18} />
            </button>
          )}
        </div>
      </header>

      <main className="chat-interface glass-panel">
        <div className="messages-area" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="welcome-screen">
              <FileText size={48} className="hero-icon" />
              <h2>Ready to Generate Tests</h2>
              <p>Describe your feature or user story below to begin.</p>
              <div className="examples">
                <button onClick={() => setInput("Login form validation with email and password requirements")} className="example-chip">
                  "Login form validation..."
                </button>
                <button onClick={() => setInput("E-commerce checkout flow with coupon code")} className="example-chip">
                  "Checkout flow..."
                </button>
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`message-row ${msg.role}`}>
              <div className="avatar">
                {msg.role === 'user' ? '👤' : (msg.role === 'error' ? '⚠️' : '🤖')}
              </div>
              <div className={`message-bubble ${msg.role}`}>
                {msg.role === 'ai' ? (
                  <TestCaseViewer data={msg.content} />
                ) : (
                  <p>{msg.content}</p>
                )}
                <span className="timestamp">{msg.timestamp.toLocaleTimeString()}</span>
              </div>
            </div>
          ))}

          {isGenerating && (
            <div className="message-row ai">
              <div className="avatar">🤖</div>
              <div className="message-bubble ai loading">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
                <p>Generating test cases...</p>
                <p className="tip" style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '8px' }}>
                  Note: Local generation is processing on your machine and may take 2-5 minutes.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="input-area glass-panel">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={status === 'ready' ? "Describe the feature to test..." : "Waiting for system..."}
            disabled={status !== 'ready' || isGenerating}
            rows={1}
          />
          <button
            className="btn send-btn"
            onClick={handleSend}
            disabled={!input.trim() || status !== 'ready' || isGenerating}
          >
            {isGenerating ? <RefreshCw className="spin" /> : <Send size={20} />}
          </button>
        </div>
      </main>
    </div>
  );
}

// Component to render structured test cases
function TestCaseViewer({ data }) {
  const [copied, setCopied] = useState(null);

  if (!data || !data.testCases) return <p>Invalid response format</p>;

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatMarkdown = () => {
    return data.testCases.map(tc =>
      `### ${tc.id || 'TC'}: ${tc.title}\n**Preconditions:** ${tc.preconditions || 'None'}\n**Steps:**\n${Array.isArray(tc.steps) ? tc.steps.map((s, i) => `${i + 1}. ${s}`).join('\n') : tc.steps}\n**Expected Result:** ${tc.expectedResult}\n---`
    ).join('\n\n');
  };

  const formatHTML = () => {
    return data.testCases.map(tc =>
      `<div style="margin-bottom: 20px; border: 1px solid #ddd; padding: 15px; border-radius: 8px;">
        <h3 style="color: #333;">${tc.id || 'TC'}: ${tc.title}</h3>
        <p><strong>Preconditions:</strong> ${tc.preconditions || 'None'}</p>
        <div style="margin: 10px 0;"><strong>Steps:</strong>
          <ol>${Array.isArray(tc.steps) ? tc.steps.map(s => `<li>${s}</li>`).join('') : `<li>${tc.steps}</li>`}</ol>
        </div>
        <p style="color: green;"><strong>Expected Result:</strong> ${tc.expectedResult}</p>
      </div>`
    ).join('');
  };

  return (
    <div className="test-case-viewer">
      <div className="summary-header">
        <div className="header-title">
          <h3>Generated Test Plan</h3>
          <span className="badge">{data.testCases.length} Cases</span>
        </div>
        <div className="export-actions">
          <button onClick={() => copyToClipboard(formatMarkdown(), 'md')} className="icon-btn sm" title="Copy as Markdown (Notion/Jira)">
            {copied === 'md' ? <CheckCircle size={14} color="#10b981" /> : <FileText size={14} />}
            {copied === 'md' ? 'Copied' : 'MD'}
          </button>
          <button onClick={() => copyToClipboard(JSON.stringify(data, null, 2), 'json')} className="icon-btn sm" title="Copy as JSON">
            {copied === 'json' ? <CheckCircle size={14} color="#10b981" /> : <FileJson size={14} />}
            {copied === 'json' ? 'Copied' : 'JSON'}
          </button>
          <button onClick={() => copyToClipboard(formatHTML(), 'html')} className="icon-btn sm" title="Copy as HTML (Email)">
            {copied === 'html' ? <CheckCircle size={14} color="#10b981" /> : <FileType size={14} />}
            {copied === 'html' ? 'Copied' : 'HTML'}
          </button>
        </div>
      </div>
      <div className="test-grid">
        {data.testCases.map((tc, i) => (
          <div key={i} className="test-card">
            <div className="tc-header">
              <span className="tc-id">{tc.id || `TC-${i + 1}`}</span>
              <h4>{tc.title}</h4>
            </div>
            {tc.preconditions && (
              <div className="tc-section">
                <strong>Preconditions:</strong> {tc.preconditions}
              </div>
            )}
            <div className="tc-section">
              <strong>Steps:</strong>
              <ol>
                {Array.isArray(tc.steps) ? tc.steps.map((s, j) => <li key={j}>{s}</li>) : <li>{tc.steps}</li>}
              </ol>
            </div>
            <div className="tc-section result">
              <strong>Expected:</strong> {tc.expectedResult}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
