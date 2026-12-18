/* Digital Agency - main.js */
(function () {
  "use strict";

  // Pengaturan: ubah nomor di satu tempat saja (format internasional, tanpa +).
  var CONFIG = { whatsappNumber: "6285788847367" };
  var WA_BASE = "https://wa.me/" + CONFIG.whatsappNumber;

  function waUrl(text) {
    return WA_BASE + "?text=" + encodeURIComponent(text);
  }

  // Menu mobile
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    };
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  // Tombol pesan produk/layanan: tautan WhatsApp nyata dengan pesan otomatis
  document.querySelectorAll(".wa-order").forEach(function (link) {
    var card = link.closest(".card");
    var nama = card.querySelector("h3").textContent.trim();
    var harga = card.querySelector(".price").textContent.trim();
    var pesan = "Halo Digital Agency! Saya tertarik memesan " + nama +
      ". Harga: " + harga + ". Mohon informasi lebih lanjut.";
    link.href = waUrl(pesan);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", link.textContent.trim() + ": " + nama);
  });

  // Tombol chat WhatsApp umum
  document.querySelectorAll(".wa-chat").forEach(function (link) {
    link.href = waUrl("Halo Digital Agency! Saya ingin bertanya tentang layanan Anda.");
  });

  // Formulir pesanan khusus -> WhatsApp
  // (Web3Forms akan ditambahkan di tahap berikutnya.)
  var form = document.getElementById("orderForm");
  var status = document.getElementById("formStatus");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = form.querySelectorAll("input, select, textarea");
      var firstInvalid = null;
      fields.forEach(function (f) {
        var bad = !f.value.trim();
        f.classList.toggle("invalid", bad);
        if (bad && !firstInvalid) firstInvalid = f;
      });
      if (firstInvalid) {
        status.className = "form-status error";
        status.textContent = "Mohon lengkapi semua kolom yang wajib diisi.";
        firstInvalid.focus();
        return;
      }
      var d = new FormData(form);
      var pesan = "Halo Digital Agency!\n\nSaya ingin memesan layanan.\n\n" +
        "Nama: " + d.get("nama") + "\n" +
        "WhatsApp: " + d.get("telepon") + "\n" +
        "Layanan: " + d.get("layanan") + "\n" +
        "Detail Proyek: " + d.get("deskripsi");
      window.open(waUrl(pesan), "_blank", "noopener,noreferrer");
      status.className = "form-status ok";
      status.textContent = "WhatsApp dibuka dengan pesan Anda. Tekan kirim di WhatsApp untuk menyelesaikan.";
      form.reset();
    });
  }

  // Tahun footer otomatis
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
