/* Digital Agency — data hanya diambil setelah verifikasi Supabase Auth.
   Otorisasi SELECT dan UPDATE tetap menjadi tanggung jawab kebijakan database. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const config = window.Agency;
  const form = $("loginForm");
  const loginButton = form.querySelector('button[type="submit"]');
  function revealPassword(show) {
    $("password").type = show ? "text" : "password";
    $("showPassword").setAttribute("aria-pressed", String(show));
    $("showPassword").querySelector("span").textContent = show ? "Sembunyikan" : "Tampilkan";
  }
  $("showPassword").addEventListener("click", () => revealPassword($("password").type === "password"));
  const dialog = $("orderDialog");
  const saveButton = $("manage").querySelector("button");
  const logout = $("logoutButton");
  const statuses = Object.keys(config.statusValues);
  const columns = "id,nama,telepon,layanan,deskripsi,status,created_at";
  function timeout(ms) {
    if (AbortSignal.timeout) return AbortSignal.timeout(ms);
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  }
  const chunk = 200;
  const pageSize = 10;
  let client,
    orders = [],
    current,
    page = 1,
    version = 0,
    saving = false;
  const tell = (id, text, error = false) => {
    $(id).textContent = text;
    $(id).classList.toggle("error", error);
  };
  function clearData() {
    orders = [];
    current = null;
    dialog.close();
    document.querySelector(".list-head").hidden = true;
    $("ordersList").replaceChildren();
    $("customerChat").removeAttribute("href");
    for (const id of ["dialogTitle", "time", "phone", "type", "description", "feedback", "updateMessage"])
      $(id).textContent = "";
    $("newStatus").replaceChildren();
    document.querySelector(".pagination").hidden = true;
    document.querySelectorAll(".summary strong").forEach((node) => {
      node.textContent = "—";
    });
  }
  function showLogin(message = "") {
    version++;
    clearData();
    $("dashboardSection").hidden = logout.hidden = true;
    $("loginSection").hidden = $("goHome").hidden = false;
    $("search").value = $("filter").value = $("password").value = "";
    revealPassword(false);
    page = 1;
    form.removeAttribute("aria-busy");
    loginButton.disabled = false;
    tell("loginMessage", message, !!message);
  }
  function normalize(value) {
    const status = String(value || "")
      .trim()
      .toLowerCase();
    const key = statuses.find((key) => config.statusValues[key].toLowerCase() === status);
    if (key) return key;
    if (["", "baru", "pending", "menunggu", "new"].includes(status)) return "Baru";
    if (["diproses", "proses", "processing", "in progress"].includes(status)) return "Diproses";
    if (["selesai", "done", "completed"].includes(status)) return "Selesai";
    if (["dibatalkan", "cancelled", "canceled", "batal"].includes(status)) return "Dibatalkan";
    return "Lainnya";
  }
  function timestamp(value) {
    const date = new Date(value);
    return value && !isNaN(date.getTime())
      ? date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }) +
          " WIB"
      : "—";
  }
  function element(tag, value, className = "") {
    const node = document.createElement(tag);
    node.textContent = value || "—";
    node.className = className;
    return node;
  }
  function render() {
    $("totalOrders").textContent = orders.length;
    ["numNew", "numActive", "numDone"].forEach((id, i) => {
      $(id).textContent = orders.filter((o) => normalize(o.status) === statuses[i]).length;
    });
    const term = $("search").value.toLowerCase().trim();
    const filter = $("filter").value;
    const normalizedPhone = config.phone(term);
    const list = orders.filter(
      (o) =>
        (!filter || normalize(o.status) === filter) &&
        ((normalizedPhone && config.phone(String(o.telepon || "")) === normalizedPhone) ||
         [o.nama, o.layanan, o.telepon].some((v) =>
          String(v || "")
            .toLowerCase()
            .includes(term),
        )),
    );
    document.querySelector(".list-head").hidden = !list.length;
    const pages = Math.max(1, Math.ceil(list.length / pageSize));
    page = Math.min(pages, Math.max(1, page));
    const start = (page - 1) * pageSize;
    $("ordersList").replaceChildren();
    for (const item of list.slice(start, start + pageSize)) {
      const row = document.createElement("button");
      row.className = "row";
      row.type = "button";
      const name = element("span", item.nama);
      name.append(element("small", item.telepon));
      const status = normalize(item.status);
      const style = ["new", "active", "done", "cancel"][statuses.indexOf(status)] || "";
      const badge = element("span", status === "Lainnya" ? item.status : status, "pill " + style);
      const detailMark = element("span", "•••", "icon");
      detailMark.setAttribute("aria-hidden", "true");
      row.append(
        name,
        element("span", item.layanan),
        element("span", timestamp(item.created_at)),
        badge,
        detailMark,
      );
      row.addEventListener("click", () => detail(item));
      $("ordersList").append(row);
    }
    document.querySelector(".pagination").hidden = pages <= 1;
    $("page").textContent = page + " / " + pages;
    $("prev").disabled = page === 1;
    $("next").disabled = page === pages;
    tell(
      "feedback",
      list.length
        ? list.length + " pesanan · Pilih untuk melihat detail"
        : orders.length
          ? "Pesanan tidak ditemukan."
          : "Belum ada pesanan yang dapat ditampilkan.",
    );
  }

  async function loadOrders() {
    const token = ++version;
    clearData();
    $("reload").disabled = $("filter").disabled = $("search").disabled = true;
    $("ordersList").setAttribute("aria-busy", "true");
    tell("feedback", "Memuat pesanan...");
    try {
      const buffer = [];
      let count;
      do {
        const result = await client
          .from("orders")
          .select(columns, { count: "exact" })
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(buffer.length, buffer.length + chunk - 1)
          .abortSignal(timeout(18000));
        if (token !== version) return;
        if (result.error || !Array.isArray(result.data)) throw new Error("read");
        count = result.count;
        if (!result.data.length && buffer.length < count) throw new Error("incomplete");
        buffer.push(...result.data);
      } while (count !== null && buffer.length < count);
      if (new Set(buffer.map((o) => String(o.id))).size !== buffer.length) throw new Error("changed");
      orders = buffer;
      render();
      $("filter").disabled = $("search").disabled = false;
    } catch {
      if (token === version)
        tell(
          "feedback",
          "Data belum dapat dimuat. Periksa koneksi, izin admin, serta kolom tabel orders, lalu muat ulang.",
          true,
        );
    } finally {
      if (token === version) {
        $("reload").disabled = false;
        $("ordersList").removeAttribute("aria-busy");
      }
    }
  }
  function detail(item) {
    current = item;
    $("dialogTitle").textContent = item.nama || "Detail pelanggan";
    $("time").textContent = timestamp(item.created_at);
    $("type").textContent = item.layanan || "—";
    $("phone").textContent = item.telepon || "—";
    $("description").textContent = item.deskripsi || "—";
    const phone = config.phone(String(item.telepon || ""));
    $("customerChat").hidden = !phone;
    if (phone)
      $("customerChat").href = config.whatsapp(
        "Halo " + item.nama + ", kami dari Digital Agency ingin membahas pesanan " + item.layanan + ".",
        phone,
      );
    else $("customerChat").removeAttribute("href");
    const label = normalize(item.status);
    const values = label === "Lainnya" ? [item.status, ...statuses] : statuses;
    $("newStatus").replaceChildren(...values.map((value) => new Option(value, value)));
    $("newStatus").value = label === "Lainnya" ? item.status : label;
    tell("updateMessage", "");
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $("manage").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (saving || !current) return;
    const token = version;
    const item = current;
    const value = $("newStatus").value;
    if (!statuses.includes(value) || value === normalize(item.status)) {
      tell("updateMessage", "Pilih status yang berbeda untuk menyimpan.");
      return;
    }
    saving = true;
    saveButton.disabled = $("newStatus").disabled = true;
    $("manage").setAttribute("aria-busy", "true");
    tell("updateMessage", "Menyimpan perubahan...");
    try {
      // Cegah perubahan terbaru admin lain tertimpa oleh data dari sesi lama.
      const storedValue = config.statusValues[value];
      let query = client.from("orders").update({ status: storedValue }).eq("id", item.id);
      query = item.status == null ? query.is("status", null) : query.eq("status", item.status);
      const result = await query.select("id,status").abortSignal(timeout(16000));
      if (token !== version) return;
      if (
        result.error ||
        result.data?.length !== 1 ||
        String(result.data[0].id) !== String(item.id) ||
        result.data[0].status !== storedValue
      )
        throw new Error("update");
      item.status = result.data[0].status;
      dialog.close();
      render();
      document.querySelector(".toast").textContent = "Status pesanan diperbarui.";
      setTimeout(() => {
        document.querySelector(".toast").textContent = "";
      }, 3500);
    } catch {
      if (token === version)
        tell(
          "updateMessage",
          "Perubahan belum terkonfirmasi. Muat ulang untuk memeriksa status terbaru, izin admin, dan pilihan status database.",
          true,
        );
    } finally {
      saving = false;
      saveButton.disabled = $("newStatus").disabled = false;
      $("manage").removeAttribute("aria-busy");
    }
  });
  dialog.addEventListener("cancel", (e) => {
    if (saving) e.preventDefault();
  });
  dialog.querySelector(".close").addEventListener("click", () => {
    if (!saving) dialog.close();
  });
  $("reload").addEventListener("click", loadOrders);
  $("prev").addEventListener("click", () => {
    page--;
    render();
  });
  $("next").addEventListener("click", () => {
    page++;
    render();
  });
  for (const id of ["filter", "search"])
    $(id).addEventListener("input", () => {
      page = 1;
      render();
    });

  async function openDashboard() {
    const token = version;
    const { data, error } = await client.auth.getUser();
    if (token !== version) return;
    if (error || !data.user || data.user.is_anonymous) throw new Error("session");
    form.removeAttribute("aria-busy");
    $("loginSection").hidden = $("goHome").hidden = true;
    $("dashboardSection").hidden = logout.hidden = false;
    await loadOrders();
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!client || loginButton.disabled) return;
    loginButton.disabled = true;
    revealPassword(false);
    form.setAttribute("aria-busy", "true");
    tell("loginMessage", "Memverifikasi akun...");
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: $("email").value.trim(),
        password: $("password").value,
      });
      $("password").value = "";
      if (error || !data.session) throw new Error("login");
      await openDashboard();
    } catch {
      showLogin("Tidak dapat masuk. Periksa akun dan koneksi Anda.");
    }
  });
  logout.addEventListener("click", async () => {
    showLogin();
    loginButton.disabled = true;
    $("email").value = "";
    let message = "";
    try {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      message = "Data sesi di tab ini dihapus. Pengakhiran sesi di server belum terkonfirmasi.";
    } finally {
      sessionStorage.removeItem("da-admin");
      showLogin(message);
    }
  });
  async function init() {
    try {
      client = window.supabase.createClient(config.supabaseUrl, config.supabaseKey, {
        auth: { storage: sessionStorage, storageKey: "da-admin", detectSessionInUrl: false },
        global: {
          fetch: (url, options) => fetch(url, { ...options, signal: options?.signal || timeout(18000) }),
        },
      });
      client.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") showLogin();
      });
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (data.session) await openDashboard();
      else showLogin();
    } catch {
      showLogin("Sesi tidak dapat dipulihkan. Periksa koneksi dan penyimpanan browser.");
      loginButton.disabled = !client;
    }
  }
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  window.addEventListener("pagehide", clearData);
  init();
})();
