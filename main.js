/* Digital Agency - main.js */
(function () {
  "use strict";

  // Pengaturan: ubah nomor di satu tempat saja (format internasional, tanpa +).
  var CONFIG = {
  whatsappNumber: "628578847367",
  supabaseUrl: "https://gesuufdoldlezdgythwr.supabase.co",
  supabaseKey: "sb_publishable_w-KBjGnv2ZB9fiamUFMQyA_3g2Qj1rk"
};
  var supabaseClient = window.supabase.createClient(
  CONFIG.supabaseUrl,
  CONFIG.supabaseKey
);var WA_BASE = "https://wa.me/" + CONFIG.whatsappNumber;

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
  if (form)
     {form.addEventListener("submit", async function (e) {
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
var { error: dbError } = await supabaseClient
  .from("orders")
  .insert([{
    nama: d.get("nama"),
    telepon: d.get("telepon"),
    layanan: d.get("layanan"),
    deskripsi: d.get("deskripsi")
  }]);

if (dbError) {
  status.className = "form-status error";
  status.textContent = "Gagal menyimpan pesanan: " + dbError.message;
  return;
}

fetch("https://api.web3forms.com/submit", {
  method: "POST",
  body: d
})
.then(function(response) {
  return response.json();
})
.then(function(result) {
  if (result.success) {
    status.className = "form-status ok";
    status.textContent = "Pesanan berhasil dikirim ke email! WhatsApp akan dibuka.";
    if (waTab) {
      waTab.location.href = waUrl(pesan);
    }
    form.reset();
  } else {
    if (waTab) waTab.close();
    status.className = "form-status error";
    status.textContent = "Email gagal dikirim. Silakan coba lagi.";
  }
})
.catch(function() {
  if (waTab) waTab.close();
  status.className = "form-status error";
  status.textContent = "Koneksi bermasalah. Silakan coba lagi.";
});

    });
  }

  // Tahun footer otomatis
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
