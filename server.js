const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

const FROM_EMAIL = 'MyMini <support@myminico.com>';
const ADMIN_EMAIL = 'support@myminico.com';

async function sendResendEmail(env, { to, subject, html }) {
  if (!env.RESEND_API_KEY) return;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [to],
        subject,
        html,
      }),
    });
  } catch {
    // Non-blocking: order/ticket is already saved in KV
  }
}

const STAGE_ORDER = [
  'photo_received',
  'model_in_progress',
  'model_approved',
  'in_production',
  'quality_check',
  'shipped',
  'delivered',
];

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

function isAuthorized(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const auth = request.headers.get('Authorization') || '';
  return auth.trim() === `Bearer ${String(env.ADMIN_PASSWORD).trim()}`;
}

async function appendToIndex(kv, indexKey, itemKey) {
  const existing = (await kv.get(indexKey, 'json')) || [];
  if (!existing.includes(itemKey)) {
    existing.unshift(itemKey);
    await kv.put(indexKey, JSON.stringify(existing.slice(0, 200)));
  }
}

async function handleOrdersGet(request, env) {
  if (!env.ORDERS_KV) {
    return jsonResponse({ error: 'Order storage not configured' }, 503);
  }

  const url = new URL(request.url);
  const rawQuery = (url.searchParams.get('q') || '').trim().replace(/^#+/, '');
  if (!rawQuery) {
    return jsonResponse({ error: 'Missing order number or email query' }, 400);
  }

  const orderKey = `order:${rawQuery.toUpperCase()}`;
  const direct = await env.ORDERS_KV.get(orderKey, 'json');
  if (direct) {
    return jsonResponse({ order: direct });
  }

  const emailKey = `email:${rawQuery.toLowerCase()}`;
  const mappedOrderNum = await env.ORDERS_KV.get(emailKey);
  if (mappedOrderNum) {
    const byEmail = await env.ORDERS_KV.get(`order:${mappedOrderNum}`, 'json');
    if (byEmail) {
      return jsonResponse({ order: byEmail });
    }
  }

  return jsonResponse({ error: 'Order not found' }, 404);
}

async function handleOrdersPost(request, env) {
  if (!env.ORDERS_KV) {
    return jsonResponse({ error: 'Order storage not configured' }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const orderNumber = String(body?.orderNumber || '').trim().toUpperCase();
  const email = String(body?.email || '').trim().toLowerCase();
  if (!orderNumber || !email) {
    return jsonResponse({ error: 'orderNumber and email are required' }, 400);
  }

  const now = new Date().toISOString().split('T')[0];
  const total = Number(body?.total) || 0;
  const orderRecord = {
    orderNumber,
    customerName: String(body.customerName || 'Valued Collector').trim(),
    email,
    itemTitle: String(body.itemTitle || 'Custom MyMini Commission').trim(),
    size: String(body.size || 'Standard').trim(),
    material: String(body.material || 'Matte Resin').trim(),
    total,
    status: 'photo_received',
    estimatedDelivery: String(body.estimatedDelivery || '2–3 weeks').trim(),
    createdAt: now,
    updates: [
      {
        stage: 'photo_received',
        label: 'Processing Order',
        description: 'We’re reviewing your details and will email your 3D proof & invoice shortly.',
        timestamp: now,
        completed: true,
      },
      {
        stage: 'model_in_progress',
        label: '3D Digital Sculpting',
        description: 'Our artists are sculpting your custom 3D model.',
        timestamp: 'Pending',
        completed: false,
      },
      {
        stage: 'model_approved',
        label: 'Client Model Approval',
        description: '360° digital proof sent for your sign-off.',
        timestamp: 'Pending',
        completed: false,
      },
      {
        stage: 'in_production',
        label: '8K Resin Printing',
        description: 'High-resolution SLA printing and curing.',
        timestamp: 'Pending',
        completed: false,
      },
      {
        stage: 'quality_check',
        label: 'Hand-Finishing & QC',
        description: 'Artisan detailing, priming, and quality inspection.',
        timestamp: 'Pending',
        completed: false,
      },
      {
        stage: 'shipped',
        label: 'Dispatched',
        description: 'Packaged in custom foam and shipped with tracking.',
        timestamp: 'Pending',
        completed: false,
      },
      {
        stage: 'delivered',
        label: 'Delivered',
        description: 'Your custom miniature has arrived safely.',
        timestamp: 'Pending',
        completed: false,
      },
    ],
  };

  await env.ORDERS_KV.put(`order:${orderNumber}`, JSON.stringify(orderRecord));
  await env.ORDERS_KV.put(`email:${email}`, orderNumber);
  await appendToIndex(env.ORDERS_KV, 'orders:index', orderNumber);

  // Update analytics counters
  const stats = (await env.ORDERS_KV.get('analytics:summary', 'json')) || {
    views: 0,
    configuratorStarts: 0,
    ordersCount: 0,
    revenue: 0,
  };
  stats.ordersCount += 1;
  stats.revenue += total;
  await env.ORDERS_KV.put('analytics:summary', JSON.stringify(stats));

  // Send confirmation to customer + notification to admin
  await Promise.all([
    sendResendEmail(env, {
      to: email,
      subject: `Your MyMini Order #${orderNumber} is Confirmed`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111;">
          <img src="https://myminico.com/assets/brand/mymini-logo.png" alt="MyMini" style="height:48px;margin-bottom:16px;" />
          <h2 style="color:#FF6801;">Thanks for your order, ${orderRecord.customerName}!</h2>
          <p>We’ve received your custom miniature request <strong>#${orderNumber}</strong>.</p>
          <p><strong>Item:</strong> ${orderRecord.itemTitle}<br/>
             <strong>Scale:</strong> ${orderRecord.size}<br/>
             <strong>Finish:</strong> ${orderRecord.material}<br/>
             <strong>Estimated Total:</strong> $${total} USD</p>
          <p>No payment is charged right now. We’ll review your details, prepare your 3D digital proof, and email you a secure payment link shortly.</p>
          <p>Track your order anytime at <a href="https://myminico.com/">myminico.com</a> using <strong>#${orderNumber}</strong>.</p>
        </div>
      `,
    }),
    sendResendEmail(env, {
      to: ADMIN_EMAIL,
      subject: `New MyMini Order #${orderNumber} ($${total} USD)`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111;">
          <h2>New Order #${orderNumber}</h2>
          <p><strong>Customer:</strong> ${orderRecord.customerName} (${email})<br/>
             <strong>Item:</strong> ${orderRecord.itemTitle}<br/>
             <strong>Scale:</strong> ${orderRecord.size}<br/>
             <strong>Finish:</strong> ${orderRecord.material}<br/>
             <strong>Total:</strong> $${total} USD</p>
          <p>Manage this order in <a href="https://myminico.com/admin">myminico.com/admin</a>.</p>
        </div>
      `,
    }),
  ]);

  return jsonResponse({ order: orderRecord }, 201);
}

async function handleContactPost(request, env) {
  if (!env.ORDERS_KV) {
    return jsonResponse({ error: 'Storage not configured' }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const description = String(body?.description || '').trim();
  if (!name || !email || !description) {
    return jsonResponse({ error: 'Name, email, and description are required' }, 400);
  }

  const id = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
  const ticket = {
    id,
    name,
    email,
    phone: String(body?.phone || '').trim(),
    projectType: String(body?.projectType || 'Custom Inquiry').trim(),
    estimatedBudget: String(body?.estimatedBudget || 'Unspecified').trim(),
    description,
    status: 'open',
    createdAt: new Date().toISOString(),
  };

  await env.ORDERS_KV.put(`ticket:${id}`, JSON.stringify(ticket));
  await appendToIndex(env.ORDERS_KV, 'tickets:index', id);

  await Promise.all([
    sendResendEmail(env, {
      to: email,
      subject: `We received your MyMini inquiry (${id})`,
      html: `
        <div style="background:#F7F6F2;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
          <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:24px;border:1px solid #E9E8E4;overflow:hidden;">
            <div style="background:#111111;padding:24px 28px;text-align:center;">
              <img src="https://myminico.com/assets/brand/mymini-logo.png" alt="MyMini" style="height:44px;display:inline-block;" />
            </div>
            <div style="padding:28px;">
              <span style="display:inline-block;padding:4px 12px;border-radius:999px;background:#FFF3EB;color:#FF6801;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">
                Inquiry ${id}
              </span>
              <h2 style="margin:0 0 12px;font-size:22px;color:#111111;">Thanks for reaching out, ${name}!</h2>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#444444;">
                We’ve received your message and a member of our studio team will reply to you shortly.
              </p>
              <div style="background:#F7F6F2;border-left:3px solid #FF6801;padding:14px 16px;border-radius:12px;font-size:13px;line-height:1.5;color:#333333;margin-bottom:20px;">
                “${description}”
              </div>
              <p style="margin:0;font-size:12px;color:#777777;">
                Questions? Just reply to this email or visit <a href="https://myminico.com/" style="color:#FF6801;text-decoration:none;font-weight:600;">myminico.com</a>.
              </p>
            </div>
          </div>
        </div>
      `,
    }),
    sendResendEmail(env, {
      to: ADMIN_EMAIL,
      subject: `New Support Inquiry ${id} from ${name}`,
      html: `
        <div style="background:#F7F6F2;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
          <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:24px;border:1px solid #E9E8E4;overflow:hidden;">
            <div style="background:#111111;padding:20px 28px;display:flex;align-items:center;justify-content:space-between;">
              <img src="https://myminico.com/assets/brand/mymini-logo.png" alt="MyMini" style="height:36px;" />
              <span style="color:#FF6801;font-size:12px;font-weight:700;letter-spacing:0.06em;">${id}</span>
            </div>
            <div style="padding:28px;">
              <h2 style="margin:0 0 14px;font-size:20px;color:#111111;">New Support Inquiry</h2>
              <table style="width:100%;font-size:13px;border-collapse:collapse;margin-bottom:16px;">
                <tr><td style="padding:6px 0;color:#777777;width:90px;">From</td><td style="padding:6px 0;font-weight:600;">${name} (${email})</td></tr>
                <tr><td style="padding:6px 0;color:#777777;">Type</td><td style="padding:6px 0;">${ticket.projectType}</td></tr>
                <tr><td style="padding:6px 0;color:#777777;">Budget</td><td style="padding:6px 0;">${ticket.estimatedBudget}</td></tr>
              </table>
              <div style="background:#F7F6F2;padding:14px 16px;border-radius:12px;font-size:13px;line-height:1.5;color:#222222;margin-bottom:20px;">
                ${description}
              </div>
              <a href="https://myminico.com/admin" style="display:inline-block;padding:10px 20px;border-radius:999px;background:#FF6801;color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;">
                Open Store Dashboard
              </a>
            </div>
          </div>
        </div>
      `,
    }),
  ]);

  return jsonResponse({ ticket }, 201);
}

async function handleAnalyticsEvent(request, env) {
  if (!env.ORDERS_KV) return jsonResponse({ ok: true });
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: true });
  }

  const stats = (await env.ORDERS_KV.get('analytics:summary', 'json')) || {
    views: 0,
    configuratorStarts: 0,
    ordersCount: 0,
    revenue: 0,
  };

  if (body?.event === 'page_view') stats.views += 1;
  if (body?.event === 'configurator_start') stats.configuratorStarts += 1;

  const country = request.cf?.country || 'Unknown';
  const ua = request.headers.get('User-Agent') || '';
  const device = /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop';

  stats.countries = stats.countries || {};
  stats.countries[country] = (stats.countries[country] || 0) + 1;
  stats.devices = stats.devices || { mobile: 0, desktop: 0 };
  if (body?.event === 'page_view') {
    stats.devices[device] = (stats.devices[device] || 0) + 1;
  }

  const today = new Date().toISOString().split('T')[0];
  stats.daily = stats.daily || {};
  stats.daily[today] = (stats.daily[today] || 0) + (body?.event === 'page_view' ? 1 : 0);

  await env.ORDERS_KV.put('analytics:summary', JSON.stringify(stats));
  return jsonResponse({ ok: true });
}

async function handleAdminLogin(request, env) {
  if (!env.ADMIN_PASSWORD) {
    return jsonResponse(
      { error: 'ADMIN_PASSWORD secret is not set. Run: npx wrangler secret put ADMIN_PASSWORD' },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  if (String(body?.password || '').trim() === String(env.ADMIN_PASSWORD).trim()) {
    return jsonResponse({ ok: true });
  }
  return jsonResponse({ error: 'Invalid password' }, 401);
}

async function handleAdminDashboard(request, env) {
  if (!isAuthorized(request, env)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const kv = env.ORDERS_KV;
  const analytics = (await kv.get('analytics:summary', 'json')) || {
    views: 0,
    configuratorStarts: 0,
    ordersCount: 0,
    revenue: 0,
  };

  const orderIds = (await kv.get('orders:index', 'json')) || [];
  const orders = (
    await Promise.all(orderIds.slice(0, 50).map((id) => kv.get(`order:${id}`, 'json')))
  ).filter(Boolean);

  const ticketIds = (await kv.get('tickets:index', 'json')) || [];
  const tickets = (
    await Promise.all(ticketIds.slice(0, 50).map((id) => kv.get(`ticket:${id}`, 'json')))
  ).filter(Boolean);

  return jsonResponse({ analytics, orders, tickets });
}

async function handleAdminOrderPatch(request, env) {
  if (!isAuthorized(request, env)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const body = await request.json();
  const orderNumber = String(body?.orderNumber || '').trim().toUpperCase();
  const status = body?.status ? String(body.status).trim() : null;
  if (!orderNumber) {
    return jsonResponse({ error: 'Valid orderNumber required' }, 400);
  }

  const order = await env.ORDERS_KV.get(`order:${orderNumber}`, 'json');
  if (!order) return jsonResponse({ error: 'Order not found' }, 404);

  const now = new Date().toISOString().split('T')[0];

  if (status && STAGE_ORDER.includes(status)) {
    const targetIdx = STAGE_ORDER.indexOf(status);
    order.status = status;
    order.updates = (order.updates || []).map((u) => {
      const idx = STAGE_ORDER.indexOf(u.stage);
      const completed = idx !== -1 && idx <= targetIdx;
      return {
        ...u,
        completed,
        timestamp: completed && u.timestamp === 'Pending' ? now : u.timestamp,
      };
    });

    const currentStage = (order.updates || []).find((u) => u.stage === status);
    if (order.email && currentStage) {
      await sendResendEmail(env, {
        to: order.email,
        subject: `MyMini Order #${orderNumber} Update: ${currentStage.label}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111;">
            <img src="https://myminico.com/assets/brand/mymini-logo.png" alt="MyMini" style="height:48px;margin-bottom:16px;" />
            <h2 style="color:#FF6801;">Order #${orderNumber} Update</h2>
            <p>Hi ${order.customerName},</p>
            <p>Your order status has been updated to: <strong>${currentStage.label}</strong></p>
            <p style="color:#555;">${currentStage.description}</p>
            <p>Track your progress anytime at <a href="https://myminico.com/">myminico.com</a> using <strong>#${orderNumber}</strong>.</p>
          </div>
        `,
      });
    }
  }

  if (body.paymentStatus) order.paymentStatus = String(body.paymentStatus);
  if (body.trackingNumber !== undefined) order.trackingNumber = String(body.trackingNumber);
  if (body.shippingProvider !== undefined) order.shippingProvider = String(body.shippingProvider);
  if (body.internalNote) {
    order.notes = order.notes || [];
    order.notes.unshift({ text: String(body.internalNote), at: new Date().toISOString() });
  }

  await env.ORDERS_KV.put(`order:${orderNumber}`, JSON.stringify(order));
  return jsonResponse({ order });
}

async function handleAdminTicketPatch(request, env) {
  if (!isAuthorized(request, env)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const body = await request.json();
  const id = String(body?.id || '').trim();
  const status = String(body?.status || '').trim();
  if (!id || !['open', 'in_progress', 'resolved'].includes(status)) {
    return jsonResponse({ error: 'Valid ticket id and status required' }, 400);
  }

  const ticket = await env.ORDERS_KV.get(`ticket:${id}`, 'json');
  if (!ticket) return jsonResponse({ error: 'Ticket not found' }, 404);

  ticket.status = status;
  await env.ORDERS_KV.put(`ticket:${id}`, JSON.stringify(ticket));
  return jsonResponse({ ticket });
}

async function handleUnsubscribe(request, env) {
  const url = new URL(request.url);
  const email = (url.searchParams.get('email') || '').trim().toLowerCase();
  if (email && env.ORDERS_KV) {
    await env.ORDERS_KV.put(`unsubscribed:${email}`, new Date().toISOString());
  }
  return new Response(
    `<!doctype html><html><body style="font-family:sans-serif;background:#F7F6F2;padding:48px 16px;text-align:center;color:#111;"><div style="max-width:420px;margin:0 auto;background:#fff;padding:32px;border-radius:20px;border:1px solid #E9E8E4;"><h2 style="color:#FF6801;margin-top:0;">Unsubscribed</h2><p style="font-size:14px;color:#444;"><strong>${email || 'Your email'}</strong> has been removed from MyMini marketing emails.</p></div></body></html>`,
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

async function handleAdminCampaigns(request, env) {
  if (!isAuthorized(request, env)) return jsonResponse({ error: 'Unauthorized' }, 401);
  const kv = env.ORDERS_KV;

  if (request.method === 'GET') {
    const ids = (await kv.get('campaigns:index', 'json')) || [];
    const campaigns = (await Promise.all(ids.map((id) => kv.get(`campaign:${id}`, 'json')))).filter(Boolean);
    return jsonResponse({ campaigns });
  }

  if (request.method === 'POST') {
    const body = await request.json();
    const id = body.id || `CMP-${Date.now()}`;
    const campaign = {
      id,
      name: String(body.name || 'Untitled Campaign').trim(),
      subject: String(body.subject || '').trim(),
      previewText: String(body.previewText || '').trim(),
      segment: String(body.segment || 'all'),
      blocks: Array.isArray(body.blocks) ? body.blocks : [],
      status: body.status || 'draft',
      sentCount: body.sentCount || 0,
      updatedAt: new Date().toISOString(),
    };
    await kv.put(`campaign:${id}`, JSON.stringify(campaign));
    await appendToIndex(kv, 'campaigns:index', id);
    return jsonResponse({ campaign }, 201);
  }

  if (request.method === 'DELETE') {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (id) await kv.delete(`campaign:${id}`);
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

async function handleAdminCampaignSend(request, env) {
  if (!isAuthorized(request, env)) return jsonResponse({ error: 'Unauthorized' }, 401);
  if (!env.RESEND_API_KEY) {
    return jsonResponse({ error: 'RESEND_API_KEY is not configured in Cloudflare Secrets.' }, 503);
  }

  const body = await request.json();
  const { testEmail, subject, html, campaignId, segment = 'all' } = body;
  if (!subject || !html) return jsonResponse({ error: 'Subject and HTML are required' }, 400);

  if (testEmail) {
    await sendResendEmail(env, { to: String(testEmail).trim(), subject: `[TEST] ${subject}`, html });
    return jsonResponse({ ok: true, sent: 1, mode: 'test' });
  }

  // Build eligible recipient list from ORDERS_KV
  const kv = env.ORDERS_KV;
  const orderIds = (await kv.get('orders:index', 'json')) || [];
  const orders = (await Promise.all(orderIds.map((id) => kv.get(`order:${id}`, 'json')))).filter(Boolean);

  const customerMap = new Map();
  orders.forEach((o) => {
    const email = (o.email || '').toLowerCase();
    if (!email) return;
    const prev = customerMap.get(email) || { email, name: o.customerName || 'Friend', orders: 0, spent: 0 };
    prev.orders += 1;
    prev.spent += o.total || 0;
    customerMap.set(email, prev);
  });

  let recipients = Array.from(customerMap.values());
  if (segment === 'first_time') recipients = recipients.filter((c) => c.orders === 1);
  if (segment === 'returning') recipients = recipients.filter((c) => c.orders > 1);
  if (segment === 'high_value') recipients = recipients.filter((c) => c.spent >= 200);

  let sent = 0;
  let suppressed = 0;

  for (const r of recipients) {
    const isUnsub = await kv.get(`unsubscribed:${r.email}`);
    if (isUnsub) {
      suppressed += 1;
      continue;
    }
    const firstName = r.name.split(' ')[0] || 'Friend';
    const personalizedHtml = html
      .replace(/\{\{first_name\}\}/g, firstName)
      .replace(/\{\{full_name\}\}/g, r.name)
      .replace(/\{\{email\}\}/g, r.email)
      .replace(/\{\{unsubscribe_url\}\}/g, `https://myminico.com/api/unsubscribe?email=${encodeURIComponent(r.email)}`);

    await sendResendEmail(env, { to: r.email, subject, html: personalizedHtml });
    sent += 1;
  }

  if (campaignId) {
    const existing = await kv.get(`campaign:${campaignId}`, 'json');
    if (existing) {
      existing.status = 'sent';
      existing.sentCount = sent;
      existing.sentAt = new Date().toISOString();
      await kv.put(`campaign:${campaignId}`, JSON.stringify(existing));
    }
  }

  return jsonResponse({ ok: true, sent, suppressed });
}

async function handleAdminAutomations(request, env) {
  if (!isAuthorized(request, env)) return jsonResponse({ error: 'Unauthorized' }, 401);
  const kv = env.ORDERS_KV;

  if (request.method === 'GET') {
    const list = (await kv.get('automations:list', 'json')) || [
      { id: 'auto-1', name: 'Order Confirmation & Proof Notice', trigger: 'Order Placed', status: 'active', runs: 0 },
      { id: 'auto-2', name: 'Order Stage Update Notification', trigger: 'Stage Updated in Admin', status: 'active', runs: 0 },
      { id: 'auto-3', name: 'Support Inquiry Auto-Reply', trigger: 'Support Form Submitted', status: 'active', runs: 0 },
      { id: 'auto-4', name: 'Post-Delivery Review Request', trigger: 'Order Delivered', status: 'paused', runs: 0 },
      { id: 'auto-5', name: 'Win-Back Inactive Customers (30d)', trigger: '30 Days Since Last Order', status: 'draft', runs: 0 },
    ];
    return jsonResponse({ automations: list });
  }

  if (request.method === 'POST' || request.method === 'PATCH') {
    const body = await request.json();
    if (Array.isArray(body.automations)) {
      await kv.put('automations:list', JSON.stringify(body.automations));
      return jsonResponse({ automations: body.automations });
    }
    return jsonResponse({ error: 'Invalid automations payload' }, 400);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

const SEED_POST = {
  id: 'prelaunch-jan-1',
  slug: 'launching',
  title: 'We’re Launching January 1 — Get 50% Off Before Midnight',
  date: '2026-12-22',
  category: 'Launch News',
  summary:
    'Our doors officially open on 01 January 2027. Order any custom miniature before launch day and get 50% off with code LAUNCH50.',
  body:
    'We built MyMini around a simple idea: the things you love most—your car, your pet, your family home—deserve a place on your desk, not just in your camera roll.\n\nAhead of our official launch on 01 January 2027, we’re opening early access with 50% off every custom miniature using code LAUNCH50 at checkout. Upload 3+ photos, choose your scale and finish, and we’ll send your 3D proof before anything is printed.',
};

async function handleBlogGet(env) {
  const kv = env.ORDERS_KV;
  if (!kv) return jsonResponse({ posts: [SEED_POST] });
  const ids = (await kv.get('blog:index', 'json')) || [];
  if (ids.length === 0) return jsonResponse({ posts: [SEED_POST] });
  const posts = (await Promise.all(ids.map((id) => kv.get(`blog:${id}`, 'json')))).filter(Boolean);
  return jsonResponse({ posts: posts.length > 0 ? posts : [SEED_POST] });
}

async function handleAdminBlogPost(request, env) {
  if (!isAuthorized(request, env)) return jsonResponse({ error: 'Unauthorized' }, 401);
  const kv = env.ORDERS_KV;
  const body = await request.json();
  const id = `post-${Date.now()}`;
  const post = {
    id,
    slug: String(body.slug || body.title || id)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    title: String(body.title || '').trim(),
    date: new Date().toISOString().split('T')[0],
    category: String(body.category || 'MyMini News').trim(),
    summary: String(body.summary || '').trim(),
    body: String(body.body || '').trim(),
  };
  if (!post.title || !post.body) return jsonResponse({ error: 'Title and body required' }, 400);

  await kv.put(`blog:${id}`, JSON.stringify(post));
  await appendToIndex(kv, 'blog:index', id);

  // Notify newsletter subscribers
  if (env.RESEND_API_KEY) {
    const ticketIds = (await kv.get('tickets:index', 'json')) || [];
    const tickets = (await Promise.all(ticketIds.map((tid) => kv.get(`ticket:${tid}`, 'json')))).filter(Boolean);
    const subEmails = [...new Set(tickets.filter((t) => t.projectType === 'Weekly Newsletter').map((t) => t.email.toLowerCase()))];

    for (const subEmail of subEmails) {
      if (await kv.get(`unsubscribed:${subEmail}`)) continue;
      await sendResendEmail(env, {
        to: subEmail,
        subject: `MyMini News: ${post.title}`,
        html: `
          <div style="background:#F7F6F2;padding:32px 16px;font-family:sans-serif;color:#111;">
            <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:20px;border:1px solid #E9E8E4;overflow:hidden;">
              <div style="background:#111;padding:20px;text-align:center;">
                <img src="https://myminico.com/assets/brand/mymini-logo.png" alt="MyMini" style="height:40px;" />
              </div>
              <div style="padding:28px;">
                <span style="color:#FF6801;font-size:11px;font-weight:700;text-transform:uppercase;">${post.category}</span>
                <h2 style="margin:8px 0 12px;">${post.title}</h2>
                <p style="font-size:14px;color:#444;line-height:1.6;">${post.summary || post.body.slice(0, 180)}</p>
                <a href="https://myminico.com/news/${post.slug}" style="display:inline-block;margin-top:14px;padding:10px 22px;border-radius:999px;background:#FF6801;color:#fff;font-weight:700;font-size:13px;text-decoration:none;">Read on MyMini</a>
                <p style="margin-top:20px;font-size:11px;color:#888;"><a href="https://myminico.com/api/unsubscribe?email=${encodeURIComponent(subEmail)}" style="color:#888;">Unsubscribe</a></p>
              </div>
            </div>
          </div>
        `,
      });
    }
  }

  return jsonResponse({ post }, 201);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/orders') {
      if (request.method === 'GET') return handleOrdersGet(request, env);
      if (request.method === 'POST') return handleOrdersPost(request, env);
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    if (url.pathname === '/api/contact' && request.method === 'POST') {
      return handleContactPost(request, env);
    }

    if (url.pathname === '/api/analytics/event' && request.method === 'POST') {
      return handleAnalyticsEvent(request, env);
    }

    if (url.pathname === '/api/admin/login' && request.method === 'POST') {
      return handleAdminLogin(request, env);
    }

    if (url.pathname === '/api/admin/dashboard' && request.method === 'GET') {
      return handleAdminDashboard(request, env);
    }

    if (url.pathname === '/api/admin/orders' && request.method === 'PATCH') {
      return handleAdminOrderPatch(request, env);
    }

    if (url.pathname === '/api/admin/tickets' && request.method === 'PATCH') {
      return handleAdminTicketPatch(request, env);
    }

    if (url.pathname === '/api/unsubscribe' && request.method === 'GET') {
      return handleUnsubscribe(request, env);
    }

    if (url.pathname === '/api/admin/campaigns') {
      return handleAdminCampaigns(request, env);
    }

    if (url.pathname === '/api/admin/campaigns/send' && request.method === 'POST') {
      return handleAdminCampaignSend(request, env);
    }

    if (url.pathname === '/api/admin/automations') {
      return handleAdminAutomations(request, env);
    }

    if (url.pathname === '/api/blog' && request.method === 'GET') {
      return handleBlogGet(env);
    }

    if (url.pathname === '/api/admin/blog' && request.method === 'POST') {
      return handleAdminBlogPost(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
