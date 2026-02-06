# Firebase Setup Guide

## Prerequisites
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login to Firebase: `firebase login`

## Initial Setup

### 1. Create Firestore Database
Go to the Firebase Console (https://console.firebase.google.com):
1. Select your project: `carbooking-112fd`
2. Go to **Build** > **Firestore Database**
3. Click **Create database**
4. Select **Start in test mode** (for development) or **Start in production mode**
5. Choose a Cloud Firestore location (e.g., `asia-south1` for India)

### 2. Enable Firebase Storage
1. Go to **Build** > **Storage**
2. Click **Get started**
3. Choose security rules (test mode for development)
4. Select a storage location

### 3. Deploy Security Rules
After creating the database, deploy the security rules:

```bash
# Initialize Firebase in the project (if not done)
firebase init

# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Storage rules
firebase deploy --only storage:rules

# Deploy indexes
firebase deploy --only firestore:indexes
```

### 4. Test Mode Security Rules (Development Only)
If you want to quickly test without authentication, use these temporary rules in Firebase Console:

**Firestore Rules (Temporary - Test Mode):**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**Storage Rules (Temporary - Test Mode):**
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

**⚠️ WARNING:** Replace with production rules before deployment!

## Production Security Rules
The production rules in this project (`firestore.rules` and `storage.rules`) implement proper authentication and authorization:
- Users can only read/write their own data
- Admins have full access
- Managers can manage their company's data
- Public users can read active companies and cars

## Firestore Collections

The platform uses the following Firestore collections:

- **companies** - Business/tenant data (name, slug, contact, settings)
- **users** - All users with roles (admin, manager, user)
- **cars** - Cars linked to companies
- **bookings** - Bookings linked to company, car, and user
- **carBlocks** - Car blocking records for offline bookings/maintenance

**Note:** The `carBlocks` collection is used by managers to block cars for specific dates/times. This prevents bookings during blocked periods and is separate from regular bookings.

## Environment Variables
Make sure your `.env` file has all Firebase configuration:
```
REACT_APP_FIREBASE_API_KEY=AIzaSyAPCU1VzsViytNcfw0KA7E_sqqjlft1k4s
REACT_APP_FIREBASE_AUTH_DOMAIN=carbooking-112fd.firebaseapp.com
REACT_APP_FIREBASE_DATABASE_URL=https://carbooking-112fd-default-rtdb.firebaseio.com
REACT_APP_FIREBASE_PROJECT_ID=carbooking-112fd
REACT_APP_FIREBASE_STORAGE_BUCKET=carbooking-112fd.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=40835703924
REACT_APP_FIREBASE_APP_ID=1:40835703924:web:ebc63a0170a1d7324a9d21
```

## Troubleshooting

### "Client is offline" Error
This usually means:
1. Firestore database hasn't been created - Go to Firebase Console and create it
2. Network connectivity issues - Check firewall/VPN settings
3. Invalid project configuration - Verify the project ID matches

### Permission Denied
1. Check security rules are deployed
2. Verify user is authenticated
3. Check user has the correct role

### Index Required
When you see "The query requires an index" error:
1. Click the link in the error message to create the index
2. Or deploy indexes: `firebase deploy --only firestore:indexes`
