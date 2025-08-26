# ReuniteU - Lost and Found Platform

A simple geo-tagged lost and found platform built with React frontend and Flask backend.

## Project Structure

```
reunite-u/
├── backend/                 # Flask API backend
│   ├── venv/               # Python virtual environment
│   ├── app.py              # Main Flask application
│   ├── requirements.txt    # Python dependencies
│   └── .gitignore         # Backend gitignore
├── frontend/               # React frontend
│   ├── public/            # Static files
│   ├── src/               # React source code
│   ├── package.json       # Node.js dependencies
│   └── node_modules/      # Installed packages
└── README.md              # This file
```

## Dependencies Installed

### Backend (Flask)
- Flask==2.3.3
- Flask-CORS==4.0.0
- Werkzeug==2.3.7

### Frontend (React)
- React 18.2.0
- Axios 1.3.4
- React Testing Library
- Web Vitals

## Getting Started

### Backend Setup
```bash
cd backend
source venv/bin/activate  # Activate virtual environment
python app.py             # Start Flask server (when implemented)
```

### Frontend Setup
```bash
cd frontend
npm start                 # Start React development server
```

## Next Steps

The project structure is now set up. The next tasks will implement:
1. Database schema and basic Flask app
2. Backend API endpoints
3. Photo upload functionality
4. React components and Google Maps integration