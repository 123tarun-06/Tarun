export const CFG = {
  LOW_STOCK: Number(document.querySelector('meta[name="low-stock"]')?.content || 5),
  NEAR_EXPIRY_DAYS: Number(document.querySelector('meta[name="near-expiry"]')?.content || 30),
  API_BASE: "/api"
};

export function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0,0,0,0);
  const d = new Date(dateStr); d.setHours(0,0,0,0);
  return Math.ceil((d - today) / (1000 * 60 * 60 * 24));
}

export function fmtDate(d){ return new Date(d).toISOString().slice(0,10); }

export async function api(path, opts={}){
  const res = await fetch(`${CFG.API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts
  });
  if (!res.ok) throw new Error((await res.json()).error || "Request failed");
  return res.json();
}
