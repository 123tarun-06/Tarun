import { api, fmtDate } from "./common.js";

const form = document.getElementById("itemForm");
const expiryInput = form.elements["expiryDate"];
expiryInput.value = fmtDate(new Date()); // prefill today for convenience

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  data.quantity = Number(data.quantity);

  try {
    await api("/items", { method: "POST", body: JSON.stringify(data) });
    alert("✅ Item added");
    form.reset();
    expiryInput.value = fmtDate(new Date());
  } catch (err) {
    alert("Error: " + err.message);
  }
});
