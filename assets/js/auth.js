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

    return {
      loggedIn: true,
      user: String(sesi.user).trim(),
      role: String(sesi.role || "").trim(),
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
  window.location.href = MH_CONFIG.LOGIN_PAGE;
}
