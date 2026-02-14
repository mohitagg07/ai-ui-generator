# 🚀 Quick Start Guide

Get the AI UI Generator running in 5 minutes!

## Prerequisites

- Python 3.10 or higher
- Node.js 18 or higher
- Anthropic API Key ([Get one here](https://console.anthropic.com/))

## Step-by-Step Setup

### 1. Clone or Extract the Project

```bash
cd ai-ui-generator
```

### 2. Run the Setup Script (Recommended)

```bash
chmod +x setup.sh
./setup.sh
```

This will:
- Create Python virtual environment
- Install all backend dependencies
- Install all frontend dependencies
- Create .env files from templates

### 3. Add Your API Key

Edit `backend/.env`:
```bash
ANTHROPIC_API_KEY=your_actual_api_key_here
```

### 4. Start the Backend

```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python main.py
```

You should see:
```
🚀 Server starting on http://localhost:8000
```

### 5. Start the Frontend (New Terminal)

```bash
cd frontend
npm run dev
```

You should see:
```
VITE ready in XXX ms
Local: http://localhost:5173
```

### 6. Open Your Browser

Visit: `http://localhost:5173`

## First Steps

### Try These Example Prompts

1. **Simple Dashboard**:
   ```
   Create a dashboard with a navbar, sidebar, and a card showing user statistics
   ```

2. **Login Form**:
   ```
   Make a login form with email and password inputs and a submit button
   ```

3. **Data Table**:
   ```
   Build a table showing users with columns for name, email, and role
   ```

4. **Interactive Modal**:
   ```
   Add a modal that opens when clicking a button
   ```

5. **Charts**:
   ```
   Create a card with a bar chart showing monthly revenue
   ```

### How It Works

1. **Type your request** in the chat panel on the left
2. **Watch the AI** process it through 3 stages:
   - 🧠 Planner: Decides which components to use
   - ⚙️ Generator: Creates the React code
   - 💡 Explainer: Explains the decisions
3. **See the code** in the middle panel (you can edit it!)
4. **View the preview** on the right (live updates!)
5. **Iterate**: Ask for changes like "make it more minimal" or "add a chart"

### Version History

- Every generation is automatically saved
- Click any version in the history panel to restore it
- Great for exploring different variations!

## Manual Setup (Alternative)

If the setup script doesn't work, follow these steps:

### Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate (Linux/Mac)
source venv/bin/activate
# OR on Windows
venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn anthropic python-dotenv pydantic

# Create .env file
echo "ANTHROPIC_API_KEY=your_key_here" > .env
echo "PORT=8000" >> .env

# Start server
python main.py
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:8000" > .env

# Start development server
npm run dev
```

## Troubleshooting

### "Module not found" errors

**Backend:**
```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### "Connection refused" errors

1. Make sure backend is running on port 8000
2. Check that `VITE_API_URL` in frontend/.env matches backend URL
3. Try: `curl http://localhost:8000/health`

### "Invalid API key" errors

1. Check that your API key is correctly set in `backend/.env`
2. Remove any quotes around the key
3. Restart the backend server after changing .env

### Port already in use

**Backend (port 8000):**
```bash
# Linux/Mac
lsof -ti:8000 | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Frontend (port 5173):**
```bash
# Linux/Mac
lsof -ti:5173 | xargs kill -9

# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

## Testing the System

### Test 1: Basic Generation
```
Create a simple card with a title and button
```

Expected: Card with title and button appears in preview

### Test 2: Iteration
```
Add a navbar above the card
```

Expected: Navbar added, card preserved

### Test 3: Complex UI
```
Create a dashboard with sidebar navigation, top navbar, and 3 cards showing stats
```

Expected: Full dashboard layout with all components

### Test 4: Components
Try each component:
- Button: "Create a page with different button variants"
- Card: "Make 3 cards with different content"
- Input: "Create a form with text, email, and password inputs"
- Table: "Show a table of users"
- Modal: "Add a modal that opens on button click"
- Sidebar: "Create a sidebar with menu items"
- Navbar: "Make a navbar with links"
- Chart: "Show a bar chart with sample data"

## Next Steps

1. **Read the README.md** for architecture details
2. **Check DEPLOYMENT.md** for production deployment
3. **Explore the code** to understand the agent system
4. **Customize components** in `frontend/src/library/`
5. **Modify prompts** in `backend/agents/` for different behaviors

## Common Questions

**Q: Can I add custom components?**
A: Not in the current version - it's designed to use only the 8 fixed components for determinism.

**Q: Can I use a different AI model?**
A: Yes, modify the model name in `backend/agents/*.py`

**Q: How do I export the generated code?**
A: Click the "Copy" button in the code editor to copy to clipboard

**Q: Can multiple people use this at once?**
A: Currently it's single-user. For multi-user, you'd need to implement sessions and authentication.

**Q: Is there a limit to API calls?**
A: Subject to your Anthropic API rate limits. Each generation uses 3 API calls (planner, generator, explainer).

## Getting Help

If you encounter issues:

1. Check the console for errors (F12 in browser)
2. Check backend logs in the terminal
3. Verify all environment variables are set
4. Ensure all dependencies are installed
5. Try the manual setup steps

## What's Next?

Now that you have it running:

1. Try different UI descriptions
2. Test iterative modifications
3. Explore the version history
4. Look at the generated code
5. Experiment with the component library

Happy building! 🎉
