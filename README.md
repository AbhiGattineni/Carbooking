# Car Booking App

A modern, clean React.js car booking application with Firebase Authentication and Firestore database integration. Built with Tailwind CSS for a professional, responsive UI/UX.

## Features

- 🚗 **Browse Available Cars** - View all available cars with filters and search
- 📅 **Flexible 12-Hour Booking** - Select any start time, automatically books for 12 hours
- 🔒 **Smart Time Blocking** - Prevents overlapping bookings automatically
- 📸 **License Upload** - Upload or capture driving license (front & back) with camera support
- 💳 **Payment Integration** - Payment page with bill summary (PhonePe integration ready)
- ✅ **Booking Confirmation** - Success page with booking details
- 👤 **User Profile** - Profile management with edit functionality1
- 🔐 **Firebase Auth** - Secure authentication with email/password and Google Sign-In
- 💾 **Firestore Database** - User data stored securely in Firestore
- 🎨 **Modern UI/UX** - Clean, professional design with Tailwind CSS
- 📱 **Fully Responsive** - Works seamlessly on all devices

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
  │   ├── common/          # Reusable components
  │   │   ├── Button.js
  │   │   ├── Loading.js
  │   │   ├── Card.js
  │   │   ├── Input.js
  │   │   ├── Modal.js
  │   │   └── index.js
  │   └── LicenseUpload.js # License upload component
  ├── pages/               # Page components
  │   ├── Home.js          # Car listing page
  │   ├── Login.js         # Login page
  │   ├── Register.js      # Registration page
  │   ├── Profile.js       # User profile page
  │   ├── CarDetails.js    # Car details and booking form
  │   ├── Payment.js       # Payment page
  │   └── Success.js       # Booking success page
  ├── data/                # Static data
  │   └── carsData.js      # Cars and bookings data
  ├── firebase/            # Firebase configuration
  │   ├── config.js
  │   ├── auth.js
  │   └── firestore.js
  ├── context/            # React Context
  │   └── AuthContext.js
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

1. **Register** - Create a new account with email/password or Google Sign-In
2. **Login** - Sign in with email/password or Google account
3. **Browse Cars** - View available cars with search and filters
4. **Book a Car** - Select a car, choose date and start time (12-hour booking)
5. **Payment** - Review booking summary and proceed to payment
6. **Upload License** - After confirmation, upload driving license
7. **Profile** - Manage your account information (synced with Firestore)

### Booking System

- **Flexible Timing**: Choose any start time
- **12-Hour Duration**: Automatically calculated from start time
- **Smart Blocking**: System prevents overlapping bookings
- **Visual Feedback**: Shows already booked time ranges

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

## Static Data

The app currently uses static data from `src/data/carsData.js`. This represents the database structure for future Firestore implementation:

- **Cars Data**: Car details, pricing, features, availability
- **Bookings Data**: Existing bookings for time blocking
- **Helper Functions**: Time slot availability checking

## Future Enhancements

- [ ] Firebase Firestore integration for real-time data
- [ ] Google Sign-In integration
- [ ] Admin panel for car management
- [ ] PhonePe payment gateway integration
- [ ] Email notifications
- [ ] Booking history
- [ ] Advanced time picker with visual blocking
- [ ] Receipt PDF generation
- [ ] Reviews and ratings system

## Design Philosophy

- **Clean & Simple**: Minimalist design focused on usability
- **Professional**: Business-ready UI/UX
- **Responsive**: Mobile-first approach
- **Accessible**: Proper contrast and keyboard navigation
- **Blue Color Palette**: Professional and trustworthy appearance

## License

ISC
