# Car Booking - Email Notifications

Firebase Cloud Functions that send email notifications when reservations are created or updated.

## Setup

### 1. Install dependencies

```bash
cd functions
npm install
```

### 2. Resend account

1. Sign up at [resend.com](https://resend.com)
2. Add and verify **anddhensoftware@gmail.com** as a sender (Settings → Domains / Senders)
3. Create an API key (API Keys → Create)
4. Copy the key (starts with `re_`)

### 3. Configure Firebase

```bash
firebase functions:config:set resend.key="re_YOUR_API_KEY_HERE"
```

### 4. Deploy

```bash
firebase deploy --only functions
```

## Email Triggers

| Event | Customer | Manager |
|-------|----------|---------|
| New reservation created | ✓ Reservation submitted | ✓ New reservation pending |
| Status → Confirmed | ✓ Reservation confirmed | ✓ Reservation confirmed |
| Status → Cancelled | ✓ Reservation cancelled | ✓ Reservation cancelled |
| Status → Completed | ✓ Trip completed | ✓ Trip completed |
| Other fields updated | ✓ Reservation updated | ✓ Reservation updated |

## Sender

- **From:** anddhensoftware@gmail.com
- **Name:** Car Booking

Managers receive emails if they are associated with the booking's company (`users` where `companyId` matches and `role == 'manager'`).
