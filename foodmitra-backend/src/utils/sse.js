// ==========================================
// SSE hub — Phase 3 (#14 / #15)
//
// Previously this was a single global Set: every connected client (any
// customer, on any device) received every order event, regardless of
// whether it was their order. That was fine when only the customer app
// had a stream, but it was also a privacy leak (customer A's order
// updates were visible to customer B's open tab) and there was no way
// for the vendor or admin apps to plug in.
//
// Now each connected client is registered with an "audience" describing
// who it is:
//   { kind: "customer", customerId }
//   { kind: "vendor",   vendorId   }
//   { kind: "admin"                }
//
// and broadcasts are targeted:
//   broadcastToCustomer(customerId, type, data)
//   broadcastToVendor(vendorId, type, data)
//   broadcastToAdmins(type, data)
//
// A client only receives events addressed to its own audience. There is
// no more untargeted global broadcast — every call site was updated to
// use one of the scoped functions above.
// ==========================================

const clients = new Set();

/**
 * @param {import('express').Response} res
 * @param {{ kind: "customer"|"vendor"|"admin", customerId?: string, vendorId?: string }} audience
 */
export const addClient = (res, audience) => {
  clients.add({ res, audience });
};

export const removeClient = (res) => {
  for (const client of clients) {
    if (client.res === res) {
      clients.delete(client);
      break;
    }
  }
};

const write = (res, type, data) => {
  try {
    res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
  } catch (err) {
    removeClient(res);
  }
};

export const broadcastToCustomer = (customerId, type, data) => {
  if (!customerId) return;
  for (const { res, audience } of clients) {
    if (audience.kind === "customer" && audience.customerId === customerId) {
      write(res, type, data);
    }
  }
};

export const broadcastToVendor = (vendorId, type, data) => {
  if (!vendorId) return;
  for (const { res, audience } of clients) {
    if (audience.kind === "vendor" && audience.vendorId === vendorId) {
      write(res, type, data);
    }
  }
};

export const broadcastToAdmins = (type, data) => {
  for (const { res, audience } of clients) {
    if (audience.kind === "admin") {
      write(res, type, data);
    }
  }
};

// Group-ordering room stream — any client (host, logged-in member, or
// guest) connected with { kind: "group", roomCode } receives live updates
// as members join/leave and add items to their shared basket. Anyone who
// has the roomCode can connect (the roomCode itself is the shared
// secret/link — same trust model as the room UI shows in the "share
// this link with your guests" flow).
export const broadcastToGroupOrder = (roomCode, type, data) => {
  if (!roomCode) return;
  for (const { res, audience } of clients) {
    if (audience.kind === "group" && audience.roomCode === roomCode) {
      write(res, type, data);
    }
  }
};
