# 🎨 AI UI Generator - Frontend

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit: `http://localhost:5173`

## 📦 What's Included

- **React 18** - Modern React with hooks
- **Vite** - Lightning fast dev server
- **Tailwind CSS** - Utility-first CSS
- **react-live** - Live code preview
- **lucide-react** - Beautiful icons
- **axios** - HTTP client

## 🎯 Features

✅ Live Preview with react-live
✅ 8 Deterministic Components
✅ Dark Theme UI
✅ Version History
✅ AI Explanations
✅ Code Editor
✅ Tab System

## 📁 Structure

```
frontend/
├── src/
│   ├── App.jsx           # Main application
│   ├── App.css           # Styles
│   ├── index.css         # Global styles + Tailwind
│   ├── main.jsx          # Entry point
│   └── library/
│       └── index.js      # 8 Fixed Components
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🔧 Configuration

### Environment Variables

Create `.env` file:
```
VITE_API_URL=http://localhost:8000
```

### Backend

Make sure backend is running on port 8000:
```bash
cd backend
python main.py
```

## 🎨 Component Library

8 fixed, deterministic components:

1. **Button** - 4 variants, 3 sizes
2. **Card** - Title, subtitle, children
3. **Input** - Form inputs with labels
4. **Table** - Data tables
5. **Modal** - Overlay dialogs
6. **Sidebar** - Navigation sidebar
7. **Navbar** - Top navigation
8. **Chart** - Bar charts

## 🧪 Testing

Try these prompts:

1. "Create a card with a button"
2. "Build a login form with email and password"
3. "Make a dashboard with sidebar and navbar"
4. "Create a data table with user information"
5. "Design a modal with a form"

## 🐛 Troubleshooting

### Port already in use
```bash
# Kill process on port 5173
npx kill-port 5173
```

### Dependencies not installing
```bash
rm -rf node_modules package-lock.json
npm install
```

### Tailwind not working
```bash
npm install -D tailwindcss autoprefixer postcss
```

### Preview not showing
Make sure:
- Backend is running
- `/src/library/index.js` exists
- All 8 components are exported

## 📚 Learn More

- [React](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [react-live](https://github.com/FormidableLabs/react-live)

## 🎉 Ready!

Your frontend is now ready to generate and preview UIs! 🚀
