const STORAGE_KEY = "moneymate_transactions_v1";
const categories = {
  income: ["Salary", "Business", "Freelance", "Investment", "Gift", "Other"],
  expense: ["Food", "Transport", "Shopping", "Bills", "Education", "Health", "Entertainment", "Other"]
};
const $ = id => document.getElementById(id);
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let chart = null;

$("today").textContent = new Date().toLocaleDateString("en-IN", {weekday:"short", day:"numeric", month:"short", year:"numeric"});
$("date").value = new Date().toISOString().slice(0,10);

function money(value) {
  return new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:2}).format(value);
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }
function updateCategories(selected = "") {
  const type = $("type").value;
  $("category").innerHTML = categories[type].map(c => `<option value="${c}">${c}</option>`).join("");
  if (selected && categories[type].includes(selected)) $("category").value = selected;
}
$("type").addEventListener("change", () => updateCategories());
updateCategories();

function render() {
  const income = transactions.filter(t => t.type === "income").reduce((s,t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s,t) => s + t.amount, 0);
  $("income").textContent = money(income);
  $("expense").textContent = money(expense);
  $("balance").textContent = money(income - expense);

  const search = $("search").value.trim().toLowerCase();
  const filter = $("filterType").value;
  const visible = transactions.filter(t =>
    (filter === "all" || t.type === filter) &&
    (t.description.toLowerCase().includes(search) || t.category.toLowerCase().includes(search))
  ).sort((a,b) => b.date.localeCompare(a.date));

  $("transactionList").innerHTML = visible.map(t => `
    <tr>
      <td><strong>${escapeHTML(t.description)}</strong></td>
      <td>${escapeHTML(t.category)}</td>
      <td>${formatDate(t.date)}</td>
      <td><span class="type-pill ${t.type}-pill">${t.type === "income" ? "Income" : "Expense"}</span></td>
      <td class="amount ${t.type === "income" ? "green" : "red"}">${t.type === "income" ? "+" : "−"}${money(t.amount)}</td>
      <td><div class="actions"><button class="action-btn" data-edit="${t.id}">Edit</button><button class="action-btn delete" data-delete="${t.id}">Delete</button></div></td>
    </tr>`).join("");
  $("emptyState").classList.toggle("hidden", visible.length > 0);
  $("chartEmpty").style.display = transactions.length ? "none" : "block";
  renderChart(income, expense);
}
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function formatDate(value) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {day:"2-digit",month:"short",year:"numeric"});
}
function renderChart(income, expense) {
  if (chart) chart.destroy();
  chart = new Chart($("summaryChart"), {
    type:"doughnut",
    data:{labels:["Income","Expenses"],datasets:[{data:[income,expense],backgroundColor:["#15966b","#dc5965"],borderWidth:0,hoverOffset:5}]},
    options:{responsive:true,maintainAspectRatio:false,cutout:"68%",plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx => `${ctx.label}: ${money(ctx.raw)}`}}}}
  });
}
$("transactionForm").addEventListener("submit", event => {
  event.preventDefault();
  const description = $("description").value.trim();
  const amount = Number($("amount").value);
  if (!description || !Number.isFinite(amount) || amount <= 0 || !$("date").value) {
    alert("Please enter a description, valid amount and date."); return;
  }
  const editId = $("editId").value;
  const item = {id:editId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),description,amount,type:$("type").value,category:$("category").value,date:$("date").value};
  if (editId) transactions = transactions.map(t => t.id === editId ? item : t);
  else transactions.push(item);
  save(); resetForm(); render();
});
$("transactionList").addEventListener("click", event => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) {
    const t = transactions.find(x => x.id === editId);
    if (!t) return;
    $("editId").value = t.id; $("description").value = t.description; $("amount").value = t.amount;
    $("type").value = t.type; updateCategories(t.category); $("date").value = t.date;
    $("formTitle").textContent = "Edit transaction"; $("saveBtn").textContent = "Update Transaction";
    $("cancelBtn").classList.remove("hidden"); $("formPanel").scrollIntoView({behavior:"smooth",block:"center"});
  }
  if (deleteId && confirm("Delete this transaction?")) {
    transactions = transactions.filter(t => t.id !== deleteId); save(); render();
    if ($("editId").value === deleteId) resetForm();
  }
});
function resetForm() {
  $("transactionForm").reset(); $("editId").value = ""; $("date").value = new Date().toISOString().slice(0,10);
  $("type").value = "income"; updateCategories(); $("formTitle").textContent = "Add a transaction";
  $("saveBtn").textContent = "Save Transaction"; $("cancelBtn").classList.add("hidden");
}
$("cancelBtn").addEventListener("click", resetForm);
$("addTopBtn").addEventListener("click", () => {$("formPanel").scrollIntoView({behavior:"smooth",block:"center"});$("description").focus();});
$("search").addEventListener("input", render);
$("filterType").addEventListener("change", render);
render();
