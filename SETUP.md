# Setup Instructions

## Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

## Installation Steps

1. **Navigate to the project directory:**
   ```bash
   cd "D:\POT-REDEVELOPMENT-UI\Frontend Engineer\user-dashboard"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   Navigate to `http://localhost:4200/`

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/user-dashboard` directory.

## Project Features

✅ **Lazy Loading:**
- UserFormComponent is lazy-loaded when the "Add User" button is clicked
- Chart.js library is dynamically imported when the dashboard initializes

✅ **State Management:**
- RxJS BehaviorSubject manages user data
- Real-time updates to table and chart

✅ **Features:**
- User table with pagination
- Search and filter functionality
- Chart.js pie chart with role distribution
- Form validation
- Loading indicators
- Responsive design

## Troubleshooting

If you encounter any issues:

1. **Clear node_modules and reinstall:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Clear Angular cache:**
   ```bash
   rm -rf .angular
   ```

3. **Check Node.js version:**
   ```bash
   node --version
   ```
   Should be v18 or higher.

