const BASE_API = 'http://localhost:3000/api';

// ======================
// TOKEN MANAGEMENT
// ======================
function saveToken(token) {
    localStorage.setItem('token', token);
}

function getToken() {
    return localStorage.getItem('token');
}

function removeToken() {
    localStorage.removeItem('token');
}

// ======================
// LOGIN
// ======================
async function login(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const res = await fetch(`${BASE_API}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Login gagal');
            return;
        }

        // 🔥 SIMPAN TOKEN
        saveToken(data.token);

        alert('Login berhasil');

        // redirect ke dashboard
        window.location.href = 'dashboard.html';

    } catch (err) {
        console.error(err);
        alert('Terjadi error saat login');
    }
}

// ======================
// AUTH CHECK (GUARD)
// ======================
function checkAuth() {
    const token = getToken();

    if (!token) {
        alert('Silakan login terlebih dahulu');
        window.location.href = 'index.html';
    }
}

// ======================
// LOGOUT
// ======================
function logout() {
    removeToken();
    alert('Berhasil logout');
    window.location.href = 'index.html';
}

// ======================
// OPTIONAL: AUTO ATTACH TOKEN
// (helper kalau mau dipakai global)
// ======================
function authHeader() {
    return {
        'Authorization': 'Bearer ' + getToken()
    };
}