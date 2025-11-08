# Maison Du Loupe - Client

Frontend application for Maison Du Loupe Restaurant.

## Features

- 🍽️ Browse restaurant menu
- 🛒 Shopping cart functionality
- 📦 Order management
- 📅 Table reservations
- 👤 User authentication & profile management
- 📱 Fully responsive design
- 🎨 Modern UI with animations

## Tech Stack

- React 18
- React Router DOM
- Axios
- React Toastify
- React Icons
- date-fns

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## Environment Variables

Create a `.env` file in the root directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (irreversible)

## Project Structure
```
src/
├── components/     # Reusable components
├── context/        # React Context (Auth, Cart)
├── pages/          # Page components
├── styles/         # CSS files
├── utils/          # Utility functions (API)
├── App.js          # Main App component
└── index.js        # Entry point
```

## License
UnitBV