# CarBooking Platform - Multi-Tenant SaaS Implementation Plan

> **Version**: 1.1.0  
> **Last Updated**: February 2026  
> **Purpose**: Complete reference for implementing multi-tenant car rental platform  
> **Audience**: Developers, AI/LLM assistants, Project stakeholders

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Platform Architecture](#2-platform-architecture)
3. [Multi-Tenancy Strategy](#3-multi-tenancy-strategy)
4. [Database Schema (Firestore)](#4-database-schema-firestore)
5. [Authentication & Authorization](#5-authentication--authorization)
6. [File Storage Strategy](#6-file-storage-strategy)
7. [Component Architecture](#7-component-architecture)
8. [Page Structure](#8-page-structure)
9. [Implementation Phases](#9-implementation-phases)
10. [API/Function Reference](#10-apifunction-reference)
11. [UI/UX Guidelines](#11-uiux-guidelines)
12. [Security Considerations](#12-security-considerations)
13. [Testing Strategy](#13-testing-strategy)
14. [Deployment & DNS Configuration](#14-deployment--dns-configuration)
15. [Future Enhancements](#15-future-enhancements)

---

## 1. Executive Summary

### 1.1 Platform Overview
CarBooking is a multi-tenant SaaS platform that enables car rental businesses to have their own branded booking websites. Each business gets a unique subdomain (e.g., `abc.carbooking.com`) while sharing the same underlying platform infrastructure.

### 1.2 Key Stakeholders

| Role | Description | Access Level |
|------|-------------|--------------|
| **Platform Admin** | anddhensoftware@gmail.com | Full platform access, onboard businesses |
| **Business Manager** | Assigned by admin | Manage their company's cars, bookings, settings |
| **Customer** | End users | Browse cars, make bookings |

### 1.3 Core Features

- **For Admin**: Business onboarding, platform analytics, user management
- **For Managers**: Car management, booking management, company settings
- **For Customers**: Browse cars, book vehicles, view booking history

### 1.4 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18+, Tailwind CSS |
| Backend | Firebase (Firestore, Auth, Storage, Functions) |
| Routing | React Router v6 |
| State | React Context + Local State |
| Icons | React Icons (Feather) |
| Deployment | Firebase Hosting (with wildcard subdomain support) |

---

## 2. Platform Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           DNS (Wildcard)                                │
│                    *.carbooking.com → Firebase Hosting                  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        React Application                                │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Tenant Context Provider                       │   │
│  │         (Detects subdomain/company, provides tenant data)        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                    │                                    │
│         ┌──────────────────────────┼──────────────────────────┐        │
│         ▼                          ▼                          ▼        │
│  ┌─────────────┐          ┌─────────────┐          ┌─────────────┐    │
│  │   Admin     │          │   Manager   │          │  Customer   │    │
│  │  Dashboard  │          │  Dashboard  │          │   Pages     │    │
│  └─────────────┘          └─────────────┘          └─────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         Firebase Services                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │
│  │  Firestore   │  │    Auth      │  │   Storage    │  │  Functions │ │
│  │  (Database)  │  │  (Users)     │  │  (Images)    │  │  (Backend) │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Request Flow

```
1. User visits: abc.carbooking.com
                    │
                    ▼
2. DNS resolves *.carbooking.com to Firebase Hosting
                    │
                    ▼
3. React App loads, TenantProvider extracts "abc" from subdomain
                    │
                    ▼
4. Firestore query: companies where slug == "abc"
                    │
                    ▼
5. If found: Load company data, show company's cars
   If not found: Show 404 or redirect to main site
                    │
                    ▼
6. All subsequent queries filtered by companyId
```

---

## 3. Multi-Tenancy Strategy

### 3.1 Subdomain Detection

```javascript
// Utility: getTenantFromHostname
const getTenantFromHostname = () => {
  const hostname = window.location.hostname;
  
  // Production: abc.carbooking.com
  if (hostname.endsWith('.carbooking.com')) {
    const subdomain = hostname.split('.')[0];
    if (subdomain !== 'www' && subdomain !== 'carbooking') {
      return subdomain;
    }
  }
  
  // Local development: abc.localhost
  if (hostname.endsWith('.localhost')) {
    return hostname.split('.')[0];
  }
  
  // Fallback: Query param ?company=abc
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('company');
};
```

### 3.2 Tenant Context

```javascript
// contexts/TenantContext.js
const TenantContext = createContext({
  tenant: null,           // Company slug
  company: null,          // Full company data from Firestore
  isLoading: true,
  isMainSite: false,      // True if on carbooking.com (no tenant)
  error: null
});
```

### 3.3 Data Isolation

All queries MUST include `companyId` filter:

```javascript
// ❌ WRONG - Returns all cars
db.collection('cars').get()

// ✅ CORRECT - Returns only tenant's cars
db.collection('cars').where('companyId', '==', tenant.companyId).get()
```

---

## 4. Database Schema (Firestore)

### 4.1 Collections Overview

```
firestore/
├── companies/          # Business/tenant data
├── users/              # All users (admin, manager, customer)
├── cars/               # Cars (linked to company)
├── bookings/           # Bookings (linked to company, car, user)
└── platformSettings/   # Global platform configuration
```

### 4.2 Collection: `companies`

```javascript
{
  // Document ID: Auto-generated
  
  // Basic Info
  name: "ABC Car Rentals",              // Required
  slug: "abc",                          // Required, unique, lowercase, used for subdomain
  description: "Premium car rentals...",// Optional
  logo: "https://storage.../logo.png",  // Firebase Storage URL
  
  // Location
  location: "Mumbai, Maharashtra",       // Primary location for display
  serviceAreas: ["Mumbai", "Thane", "Navi Mumbai"],  // Array of served areas
  
  // Contact
  phone: "+91 9876543210",              // Required
  email: "contact@abcrentals.com",      // Required
  whatsapp: "+91 9876543210",           // Optional
  
  // Business Details
  gstNumber: "27AAAAA0000A1Z5",         // Optional
  
  // Operating Hours
  operatingHours: {
    open: "09:00",                      // 24hr format
    close: "21:00",                     // 24hr format
    closedDays: ["Sunday"]              // Array of closed days
  },
  
  // Policies
  termsAndConditions: "...",            // Optional, markdown/text
  cancellationPolicy: "...",            // Optional, markdown/text
  
  // Pricing Config
  serviceChargePercent: 5,              // Percentage
  serviceChargeEnabled: true,           // Toggle
  gstPercent: 18,                       // Percentage
  gstEnabled: true,                     // Toggle
  
  // Status
  status: "active",                     // "active" | "inactive"
  
  // Metadata
  createdAt: Timestamp,
  updatedAt: Timestamp,
  createdBy: "admin-user-id"
}
```

**Indexes Required:**
- `slug` (unique) - for subdomain lookup
- `status` - for filtering active companies
- `location` - for location-based filtering

### 4.3 Collection: `users`

```javascript
{
  // Document ID: Firebase Auth UID
  
  // Basic Info
  email: "user@example.com",            // From Firebase Auth
  displayName: "John Doe",
  phone: "+91 9876543210",
  photoURL: "https://...",              // Optional
  
  // Role & Access
  role: "user",                         // "admin" | "manager" | "user"
  companyId: null,                      // For managers: linked company ID
                                        // For admin: null
                                        // For users: null
  
  // Manager-specific
  permissions: [],                      // Future use: granular permissions
  
  // User-specific
  savedCars: [],                        // Array of car IDs (favorites)
  
  // Status
  status: "active",                     // "active" | "inactive" | "suspended"
  
  // Metadata
  createdAt: Timestamp,
  lastLoginAt: Timestamp,
  provider: "email"                     // "email" | "google"
}
```

**Role Definitions:**
- `admin`: Platform admin (anddhensoftware@gmail.com), can access everything
- `manager`: Business manager, can manage assigned company
- `user`: Regular customer, can browse and book

### 4.4 Collection: `cars`

```javascript
{
  // Document ID: Auto-generated
  
  // Ownership
  companyId: "company-doc-id",          // Required, reference to company
  
  // Basic Info
  name: "Toyota Camry",                 // Required
  brand: "Toyota",                      // Required
  model: "Camry",                       // Optional
  subType: "Sedan",                     // Optional (SUV, Hatchback, etc.)
  year: 2024,                           // Optional
  color: "White",                       // Optional
  
  // Images
  images: [                             // Max 5 images
    "https://storage.../car1-1.jpg",
    "https://storage.../car1-2.jpg"
  ],
  
  // Specifications
  seats: 5,                             // Required
  transmission: "Automatic",            // "Automatic" | "Manual"
  fuelType: "Petrol",                   // "Petrol" | "Diesel" | "Electric" | "Hybrid" | "CNG"
  mileage: "15 kmpl",                   // String for flexibility
  odometer: 25000,                      // In kilometers
  registrationNumber: "MH01AB1234",     // Optional
  
  // Features
  features: ["AC", "GPS", "Bluetooth", "Sunroof"],  // Array of features
  description: "Comfortable sedan...",  // Optional, longer description
  
  // Pricing
  price12Hour: 1500,                    // Required, in INR
  price24Hour: 2800,                    // Required, in INR
  
  // Booking Limits
  minBookingHours: 6,                   // Default: 6
  maxBookingHours: 720,                 // Default: 720 (30 days)
  
  // Visibility Controls
  hiddenFields: ["odometer", "registrationNumber"],  // Fields hidden from users
  
  // Status
  status: "active",                     // "active" | "inactive" | "maintenance"
  
  // Ratings
  rating: 4.5,                          // Calculated from reviews
  totalReviews: 25,
  
  // Metadata
  createdAt: Timestamp,
  updatedAt: Timestamp,
  createdBy: "user-id"
}
```

**Indexes Required:**
- `companyId` + `status` (composite) - for listing active cars
- `companyId` + `fuelType` (composite) - for filtering
- `companyId` + `transmission` (composite) - for filtering

### 4.5 Collection: `carBlocks`

```javascript
{
  // Document ID: Auto-generated
  
  // References
  carId: "car-doc-id",                  // Required
  companyId: "company-doc-id",          // Required
  
  // Block Details
  fromDateTime: "2026-02-12T10:00:00+05:30",  // IST with offset
  toDateTime: "2026-02-13T10:00:00+05:30",    // IST with offset
  reason: "Offline booking",            // Optional
  type: "offline_booking",              // "offline_booking" | "maintenance" | "other"
  
  // Metadata
  createdBy: "manager-user-id",         // User who created the block
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**Indexes Required:**
- `carId` + `fromDateTime` (composite) - for checking availability
- `companyId` + `fromDateTime` (composite) - for listing all blocks for a company

### 4.6 Collection: `bookings`

```javascript
{
  // Document ID: Auto-generated (or custom: BK + timestamp)
  
  // References
  companyId: "company-doc-id",          // Required
  carId: "car-doc-id",                  // Required
  userId: "user-id",                    // Required
  
  // Booking Details
  fromDateTime: "2026-02-12T10:00:00+05:30",  // IST with offset
  toDateTime: "2026-02-13T10:00:00+05:30",    // IST with offset
  duration: "1 day",                    // Human readable
  durationHours: 24,                    // For calculations
  
  // Pricing Breakdown
  costBreakdown: {
    slots24Hour: 1,
    slots12Hour: 0,
    cost24Hour: 2800,
    cost12Hour: 0
  },
  subtotal: 2800,                       // Base price
  serviceChargePercent: 5,
  serviceCharge: 140,                   // Calculated
  gstPercent: 18,
  gst: 504,                             // On subtotal only
  totalAmount: 3444,                    // Final amount
  
  // Car Snapshot (denormalized for history)
  carDetails: {
    name: "Toyota Camry",
    brand: "Toyota",
    model: "Camry",
    image: "https://..."
  },
  
  // Customer Details Snapshot
  customerDetails: {
    name: "John Doe",
    email: "john@example.com",
    phone: "+91 9876543210"
  },
  
  // Status
  status: "confirmed",                  // "pending" | "confirmed" | "cancelled" | "completed"
  paymentStatus: "paid",                // "pending" | "paid" | "refunded"
  
  // Booking Type
  bookingType: "online",                // "online" | "offline" (for offline bookings created by manager)
  
  // Cancellation (if applicable)
  cancelledAt: null,
  cancelledBy: null,                    // "user" | "manager" | "admin"
  cancellationReason: null,
  
  // Offline Booking Fields (if bookingType === "offline")
  notes: null,                          // Additional notes for offline bookings
  createdBy: null,                      // "manager" if created by manager
  
  // Metadata
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**Indexes Required:**
- `companyId` + `status` + `fromDateTime` (composite) - for listing bookings
- `carId` + `status` + `fromDateTime` (composite) - for availability checking
- `userId` + `createdAt` (composite) - for user's booking history

### 4.7 Collection: `platformSettings`

```javascript
// Document ID: "config"
{
  platformName: "CarBooking",
  supportEmail: "support@carbooking.com",
  adminEmails: ["anddhensoftware@gmail.com"],
  
  // Default values for new companies
  defaults: {
    serviceChargePercent: 5,
    gstPercent: 18,
    minBookingHours: 6,
    maxBookingHours: 720
  },
  
  // Feature flags
  features: {
    allowUserRegistration: true,
    allowGoogleLogin: true,
    maintenanceMode: false
  }
}
```

---

## 5. Authentication & Authorization

### 5.1 Auth Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    Firebase Authentication                       │
├─────────────────────────────────────────────────────────────────┤
│  Email/Password Login    │    Google Sign-In                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│               AuthContext - User State Management                │
│                                                                  │
│  1. Check Firebase Auth state                                   │
│  2. Fetch user document from Firestore                          │
│  3. Determine role (admin/manager/user)                         │
│  4. Set permissions accordingly                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Route Protection                              │
│                                                                  │
│  /admin/*     → Requires role === "admin"                       │
│  /manager/*   → Requires role === "manager" + companyId match   │
│  /user/*      → Requires authenticated user                     │
│  /*           → Public (with tenant context)                    │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Role-Based Access Control (RBAC)

```javascript
const PERMISSIONS = {
  admin: {
    // Platform
    viewPlatformStats: true,
    manageCompanies: true,
    manageAllUsers: true,
    
    // Companies
    createCompany: true,
    editAnyCompany: true,
    deleteCompany: true,
    toggleCompanyStatus: true,
    
    // Users/Managers
    assignManager: true,
    removeManager: true,
    
    // Cars (any company)
    viewAnyCar: true,
    createAnyCar: true,
    editAnyCar: true,
    deleteAnyCar: true,
    
    // Bookings (any company)
    viewAnyBooking: true,
    editAnyBooking: true,
    cancelAnyBooking: true
  },
  
  manager: {
    // Own Company Only
    editOwnCompany: true,
    viewOwnCompanyStats: true,
    toggleCompanyStatus: true,          // Can activate/deactivate company
    
    // Cars (own company)
    viewOwnCars: true,
    createCar: true,
    editOwnCar: true,
    deleteCar: true,
    toggleCarStatus: true,
    blockCar: true,                     // Block cars for dates/times
    
    // Bookings (own company)
    viewOwnBookings: true,
    createOfflineBooking: true,         // Create bookings for walk-ins
    editOwnBooking: true,
    cancelOwnBooking: true,
    updateBookingStatus: true,          // Confirm, complete bookings
    
    // Cannot do
    assignManager: false,
    manageCompanies: false,
    editCompanySlug: false              // Slug is admin-only
  },
  
  user: {
    // Read only for cars
    viewCars: true,
    
    // Own bookings
    createBooking: true,
    viewOwnBookings: true,
    cancelOwnBooking: true,  // Based on cancellation policy
    
    // Profile
    editOwnProfile: true
  }
};
```

### 5.3 Admin Email Check

```javascript
const ADMIN_EMAILS = ['anddhensoftware@gmail.com'];

const isAdminEmail = (email) => {
  return ADMIN_EMAILS.includes(email?.toLowerCase());
};

// On user login/signup, check and set role
const determineUserRole = async (user) => {
  if (isAdminEmail(user.email)) {
    return 'admin';
  }
  
  // Check if user is assigned as manager
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  if (userDoc.exists() && userDoc.data().role === 'manager') {
    return 'manager';
  }
  
  return 'user';
};
```

---

## 6. File Storage Strategy

### 6.1 Firebase Storage Structure

```
storage/
├── companies/
│   └── {companyId}/
│       └── logo.{ext}              # Company logo
│
├── cars/
│   └── {companyId}/
│       └── {carId}/
│           ├── image-1.{ext}       # Car images (max 5)
│           ├── image-2.{ext}
│           └── ...
│
└── users/
    └── {userId}/
        └── profile.{ext}           # User profile photo
```

### 6.2 Image Upload Utility

```javascript
// utils/imageUpload.js

import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

const MAX_SIZE_MB = 2;
const MAX_WIDTH = 1920;

export const uploadImage = async (file, path) => {
  // Compress image
  const options = {
    maxSizeMB: MAX_SIZE_MB,
    maxWidthOrHeight: MAX_WIDTH,
    useWebWorker: true
  };
  
  const compressedFile = await imageCompression(file, options);
  
  // Upload to Firebase Storage
  const storage = getStorage();
  const storageRef = ref(storage, path);
  
  await uploadBytes(storageRef, compressedFile);
  
  // Get download URL
  const downloadURL = await getDownloadURL(storageRef);
  
  return downloadURL;
};

export const uploadCarImages = async (files, companyId, carId) => {
  const urls = [];
  
  for (let i = 0; i < Math.min(files.length, 5); i++) {
    const path = `cars/${companyId}/${carId}/image-${i + 1}.jpg`;
    const url = await uploadImage(files[i], path);
    urls.push(url);
  }
  
  return urls;
};

export const uploadCompanyLogo = async (file, companyId) => {
  const path = `companies/${companyId}/logo.jpg`;
  return await uploadImage(file, path);
};
```

---

## 7. Component Architecture

### 7.1 Shared/Reusable Components

```
src/components/
├── common/                     # Generic reusable components
│   ├── Button.js
│   ├── Card.js
│   ├── Input.js
│   ├── Select.js
│   ├── Modal.js
│   ├── Loading.js
│   ├── Badge.js
│   ├── Avatar.js
│   ├── Tabs.js
│   ├── Table.js
│   ├── Pagination.js
│   ├── FileUpload.js
│   ├── ImageGallery.js
│   ├── DatePicker.js
│   ├── TimePicker.js
│   └── index.js
│
├── layout/                     # Layout components
│   ├── Navbar.js               # Tenant-aware navbar
│   ├── AdminNavbar.js          # Admin dashboard navbar
│   ├── Sidebar.js              # Dashboard sidebar
│   ├── Footer.js
│   └── PageWrapper.js
│
├── forms/                      # Form components
│   ├── CompanyForm.js          # Onboard/Edit company
│   ├── CarForm.js              # Add/Edit car
│   ├── BookingForm.js          # Booking widget
│   ├── ManagerForm.js          # Add/Edit manager
│   └── ProfileForm.js          # User profile
│
├── cards/                      # Display cards
│   ├── CarCard.js              # Car listing card
│   ├── BookingCard.js          # Booking summary card
│   ├── CompanyCard.js          # Company card (for selection)
│   └── StatsCard.js            # Analytics stat card
│
├── modals/                     # Modal dialogs
│   ├── CompanySelectModal.js   # Select company (main site)
│   ├── ConfirmModal.js         # Confirmation dialog
│   ├── BookingDetailModal.js   # Booking details
│   └── ImagePreviewModal.js    # Image gallery modal
│
└── features/                   # Feature-specific components
    ├── AvailabilityCalendar.js
    ├── HourlyView.js
    ├── PriceBreakdown.js
    ├── BookingTimeline.js
    └── LicenseUpload.js
```

### 7.2 Context Providers

```
src/context/
├── AuthContext.js              # Firebase auth state, user role
├── TenantContext.js            # Current company/tenant data
├── ThemeContext.js             # Theme customization (future)
└── NotificationContext.js      # Toast notifications
```

---

## 8. Page Structure

### 8.1 Public Pages (Customer-Facing)

```
src/pages/
├── Home.js                     # Main page (tenant-aware)
│                               # - If on subdomain: Show company's cars
│                               # - If on main site: Show company selector
│
├── CarDetails.js               # Car details + booking form
├── Payment.js                  # Payment processing
├── Success.js                  # Booking confirmation
│
├── Login.js                    # User login
├── Register.js                 # User registration
├── Profile.js                  # User profile
├── BookingHistory.js           # User's bookings
│
├── PrivacyPolicy.js
├── TermsAndConditions.js
├── RefundCancellationPolicy.js
└── NotFound.js                 # 404 page
```

### 8.2 Admin Pages

```
src/pages/admin/
├── AdminDashboard.js           # Platform overview, stats
├── CompanyList.js              # List all companies
├── CompanyOnboard.js           # Onboard new company
├── CompanyEdit.js              # Edit company details
├── ManagerList.js              # List all managers
├── ManagerAdd.js               # Add manager to company
├── CarList.js                  # List all cars (filterable by company)
├── BookingList.js              # List all bookings (filterable)
└── PlatformSettings.js         # Platform configuration
```

### 8.3 Manager Pages

```
src/pages/manager/
├── ManagerDashboard.js         # Company overview, stats, quick actions
├── CompanySettings.js          # Edit own company details, toggle status
├── CarList.js                  # Company's cars with blocking functionality
├── CarAdd.js                   # Add new car (also used for editing)
├── BookingList.js              # Company's bookings, create offline bookings
└── index.js                    # Exports all manager pages
```

**Manager Features:**
- View/edit company details (except slug - admin-only)
- Toggle company active/inactive status
- Manage all cars in their company (add, edit, delete, toggle status)
- Block cars for specific dates/times (for offline bookings/maintenance)
- View all company bookings
- Create offline bookings (for walk-ins/phone bookings)
- Update booking status (confirm, complete, cancel)
- Search and filter bookings

### 8.4 Route Structure

```javascript
// App.js routes

<Routes>
  {/* Public Routes */}
  <Route path="/" element={<Home />} />
  <Route path="/car/:id" element={<CarDetails />} />
  <Route path="/payment" element={<Payment />} />
  <Route path="/success" element={<Success />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
  <Route path="/bookings" element={<ProtectedRoute><BookingHistory /></ProtectedRoute>} />
  
  {/* Admin Routes */}
  <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
  <Route path="/admin/companies" element={<AdminRoute><CompanyList /></AdminRoute>} />
  <Route path="/admin/companies/new" element={<AdminRoute><CompanyOnboard /></AdminRoute>} />
  <Route path="/admin/companies/:id" element={<AdminRoute><CompanyEdit /></AdminRoute>} />
  <Route path="/admin/managers" element={<AdminRoute><ManagerList /></AdminRoute>} />
  <Route path="/admin/managers/new" element={<AdminRoute><ManagerAdd /></AdminRoute>} />
  <Route path="/admin/cars" element={<AdminRoute><CarList /></AdminRoute>} />
  <Route path="/admin/bookings" element={<AdminRoute><BookingList /></AdminRoute>} />
  <Route path="/admin/settings" element={<AdminRoute><PlatformSettings /></AdminRoute>} />
  
  {/* Manager Routes */}
  <Route path="/manager" element={<ManagerRoute><ManagerDashboard /></ManagerRoute>} />
  <Route path="/manager/settings" element={<ManagerRoute><CompanySettings /></ManagerRoute>} />
  <Route path="/manager/cars" element={<ManagerRoute><ManagerCarList /></ManagerRoute>} />
  <Route path="/manager/cars/new" element={<ManagerRoute><CarAdd /></ManagerRoute>} />
  <Route path="/manager/cars/:id" element={<ManagerRoute><CarAdd /></ManagerRoute>} />
  <Route path="/manager/bookings" element={<ManagerRoute><ManagerBookingList /></ManagerRoute>} />
  
  {/* 404 */}
  <Route path="*" element={<NotFound />} />
</Routes>
```

---

## 9. Implementation Phases

### Phase 1: Foundation (Week 1)
**Goal**: Set up core infrastructure and authentication

- [ ] Firebase Firestore rules setup
- [ ] Firebase Storage rules setup
- [ ] Create TenantContext with subdomain detection
- [ ] Update AuthContext with role management
- [ ] Create admin email check utility
- [ ] Create ProtectedRoute, AdminRoute, ManagerRoute components
- [ ] Set up base Firestore collections with sample data

### Phase 2: Admin Dashboard (Week 2)
**Goal**: Complete admin functionality

- [ ] Admin Dashboard page with stats
- [ ] Company listing page
- [ ] Company onboarding form
  - [ ] Logo upload
  - [ ] Basic info fields
  - [ ] Location/service areas
  - [ ] Contact details
  - [ ] Operating hours
  - [ ] Policies
  - [ ] Pricing config
- [ ] Company edit page
- [ ] Company status toggle (active/inactive)
- [ ] Manager assignment functionality

### Phase 3: Car Management (Week 3)
**Goal**: Complete car CRUD operations

- [ ] Car listing page (admin view - all companies)
- [ ] Car add form
  - [ ] Multiple image upload with preview
  - [ ] All specification fields
  - [ ] Pricing fields
  - [ ] Hidden fields selection
- [ ] Car edit page
- [ ] Car status management
- [ ] Car deletion (soft delete)

### Phase 4: Manager Dashboard (Week 4) ✅ COMPLETED
**Goal**: Complete manager functionality

- [x] Manager Dashboard with company stats
- [x] Company settings page (edit own company, toggle status)
- [x] Car management (own company only)
  - [x] Add, edit, delete cars
  - [x] Toggle car status (active/inactive/maintenance)
  - [x] Car blocking functionality (block dates/times)
- [x] Booking management
  - [x] View all company bookings
  - [x] Create offline bookings (for walk-ins/phone bookings)
  - [x] Update booking status (confirm, complete, cancel)
  - [x] Booking filters and search

### Phase 5: Multi-Tenant Customer Experience (Week 5)
**Goal**: Update customer-facing pages for multi-tenancy

- [ ] Update Navbar to show company branding
- [ ] Company selection modal on main site
- [ ] Update Home page for tenant-awareness
- [ ] Update car listing to filter by tenant
- [ ] Update CarDetails page
- [ ] Update booking flow with company-specific pricing
- [ ] Update booking history

### Phase 6: Polish & Testing (Week 6)
**Goal**: Final touches and testing

- [ ] Responsive design review
- [ ] Error handling improvements
- [ ] Loading states
- [ ] Empty states
- [ ] Form validation
- [ ] Security audit
- [ ] Performance optimization
- [ ] Cross-browser testing

---

## 10. API/Function Reference

### 10.1 Company Functions

```javascript
// firebase/companies.js

// Get company by slug (for tenant resolution)
export const getCompanyBySlug = async (slug) => { }

// Get all companies (admin only)
export const getAllCompanies = async () => { }

// Get active companies (for company selector)
export const getActiveCompanies = async () => { }

// Create company
export const createCompany = async (data) => { }

// Update company
export const updateCompany = async (companyId, data) => { }

// Toggle company status
export const toggleCompanyStatus = async (companyId, status) => { }

// Check slug availability
export const isSlugAvailable = async (slug) => { }
```

### 10.2 Car Functions

```javascript
// firebase/cars.js

// Get cars by company (tenant-filtered)
export const getCarsByCompany = async (companyId, filters = {}) => { }

// Get single car
export const getCarById = async (carId) => { }

// Create car
export const createCar = async (companyId, data) => { }

// Update car
export const updateCar = async (carId, data) => { }

// Delete car (soft delete)
export const deleteCar = async (carId) => { }

// Toggle car status
export const toggleCarStatus = async (carId, status) => { }

// Upload car images
export const uploadCarImages = async (companyId, carId, files) => { }
```

### 10.3 Booking Functions

```javascript
// firebase/bookings.js

// Get bookings by company
export const getBookingsByCompany = async (companyId, filters = {}) => { }

// Get all bookings (admin)
export const getAllBookings = async (filters = {}) => { }

// Get bookings by user
export const getBookingsByUser = async (userId) => { }

// Get bookings by car (for availability)
export const getBookingsByCar = async (carId, dateRange) => { }

// Create booking
export const createBooking = async (data) => { }
// Note: data must include companyId, carId, userId, fromDateTime, toDateTime, totalAmount

// Update booking
export const updateBooking = async (bookingId, data) => { }

// Cancel booking
export const cancelBooking = async (bookingId, reason, cancelledBy) => { }

// Check car availability
export const checkCarAvailability = async (carId, fromDateTime, toDateTime) => { }

// Get booking stats by company
export const getBookingStats = async (companyId) => { }

// Get all booking stats (admin)
export const getAllBookingStats = async () => { }
```

### 10.4 Car Blocking Functions

```javascript
// firebase/cars.js

// Create a car block (for offline bookings/maintenance)
export const createCarBlock = async (carId, companyId, data) => { }
// data: { fromDateTime, toDateTime, reason, type, createdBy }

// Get car blocks
export const getCarBlocks = async (carId, dateRange = {}) => { }

// Get all blocks for a company
export const getCompanyCarBlocks = async (companyId) => { }

// Delete car block
export const deleteCarBlock = async (blockId) => { }
```

### 10.5 User/Manager Functions

```javascript
// firebase/users.js

// Get user by ID
export const getUserById = async (userId) => { }

// Get managers by company
export const getManagersByCompany = async (companyId) => { }

// Get all managers (admin)
export const getAllManagers = async () => { }

// Assign manager to company
export const assignManager = async (userId, companyId) => { }

// Remove manager role
export const removeManager = async (userId) => { }

// Update user profile
export const updateUserProfile = async (userId, data) => { }
```

---

## 11. UI/UX Guidelines

### 11.1 Brand Customization

Each company can have:
- Custom logo (displayed in navbar)
- Company name (displayed in navbar)
- Company colors (future enhancement)

### 11.2 Responsive Breakpoints

```css
/* Tailwind defaults */
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablets */
lg: 1024px  /* Laptops */
xl: 1280px  /* Desktops */
2xl: 1536px /* Large screens */
```

### 11.3 Color Scheme

```javascript
// tailwind.config.js
colors: {
  primary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    // ... standard blue palette
    600: '#0284c7',  // Main brand color
  },
  // Status colors
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6'
}
```

### 11.4 Common UI Patterns

- **Loading**: Skeleton loaders for content, spinners for actions
- **Empty States**: Helpful messages with CTAs
- **Error States**: Clear error messages with retry options
- **Success Feedback**: Toast notifications for actions
- **Confirmation**: Modal dialogs for destructive actions

---

## 12. Security Considerations

### 12.1 Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAdmin() {
      return request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    function isManager(companyId) {
      return request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'manager' &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.companyId == companyId;
    }
    
    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }
    
    // Companies
    match /companies/{companyId} {
      allow read: if true;  // Public read for company info
      allow create: if isAdmin();
      allow update: if isAdmin() || isManager(companyId);
      allow delete: if isAdmin();
    }
    
    // Users
    match /users/{userId} {
      allow read: if isAdmin() || isOwner(userId);
      allow create: if request.auth != null;
      allow update: if isAdmin() || isOwner(userId);
      allow delete: if isAdmin();
    }
    
    // Cars
    match /cars/{carId} {
      allow read: if true;  // Public read for browsing
      allow create: if isAdmin() || isManager(resource.data.companyId);
      allow update: if isAdmin() || isManager(resource.data.companyId);
      allow delete: if isAdmin() || isManager(resource.data.companyId);
    }
    
    // Bookings
    match /bookings/{bookingId} {
      allow read: if isAdmin() || 
                    isManager(resource.data.companyId) || 
                    isOwner(resource.data.userId);
      allow create: if request.auth != null;
      allow update: if isAdmin() || isManager(resource.data.companyId);
      allow delete: if false;  // Never delete bookings
    }
    
    // Car Blocks
    match /carBlocks/{blockId} {
      allow read: if isAdmin() || 
                    (isSignedIn() && exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'manager');
      allow create: if isAdmin() || 
                      (isSignedIn() && exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'manager');
      allow update, delete: if isAdmin() || 
                              (isSignedIn() && exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
                               get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'manager');
    }
  }
}
```

### 12.2 Storage Security Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Company logos - admin and manager can write
    match /companies/{companyId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;  // Will check role in app
    }
    
    // Car images - admin and manager can write
    match /cars/{companyId}/{carId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // User profiles
    match /users/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 12.3 Input Validation

- Sanitize all text inputs
- Validate file types for uploads (images only)
- Validate file sizes (max 5MB before compression)
- Validate required fields
- Validate slug format (lowercase, alphanumeric, hyphens)

---

## 13. Testing Strategy

### 13.1 Test Cases

**Authentication:**
- [ ] Admin login redirects to admin dashboard
- [ ] Manager login redirects to manager dashboard
- [ ] Regular user cannot access admin/manager routes
- [ ] Unauthenticated user redirected to login

**Multi-Tenancy:**
- [ ] Subdomain correctly resolves to company
- [ ] Invalid subdomain shows 404
- [ ] Main site shows company selector
- [ ] Tenant context provides correct data

**Company Management:**
- [ ] Create company with all fields
- [ ] Edit company details
- [ ] Toggle company status
- [ ] Slug uniqueness validation

**Car Management:**
- [ ] Add car with images
- [ ] Edit car details
- [ ] Delete car
- [ ] Hidden fields not shown to users

**Booking:**
- [ ] Create booking (saves to Firestore with companyId)
- [ ] Edit booking (manager)
- [ ] Cancel booking
- [ ] Create offline booking (manager)
- [ ] Availability checking works (includes blocks)
- [ ] Pricing calculation correct
- [ ] Bookings appear in manager dashboard
- [ ] Bookings appear in admin dashboard
- [ ] Bookings appear in user booking history

**Car Blocking:**
- [ ] Manager can block car for dates/times
- [ ] Blocks prevent bookings during blocked period
- [ ] Manager can view existing blocks
- [ ] Manager can delete blocks

---

## 14. Deployment & DNS Configuration

### 14.1 Firebase Hosting Configuration

```json
// firebase.json
{
  "hosting": {
    "public": "build",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

### 14.2 DNS Configuration (Cloudflare/DNS Provider)

```
Type    Name                Value               TTL
A       carbooking.com      [Firebase IP]       Auto
A       *.carbooking.com    [Firebase IP]       Auto
CNAME   www                 carbooking.com      Auto
```

### 14.3 Firebase Custom Domain Setup

1. Go to Firebase Console → Hosting
2. Add custom domain: `carbooking.com`
3. Add custom domain: `*.carbooking.com` (wildcard)
4. Verify DNS ownership
5. Wait for SSL provisioning

---

## 15. Future Enhancements

### 15.1 Short Term (Next Quarter)
- [ ] Email notifications (booking confirmation, reminders)
- [ ] SMS notifications via Twilio
- [ ] Payment gateway integration (Razorpay/Stripe)
- [ ] Invoice generation (PDF)
- [ ] Customer reviews and ratings

### 15.2 Medium Term (6 Months)
- [ ] Mobile app (React Native)
- [ ] Driver management module
- [ ] Vehicle tracking (GPS)
- [ ] Loyalty/rewards program
- [ ] Referral system

### 15.3 Long Term (1 Year)
- [ ] AI-powered pricing suggestions
- [ ] Demand forecasting
- [ ] Multi-language support
- [ ] White-label customization (colors, themes)
- [ ] API for third-party integrations

---

## Appendix A: Sample Data

### Sample Company

```javascript
{
  name: "Speedway Car Rentals",
  slug: "speedway",
  description: "Premium car rental service in Mumbai",
  logo: "https://storage.../speedway-logo.png",
  location: "Mumbai, Maharashtra",
  serviceAreas: ["Mumbai", "Thane", "Navi Mumbai", "Pune"],
  phone: "+91 9876543210",
  email: "contact@speedwayrentals.com",
  whatsapp: "+91 9876543210",
  gstNumber: "27AAAAA0000A1Z5",
  operatingHours: {
    open: "08:00",
    close: "22:00",
    closedDays: []
  },
  termsAndConditions: "1. Valid driving license required...",
  cancellationPolicy: "Free cancellation up to 24 hours before...",
  serviceChargePercent: 5,
  serviceChargeEnabled: true,
  gstPercent: 18,
  gstEnabled: true,
  status: "active"
}
```

### Sample Car

```javascript
{
  companyId: "speedway-company-id",
  name: "Toyota Fortuner",
  brand: "Toyota",
  model: "Fortuner",
  subType: "SUV",
  year: 2023,
  color: "Pearl White",
  images: [
    "https://storage.../fortuner-1.jpg",
    "https://storage.../fortuner-2.jpg",
    "https://storage.../fortuner-3.jpg"
  ],
  seats: 7,
  transmission: "Automatic",
  fuelType: "Diesel",
  mileage: "10 kmpl",
  odometer: 15000,
  registrationNumber: "MH01AB1234",
  features: ["AC", "GPS", "Bluetooth", "Sunroof", "Leather Seats", "Cruise Control"],
  description: "Powerful SUV perfect for long drives and family trips.",
  price12Hour: 3500,
  price24Hour: 6500,
  minBookingHours: 6,
  maxBookingHours: 720,
  hiddenFields: ["odometer"],
  status: "active",
  rating: 4.8,
  totalReviews: 45
}
```

---

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| **Tenant** | A business/company using the platform |
| **Slug** | URL-friendly identifier (e.g., "speedway" for speedway.carbooking.com) |
| **Manager** | User with admin access to a specific company |
| **Platform Admin** | User with access to entire platform |
| **IST** | Indian Standard Time (UTC+5:30) |
| **Slot** | Booking time unit (12-hour or 24-hour) |

---

---

## 16. Related Documents

| Document | Description |
|----------|-------------|
| [TESTING_WORKFLOWS.md](./TESTING_WORKFLOWS.md) | Complete testing checklist, known issues, and QA workflows |
| [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) | Firebase configuration and deployment guide |

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | Feb 2026 | AI Assistant | Initial document |
| 1.0.1 | Feb 2026 | AI Assistant | Added link to TESTING_WORKFLOWS.md |
| 1.1.0 | Feb 2026 | AI Assistant | Added manager dashboard implementation details, car blocking features, updated booking functions, Phase 4 marked as completed |

---

**End of Document**
