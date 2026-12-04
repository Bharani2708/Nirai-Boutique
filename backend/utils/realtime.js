const adminClients = new Set();
const customerClients = new Map(); // userId -> Set<res>
const publicClients = new Set();

function initSseHeaders(res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }
  res.write('event: connected\ndata: {"ok":true}\n\n');
}

function sendEvent(res, eventName, payload) {
  try {
    res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload || {})}\n\n`);
  } catch {
    // Ignore broken pipe; close handler cleans up
  }
}

function attachKeepAlive(req, res, onCleanup) {
  const timer = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      // Ignore write error
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(timer);
    onCleanup();
  });
}

function addAdminClient(req, res) {
  initSseHeaders(res);
  adminClients.add(res);
  attachKeepAlive(req, res, () => {
    adminClients.delete(res);
  });
}

function addCustomerClient(userId, req, res) {
  initSseHeaders(res);
  const key = String(userId);
  if (!customerClients.has(key)) {
    customerClients.set(key, new Set());
  }
  const bucket = customerClients.get(key);
  bucket.add(res);
  attachKeepAlive(req, res, () => {
    bucket.delete(res);
    if (bucket.size === 0) {
      customerClients.delete(key);
    }
  });
}

function addPublicClient(req, res) {
  initSseHeaders(res);
  publicClients.add(res);
  attachKeepAlive(req, res, () => {
    publicClients.delete(res);
  });
}

function broadcastAdmin(eventName, payload) {
  for (const res of adminClients) {
    sendEvent(res, eventName, payload);
  }
}

function broadcastCustomer(userId, eventName, payload) {
  const bucket = customerClients.get(String(userId));
  if (!bucket) return;
  for (const res of bucket) {
    sendEvent(res, eventName, payload);
  }
}

function broadcastPublic(eventName, payload) {
  for (const res of publicClients) {
    sendEvent(res, eventName, payload);
  }
}

module.exports = {
  addAdminClient,
  addCustomerClient,
  addPublicClient,
  broadcastAdmin,
  broadcastCustomer,
  broadcastPublic,
};
