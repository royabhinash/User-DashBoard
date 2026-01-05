# User Dashboard - Angular 17 Application

A modern Angular 17 application featuring a user dashboard with dynamic user management, real-time chart updates, and lazy-loaded components.

## Features

- ✅ **User Dashboard** with table and Chart.js pie chart
- ✅ **Lazy-loaded User Form** modal component
- ✅ **Dynamic Chart.js** loading
- ✅ **RxJS State Management** using BehaviorSubject
- ✅ **Real-time Updates** for table and chart
- ✅ **Form Validation** with reactive forms
- ✅ **Pagination** for user table
- ✅ **Search & Filter** functionality
- ✅ **Loading Indicators** and smooth transitions
- ✅ **Responsive Design** with custom theme

## Design Theme

- Primary Color: `#1c4980`
- Secondary Color: `#383838`
- Button/Input Height: `48px`

## Installation

1. Navigate to the project directory:
```bash
cd "D:\POT-REDEVELOPMENT-UI\Frontend Engineer\user-dashboard"
```

2. Install dependencies:
```bash
npm install
```

## Development

Run the development server:
```bash
npm start
```

Navigate to `http://localhost:4200/` in your browser.

## Build

Build for production:
```bash
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── user-dashboard/     # Main dashboard component
│   │   └── user-form/          # Lazy-loaded form component
│   ├── models/
│   │   └── user.model.ts       # User interface
│   ├── services/
│   │   └── user.service.ts     # RxJS state management
│   ├── app.component.ts
│   └── app.routes.ts
├── index.html
├── main.ts
└── styles.css
```

## Key Technologies

- **Angular 17** - Latest Angular framework
- **Chart.js** - For pie chart visualization
- **RxJS** - Reactive state management
- **TypeScript** - Type-safe development

## Features Breakdown

### 1. User Dashboard Component
- Displays user table with Name, Email, and Role columns
- Shows Chart.js pie chart with role distribution
- Includes search and filter functionality
- Pagination support

### 2. Lazy-loaded User Form
- Modal popup form
- Form validation (name, email, role)
- Lazy-loaded only when "Add User" button is clicked

### 3. Chart.js Integration
- Dynamically loaded Chart.js library
- Real-time updates when users are added
- Pie chart showing Admin, Editor, Viewer distribution

### 4. RxJS State Management
- BehaviorSubject for user data
- Observable streams for reactive updates
- Automatic UI updates on data changes

## Acceptance Criteria Met

✅ User Table with Name, Email, Role columns  
✅ Dynamic pie chart showing role distribution  
✅ Modal popup with lazy loading  
✅ Form validation for all fields  
✅ Lazy loading for UserFormComponent and Chart.js  
✅ RxJS BehaviorSubject for state management  
✅ Real-time updates to table and chart  
✅ No console errors  
✅ Custom design theme applied  

## Bonus Features

✅ Pagination for user table  
✅ Search and filter functionality  
✅ Loading indicators  
✅ Smooth transitions and animations  

