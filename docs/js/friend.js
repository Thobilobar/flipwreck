// Friend codes without a server. A code is your Telegram number, mixed up, with two check letters.
const A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const chk = s => { let h = 7; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return A[h % 32] + A[(h >>> 7) % 32]; };
export function codeOf(id) { if (!/^\d{3,16}$/.test(id)) return ''; let n = BigInt(id) * 7n + 90210n, s = ''; while (n > 0n) { s = A[Number(n % 32n)] + s; n /= 32n; } return s + chk(s); }
export function validCode(c) { c = String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return c.length > 4 && c.length < 18 && [...c].every(x => A.includes(x)) && chk(c.slice(0, -2)) === c.slice(-2) ? c : ''; }
export const GIFT = 3000;
