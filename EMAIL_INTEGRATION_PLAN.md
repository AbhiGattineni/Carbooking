# Email Integration Plan for Reservation Updates

## Summary of Requirements

**Emails to CUSTOMER:**
1. Reservation created (user makes a reservation)
2. Reservation edited (dates, status, etc.)
3. Reservation cancelled
4. When admin/manager confirms/cancels/edits the reservation

**Emails to MANAGER:**
1. New reservation created
2. Reservation edited by customer
3. Reservation cancelled by customer
4. Reservation confirmed/cancelled/edited by admin/manager

## Current Codebase Analysis

### Booking Flow
- **Create:** `Payment.js` → `createBooking()` in `firebase/bookings.js`
- **Update (status):** `AdminBookingList.js`, `BookingList.js` (manager) → `updateBooking()`
- **Cancel:** `AdminBookingList.js`, `BookingList.js` → `cancelBooking()`
- **Customer edit:** No customer edit flow exists currently (users cannot change dates/times)

### Data Available
- **Booking:** `customerDetails` (name, email, phone), `carDetails`, `companyId`, `status`, `bookingNumber`
- **Company:** `email`, `name`, `phone` (from CompanyOnboard)
- **Manager:** `getManagersByCompany(companyId)` returns users with `email`

## Implementation Approach: Firebase Cloud Functions

**Why Cloud Functions:**
- Server-side (API keys stay secure)
- Triggers automatically on Firestore writes
- No changes needed to existing client code
- Single source of truth for all email logic

**Email Service Options:**
1. **Resend** – Simple API, 3,000 emails/month free
2. **SendGrid** – 100 emails/day free
3. **Mailgun** – 5,000 emails/month (first 3 months)
4. **Nodemailer + SMTP** – Use existing SMTP (Gmail, etc.)

## Email Triggers

| Event | Trigger | Customer Email | Manager Email |
|-------|---------|----------------|----------------|
| New reservation | onCreate | "Reservation submitted" | "New reservation pending" |
| Status → confirmed | onUpdate | "Reservation confirmed" | "Reservation confirmed" |
| Status → cancelled | onUpdate | "Reservation cancelled" | "Reservation cancelled" |
| Status → completed | onUpdate | "Trip completed" | "Trip completed" |
| Other edits (dates, etc.) | onUpdate | "Reservation updated" | "Reservation updated" |

## Questions Before Implementation

1. **Email service:** Which do you prefer?
   - Resend (recommended – simple, good free tier)
   - SendGrid
   - Gmail SMTP (your existing email)
   - Other?

2. **"From" address:** What email should appear as sender? (e.g., `noreply@rentsacar.com` or `bookings@yourdomain.com`)

3. **Customer edit:** There is no customer edit flow today. Should we:
   - Add it (customer can change dates before confirmation)?
   - Skip customer-edit emails for now?

4. **Firebase plan:** Cloud Functions require Blaze (pay-as-you-go). Are you on Blaze? (Free tier includes 2M invocations/month)

5. **Manager emails:** Send to all managers of the company, or only the primary/assigned manager?
