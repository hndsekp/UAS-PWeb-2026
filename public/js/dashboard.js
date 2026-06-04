const BASE_URL = "http://localhost:3000/api/dashboard";
const token = localStorage.getItem("token");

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
   AUTH CHECK
========================= */
if (!token) {
    Swal.fire({
        icon: "warning",
        title: "Login Diperlukan",
        text: "Silakan login terlebih dahulu",
        confirmButtonColor: "#2563eb",
    }).then(() => {
        window.location.href = "login.html";
    });
}

/* =========================
   FETCH HELPER
========================= */
async function fetchData(endpoint) {
    try {
        const res = await fetch(`${BASE_URL}/${endpoint}`, {
            headers: {
                Authorization: "Bearer " + token,
            },
        });

        if (res.status === 401) {
            Swal.fire({
                icon: "warning",
                title: "Session Habis",
                text: "Silakan login kembali",
                confirmButtonColor: "#2563eb",
            }).then(() => {
                localStorage.removeItem("token");
                window.location.href = "login.html";
            });

            return null;
        }

        if (!res.ok) {
            console.warn("API ERROR:", endpoint);

            Toast.fire({
                icon: "error",
                title: "Gagal mengambil data",
            });

            return null;
        }

        return await res.json();

    } catch (err) {
        console.error("FETCH ERROR:", endpoint, err);

        Toast.fire({
            icon: "error",
            title: "Server tidak dapat dihubungi",
        });

        return null;
    }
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
function logout() {
    Swal.fire({
        title: "Logout?",
        text: "Anda akan keluar dari sistem",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Ya, Logout",
        cancelButtonText: "Batal",
    }).then((result) => {

        if (result.isConfirmed) {

            localStorage.removeItem("token");

            Swal.fire({
                icon: "success",
                title: "Berhasil Logout",
                text: "Sampai jumpa kembali",
                timer: 1500,
                showConfirmButton: false,
            });

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1500);
        }
    });
}

/* =========================
   SIDEBAR
========================= */
function toggleSidebar() {
    document.body.classList.toggle("sidebar-open");
}

function closeSidebarMobile() {
    if (window.innerWidth < 768) {
        document.body.classList.remove("sidebar-open");
    }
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
   UPDATE STAT CARD
========================= */
function updateStatCards(status) {

    if (!status || !status.datasets) return;

    const labels = status.labels || [];
    const data = status.datasets[0]?.data || [];

    let aktif = 0;
    let maintenance = 0;
    let rusak = 0;

    labels.forEach((label, i) => {

        const l = label.toLowerCase();

        if (l.includes("aktif")) aktif = data[i];
        if (l.includes("maintenance")) maintenance = data[i];
        if (l.includes("rusak")) rusak = data[i];
    });

    const total = aktif + maintenance + rusak;

    const setText = (id, val) => {
        const el = document.getElementById(id);

        if (el) {
            el.innerText = val;
        }
    };

    setText("totalAset", total);
    setText("asetAktif", aktif);
    setText("asetMaintenance", maintenance);
    setText("asetRusak", rusak);
}

/* =========================
   SAFE CHART RENDER
========================= */
function renderChart(id, type, data, options = {}) {

    try {
        const canvas = document.getElementById(id);

        if (!canvas || !data) {
            console.warn("Chart skip:", id);
            return;
        }

        if (canvas.chartInstance) {
            canvas.chartInstance.destroy();
        }

        const chart = new Chart(canvas, {
            type,
            data,
            options,
        });

        canvas.chartInstance = chart;

    } catch (err) {
        console.error("CHART ERROR:", id, err);

        Toast.fire({
            icon: "error",
            title: `Gagal render chart ${id}`,
        });
    }
}

/* =========================
   INIT DASHBOARD
========================= */
async function initDashboard() {

    const fontColor = "#64748b";

    Chart.defaults.font.family = "'Plus Jakarta Sans', Arial";

    /* STATUS ASET */
    const status = await fetchData("status-aset");

    if (status) {

        updateStatCards(status);

        renderChart(
            "chartStatus",
            "doughnut",
            {
                labels: status.labels.map(
                    (label) =>
                        label.charAt(0).toUpperCase() +
                        label.slice(1)
                ),

                datasets: [
                    {
                        ...status.datasets[0],
                    },
                ],
            },
            {
                responsive: true,

                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom",

                        labels: {
                            color: fontColor,

                            padding: 20,

                            usePointStyle: true,

                            pointStyle: "circle",

                            font: {
                                size: 13,
                                weight: "600",
                            },

                            generateLabels(chart) {

                                const data = chart.data;

                                return data.labels.map((label, i) => ({
                                    text: label,

                                    fillStyle:
                                        data.datasets[0]
                                            .backgroundColor[i],

                                    strokeStyle:
                                        data.datasets[0]
                                            .backgroundColor[i],

                                    lineWidth: 0,

                                    hidden: false,

                                    index: i,
                                }));
                            },
                        },
                    },
                },

                cutout: "68%",
            }
        );
    }

    /* MAINTENANCE */
    const maintenance = await fetchData("maintenance");

    if (maintenance) {

        renderChart(
            "chartMaintenance",
            "bar",
            maintenance,
            {
                plugins: {
                    legend: {
                        display: false,
                    },
                },
            }
        );
    }

    /* DEPRESIASI */
    const depresiasi = await fetchData("depresiasi");

    if (depresiasi) {

        renderChart(
            "chartDepresiasi",
            "line",
            depresiasi,
            {
                plugins: {
                    legend: {
                        position: "bottom",

                        labels: {
                            color: fontColor,
                            padding: 16,
                        },
                    },
                },
            }
        );
    }
}

/* =========================
   INIT
========================= */
window.addEventListener("DOMContentLoaded", async () => {

    showUserInfo();

    setActiveMenu();

    try {

        await initDashboard();

    } catch (err) {

        console.error("INIT ERROR:", err);

        Toast.fire({
            icon: "error",
            title: "Gagal memuat dashboard",
        });
    }

    const loadingEl = document.getElementById("loading");
    const contentEl = document.getElementById("content");

    if (loadingEl) {
        loadingEl.style.display = "none";
    }

    if (contentEl) {
        contentEl.style.display = "grid";
    }
});