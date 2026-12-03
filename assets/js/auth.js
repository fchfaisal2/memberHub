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

function logoutMemberHub() {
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
