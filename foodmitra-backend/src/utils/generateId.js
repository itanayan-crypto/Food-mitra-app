// Generates human-friendly prefixed IDs used in a few places (order numbers, txn ids)
export const generateOrderNumber = () => {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `FM-${Date.now().toString().slice(-6)}${rand}`;
};

export const generateTxnId = (prefix = "TXN") => {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${Date.now()}-${rand}`;
};

// Short, shareable room codes for group-ordering (e.g. "MITRA-7F3K9Q").
// Avoids visually ambiguous characters (0/O, 1/I/L).
const ROOM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const generateRoomCode = () => {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
  }
  return `MITRA-${code}`;
};

// Opaque per-member session token, given to guests (and hosts/members in
// general) so they can prove "I am this member" on later requests without
// needing a full customer account/JWT.
export const generateMemberToken = () => {
  const rand1 = Math.random().toString(36).slice(2);
  const rand2 = Math.random().toString(36).slice(2);
  return `mtk_${Date.now().toString(36)}${rand1}${rand2}`;
};
