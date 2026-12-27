// Menggabungkan tiga CSV BPS menjadi data/kunjungan.js
// Cara menjalankan: node scripts/siapkan-data.js
const fs = require("fs");
const path = require("path");

const folderData = path.join(__dirname, "..", "data");
const daftarTahun = [2024, 2025, 2026];
const namaJalur = { A: "Udara", B: "Laut", C: "Darat" };

// Tanda "-" berarti data belum tersedia, bukan nol
function ubahAngka(teks) {
  return teks === "-" || teks === "" ? null : Number(teks);
}

function bacaTahun(tahun) {
  const isi = fs.readFileSync(path.join(folderData, `kunjungan-${tahun}.csv`), "utf8");
  const baris = isi.split(/\r?\n/).slice(4);
  const pintuMasuk = [];
  let jalur = "";

  for (const teks of baris) {
    const kolom = teks.split(",");
    const nama = kolom[0];
    if (nama.startsWith("Jumlah")) {
      break;
    }
    if (/^[ABC]\. /.test(nama)) {
      jalur = namaJalur[nama[0]];
      continue;
    }
    pintuMasuk.push({ nama: nama, jalur: jalur, bulan: kolom.slice(1, 13).map(ubahAngka) });
  }
  return pintuMasuk;
}

const hasil = {};
daftarTahun.forEach((tahun) => {
  hasil[tahun] = bacaTahun(tahun);
  console.log(`${tahun}: ${hasil[tahun].length} pintu masuk`);
});

const teks = "window.DATA_KUNJUNGAN = " + JSON.stringify(hasil, null, 1) + ";\n";
fs.writeFileSync(path.join(folderData, "kunjungan.js"), teks.replace(/\n\s+(?=[\d\]]|null)/g, " "));
