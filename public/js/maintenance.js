// 🛡️ NUCLEAR INTERCEPT - Tangkap semua click di document (opsional, untuk debug)
document.addEventListener(
  "click",
  function (e) {
    // Uncomment baris bawah jika ingin debug click
    // console.log("🌍 CLICK:", e.target.tagName, e.target.id || '', e.target.className || '');
  },
  true,
);

// Deteksi refresh (untuk debug Live Server)
window.addEventListener("beforeunload", () => {
  console.log("===== ⚠️ PAGE RELOAD DETECTED =====");
});

const API_BASE = "http://localhost:3000/api";
const token = localStorage.getItem("token");

let editId = null;
let modalMaintenance;
let role = "";

/* =========================
   SWEET ALERT TOAST
========================= */
function showToast(icon, title) {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
  });
}

/* =========================
   GET ROLE
========================= */
try {
  const payload = JSON.parse(atob(token.split(".")[1]));
  role = payload.role;
} catch (err) {
  console.error("Token parse error:", err);
}

/* =========================
   AUTH CHECK
========================= */
if (!token) {
  Swal.fire({
    icon: "warning",
    title: "Login diperlukan",
    text: "Silakan login terlebih dahulu",
  }).then(() => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
  });
}

/* =========================
   SIDEBAR & NAVIGATION
========================= */
function toggleSidebar() {
  document.body.classList.toggle("sidebar-open");
}

function goToPage(page) {
  window.location.href = page;
}

function setActiveMenu() {
  const current = window.location.pathname.split("/").pop();
  document.querySelectorAll(".nav-item").forEach((item) => {
    if (item.dataset.page === current) {
      item.classList.add("active");
    }
  });
}

/* =========================
   USER INFO
========================= */
function showUserInfo() {
  let userRole = "auditor";
  let name = "User";

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    userRole = payload.role || userRole;
    name = payload.name || name;
  } catch (err) {
    console.error("TOKEN ERROR:", err);
  }

  const roleLabelMap = {
    it_manager: "IT Manager",
    staff_it: "Staff IT",
    auditor: "Auditor",
  };

  const roleLabel = roleLabelMap[userRole] || userRole;
  const initial = name.charAt(0).toUpperCase();

  const el = (id) => document.getElementById(id);
  if (el("userRole")) el("userRole").innerText = "Role: " + roleLabel;
  if (el("footerRole")) el("footerRole").innerText = roleLabel;
  if (el("footerName")) el("footerName").innerText = name;
  if (el("headerAvatar")) el("headerAvatar").innerText = initial;
  if (el("footerAvatar")) el("footerAvatar").innerText = initial;
}

/* =========================
   LOGOUT
========================= */
async function logout() {
  const result = await Swal.fire({
    title: "Logout?",
    text: "Anda akan keluar dari sistem",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, Logout",
    cancelButtonText: "Batal",
    confirmButtonColor: "#ef4444",
  });

  if (result.isConfirmed) {
    localStorage.removeItem("token");
    window.location.href = "index.html";
  }
}

/* =========================
   FETCH HELPER
========================= */
async function fetchAPI(url, options = {}) {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: "Bearer " + token,
        ...(options.headers || {}),
      },
    });

    if (res.status === 401) {
      Swal.fire({
        icon: "warning",
        title: "Session habis",
        text: "Silakan login kembali",
      }).then(() => {
        localStorage.removeItem("token");
        window.location.href = "login.html";
      });
      return null;
    }

    if (!res.ok) {
      const text = await res.text();
      console.error("API ERROR:", text);
      return null;
    }

    return await res.json();
  } catch (err) {
    console.error("FETCH ERROR:", err);
    return null;
  }
}

/* =========================
   LOAD ASSETS
========================= */
async function loadAssets() {
  const data = await fetchAPI(`${API_BASE}/assets`);
  const select = document.getElementById("asset_id");
  if (!select) return;

  select.innerHTML = `<option value="">-- Pilih Asset --</option>`;
  if (!data) return;

  data.forEach((asset) => {
    select.innerHTML += `<option value="${asset.id}">${asset.nama_aset}</option>`;
  });
}

/* =========================
   LOAD MAINTENANCE
========================= */
async function loadMaintenance() {
  const data = await fetchAPI(`${API_BASE}/maintenance`);
  const tbody = document.getElementById("tabelMaintenance");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8">Tidak ada data maintenance</td></tr>`;
    return;
  }

  data.forEach((m, index) => {
    let actionButtons = "-";
    if (role === "it_manager") {
      actionButtons = `
        <button class="btn-edit" onclick="editMaintenance(${m.id})">Edit</button>
        <button class="btn-delete" onclick="deleteMaintenance(${m.id})">Hapus</button>
      `;
    } else if (role === "staff_it") {
      actionButtons = `<button class="btn-edit" onclick="editMaintenance(${m.id})">Edit</button>`;
    }

    tbody.innerHTML += `
      <tr>
        <td>${index + 1}</td>
        <td>${m.nama_aset}</td>
        <td>${new Date(m.tanggal).toLocaleDateString("id-ID")}</td>
        <td>Rp ${Number(m.biaya).toLocaleString("id-ID")}</td>
        <td><span class="badge ${m.status}">${m.status}</span></td>
        <td>${m.deskripsi || "-"}</td>
        <td>
          ${
            m.gambar
              ? `<img src="http://localhost:3000/uploads/${m.gambar}" width="70" height="70" style="border-radius:8px;object-fit:cover">`
              : "-"
          }
        </td>
        <td>${actionButtons}</td>
      </tr>
    `;
  });
}

/* =========================
   OPEN MODAL TAMBAH
========================= */
function openTambahMaintenanceModal() {
  editId = null;
  const form = document.getElementById("formMaintenance");
  if (form && typeof form.reset === "function") form.reset();
  document.getElementById("modalMaintenanceTitle").innerText =
    "Tambah Maintenance";
}

/* =========================
   SUBMIT FORM (CLICK HANDLER)
========================= */
document.addEventListener("DOMContentLoaded", function () {
  console.log("✅ DOMContentLoaded - maintenance.js loaded");

  const btnSimpan = document.getElementById("btnSimpanMaintenance");
  console.log(
    "🔍 Button btnSimpanMaintenance:",
    btnSimpan ? "FOUND" : "NOT FOUND",
  );

  if (!btnSimpan) {
    console.error("❌ Button btnSimpanMaintenance NOT FOUND! Cek HTML-mu.");
    return;
  }

  // Neutralize any other submit buttons in modal (backup)
  const modal = document.getElementById("modalMaintenance");
  if (modal) {
    modal.querySelectorAll('button[type="submit"]').forEach((btn) => {
      btn.type = "button";
      console.log("🔧 Converted submit button to button:", btn);
    });
  }

  btnSimpan.addEventListener("click", async function (e) {
    e.preventDefault();
    e.stopPropagation();

    console.log("🔥 BUTTON CLICKED - Starting submit process");

    if (role === "auditor") {
      showToast("error", "Tidak punya akses");
      return false;
    }

    const submitBtn = this;
    const originalText = submitBtn.innerText;
    submitBtn.disabled = true;
    submitBtn.innerText = "Menyimpan...";

    try {
      // Prepare FormData
      const formData = new FormData();
      formData.append("asset_id", document.getElementById("asset_id").value);
      formData.append("tanggal", document.getElementById("tanggal").value);
      formData.append("biaya", document.getElementById("biaya").value);
      formData.append("status", document.getElementById("status").value);
      formData.append("deskripsi", document.getElementById("deskripsi").value);

      const gambar = document.getElementById("gambar").files[0];
      if (gambar) {
        formData.append("gambar", gambar);
        console.log(
          "📎 File attached:",
          gambar.name,
          "(" + Math.round(gambar.size / 1024) + "KB)",
        );
      }

      // Determine URL & method
      let url = `${API_BASE}/maintenance`;
      let method = "POST";
      if (editId) {
        url = `${API_BASE}/maintenance/${editId}`;
        method = "PUT";
      }

      console.log(`📤 Sending ${method} request to ${url}`);

      // Fetch request
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: "Bearer " + token,
          // ⚠️ JANGAN set Content-Type untuk FormData! Browser otomatis set multipart/form-data
        },
        body: formData,
      });

      console.log("📥 Response received:", res.status, res.ok);

      // Parse response
      let result;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        result = await res.json();
      } else {
        const text = await res.text();
        try {
          result = JSON.parse(text);
        } catch {
          result = { message: text };
        }
      }
      console.log("✅ Response data:", result);

      if (!res.ok) {
        throw new Error(result.message || `HTTP error! status: ${res.status}`);
      }

      // Success!
      const successMsg = editId
        ? "Maintenance berhasil diupdate"
        : "Maintenance berhasil ditambahkan";

      console.log("🎉 Success! Showing toast...");

      // Reset form (dengan safety check)
      const form = document.getElementById("formMaintenance");
      if (form && typeof form.reset === "function") {
        form.reset();
      }
      editId = null;

      // Show toast
      console.log("🎉 Success! Showing toast...");
      showToast("success", successMsg);

      // ✅ TUTUP MODAL secara eksplisit
      if (modalMaintenance && typeof modalMaintenance.hide === "function") {
        console.log("🚪 Hiding modal...");
        modalMaintenance.hide();
      }

      // Reload table data AFTER modal hide
      console.log("🔄 Reloading maintenance table...");
      await loadMaintenance();

      console.log("✅✅✅ SUBMIT COMPLETE - Toast should be visible ✅✅✅");
    } catch (err) {
      console.error("❌❌ SUBMIT ERROR:", err);
      console.error("Error name:", err.name);
      console.error("Error message:", err.message);

      if (err.name === "AbortError") {
        showToast("error", "Request timeout. Silakan coba lagi.");
      } else {
        showToast("error", err.message || "Terjadi kesalahan sistem");
      }
    } finally {
      // Always re-enable button
      submitBtn.disabled = false;
      submitBtn.innerText = originalText;
      console.log("🔓 Button re-enabled");
    }

    return false;
  });

  console.log("✅ Click listener attached to btnSimpanMaintenance");
});

/* =========================
   DELETE MAINTENANCE
========================= */
async function deleteMaintenance(id) {
  if (role !== "it_manager") {
    showToast("error", "Tidak punya akses delete");
    return;
  }

  const result = await Swal.fire({
    title: "Hapus maintenance?",
    text: "Data tidak bisa dikembalikan",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Ya, hapus",
    cancelButtonText: "Batal",
  });

  if (!result.isConfirmed) return;

  const deleted = await fetchAPI(`${API_BASE}/maintenance/${id}`, {
    method: "DELETE",
  });

  if (deleted) {
    showToast("success", "Maintenance berhasil dihapus");
  } else {
    showToast("error", "Gagal menghapus maintenance");
  }

  await loadMaintenance();
}

/* =========================
   EDIT MAINTENANCE
========================= */
async function editMaintenance(id) {
  if (role === "auditor") {
    showToast("error", "Tidak punya akses");
    return;
  }

  const data = await fetchAPI(`${API_BASE}/maintenance`);
  if (!data) return;

  const maintenance = data.find((m) => m.id == id);
  if (!maintenance) return;

  document.getElementById("asset_id").value = maintenance.asset_id;
  document.getElementById("tanggal").value = maintenance.tanggal.split("T")[0];
  document.getElementById("biaya").value = maintenance.biaya;
  document.getElementById("status").value = maintenance.status;
  document.getElementById("deskripsi").value = maintenance.deskripsi || "";
  document.getElementById("gambar").value = ""; // reset file input

  editId = id;
  document.getElementById("modalMaintenanceTitle").innerText =
    "Edit Maintenance";

  // Show modal
  if (modalMaintenance) {
    modalMaintenance.show();
  }
}

/* =========================
   INIT - DOM READY
========================= */
// Inisialisasi modal Bootstrap + load data
document.addEventListener("DOMContentLoaded", async () => {
  // Hanya jalankan jika modal ada di halaman ini
  const modalEl = document.getElementById("modalMaintenance");
  if (modalEl && typeof bootstrap !== "undefined") {
    modalMaintenance = new bootstrap.Modal(modalEl);
    console.log("✅ Bootstrap Modal initialized");
  }

  // Load user info & menu
  showUserInfo();
  setActiveMenu();

  // Load data
  await loadAssets();
  await loadMaintenance();

  console.log("✅ maintenance.js initialization complete");
});
