/* ================================
   Asset Tracking System - script.js
   ================================ */


/* ================================
   Global State
   ================================ */

let assets = JSON.parse(localStorage.getItem("assets")) || [];


/* ================================
   DOM Elements
   ================================ */

const assetForm = document.getElementById("assetForm");
const assetTable = document.getElementById("assetTable");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");

const modalElement = document.getElementById("assetModal");


/* ================================
   Utility Functions
   ================================ */

function saveAssets() {
  localStorage.setItem("assets", JSON.stringify(assets));
}


function generateID() {
  return "AST-" + Date.now();
}


function formatDate(date) {
  return new Date(date).toISOString().split("T")[0];
}


/* ================================
   Dashboard
   ================================ */

function updateDashboard() {

  // Total
  document.getElementById("totalAssets").innerText =
    assets.length;

  // In Repair
  const active = assets.filter(a =>
    a.status === "In-Repair"
  ).length;

  document.getElementById("activeMaintenance").innerText =
    active;

  // At Risk
  const today = new Date();

  const atRisk = assets.filter(a =>
    new Date(a.nextMaintenance) <= today
  ).length;

  document.getElementById("atRisk").innerText = atRisk;
}


/* ================================
   Maintenance Badge
   ================================ */

function getServiceBadge(date) {

  const today = new Date();
  const due = new Date(date);

  if (due <= today) {
    return `<span class="badge bg-danger">Due</span>`;
  }

  const diff =
    (due - today) / (1000 * 60 * 60 * 24);

  if (diff <= 7) {
    return `<span class="badge bg-warning text-dark">Soon</span>`;
  }

  return `<span class="badge bg-success">OK</span>`;
}


/* ================================
   Render Table
   ================================ */

function renderAssets(data = assets) {

  assetTable.innerHTML = "";

  if (data.length === 0) {

    assetTable.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted">
          No assets found
        </td>
      </tr>
    `;

    updateDashboard();
    return;
  }


  data.forEach((asset, index) => {

    const row = document.createElement("tr");

    row.innerHTML = `

      <td>${asset.id}</td>

      <td>${asset.name}</td>

      <td>${asset.category}</td>

      <td>
        <span class="badge bg-secondary">
          ${asset.status}
        </span>
      </td>

      <td>
        ${asset.nextMaintenance}
        <br>
        ${getServiceBadge(asset.nextMaintenance)}
      </td>

      <td>

        <button
          class="btn btn-sm btn-warning me-1"
          onclick="editAsset(${index})">
          Edit
        </button>

        <button
          class="btn btn-sm btn-danger"
          onclick="deleteAsset(${index})">
          Delete
        </button>

      </td>

    `;

    assetTable.appendChild(row);
  });

  updateDashboard();
}


/* ================================
   Add / Update Asset
   ================================ */

assetForm.addEventListener("submit", function (e) {

  e.preventDefault();


  // Get Inputs
  const indexInput =
    document.getElementById("assetIndex");

  const nameInput =
    document.getElementById("name");

  const categoryInput =
    document.getElementById("category");

  const statusInput =
    document.getElementById("status");

  const lastInput =
    document.getElementById("lastMaintained");

  const nextInput =
    document.getElementById("nextMaintenance");


  // Validate
  if (
    !nameInput.value ||
    !lastInput.value ||
    !nextInput.value
  ) {
    alert("Please fill all required fields");
    return;
  }


  const index = indexInput.value;


  const asset = {

    id: index === ""
      ? generateID()
      : assets[index].id,

    name: nameInput.value.trim(),

    category: categoryInput.value,

    status: statusInput.value,

    lastMaintained: formatDate(lastInput.value),

    nextMaintenance: formatDate(nextInput.value)
  };


  if (index === "") {

    assets.push(asset);

  } else {

    assets[index] = asset;
  }


  saveAssets();
  renderAssets();


  // Reset
  assetForm.reset();
  indexInput.value = "";


  // Close Modal
  const modal =
    bootstrap.Modal.getInstance(modalElement);

  if (modal) modal.hide();

});


/* ================================
   Edit Asset
   ================================ */

function editAsset(index) {

  const asset = assets[index];

  document.getElementById("assetIndex").value = index;

  document.getElementById("name").value =
    asset.name;

  document.getElementById("category").value =
    asset.category;

  document.getElementById("status").value =
    asset.status;

  document.getElementById("lastMaintained").value =
    asset.lastMaintained;

  document.getElementById("nextMaintenance").value =
    asset.nextMaintenance;


  new bootstrap.Modal(modalElement).show();
}


/* ================================
   Delete Asset
   ================================ */

function deleteAsset(index) {

  if (!confirm("Delete this asset?")) return;

  assets.splice(index, 1);

  saveAssets();
  renderAssets();
}


/* ================================
   Filter & Search
   ================================ */

function filterAssets() {

  const search =
    searchInput.value.toLowerCase();

  const category =
    categoryFilter.value;

  const status =
    statusFilter.value;


  const filtered = assets.filter(a => {

    const matchSearch =
      a.name.toLowerCase().includes(search) ||
      a.id.toLowerCase().includes(search);

    const matchCategory =
      category === "" ||
      a.category === category;

    const matchStatus =
      status === "" ||
      a.status === status;

    return (
      matchSearch &&
      matchCategory &&
      matchStatus
    );
  });


  renderAssets(filtered);
}


/* ================================
   Event Listeners
   ================================ */

searchInput.addEventListener("input", filterAssets);

categoryFilter.addEventListener("change", filterAssets);

statusFilter.addEventListener("change", filterAssets);


/* ================================
   Initialize App
   ================================ */

document.addEventListener("DOMContentLoaded", function () {

  renderAssets();

});
