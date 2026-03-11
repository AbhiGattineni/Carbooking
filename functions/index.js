const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const { Resend } = require('resend');

admin.initializeApp();

const resendApiKey = defineSecret('RESEND_API_KEY');
const SENDER_EMAIL = 'anddhensoftware@gmail.com';
const SENDER_NAME = 'Car Booking';

/**
 * Get managers associated with a company (for email notifications)
 */
async function getManagerEmails(companyId) {
  if (!companyId) return [];
  try {
    const snapshot = await admin.firestore()
      .collection('users')
      .where('companyId', '==', companyId)
      .where('role', '==', 'manager')
      .get();
    
    const emails = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if (data.email) emails.push(data.email);
    });
    return emails;
  } catch (err) {
    console.error('Error fetching managers:', err);
    return [];
  }
}

/**
 * Get company details
 */
async function getCompany(companyId) {
  if (!companyId) return null;
  try {
    const doc = await admin.firestore().collection('companies').doc(companyId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  } catch (err) {
    console.error('Error fetching company:', err);
    return null;
  }
}

/**
 * Format booking details for email
 */
function formatBookingForEmail(booking) {
  const fromDate = booking.fromDateTime ? new Date(booking.fromDateTime).toLocaleString('en-IN') : 'N/A';
  const toDate = booking.toDateTime ? new Date(booking.toDateTime).toLocaleString('en-IN') : 'N/A';
  const carName = booking.carDetails?.name || 'Car';
  const customerName = booking.customerDetails?.name || 'Customer';
  const total = booking.totalAmount != null ? `₹${Number(booking.totalAmount).toFixed(2)}` : 'N/A';
  return { fromDate, toDate, carName, customerName, total, bookingNumber: booking.bookingNumber || '' };
}

/**
 * Send email via Resend
 */
async function sendEmail({ to, subject, html }, apiKey) {
  const from = `${SENDER_NAME} <${SENDER_EMAIL}>`;
  const toList = Array.isArray(to) ? to : [to];

  console.log('[sendEmail] Attempting send:', {
    to: toList,
    from,
    subject,
    bodyPreview: html ? html.substring(0, 100) + (html.length > 100 ? '...' : '') : '(empty)'
  });

  if (!to || !subject || !html) {
    console.warn('[sendEmail] Missing required fields:', { to, hasSubject: !!subject, hasHtml: !!html });
    return { error: 'Missing required fields' };
  }
  if (!apiKey) {
    console.warn('RESEND_API_KEY not configured - skipping email');
    return { skipped: true };
  }
  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: toList,
      subject,
      html
    });
    if (error) {
      console.error('[sendEmail] Resend API error:', { to: toList, subject, error: error.message });
      return { error: error.message };
    }
    console.log('[sendEmail] Sent successfully:', { to: toList, subject, id: data?.id });
    return { success: true, id: data?.id };
  } catch (err) {
    console.error('[sendEmail] Resend exception:', err);
    return { error: err.message };
  }
}

/**
 * Email templates
 */
function getEmailTemplate(type, { booking, company, change, previousStatus }) {
  const { fromDate, toDate, carName, customerName, total, bookingNumber } = formatBookingForEmail(booking);
  const companyName = company?.name || 'Car Rental';

  const baseInfo = `
    <p><strong>Booking #:</strong> ${bookingNumber}</p>
    <p><strong>Car:</strong> ${carName}</p>
    <p><strong>From:</strong> ${fromDate}</p>
    <p><strong>To:</strong> ${toDate}</p>
    <p><strong>Total:</strong> ${total}</p>
  `;

  const templates = {
    customer_new: {
      subject: `Reservation Submitted - ${bookingNumber}`,
      html: `
        <h2>Reservation Submitted</h2>
        <p>Your car reservation has been submitted successfully and is pending approval.</p>
        ${baseInfo}
        <p>You will receive a confirmation email once the manager approves your reservation.</p>
        <p>— ${companyName}</p>
      `
    },
    customer_confirmed: {
      subject: `Reservation Confirmed - ${bookingNumber}`,
      html: `
        <h2>Reservation Confirmed</h2>
        <p>Your car reservation has been confirmed by ${companyName}.</p>
        ${baseInfo}
        <p>Please arrive on time for pickup. Contact the rental company for any questions.</p>
        <p>— ${companyName}</p>
      `
    },
    customer_cancelled: {
      subject: `Reservation Cancelled - ${bookingNumber}`,
      html: `
        <h2>Reservation Cancelled</h2>
        <p>Your car reservation has been cancelled.</p>
        ${baseInfo}
        <p>Reason: ${booking.cancellationReason || 'Not specified'}</p>
        <p>— ${companyName}</p>
      `
    },
    customer_completed: {
      subject: `Trip Completed - ${bookingNumber}`,
      html: `
        <h2>Trip Completed</h2>
        <p>Your rental has been marked as completed. Thank you for choosing ${companyName}.</p>
        ${baseInfo}
        <p>— ${companyName}</p>
      `
    },
    customer_updated: {
      subject: `Reservation Updated - ${bookingNumber}`,
      html: `
        <h2>Reservation Updated</h2>
        <p>Your car reservation has been updated by ${companyName}.</p>
        ${baseInfo}
        <p>Please check your booking details.</p>
        <p>— ${companyName}</p>
      `
    },
    manager_new: {
      subject: `New Reservation Pending - ${bookingNumber}`,
      html: `
        <h2>New Reservation Pending Approval</h2>
        <p>Customer <strong>${customerName}</strong> has submitted a new reservation.</p>
        ${baseInfo}
        <p>Please log in to approve or reject this reservation.</p>
        <p>— ${companyName}</p>
      `
    },
    manager_confirmed: {
      subject: `Reservation Confirmed - ${bookingNumber}`,
      html: `
        <h2>Reservation Confirmed</h2>
        <p>The reservation for ${customerName} has been confirmed.</p>
        ${baseInfo}
        <p>— ${companyName}</p>
      `
    },
    manager_cancelled: {
      subject: `Reservation Cancelled - ${bookingNumber}`,
      html: `
        <h2>Reservation Cancelled</h2>
        <p>The reservation for ${customerName} has been cancelled.</p>
        ${baseInfo}
        <p>Reason: ${booking.cancellationReason || 'Not specified'}</p>
        <p>— ${companyName}</p>
      `
    },
    manager_completed: {
      subject: `Trip Completed - ${bookingNumber}`,
      html: `
        <h2>Trip Completed</h2>
        <p>The reservation for ${customerName} has been marked as completed.</p>
        ${baseInfo}
        <p>— ${companyName}</p>
      `
    },
    manager_updated: {
      subject: `Reservation Updated - ${bookingNumber}`,
      html: `
        <h2>Reservation Updated</h2>
        <p>The reservation for ${customerName} has been updated.</p>
        ${baseInfo}
        <p>— ${companyName}</p>
      `
    }
  };

  return templates[type] || null;
}

/**
 * On reservation created - send to customer and managers
 */
exports.onBookingCreated = onDocumentCreated(
  {
    document: 'bookings/{bookingId}',
    secrets: [resendApiKey]
  },
  async (event) => {
    const apiKey = resendApiKey.value();
    const snap = event.data;
    const bookingId = event.params.bookingId;

    console.log('[onBookingCreated] Triggered for booking:', bookingId);

    const booking = { id: snap.id, ...snap.data() };
    const company = await getCompany(booking.companyId);
    const managerEmails = await getManagerEmails(booking.companyId);
    const customerEmail = booking.customerDetails?.email;

    console.log('[onBookingCreated] Email context:', {
      customerEmail: customerEmail || '(missing)',
      managerEmails,
      companyName: company?.name
    });

    const promises = [];

    if (customerEmail) {
      const t = getEmailTemplate('customer_new', { booking, company });
      if (t) promises.push(sendEmail({ to: customerEmail, subject: t.subject, html: t.html }, apiKey));
    }

    managerEmails.forEach(email => {
      const t = getEmailTemplate('manager_new', { booking, company });
      if (t) promises.push(sendEmail({ to: email, subject: t.subject, html: t.html }, apiKey));
    });

    console.log('[onBookingCreated] Sending', promises.length, 'email(s)');
    const results = await Promise.allSettled(promises);
    results.forEach((r, i) => {
      if (r.status === 'fulfilled' && r.value?.error) {
        console.error('[onBookingCreated] Email', i + 1, 'failed:', r.value.error);
      } else if (r.status === 'rejected') {
        console.error('[onBookingCreated] Email', i + 1, 'rejected:', r.reason);
      }
    });
  }
);

/**
 * On reservation updated - send to customer and managers
 */
exports.onBookingUpdated = onDocumentUpdated(
  {
    document: 'bookings/{bookingId}',
    secrets: [resendApiKey]
  },
  async (event) => {
    const apiKey = resendApiKey.value();
    const change = event.data;
    const bookingId = event.params.bookingId;

    console.log('[onBookingUpdated] Triggered for booking:', bookingId);

    const before = change.before.data();
    const after = change.after.data();
    const booking = { id: change.after.id, ...after };

    const statusChanged = before.status !== after.status;
    const company = await getCompany(booking.companyId);
    const managerEmails = await getManagerEmails(booking.companyId);
    const customerEmail = booking.customerDetails?.email;

    console.log('[onBookingUpdated] Email context:', {
      beforeStatus: before.status,
      afterStatus: after.status,
      statusChanged,
      customerEmail: customerEmail || '(missing)',
      managerEmails,
      companyName: company?.name
    });

    const promises = [];

    if (statusChanged) {
      if (after.status === 'confirmed') {
        if (customerEmail) {
          const t = getEmailTemplate('customer_confirmed', { booking, company });
          if (t) promises.push(sendEmail({ to: customerEmail, subject: t.subject, html: t.html }, apiKey));
        }
        managerEmails.forEach(email => {
          const t = getEmailTemplate('manager_confirmed', { booking, company });
          if (t) promises.push(sendEmail({ to: email, subject: t.subject, html: t.html }, apiKey));
        });
      } else if (after.status === 'cancelled') {
        if (customerEmail) {
          const t = getEmailTemplate('customer_cancelled', { booking, company });
          if (t) promises.push(sendEmail({ to: customerEmail, subject: t.subject, html: t.html }, apiKey));
        }
        managerEmails.forEach(email => {
          const t = getEmailTemplate('manager_cancelled', { booking, company });
          if (t) promises.push(sendEmail({ to: email, subject: t.subject, html: t.html }, apiKey));
        });
      } else if (after.status === 'completed') {
        if (customerEmail) {
          const t = getEmailTemplate('customer_completed', { booking, company });
          if (t) promises.push(sendEmail({ to: customerEmail, subject: t.subject, html: t.html }, apiKey));
        }
        managerEmails.forEach(email => {
          const t = getEmailTemplate('manager_completed', { booking, company });
          if (t) promises.push(sendEmail({ to: email, subject: t.subject, html: t.html }, apiKey));
        });
      }
    } else {
      if (customerEmail) {
        const t = getEmailTemplate('customer_updated', { booking, company, previousStatus: before.status });
        if (t) promises.push(sendEmail({ to: customerEmail, subject: t.subject, html: t.html }, apiKey));
      }
      managerEmails.forEach(email => {
        const t = getEmailTemplate('manager_updated', { booking, company });
        if (t) promises.push(sendEmail({ to: email, subject: t.subject, html: t.html }, apiKey));
      });
    }

    console.log('[onBookingUpdated] Sending', promises.length, 'email(s)');
    const results = await Promise.allSettled(promises);
    results.forEach((r, i) => {
      if (r.status === 'fulfilled' && r.value?.error) {
        console.error('[onBookingUpdated] Email', i + 1, 'failed:', r.value.error);
      } else if (r.status === 'rejected') {
        console.error('[onBookingUpdated] Email', i + 1, 'rejected:', r.reason);
      }
    });
  }
);
