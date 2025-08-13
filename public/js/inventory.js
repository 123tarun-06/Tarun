import { api, CFG, daysUntil } from "./common.js";

const tbody = document.getElementById("rows");
const search = document.getElementById("search");
const refreshBtn = document.getElementById("refresh");

async function load(q="") {
  const items = await api(`/items${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  tbody.innerHTML = "";
  const today = new Date();

  for (const it of items) {
    const dleft = daysUntil(it.expiryDate);
    const low = it.quantity < CFG.LOW_STOCK;
    const near = dleft >= 0 && dleft <= CFG.NEAR_EXPIRY_DAYS;

    const tr = document.createElement("tr");
    tr.className = low ? "tr-danger" : near ? "tr-warn" : "";

    tr.innerHTML = `
      <td>${escapeHtml(it.name)}</td>
      <td>${escapeHtml(it.batchNo)}</td>
      <td>${it.expiryDate}</td>
      <td>${dleft}</td>
      <td><input type="number" min="0" value="${it.quantity}" data-id="${it.id}" class="input" style="width:90px"/></td>
      <td>
        <button class="btn" data-action="save" data-id="${it.id}">Save</button>
        <button class="btn" style="background:#c62828" data-action="delete" data-id="${it.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);

  if (btn.dataset.action === "save") {
    const qtyInput = tbody.querySelector(`input[data-id="${id}"]`);
    try {
      await api(`/items/${id}/quantity`, { method: "PATCH", body: JSON.stringify({ quantity: Number(qtyInput.value) }) });
      await load(search.value.trim());
      alert("✅ Quantity updated");
    } catch (err) { alert("Error: " + err.message); }
  }

  if (btn.dataset.action === "delete") {
    if (!confirm("Delete this item?")) return;
    try {
      await api(`/items/${id}`, { method: "DELETE" });
      await load(search.value.trim());
    } catch (err) { alert("Error: " + err.message); }
  }
});

search.addEventListener("input", () => load(search.value.trim()));
refreshBtn.addEventListener("click", () => load(search.value.trim()));

load();
