const dataKunjungan = window.DATA_KUNJUNGAN;
const daftarTahun = Object.keys(dataKunjungan);
const daftarJalur = ["Udara", "Laut", "Darat"];
const namaBulan = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const bulanPendek = namaBulan.map((nama) => nama.slice(0, 3));

const warnaJalur = { Udara: "#0a8f82", Laut: "#5a55d6", Darat: "#e5702b" };
const bentukTitik = { Udara: "circle", Laut: "rect", Darat: "triangle" };
const garisTahun = { 2024: [2, 4], 2025: [8, 5], 2026: [] };
const jenisGaris = { 2024: "dotted", 2025: "dashed", 2026: "solid" };
const warnaUtama = "#0f3d47";
const warnaPembanding = "#8aa0a6";
const warnaTeks = "#12303a";
const warnaGrid = "#dfe8e9";

const kotakDetail = document.getElementById("detail");
const menuTahun = document.getElementById("pilih-tahun");
const menuPintu = document.getElementById("pilih-pintu");
const layarKecil = window.matchMedia("(max-width: 700px)");
const animasiMati = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let tahunAktif = "2025";
let pintuAktif = "Semua";
let jalurDisorot = null;
let grafik = {};

function isiTeks(id, teks) {
  document.getElementById(id).textContent = teks;
}

function formatAngka(angka, desimal = 0) {
  return angka.toLocaleString("id-ID", { maximumFractionDigits: desimal });
}

function formatSingkat(angka) {
  if (angka >= 1000000) {
    return formatAngka(angka / 1000000, 2) + " juta";
  }
  if (angka >= 1000) {
    return formatAngka(angka / 1000, 1) + " ribu";
  }
  return formatAngka(angka);
}

function formatPersen(angka) {
  return formatAngka(angka, 1) + "%";
}

function formatPerubahan(sekarang, sebelumnya) {
  const persen = (sekarang / sebelumnya - 1) * 100;
  return (persen < 0 ? "-" : "+") + formatPersen(Math.abs(persen));
}

function jumlahkan(angka) {
  return angka.reduce((total, nilai) => total + (nilai || 0), 0);
}

// Pilihan dapat berupa "Semua", nama jalur, atau nama pintu masuk
function ambilBulanan(tahun, pilihan) {
  const pintu = dataKunjungan[tahun].filter(
    (item) => pilihan === "Semua" || item.jalur === pilihan || item.nama === pilihan,
  );
  return namaBulan.map((nama, i) => (pintu[0].bulan[i] === null ? null : jumlahkan(pintu.map((p) => p.bulan[i]))));
}

function jumlahBulanTersedia(tahun) {
  return dataKunjungan[tahun][0].bulan.filter((nilai) => nilai !== null).length;
}

function ambilTotal(tahun, pilihan, sampaiBulan = 12) {
  return jumlahkan(ambilBulanan(tahun, pilihan).slice(0, sampaiBulan));
}

function teksPeriode(tahun) {
  return `Januari–${namaBulan[jumlahBulanTersedia(tahun) - 1]} ${tahun}`;
}

function cariTertinggi(angka) {
  return angka.indexOf(Math.max(...angka));
}

function cariTerendah(angka) {
  return angka.indexOf(Math.min(...angka.filter((nilai) => nilai !== null)));
}

// Pintu masuk "Lainnya" tidak diurutkan karena merupakan gabungan
function urutkanPintu(tahun) {
  return dataKunjungan[tahun]
    .filter((item) => !item.nama.endsWith("Lainnya"))
    .map((item) => ({ nama: item.nama, jalur: item.jalur, total: jumlahkan(item.bulan) }))
    .sort((a, b) => b.total - a.total);
}

function buatGrafik(nama, keterangan, konfigurasi) {
  if (grafik[nama]) {
    grafik[nama].destroy();
  }
  const canvas = document.getElementById("c-" + nama);
  canvas.setAttribute("aria-label", keterangan);
  grafik[nama] = new Chart(canvas, konfigurasi);
}

function ubahKursor(event, elemen) {
  event.native.target.style.cursor = elemen.length > 0 ? "pointer" : "default";
}

// Jalur yang tidak dipilih dibuat lebih pudar
function ambilWarnaJalur(jalur) {
  const pudar = jalurDisorot !== null && jalurDisorot !== jalur;
  return warnaJalur[jalur] + (pudar ? "40" : "");
}

function buatLegendaJalur(id) {
  document.getElementById(id).innerHTML = daftarJalur
    .map((jalur) => `<li><i style="background: ${warnaJalur[jalur]}"></i>${jalur}</li>`)
    .join("");
}

function tampilkanRingkasan() {
  const total = ambilTotal(tahunAktif, "Semua");
  const bulanan = ambilBulanan(tahunAktif, "Semua");
  const teramai = cariTertinggi(bulanan);
  const terbesar = urutkanPintu(tahunAktif)[0];

  const tahunLalu = String(tahunAktif - 1);
  let perubahan = "Belum ada data";
  let pembanding = "tahun 2023 tidak disertakan";
  if (dataKunjungan[tahunLalu]) {
    const jumlahBulan = jumlahBulanTersedia(tahunAktif);
    perubahan = formatPerubahan(total, ambilTotal(tahunLalu, "Semua", jumlahBulan));
    pembanding = `dibanding Januari–${namaBulan[jumlahBulan - 1]} ${tahunLalu}`;
  }

  document.getElementById("ringkasan").innerHTML = `
    <div>
      <dt>Total kunjungan</dt>
      <dd>${formatSingkat(total)}<small>${teksPeriode(tahunAktif)}</small></dd>
    </div>
    <div>
      <dt>Perubahan</dt>
      <dd>${perubahan}<small>${pembanding}</small></dd>
    </div>
    <div>
      <dt>Bulan teramai</dt>
      <dd>${namaBulan[teramai]}<small>${formatSingkat(bulanan[teramai])} kunjungan</small></dd>
    </div>
    <div>
      <dt>Pintu masuk terbesar</dt>
      <dd>${terbesar.nama}<small>${formatPersen((terbesar.total / total) * 100)} dari semua kunjungan</small></dd>
    </div>`;
}

function judulPintu() {
  if (pintuAktif === "Semua") {
    return "Kunjungan per Bulan";
  }
  if (daftarJalur.includes(pintuAktif)) {
    return `Kunjungan per Bulan lewat Jalur ${pintuAktif}`;
  }
  return `Kunjungan per Bulan lewat ${pintuAktif}`;
}

function kalimatTren(bulanan) {
  if (jumlahkan(bulanan) === 0) {
    return `Tidak ada kunjungan tercatat pada ${tahunAktif}.`;
  }
  const teramai = namaBulan[cariTertinggi(bulanan)];
  const tersepi = namaBulan[cariTerendah(bulanan)];
  return `Pada ${tahunAktif}, kunjungan paling banyak terjadi pada ${teramai} dan paling sedikit pada ${tersepi}.`;
}

function buatDataTahun(tahun) {
  const aktif = tahun === tahunAktif;
  return {
    label: tahun,
    data: ambilBulanan(tahun, pintuAktif),
    borderColor: aktif ? warnaUtama : warnaPembanding,
    backgroundColor: "rgba(15, 61, 71, 0.08)",
    fill: aktif,
    order: aktif ? 0 : 1,
    borderWidth: aktif ? 3 : 2,
    borderDash: garisTahun[tahun],
    pointRadius: aktif ? 4 : 0,
    pointHoverRadius: 7,
    pointBackgroundColor: aktif ? warnaUtama : warnaPembanding,
    pointBorderColor: "#fff",
    pointBorderWidth: aktif ? 1.5 : 0,
  };
}

function tampilkanTren() {
  const bulanan = ambilBulanan(tahunAktif, pintuAktif);
  const teramai = cariTertinggi(bulanan);

  isiTeks("judul-line", judulPintu());
  isiTeks("sub-line", kalimatTren(bulanan));
  document.getElementById("legenda-line").innerHTML = daftarTahun
    .map((tahun) => {
      const warna = tahun === tahunAktif ? warnaUtama : warnaPembanding;
      return `<li><i class="garis" style="border-color: ${warna}; border-top-style: ${jenisGaris[tahun]}"></i>${tahun}</li>`;
    })
    .join("");

  // Label ditaruh di bawah titik jika garis tahun lain berada di atasnya
  const nilaiSemuaTahun = daftarTahun.map((tahun) => ambilBulanan(tahun, pintuAktif)[teramai]);
  const palingRendah = nilaiSemuaTahun.every((nilai) => nilai === null || nilai >= bulanan[teramai]);
  const jarakLabel = palingRendah ? 24 : -24;

  const labelTertinggi = {
    id: "labelTertinggi",
    afterDatasetsDraw(chart) {
      if (bulanan[teramai] === 0) {
        return;
      }
      const titik = chart.getDatasetMeta(daftarTahun.indexOf(tahunAktif)).data[teramai];
      const ctx = chart.ctx;
      const teks = formatSingkat(bulanan[teramai]);
      ctx.save();
      ctx.font = "700 14px 'Plus Jakarta Sans', sans-serif";
      const setengah = ctx.measureText(teks).width / 2 + 8;
      const x = Math.max(chart.chartArea.left + setengah, Math.min(titik.x, chart.width - setengah - 2));
      ctx.fillStyle = warnaUtama;
      ctx.beginPath();
      ctx.roundRect(x - setengah, titik.y + jarakLabel - 12.5, setengah * 2, 25, 6);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(teks, x, titik.y + jarakLabel + 0.5);
      ctx.restore();
    },
  };

  const keterangan = bulanan
    .map((nilai, i) => (nilai === null ? "" : `${namaBulan[i]} ${formatAngka(nilai)}`))
    .filter((teks) => teks !== "")
    .join(", ");
  buatGrafik("line", `${judulPintu()} ${tahunAktif}: ${keterangan}`, {
    type: "line",
    data: { labels: bulanPendek, datasets: daftarTahun.map(buatDataTahun) },
    options: {
      interaction: { mode: "index", intersect: false },
      layout: { padding: { top: 8, right: 8 } },
      scales: {
        x: { grid: { display: false }, ticks: { color: warnaTeks, maxRotation: 0 } },
        y: {
          beginAtZero: true,
          grace: "10%",
          border: { display: false },
          grid: { color: warnaGrid },
          ticks: { maxTicksLimit: 6, precision: 0, callback: (nilai) => formatSingkat(nilai) },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (item) => namaBulan[item[0].dataIndex],
            label: (item) => ` ${item.dataset.label}: ${formatAngka(item.parsed.y)} kunjungan`,
          },
        },
      },
      onHover: ubahKursor,
      onClick: (event, elemen) => {
        if (elemen.length > 0 && bulanan[elemen[0].index] !== null) {
          const index = elemen[0].index;
          setTimeout(() => detailBulan(index, event.x, event.y));
        }
      },
    },
    plugins: [labelTertinggi],
  });
}

function tampilkanPorsi() {
  const total = ambilTotal(tahunAktif, "Semua");
  const potongan = daftarJalur.map((jalur) => {
    const jumlah = ambilTotal(tahunAktif, jalur);
    return { jalur: jalur, jumlah: jumlah, porsi: (jumlah / total) * 100 };
  });

  isiTeks("judul-pie", `Porsi Jalur Masuk, ${tahunAktif}`);
  isiTeks(
    "sub-pie",
    `Sekitar ${Math.round(potongan[0].porsi / 10)} dari 10 kunjungan masuk lewat jalur udara.`,
  );

  const keterangan = potongan.map((item) => `${item.jalur} ${formatPersen(item.porsi)}`).join(", ");
  buatGrafik("pie", `Porsi jalur masuk ${tahunAktif}: ${keterangan}`, {
    type: "pie",
    data: {
      labels: daftarJalur,
      datasets: [
        {
          data: potongan.map((item) => item.jumlah),
          backgroundColor: daftarJalur.map(ambilWarnaJalur),
          borderColor: "#fff",
          borderWidth: 2,
          offset: daftarJalur.map((jalur) => (jalur === jalurDisorot ? 12 : 0)),
          hoverOffset: 6,
        },
      ],
    },
    options: {
      layout: { padding: 8 },
      plugins: {
        tooltip: {
          callbacks: { label: (item) => ` ${formatSingkat(item.parsed)} kunjungan` },
        },
      },
      onHover: ubahKursor,
      onClick: (event, elemen) => {
        if (elemen.length > 0) {
          const jalur = daftarJalur[elemen[0].index];
          setTimeout(() => detailJalur(jalur, event.x, event.y));
        }
      },
    },
  });

  document.getElementById("legenda-pie").innerHTML = potongan
    .map(
      (item) =>
        `<li><i style="background: ${warnaJalur[item.jalur]}"></i>${item.jalur}<b>${formatPersen(item.porsi)}</b></li>`,
    )
    .join("");
}

function tampilkanPintu() {
  const pintu = urutkanPintu(tahunAktif).slice(0, 8);
  const kecil = layarKecil.matches;
  const kali = formatAngka(pintu[0].total / pintu[1].total, 1);

  isiTeks("judul-bar", `Delapan Pintu Masuk Terbesar, ${tahunAktif}`);
  isiTeks(
    "sub-bar",
    `Kunjungan lewat ${pintu[0].nama} ${kali} kali ${pintu[1].nama}. Gabungan pintu masuk lainnya tidak ditampilkan.`,
  );

  const labelJumlah = {
    id: "labelJumlah",
    afterDatasetsDraw(chart) {
      const ctx = chart.ctx;
      ctx.save();
      ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = warnaTeks;
      ctx.textBaseline = "middle";
      chart.getDatasetMeta(0).data.forEach((batang, i) => {
        ctx.fillText(formatSingkat(pintu[i].total), batang.x + 8, batang.y + 1);
      });
      ctx.restore();
    },
  };

  const keterangan = pintu.map((item) => `${item.nama} ${formatSingkat(item.total)}`).join(", ");
  buatGrafik("bar", `Pintu masuk terbesar ${tahunAktif}: ${keterangan}`, {
    type: "bar",
    data: {
      labels: pintu.map((item) => item.nama),
      datasets: [
        {
          data: pintu.map((item) => item.total),
          backgroundColor: pintu.map((item) => ambilWarnaJalur(item.jalur)),
          maxBarThickness: 24,
          borderRadius: 4,
        },
      ],
    },
    options: {
      indexAxis: "y",
      interaction: { mode: "y", intersect: false },
      layout: { padding: { right: 78 } },
      scales: {
        x: { display: false, beginAtZero: true },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: warnaTeks, autoSkip: false, font: { size: kecil ? 12 : 14 } },
        },
      },
      plugins: {
        tooltip: {
          callbacks: { label: (item) => ` ${formatAngka(item.parsed.x)} kunjungan` },
        },
      },
      onHover: ubahKursor,
      onClick: (event, elemen) => {
        if (elemen.length > 0) {
          const { index, element } = elemen[0];
          const x = Math.min(element.x + 76, event.chart.width - 10);
          setTimeout(() => detailPintu(pintu[index].nama, x, element.y));
        }
      },
    },
    plugins: [labelJumlah],
  });
}

// Nilai 100 berarti sama dengan rata-rata bulanan jalur tersebut
function hitungIndeks(jalur) {
  const bulanan = ambilBulanan(tahunAktif, jalur).filter((nilai) => nilai !== null);
  const rataRata = jumlahkan(bulanan) / bulanan.length;
  return bulanan.map((nilai) => (nilai / rataRata) * 100);
}

function kalimatMusim() {
  const puncak = daftarJalur.map((jalur) => namaBulan[cariTertinggi(hitungIndeks(jalur))]);
  return `Puncak kunjungan: udara ${puncak[0]}, laut ${puncak[1]}, darat ${puncak[2]}. Garis tebal 100 adalah rata-rata bulanan tiap jalur.`;
}

function tampilkanMusim() {
  const jumlahBulan = jumlahBulanTersedia(tahunAktif);

  isiTeks("judul-radar", `Pola Ramai Tiap Jalur, ${tahunAktif}`);
  isiTeks("sub-radar", kalimatMusim());

  const keterangan = daftarJalur
    .map((jalur) => `${jalur}: ${hitungIndeks(jalur).map((nilai) => formatAngka(nilai)).join(", ")}`)
    .join("; ");
  buatGrafik("radar", `Indeks kunjungan per bulan, 100 adalah rata-rata. ${keterangan}`, {
    type: "radar",
    data: {
      labels: bulanPendek.slice(0, jumlahBulan),
      datasets: daftarJalur.map((jalur) => ({
        label: jalur,
        data: hitungIndeks(jalur),
        borderColor: ambilWarnaJalur(jalur),
        fill: false,
        borderWidth: 2.5,
        pointStyle: bentukTitik[jalur],
        pointRadius: 4,
        pointHoverRadius: 7,
        pointBackgroundColor: ambilWarnaJalur(jalur),
        pointBorderColor: ambilWarnaJalur(jalur),
      })),
    },
    options: {
      interaction: { mode: "index", intersect: false },
      scales: {
        r: {
          min: 50,
          max: 150,
          ticks: { stepSize: 25, backdropColor: "rgba(255, 255, 255, 0.8)", font: { size: 11 } },
          grid: {
            color: (konteks) => (konteks.tick.value === 100 ? "#6f888f" : warnaGrid),
            lineWidth: (konteks) => (konteks.tick.value === 100 ? 2 : 1),
          },
          angleLines: { color: warnaGrid },
          pointLabels: { color: warnaTeks, font: { size: 13 } },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: (item) => namaBulan[item[0].dataIndex],
            label: (item) => ` ${item.dataset.label}: ${formatAngka(item.parsed.r)}`,
          },
        },
      },
      onHover: ubahKursor,
      onClick: (event, elemen) => {
        if (elemen.length > 0) {
          const index = elemen[0].index;
          setTimeout(() => detailMusim(index, event.x, event.y));
        }
      },
    },
  });
}

function tampilkanGrafikJalur() {
  tampilkanPorsi();
  tampilkanPintu();
  tampilkanMusim();
}

// Kartu ditempatkan di samping titik, atau di bawahnya jika layar tidak cukup
function bukaDetail(namaGrafik, x, y, isi) {
  kotakDetail.innerHTML = `<button type="button" class="tutup" aria-label="Tutup detail">×</button>${isi}`;
  kotakDetail.hidden = false;
  grafik[namaGrafik].tooltip.setActiveElements([], { x: 0, y: 0 });
  grafik[namaGrafik].update();

  const canvas = document.getElementById("c-" + namaGrafik).getBoundingClientRect();
  const lebarLayar = document.documentElement.clientWidth;
  const lebar = kotakDetail.offsetWidth;
  const titikX = canvas.left + x;
  const titikY = canvas.top + y + window.scrollY;

  let kiri = titikX + 16;
  let atas = titikY - 40;
  if (kiri + lebar > lebarLayar - 12) {
    kiri = titikX - 16 - lebar;
  }
  if (kiri < 12) {
    kiri = Math.max(16, Math.min(titikX - lebar / 2, lebarLayar - lebar - 16));
    atas = titikY + 18;
  }

  const batasBawah = document.body.scrollHeight - kotakDetail.offsetHeight - 12;
  kotakDetail.style.left = kiri + "px";
  kotakDetail.style.top = Math.max(12, Math.min(atas, batasBawah)) + "px";
  kotakDetail.focus({ preventScroll: true });
}

function tutupDetail() {
  kotakDetail.hidden = true;
  if (jalurDisorot !== null) {
    jalurDisorot = null;
    tampilkanGrafikJalur();
  }
}

function barisJalur(jalur, nilai) {
  return `<li><i style="background: ${warnaJalur[jalur]}"></i>${jalur}<b>${nilai}</b></li>`;
}

function detailBulan(i, x, y) {
  const bulanan = ambilBulanan(tahunAktif, pintuAktif);
  const tahunLalu = String(tahunAktif - 1);
  let isi = `
    <h3 id="detail-judul">${namaBulan[i]} ${tahunAktif}</h3>
    <p class="besar">${formatAngka(bulanan[i])} kunjungan</p>`;

  if (i > 0 && bulanan[i - 1] > 0) {
    isi += `<p>${formatPerubahan(bulanan[i], bulanan[i - 1])} dari ${namaBulan[i - 1]}</p>`;
  }
  if (dataKunjungan[tahunLalu]) {
    const nilaiLalu = ambilBulanan(tahunLalu, pintuAktif)[i];
    if (nilaiLalu > 0) {
      isi += `<p>${formatPerubahan(bulanan[i], nilaiLalu)} dari ${namaBulan[i]} ${tahunLalu}</p>`;
    }
  }
  if (pintuAktif === "Semua") {
    const baris = daftarJalur.map((jalur) => barisJalur(jalur, formatAngka(ambilBulanan(tahunAktif, jalur)[i])));
    isi += `<ul>${baris.join("")}</ul>`;
  }
  bukaDetail("line", x, y, isi);
}

function detailJalur(jalur, x, y) {
  jalurDisorot = jalur;
  tampilkanGrafikJalur();

  const total = ambilTotal(tahunAktif, jalur);
  const pintu = dataKunjungan[tahunAktif]
    .filter((item) => item.jalur === jalur)
    .map((item) => ({ nama: item.nama, total: jumlahkan(item.bulan) }))
    .sort((a, b) => b.total - a.total);

  const tampil = pintu.length > 7 ? pintu.slice(0, 6) : pintu;
  const sisa = pintu.slice(tampil.length);
  const baris = tampil.map((item) => `<li>${item.nama}<b>${formatPersen((item.total / total) * 100)}</b></li>`);
  if (sisa.length > 0) {
    const porsiSisa = (jumlahkan(sisa.map((item) => item.total)) / total) * 100;
    baris.push(`<li>Gabungan lainnya<b>${formatPersen(porsiSisa)}</b></li>`);
  }
  const isi = `
    <h3 id="detail-judul">Jalur ${jalur.toLowerCase()}, ${tahunAktif}</h3>
    <p class="besar">${formatSingkat(total)} kunjungan</p>
    <ul>${baris.join("")}</ul>
    <button type="button" class="aksi" data-pintu="${jalur}">Lihat per bulan</button>`;
  bukaDetail("pie", x, y, isi);
}

function detailPintu(nama, x, y) {
  const semuaPintu = urutkanPintu(tahunAktif);
  const peringkat = semuaPintu.findIndex((item) => item.nama === nama);
  const pintu = semuaPintu[peringkat];
  const bulanan = ambilBulanan(tahunAktif, nama);
  const porsi = (pintu.total / ambilTotal(tahunAktif, "Semua")) * 100;
  const tahunLalu = String(tahunAktif - 1);

  let isi = `
    <h3 id="detail-judul">${nama}</h3>
    <p class="besar">${formatAngka(pintu.total)} kunjungan</p>
    <p>${formatPersen(porsi)} dari semua kunjungan, peringkat ${peringkat + 1}</p>
    <ul>
      <li>Jalur<b>${pintu.jalur}</b></li>
      <li>Bulan teramai<b>${namaBulan[cariTertinggi(bulanan)]}</b></li>`;
  if (dataKunjungan[tahunLalu]) {
    const totalLalu = ambilTotal(tahunLalu, nama, jumlahBulanTersedia(tahunAktif));
    isi += `<li>Dibanding ${tahunLalu}<b>${formatPerubahan(pintu.total, totalLalu)}</b></li>`;
  }
  isi += `</ul>
    <button type="button" class="aksi" data-pintu="${nama}">Lihat per bulan</button>`;
  bukaDetail("bar", x, y, isi);
}

function detailMusim(i, x, y) {
  const baris = daftarJalur.map((jalur) => {
    const selisih = Math.round(hitungIndeks(jalur)[i] - 100);
    if (selisih === 0) {
      return barisJalur(jalur, "sama");
    }
    return barisJalur(jalur, `${Math.abs(selisih)}% ${selisih > 0 ? "di atas" : "di bawah"}`);
  });
  const isi = `
    <h3 id="detail-judul">${namaBulan[i]} ${tahunAktif}</h3>
    <p class="ket">Dibanding rata-rata bulanan tiap jalur</p>
    <ul>${baris.join("")}</ul>`;
  bukaDetail("radar", x, y, isi);
}

function buatPilihanPintu() {
  const jalur = daftarJalur.map((nama) => `<option value="${nama}">Jalur ${nama.toLowerCase()}</option>`);
  const kelompok = daftarJalur.map((nama) => {
    const pintu = dataKunjungan[tahunAktif].filter((item) => item.jalur === nama);
    return `<optgroup label="${nama}">${pintu.map((item) => `<option>${item.nama}</option>`).join("")}</optgroup>`;
  });
  menuPintu.innerHTML = `<option>Semua</option>${jalur.join("")}${kelompok.join("")}`;
}

function pilihPintu(nama) {
  pintuAktif = nama;
  menuPintu.value = nama;
  tampilkanTren();
}

function pilihTahun(tahun) {
  tutupDetail();
  tahunAktif = tahun;
  menuTahun.querySelectorAll("button").forEach((tombol) => {
    tombol.setAttribute("aria-pressed", tombol.textContent === tahun);
  });
  tampilkanRingkasan();
  tampilkanTren();
  tampilkanGrafikJalur();
}

menuTahun.innerHTML = daftarTahun.map((tahun) => `<button type="button">${tahun}</button>`).join("");

menuTahun.addEventListener("click", (event) => {
  if (event.target.tagName === "BUTTON") {
    pilihTahun(event.target.textContent);
  }
});

menuPintu.addEventListener("change", () => {
  tutupDetail();
  pilihPintu(menuPintu.value);
});

kotakDetail.addEventListener("click", (event) => {
  const tombol = event.target.closest("button");
  if (!tombol) {
    return;
  }
  tutupDetail();
  if (tombol.dataset.pintu) {
    pilihPintu(tombol.dataset.pintu);
    document
      .getElementById("judul-line")
      .scrollIntoView({ behavior: animasiMati ? "auto" : "smooth", block: "center" });
  }
});

document.addEventListener("click", (event) => {
  const diGrafik = event.target.tagName === "CANVAS";
  if (!diGrafik && !kotakDetail.contains(event.target) && !kotakDetail.hidden) {
    tutupDetail();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    tutupDetail();
  }
});

let lebarSebelumnya = window.innerWidth;
window.addEventListener("resize", () => {
  if (window.innerWidth !== lebarSebelumnya) {
    lebarSebelumnya = window.innerWidth;
    tutupDetail();
  }
});
layarKecil.addEventListener("change", tampilkanPintu);

Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
Chart.defaults.font.size = 13;
Chart.defaults.color = "#4b6670";
Chart.defaults.locale = "id-ID";
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.animation.duration = animasiMati ? 0 : 450;
Chart.defaults.plugins.legend.display = false;

// Grafik dibuat setelah font selesai dimuat
const jenisFont = ["400 13px 'Plus Jakarta Sans'", "700 14px 'Plus Jakarta Sans'"];
Promise.all(jenisFont.map((font) => document.fonts.load(font))).then(() => {
  buatLegendaJalur("legenda-bar");
  buatLegendaJalur("legenda-radar");
  buatPilihanPintu();
  pilihTahun(tahunAktif);
});
