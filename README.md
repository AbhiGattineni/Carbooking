# CarBooking Platform - Multi-Tenant SaaS

A modern, multi-tenant SaaS platform for car rental businesses. Each business gets their own branded subdomain while sharing the same platform infrastructure. Built with React.js, Firebase, and Tailwind CSS.

## Features

### For Customers
- 🚗 **Browse Available Cars** - View cars with filters and search
- 📅 **Flexible Booking** - Select any start/end date and time
- 🔒 **Smart Time Blocking** - Prevents overlapping bookings automatically
- 📸 **License Upload** - Upload driving license (front & back) with camera support
- 💳 **Payment Integration** - Payment page with bill summary (PhonePe integration ready)
- ✅ **Booking Confirmation** - Success page with booking details
- 👤 **User Profile** - Profile management with edit functionality
- 📋 **Booking History** - View all past and upcoming bookings

### For Managers (Company Owners)
- 🏢 **Company Dashboard** - Overview of company stats, cars, and bookings
- ⚙️ **Company Settings** - Edit company details, toggle active/inactive status
- 🚗 **Car Management** - Add, edit, delete cars for their company
- 🚫 **Car Blocking** - Block cars for specific dates/times (for offline bookings/maintenance)
- 📅 **Booking Management** - View all company bookings, create offline bookings
- 📊 **Company Analytics** - View revenue, booking stats, car availability

### For Platform Admins
- 🌐 **Platform Dashboard** - Overview of all companies, cars, bookings
- 🏢 **Company Management** - Onboard new companies, manage existing ones
- 👥 **Manager Assignment** - Assign managers to companies
- 🚗 **Car Management** - View and manage all cars across all companies
- 📊 **Platform Analytics** - Platform-wide statistics and insights

### Technical Features
- 🔐 **Firebase Auth** - Secure authentication with email/password and Google Sign-In
- 💾 **Firestore Database** - Real-time data storage with proper data isolation
- 🎨 **Modern UI/UX** - Clean, professional design with Tailwind CSS
- 📱 **Fully Responsive** - Works seamlessly on all devices
- 🔒 **Role-Based Access Control** - Admin, Manager, and User roles with proper permissions
- 🌍 **Multi-Tenancy** - Subdomain-based tenant isolation

## Tech Stack

- **React.js** - UI framework
- **React Router** - Navigation and routing
- **Tailwind CSS** - Styling and responsive design
- **React Icons** - Icon library
- **Firebase** - Authentication and Firestore database

## Project Structure

```
src/
  ├── components/
  │   ├── common/          # Reusable components (Button, Card, Input, Loading, Modal)
  │   ├── layout/          # Layout components (AdminLayout, ManagerLayout, Navbar)
  │   ├── routes/          # Route protection (AdminRoute, ManagerRoute, ProtectedRoute)
  │   ├── modals/          # Modal components (CompanySelectModal)
  │   └── ...              # Feature components (AvailabilityCalendar, HourlyView, LicenseUpload)
  ├── pages/
  │   ├── admin/           # Admin pages (Dashboard, CompanyList, ManagerList, etc.)
  │   ├── manager/         # Manager pages (Dashboard, CarList, BookingList, CompanySettings)
  │   ├── Home.js          # Tenant-aware car listing page
  │   ├── CarDetails.js    # Car details and booking form
  │   ├── Payment.js       # Payment page (creates booking in Firestore)
  │   ├── BookingHistory.js # User booking history
  │   └── ...              # Other pages (Login, Register, Profile, etc.)
  ├── firebase/            # Firebase functions
  │   ├── companies.js     # Company CRUD operations
  │   ├── cars.js          # Car CRUD + blocking functions
  │   ├── bookings.js      # Booking CRUD operations
  │   ├── users.js         # User/Manager management
  │   └── ...              # Other Firebase utilities
  ├── context/            # React Context
  │   ├── AuthContext.js   # Authentication and role management
  │   └── TenantContext.js # Multi-tenant company context
  ├── data/               # Static data and utilities
  │   └── carsData.js      # Helper functions for date/time calculations
  ├── App.js              # Main app component with routing
  └── index.js            # Entry point
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update the `.env` file with your Firebase credentials:
   ```env
   REACT_APP_FIREBASE_API_KEY=your-api-key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your-project-id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
   REACT_APP_FIREBASE_APP_ID=your-app-id
   ```

### 3. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable **"Email/Password"** provider
   - Enable **"Google"** provider (add your support email)
4. Enable Firestore:
   - Go to Firestore Database
   - Create database in **test mode** (for development)
   - Set up security rules (see below)
5. Get your Firebase config:
   - Go to Project Settings > General
   - Scroll down to "Your apps"
   - Click on the web icon (</>) to add a web app
   - Copy the configuration values to your `.env` file

### 4. Firestore Security Rules

Update your Firestore security rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - users can read/write their own data
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Bookings collection - users can read/write their own bookings
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### 5. Run the Application

```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## Usage

### User Flow

1. **Select Company** - Choose a company from the main site or visit company subdomain
2. **Register/Login** - Create account or sign in with email/password or Google
3. **Browse Cars** - View company's available cars with search and filters
4. **Book a Car** - Select car, choose from/to date and time
5. **Payment** - Review booking summary and proceed to payment
6. **Upload License** - After confirmation, upload driving license
7. **View Bookings** - Check booking history in profile section

### Manager Flow

1. **Admin Assigns Manager** - Admin assigns user as manager to a company
2. **Manager Login** - Manager logs in with their credentials
3. **Access Dashboard** - Navigate to `/manager` to see company dashboard
4. **Manage Company** - Edit company settings, toggle active/inactive status
5. **Manage Cars** - Add, edit, delete cars, block cars for dates/times
6. **Manage Bookings** - View bookings, create offline bookings, update status

### Admin Flow

1. **Admin Login** - Login with admin email (anddhensoftware@gmail.com)
2. **Access Dashboard** - Navigate to `/admin` to see platform dashboard
3. **Onboard Companies** - Create new companies with all details
4. **Assign Managers** - Assign users as managers to companies
5. **Manage Platform** - View all companies, cars, bookings across platform

### Booking System

- **Flexible Timing**: Choose any start and end date/time
- **Duration Calculation**: Automatically calculates hours and pricing
- **Smart Blocking**: Prevents overlapping bookings and respects car blocks
- **Offline Bookings**: Managers can create bookings for walk-ins/phone bookings
- **Car Blocking**: Managers can block cars for maintenance or offline bookings
- **Visual Feedback**: Shows already booked and blocked time ranges

## Environment Variables

All environment variables must be prefixed with `REACT_APP_` for Create React App:

| Variable | Description |
|----------|-------------|
| `REACT_APP_FIREBASE_API_KEY` | Firebase API Key |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `REACT_APP_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID |
| `REACT_APP_FIREBASE_APP_ID` | Firebase App ID |

⚠️ **Important**: Never commit your `.env` file to version control. Always use `.env.example` as a template.

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner

## Database Collections

The platform uses Firebase Firestore with the following collections:

- **companies** - Business/tenant data
- **users** - All users (admin, manager, customer) with roles
- **cars** - Cars linked to companies
- **bookings** - Bookings linked to company, car, and user
- **carBlocks** - Car blocking records for offline bookings/maintenance

## Key Features Implemented

- ✅ Multi-tenant architecture with subdomain support
- ✅ Role-based access control (Admin, Manager, User)
- ✅ Company onboarding and management
- ✅ Manager dashboard with full company control
- ✅ Car management with blocking functionality
- ✅ Booking system with Firestore integration
- ✅ Offline booking creation by managers
- ✅ Company settings management
- ✅ Firebase Authentication and Firestore database
- ✅ Firebase Storage for images

## Future Enhancements

- [ ] PhonePe payment gateway integration
- [ ] Email notifications (booking confirmation, reminders)
- [ ] SMS notifications
- [ ] Invoice/Receipt PDF generation
- [ ] Customer reviews and ratings system
- [ ] Advanced analytics and reporting
- [ ] Mobile app (React Native)
- [ ] Driver management module
- [ ] Vehicle tracking (GPS)

## Documentation

- **[PLATFORM_IMPLEMENTATION_PLAN.md](./PLATFORM_IMPLEMENTATION_PLAN.md)** - Complete implementation reference
- **[TESTING_WORKFLOWS.md](./TESTING_WORKFLOWS.md)** - Testing checklist and QA workflows
- **[FIREBASE_SETUP.md](./FIREBASE_SETUP.md)** - Firebase configuration guide

## Design Philosophy

- **Clean & Simple**: Minimalist design focused on usability
- **Professional**: Business-ready UI/UX
- **Responsive**: Mobile-first approach
- **Accessible**: Proper contrast and keyboard navigation
- **Multi-Tenant**: Each company gets branded experience
- **Role-Based**: Different interfaces for Admin, Manager, and Users

## License

ISC
