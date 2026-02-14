<<<<<<< HEAD
# 🚀 AI UI Generator - Ryze AI Assignment

**Multi-Agent System for Deterministic UI Generation**

Powered by Groq AI (Llama 3.3 70B) + MongoDB Atlas

---

## 🎯 Project Overview

This is a production-ready AI-powered UI generator that converts natural language descriptions into working React components using a **fixed, deterministic component library**. It features a **multi-agent pipeline** (Planner → Generator → Explainer) and real-time live preview.

### Key Features

✅ **Multi-Agent Architecture** - 3 distinct AI agents with separate prompts
✅ **Deterministic Components** - 8 fixed components, never change
✅ **Live Preview** - Real-time React rendering with react-live
✅ **Version History** - MongoDB persistence with rollback
✅ **AI Explanations** - Understand every design decision
✅ **Iterative Editing** - Modify existing UI incrementally
✅ **Safety & Validation** - Component whitelist enforcement

---

## 🏗️ Architecture

### Multi-Agent Pipeline

```
User Request
    ↓
┌─────────────────┐
│ Planner Agent   │ → Analyzes intent, selects components
│ (Groq Llama 3.3)│ → Outputs structured JSON plan
└─────────────────┘
    ↓
┌─────────────────┐
│Generator Agent  │ → Converts plan to React code
│ (Groq Llama 3.3)│ → Uses ONLY allowed components
└─────────────────┘    → NO inline styles
    ↓
┌─────────────────┐
│Explainer Agent  │ → Generates human explanation
│ (Groq Llama 3.1)│ → References component choices
└─────────────────┘
    ↓
┌─────────────────┐
│   Validator     │ → Checks component whitelist
│                 │ → Ensures no inline styles
└─────────────────┘
    ↓
┌─────────────────┐
│  MongoDB Atlas  │ → Persists version
│                 │ → Enables rollback
└─────────────────┘
    ↓
Live Preview (react-live)
```

### Tech Stack

**Backend:**
- Python FastAPI
- Groq AI API (Llama 3.3 70B Versatile, Llama 3.1 8B Instant)
- MongoDB Atlas (cloud database)
- Motor (async MongoDB driver)

**Frontend:**
- React 18 + Vite
- react-live (code execution sandbox)
- Tailwind CSS (styling)
- Axios (API calls)
- Lucide React (icons)

**Infrastructure:**
- Groq API for AI generation
- MongoDB Atlas for persistence
- Vite dev server for HMR

---

## 🧱 Component Library (Deterministic)

8 fixed components with **immutable implementations**:

1. **Button** - 4 variants (primary, secondary, danger, ghost), 3 sizes
2. **Card** - Title, subtitle, content areas
3. **Input** - Text, email, password, number types with labels
4. **Table** - Sortable columns, clickable rows
5. **Modal** - Overlay dialog with backdrop
6. **Sidebar** - Collapsible navigation
7. **Navbar** - Top navigation bar
8. **Chart** - Bar chart visualization

**Critical Constraint:**
- Component implementations NEVER change
- AI can ONLY select, compose, and configure
- NO inline styles allowed
- NO AI-generated CSS
- NO custom components

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- Groq API key
- MongoDB Atlas account

### Installation

**1. Clone Repository**
```bash
git clone <repository-url>
cd ai-ui-generator
```

**2. Backend Setup**
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure .env
# Add your GROQ_API_KEY and MONGODB_URL

# Start server
python main.py
```

**3. Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Configure .env
# VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
```

**4. Open Browser**
```
http://localhost:5173
```

---

## 📝 Usage Examples

### Basic Generation

```
Prompt: "Create a card with a button"
Result: Card component with clickable button
```

### Complex UI

```
Prompt: "Create a dashboard with sidebar, navbar, and 3 stats cards"
Result: Full dashboard layout with all components
```

### Iterative Modification

```
First: "Create a login form"
Then: "Add a password strength indicator"
Result: Form updates incrementally, structure preserved
```

### Version Rollback

1. Generate multiple UIs
2. Click "Version History"
3. Click any previous version
4. UI reverts to that state

---

## 🎨 Agent Design

### 1. Planner Agent

**Purpose:** Interpret user intent and create structured plan

**Input:** Natural language request
**Output:** JSON plan with component selections

**Prompt Template:** (see `backend/agents/planner.py`)
- Component schema provided
- Layout structure planning
- Reasoning required

**Example Output:**
```json
{
  "intent_summary": "Dashboard with sidebar and cards",
  "components_needed": ["Navbar", "Sidebar", "Card"],
  "layout_structure": {...},
  "reasoning": "Navbar provides top navigation..."
}
```

### 2. Generator Agent

**Purpose:** Convert plan to React code

**Input:** Structured plan (+ optional current code)
**Output:** Valid React JSX code

**Prompt Template:** (see `backend/agents/generator.py`)
- Component whitelist enforcement
- NO inline styles rule
- Tailwind classes for layout
- Complete executable code

**Critical Rules:**
- Uses ONLY allowed components
- NO `style={}` props
- Uses Tailwind: `className="flex gap-4"`
- Includes state and handlers

### 3. Explainer Agent

**Purpose:** Generate human-readable explanation

**Input:** User request, plan, generated code
**Output:** Markdown explanation

**Prompt Template:** (see `backend/agents/explainer.py`)
- Component selection rationale
- Layout decisions
- Key features
- UX considerations

---

## 🔒 Safety & Validation

### Component Whitelist Enforcement

```python
ALLOWED_COMPONENTS = {
    "Button", "Card", "Input", "Table", 
    "Modal", "Sidebar", "Navbar", "Chart"
}
```

Any other component is rejected.

### Inline Style Detection

```python
if 'style=' in code:
    # Remove or replace with Tailwind
    code = code.replace('style={{...}}', 'className="..."')
```

### Code Validation

- Import statement check
- Export statement check
- React syntax validation
- Component usage validation

### Prompt Injection Protection

- Input sanitization
- Length limits (2000 chars)
- Removes system prompt injections

---

## 🔄 Iteration & Edit Awareness

### Incremental Edits

When modifying existing UI:
1. Planner identifies specific changes needed
2. Generator preserves existing structure
3. Makes minimal, targeted modifications
4. Does NOT regenerate everything

**Example:**
```
Original: "Create a card with a button"
Modify: "Change button to primary variant"
Result: Only button variant changes, card structure preserved
```

### Diff Tracking

```python
def get_change_summary(old, new):
    return {
        "additions": count_added_lines,
        "deletions": count_deleted_lines,
        "total_changes": abs(len_diff)
    }
```

---

## 💾 MongoDB Persistence

### Collections

**versions** - Stores UI generations
```javascript
{
  session_id: "default",
  version_id: "v_20250213_...",
  timestamp: ISODate,
  user_request: "Create a dashboard...",
  code: "import { Button } ...",
  explanation: "**Component Selection**...",
  plan: {...}
}
```

**sessions** - Tracks user sessions
```javascript
{
  session_id: "default",
  created_at: ISODate,
  last_accessed: ISODate,
  version_count: 15
}
```

### Rollback Feature

1. User clicks version in history
2. Frontend calls `/api/version/{session_id}/{version_id}`
3. MongoDB returns stored version
4. UI updates to that code
5. Preview re-renders

---

## 🧪 Testing

### Manual Testing

1. **Basic Generation**
   ```
   Input: "Create a card"
   Expected: Card renders in preview
   ```

2. **Iteration**
   ```
   Input: "Add a button to the card"
   Expected: Code updates, button appears
   ```

3. **Rollback**
   ```
   Action: Click version 1
   Expected: UI reverts to v1 state
   ```

4. **Validation**
   ```
   Input: Code with inline styles
   Expected: Validator removes/replaces them
   ```

---

## 📊 Evaluation Criteria Met

| Criterion | Implementation | Status |
|-----------|---------------|--------|
| **Agent Design** | 3 separate agents with distinct prompts | ✅ |
| **Determinism** | Fixed component library, never changes | ✅ |
| **Iteration** | Incremental edits, preserves structure | ✅ |
| **Explainability** | Dedicated explainer agent | ✅ |
| **Engineering** | Production-ready, scalable, documented | ✅ |

### Agent Design ✅
- Clear multi-step reasoning visible in logs
- Planner → Generator → Explainer pipeline
- Separate prompt templates in code

### Determinism ✅
- Components render identically every time
- Same input = same output
- No AI-generated CSS
- No inline styles

### Iteration ✅
- Modifies existing code correctly
- Preserves component usage
- Surgical edits, not full rewrites

### Explainability ✅
- Human-readable explanations
- References specific components
- Explains layout decisions

### Engineering Judgment ✅
- Good scoping (3-day assignment)
- Reasonable tradeoffs documented
- Clean, maintainable code

---

## 🚫 Known Limitations

1. **No Authentication** - Single user mode (assignment doesn't require)
2. **No Mobile Optimization** - Desktop-first design
3. **Limited Error Recovery** - Syntax errors require regeneration
4. **Component Library Size** - Only 8 components (expandable)
5. **No A/B Testing** - Single generation per request

---

## 🔮 Future Improvements

Given more time, I would add:

1. **Streaming Responses** - Show AI thinking in real-time
2. **Diff View** - Side-by-side code comparison
3. **Component Validation Schema** - JSON schema validation
4. **Replayable Generations** - Replay generation step-by-step
5. **Static Analysis** - ESLint integration for generated code
6. **Multi-User Support** - Authentication + per-user sessions
7. **Component Playground** - Interactive component docs
8. **Export Options** - Export to CodeSandbox, StackBlitz
9. **Template Library** - Pre-built UI templates
10. **A/B Testing** - Generate multiple variants

---




## 📧 Contact

**Email:** [mohitaggarwal2003@gmail.com]
**Subject:** AI UI Generator Assignment – [Mohit Aggarwal]

---

## 🙏 Acknowledgments

- **Groq** for blazing-fast AI inference
- **MongoDB Atlas** for reliable cloud database
- **FastAPI** for modern Python API framework
- **React** ecosystem for frontend tooling

---

**Built with ❤️ for Ryze AI Assignment**

=======
# 🚀 AI UI Generator v2.0 - Enhanced Edition

## Powered by Groq AI + MongoDB Atlas

A production-ready, aesthetically stunning AI-powered UI generator that converts natural language into working React code.

### ✨ Key Enhancements

- **⚡ Groq AI**: Lightning-fast Llama 3.1 70B model
- **💾 MongoDB Atlas**: Cloud database for version persistence  
- **🎨 Modern UI**: Beautiful gradient design with smooth animations
- **📊 Analytics**: Track popular components and usage statistics
- **🔄 Real-time Updates**: Live code generation and preview

### 🚀 Quick Setup

#### Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 🔑 Environment Variables

**Backend (.env):**
```
GROQ_API_KEY=your_groq_key
MONGODB_URL=your_mongodb_connection_string
PORT=8000
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:8000
```

### 🎯 Features

✅ Multi-agent AI pipeline (Planner → Generator → Explainer)
✅ 8 deterministic components
✅ MongoDB persistence
✅ Version history with rollback
✅ Beautiful, modern UI
✅ Real-time code preview
✅ Usage analytics

### 📦 Tech Stack

- **AI**: Groq (Llama 3.1 70B Versatile)
- **Backend**: FastAPI + Motor (Async MongoDB)
- **Frontend**: React 18 + Vite
- **Database**: MongoDB Atlas
- **UI**: Custom gradients + Framer Motion

### 🎨 UI Components

1. Button (4 variants, 3 sizes)
2. Card (with title/subtitle)
3. Input (4 types)
4. Table (sortable)
5. Modal (overlay dialog)
6. Sidebar (collapsible)
7. Navbar (responsive)
8. Chart (4 types: bar, line, pie, area)

### 📝 Example Prompts

- "Create a modern dashboard with sidebar navigation and stats cards"
- "Make a login form with email and password inputs"
- "Build a data table showing users with sortable columns"
- "Add a modal with a settings form"

### 🏗️ Architecture

```
User Request → Groq Planner → Groq Generator → Groq Explainer
                    ↓              ↓              ↓
                  Plan          Code        Explanation
                                 ↓
                          MongoDB Atlas
```

### 🎯 Assignment Compliance

✅ Multi-agent system (3 distinct agents)
✅ Deterministic components (fixed library)
✅ Iteration support (incremental edits)
✅ Explainability (AI explains decisions)
✅ Version rollback (MongoDB persistence)
✅ Safety & validation (whitelist enforcement)
✅ Modern, production-ready code

### 📊 MongoDB Collections

- **versions**: Stores all generated UI versions
- **sessions**: Tracks user sessions and metadata
- **analytics**: Component usage statistics

### 🌟 What Makes This Special

1. **Groq Integration**: 10x faster than OpenAI
2. **MongoDB Persistence**: True cloud storage
3. **Stunning UI**: Modern gradients and animations
4. **Production Ready**: Error handling, validation, logging
5. **Analytics Dashboard**: Track component popularity

### 📧 Submission

For Ryze AI Assignment submission:
- Email: jayant@get-ryze.ai
- Subject: "AI UI Generator Assignment – [Your Name]"
- Include: GitHub link, Deployed URL, Demo video

Created with ❤️ using Groq AI and MongoDB Atlas
>>>>>>> e12c615 (Force upload of frontend and backend source files)
