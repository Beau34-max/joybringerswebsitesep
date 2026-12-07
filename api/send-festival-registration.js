/* ============================================================
   JOYBRINGERS — Tyne & Tees Impact Festival Registration
   /api/send-festival-registration.js

   1) Saves registration to Supabase (event_registrations table)
   2) Sends branded confirmation email to the registrant (Resend)
   3) Sends a summary notification to info@joybringerscharity.org
   ============================================================ */

const FROM      = 'Joybringers Charity <bookings@joybringerscharity.org>';
const NOTIFY_TO = 'info@joybringerscharity.org';

const EVENT_NAME     = 'Tyne & Tees Impact Festival 2027';
const EVENT_DATE_STR = 'Saturday, 19 June 2027';
const EVENT_TIME_STR = 'All Day | Doors Open 9:00 AM';
const EVENT_VENUE    = '3rd Floor, The Light Box Q2, Quorum Business Park, Longbenton, Newcastle upon Tyne NE12 8EU';

/* ── Registrant confirmation email ── */
function confirmationHtml(d) {
  const involvementRows = d.involvement && d.involvement.length
    ? d.involvement.map(i => `<li style="margin-bottom:4px;">${i}</li>`).join('')
    : '<li>Attendee</li>';

  return `
<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:auto;background:#0a1628;border-radius:14px;overflow:hidden;">

  <!-- Header -->
  <div style="background:linear-gradient(135deg,#0a1628 0%,#0a2535 50%,#071d2a 100%);padding:40px 32px;text-align:center;border-bottom:3px solid #0a8fa0;">
    <p style="color:#1ab3c8;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.18em;margin:0 0 10px;">Registration Confirmed</p>
    <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 6px;line-height:1.3;">Tyne &amp; Tees<br>Impact Festival 2027</h1>
    <p style="color:rgba(255,255,255,.65);font-size:13px;margin:0;">Hosted by Joybringers Charity</p>
  </div>

  <!-- Body -->
  <div style="padding:36px 32px;background:#0d1f38;">
    <p style="font-size:15px;color:#e8f0f8;margin:0 0 8px;">Dear ${d.first_name},</p>
    <p style="color:#7d9ab8;line-height:1.75;margin:0 0 28px;font-size:14px;">
      Thank you for registering for the Tyne &amp; Tees Impact Festival 2027. We are delighted to have you join us!
      We will be in touch with full programme details as the date approaches.
    </p>

    <!-- Booking ref -->
    <div style="background:rgba(10,143,160,.12);border:1px solid rgba(26,179,200,.3);border-radius:10px;padding:18px 22px;margin:0 0 28px;text-align:center;">
      <p style="font-size:11px;font-weight:700;color:#1ab3c8;margin:0 0 5px;letter-spacing:.12em;text-transform:uppercase;">Your Registration Reference</p>
      <p style="font-size:28px;font-weight:800;color:#ffffff;margin:0;letter-spacing:.08em;">${d.booking_ref || '—'}</p>
      <p style="font-size:12px;color:#7d9ab8;margin:6px 0 0;">Please quote this in all correspondence.</p>
    </div>

    <!-- Event details -->
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin:0 0 28px;border-radius:10px;overflow:hidden;">
      <tr style="background:rgba(255,255,255,.05);">
        <td style="padding:11px 14px;font-weight:600;color:#ccd9e8;width:38%;">Festival</td>
        <td style="padding:11px 14px;color:#e8f0f8;">${EVENT_NAME}</td>
      </tr>
      <tr>
        <td style="padding:11px 14px;font-weight:600;color:#ccd9e8;">Date</td>
        <td style="padding:11px 14px;color:#e8f0f8;">${EVENT_DATE_STR}</td>
      </tr>
      <tr style="background:rgba(255,255,255,.05);">
        <td style="padding:11px 14px;font-weight:600;color:#ccd9e8;">Time</td>
        <td style="padding:11px 14px;color:#e8f0f8;">${EVENT_TIME_STR}</td>
      </tr>
      <tr>
        <td style="padding:11px 14px;font-weight:600;color:#ccd9e8;">Venue</td>
        <td style="padding:11px 14px;color:#e8f0f8;">${EVENT_VENUE}</td>
      </tr>
      <tr style="background:rgba(255,255,255,.05);">
        <td style="padding:11px 14px;font-weight:600;color:#ccd9e8;">Organisation</td>
        <td style="padding:11px 14px;color:#e8f0f8;">${d.organisation || '—'}</td>
      </tr>
      <tr>
        <td style="padding:11px 14px;font-weight:600;color:#ccd9e8;vertical-align:top;">Attending as</td>
        <td style="padding:11px 14px;color:#e8f0f8;"><ul style="margin:0;padding-left:18px;">${involvementRows}</ul></td>
      </tr>
    </table>

    <p style="color:#7d9ab8;line-height:1.75;font-size:14px;margin:0 0 24px;">
      If you have any questions, reply to this email or contact us at
      <a href="mailto:info@joybringerscharity.org" style="color:#1ab3c8;">info@joybringerscharity.org</a>
      or call <a href="tel:01916030219" style="color:#1ab3c8;">0191 603 0219</a>.
    </p>

    <p style="color:#7d9ab8;font-size:14px;margin:0 0 4px;">See you in June,</p>
    <p style="font-weight:700;color:#1ab3c8;font-size:14px;margin:0;">The Joybringers Team</p>
  </div>

  <!-- Footer -->
  <div style="background:#071020;padding:18px 28px;text-align:center;">
    <p style="font-size:11px;color:rgba(255,255,255,.4);margin:0;line-height:1.8;">
      Joybringers Ltd &middot; 3rd Floor, The Light Box Q2, Quorum Business Park, Benton Ln, Longbenton, Newcastle upon Tyne NE12 8EU<br>
      <a href="mailto:info@joybringerscharity.org" style="color:#1ab3c8;">info@joybringerscharity.org</a>
      &middot; Registered Charity No. 1212606 &middot; Company No. 15400265
    </p>
  </div>
</div>`;
}

/* ── Charity notification email ── */
function notificationHtml(d) {
  const involvementList = d.involvement && d.involvement.length
    ? d.involvement.join(', ')
    : 'Not specified';

  return `
<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
  <div style="background:#0a1628;padding:24px 28px;">
    <p style="color:#1ab3c8;font-size:11px;text-transform:uppercase;letter-spacing:.12em;font-weight:700;margin:0 0 6px;">New Registration</p>
    <h2 style="color:#fff;font-size:18px;font-weight:700;margin:0;">Tyne &amp; Tees Impact Festival 2027</h2>
  </div>
  <div style="padding:28px;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 0;font-weight:600;color:#111;width:40%;">Name</td><td style="color:#444;">${d.first_name} ${d.last_name || ''}</td></tr>
      <tr><td style="padding:8px 0;font-weight:600;color:#111;">Organisation</td><td style="color:#444;">${d.organisation || '—'}</td></tr>
      <tr><td style="padding:8px 0;font-weight:600;color:#111;">Role / Title</td><td style="color:#444;">${d.role || '—'}</td></tr>
      <tr><td style="padding:8px 0;font-weight:600;color:#111;">Email</td><td><a href="mailto:${d.email}" style="color:#0a8fa0;">${d.email}</a></td></tr>
      <tr><td style="padding:8px 0;font-weight:600;color:#111;">Phone</td><td style="color:#444;">${d.phone || '—'}</td></tr>
      <tr><td style="padding:8px 0;font-weight:600;color:#111;">Attending as</td><td style="color:#444;">${involvementList}</td></tr>
      <tr><td style="padding:8px 0;font-weight:600;color:#111;vertical-align:top;">Message</td><td style="color:#444;">${d.message || '—'}</td></tr>
      <tr><td style="padding:8px 0;font-weight:600;color:#111;">Booking Ref</td><td style="font-weight:700;color:#0a8fa0;">${d.booking_ref || '—'}</td></tr>
    </table>
  </div>
  <div style="background:#f4f7f4;padding:14px 28px;border-top:1px solid #e5e7eb;">
    <p style="font-size:12px;color:#888;margin:0;">Submitted via joybringerscharity.org/impact-festival</p>
  </div>
</div>`;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const resendKey   = process.env.RESEND_API_KEY;
  const supabaseUrl = process.env.SUPABASE_URL || 'https://roofompdejyndlpqfrjl.supabase.co';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  const d = typeof req.body === 'object' ? req.body : JSON.parse(req.body || '{}');

  if (!d.email || !d.first_name) {
    return res.status(400).json({ error: 'name and email are required.' });
  }

  let booking_ref = '';

  /* 1) Save to Supabase ───────────────────────────────────────── */
  if (supabaseKey) {
    try {
      const payload = {
        event_name:        EVENT_NAME,
        event_date:        '2027-06-19',
        event_time:        EVENT_TIME_STR,
        event_location:    EVENT_VENUE,
        first_name:        d.first_name,
        last_name:         d.last_name  || '',
        email:             d.email,
        phone:             d.phone      || '',
        number_of_persons: '1',
        location:          d.organisation || '',
        hear_about_us:     Array.isArray(d.involvement) ? d.involvement.join(', ') : (d.involvement || ''),
        other_location:    d.role        || '',
        has_allergy:       'No',
        allergy_details:   d.message    || '',
        is_paid_event:     false,
        source:            'joybringerscharity.org/impact-festival',
        main_attended:     false,
        family_members:    []
      };

      const sbRes = await fetch(`${supabaseUrl}/rest/v1/event_registrations`, {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'apikey':        supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Prefer':        'return=representation'
        },
        body: JSON.stringify(payload)
      });

      if (sbRes.ok) {
        const rows = await sbRes.json().catch(() => []);
        booking_ref = (Array.isArray(rows) ? rows[0] : rows)?.reg_ref || '';
      } else {
        const err = await sbRes.text().catch(() => '');
        console.error('Supabase insert error:', sbRes.status, err);
      }
    } catch (err) {
      console.error('Supabase exception:', err);
    }
  }

  if (!resendKey) {
    return res.status(200).json({ ok: true, booking_ref, warning: 'Email service not configured — registration saved.' });
  }

  const send = async (to, subject, html) => {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [to], subject, html })
    });
    if (!r.ok) console.error('Resend error', r.status, await r.text().catch(() => ''));
  };

  /* 2) Confirmation email → registrant ─────────────────────── */
  try {
    await send(
      d.email,
      `Registration Confirmed: ${EVENT_NAME}`,
      confirmationHtml({ ...d, booking_ref })
    );
  } catch (err) {
    console.error('Registrant email error:', err);
  }

  /* 3) Notification email → charity ────────────────────────── */
  try {
    await send(
      NOTIFY_TO,
      `New Festival Registration — ${d.first_name} ${d.last_name || ''} (${d.organisation || 'Individual'})`,
      notificationHtml({ ...d, booking_ref })
    );
  } catch (err) {
    console.error('Charity notification error:', err);
  }

  return res.status(200).json({ ok: true, booking_ref });
};
