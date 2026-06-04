const API_BASE = "http://localhost:3000/api";

const token = localStorage.getItem("token");

let editId = null;
let modalPlacement;
let assetMap = {};

let role = "";

/* =========================
   SWEETALERT CONFIG
========================= */
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

/* =========================
   GET ROLE
========================= */
try {
  const payload = JSON.parse(atob(token.split(".")[1]));

  role = payload.role;
} catch (err) {
  console.error(err);
}

/* =========================
   AUTH
========================= */
if (!token) {
  Swal.fire({
    icon: "warning",
    title: "Login Diperlukan",
    text: "Silakan login terlebih dahulu",
  }).then(() => {
    window.location.href = "login.html";
  });
}

/* =========================
   SIDEBAR
========================= */
function toggleSidebar() {
  document.body.classList.toggle("sidebar-open");
}

function openTambahPlacementModal() {
  editId = null;

  document.getElementById("formPlacement").reset();

  document.getElementById("modalPlacementTitle").innerText =
    "Tambah Placement";
}

/* =========================
   NAVIGATION
========================= */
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
        "Content-Type": "application/json",

        Authorization: "Bearer " + token,
      },
    });

    if (res.status === 401) {
      Swal.fire({
        icon: "warning",
        title: "Session Habis",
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

      Toast.fire({
        icon: "error",
        title: "Terjadi kesalahan pada server",
      });

      return null;
    }

    return await res.json();
  } catch (err) {
    console.error("FETCH ERROR:", err);

    Toast.fire({
      icon: "error",
      title: "Gagal terhubung ke server",
    });

    return null;
  }
}

/* =========================
   LOAD ASSET
========================= */
async function loadAssets() {
  const data = await fetchAPI(`${API_BASE}/assets`);

  const select = document.getElementById("asset_id");

  if (!select) return;

  select.innerHTML = `
        <option value="">
            -- Pilih Asset --
        </option>
    `;

  if (!data) return;

  assetMap = {};

  data.forEach((asset) => {
    assetMap[asset.id] = asset.nama_aset;

    select.innerHTML += `
            <option value="${asset.id}">
                ${asset.nama_aset}
            </option>
        `;
  });
}

/* =========================
   LOAD PLACEMENT
========================= */
async function loadPlacement() {
  const data = await fetchAPI(`${API_BASE}/placements`);

  const tbody = document.getElementById("tabelPlacement");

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

  data.forEach((p, index) => {
    let actionButtons = "-";

    // manager = full CRUD
    if (role === "it_manager") {
      actionButtons = `
                <button class="edit"
                    onclick="editPlacement(${p.id})">
                    Edit
                </button>

                <button class="delete"
                    onclick="deletePlacement(${p.id})">
                    Hapus
                </button>
            `;
    }

    // staff = edit only
    else if (role === "staff_it") {
      actionButtons = `
                <button class="edit"
                    onclick="editPlacement(${p.id})">
                    Edit
                </button>
            `;
    }

    tbody.innerHTML += `
            <tr>

                <td>${index + 1}</td>

                <td>
                    ${assetMap[p.asset_id] || "-"}
                </td>

                <td>${p.lokasi}</td>

                <td>${new Date(p.tanggal).toLocaleDateString("id-ID")}</td>

                <td>
                    ${p.keterangan || "-"}
                </td>

                <td>
                    ${actionButtons}
                </td>

            </tr>
        `;
  });
}

/* =========================
   CREATE + UPDATE
========================= */
const form = document.getElementById("formPlacement");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (role === "auditor") {
      Toast.fire({
        icon: "error",
        title: "Tidak punya akses",
      });

      return;
    }

    const data = {
      asset_id: Number(document.getElementById("asset_id").value),

      lokasi: document.getElementById("lokasi").value,

      tanggal: document.getElementById("tanggal").value,

      keterangan: document.getElementById("keterangan").value,
    };

    if (!data.asset_id || !data.lokasi || !data.tanggal) {
      Toast.fire({
        icon: "warning",
        title: "Semua field wajib diisi",
      });

      return;
    }

    let result;

    if (editId) {
      result = await fetchAPI(`${API_BASE}/placements/${editId}`, {
        method: "PUT",

        body: JSON.stringify(data),
      });

      if (result) {
        Toast.fire({
          icon: "success",
          title: "Placement berhasil diupdate",
        });
      }

      editId = null;
    } else {
      result = await fetchAPI(`${API_BASE}/placements`, {
        method: "POST",

        body: JSON.stringify(data),
      });

      if (result) {
        Toast.fire({
          icon: "success",
          title: "Placement berhasil ditambahkan",
        });
      }
    }

    if (!result) return;

    e.target.reset();

    modalPlacement.hide();

    loadPlacement();
  });
}

/* =========================
   DELETE
========================= */
async function deletePlacement(id) {
  if (role !== "it_manager") {
    Toast.fire({
      icon: "error",
      title: "Tidak punya akses delete",
    });

    return;
  }

  const confirmDelete = await Swal.fire({
    title: "Hapus Data?",
    text: "Data placement akan dihapus permanen",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Ya, Hapus",
    cancelButtonText: "Batal",
  });

  if (!confirmDelete.isConfirmed) return;

  const result = await fetchAPI(`${API_BASE}/placements/${id}`, {
    method: "DELETE",
  });

  if (result !== null) {
    Toast.fire({
      icon: "success",
      title: "Data berhasil dihapus",
    });

    loadPlacement();
  }
}

/* =========================
   EDIT
========================= */
async function editPlacement(id) {
  if (role === "auditor") {
    Toast.fire({
      icon: "error",
      title: "Tidak punya akses",
    });

    return;
  }

  const data = await fetchAPI(`${API_BASE}/placements`);

  if (!data) return;

  const placement = data.find((p) => p.id === id);

  if (!placement) {
    Toast.fire({
      icon: "error",
      title: "Data tidak ditemukan",
    });

    return;
  }

  document.getElementById("asset_id").value = placement.asset_id;

  document.getElementById("lokasi").value = placement.lokasi;

  document.getElementById("tanggal").value = placement.tanggal;

  document.getElementById("keterangan").value =
    placement.keterangan || "";

  editId = id;

  window.scrollTo({
    top: 0,

    behavior: "smooth",
  });

  document.getElementById("modalPlacementTitle").innerText =
    "Edit Placement";

  modalPlacement.show();

  Toast.fire({
    icon: "info",
    title: "Mode edit aktif",
  });
}

/* =========================
   INIT
========================= */
window.addEventListener("DOMContentLoaded", async () => {
  showUserInfo();

  setActiveMenu();

  // auditor = hide form
  if (role === "auditor") {
    document.getElementById("formPlacement").style.display = "none";
  }

  await loadAssets();

  await loadPlacement();

  modalPlacement = new bootstrap.Modal(
    document.getElementById("modalPlacement"),
  );
});