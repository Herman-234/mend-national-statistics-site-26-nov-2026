/* Statistika Nusantara — router + render (no network, no library). */
(function () {
  var D = window.STATNUSA;
  var P = D.provinces;
  var view = document.getElementById("view");

  function fmt(n, d) {
    return Number(n).toLocaleString("id-ID", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  }
  function rp(n) { return "Rp" + Number(n).toLocaleString("id-ID"); }
  function density(p) { return p.pop * 1e6 / p.area; }
  function poorCount(p) { return p.pop * p.poor / 100; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function top(key, n, desc) {
    var arr = P.slice().sort(function (a, b) { return desc ? b[key] - a[key] : a[key] - b[key]; });
    return arr.slice(0, n);
  }
  function barRows(list, key, maxV, unit, hot) {
    return list.map(function (p) {
      var v = key === "density" ? density(p) : key === "poorCount" ? poorCount(p) : p[key];
      var pct = Math.max(2, Math.round(v / maxV * 100));
      var cls = hot && v === maxV ? "bar-fill hot" : (v < maxV * 0.25 ? "bar-fill low" : "bar-fill");
      return '<div class="bar-row"><span><a href="#/provinsi/' + p.slug + '">' + esc(p.n) + "</a></span>" +
        '<span class="bar-track"><span class="' + cls + '" style="display:block;width:' + pct + '%"></span></span>' +
        "<span><b>" + fmt(v, key === "gini" ? 3 : key === "pop" || key === "poorCount" ? 2 : 1) + "</b> " + unit + "</span></div>";
    }).join("");
  }
  function lineChart(values, label, unit) {
    var W = 920, H = 300, padL = 56, padB = 34, padT = 18, padR = 16;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var span = (max - min) || 1; min -= span * 0.08; max += span * 0.08;
    function X(i) { return padL + i * (W - padL - padR) / (values.length - 1); }
    function Y(v) { return padT + (1 - (v - min) / (max - min)) * (H - padT - padB); }
    var pts = values.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ");
    var dots = values.map(function (v, i) {
      return '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4.5" fill="#f2a007" stroke="#0c2b3d" stroke-width="1.5">' +
        "<title>" + D.years[i] + ": " + fmt(v, 2) + " " + unit + "</title></circle>";
    }).join("");
    var xlab = D.years.map(function (y, i) {
      return '<text x="' + X(i) + '" y="' + (H - 10) + '" font-size="12" text-anchor="middle" fill="#5a6b76">' + y + "</text>";
    }).join("");
    var grid = [0.25, 0.5, 0.75].map(function (f) {
      var y = padT + f * (H - padT - padB);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#e3ebec"/>';
    }).join("");
    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Grafik ' + esc(label) + '">' +
      grid + '<text x="' + padL + '" y="14" font-size="13" font-weight="700" fill="#0c2b3d">' + esc(label) + " (" + esc(unit) + ")</text>" +
      '<polyline points="' + pts + '" fill="none" stroke="#0e7c7b" stroke-width="3" stroke-linejoin="round"/>' + dots + xlab +
      '<text x="' + padL + '" y="' + (H - padT - padB + 52) + '" font-size="12" fill="#5a6b76"></text></svg>';
  }
  function setNav(route) {
    var links = document.querySelectorAll(".nav a");
    for (var i = 0; i < links.length; i++) links[i].classList.toggle("active", links[i].getAttribute("data-nav") === route);
  }

  function home() {
    setNav("home");
    var totalPop = P.reduce(function (s, p) { return s + p.pop; }, 0);
    var hdiTop = top("hdi", 5, true), popTop = top("pop", 5, true), grdpTop = top("grdp", 5, true);
    var poorTop = top("poor", 5, true);
    view.innerHTML =
      '<section class="hero"><h1>Statistik Indonesia, dari Sabang sampai Merauke</h1>' +
      "<p>Satu situs untuk menjelajahi angka-angka Indonesia: penduduk, ekonomi, pendidikan, kesehatan, dan ketimpangan — provinsi demi provinsi, tahun demi tahun. Sudut pandang kami: <b>ketimpangan antar-provinsi</b> — karena rata-rata nasional menyembunyikan jurang yang lebar.</p>" +
      '<div class="counts"><div class="count"><b>38</b><span>Provinsi</span></div><div class="count"><b>24</b><span>Indikator</span></div><div class="count"><b>12</b><span>Tahun Tren</span></div><div class="count"><b>9</b><span>Kalkulator</span></div></div></section>' +
      '<div class="kpi">' +
      '<div class="card"><span>Penduduk 2024</span><b>' + fmt(totalPop, 1) + ' jt</b></div>' +
      '<div class="card"><span>IPM Nasional 2024</span><b>75,02</b></div>' +
      '<div class="card"><span>Kemiskinan 2024</span><b>9,03%</b></div>' +
      '<div class="card"><span>Pengangguran 2024</span><b>4,91%</b></div>' +
      '<div class="card"><span>PDB per Kapita 2024</span><b>Rp78,6 jt</b></div></div>' +
      '<div class="grid">' +
      '<div class="card fact"><h3>Fakta mengejutkan #1</h3><p><b>IPM Papua Pegunungan 51,22</b> — 33 poin di bawah DKI Jakarta (84,15). Jurang pembangunan manusia antar-provinsi di Indonesia lebih lebar daripada jurang antara Indonesia dan banyak negara tetangga.</p></div>' +
      '<div class="card fact"><h3>Fakta mengejutkan #2</h3><p><b>DKI Jakarta 16.076 jiwa/km²</b>, sementara Papua Selatan hanya 4 jiwa/km² — selisih 4.000× lipat. Satu provinsi lebih padat dari Singapura, satu provinsi lebih lengang dari Mongolia.</p></div>' +
      '<div class="card fact"><h3>Fakta mengejutkan #3</h3><p><b>Kemiskinan turun ke 9,03%</b> pada 2024 — terendah sepanjang sejarah — tapi di Papua Pegunungan masih <b>32%</b>: 1 dari 3 penduduk hidup di bawah garis kemiskinan.</p></div></div>' +
      '<h2>Provinsi teratas</h2><div class="grid">' +
      '<div class="card"><h3>IPM tertinggi</h3>' + barRows(hdiTop, "hdi", 100, "") + '</div>' +
      '<div class="card"><h3>Penduduk terbanyak</h3>' + barRows(popTop, "pop", 50, "jt") + '</div>' +
      '<div class="card"><h3>PDRB per kapita tertinggi</h3>' + barRows(grdpTop, "grdp", 330, "Rp jt") + '</div>' +
      '<div class="card"><h3>Kemiskinan tertinggi</h3>' + barRows(poorTop, "poor", 35, "%") + '</div></div>' +
      '<p style="margin-top:20px"><a class="btn" href="#/provinsi">Jelajahi 38 Provinsi →</a> &nbsp; <a class="btn" href="#/tren">Lihat Tren 12 Tahun →</a></p>' +
      '<p class="muted">Sumber: ' + esc(D.meta.source) + ".</p>";
  }

  var sortKey = "pop", sortDesc = true, query = "", island = "";
  function provinces() {
    setNav("provinsi");
    var islands = ["Sumatera", "Jawa", "Bali & Nusa Tenggara", "Kalimantan", "Sulawesi", "Maluku & Papua"];
    var rows = P.filter(function (p) {
      return (!island || p.island === island) && (!query || p.n.toLowerCase().indexOf(query.toLowerCase()) !== -1);
    }).sort(function (a, b) {
      var va = sortKey === "density" ? density(a) : sortKey === "poorCount" ? poorCount(a) : a[sortKey];
      var vb = sortKey === "density" ? density(b) : sortKey === "poorCount" ? poorCount(b) : b[sortKey];
      return sortDesc ? vb - va : va - vb;
    });
    view.innerHTML =
      "<h1>38 Provinsi</h1><p>Klik judul kolom untuk mengurutkan. Cari nama provinsi atau saring menurut pulau.</p>" +
      '<div class="toolbar"><input type="search" id="q" placeholder="Cari provinsi… (mis. Jawa, Papua)" value="' + esc(query) + '" aria-label="Cari provinsi">' +
      '<select id="isl" aria-label="Saring pulau"><option value="">Semua pulau</option>' +
      islands.map(function (i) { return '<option value="' + esc(i) + '"' + (island === i ? " selected" : "") + ">" + esc(i) + "</option>"; }).join("") + "</select></div>" +
      '<div class="tablewrap"><table><thead><tr>' +
      '<th data-k="n">Provinsi</th><th data-k="island">Pulau</th><th class="num" data-k="pop">Penduduk (jt)</th><th class="num" data-k="density">Kepadatan</th><th class="num" data-k="hdi">IPM</th><th class="num" data-k="poor">Miskin %</th><th class="num" data-k="unemp">TPT %</th><th class="num" data-k="grdp">PDRB/kap (Rp jt)</th><th class="num" data-k="ump">UMP (Rp)</th>' +
      "</tr></thead><tbody>" +
      rows.map(function (p) {
        return "<tr><td><a href=\"#/provinsi/" + p.slug + "\"><b>" + esc(p.n) + "</b></a></td><td>" + esc(p.island) + "</td>" +
          '<td class="num">' + fmt(p.pop, 2) + '</td><td class="num">' + fmt(density(p), 0) + '</td><td class="num">' + fmt(p.hdi, 2) + '</td>' +
          '<td class="num">' + fmt(p.poor, 1) + '</td><td class="num">' + fmt(p.unemp, 1) + '</td><td class="num">' + fmt(p.grdp, 0) + '</td><td class="num">' + fmt(p.ump, 0) + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="muted">' + rows.length + " provinsi ditampilkan · 2024 · " + esc(D.meta.source) + ".</p>";
    document.getElementById("q").addEventListener("input", function (e) { query = e.target.value; provinces(); var q2 = document.getElementById("q"); q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length); });
    document.getElementById("isl").addEventListener("change", function (e) { island = e.target.value; provinces(); });
    var ths = view.querySelectorAll("th[data-k]");
    for (var i = 0; i < ths.length; i++) ths[i].addEventListener("click", function (e) {
      var k = e.currentTarget.getAttribute("data-k");
      if (sortKey === k) sortDesc = !sortDesc; else { sortKey = k; sortDesc = true; }
      provinces();
    });
  }

  function provinceDetail(slug) {
    setNav("provinsi");
    var p = null;
    for (var i = 0; i < P.length; i++) if (P[i].slug === slug) p = P[i];
    if (!p) { view.innerHTML = "<h1>Provinsi tidak ditemukan</h1><p><a href='#/provinsi'>Kembali ke daftar 38 provinsi</a></p>"; return; }
    var nat = { pop: 281.6, hdi: 75.02, poor: 9.03, unemp: 4.91, gini: 0.381, grdp: 78.6, life: 74.2, school: 9.05 };
    function cmp(label, v, nv, unit, lowGood) {
      var better = lowGood ? v < nv : v > nv;
      var word = better ? "lebih baik dari" : "di bawah";
      if (lowGood) word = v < nv ? "lebih baik dari" : "lebih buruk dari";
      return "<tr><td>" + label + '</td><td class="num"><b>' + fmt(v, 2) + "</b> " + unit + '</td><td class="num">' + fmt(nv, 2) + " " + unit + "</td><td>" + word + " rata-rata nasional</td></tr>";
    }
    var rankHdi = P.slice().sort(function (a, b) { return b.hdi - a.hdi; }).indexOf(p) + 1;
    var rankPop = P.slice().sort(function (a, b) { return b.pop - a.pop; }).indexOf(p) + 1;
    view.innerHTML =
      "<p><a href='#/provinsi'>← 38 Provinsi</a></p><h1>" + esc(p.n) + "</h1>" +
      "<p>" + esc(p.island) + " · Peringkat IPM <b>#" + rankHdi + "</b> dari 38 · Peringkat penduduk <b>#" + rankPop + "</b> dari 38</p>" +
      '<div class="kpi"><div class="card"><span>Penduduk</span><b>' + fmt(p.pop, 2) + ' jt</b></div>' +
      '<div class="card"><span>Luas</span><b>' + fmt(p.area, 0) + ' km²</b></div>' +
      '<div class="card"><span>Kepadatan</span><b>' + fmt(density(p), 0) + ' /km²</b></div>' +
      '<div class="card"><span>IPM</span><b>' + fmt(p.hdi, 2) + '</b></div>' +
      '<div class="card"><span>UMP 2025</span><b>' + rp(p.ump) + '</b></div></div>' +
      '<h2>Provinsi ini vs Indonesia</h2><div class="tablewrap"><table><thead><tr><th>Indikator</th><th class="num">' + esc(p.n) + '</th><th class="num">Nasional</th><th>Penilaian</th></tr></thead><tbody>' +
      cmp("IPM", p.hdi, nat.hdi, "", false) + cmp("Angka harapan hidup (thn)", p.life, nat.life, "", false) +
      cmp("Rata-rata lama sekolah (thn)", p.school, nat.school, "", false) + cmp("Kemiskinan (%)", p.poor, nat.poor, "%", true) +
      cmp("Pengangguran (%)", p.unemp, nat.unemp, "%", true) + cmp("Rasio Gini", p.gini, nat.gini, "", true) +
      cmp("PDRB per kapita (Rp jt)", p.grdp, nat.grdp, "Rp jt", false) +
      "</tbody></table></div>" +
      '<h2>Jumlah penduduk miskin</h2><p>Sekitar <b>' + fmt(poorCount(p), 2) + ' juta jiwa</b> (' + fmt(p.poor, 1) + "% dari " + fmt(p.pop, 2) + " juta penduduk) hidup di bawah garis kemiskinan.</p>" +
      '<p class="muted">Sumber: ' + esc(D.meta.source) + ".</p>";
  }

  function indicators() {
    setNav("indikator");
    function bestWorst(key, fmtD, lowGood) {
      var s = P.slice().sort(function (a, b) {
        var va = key === "density" ? density(a) : key === "poorCount" ? poorCount(a) : a[key];
        var vb = key === "density" ? density(b) : key === "poorCount" ? poorCount(b) : b[key];
        return vb - va;
      });
      var hi = s[0], lo = s[s.length - 1];
      var fv = function (p) { var v = key === "density" ? density(p) : key === "poorCount" ? poorCount(p) : p[key]; return fmt(v, fmtD); };
      return '<span class="rank1">Tertinggi: ' + esc(hi.n) + " (" + fv(hi) + ")</span> · " + '<span class="ranklow">Terendah: ' + esc(lo.n) + " (" + fv(lo) + ")</span>";
    }
    view.innerHTML = "<h1>24 Indikator</h1><p>Dua belas indikator per provinsi dan dua belas tren nasional 2013–2024. Klik nama indikator untuk melihat trennya.</p>" +
      '<div class="grid">' + D.indicators.map(function (ind) {
        var extra = "";
        if (ind.scope === "provinsi") {
          var fd = ind.key === "gini" ? 3 : (ind.key === "pop" || ind.key === "poorCount" ? 2 : ind.key === "ump" ? 0 : 1);
          extra = "<p class='muted'>" + bestWorst(ind.key, fd) + "</p>";
        } else {
          extra = "<p class='muted'><a href='#/tren'>Lihat grafik tren →</a></p>";
        }
        return '<div class="card"><h3>' + esc(ind.name) + "</h3><p><span class='stat-big'>" + esc(ind.nat) + "</span></p><p class='muted'>" + esc(ind.unit) + " · " + esc(ind.note) + "</p>" + extra + "</div>";
      }).join("") + "</div>" +
      '<p class="muted">Sumber: ' + esc(D.meta.source) + ".</p>";
  }

  function trends() {
    setNav("tren");
    view.innerHTML = "<h1>Tren 12 Tahun (2013–2024)</h1>" +
      "<p>Dua belas tahun perubahan Indonesia dalam delapan grafik. Arahkan kursor ke titik untuk melihat nilainya.</p>" +
      "<h2>IPM naik, kemiskinan turun</h2>" + lineChart(D.series.hdi, "Indeks Pembangunan Manusia", "poin") +
      "<p>IPM naik dari 68,31 (2013) ke 75,02 (2024) — Indonesia resmi berstatus pembangunan manusia “tinggi” sejak 2022.</p>" +
      "<h2>Kemiskinan: terendah sepanjang sejarah</h2>" + lineChart(D.series.poor, "Tingkat Kemiskinan", "%") +
      "<h2>PDB per kapita naik 2,2× lipat</h2>" + lineChart(D.series.gdpCap, "PDB per Kapita", "Rp juta") +
      "<h2>Pengangguran: luka pandemi 2020</h2>" + lineChart(D.series.unemp, "Tingkat Pengangguran Terbuka", "%") +
      "<p>TPT melonjak ke 7,07% pada 2020, lalu pulih ke 4,91% pada 2024 — terendah dalam satu dekade.</p>" +
      "<h2>Inflasi: dari 8% ke 1,6%</h2>" + lineChart(D.series.infl, "Inflasi", "%") +
      "<h2>Pertumbuhan ekonomi</h2>" + lineChart(D.series.growth, "Pertumbuhan Ekonomi", "%") +
      "<h2>Harapan hidup &amp; lama sekolah</h2>" + lineChart(D.series.life, "Angka Harapan Hidup", "tahun") +
      lineChart(D.series.school, "Rata-rata Lama Sekolah", "tahun") +
      '<p class="muted">Sumber: ' + esc(D.meta.source) + ".</p>";
  }

  function calcCard(id, title, desc, fields, compute) {
    return '<div class="calc" id="calc-' + id + '"><h3>' + id + ". " + esc(title) + "</h3><p class='muted'>" + esc(desc) + "</p>" +
      fields.map(function (f) { return '<label for="c' + id + f.k + '">' + esc(f.label) + '</label><input id="c' + id + f.k + '" type="number" step="any" value="' + f.v + '">'; }).join("") +
      '<button data-calc="' + id + '">Hitung</button><div class="result" id="r' + id + '" hidden></div></div>';
  }
  function calculators() {
    setNav("kalkulator");
    view.innerHTML = "<h1>9 Kalkulator</h1><p>Hitung sendiri dari angka-angka di situs ini. Semua perhitungan berjalan di peramban Anda — tanpa jaringan.</p>" +
      calcCard(1, "Kepadatan Penduduk", "Penduduk ÷ luas wilayah.", [{ k: "a", label: "Jumlah penduduk (jiwa)", v: 49940000 }, { k: "b", label: "Luas wilayah (km²)", v: 35378 }]) +
      calcCard(2, "PDRB per Kapita", "Total PDRB ÷ jumlah penduduk.", [{ k: "a", label: "Total PDRB (Rp miliar)", v: 2746700 }, { k: "b", label: "Jumlah penduduk (jiwa)", v: 49940000 }]) +
      calcCard(3, "Laju Pertumbuhan Penduduk", "CAGR: (akhir ÷ awal)^(1/tahun) − 1.", [{ k: "a", label: "Penduduk awal (juta)", v: 248.8 }, { k: "b", label: "Penduduk akhir (juta)", v: 281.6 }, { k: "c", label: "Selang (tahun)", v: 11 }]) +
      calcCard(4, "Rasio Ketergantungan", "(Usia 0–14 + 65+) ÷ usia produktif × 100.", [{ k: "a", label: "Usia 0–14 tahun (juta)", v: 66.5 }, { k: "b", label: "Usia 65+ tahun (juta)", v: 16.9 }, { k: "c", label: "Usia 15–64 tahun (juta)", v: 198.2 }]) +
      calcCard(5, "Jumlah Penduduk Miskin", "Tingkat kemiskinan × jumlah penduduk.", [{ k: "a", label: "Tingkat kemiskinan (%)", v: 9.03 }, { k: "b", label: "Jumlah penduduk (juta)", v: 281.6 }]) +
      calcCard(6, "Inflasi Kumulatif", "Harga setelah n tahun pada inflasi tetap.", [{ k: "a", label: "Harga awal (Rp)", v: 10000 }, { k: "b", label: "Inflasi per tahun (%)", v: 2.61 }, { k: "c", label: "Jangka waktu (tahun)", v: 5 }]) +
      calcCard(7, "UMP Harian", "UMP bulanan ÷ 26 hari kerja.", [{ k: "a", label: "UMP bulanan (Rp)", v: 5396761 }]) +
      calcCard(8, "Proyeksi Penduduk", "Penduduk × (1 + laju)^tahun.", [{ k: "a", label: "Penduduk saat ini (juta)", v: 281.6 }, { k: "b", label: "Laju tumbuh (%/tahun)", v: 1.0 }, { k: "c", label: "Proyeksi (tahun ke depan)", v: 10 }]) +
      calcCard(9, "Bandingkan Dua Provinsi (IPM)", "Selisih dan rasio IPM dua provinsi — ukur jurangnya.", [{ k: "a", label: "IPM provinsi A", v: 84.15 }, { k: "b", label: "IPM provinsi B", v: 51.22 }]);
    var btns = view.querySelectorAll("button[data-calc]");
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener("click", function (e) {
      var id = e.currentTarget.getAttribute("data-calc");
      function v(k) { var el = document.getElementById("c" + id + k); return parseFloat(el.value) || 0; }
      var out = document.getElementById("r" + id), txt = "";
      if (id === "1") txt = "Kepadatan = " + fmt(v("a") / v("b"), 1) + " jiwa/km²";
      else if (id === "2") txt = "PDRB per kapita = Rp" + fmt(v("a") * 1e9 / v("b"), 0) + " per tahun";
      else if (id === "3") txt = "Laju tumbuh = " + fmt((Math.pow(v("b") / v("a"), 1 / v("c")) - 1) * 100, 2) + "% per tahun";
      else if (id === "4") txt = "Rasio ketergantungan = " + fmt((v("a") + v("b")) / v("c") * 100, 1) + " (tiap 100 usia produktif menanggung " + fmt((v("a") + v("b")) / v("c") * 100, 1) + " jiwa)";
      else if (id === "5") txt = "Penduduk miskin ≈ " + fmt(v("a") / 100 * v("b"), 2) + " juta jiwa";
      else if (id === "6") txt = "Harga setelah " + v("c") + " tahun ≈ Rp" + fmt(v("a") * Math.pow(1 + v("b") / 100, v("c")), 0);
      else if (id === "7") txt = "UMP harian ≈ Rp" + fmt(v("a") / 26, 0) + " per hari kerja";
      else if (id === "8") txt = "Proyeksi penduduk ≈ " + fmt(v("a") * Math.pow(1 + v("b") / 100, v("c")), 1) + " juta jiwa";
      else if (id === "9") txt = "Selisih IPM = " + fmt(Math.abs(v("a") - v("b")), 2) + " poin · Rasio = " + fmt(Math.max(v("a"), v("b")) / Math.min(v("a"), v("b")), 2) + "×";
      out.hidden = false; out.textContent = txt;
    });
  }

  function about() {
    setNav("tentang");
    view.innerHTML = "<h1>Tentang &amp; Sumber Data</h1>" +
      "<p><b>Statistika Nusantara</b> adalah situs statistik Indonesia yang berjalan sepenuhnya luring: semua angka, grafik, dan kalkulator tersimpan di berkas situs ini sendiri. Tidak ada permintaan jaringan, tidak ada pelacak, tidak ada iklan.</p>" +
      "<h2>Sumber data</h2><p>Semua angka adalah ringkasan dari publikasi Badan Pusat Statistik (BPS) 2024 — Sensus Penduduk, Survei Sosial Ekonomi Nasional, dan publikasi IPM — yang dibulatkan untuk tampilan. Situs ini <b>bukan</b> publikasi resmi BPS; untuk angka resmi terbaru, kunjungi <b>bps.go.id</b>.</p>" +
      "<h2>Yang ada di situs ini</h2><ul>" +
      "<li><b>38 provinsi</b> — dari Aceh sampai Papua Pegunungan, lengkap dengan penduduk, luas, IPM, kemiskinan, pengangguran, gini, PDRB per kapita, dan UMP.</li>" +
      "<li><b>24 indikator</b> — 12 per provinsi dan 12 tren nasional.</li>" +
      "<li><b>Tren 12 tahun (2013–2024)</b> — delapan grafik perubahan Indonesia.</li>" +
      "<li><b>9 kalkulator</b> — kepadatan, PDRB per kapita, laju tumbuh, rasio ketergantungan, penduduk miskin, inflasi kumulatif, UMP harian, proyeksi penduduk, dan perbandingan provinsi.</li></ul>" +
      "<h2>Metodologi</h2><p>Kepadatan = penduduk ÷ luas. Jumlah penduduk miskin = tingkat kemiskinan × penduduk. Peringkat dihitung langsung dari data di situs ini. Nilai nasional pada halaman provinsi adalah angka Indonesia 2024 dari BPS.</p>" +
      "<h2>Catatan</h2><p>Angka provinsi adalah estimasi pertengahan tahun 2024 dan dibulatkan; selisih kecil dengan publikasi BPS terbaru mungkin terjadi. Situs dibuat untuk kompetisi make.fun “Make the best national statistics site”.</p>" +
      '<p><a class="btn" href="#/">Kembali ke Beranda</a></p>';
  }

  function route() {
    var h = location.hash || "#/";
    var parts = h.replace(/^#\//, "").split("/");
    if (parts[0] === "" || parts[0] === undefined) home();
    else if (parts[0] === "provinsi" && parts[1]) provinceDetail(parts[1]);
    else if (parts[0] === "provinsi") provinces();
    else if (parts[0] === "indikator") indicators();
    else if (parts[0] === "tren") trends();
    else if (parts[0] === "kalkulator") calculators();
    else if (parts[0] === "tentang") about();
    else home();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
