async function muatDataMemberHub(action = "all") {
  const endpoint = `${MH_CONFIG.SCRIPT_URL}?action=${encodeURIComponent(action)}`;
  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error(`Gagal memuat data (HTTP ${res.status})`);
  }
  return await res.json();
}

async function kirimDataMemberHub(payload = {}) {
  const sesiAktif = typeof ambilSesiMemberHub === "function" ? ambilSesiMemberHub() : null;
  const userSesi = String(sesiAktif?.user || sesiAktif?.username || "").trim();
  const idMemberSesi = String(sesiAktif?.id_member || "").trim();

  const dataKirim = {
    ...payload,
    user_login: String(payload?.user_login || userSesi || "").trim()
  };

  if (!dataKirim.id_member && idMemberSesi) {
    dataKirim.id_member = idMemberSesi;
  }

  // Lanjutkan proses fetch / pengiriman dataKirim ke API seperti biasa
  const apiUrl =
    (typeof CONFIG !== "undefined" && CONFIG.API_URL) ||
    (typeof MH_CONFIG !== "undefined" && MH_CONFIG.SCRIPT_URL) ||
    "";

  if (!apiUrl) {
    throw new Error("URL API belum dikonfigurasi.");
  }

  const resp = await fetch(apiUrl, {
    method: "POST",
    body: JSON.stringify(dataKirim)
  });

  return await resp.json();
}

async function xxxkirimDataMemberHub(payload) {
  const res = await fetch(MH_CONFIG.SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(`Gagal mengirim data (HTTP ${res.status})`);
  }
  return await res.json();
}
