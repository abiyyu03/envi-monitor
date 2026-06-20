const API_URL = 'https://api-envimonitor.abiyyucakra.my.id/sensors';

// Ambil & tampilkan data sensor asli dari API
async function update() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Gagal mengambil data (status ' + res.status + ')');

    const json = await res.json();
    const d = json.data;

    const t   = d.temperature;
    const h   = d.humidity;
    const ppm = Math.round(d.air_quality_ppm);

    document.getElementById('temp').textContent = t;
    document.getElementById('hum').textContent  = h;
    document.getElementById('aqi').textContent  = ppm.toLocaleString('id-ID');

    // Catatan suhu
    document.getElementById('tempNote').textContent =
      t < 24 ? 'Agak dingin, pertimbangkan jaket' :
      t > 30 ? 'Cukup panas, ventilasi dianjurkan' :
               'Terasa nyaman untuk beraktivitas';

    // Catatan humidity
    document.getElementById('humNote').textContent =
      h < 40 ? 'Terlalu kering' :
      h > 70 ? 'Terlalu lembap' :
               'Normal';

    // Catatan kualitas udara (ppm) — ambang disesuaikan untuk sensor gas MQ-series
    document.getElementById('aqiNote').textContent =
      ppm < 1000  ? 'Baik' :
      ppm < 5000  ? 'Sedang' :
      ppm < 15000 ? 'Kurang Baik' :
                    'Tidak Sehat';

    // Status ruangan keseluruhan
    const icon  = document.getElementById('stIcon');
    const title = document.getElementById('stTitle');
    const desc  = document.getElementById('stDesc');

    const bad  = t > 32 || ppm > 15000 || h > 80;
    const warn = t > 29 || ppm > 5000  || h > 70;

    if (bad) {
      icon.className    = 'status-icon si-bad';
      icon.innerHTML    = '<i class="ti ti-mood-sad"></i>';
      title.textContent = 'Perlu Perhatian';
      desc.textContent  = 'Beberapa parameter di luar batas ideal.';
    } else if (warn) {
      icon.className    = 'status-icon si-warn';
      icon.innerHTML    = '<i class="ti ti-mood-neutral"></i>';
      title.textContent = 'Cukup Baik';
      desc.textContent  = 'Ada satu parameter yang perlu diperhatikan.';
    } else {
      icon.className    = 'status-icon si-good';
      icon.innerHTML    = '<i class="ti ti-mood-happy"></i>';
      title.textContent = 'Kondisi Ruangan Baik';
      desc.textContent  = 'Semua parameter dalam batas normal.';
    }

    // Tampilkan waktu update terakhir dari server
    const updatedAt = new Date(d.updated_at);
    document.querySelector('.page-sub span:last-child').textContent =
      'Sensor aktif · diperbarui ' + updatedAt.toLocaleTimeString('id-ID');

  } catch (err) {
    console.error('Terjadi kesalahan:', err);
    document.querySelector('.page-sub span:last-child').textContent =
      'Gagal memuat data sensor';
  }
}

// Jam status bar (HP), bukan jam sensor
function clock() {
  const n = new Date();
  document.getElementById('clk').textContent =
    n.getHours().toString().padStart(2, '0') + ':' +
    n.getMinutes().toString().padStart(2, '0');
}

clock();
setInterval(clock, 30000);

update();                 // panggil pertama kali saat halaman dibuka
setInterval(update, 5000); // lalu refresh tiap 5 detik

document.querySelectorAll('.ni').forEach(el => {
  el.addEventListener('click', function () {
    document.querySelectorAll('.ni').forEach(x => {
      x.classList.remove('on');
      const dot = x.querySelector('.ni-dot');
      if (dot) dot.remove();
    });
    this.classList.add('on');
    const dot = document.createElement('div');
    dot.className = 'ni-dot';
    this.appendChild(dot);
  });
});