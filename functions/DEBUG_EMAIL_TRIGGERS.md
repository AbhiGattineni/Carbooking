# Debugging Email Triggers (Functions Not Firing)

If `onBookingCreated` and `onBookingUpdated` show 0 invocations, follow these steps.

## 1. Verify the booking is created in Firestore

1. Open **Firebase Console** → **Firestore Database**
2. Create a new reservation from your app
3. Check if a new document appears in the `bookings` collection
4. Note the document ID

If no document appears, the issue is in the app (createBooking), not the functions.

## 2. Check which Firestore database is used

- Firestore triggers listen to the **(default)** database only
- If your app uses a **named database** (e.g. `getFirestore(app, 'other-db')`), triggers won't fire
- In `src/firebase/config.js`, `getFirestore(app)` uses the default database ✓

## 3. View function logs

**Firebase Console:**
1. **Functions** → select `onBookingCreated` or `onBookingUpdated`
2. Click **Logs** (or "View in Cloud Logging")
3. Look for `[onBookingCreated] Triggered for booking:` or errors

**Google Cloud Console:**
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Select project **carbooking-112fd**
3. **Logging** → **Logs Explorer**
4. Filter: `resource.type="cloud_function"` AND `resource.labels.function_name="onBookingCreated"`
5. Time range: Last 24 hours

If you see **no logs at all**, the function is never invoked (trigger not firing).

## 4. Redeploy and test

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

Wait 1–2 minutes, then create a new reservation. Check logs again.

## 5. Enable required APIs

Ensure these are enabled in Google Cloud:
- Cloud Functions API
- Eventarc API (for Firestore triggers)
- Cloud Firestore API

**Google Cloud Console** → **APIs & Services** → **Enabled APIs**

## 6. Test with an HTTP function (optional)

Add a temporary HTTP function to confirm functions run:

```javascript
exports.testEmail = functions.https.onRequest((req, res) => {
  console.log('Test function called');
  res.send('OK');
});
```

Deploy, then visit the function URL. If it works, the issue is specific to Firestore triggers.

## 7. Check Eventarc / trigger registration

**Google Cloud Console** → **Eventarc** → **Triggers**

Look for triggers linked to your Firestore `bookings` collection. If none exist, the Firestore trigger may not be registered correctly.
