/* DIGITAL AGENCY - MAIN.JS */
(function () {
  "use strict";

  var CONFIG = {
    whatsappNumber: "628578847367",
    supabaseUrl: "https://gesuufdoldlezdgythwr.supabase.co",
    supabaseKey: "sb_publishable_w-KBjGnv2ZB9fiamUFMQyA_3g2Qj1rk"
  };

  var supabaseClient = null;

  if (
    window.supabase &&
    typeof window.supabase.createClient === "function"
  ) {
    supabaseClient = window.supabase.createClient(
      CONFIG.supabaseUrl,
      CONFIG.supabaseKey
    );
  }

  var WA_BASE = "https://wa.me/" + CONFIG.whatsappNumber;

  function waUrl(message) {
    return WA_BASE + "?text=" + encodeURIComponent(message);
  }

  // MENU MOBILE
  var menuToggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".nav");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      nav.classList.toggle("active");
      menuToggle.classList.toggle("active");
    });
  }

  // TOMBOL PESAN PRODUK / LAYANAN
  document.querySelectorAll(".wa-order").forEach(function (button) {
    button.addEventListener("click", function () {
      var card = button.closest(".product-card, .service-card, .card");
      if (!card) return;

      var name = card.querySelector("h3");
      var price = card.querySelector(".price");

      var message =
        "Halo Digital Agency!\n" +
        "Saya tertarik memesan:\n" +
        (name ? name.textContent.trim() : "Produk/Layanan") +
        "\nHarga: " +
        (price ? price.textContent.trim() : "Belum ditentukan");

      button.href = waUrl(message);
      button.target = "_blank";
      button.rel = "noopener";
    });
  });

  // TOMBOL CHAT WHATSAPP
  document.querySelectorAll(".wa-chat").forEach(function (button) {
    button.href = waUrl("Halo Digital Agency! Saya ingin bertanya.");
    button.target = "_blank";
    button.rel = "noopener";
  });

  // FORM PESANAN
  var form = document.getElementById("orderForm");
  var status = document.getElementById("formStatus");

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (!supabaseClient) {
        status.textContent = "Koneksi database belum tersedia. Periksa pemuatan Supabase.";
        status.className = "form-status error";
        return;
      }

      var data = new FormData(form);

      var nama = String(data.get("nama") || "").trim();
      var telepon = String(data.get("telepon") || "").trim();
      var layanan = String(data.get("layanan") || "").trim();
      var deskripsi = String(data.get("deskripsi") || "").trim();

      var pesan =
        "Halo Digital Agency!\n\n" +
        "Saya ingin memesan layanan.\n\n" +
        "Nama: " + nama + "\n" +
        "WhatsApp: " + telepon + "\n" +
        "Layanan: " + layanan + "\n" +
        "Detail Proyek: " + deskripsi;

      var submitButton = form.querySelector('[type="submit"]');
      var originalText = submitButton ? submitButton.textContent : "";

      // Membuka tab WhatsApp saat pengguna mengirim form
      var waTab = window.open("about:blank", "_blank");

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Mengirim pesanan...";
      }

      status.textContent = "Sedang menyimpan pesanan...";
      status.className = "form-status";

      try {
        // SIMPAN KE SUPABASE
        var result = await supabaseClient
          .from("orders")
          .insert([{
            nama: nama,
            telepon: telepon,
            layanan: layanan,
            deskripsi: deskripsi
          }]);

        if (result.error) {
          throw new Error("Database: " + result.error.message);
        }

        // KIRIM EMAIL WEB3FORMS
        var response = await fetch(
          "https://api.web3forms.com/submit",
          {
            method: "POST",
            body: data
          }
        );

        var emailResult = await response.json();

        // BUKA WHATSAPP
        if (waTab && !waTab.closed) {
          waTab.location.href = waUrl(pesan);
        } else {
          status.innerHTML =
            "Pesanan tersimpan. " +
            '<a href="' + waUrl(pesan) +
            '" target="_blank" rel="noopener">Klik untuk membuka WhatsApp</a>';
        }

        if (emailResult.success) {
          status.textContent =
            "Pesanan berhasil disimpan dan dikirim ke email. WhatsApp akan dibuka.";
          status.className = "form-status ok";
        } else {
          status.textContent =
            "Pesanan berhasil disimpan ke database, tetapi email gagal dikirim.";
          status.className = "form-status error";
        }

        form.reset();

      } catch (error) {
        if (waTab && !waTab.closed) {
          waTab.close();
        }

        status.textContent =
          "Gagal memproses pesanan: " + error.message;
        status.className = "form-status error";

      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalText;
        }
      }
    });
  }

  // TAHUN FOOTER
  var year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

})();