const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

async function handleOrdersGet(request, env) {
  if (!env.ORDERS_KV) {
    return jsonResponse({ error: 'Order storage not configured' }, 503);
  }

  const url = new URL(request.url);
  const rawQuery = (url.searchParams.get('q') || '').trim();
  if (!rawQuery) {
    return jsonResponse({ error: 'Missing order number or email query' }, 400);
  }

  // Try direct order number lookup first
  const orderKey = `order:${rawQuery.toUpperCase()}`;
  const direct = await env.ORDERS_KV.get(orderKey, 'json');
  if (direct) {
    return jsonResponse({ order: direct });
  }

  // Fallback to email lookup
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
  const orderRecord = {
    orderNumber,
    customerName: String(body.customerName || 'Valued Collector').trim(),
    email,
    itemTitle: String(body.itemTitle || 'Custom MyMini Commission').trim(),
    size: String(body.size || 'Standard').trim(),
    material: String(body.material || 'Matte Resin').trim(),
    status: 'photo_received',
    estimatedDelivery: String(body.estimatedDelivery || '2–3 weeks').trim(),
    createdAt: now,
    updates: [
      {
        stage: 'photo_received',
        label: 'Order & Photos Received',
        description: 'Your commission details have been logged and queued for our 3D sculptors.',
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
    ],
  };

  await env.ORDERS_KV.put(`order:${orderNumber}`, JSON.stringify(orderRecord));
  await env.ORDERS_KV.put(`email:${email}`, orderNumber);

  return jsonResponse({ order: orderRecord }, 201);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/orders') {
      if (request.method === 'GET') {
        return handleOrdersGet(request, env);
      }
      if (request.method === 'POST') {
        return handleOrdersPost(request, env);
      }
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
