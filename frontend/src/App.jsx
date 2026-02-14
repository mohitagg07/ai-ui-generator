import React, { useState } from 'react';
import axios from 'axios';
import { Sparkles, Code2, Eye, History, Zap, Copy, Check, RefreshCw } from 'lucide-react';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import './App.css';

// Import the component library for the preview scope
import { Button, Card, Input, Table, Modal, Sidebar, Navbar, Chart } from './library';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const [explanation, setExplanation] = useState('');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [versions, setVersions] = useState([]);
  const [showVersions, setShowVersions] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('preview');
  const [previewKey, setPreviewKey] = useState(0);

  const generateUI = async () => {
    if (!input.trim() || loading) return;
    
    setLoading(true);
    
    try {
      const response = await axios.post(`${API_URL}/api/generate`, {
        user_request: input,
        current_code: code || null,
        session_id: 'default'
      });
      
      const newVersion = {
        user_request: input,
        code: response.data.code,
        explanation: response.data.explanation,
        plan: response.data.plan,
        timestamp: new Date().toISOString(),
        version_id: response.data.version_id || `v_${Date.now()}`
      };
      
      setCode(response.data.code);
      setExplanation(response.data.explanation);
      setPlan(response.data.plan);
      setVersions(prev => [newVersion, ...prev]);
      setInput('');
      setActiveTab('preview');
      setPreviewKey(prev => prev + 1);
      
    } catch (error) {
      console.error('Generation error:', error);
      alert('Error: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadVersion = (version) => {
    setCode(version.code);
    setExplanation(version.explanation);
    setPlan(version.plan);
    setShowVersions(false);
    setActiveTab('preview');
    setPreviewKey(prev => prev + 1);
  };

  const examplePrompts = [
    "Create a card with a button",
    "Build a login form",
    "Create a dashboard with sidebar",
    "Design a card with a chart"
  ];

  const getExecutableCode = (fullCode) => {
    if (!fullCode) return 'render(<div>No code</div>)';
    
    try {
      let cleanCode = fullCode.replace(/import\s+{[^}]+}\s+from\s+['"][^'"]+['"];?\s*/g, '');
      cleanCode = cleanCode.replace(/export\s+default\s+\w+;?\s*/g, '');
      
      const componentMatch = cleanCode.match(/function\s+(\w+)\s*\([^)]*\)\s*{([\s\S]+)}/);
      
      if (componentMatch) {
        const componentName = componentMatch[1];
        const componentBody = componentMatch[2];
        
        return `
function ${componentName}() {
  ${componentBody}
}

render(<${componentName} />);
        `.trim();
      }
      
      return `render(<div style={{padding: '2rem'}}>Error parsing component</div>);`;
      
    } catch (err) {
      return `render(<div style={{padding: '2rem', color: 'red'}}>Parse Error</div>);`;
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="logo-container">
            <Sparkles className="logo-icon" />
            <div>
              <h1 className="logo-text">AI UI Generator</h1>
              <p className="logo-subtitle">Powered by Groq AI + MongoDB</p>
            </div>
          </div>
        </div>
        <div className="header-right">
          <div className="badge">Multi-Agent System</div>
          <div className="badge">8 Components</div>
        </div>
      </header>

      <div className="main-container">
        <aside className="sidebar">
          <div className="sidebar-header">
            <Zap size={20} />
            <h2>AI Assistant</h2>
          </div>

          {/* ALWAYS SHOW VERSION HISTORY AT TOP IF ANY VERSIONS EXIST */}
          {versions.length > 0 && (
            <div className="versions-section" style={{order: -1}}>
              <button
                className="versions-toggle"
                onClick={() => setShowVersions(!showVersions)}
                style={{
                  backgroundColor: showVersions ? 'rgba(99, 102, 241, 0.2)' : 'var(--bg-light)'
                }}
              >
                <History size={16} />
                <span>Version History ({versions.length})</span>
              </button>
              {showVersions && (
                <div className="versions-list">
                  {versions.map((v, idx) => (
                    <div
                      key={idx}
                      className="version-item"
                      onClick={() => loadVersion(v)}
                    >
                      <div className="version-number">v{versions.length - idx}</div>
                      <div className="version-text">{v.user_request}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {explanation && (
            <div className="explanation-card">
              <div className="explanation-header">
                <Sparkles size={16} />
                <span>AI Explanation</span>
              </div>
              <div className="explanation-content">
                {explanation.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              
              {plan && plan.components_needed && (
                <div className="plan-details">
                  <strong>Components Used:</strong>
                  <div className="component-tags">
                    {plan.components_needed.map((comp, idx) => (
                      <span key={idx} className="component-tag">{comp}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!explanation && versions.length === 0 && (
            <div className="examples-section">
              <h3>Try these examples:</h3>
              <div className="examples-grid">
                {examplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    className="example-card"
                    onClick={() => setInput(prompt)}
                  >
                    <Code2 size={16} />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="input-container">
            <textarea
              className="chat-input"
              placeholder="Describe your UI..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), generateUI())}
              disabled={loading}
              rows={3}
            />
            <button 
              className="generate-btn"
              onClick={generateUI}
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <>
                  <div className="spinner" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate UI
                </>
              )}
            </button>
          </div>
        </aside>

        <main className="editor-section">
          <div className="editor-header">
            <div className="editor-tabs">
              <button
                className={`tab ${activeTab === 'code' ? 'active' : ''}`}
                onClick={() => setActiveTab('code')}
              >
                <Code2 size={16} />
                Code
              </button>
              <button
                className={`tab ${activeTab === 'preview' ? 'active' : ''}`}
                onClick={() => setActiveTab('preview')}
              >
                <Eye size={16} />
                Preview
              </button>
            </div>
            <div className="header-actions">
              {code && (
                <>
                  <button 
                    className="refresh-btn" 
                    onClick={() => setPreviewKey(prev => prev + 1)}
                    title="Refresh preview"
                  >
                    <RefreshCw size={16} />
                  </button>
                  <button className="copy-btn" onClick={handleCopy}>
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </>
              )}
            </div>
          </div>

          {activeTab === 'code' ? (
            <div className="code-editor">
              {!code ? (
                <div className="empty-state">
                  <Code2 size={48} />
                  <h3>No code generated yet</h3>
                  <p>Describe your UI in the chat to get started</p>
                </div>
              ) : (
                <textarea
                  className="code-textarea"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                />
              )}
            </div>
          ) : (
            <div className="preview-section">
              {!code ? (
                <div className="empty-state">
                  <Eye size={48} />
                  <h3>No preview available</h3>
                  <p>Generate some UI to see the live preview</p>
                </div>
              ) : (
                <div className="preview-container">
                  <LiveProvider
                    key={previewKey}
                    code={getExecutableCode(code)}
                    scope={{ 
                      Button,
                      Card,
                      Input,
                      Table,
                      Modal,
                      Sidebar,
                      Navbar,
                      Chart,
                      useState,
                      React
                    }}
                    noInline={true}
                  >
                    <div className="live-preview-wrapper">
                      <LivePreview />
                    </div>
                    <LiveError className="preview-error-message" />
                  </LiveProvider>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <footer className="status-bar">
        <div className="status-left">
          <span className="status-dot"></span>
          <span>Ready</span>
          {loading && <span className="status-generating">• Generating...</span>}
        </div>
        <div className="status-right">
          <span>Groq (Llama 3.3 70B)</span>
          <span className="separator">•</span>
          <span>MongoDB Atlas</span>
          <span className="separator">•</span>
          <span>FastAPI</span>
          {versions.length > 0 && (
            <>
              <span className="separator">•</span>
              <span>{versions.length} version{versions.length > 1 ? 's' : ''}</span>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;