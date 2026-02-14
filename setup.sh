#!/bin/bash

echo "╔════════════════════════════════════════════════════════════╗"
echo "║    AI UI Generator v2.0 - Enhanced Setup Script           ║"
echo "║    Powered by Groq AI + MongoDB Atlas                      ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check prerequisites
echo "🔍 Checking prerequisites..."
command -v python3 >/dev/null 2>&1 || { echo "❌ Python 3 required"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "❌ Node.js required"; exit 1; }
echo "✅ Prerequisites OK"
echo ""

# Setup Backend
echo "🔧 Setting up backend..."
cd backend || exit 1

if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

source venv/bin/activate
pip install -q -r requirements.txt

echo "✅ Backend dependencies installed"
echo ""

# Setup Frontend  
echo "🔧 Setting up frontend..."
cd ../frontend || exit 1
npm install --silent

echo "✅ Frontend dependencies installed"
echo ""

# Final instructions
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                    Setup Complete! 🎉                      ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "📝 Environment files are already configured with:"
echo "   • Groq API Key"
echo "   • MongoDB Atlas connection"
echo ""
echo "🚀 To start the application:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  python main.py"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "Then visit: http://localhost:5173"
echo ""
echo "🌟 Features:"
echo "  ⚡ Groq AI (10x faster than OpenAI)"
echo "  💾 MongoDB Atlas (cloud persistence)"
echo "  🎨 Beautiful modern UI"
echo "  📊 Usage analytics"
echo ""
