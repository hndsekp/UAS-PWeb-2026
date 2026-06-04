const API_BASE = "http://localhost:3000/api";

const token = localStorage.getItem("token");

let editId = null;
let modalAset;
let kategoriMap = {};

/* ========================================
   SWEET ALERT TOAST
======================================== */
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

/* ========================================
   AUTH
======================================== */
if (!token) {
  Swal.fire({
    icon: "warning",
    title: "Login diperlukan",
    text: "Silakan login terlebih dahulu",
  }).then(() => {
    window.location.href = "login.html";
  });
}

/* ========================================
   GET ROLE
======================================== */
function getRole() {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));

    return payload.role || "auditor";
  } catch {
    return "auditor";
  }
}

const role = getRole();

/* ========================================
   FETCH HELPER
======================================== */
async function fetchAPI(url, options = {}) {
  try {
    const res = await fetch(url, {
      ...options,

      headers: {
        "Content-Type": "application/json",

        Authorization: "Bearer " + token,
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

      console.warn("API ERROR:", text);

      return null;
    }

    return await res.json();
  } catch (err) {
    console.error("FETCH ERROR:", err);

    return null;
  }
}

/* ========================================
   USER INFO
======================================== */
function showUserInfo() {
  let role = "auditor";
  let name = "User";

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));

    role = payload.role || role;
    name = payload.name || name;
  } catch (err) {
    console.error("TOKEN ERROR:", err);
  }

  const roleLabelMap = {
    it_manager: "IT Manager",
    staff_it: "Staff IT",
    auditor: "Auditor",
  };

  const roleLabel = roleLabelMap[role] || role;

  const initial = name.charAt(0).toUpperCase();

  const userRole = document.getElementById("userRole");
  const footerRole = document.getElementById("footerRole");
  const footerName = document.getElementById("footerName");
  const headerAvatar = document.getElementById("headerAvatar");
  const footerAvatar = document.getElementById("footerAvatar");

  if (userRole) {
    userRole.innerText = "Role: " + roleLabel;
  }

  if (footerRole) {
    footerRole.innerText = roleLabel;
  }

  if (footerName) {
    footerName.innerText = name;
  }

  if (headerAvatar) {
    headerAvatar.innerText = initial;
  }

  if (footerAvatar) {
    footerAvatar.innerText = initial;
  }
}

/* ========================================
   LOGOUT
======================================== */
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

/* ========================================
   MODAL
======================================== */
function openTambahModal() {
  editId = null;

  document.getElementById("formAset").reset();

  document.getElementById("modalTitle").innerText =
    "Tambah Aset";
}

/* ========================================
   SIDEBAR
======================================== */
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

/* ========================================
   ROLE UI
======================================== */
function applyRolePermissions() {
  const form = document.getElementById("formAset");

  if (role === "auditor") {
    if (form) {
      form.style.display = "none";
    }
  }
}

/* ========================================
   LOAD KATEGORI
======================================== */
async function loadKategori() {
  const data = await fetchAPI(`${API_BASE}/kategori`);

  const select = document.getElementById("kategori_id");

  if (!select) return;

  select.innerHTML = `
        <option value="">
            -- Pilih Kategori --
        </option>
    `;

  kategoriMap = {};

  if (!data) return;

  data.forEach((k) => {
    kategoriMap[k.id] = k.nama_kategori;

    select.innerHTML += `
            <option value="${k.id}">
                ${k.nama_kategori}
            </option>
        `;
  });
}

/* ========================================
   LOAD ASET
======================================== */
async function loadAset() {
  const data = await fetchAPI(`${API_BASE}/assets`);

  const tbody = document.getElementById("tabelAset");

  if (!tbody) return;

  tbody.innerHTML = "";

  if (!data || data.length === 0) {
    tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    Tidak ada data
                </td>
            </tr>
        `;

    return;
  }

  data.forEach((a) => {
    let actionButtons = "";

    if (role === "it_manager") {
      actionButtons = `
                <button class="edit"
                    onclick="editAset(${a.id})">
                    Edit
                </button>

                <button class="delete"
                    onclick="deleteAset(${a.id})">
                    Hapus
                </button>
            `;
    }

    else if (role === "staff_it") {
      actionButtons = `
                <button class="edit"
                    onclick="editAset(${a.id})">
                    Edit
                </button>
            `;
    }

    else {
      actionButtons = `-`;
    }

    let badgeColor = "#22c55e";

    if (a.status_operasional === "maintenance") {
      badgeColor = "#f59e0b";
    }

    if (a.status_operasional === "rusak") {
      badgeColor = "#ef4444";
    }

    tbody.innerHTML += `
            <tr>
                <td>${a.id}</td>

                <td>${a.nama_aset}</td>

                <td>
                    ${kategoriMap[a.kategori_id] || "-"}
                </td>

                <td>
                    Rp ${Number(a.harga).toLocaleString("id-ID")}
                </td>

                <td>
                    <span style="
                        background:${badgeColor};
                        color:white;
                        padding:5px 12px;
                        border-radius:999px;
                        font-size:12px;
                        text-transform:capitalize;
                        font-weight:600;
                    ">
                        ${a.status_operasional}
                    </span>
                </td>

                <td>
                    ${actionButtons}
                </td>
            </tr>
        `;
  });
}

/* ========================================
   CREATE + UPDATE
======================================== */
const form = document.getElementById("formAset");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (role === "auditor") {
      showToast("error", "Tidak punya akses");

      return;
    }

    const submitBtn = form.querySelector("button[type='submit']");

    submitBtn.disabled = true;

    submitBtn.innerText = "Menyimpan...";

    const data = {
      nama_aset: document.getElementById("nama_aset").value,

      kategori_id: Number(document.getElementById("kategori_id").value),

      harga: Number(document.getElementById("harga").value),

      status_operasional:
        document.getElementById("status_operasional").value,
    };

    if (!data.nama_aset || !data.kategori_id || !data.harga) {
      showToast("warning", "Semua field wajib diisi");

      submitBtn.disabled = false;

      submitBtn.innerText = "Simpan";

      return;
    }

    let result = null;

    if (editId) {
      result = await fetchAPI(`${API_BASE}/assets/${editId}`, {
        method: "PUT",

        body: JSON.stringify(data),
      });

      if (result) {
        showToast("success", "Aset berhasil diupdate");
      } else {
        showToast("error", "Gagal update aset");
      }

      editId = null;
    } else {
      result = await fetchAPI(`${API_BASE}/assets`, {
        method: "POST",

        body: JSON.stringify(data),
      });

      if (result) {
        showToast("success", "Aset berhasil ditambahkan");
      } else {
        showToast("error", "Gagal menambahkan aset");
      }
    }

    e.target.reset();

    modalAset.hide();

    await loadAset();

    submitBtn.disabled = false;

    submitBtn.innerText = "Simpan";
  });
}

/* ========================================
   DELETE
======================================== */
async function deleteAset(id) {
  if (role !== "it_manager") {
    showToast("error", "Tidak punya akses delete");

    return;
  }

  const result = await Swal.fire({
    title: "Hapus aset?",
    text: "Data tidak bisa dikembalikan",

    icon: "warning",

    showCancelButton: true,

    confirmButtonColor: "#ef4444",

    cancelButtonColor: "#64748b",

    confirmButtonText: "Ya, hapus",

    cancelButtonText: "Batal",
  });

  if (!result.isConfirmed) return;

  const deleted = await fetchAPI(`${API_BASE}/assets/${id}`, {
    method: "DELETE",
  });

  if (deleted) {
    showToast("success", "Aset berhasil dihapus");
  } else {
    showToast("error", "Gagal menghapus aset");
  }

  await loadAset();
}

/* ========================================
   EDIT
======================================== */
async function editAset(id) {
  if (role === "auditor") {
    showToast("error", "Tidak punya akses edit");

    return;
  }

  const data = await fetchAPI(`${API_BASE}/assets`);

  if (!data) return;

  const aset = data.find((a) => a.id === id);

  if (!aset) return;

  await loadKategori();

  document.getElementById("nama_aset").value =
    aset.nama_aset;

  document.getElementById("kategori_id").value =
    String(aset.kategori_id);

  document.getElementById("harga").value =
    aset.harga;

  document.getElementById("status_operasional").value =
    aset.status_operasional;

  editId = id;

  window.scrollTo({
    top: 0,

    behavior: "smooth",
  });

  document.getElementById("modalTitle").innerText =
    "Edit Aset";

  modalAset.show();
}

/* ========================================
   INIT
======================================== */
window.addEventListener("DOMContentLoaded", async () => {
  showUserInfo();

  setActiveMenu();

  applyRolePermissions();

  await loadKategori();

  await loadAset();

  const loading = document.getElementById("loading");

  const content = document.getElementById("content");

  modalAset = new bootstrap.Modal(
    document.getElementById("modalAset")
  );

  if (loading) {
    loading.style.display = "none";
  }

  if (content) {
    content.style.display = "grid";
  }
});