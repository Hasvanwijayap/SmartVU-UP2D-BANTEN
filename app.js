const STORAGE_KEY_MASTER = "pln_smartvu_gi_master_v2";
const STORAGE_KEY_LOGS = "pln_smartvu_logs_v2";

let giMaster = {};
let dailyLogs = {};
let currentDate = "Default";
let selectedGI = null;
let selectedFeeder = null;

let map;
let markersLayer;

// 1. Inisialisasi Peta Leaflet
function initMap() {
  map = L.map("map", { zoomControl: true }).setView([-6.22, 106.53], 11);

  const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  });

  const satelit = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles © Esri" }
  );

  osm.addTo(map);
  L.control.layers({ "Peta Jalan": osm, "Citra Satelit": satelit }, null, { position: "bottomright" }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
}

// 2. Buat Ikon Pin Standar Leaflet (Biru Klasik + Bayangan Halus)
function createPinIcon(statusColor) {
  const mainColor = statusColor || "#2A81CB";
  const borderColor = statusColor === "#ef4444" ? "#991b1b"
                    : statusColor === "#f59e0b" ? "#b45309"
                    : "#1B5B96";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="42" viewBox="0 0 28 42" style="overflow:visible;">
      <defs>
        <filter id="pinShadow" x="-30%" y="-20%" width="160%" height="150%">
          <feDropShadow dx="1" dy="2" stdDeviation="1.8" flood-color="#000000" flood-opacity="0.38"/>
        </filter>
      </defs>
      <path d="M14 1C6.82 1 1 6.82 1 14c0 9.75 13 26 13 26s13-16.25 13-26C27 6.82 21.18 1 14 1z"
            fill="${mainColor}" stroke="${borderColor}" stroke-width="1.3" filter="url(#pinShadow)"/>
      <circle cx="14" cy="14" r="4.8" fill="#ffffff"/>
    </svg>
  `;

  return L.divIcon({
    className: "custom-gi-pin",
    html: svg,
    iconSize: [28, 42],
    iconAnchor: [14, 41],
    popupAnchor: [0, -36]
  });
}

// 3. Muat State dari LocalStorage atau Default 32 GI
function loadState() {
  const savedMaster = localStorage.getItem(STORAGE_KEY_MASTER);
  const savedLogs = localStorage.getItem(STORAGE_KEY_LOGS);

  if (savedMaster) {
    giMaster = JSON.parse(savedMaster);
  } else {
    giMaster = JSON.parse(JSON.stringify(DEFAULT_GI_DATA));
  }

  if (savedLogs) {
    dailyLogs = JSON.parse(savedLogs);
  } else {
    dailyLogs = { Default: buildDefaultLogForAllFeeders() };
  }

  const dates = Object.keys(dailyLogs);
  if (!dates.includes(currentDate)) {
    currentDate = dates[0] || "Default";
  }
}

function buildDefaultLogForAllFeeders() {
  const log = {};
  Object.values(giMaster).forEach((gi) => {
    gi.feeders.forEach((f) => {
      log[f] = {
        mode: "AUTO",
        lineSection: "OK",
        reclose: "UNBLOCKED",
        lockout: "NORMAL",
        problem: "",
        action: "",
        hasil: ""
      };
    });
  });
  return log;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY_MASTER, JSON.stringify(giMaster));
  localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(dailyLogs));
}

// 4. Evaluasi Status GI (Biru Klasik / Kuning / Merah)
function evaluateGIStatus(giName) {
  const gi = giMaster[giName];
  const dayData = dailyLogs[currentDate] || {};
  let autoCount = 0;
  let manualCount = 0;
  let nokCount = 0;

  gi.feeders.forEach((f) => {
    const rec = dayData[f] || { mode: "AUTO", lineSection: "OK" };
    if (String(rec.mode).toUpperCase() === "MANUAL") manualCount++;
    else autoCount++;

    if (String(rec.lineSection).toUpperCase() === "NOK") nokCount++;
  });

  let color = "#2A81CB";
  if (nokCount > 0) color = "#ef4444";
  else if (manualCount > 0) color = "#f59e0b";

  return { autoCount, manualCount, nokCount, color };
}

// 5. Render Peta, KPI, dan Daftar GI
function renderAll() {
  renderDateSelector();
  renderMapMarkers();
  renderKPI();
  renderGIList();
  if (selectedGI && giMaster[selectedGI]) {
    renderFeederList(selectedGI);
  }
}

function renderDateSelector() {
  const sel = document.getElementById("dateSelector");
  sel.innerHTML = "";
  Object.keys(dailyLogs).forEach((d) => {
    const opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d;
    if (d === currentDate) opt.selected = true;
    sel.appendChild(opt);
  });
}

function renderMapMarkers() {
  markersLayer.clearLayers();
  Object.entries(giMaster).forEach(([giName, gi]) => {
    const st = evaluateGIStatus(giName);
    const marker = L.marker([gi.lat, gi.lng], {
      icon: createPinIcon(st.color)
    });

    marker.bindPopup(`
      <div style="color:#0f172a; min-width:180px;">
        <strong>${giName}</strong><br/>
        <small>${gi.area} • ${gi.feeders.length} Penyulang</small><hr style="margin:5px 0;"/>
        <div>AUTO: <b>${st.autoCount}</b> | MANUAL: <b>${st.manualCount}</b> | NOK: <b>${st.nokCount}</b></div>
        <button onclick="openGIDetail('${giName}')" style="margin-top:7px; width:100%; padding:5px; background:#0284c7; color:#fff; border:none; border-radius:4px; cursor:pointer;">
          Lihat Penyulang →
        </button>
      </div>
    `);

    marker.addTo(markersLayer);
  });
}

function renderKPI() {
  const giNames = Object.keys(giMaster);
  const dayData = dailyLogs[currentDate] || {};
  let totalFeeders = 0;
  let totalAuto = 0;
  let totalManual = 0;
  let totalNok = 0;

  giNames.forEach((g) => {
    giMaster[g].feeders.forEach((f) => {
      totalFeeders++;
      const rec = dayData[f] || { mode: "AUTO", lineSection: "OK" };
      if (String(rec.mode).toUpperCase() === "MANUAL") totalManual++;
      else totalAuto++;
      if (String(rec.lineSection).toUpperCase() === "NOK") totalNok++;
    });
  });

  document.getElementById("kpiTotalGI").textContent = giNames.length;
  document.getElementById("kpiTotalFeeder").textContent = totalFeeders;
  document.getElementById("kpiAuto").textContent = totalAuto;
  document.getElementById("kpiManual").textContent = totalManual;
  document.getElementById("kpiLsNok").textContent = totalNok;
}

function renderGIList() {
  const container = document.getElementById("giListContainer");
  const keyword = document.getElementById("searchGI").value.trim().toUpperCase();
  const giNames = Object.keys(giMaster);

  const filtered = giNames.filter((g) => {
    if (!keyword) return true;
    if (g.toUpperCase().includes(keyword)) return true;
    return giMaster[g].feeders.some((f) => f.toUpperCase().includes(keyword));
  });

  document.getElementById("giCountLabel").textContent = `${filtered.length}/${giNames.length}`;
  container.innerHTML = "";

  filtered.forEach((giName) => {
    const gi = giMaster[giName];
    const st = evaluateGIStatus(giName);

    const div = document.createElement("div");
    div.className = "gi-card";
    div.innerHTML = `
      <div class="card-top">
        <span class="card-title">${giName}</span>
        <span class="badge ${st.nokCount > 0 ? "badge-nok" : st.manualCount > 0 ? "badge-manual" : "badge-auto"}">
          ${gi.feeders.length} Penyulang
        </span>
      </div>
      <div class="card-meta">
        <span>${gi.area}</span>
        <span>AUTO: ${st.autoCount} | MANUAL: ${st.manualCount} | NOK: ${st.nokCount}</span>
      </div>
    `;
    div.addEventListener("click", () => openGIDetail(giName));
    container.appendChild(div);
  });
}

// 6. Navigasi Drill-Down
function switchView(viewId) {
  document.querySelectorAll(".panel-view").forEach((v) => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
}

window.openGIDetail = function (giName) {
  selectedGI = giName;
  const gi = giMaster[giName];
  if (!gi) return;

  map.flyTo([gi.lat, gi.lng], 14, { duration: 0.7 });
  document.getElementById("selectedGITitle").textContent = giName;
  document.getElementById("selectedGISub").textContent = `${gi.area} • ${gi.feeders.length} Penyulang`;

  renderFeederList(giName);
  switchView("viewFeederList");
};

function renderFeederList(giName) {
  const container = document.getElementById("feederListContainer");
  const gi = giMaster[giName];
  const dayData = dailyLogs[currentDate] || {};
  container.innerHTML = "";

  gi.feeders.forEach((feederName) => {
    const rec = dayData[feederName] || { mode: "AUTO", lineSection: "OK", problem: "" };
    const isManual = String(rec.mode).toUpperCase() === "MANUAL";
    const isNok = String(rec.lineSection).toUpperCase() === "NOK";

    const div = document.createElement("div");
    div.className = "feeder-card";
    div.innerHTML = `
      <div class="card-top">
        <span class="card-title">${feederName}</span>
        <div>
          <span class="badge ${isManual ? "badge-manual" : "badge-auto"}">${rec.mode || "AUTO"}</span>
          <span class="badge ${isNok ? "badge-nok" : "badge-auto"}">LS: ${rec.lineSection || "OK"}</span>
        </div>
      </div>
      <div class="card-meta">
        <span>${rec.problem ? "⚠ " + rec.problem : "Operasi Normal"}</span>
        <span>Edit →</span>
      </div>
    `;
    div.addEventListener("click", () => openFeederDetail(giName, feederName));
    container.appendChild(div);
  });
}

function openFeederDetail(giName, feederName) {
  selectedGI = giName;
  selectedFeeder = feederName;

  const dayData = dailyLogs[currentDate] || {};
  const rec = dayData[feederName] || {
    mode: "AUTO",
    lineSection: "OK",
    reclose: "UNBLOCKED",
    lockout: "NORMAL",
    problem: "",
    action: "",
    hasil: ""
  };

  document.getElementById("detailFeederTitle").textContent = feederName;
  document.getElementById("detailFeederGI").textContent = `${giName} • Tanggal: ${currentDate}`;

  document.getElementById("editMode").value = (rec.mode || "AUTO").toUpperCase();
  document.getElementById("editLineSection").value = (rec.lineSection || "OK").toUpperCase();
  document.getElementById("editReclose").value = rec.reclose || "";
  document.getElementById("editLockout").value = rec.lockout || "";
  document.getElementById("editProblem").value = rec.problem || "";
  document.getElementById("editAction").value = rec.action || "";
  document.getElementById("editHasil").value = rec.hasil || "";

  switchView("viewFeederDetail");
}

// 7. Import Multi-Sheet Excel (.xlsx)
function handleExcelUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (evt) {
    const data = new Uint8Array(evt.target.result);
    const wb = XLSX.read(data, { type: "array" });

    if (wb.Sheets["2210"]) {
      const mapRows = XLSX.utils.sheet_to_json(wb.Sheets["2210"]);
      const newMap = {};
      mapRows.forEach((r) => {
        const f = String(r["NAMA PENYULANG"] || "").replace("-FDIR-MODE", "").trim();
        const g = String(r["NAMA GARDU INDUK"] || "").trim();
        if (!f || !g) return;
        if (!newMap[g]) newMap[g] = [];
        if (!newMap[g].includes(f)) newMap[g].push(f);
      });

      if (Object.keys(newMap).length > 0) {
        giMaster = {};
        Object.entries(newMap).forEach(([gName, feeders]) => {
          const coord = GI_COORDINATES[gName] || { lat: -6.22, lng: 106.53, area: "UP2D Banten" };
          giMaster[gName] = {
            lat: coord.lat,
            lng: coord.lng,
            area: coord.area,
            feeders: feeders
          };
        });
      }
    }

    wb.SheetNames.forEach((sheetName) => {
      if (sheetName === "2210") return;
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: "" });
      if (!rows.length) return;

      const sheetLog = {};
      rows.forEach((r) => {
        const rawPid = r["FdirMdePid"] || r["FdirEnPid"] || "";
        const feeder = String(rawPid).replace(/-FDIR-(MODE|STATE)/gi, "").trim();
        if (!feeder) return;

        sheetLog[feeder] = {
          mode: String(r["AUTO/MANUAL"] || "AUTO").trim().toUpperCase(),
          lineSection: String(r["LINE SECTION"] || "OK").trim().toUpperCase() || "OK",
          reclose: String(r["Reclose Point"] || "UNBLOCKED").trim(),
          lockout: String(r["Lockout Point"] || "NORMAL").trim(),
          problem: String(r["Problem"] || "").trim(),
          action: String(r["Action"] || "").trim(),
          hasil: String(r["Hasil"] || "").trim()
        };
      });

      if (Object.keys(sheetLog).length > 0) {
        dailyLogs[sheetName] = sheetLog;
        currentDate = sheetName;
      }
    });

    saveState();
    renderAll();
    alert(`Berhasil mengimpor ${Object.keys(giMaster).length} Gardu Induk dan log operasional dari Excel!`);
  };
  reader.readAsArrayBuffer(file);
  e.target.value = "";
}

// 8. Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  initMap();
  loadState();
  renderAll();

  document.getElementById("searchGI").addEventListener("input", renderGIList);

  document.getElementById("dateSelector").addEventListener("change", (e) => {
    currentDate = e.target.value;
    renderAll();
  });

  document.getElementById("btnAddDate").addEventListener("click", () => {
    const newDate = prompt("Masukkan nama/tanggal log baru (contoh: 1312):");
    if (!newDate || !newDate.trim()) return;
    const key = newDate.trim();
    if (!dailyLogs[key]) {
      dailyLogs[key] = JSON.parse(JSON.stringify(dailyLogs[currentDate] || buildDefaultLogForAllFeeders()));
    }
    currentDate = key;
    saveState();
    renderAll();
  });

  document.getElementById("excelInput").addEventListener("change", handleExcelUpload);

  document.getElementById("btnResetDefault").addEventListener("click", () => {
    if (!confirm("Reset semua data ke 32 Gardu Induk master default?")) return;
    localStorage.removeItem(STORAGE_KEY_MASTER);
    localStorage.removeItem(STORAGE_KEY_LOGS);
    currentDate = "Default";
    selectedGI = null;
    selectedFeeder = null;
    loadState();
    switchView("viewGIList");
    renderAll();
  });

  document.getElementById("btnBackToGI").addEventListener("click", () => {
    selectedGI = null;
    switchView("viewGIList");
    map.flyTo([-6.22, 106.53], 11, { duration: 0.6 });
  });

  document.getElementById("btnBackToFeeders").addEventListener("click", () => {
    switchView("viewFeederList");
  });

  document.getElementById("feederEditForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedFeeder) return;

    if (!dailyLogs[currentDate]) dailyLogs[currentDate] = {};
    dailyLogs[currentDate][selectedFeeder] = {
      mode: document.getElementById("editMode").value,
      lineSection: document.getElementById("editLineSection").value,
      reclose: document.getElementById("editReclose").value.trim(),
      lockout: document.getElementById("editLockout").value.trim(),
      problem: document.getElementById("editProblem").value.trim(),
      action: document.getElementById("editAction").value.trim(),
      hasil: document.getElementById("editHasil").value.trim()
    };

    saveState();
    renderAll();
    switchView("viewFeederList");
  });
});