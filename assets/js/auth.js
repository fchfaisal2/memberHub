const HALAMAN_LOGIN_MEMBERHUB = "login.html"; // Ubah ke "login.html" jika file login Anda memakai nama tersebut
const KUNCI_SESI_MEMBERHUB = "memberhub_sesi";

// ==========================================
// 1. HELPER NAVIGASI HALAMAN LOGIN
// ==========================================
function ambilNamaFileHalamanLogin() {
  return String(HALAMAN_LOGIN_MEMBERHUB || "index.html")
    .split("?")[0]
    .split("#")[0]
    .trim()
    .toLowerCase();
}

function sedangDiHalamanLogin() {
  const path = String(window.location.pathname || "").toLowerCase();
  const targetLogin = ambilNamaFileHalamanLogin();

  return (
    path.endsWith("/" + targetLogin) ||
    path === targetLogin ||
    path === "/" ||
    path === ""
  );
}

function redirectKeHalamanLogin(tujuanLogin = HALAMAN_LOGIN_MEMBERHUB) {
  const target = String(tujuanLogin || HALAMAN_LOGIN_MEMBERHUB).trim();
  if (!sedangDiHalamanLogin()) {
    window.location.replace(target);
  }
}

// ==========================================
// 2. SIMPAN, BACA & TAMPILKAN SESI
// ==========================================
function normalisasiRoleMemberHub(rawRole) {
  const r = String(rawRole || "").trim().toLowerCase();
  if (r === "member" || r === "anggota") return "member";
  if (r === "admin" || r === "pengurus" || r === "operator") return "admin";
  return r || "member";
}

function simpanSesiMemberHub(dataUser = {}) {
  const sesiBersih = {
    user: String(dataUser.user || dataUser.username || "").trim(),
    nama: String(dataUser.nama || dataUser.nama_member || dataUser.user || "").trim(),
    tipe: normalisasiRoleMemberHub(dataUser.tipe || dataUser.role),
    id_member: String(dataUser.id_member || "").trim(),
    login_at: Date.now()
  };

  try {
    localStorage.setItem(KUNCI_SESI_MEMBERHUB, JSON.stringify(sesiBersih));
  } catch (err) {
    console.warn("Gagal menyimpan sesi ke localStorage:", err);
  }

  if (typeof window !== "undefined") {
    window.__SESI_MEMBERHUB__ = sesiBersih;
  }

  return sesiBersih;
}

function ambilSesiMemberHub() {
  if (typeof window !== "undefined" && window.__SESI_MEMBERHUB__ && window.__SESI_MEMBERHUB__.user) {
    return window.__SESI_MEMBERHUB__;
  }

  try {
    const raw = localStorage.getItem(KUNCI_SESI_MEMBERHUB);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.user) return null;

    const sesi = {
      user: String(parsed.user).trim(),
      nama: String(parsed.nama || parsed.user).trim(),
      tipe: normalisasiRoleMemberHub(parsed.tipe || parsed.role),
      id_member: String(parsed.id_member || "").trim(),
      login_at: parsed.login_at || null
    };

    if (typeof window !== "undefined") {
      window.__SESI_MEMBERHUB__ = sesi;
    }
    return sesi;
  } catch (err) {
    console.warn("Gagal membaca sesi dari localStorage:", err);
    return null;
  }
}

function tampilkanInfoSesiBar(sesi = null) {
  const aktif = sesi || ambilSesiMemberHub();
  if (!aktif) return;

  const sessionBar = document.getElementById("sessionBar");
  const elUser = document.getElementById("label_user_aktif");
  const elRole = document.getElementById("label_role_aktif");

  if (elUser) {
    elUser.textContent = aktif.nama || aktif.user;
  }
  if (elRole) {
    elRole.textContent = `(${aktif.tipe.toUpperCase()})`;
  }
  if (sessionBar) {
    sessionBar.style.display = "flex";
  }
}

// ==========================================
// 3. CEK SESI & ROLE (MEMBER VS ADMIN)
// ==========================================
function cekSesiAtauRedirect(tujuanLogin = HALAMAN_LOGIN_MEMBERHUB) {
  const sesi = ambilSesiMemberHub();
  if (!sesi || !sesi.user) {
    redirectKeHalamanLogin(tujuanLogin);
    return null;
  }
  tampilkanInfoSesiBar(sesi);
  return sesi;
}

function ambilRoleMemberHub() {
  const sesi = ambilSesiMemberHub();
  if (!sesi) return "";
  return normalisasiRoleMemberHub(sesi.tipe || sesi.role);
}

function adalahUserMemberHub() {
  return ambilRoleMemberHub() === "member";
}

function blokirJikaMember(tujuanRedirect = "menu.html") {
  const sesi = cekSesiAtauRedirect();
  if (!sesi) return false;

  if (adalahUserMemberHub()) {
    window.location.replace(tujuanRedirect);
    return false;
  }
  return true;
}

function bukaHalaman(halaman, wajibAdmin = false) {
  const tujuan = String(halaman || "").trim();
  if (!tujuan) return false;

  const sesi = typeof cekSesiAtauRedirect === "function"
    ? cekSesiAtauRedirect()
    : (typeof ambilSesiMemberHub === "function" ? ambilSesiMemberHub() : null);

  if (!sesi || !sesi.user) {
    return false;
  }

  if (wajibAdmin && typeof adalahUserMemberHub === "function" && adalahUserMemberHub()) {
    alert("Akses ditolak: menu ini khusus untuk admin.");
    return false;
  }

  window.location.href = tujuan;
  return false;
}

// ==========================================
// 4. BERSIHKAN SESI & LOGOUT
// ==========================================
function bersihkanPenyimpananSesi() {
  const kunciPasti = [
    KUNCI_SESI_MEMBERHUB,
    "memberhub_sesi",
    "sesi_memberhub",
    "memberhub_user",
    "user_aktif",
    "role_aktif",
    "tipe_user"
  ];

  kunciPasti.forEach(kunci => {
    try {
      localStorage.removeItem(kunci);
    } catch (err) {
      console.warn("Gagal menghapus kunci localStorage:", kunci, err);
    }
  });

  try {
    Object.keys(localStorage).forEach(kunci => {
      const k = kunci.toLowerCase();
      if (
        k.includes("memberhub") ||
        k.includes("sesi") ||
        k.includes("session") ||
        k.includes("auth") ||
        k.includes("login")
      ) {
        localStorage.removeItem(kunci);
      }
    });
  } catch (err) {
    console.warn("Gagal menyapu localStorage:", err);
  }

  try {
    sessionStorage.clear();
  } catch (err) {
    console.warn("Gagal membersihkan sessionStorage:", err);
  }

  try {
    const daftarCookie = document.cookie ? document.cookie.split(";") : [];
    daftarCookie.forEach(item => {
      const namaCookie = item.split("=")[0]?.trim();
      if (namaCookie) {
        document.cookie = `${namaCookie}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      }
    });
  } catch (err) {
    console.warn("Gagal menghapus cookie:", err);
  }

  if (typeof window !== "undefined") {
    window.__SESI_MEMBERHUB__ = null;
  }
}

function logoutMemberHub(tujuanLogin = HALAMAN_LOGIN_MEMBERHUB) {
  bersihkanPenyimpananSesi();
  redirectKeHalamanLogin(tujuanLogin);
}

// ==========================================
// 5. VALIDASI ULANG SAAT KEMBALI DARI CACHE
// ==========================================
window.addEventListener("pageshow", function (event) {
  if (sedangDiHalamanLogin()) return;

  if (event.persisted || !ambilSesiMemberHub()) {
    cekSesiAtauRedirect(HALAMAN_LOGIN_MEMBERHUB);
  }
});
