const SUPABASE_URL = "https://gesuufdoldlezdgythwr.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_w-KBjGnv2ZB9fiamUFMQyA_3g2Qj1rk";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginMessage = document.getElementById("loginMessage");
const ordersList = document.getElementById("ordersList");
const totalOrders = document.getElementById("totalOrders");

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  loginMessage.textContent = "Memproses login...";

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginMessage.textContent = "Login gagal. Periksa email dan password.";
    return;
  }

  showDashboard();
});

async function showDashboard() {
  loginSection.hidden = true;
  dashboardSection.hidden = false;
  await loadOrders();
}

async function loadOrders() {
  ordersList.textContent = "Memuat pesanan...";

  const { data, error } = await supabaseClient
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    ordersList.textContent = "Gagal memuat pesanan.";
    return;
  }

  totalOrders.textContent = data.length;

  if (data.length === 0) {
    ordersList.textContent = "Belum ada pesanan.";
    return;
  }

  ordersList.innerHTML = "";

  data.forEach(order => {
    const item = document.createElement("div");
    item.style.padding = "15px";
    item.style.marginBottom = "12px";
    item.style.border = "1px solid #344765";
    item.style.borderRadius = "10px";

    item.textContent =
      `Nama: ${order.nama} | Telepon: ${order.telepon} | Layanan: ${order.layanan} | Status: ${order.status}`;

    ordersList.appendChild(item);
  });
}

document.getElementById("logoutButton").addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  dashboardSection.hidden = true;
  loginSection.hidden = false;
});

async function checkSession() {
  const { data } = await supabaseClient.auth.getSession();

  if (data.session) {
    showDashboard();
  }
}

checkSession();