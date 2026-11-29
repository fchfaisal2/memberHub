async function muatDataMemberHub(action = "all") {
  const endpoint = `${MH_CONFIG.SCRIPT_URL}?action=${encodeURIComponent(action)}`;
  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error(`Gagal memuat data (HTTP ${res.status})`);
  }
  return await res.json();
}

async function kirimDataMemberHub(payload) {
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
