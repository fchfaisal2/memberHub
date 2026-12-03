const HALAMAN_LOGIN_MEMBERHUB = "index.html"; // Ubah ke "login.html" jika file login Anda bernama login.html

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



function bukaHalaman(url) {
  if (!url) return false;
  window.location.href = url;
  return false;
}

function ambilSesiMemberHub() {
  try {
    const mentah =
      sessionStorage.getItem(MH_CONFIG.STORAGE_SESSION) ||
      localStorage.getItem(MH_CONFIG.STORAGE_SESSION);
    if (!mentah) return null;

    const sesi = JSON.parse(mentah);
    if (!sesi || sesi.loggedIn !== true || !String(sesi.user || "").trim()) {
      return null;
    }

    const rawTipe = String(
      sesi.tipe ||
      localStorage.getItem("memberhub_user_tipe") ||
      ""
    ).toLowerCase().trim();

    const rawRole = String(sesi.role || "").trim();
    const roleLower = rawRole.toLowerCase();

    let tipeNormal = rawTipe;
    if (!tipeNormal) {
      if (roleLower === "anggota" || roleLower === "member") {
        tipeNormal = "member";
      } else if (roleLower === "pengelola" || roleLower === "admin") {
        tipeNormal = "admin";
      }
    }

    return {
      loggedIn: true,
      user: String(sesi.user).trim(),
      role: rawRole,
      tipe: tipeNormal,
      id_member: String(sesi.id_member || "").trim(),
      loginAt: sesi.loginAt || ""
    };
  } catch (err) {
    console.warn("Gagal memeriksa sesi MemberHub:", err);
    return null;
  }
}

function sinkronkanBarSesi(sesi) {
  const barEl = document.getElementById("sessionBar");
  const labelUserEl = document.getElementById("label_user_aktif");
  const labelRoleEl = document.getElementById("label_role_aktif");
  const btnLogoutEl = document.getElementById("btnLogout");

  if (sesi && sesi.loggedIn) {
    if (barEl) barEl.style.display = "flex";
    if (labelUserEl) labelUserEl.textContent = sesi.user;
    if (labelRoleEl) {
      labelRoleEl.textContent = sesi.role ? `(${sesi.role})` : "";
    }
    if (btnLogoutEl) {
      btnLogoutEl.disabled = false;
      btnLogoutEl.textContent = "Keluar Sesi";
    }
    localStorage.setItem(MH_CONFIG.STORAGE_USER, sesi.user);
    if (sesi.tipe) {
      localStorage.setItem("memberhub_user_tipe", sesi.tipe);
    }
  } else {
    if (barEl) barEl.style.display = "none";
    if (btnLogoutEl) btnLogoutEl.disabled = true;
  }
}

function cekSesiAtauRedirect() {
  const sesi = ambilSesiMemberHub();
  if (!sesi) {
    window.location.href = MH_CONFIG.LOGIN_PAGE;
    return null;
  }
  sinkronkanBarSesi(sesi);
  return sesi;
}

function xxxlogoutMemberHub() {
  const sesi = ambilSesiMemberHub();
  const namaAkun = sesi?.user ? `"${sesi.user}"` : "akun ini";
  if (!confirm(`Keluar dari sesi ${namaAkun}?`)) return;

  const btnLogoutEl = document.getElementById("btnLogout");
  if (btnLogoutEl) {
    btnLogoutEl.disabled = true;
    btnLogoutEl.textContent = "Keluar...";
  }

  sessionStorage.removeItem(MH_CONFIG.STORAGE_SESSION);
  localStorage.removeItem(MH_CONFIG.STORAGE_SESSION);
  localStorage.removeItem("memberhub_user_tipe");
  window.location.href = MH_CONFIG.LOGIN_PAGE;
}

function logoutMemberHub(tujuanLogin = "login.html") {
  const kunciPasti = [
    "memberhub_sesi",
    "sesi_memberhub",
    "memberhub_user",
    "user_aktif",
    "role_aktif",
    "tipe_user"
  ];

  // 1. Hapus kunci sesi yang dikenal dari localStorage
  kunciPasti.forEach(kunci => {
    try {
      localStorage.removeItem(kunci);
    } catch (err) {
      console.warn("Gagal menghapus localStorage:", kunci, err);
    }
  });

  // 2. Sapu bersih kunci di localStorage yang terkait sesi/autentikasi MemberHub
  try {
    const semuaKunciLocal = Object.keys(localStorage);
    semuaKunciLocal.forEach(kunci => {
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

  // 3. Kosongkan sessionStorage
  try {
    sessionStorage.clear();
  } catch (err) {
    console.warn("Gagal membersihkan sessionStorage:", err);
  }

  // 4. Hapus cookie jika ada sesi yang disimpan di document.cookie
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

  // 5. Kosongkan referensi sesi global di memori jika ada
  if (typeof window !== "undefined") {
    window.__SESI_MEMBERHUB__ = null;
  }

  // 6. Arahkan ke halaman login tanpa meninggalkan jejak halaman sebelumnya di history
  window.location.replace(tujuanLogin);
}

// ... kode ambilSesiMemberHub, cekSesiAtauRedirect, adalahUserMemberHub, blokirJikaMember, logoutMemberHub ...

window.addEventListener("pageshow", function (event) {
  const path = String(window.location.pathname || "").toLowerCase();
  const diHalamanLogin = path.endsWith("index.html") || path.endsWith("login.html") || path === "/" || path === "";
  if (diHalamanLogin) return;

  if (event.persisted && typeof cekSesiAtauRedirect === "function") {
    cekSesiAtauRedirect();
  }
});

function ambilTipeUserMemberHub() {
  const sesi = ambilSesiMemberHub();
  const raw = String(
    (sesi && sesi.tipe) ||
    localStorage.getItem("memberhub_user_tipe") ||
    (sesi && sesi.role) ||
    ""
  ).toLowerCase().trim();

  if (raw === "anggota") return "member";
  if (raw === "pengelola") return "admin";
  return raw;
}

function adalahUserMemberHub() {
  return ambilTipeUserMemberHub() === "member";
}

function blokirJikaMember(tujuanRedirect) {
  const redirectKe =
    tujuanRedirect ||
    (typeof MH_CONFIG !== "undefined" && MH_CONFIG.MENU_PAGE) ||
    "menu.html";

  if (adalahUserMemberHub()) {
    window.location.replace(redirectKe);
    return false;
  }
  return true;
}

function bukaHalaman(target) {
  const tujuan = String(target || "").trim();
  if (!tujuan) return false;

  const namaFileTujuan = tujuan.split("?")[0].split("/").pop().toLowerCase();
  const daftarDibatasi =
    typeof MH_CONFIG !== "undefined" && Array.isArray(MH_CONFIG.HALAMAN_DIBATASI_MEMBER)
      ? MH_CONFIG.HALAMAN_DIBATASI_MEMBER.map(item => String(item).toLowerCase())
      : [];

  if (adalahUserMemberHub() && daftarDibatasi.includes(namaFileTujuan)) {
    window.location.replace(
      (typeof MH_CONFIG !== "undefined" && MH_CONFIG.MENU_PAGE) || "menu.html"
    );
    return false;
  }

  window.location.href = tujuan;
  return false;
}
