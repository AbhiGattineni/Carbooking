# User Agreement & Details Collection - Implementation Plan

## Analysis of Forms

### Current Profile Fields
- ✅ Full Name (displayName) - exists
- ✅ Email - exists (read-only)
- ⚠️ Phone - exists but optional, needs to be required
- ❌ Aadhar Number - **NEW**
- ❌ Alternate Mobile Number - **NEW**
- ❌ WhatsApp Number - **NEW**
- ❌ Address - **NEW**

### Current Booking Fields
- ✅ Date & Time - exists
- ✅ Vehicle Type - exists (car selection)
- ❌ Timespan (12 hrs / 24 hrs / days) - **NEW**
- ❌ Terms & Conditions Agreement - **NEW**
- ❌ Digital Signature - **NEW**

### Terms & Conditions to Add
1. Customer should capture scratches of the particular car themselves
2. Extra km charges: 5 seater - ₹6/km, 7 seater - ₹8/km
3. Extra hour charges: 5 seater - ₹250/hr, 7 seater - ₹350/hr
4. Fuel not included in package
5. Fuel should be same while returning
6. No insurance provided - customer bears all costs
7. Customer should inform 1 hour before handover
8. Proofs will be returned after vehicle check
9. Customer can report inconveniences
10. Not allowed to use vehicle for illegal activities

---

## Implementation Plan

### Phase 1: Profile Page Updates

#### 1.1 Add New Fields to Profile Form
**Fields to add:**
- Aadhar Number (text input, required)
- Alternate Mobile Number (tel input, optional)
- WhatsApp Number (tel input, optional)
- Address (textarea, required)

**Make required:**
- Phone Number (currently optional)

**Location:** `src/pages/Profile.js`

#### 1.2 Update User Profile Schema
**Firestore `users` collection - add fields:**
```javascript
{
  // Existing fields...
  displayName: "John Doe",
  phone: "+91 9876543210",        // Make required
  email: "user@example.com",
  
  // New fields
  aadharNumber: "1234 5678 9012",  // Required
  alternatePhone: "+91 9876543211", // Optional
  whatsappNumber: "+91 9876543210", // Optional
  address: "123 Main St, City, State, PIN" // Required
}
```

**Location:** `src/firebase/users.js` - `updateUserProfile` function

#### 1.3 Validation
- Aadhar Number: 12 digits (with or without spaces)
- Phone/Alternate/WhatsApp: 10 digits (Indian format)
- Address: Minimum 10 characters

---

### Phase 2: Booking Flow Updates

#### 2.1 Add Timespan Selection
**Location:** `src/pages/CarDetails.js` or `src/pages/Payment.js`

**Options:**
- 12 Hours
- 24 Hours
- Custom (days) - calculated from date/time selection

**Note:** Current system calculates duration from date/time. We can:
- Option A: Keep current system, add "timespan" as display/confirmation only
- Option B: Add timespan selector that auto-fills date/time

**Recommendation:** Option A (display only) - less disruptive

#### 2.2 Add Terms & Conditions Section
**Location:** `src/pages/Payment.js` (before payment button)

**Components needed:**
1. Terms & Conditions display (scrollable, all 10 points)
2. Agreement checkbox: "I agree to all terms and conditions"
3. Digital signature canvas
4. Signature capture button

#### 2.3 Digital Signature Component
**New component:** `src/components/SignaturePad.js`

**Features:**
- Canvas-based signature drawing
- Clear button
- Save signature as base64 image
- Display signature preview

**Libraries to consider:**
- `react-signature-canvas` (recommended)
- Or custom canvas implementation

#### 2.4 Update Booking Schema
**Firestore `bookings` collection - add fields:**
```javascript
{
  // Existing fields...
  
  // New fields
  timespan: "24 hours", // "12 hours" | "24 hours" | "X days"
  termsAgreed: true,   // Boolean
  signature: {
    image: "data:image/png;base64,...", // Base64 image
    signedAt: Timestamp,
    signedBy: "user-id"
  }
}
```

---

### Phase 3: Profile Validation in Booking Flow

#### 3.1 Check Required Fields Before Booking
**Location:** `src/pages/Payment.js`

**Validation:**
- Check if all required profile fields are filled:
  - Full Name ✅
  - Phone ✅ (make required)
  - Aadhar Number ✅
  - Address ✅

**If missing:**
- Show alert with missing fields
- Redirect to profile page with pre-filled form
- Return to booking after saving

---

### Phase 4: Manager/Admin Views

#### 4.1 Display Customer Details
**Location:** `src/pages/manager/BookingList.js` and `src/pages/admin/AdminBookingList.js`

**Show:**
- Full Name
- Aadhar Number (masked: XXXX XXXX 9012)
- Mobile Number
- Alternate Mobile (if available)
- WhatsApp Number (if available)
- Email
- Address

#### 4.2 Display Signature
**Location:** Same as above

**Show:**
- Signature image
- Signed date/time
- "View Signature" button → Modal with full signature

---

## Questions for Clarification

1. **Timespan Selection:**
   - Should timespan be a selector that auto-fills date/time, or just a display/confirmation of calculated duration?
   - **Recommendation:** Display only (less disruptive)

2. **Aadhar Number Format:**
   - Should we accept with/without spaces? (e.g., "1234 5678 9012" or "123456789012")
   - Should we mask it in display? (e.g., "XXXX XXXX 9012")

3. **Signature:**
   - Should signature be required or optional?
   - Should users be able to re-sign if they make a mistake?

4. **Terms & Conditions:**
   - Should terms be editable by admin/manager, or hardcoded?
   - Should we store terms version with each booking?

5. **Profile Field Requirements:**
   - Should alternate phone and WhatsApp be optional or required?
   - Should we validate WhatsApp number format differently?

6. **Address Format:**
   - Single textarea or structured fields (Street, City, State, PIN)?
   - **Recommendation:** Single textarea (simpler, matches form)

7. **Timespan Display:**
   - For bookings > 24 hours, should we show "2 days" or "48 hours"?
   - **Recommendation:** Show both (e.g., "2 days (48 hours)")

---

## Implementation Order

1. ✅ Update Profile Page with new fields
2. ✅ Update user profile schema and validation
3. ✅ Add profile field validation in booking flow
4. ✅ Add Terms & Conditions section to Payment page
5. ✅ Create SignaturePad component
6. ✅ Integrate signature capture in Payment page
7. ✅ Update booking schema to store signature
8. ✅ Add timespan display in booking
9. ✅ Update Manager/Admin views to show customer details and signature
10. ✅ Test complete flow

---

## Dependencies

**New npm packages needed:**
```bash
npm install react-signature-canvas
```

---

## Files to Modify

1. `src/pages/Profile.js` - Add new fields
2. `src/firebase/users.js` - Update schema
3. `src/pages/Payment.js` - Add terms, signature, validation
4. `src/pages/CarDetails.js` - Add timespan display (optional)
5. `src/pages/manager/BookingList.js` - Show customer details & signature
6. `src/pages/admin/AdminBookingList.js` - Show customer details & signature
7. `src/firebase/bookings.js` - Update createBooking to include new fields
8. `src/components/SignaturePad.js` - **NEW** component

---

## Testing Checklist

- [ ] Profile page saves all new fields correctly
- [ ] Validation works for all fields
- [ ] Booking flow checks for required profile fields
- [ ] Terms & Conditions display correctly
- [ ] Signature capture works on mobile and desktop
- [ ] Signature is stored with booking
- [ ] Manager can view customer details
- [ ] Manager can view signature
- [ ] Admin can view customer details
- [ ] Admin can view signature
- [ ] Timespan displays correctly for all durations
