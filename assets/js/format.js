function formatTanggalLokal(dateObj = new Date()) {
  const tahun = dateObj.getFullYear();
  const bulan = String(dateObj.getMonth() + 1).padStart(2, "0");
  const hari = String(dateObj.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function formatPeriodeBulan(dateObj = new Date()) {
  const tahun = dateObj.getFullYear();
  const bulan = String(dateObj.getMonth() + 1).padStart(2, "0");
  return `${tahun}-${bulan}`;
}

function formatRupiah(angka) {
  return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function escapeHtml(teks) {
  return String(teks ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
