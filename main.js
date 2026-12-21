/* Digital Agency — katalog, navigasi dan pemesanan */
(() => {
  "use strict";
  const $ = (query, root = document) => root.querySelector(query);
  const all = (query, root = document) => Array.from(root.querySelectorAll(query));
  const config = window.Agency;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  // Nominal transaksi hanya bersumber dari nilai bulat pada harga promo.
  // Harga asli dan persentase tetap di lapisan tampilan.
  const rupiah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
  const catalog = new Map();
  const cardImages = new Map();
  for (const card of all(".card")) {
    const name = $("h3", card).textContent.trim();
    const price = $("data.promo-price", card);
    const nominal = Number(price.value);
    if (!Number.isSafeInteger(nominal) || nominal <= 0) {
      $(".wa-order", card).hidden = true;
      continue;
    }
    const formatted = "Rp" + rupiah.format(nominal);
    price.textContent = formatted;
    catalog.set(name, formatted);
    cardImages.set(name, $(".preview img", card).src);
  }
  const form = $("#orderForm");
  const status = $("#formStatus");
  const select = $("#layanan");
  const submit = $('button[type="submit"]', form);
  const next = $(".followup");
  const dialog = $("#productDialog");
  const chosenPrice = () => catalog.get(select.value) || "Sesuai kesepakatan";
  let toastTimer;
  function notify(text) {
    clearTimeout(toastTimer);
    $(".toast").textContent = text;
    toastTimer = setTimeout(() => {
      $(".toast").textContent = "";
    }, 4000);
  }

  // Navigasi dan penanda bagian aktif.
  const toggle = $(".nav-toggle");
  const nav = $("#site-nav");
  function menu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    nav.classList.toggle("open", open);
  }
  toggle.addEventListener("click", (event) => {
    const open = !nav.classList.contains("open");
    menu(open);
    if (open && event.detail === 0) $("a", nav).focus();
  });
  document.addEventListener("click", (e) => {
    if (!toggle.contains(e.target)) menu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      menu(false);
      toggle.focus();
    }
  });
  $(".site-header").addEventListener("focusout", (e) => {
    if (!$(".site-header").contains(e.relatedTarget)) menu(false);
  });
  const links = all("a", nav);
  links.splice(links.length - 1, 0, $(".top-cta"));
  const anchors = links.map((link) => $(link.hash));
  const quick = $(".quick");
  const header = $(".site-header");
  const strip = $(".strip");
  const back = $(".back");
  const hero = $("#home");
  const motionButton = $(".motion");
  const root = document.documentElement;
  // Hindari menutupi tombol dan kolom interaktif di tepi layar kecil.
  const edgeControls = all(".card-actions, .filters, .faq summary, .search, .projects .link, footer nav");
  function nearControls() {
    if (innerWidth > 1240) return false;
    return edgeControls.some((el) => {
      const rect = el.getBoundingClientRect();
      return rect.right > root.clientWidth - 74 && rect.top < innerHeight && rect.bottom > innerHeight - 145;
    });
  }
  let queued = false;
  let paused = false;
  let activeIndex = -1;
  function toggleMotion() {
    const label = paused ? "Lanjutkan animasi" : "Jeda animasi";
    motionButton.hidden = reduceMotion.matches;
    motionButton.setAttribute("aria-label", label);
    motionButton.title = label;
    root.classList.toggle("paused", paused);
  }
  motionButton.addEventListener("click", () => {
    paused = !paused;
    toggleMotion();
  });
  reduceMotion.addEventListener?.("change", toggleMotion);
  toggleMotion();
  function track() {
    queued = false;
    const bottom = innerHeight + scrollY >= root.scrollHeight - 2;
    let active = bottom ? links.length - 1 : 0;
    if (!bottom) {
      for (let i = 1; i < anchors.length; i++) {
        if (anchors[i].getBoundingClientRect().top > 158) break;
        active = i;
      }
    }
    const box = form.getBoundingClientRect();
    const edge = strip.getBoundingClientRect();
    const onForm = box.top < innerHeight && box.bottom > innerHeight - 150;
    const nearContact = anchors[anchors.length - 1].getBoundingClientRect().top < innerHeight;
    const onHero = edge.top > 0;
    const covered = onForm || (nearContact && !bottom) || (!onHero && nearControls());
    if (activeIndex !== active) {
      activeIndex = active;
      links.forEach((a, i) => {
        if (i === activeIndex) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    }
    header.classList.toggle("scrolled", scrollY > 28);
    hero.classList.toggle("rest", !onHero || document.hidden);
    if (quick.hidden !== (edge.bottom > 140)) quick.hidden = edge.bottom > 140;
    if (back.hidden !== (scrollY < 550)) back.hidden = scrollY < 550;
    quick.classList.toggle("over-form", covered && !quick.contains(document.activeElement));
  }
  document.addEventListener("visibilitychange", track);
  window.addEventListener(
    "scroll",
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(track);
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    if (innerWidth > 950) menu(false);
    track();
  });
  if ("ResizeObserver" in window) {
    new ResizeObserver(track).observe($("#main"));
  }
  window.addEventListener("pageshow", track);
  track();
  $("#year").textContent = new Date().getFullYear();

  // Simpan testimoni terverifikasi dengan persetujuan penulis sebagai { kutipan, nama }.
  const reviews = [];
  if (reviews.length) {
    $("#reviews").replaceChildren();
    for (const { kutipan, nama } of reviews) {
      const item = $("#reviewTemplate").content.cloneNode(true);
      $("blockquote", item).textContent = kutipan;
      $("figcaption", item).textContent = nama;
      $("#reviews").append(item);
    }
  }

  function chat(link, message) {
    link.href = config.whatsapp(message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  const greeting = "Halo Digital Agency! Saya ingin berkonsultasi.";
  const askAbout = (name) =>
    "Halo Digital Agency! Saya ingin berkonsultasi tentang " + name + " (" + catalog.get(name) + ").";
  $("#agencyPhone").textContent = "+" + config.whatsappNumber;
  all(".wa-chat").forEach((link) => chat(link, greeting));
  all(".consult").forEach((link) => {
    const name = $("h3", link.closest(".card")).textContent.trim();
    chat(link, catalog.has(name) ? askAbout(name) : greeting);
  });
  $("#productSearch").addEventListener("input", (e) => {
    const term = e.target.value.trim().toLowerCase();
    const items = all(".products .card");
    for (const card of items) {
      const copy = all("h3, p, ul", card)
        .map((el) => el.textContent)
        .join(" ")
        .replace(/\s+/g, " ")
        .toLowerCase();
      card.hidden = !copy.includes(term);
    }
    const count = items.filter((card) => !card.hidden).length;
    $("#productCount").textContent = !term
      ? ""
      : count
        ? count + " produk ditemukan."
        : "Tidak ada produk yang cocok. Coba kata kunci lain.";
  });
  for (const filter of all("[data-filter]")) {
    filter.addEventListener("click", () => {
      all("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === filter)));
      all("[data-project]").forEach((project) => {
        project.hidden = filter.dataset.filter !== "all" && project.dataset.project !== filter.dataset.filter;
      });
    });
  }
  for (const button of all(".detail")) {
    button.addEventListener("click", () => {
      const card = button.closest(".card");
      const body = $(".body", card).cloneNode(true);
      $(".detail", body).remove();
      $(".extra", body).hidden = false;
      $("h3", body).id = "productTitle";
      $(".dialog-content").replaceChildren($(".preview", card).cloneNode(true), body);
      $(".dialog-content img").loading = "eager";
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  $(".close", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (reduceMotion.matches || paused) continue;
          if (!target.dataset.count) {
            target.classList.add("arrive");
            continue;
          }
          const start = performance.now();
          let previous = -1;
          function count(now) {
            const progress = reduceMotion.matches || paused
              ? 1 : Math.min(1, Math.max(0, (now - start) / 900));
            const value = Math.round(Number(target.dataset.count) * progress);
            if (value !== previous) target.textContent = String(value);
            previous = value;
            if (progress < 1) requestAnimationFrame(count);
          }
          requestAnimationFrame(count);
        }
      },
      { rootMargin: "0px 0px -25px" },
    );
    // Konten tetap terlihat di peramban yang tidak mendukung animasi.
    const entries = [
      ".strip", "#about > *", ".title", ".card", "#why h2", ".reasons article",
      "#process h2", ".steps li", ".projects article", ".proof > *",
      "[data-count]", "#faq .split > *", ".order > *", "#contact", "footer"
    ];
    all(entries.join(",")).forEach((el) => observer.observe(el));
  }

  // Formulir. Data tetap ada setelah pengiriman sampai pengunjung memulai pesanan baru.
  let busy = false;
  let recorded = false;
  let draft = "";
  function countText() {
    const field = $("#deskripsi");
    $("#remaining").textContent = field.value.length + " / " + field.maxLength;
  }
  function price() {
    $("#orderPrice").hidden = !select.value;
    const currentPrice = select.value ? chosenPrice() : "";
    $("#harga").value = currentPrice;
    $("#orderPrice").textContent = currentPrice;
    $("#orderPrice").classList.toggle("is-promo", catalog.has(select.value));
    chat($("#custom-order .wa-chat"), catalog.has(select.value) ? askAbout(select.value) : greeting);
    const image = cardImages.get(select.value);
    $(".selection").hidden = !image;
    if (image) {
      $(".selection img").src = image;
      $("#pickedName").textContent = select.value;
      $("#pickedPrice").textContent = currentPrice;
    }
    countText();
    requestAnimationFrame(track);
  }
  function report(message = "", type = "") {
    status.className = "form-status " + type;
    status.textContent = message;
  }
  function clearReceipt() {
    recorded = false;
    draft = "";
    next.hidden = true;
    $("fieldset", form).disabled = false;
    $("#sendWA").removeAttribute("href");
    report();
  }
  function resetOrder() {
    clearReceipt();
    form.reset();
    price();
    all("label small", form).forEach((node) => {
      node.textContent = "";
    });
    all("[aria-invalid]", form).forEach((node) => node.removeAttribute("aria-invalid"));
  }
  $("#newOrder").addEventListener("click", () => {
    resetOrder();
    $("#nama").focus();
  });
  document.addEventListener("click", (event) => {
    const order = event.target.closest(".wa-order");
    if (!order) return;
    if (dialog.open) dialog.close();
    if (busy) {
      event.preventDefault();
      notify("Tunggu hingga pengiriman selesai.");
      return;
    }
    if (recorded) resetOrder();
    else clearReceipt();
    select.value = $("h3", order.closest(".body")).textContent.trim();
    select.dispatchEvent(new Event("input", { bubbles: true }));
  });
  $(".top-cta").addEventListener("click", () => {
    if (recorded) resetOrder();
  });
  const messages = {
    nama: (value) =>
      value.length >= 2 && /\p{L}/u.test(value) ? "" : "Masukkan nama Anda, minimal 2 karakter.",
    telepon: (value) => (config.phone(value) ? "" : "Gunakan nomor Indonesia berawalan 08 atau +628."),
    layanan: (value) => (catalog.has(value) || value === "Lainnya" ? "" : "Pilih produk atau layanan."),
    deskripsi: (value) => (value.length >= 5 ? "" : "Jelaskan kebutuhan Anda, minimal 5 karakter."),
  };
  function validate(field) {
    const message = messages[field.name](field.value.trim());
    $("#" + field.id + "Err").textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !message;
  }
  form.addEventListener("input", (event) => {
    if (!next.hidden && !recorded) clearReceipt();
    if (event.target === select) price();
    if (event.target.id === "deskripsi") countText();
    if (event.target.hasAttribute("aria-invalid")) validate(event.target);
  });
  window.addEventListener("pageshow", price);
  price();

  function whatsappText(order) {
    return [
      "Halo Digital Agency!",
      "",
      "Saya ingin melakukan pemesanan.",
      "",
      "Nama: " + order.nama,
      "WhatsApp: " + order.telepon,
      "Produk/Layanan: " + order.layanan,
      "Harga: " + order.harga,
      "Detail Pesanan: " + order.deskripsi,
      "",
      "Mohon informasi selanjutnya.",
    ].join("\n");
  }

  // Satu percobaan per saluran. Respons yang hilang tidak memicu pengiriman ulang.
  async function post(url, options, email = false) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 16000);
    try {
      const response = await fetch(url, {
        ...options,
        method: "POST",
        signal: controller.signal,
        credentials: "omit",
        redirect: "error",
      });
      if (!response.ok) return response.status >= 500 ? "unknown" : "failed";
      if (email) return (await response.json()).success === true ? "ok" : "failed";
      return [201, 204].includes(response.status) ? "ok" : "unknown";
    } catch {
      return "unknown";
    } finally {
      clearTimeout(timer);
    }
  }
  function saveOrder({ nama, telepon, layanan, deskripsi }) {
    // Gunakan kolom asli dan jangan minta data pelanggan kembali pada INSERT publik.
    return post(config.supabaseUrl + "/rest/v1/orders", {
      headers: { apikey: config.supabaseKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ nama, telepon, layanan, deskripsi }),
    });
  }
  function sendEmail(order) {
    const body = new FormData();
    body.set("access_key", config.web3formsKey);
    body.set("subject", "Pesanan Digital Agency — " + order.layanan);
    body.set("from_name", "Digital Agency");
    for (const [field, value] of Object.entries(order)) body.set(field, value);
    return post("https://api.web3forms.com/submit", { body }, true);
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy || recorded || form.elements.botcheck.value) return;
    const invalid = Object.keys(messages)
      .map((name) => form.elements[name])
      .filter((field) => !validate(field));
    if (invalid.length) {
      report("Periksa kembali bagian yang ditandai.", "error");
      invalid[0].focus();
      return;
    }
    const order = Object.fromEntries(
      Object.keys(messages).map((name) => [name, form.elements[name].value.trim()]),
    );
    // Ambil kembali nominal dari katalog, terlepas dari isi input tersembunyi.
    order.harga = chosenPrice();
    draft = whatsappText(order);
    next.hidden = true;
    busy = true;
    $("fieldset", form).disabled = true;
    form.setAttribute("aria-busy", "true");
    $("span", submit).textContent = "Mengirim...";
    report("Menyimpan pesanan dan mengirim notifikasi email...");
    const [db, mail] = await Promise.all([saveOrder(order), sendEmail(order)]);
    busy = false;
    form.removeAttribute("aria-busy");
    $("span", submit).textContent = "Kirim Permintaan";
    recorded = db === "ok" || mail === "ok";
    $("fieldset", form).disabled = recorded;
    const storage = {
      ok: "Pesanan tersimpan.",
      failed: "Pesanan gagal disimpan.",
      unknown: "Penyimpanan belum terkonfirmasi.",
    };
    const email = {
      ok: "Permintaan email diterima Web3Forms.",
      failed: "Notifikasi email gagal.",
      unknown: "Pengiriman email belum terkonfirmasi.",
    };
    const action = recorded
      ? "Tidak perlu mengisi ulang. Lanjutkan ke WhatsApp dan tekan Kirim."
      : "Detail tetap di formulir. Konfirmasi lewat WhatsApp sebelum mencoba lagi agar tidak ada pesanan ganda.";
    report(
      [storage[db], email[mail], action].join(" "),
      db === "ok" && mail === "ok" ? "ok" : recorded ? "warning" : "error",
    );
    chat($("#sendWA"), draft);
    requestAnimationFrame(track);
    next.hidden = false;
    $("#newOrder").hidden = !recorded;
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: "center" });
  });
  $("#copyOrder").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draft);
      notify("Pesan disalin.");
    } catch {
      window.prompt("Salin pesan pesanan Anda", draft);
    }
  });
  window.addEventListener("beforeunload", (e) => {
    if (busy) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  submit.disabled = false;
})();
