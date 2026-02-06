# CarBooking Platform - Testing Workflows & QA Guide

> **Version**: 1.4.0  
> **Last Updated**: February 2026  
> **Purpose**: Comprehensive testing checklist for the multi-tenant car booking platform  
> **Audience**: Developers, QA Engineers, AI/LLM assistants

---

## Table of Contents

1. [Testing Environment Setup](#1-testing-environment-setup)
2. [Test Credentials](#2-test-credentials)
3. [Authentication Testing](#3-authentication-testing)
4. [Admin Dashboard Testing](#4-admin-dashboard-testing)
5. [Company Management Testing](#5-company-management-testing)
6. [Car Management Testing](#6-car-management-testing)
7. [Multi-Tenancy Testing](#7-multi-tenancy-testing)
8. [Booking Flow Testing](#8-booking-flow-testing)
   - 8.6 [Manager Dashboard Testing](#86-manager-dashboard-testing)
9. [Known Issues & Fixes](#9-known-issues--fixes)
10. [Regression Testing Checklist](#10-regression-testing-checklist)

---

## 1. Testing Environment Setup

### 1.1 Local Development

```bash
# Start the development server
npm start

# App runs at http://localhost:3000
```

### 1.2 Subdomain Testing (Local)

For testing multi-tenancy locally, use:
- Main site: `http://localhost:3000`
- Company subdomain: `http://{company-slug}.localhost:3000`

**Example:**
- Speedway: `http://speedway.localhost:3000`
- Anddhen: `http://anddhen.localhost:3000`

### 1.3 Query Parameter Fallback

If subdomain doesn't work, use query parameter:
```
http://localhost:3000?company=speedway
```

---

## 2. Test Credentials

### Admin Account
```
Email: anddhensoftware@gmail.com
Password: Anddhen@1234
Role: Platform Admin
Access: Full platform access
```

### User Account
```
Email: abhishekgattineni@gmail.com
Password: Abhishek@1234
Role: Regular User
Access: Browse cars, make bookings
```

### Manager Account (Create via Admin)
```
Email: [Created via admin dashboard]
Password: [User sets their own]
Role: Company Manager
Access: Manage assigned company only

How to Create:
1. Admin logs in at /admin
2. Navigate to /admin/managers/new
3. Search for user by email
4. Select company to assign
5. Click "Assign Manager"
6. User must sign up/login first before being assigned
```

---

## 3. Authentication Testing

### 3.1 Login Flow

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Admin Login | 1. Go to /login<br>2. Enter admin credentials<br>3. Click Sign In | Redirected to homepage, admin menu available | ☐ |
| User Login | 1. Go to /login<br>2. Enter user credentials<br>3. Click Sign In | Redirected to homepage, user menu available | ☐ |
| Invalid Credentials | 1. Go to /login<br>2. Enter wrong password<br>3. Click Sign In | Error message displayed | ☐ |
| Session Persistence | 1. Login<br>2. Close browser<br>3. Reopen app | User remains logged in | ☐ |
| Logout | 1. Click profile dropdown<br>2. Click Logout | Session cleared, redirected to login | ☐ |

### 3.2 Route Protection

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Admin Route (Unauthorized) | 1. Login as regular user<br>2. Navigate to /admin | Access Denied or redirect to home | ☐ |
| Manager Route (Unauthorized) | 1. Login as regular user<br>2. Navigate to /manager | Access Denied or redirect to home | ☐ |
| Manager Route (Wrong Company) | 1. Login as manager<br>2. Navigate to different company subdomain | Access Denied message | ☐ |
| Admin Route (Authorized) | 1. Login as admin<br>2. Navigate to /admin | Admin dashboard loads | ☐ |
| Manager Route (Authorized) | 1. Login as manager<br>2. Navigate to /manager | Manager dashboard loads | ☐ |
| Protected Route (Unauthenticated) | 1. Logout<br>2. Navigate to /profile | Redirected to login | ☐ |

---

## 4. Admin Dashboard Testing

### 4.1 Dashboard Statistics

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Stats Loading | 1. Login as admin<br>2. Go to /admin | Stats cards show data from Firebase | ☐ |
| Total Companies Count | Check "Total Companies" card | Matches actual company count in Firestore | ☐ |
| Total Cars Count | Check "Total Cars" card | Matches actual cars count in Firestore | ☐ |
| Total Bookings Count | Check "Total Bookings" card | Matches actual bookings count | ☐ |
| Revenue Calculation | Check "Total Revenue" card | Sum of all booking amounts | ☐ |

### 4.2 Admin Navigation

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Dashboard Link | Click "Dashboard" in sidebar | Goes to /admin | ☐ |
| Companies Link | Click "Companies" in sidebar | Goes to /admin/companies | ☐ |
| Managers Link | Click "Managers" in sidebar | Goes to /admin/managers | ☐ |
| All Cars Link | Click "All Cars" in sidebar | Goes to /admin/cars (**ISSUE: Currently uses ManagerCarList**) | ☐ |
| All Bookings Link | Click "All Bookings" in sidebar | Goes to /admin/bookings (**ISSUE: Currently shows AdminDashboard**) | ☐ |
| Settings Link | Click "Settings" in sidebar | Goes to /admin/settings | ☐ |

### 4.3 Quick Actions

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Add Company Quick Action | Click "Add New Company" card | Navigates to /admin/companies/new | ☐ |
| Assign Manager Quick Action | Click "Assign Manager" card | Navigates to /admin/managers/new | ☐ |
| View Reports Quick Action | Click "View Reports" card | Navigates to /admin/bookings | ☐ |

---

## 5. Company Management Testing

### 5.1 Company Onboarding

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Required Fields Validation | 1. Go to /admin/companies/new<br>2. Submit empty form | Validation errors shown | ☐ |
| Slug Availability | 1. Enter existing slug<br>2. Submit | Error: slug already exists | ☐ |
| Logo Upload | 1. Upload logo image<br>2. Submit form | Logo uploaded to Firebase Storage | ☐ |
| Create Company | 1. Fill all required fields<br>2. Submit | Company created in Firestore | ☐ |
| Company in List | After creation | New company appears in /admin/companies | ☐ |

### 5.2 Company Required Fields

- Name (required)
- Slug (required, unique, lowercase)
- Primary Location (required)
- Phone Number (required)
- Email (required)

### 5.3 Company Edit

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Load Company Data | 1. Go to /admin/companies/:id | Form pre-filled with company data | ☐ |
| Update Company | 1. Modify fields<br>2. Save | Changes saved to Firestore | ☐ |
| Status Toggle | Toggle company status | Status changes (active/inactive) | ☐ |

---

## 6. Car Management Testing

### 6.1 Car Onboarding

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Required Fields Validation | Submit empty form | Validation errors shown | ☐ |
| Image Upload | Upload up to 5 images | Images uploaded to Firebase Storage | ☐ |
| Create Car | Fill required fields, submit | Car created in Firestore | ☐ |
| **Company Linking** | Car created | **Car has correct `companyId` field** | ☐ |
| Car in List | After creation | New car appears in car list | ☐ |

### 6.2 Car Editing

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Load Edit Page | Admin clicks "Edit" on a car in All Cars list | Car edit page loads with existing data | ☐ |
| Form Pre-populated | Check form fields | All fields show current car data | ☐ |
| **Existing Images Display** | Check images section | **Current images shown under "Current Images" heading** | ☐ |
| **Company Selector Disabled** | Check company selector | **Disabled with current company shown** | ☐ |
| **Remove Existing Image** | Click X on an existing image | Image removed from display | ☐ |
| **Add New Image** | Click "Add Image" and select file | New image shown under "New Images to Upload" | ☐ |
| **Image Limit Respected** | Try to add more than 5 total images | Upload button disabled or shows error | ☐ |
| Update Car Data | Modify fields and submit | Car updated in Firestore | ☐ |
| Update Images Only | Remove 1 old image, add 1 new | Only changed images updated in Storage | ☐ |
| Verify Updated Data | Reload edit page | Shows updated data and images | ☐ |
| Submit Button Text | Check submit button | Shows "Update Car" (not "Add Car") | ☐ |
| Page Title | Check page title | Shows "Edit Car" (not "Add New Car") | ☐ |

**Image Handling in Edit Mode:**
- Existing images from Firebase are displayed separately under "Current Images"
- New images to upload are shown under "New Images to Upload"
- Users can remove existing images by clicking X
- Users can add new images up to the 5 image limit (existing + new)
- On submit, only non-removed existing images + new images are saved

### 6.3 Car Deletion

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Delete Button Visible | Check All Cars page | Delete button shown for each car | ☐ |
| Click Delete Button | Click "Delete" on a car | Confirmation modal appears | ☐ |
| Modal Content | Check modal | Shows car name and warning message | ☐ |
| Cancel Deletion | Click "Cancel" in modal | Modal closes, car remains in list | ☐ |
| Confirm Deletion | Click "Delete Car" in modal | Car deleted from Firestore | ☐ |
| List Updates | After deletion | Car removed from list immediately | ☐ |
| Database Verification | Check Firestore | Car document no longer exists | ☐ |
| Error Handling | Delete with network error | Error message shown, car not deleted | ☐ |

**Delete Functionality:**
- Delete button appears next to View and Edit buttons
- Confirmation modal shows car name and permanent deletion warning
- Deletion removes car document from Firestore (not just marking as deleted)
- List updates immediately after successful deletion
- Cancel button allows user to abort deletion

### 6.4 Car Required Fields

- Name (required)
- Brand (required)
- Number of Seats (required)
- 12-Hour Price (required)
- 24-Hour Price (required)

### 6.5 Car-Company Relationship

**CRITICAL: Verify cars are linked to correct company**

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Admin Adds Car | 1. Admin navigates to car add<br>2. Creates car | **ISSUE: Admin must select company first** | ☐ |
| Manager Adds Car | 1. Manager navigates to /manager/cars/new<br>2. Creates car | Car linked to manager's company | ☐ |
| Verify companyId | Check Firestore document | `companyId` field matches selected company | ☐ |

### 6.6 Known Issue: Admin Adding Cars

**Problem:** When admin adds a car via `/admin/cars` or `/manager/cars/new`:
- The `CarAdd` component uses `managerCompanyId` from `useAuth()`
- Admin users don't have `managerCompanyId` set
- Result: Car may be created without a company link

**Solution Required:**
- Add company dropdown selector in CarAdd for admin users
- Or create separate AdminCarAdd component

---

## 7. Multi-Tenancy Testing

### 7.1 Subdomain Detection

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Main Site | Visit http://localhost:3000 | Shows company selection modal | ☐ |
| Company Subdomain | Visit http://speedway.localhost:3000 | Shows Speedway branding and cars | ☐ |
| Invalid Subdomain | Visit http://invalid.localhost:3000 | Shows "Company Not Found" error | ☐ |
| Query Parameter | Visit http://localhost:3000?company=speedway | Same as subdomain experience | ☐ |

### 7.2 Company Selection via Modal (Main Site)

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Modal Shows on Main Site | 1. Visit localhost:3000 | Company selection modal appears | ☐ |
| Company Cards Display | Check modal content | All active companies shown with logo, name, location | ☐ |
| Search Companies | Type in search box | Companies filtered by name/location | ☐ |
| Location Filter | Select a location | Only companies in that location shown | ☐ |
| **Select Company Shows Cars** | 1. Click on a company<br>2. Modal closes | **Cars for selected company load and display** | ☐ |
| **URL Updates to Subdomain** | Click on a company | **Browser navigates to `company.localhost:3000` (or subdomain)** | ☐ |
| Hero Section Updates | After selecting company | Shows "Welcome to {Company Name}" | ☐ |
| Company Info Section | After selecting company | Shows company description, contact, service areas | ☐ |
| Change Company Button | After selecting company | "Change Company" button appears in hero | ☐ |
| Change Company Flow | 1. Click "Change Company"<br>2. Select different company | New company's cars load | ☐ |

### 7.2 Tenant-Aware Components

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Navbar Branding | Visit company subdomain | Company logo and name in navbar | ☐ |
| Footer Info | Visit company subdomain | Company contact info in footer | ☐ |
| Car Listing | Visit company subdomain | **Only shows company's cars from Firebase** | ☐ |
| Contact Section | Visit company subdomain | Shows company phone, email, whatsapp | ☐ |

### 7.3 Data Isolation

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Cars Filtered | On Speedway subdomain | Only Speedway's cars shown | ☐ |
| No Static Fallback | If company has no cars in Firebase | **Shows "No cars available"** (not demo data) | ☐ |
| Bookings Filtered | Check booking history | Only bookings for current tenant | ☐ |

### 7.4 Known Issue: Static Data Fallback

**Problem:** Home.js falls back to static `carsData` when:
- Company has no cars in Firebase
- Firebase query fails

**Expected Behavior:** Show "No cars available" message instead of demo data

**Location:** `src/pages/Home.js` lines 46-50

---

## 8. Booking Flow Testing

### 8.1 Car Details Page

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Page Load | Go to /car/:id | Car details displayed | ☐ |
| Calendar Display | Check availability calendar | Shows correct month and dates | ☐ |
| Time Slots | Check time dropdown | Shows all 24 hours (00:00-23:00) | ☐ |
| Price Display | Check pricing section | Shows 12-hour and 24-hour prices | ☐ |

### 8.2 Booking Form

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Date Selection | Select from/to dates | Dates captured correctly | ☐ |
| Time Selection | Select from/to times | Times captured correctly | ☐ |
| Duration Calculation | Select 12-hour window | Duration shows "12 hours" | ☐ |
| Price Calculation | Select dates/times | Price breakdown calculated | ☐ |
| Minimum Duration | Select < 6 hours | Validation error shown | ☐ |

### 8.3 Authentication Check

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Not Logged In | Click "Proceed to Payment" | Redirected to login | ☐ |
| Return After Login | Complete login | Returns to car details with selection preserved | ☐ |
| Logged In | Click "Proceed to Payment" | Proceeds to payment page | ☐ |

### 8.4 Payment & Confirmation

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Payment Page | After booking form | Shows booking summary | ☐ |
| Confirm Booking | Click "Pay" button | Booking created in Firestore with companyId | ☐ |
| Booking in Firestore | Check Firestore bookings collection | Booking has companyId, carId, userId fields | ☐ |
| Success Page | After confirmation | Shows booking details with booking number | ☐ |
| Booking History | Check /bookings | New booking appears | ☐ |
| Manager Dashboard | Check /manager | Booking appears in manager dashboard | ☐ |
| Admin Dashboard | Check /admin | Booking appears in admin dashboard | ☐ |

---

## 8.5 Complete User Booking Flow Test (End-to-End)

This test validates the complete user journey from login to booking completion.

### Prerequisites
- User account: abhishekgattineni@gmail.com / Abhishek@1234
- At least one company with cars in the database

### Steps

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Go to http://localhost:3000 | Homepage loads with company modal | ☐ |
| 2 | Select a company (e.g., Speedway) | Modal closes, company's cars display | ☐ |
| 3 | Verify cars shown | Only cars belonging to selected company | ☐ |
| 4 | Click "Book Now" on a car | Car details page loads | ☐ |
| 5 | Select From Date/Time | Date and time captured | ☐ |
| 6 | Select To Date/Time (12+ hours) | Duration calculated (min 6 hours) | ☐ |
| 7 | Verify price breakdown | Shows 12-hour/24-hour costs correctly | ☐ |
| 8 | Click "Proceed to Payment" (not logged in) | Redirected to /login | ☐ |
| 9 | Enter user credentials | Login form accepts input | ☐ |
| 10 | Click "Sign In" | Redirected back to car details page | ☐ |
| 11 | Verify selection persists | From/To dates and times still selected | ☐ |
| 12 | Click "Proceed to Payment" | Payment page loads with summary | ☐ |
| 13 | Click "Confirm Booking" | Booking created | ☐ |
| 14 | Check Success page | Shows complete booking details | ☐ |
| 15 | Navigate to /bookings | Booking appears in history | ☐ |
| 16 | Navigate to homepage | User can browse cars | ☐ |
| 17 | Click profile dropdown | Shows user name and menu | ☐ |
| 18 | Click "Profile" | Profile page loads | ☐ |
| 19 | Click "Bookings" | Booking history loads | ☐ |
| 20 | Click "Logout" | Session cleared, redirected | ☐ |

### Navigation Verification

| Page | URL | Works | Status |
|------|-----|-------|--------|
| Home | / | Yes | ☐ |
| Login | /login | Yes | ☐ |
| Register | /register | Yes | ☐ |
| Profile | /profile | Yes (auth required) | ☐ |
| Bookings | /bookings | Yes (auth required) | ☐ |
| Car Details | /car/:id | Yes | ☐ |
| Payment | /payment | Yes (auth required) | ☐ |
| Success | /success | Yes (auth required) | ☐ |
| Terms | /terms | Yes | ☐ |
| Privacy | /privacy | Yes | ☐ |

---

## 8.6 Manager Dashboard Testing

### 8.6.1 Manager Dashboard Access

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Manager Assignment | 1. Admin assigns user as manager<br>2. User logs in | User role set to 'manager' with companyId | ☐ |
| Manager Login | 1. Login as manager<br>2. Navigate to /manager | Manager dashboard loads | ☐ |
| Direct URL Access | 1. Logged in as manager<br>2. Go to http://localhost:3000/manager | Manager dashboard loads | ☐ |
| Dashboard Stats | Check stats cards | Shows company-specific stats (cars, bookings, revenue) | ☐ |
| Quick Actions | Check quick action cards | Shows: Add Car, Manage Bookings, Block Cars, Company Settings | ☐ |
| Recent Cars | Check recent cars section | Shows company's cars | ☐ |
| Recent Bookings | Check recent bookings section | Shows company's bookings | ☐ |
| Sidebar Navigation | Check sidebar links | Shows: Dashboard, Cars, Bookings, Company Settings | ☐ |

### 8.6.2 Company Settings

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Access Settings | Navigate to /manager/settings | Company settings page loads | ☐ |
| Load Company Data | Check form fields | All company fields pre-populated | ☐ |
| Edit Company Name | Update name and save | Company name updated in Firestore | ☐ |
| Upload Logo | Upload new logo | Logo uploaded to Firebase Storage | ☐ |
| Toggle Company Status | Click status toggle | Company status changes (active/inactive) | ☐ |
| Update Contact Info | Update phone/email | Contact info saved | ☐ |
| Update Operating Hours | Change hours and closed days | Operating hours saved | ☐ |
| Update Pricing Config | Change service charge/GST | Pricing config saved | ☐ |
| Slug Field | Check slug field | Slug field not editable (admin-only) | ☐ |

### 8.6.3 Car Management (Manager)

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| View Cars | Navigate to /manager/cars | Shows only company's cars | ☐ |
| Add Car | Click "Add Car" | Car add form loads | ☐ |
| Create Car | Fill form and submit | Car created with correct companyId | ☐ |
| Edit Car | Click "Edit" on a car | Car edit form loads with data | ☐ |
| Update Car | Modify and save | Car updated in Firestore | ☐ |
| Toggle Car Status | Click status toggle | Car status changes (active/inactive/maintenance) | ☐ |
| Delete Car | Click "Delete" and confirm | Car deleted from Firestore | ☐ |
| Block Car | Click "Block Car" in dropdown | Block car modal opens | ☐ |
| Create Block | Fill block form (dates/times) | Block created in carBlocks collection | ☐ |
| View Existing Blocks | Open block modal | Shows existing blocks for car | ☐ |
| Delete Block | Click X on a block | Block removed | ☐ |

### 8.6.4 Booking Management (Manager)

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| View Bookings | Navigate to /manager/bookings | Shows all company bookings | ☐ |
| Search Bookings | Enter search query | Bookings filtered by booking number, customer, car | ☐ |
| Filter by Status | Select status filter | Bookings filtered by status | ☐ |
| Create Offline Booking | Click "Create Offline Booking" | Offline booking form modal opens | ☐ |
| Fill Offline Booking | Enter customer details, dates, amount | Form validates correctly | ☐ |
| Submit Offline Booking | Click "Create Booking" | Booking created with bookingType: 'offline' | ☐ |
| Update Booking Status | Click status action button | Booking status updated | ☐ |
| Cancel Booking | Click "Cancel" and provide reason | Booking status set to 'cancelled' | ☐ |
| Mark Completed | Click "Mark Completed" | Booking status set to 'completed' | ☐ |
| Booking Details | Check booking card | Shows customer, car, dates, amount, status | ☐ |

### 8.6.5 Car Blocking

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Block Car Modal | Click "Block Car" on a car | Modal opens with date/time pickers | ☐ |
| Select Block Dates | Choose from/to date and time | Dates validated (to > from) | ☐ |
| Add Block Reason | Enter reason (optional) | Reason saved with block | ☐ |
| Select Block Type | Choose type (offline_booking/maintenance/other) | Type saved | ☐ |
| Create Block | Submit block form | Block created in carBlocks collection | ☐ |
| View Existing Blocks | Open block modal | Shows all existing blocks for car | ☐ |
| Delete Block | Click X on existing block | Block deleted from Firestore | ☐ |
| Block Affects Availability | Check car availability | Blocked times show as unavailable | ☐ |

### 8.6.6 Complete Manager Workflow Test (End-to-End)

This test validates the complete manager journey from assignment to managing company operations.

#### Prerequisites
- Admin account: anddhensoftware@gmail.com / Anddhen@1234
- Test user account (to be assigned as manager)
- At least one company created

#### Steps

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Admin logs in | Admin dashboard loads | ☐ |
| 2 | Navigate to /admin/managers/new | Manager assignment page loads | ☐ |
| 3 | Search for user by email | User found (must exist in system) | ☐ |
| 4 | Select company from dropdown | Company selected | ☐ |
| 5 | Click "Assign Manager" | Manager assigned, redirected to manager list | ☐ |
| 6 | Logout as admin | Session cleared | ☐ |
| 7 | Login as newly assigned manager | Manager dashboard accessible | ☐ |
| 8 | Navigate to /manager | Manager dashboard loads with company stats | ☐ |
| 9 | Check dashboard stats | Shows company's cars, bookings, revenue | ☐ |
| 10 | Navigate to /manager/cars | Car list shows company's cars | ☐ |
| 11 | Click "Add Car" | Car add form loads | ☐ |
| 12 | Fill car form and submit | Car created with correct companyId | ☐ |
| 13 | Click "Block Car" on a car | Block modal opens | ☐ |
| 14 | Fill block form (dates/times) | Block created | ☐ |
| 15 | Navigate to /manager/bookings | Booking list shows company bookings | ☐ |
| 16 | Click "Create Offline Booking" | Offline booking form opens | ☐ |
| 17 | Fill offline booking form | Booking created with bookingType: 'offline' | ☐ |
| 18 | Update booking status | Booking status changes | ☐ |
| 19 | Navigate to /manager/settings | Company settings page loads | ☐ |
| 20 | Update company name | Company name updated | ☐ |
| 21 | Toggle company status | Company status changes | ☐ |
| 22 | Verify manager can't edit slug | Slug field not editable | ☐ |
| 23 | Logout as manager | Session cleared | ☐ |
| 24 | Login as regular user | Manager acts as regular user for other companies | ☐ |

---

## 9. Known Issues & Fixes

### Issue 1: Admin Dashboard Routes Navigate to Manager Components ✅ FIXED

**Symptom:** Clicking "All Cars" or "All Bookings" in admin sidebar shows wrong content

**Location:** `src/App.js`

**Fix Applied:**
- Created `AdminCarList` component with company filter dropdown
- Created `AdminBookingList` component with company/status filters
- Created `AdminCarAdd` component with company selector
- Updated routes in `App.js` to use these components:
```javascript
<Route path="/admin/cars" element={<AdminRoute><AdminCarList /></AdminRoute>} />
<Route path="/admin/cars/new" element={<AdminRoute><AdminCarAdd /></AdminRoute>} />
<Route path="/admin/bookings" element={<AdminRoute><AdminBookingList /></AdminRoute>} />
```

---

### Issue 2: Admin Cannot Properly Add Cars to Companies ✅ FIXED

**Symptom:** When admin adds a car, `companyId` may be null or undefined

**Fix Applied:**
- Created `AdminCarAdd` component (`src/pages/admin/AdminCarAdd.js`)
- Added company selector dropdown that requires admin to select company first
- Car is now properly linked to selected company

---

### Issue 3: Home Page Shows Unrelated Static Data ✅ FIXED

**Symptom:** When visiting a company subdomain that has no cars, demo data is shown

**Fix Applied:**
- Removed static `carsData` fallback from `Home.js`
- Now shows empty state with "No cars available" message when company has no cars

---

### Issue 4: Company Selection from Modal Doesn't Show Cars ✅ FIXED

**Symptom:** Selecting a company from the modal on main site didn't load and display the company's cars

**Location:** `src/pages/Home.js`, `src/components/modals/CompanySelectModal.js`

**Fix Applied:**
- Added `handleCompanySelect` callback in `Home.js`
- Updated `CompanySelectModal` to use callback instead of redirect when provided
- Cars now load dynamically when company is selected from modal
- Added "Change Company" button to switch companies

---

### Issue 5: Car Details Page Shows "Car Not Found" ✅ FIXED

**Symptom:** After clicking on a car to view details, the page shows "Car Not Found"

**Location:** `src/pages/CarDetails.js`

**Root Cause:** 
- CarDetails.js was using static `carsData` from `../data/carsData` to find cars
- Cars added through admin panel are stored in Firebase, not static data

**Fix Applied:**
- Added import for `getCarById` from `../firebase/cars`
- Updated useEffect to fetch car from Firebase instead of static data
```javascript
const loadCar = async () => {
  try {
    const result = await getCarById(id);
    if (result.car) {
      setCar(result.car);
    }
  } catch (error) {
    console.error('Error loading car:', error);
  } finally {
    setLoading(false);
  }
};

loadCar();
```

---

### Issue 6: Car Edit Page Not Loading Existing Data ✅ FIXED

**Symptom:** Clicking "Edit" on a car in admin's All Cars list shows blank form instead of pre-populated data

**Location:** `src/pages/admin/AdminCarAdd.js`

**Root Cause:**
- Component was missing `useParams` to detect edit mode
- No logic to load existing car data when ID present in URL
- Image handling didn't separate existing vs new images

**Fix Applied:**
- Added `useParams` to get car ID from `/admin/cars/:id/edit` route
- Added `isEditMode` flag based on presence of ID
- Created `loadCarData` function to fetch and populate existing car data
- Separated image handling:
  - `existingImages` state for current car images
  - `imagePreviews` state for new images being uploaded
  - `removeExistingImage()` and `removeNewImage()` functions
- Updated `handleSubmit` to use `updateCar()` in edit mode, `createCar()` in add mode
- Company selector now disabled in edit mode
- Submit button text changes: "Add Car" → "Update Car"
- Page title changes: "Add New Car" → "Edit Car"

**Files Modified:**
- `src/pages/admin/AdminCarAdd.js` - Added edit mode support, image handling separation

---

### Issue 7: Bookings Not Showing in Manager/Admin Dashboards ✅ FIXED

**Symptom:** Bookings created by users were not appearing in manager or admin dashboards

**Location:** `src/pages/Payment.js`, `src/pages/BookingHistory.js`

**Root Cause:**
- Payment.js was using `addBooking` from `../data/carsData.js` which saved to localStorage
- Bookings were not being saved to Firestore
- BookingHistory.js was reading from localStorage instead of Firestore

**Fix Applied:**
- Updated Payment.js to use Firebase `createBooking` function
- Added `companyId` from car object when creating bookings
- Updated to use `useAuth` for user info instead of localStorage
- Updated BookingHistory.js to use `getBookingsByUser` from Firebase
- All bookings now saved to Firestore with proper `companyId` field
- Bookings now appear in manager dashboard (filtered by companyId)
- Bookings now appear in admin dashboard (all bookings)

**Files Modified:**
- `src/pages/Payment.js` - Changed from localStorage to Firebase
- `src/pages/BookingHistory.js` - Changed from localStorage to Firebase

---

## 10. Regression Testing Checklist

Run this checklist after any significant code changes:

### Core Functionality
- [ ] Admin login works
- [ ] User login works
- [ ] Admin dashboard loads
- [ ] Company onboarding works
- [ ] Car addition works with correct company linking
- [ ] Subdomain switching works
- [ ] Car details page loads
- [ ] Booking form calculates correctly

### Multi-Tenancy
- [ ] Company branding shows on subdomain
- [ ] Cars filtered by company
- [ ] No cross-tenant data leakage
- [ ] Main site shows company selector

### Data Integrity
- [ ] Cars have correct `companyId`
- [ ] Bookings have correct `companyId`
- [ ] User roles are correct

### Error Handling
- [ ] Invalid subdomain shows error
- [ ] Network errors handled gracefully
- [ ] Form validation works

---

## Appendix A: Firebase Data Verification

### Check Car-Company Relationship

1. Go to Firebase Console > Firestore
2. Open `cars` collection
3. For each car document, verify:
   - `companyId` field exists
   - `companyId` matches a valid company document

### Check Company Setup

1. Open `companies` collection
2. For each company, verify:
   - `slug` field is unique and lowercase
   - `status` is "active" or "inactive"
   - Required fields are populated

### Query: Get Cars by Company

```javascript
// Firebase Console > Rules Playground
db.collection('cars').where('companyId', '==', 'YOUR_COMPANY_ID').get()
```

---

## Appendix B: Testing URLs

| Page | URL | Auth Required |
|------|-----|---------------|
| Home (Main Site) | http://localhost:3000 | No |
| Home (Company) | http://speedway.localhost:3000 | No |
| Login | /login | No |
| Register | /register | No |
| Car Details | /car/:id | No |
| Profile | /profile | Yes (User) |
| Booking History | /bookings | Yes (User) |
| Admin Dashboard | /admin | Yes (Admin) |
| Company List | /admin/companies | Yes (Admin) |
| Add Company | /admin/companies/new | Yes (Admin) |
| Manager Dashboard | /manager | Yes (Manager) |
| Manager Cars | /manager/cars | Yes (Manager) |
| Manager Bookings | /manager/bookings | Yes (Manager) |
| Manager Settings | /manager/settings | Yes (Manager) |
| Add Car | /manager/cars/new | Yes (Manager) |
| Edit Car | /manager/cars/:id | Yes (Manager) |

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | Feb 2026 | Initial document with known issues |
| 1.1.0 | Feb 2026 | Added company selection modal tests, user booking flow E2E test, marked issues as fixed |
| 1.2.0 | Feb 2026 | Added car editing tests (6.2), documented Issue 6 fix for edit page data loading and image handling |
| 1.3.0 | Feb 2026 | Added car deletion tests (6.3), documented delete functionality with confirmation modal |
| 1.4.0 | Feb 2026 | Added manager dashboard testing section (8.6), car blocking tests, booking flow fix (Issue 7), updated routes table |

---

**End of Testing Document**
