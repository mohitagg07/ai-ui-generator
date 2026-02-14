# Architecture Documentation

## System Overview

The AI UI Generator is a **multi-agent system** that converts natural language descriptions into working UI code using a **fixed, deterministic component library**.

```
┌─────────────────────────────────────────────────────────┐
│                    User Interface                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │   Chat   │  │   Code   │  │   Live Preview       │  │
│  │  Panel   │  │  Editor  │  │                      │  │
│  └─────┬────┘  └─────┬────┘  └──────────┬───────────┘  │
└────────┼─────────────┼──────────────────┼──────────────┘
         │             │                  │
         ▼             ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                  Frontend (React)                        │
│  • State Management (Context)                           │
│  • Version History                                       │
│  • Live Preview (iframe sandbox)                        │
└─────────────────┬───────────────────────────────────────┘
                  │ HTTP/JSON
                  ▼
┌─────────────────────────────────────────────────────────┐
│              Backend (FastAPI)                           │
│  ┌───────────────────────────────────────────────────┐  │
│  │           3-Agent Pipeline                         │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐       │  │
│  │  │ Planner  │→ │Generator │→ │Explainer │       │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘       │  │
│  └───────┼─────────────┼─────────────┼─────────────┘  │
│          ▼             ▼             ▼                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │          Component Registry                       │  │
│  │  • Whitelist Enforcement                         │  │
│  │  • Validation                                    │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────┐
│         Anthropic Claude API (Sonnet 4.5)               │
└─────────────────────────────────────────────────────────┘
```


## Core Components

### 1. Frontend Architecture

#### Component Structure
```
frontend/src/
├── components/          # UI components
│   ├── ChatPanel.jsx   # User input & chat interface
│   ├── CodeEditor.jsx  # Code display & editing
│   ├── LivePreview.jsx # Iframe-based preview
│   └── VersionHistory.jsx  # Version rollback
├── library/            # Fixed component library
│   ├── Button.jsx      # 8 deterministic components
│   ├── Card.jsx
│   ├── Input.jsx
│   ├── Table.jsx
│   ├── Modal.jsx
│   ├── Sidebar.jsx
│   ├── Navbar.jsx
│   └── Chart.jsx
├── context/
│   └── AppContext.jsx  # Global state management
└── App.jsx            # Main application
```

#### State Management

Uses React Context for global state:

```javascript
{
  code: string,              // Current generated code
  explanation: string,       // AI explanation
  plan: object,             // Generation plan
  versions: array,          // History of generations
  currentVersionId: string, // Active version
  isGenerating: boolean,    // Loading state
  error: string | null      // Error messages
}
```

#### Preview System

The LivePreview component uses an **iframe sandbox** for safe code execution:

1. Injects component library definitions
2. Loads React and dependencies via CDN
3. Executes generated code in isolated context
4. Handles errors gracefully
5. Updates on code changes

**Security**: Sandbox prevents access to parent window, localStorage, and other sensitive APIs.

### 2. Backend Architecture

#### Agent Pipeline

**Step 1: Planner Agent**
- **Input**: User's natural language request + optional current code
- **Process**: 
  - Parses user intent
  - Selects appropriate components from whitelist
  - Designs layout structure
  - Creates reasoning
- **Output**: Structured JSON plan

```python
{
  "intent_summary": "User wants a dashboard",
  "components_needed": ["Navbar", "Sidebar", "Card"],
  "layout_structure": {...},
  "reasoning": "Explanation of choices"
}
```

**Step 2: Generator Agent**
- **Input**: Structured plan + optional current code
- **Process**:
  - Converts plan to React JSX code
  - Uses only whitelisted components
  - Ensures proper imports and exports
  - Handles state management
- **Output**: Complete React component code

**Step 3: Explainer Agent**
- **Input**: User request + plan + generated code
- **Process**:
  - Analyzes decisions made
  - Creates human-readable explanation
  - References specific component choices
  - Notes any tradeoffs
- **Output**: Markdown-formatted explanation

#### Validation Pipeline

Every generated code passes through:

1. **Component Whitelist Check**: Only approved components allowed
2. **Pattern Validation**: No inline styles, eval(), etc.
3. **Structure Validation**: Proper imports, exports, JSX balance
4. **Safety Check**: No dangerous patterns (XSS, injection, etc.)

```python
def validate_code(code: str) -> (bool, list[str]):
    errors = []
    
    # Component usage validation
    # Dangerous pattern detection
    # Structure validation
    # JSX balance check
    
    return is_valid, errors
```

### 3. Component Registry

The **source of truth** for all allowed components:

```python
ALLOWED_COMPONENTS = {
    "Button": {
        "props": ["variant", "size", "onClick", ...],
        "variants": ["primary", "secondary", "danger", "ghost"],
        "description": "Interactive button"
    },
    # ... 7 more components
}
```

**Enforcement Points**:
1. Backend validation before returning code
2. Frontend component library exports
3. Preview iframe component definitions

### 4. API Design

#### Main Endpoint: `/api/generate`

**Request**:
```json
{
  "user_request": "Create a dashboard",
  "current_code": "...",  // Optional for iteration
  "session_id": "default"
}
```

**Response**:
```json
{
  "success": true,
  "code": "import { Button, Card } from './library'...",
  "explanation": "I created a dashboard using...",
  "plan": {...},
  "validation": {
    "is_valid": true,
    "errors": []
  },
  "version_id": "v_20250212_143022_123456",
  "timestamp": "2025-02-12T14:30:22",
  "diff_summary": {...}  // If iteration
}
```

#### Supporting Endpoints

- `GET /api/versions/{session_id}`: List version history
- `GET /api/version/{session_id}/{version_id}`: Get specific version
- `GET /api/components`: Get component schema
- `POST /api/validate`: Validate code without generation
- `GET /health`: Health check

## Key Design Decisions

### 1. Why Multi-Agent Instead of Single LLM Call?

**Separation of Concerns**: Each agent has a specific, focused responsibility:
- Planner: Intent understanding & component selection
- Generator: Code synthesis
- Explainer: Communication & transparency

**Benefits**:
- Better prompt engineering for each task
- Easier debugging (know which stage failed)
- Modularity (can swap/improve individual agents)
- Clearer reasoning chain

**Tradeoff**: More API calls (3 per generation) vs better quality

### 2. Why Fixed Component Library?

**Determinism**: Same request always produces same component choices

**Benefits**:
- Predictable outputs
- No style drift
- Easier validation
- Professional consistency
- Prevents AI from "inventing" components

**Tradeoff**: Less flexibility vs more reliability

### 3. Why Iframe for Preview?

**Isolation**: Generated code runs in sandbox, can't access main app

**Benefits**:
- Security (no XSS, no localStorage access)
- Clean slate for each preview
- Real React execution
- Full component rendering

**Tradeoff**: Requires CDN dependencies, can't access parent window

### 4. Why Version History in Frontend?

**Performance**: No database needed for POC

**Benefits**:
- Instant rollback
- Persists in localStorage
- No server dependency
- Simple implementation

**Tradeoff**: Per-device storage vs cross-device sync

## Data Flow

### Generation Flow

```
1. User enters request in Chat Panel
   ↓
2. Frontend sends POST to /api/generate
   ↓
3. Backend sanitizes input
   ↓
4. Planner Agent analyzes & creates plan
   ↓
5. Generator Agent produces code from plan
   ↓
6. Validator checks code safety
   ↓
7. Explainer Agent generates explanation
   ↓
8. Backend saves version & returns response
   ↓
9. Frontend updates state
   ↓
10. Code Editor shows code
    ↓
11. Preview iframe renders UI
    ↓
12. Version added to history
```

### Iteration Flow

```
1. User enters modification request
   ↓
2. Frontend includes current_code in request
   ↓
3. Planner gets both request & current code
   ↓
4. Planner creates modification plan
   ↓
5. Generator makes surgical edits
   ↓
6. Diff utility compares old vs new
   ↓
7. Explainer describes changes
   ↓
8. Frontend receives updated code + diff
   ↓
9. UI updates with preserved structure
```

## Security Model

### Input Sanitization

```python
def sanitize_user_input(input: str) -> str:
    # Remove prompt injection patterns
    # Limit length
    # Strip dangerous characters
    return sanitized
```

### Code Validation Layers

1. **Whitelist**: Only approved components
2. **Blacklist**: No eval(), Function(), etc.
3. **Pattern Matching**: No inline styles, arbitrary classes
4. **Structural**: Valid imports, exports, JSX

### Preview Sandbox

Iframe with:
- `sandbox="allow-scripts"` only
- No access to parent window
- No localStorage/sessionStorage
- No form submission
- No top-level navigation

### API Security

- CORS configuration
- Rate limiting (can be added)
- API key stored in environment variables
- No user-provided API keys accepted

## Performance Considerations

### Frontend

- **Code Splitting**: Main app vs preview iframe
- **Lazy Loading**: Components loaded on demand
- **Memoization**: React.memo for heavy components
- **LocalStorage**: Version history cached locally

### Backend

- **Async/Await**: Non-blocking API calls
- **Connection Pooling**: Reuse HTTP connections
- **Caching**: Component schema cached in memory
- **Fast Validation**: Regex-based checks

### API Efficiency

- **Streaming**: Can be added for real-time updates
- **Batching**: Could batch multiple generations
- **Compression**: Gzip enabled on responses

## Extensibility

### Adding New Components

1. Create component in `frontend/src/library/`
2. Add to `ALLOWED_COMPONENTS` in `backend/components/registry.py`
3. Add to library exports
4. Update documentation
5. Test validation

### Adding New Agents

1. Create agent file in `backend/agents/`
2. Define system prompt
3. Implement agent class
4. Integrate into pipeline in `main.py`
5. Update API response structure

### Custom Validation Rules

Add to `backend/utils/validator.py`:
```python
def validate_custom_rule(code: str) -> bool:
    # Your validation logic
    return is_valid
```

## Testing Strategy

### Unit Tests (Recommended)

- **Frontend**: Jest + React Testing Library
- **Backend**: Pytest

### Integration Tests

- Full pipeline: Request → Response
- Agent coordination
- Validation enforcement

### E2E Tests

- Playwright/Cypress
- Full user workflows
- Version management
- Error handling

## Monitoring & Debugging

### Logging Points

1. **User Request**: Log sanitized input
2. **Agent Calls**: Log each agent invocation
3. **Validation**: Log failed validations
4. **Errors**: Log exceptions with stack traces

### Debug Mode

Set `DEBUG=true` in environment to:
- Verbose logging
- Include prompts in responses
- Skip some validations
- Add timing metrics

## Known Limitations

1. **Component Count**: Limited to 8 components
2. **Styling**: No custom styles allowed
3. **Data**: No real API integration in preview
4. **Collaboration**: Single-user only
5. **Persistence**: Local storage only
6. **Complexity**: Large UIs may hit token limits

## Future Enhancements

### High Priority
- Streaming responses for real-time updates
- Diff view with syntax highlighting
- Component prop validation
- Better error messages
- Undo/redo beyond version history

### Medium Priority
- User authentication
- Database persistence
- Collaborative editing
- Export to CodeSandbox/StackBlitz
- Template library

### Nice to Have
- Custom component upload
- Theme customization
- A11y scoring
- Performance metrics
- AI model selection

## Conclusion

This architecture balances:
- **Determinism** vs Flexibility
- **Security** vs Functionality
- **Simplicity** vs Features
- **Speed** vs Quality

The multi-agent design with fixed components ensures predictable, safe, and explainable UI generation while maintaining professional quality.
