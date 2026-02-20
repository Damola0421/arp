// ================= LOAD DATA =================

let assets = JSON.parse(localStorage.getItem("assets")) || [];


// ================= SELECT ELEMENTS =================

const form = document.getElementById("assetForm");
const assetTable = document.getElementById("assetTable");

const assetIndex = document.getElementById("assetIndex");

const nameInput = document.getElementById("name");
const categoryInput = document.getElementById("category");
const statusInput = document.getElementById("status");
const assignedInput = document.getElementById("assigned");
const lastInput = document.getElementById("last");
const nextInput = document.getElementById("next");
const activityInput = document.getElementById("activity");
const technicianInput = document.getElementById("technician");

const search = document.getElementById("search");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");

const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");


// ================= SIDEBAR =================

menuBtn.onclick = () => {
  sidebar.classList.toggle("hide");
};


// ================= STORAGE =================

function saveAssets() {
  localStorage.setItem("assets", JSON.stringify(assets));
}


// ================= ID =================

function generateID() {
  return "AST-" + Date.now();
}


// ================= DASHBOARD =================

function updateDashboard() {

  document.getElementById("totalAssets").innerText =
    assets.length;

  document.getElementById("inRepair").innerText =
    assets.filter(a => a.status === "In-Repair").length;

  document.getElementById("atRisk").innerText =
    assets.filter(a =>
      new Date(a.next) <= new Date()
    ).length;
}


// ================= SERVICE BADGE =================

function getBadge(date) {

  let due = new Date(date);
  let today = new Date();

  if (due <= today) {
    return `<span class="badge bg-danger">Due</span>`;
  }

  let days = (due - today) / 86400000;

  if (days <= 7) {
    return `<span class="badge bg-warning">Soon</span>`;
  }

  return `<span class="badge bg-success">OK</span>`;
}


// ================= RENDER TABLE =================

function render(data = assets) {

  assetTable.innerHTML = "";

  data.forEach((asset, index) => {

    let row = document.createElement("tr");

    row.innerHTML = `

      <td>${asset.id}</td>
      <td>${asset.name}</td>
      <td>${asset.category}</td>
      <td>${asset.status}</td>

      <td>${asset.assigned || "None"}</td>

      <td>
        ${asset.next}
        ${getBadge(asset.next)}
      </td>

      <td>${asset.logs.length}</td>

      <td>

        <button class="btn btn-sm btn-warning me-1"
          onclick="editAsset(${index})">
          ✏️
        </button>

        <button class="btn btn-sm btn-danger"
          onclick="deleteAsset(${index})">
          🗑
        </button>

      </td>
    `;

    assetTable.appendChild(row);
  });

  updateDashboard();
}


// ================= ADD / UPDATE =================

form.addEventListener("submit", function (e) {

  e.preventDefault();

  let index = assetIndex.value;


  // Create Maintenance Log (Optional)
  let log = null;

  if (activityInput.value.trim() !== "") {

    log = {
      date: new Date().toISOString().split("T")[0],
      activity: activityInput.value,
      technician: technicianInput.value
    };
  }


  // Build Asset Object
  let asset = {

    id: index === "" ? generateID() : assets[index].id,

    name: nameInput.value,
    category: categoryInput.value,
    status: statusInput.value,

    assigned: assignedInput.value,

    last: lastInput.value,
    next: nextInput.value,

    logs:
      index && assets[index].logs
        ? assets[index].logs
        : []
  };


  // Add Log if Exists
  if (log) asset.logs.push(log);


  // Add or Update
  if (index === "") {

    assets.push(asset);

  } else {

    assets[index] = asset;
  }


  // Save + Refresh
  saveAssets();
  render();


  // Reset
  form.reset();
  assetIndex.value = "";


  // Close Modal
  bootstrap.Modal
    .getInstance(document.getElementById("assetModal"))
    .hide();
});


// ================= EDIT =================

function editAsset(index) {

  let asset = assets[index];

  assetIndex.value = index;

  nameInput.value = asset.name;
  categoryInput.value = asset.category;
  statusInput.value = asset.status;

  assignedInput.value = asset.assigned;

  lastInput.value = asset.last;
  nextInput.value = asset.next;

  activityInput.value = "";
  technicianInput.value = "";

  new bootstrap.Modal(
    document.getElementById("assetModal")
  ).show();
}


// ================= DELETE =================

function deleteAsset(index) {

  if (!confirm("Delete this asset?")) return;

  assets.splice(index, 1);

  saveAssets();
  render();
}


// ================= FILTER =================

function filterAssets() {

  let s = search.value.toLowerCase();
  let c = categoryFilter.value;
  let st = statusFilter.value;

  let filtered = assets.filter(a => {

    return (

      (a.name.toLowerCase().includes(s) ||
        a.id.toLowerCase().includes(s)) &&

      (c === "" || a.category === c) &&

      (st === "" || a.status === st)

    );
  });

  render(filtered);
}


// ================= REPORT =================

function generateReport() {

  let csv =
    "ID,Name,Category,Status,Assigned,Next Service,Logs\n";

  assets.forEach(a => {

    csv +=
      `${a.id},${a.name},${a.category},${a.status},` +
      `${a.assigned},${a.next},${a.logs.length}\n`;
  });


  let blob = new Blob([csv], {
    type: "text/csv"
  });

  let link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = "asset-report.csv";

  link.click();
}


// ================= EVENTS =================

search.addEventListener("input", filterAssets);
categoryFilter.addEventListener("change", filterAssets);
statusFilter.addEventListener("change", filterAssets);


// ================= INIT =================

render();
