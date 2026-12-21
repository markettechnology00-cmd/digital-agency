// Konfigurasi publik. Hak baca dan ubah pesanan harus dibatasi di Supabase.
window.Agency = Object.freeze({
  whatsappNumber: "6285788847367",
  supabaseUrl: "https://gesuufdoldlezdgythwr.supabase.co",
  supabaseKey: "sb_publishable_w-KBjGnv2ZB9fiamUFMQyA_3g2Qj1rk",
  web3formsKey: "74437d36-2bfc-4ef7-b4c6-770d262407c4",
  // Sesuaikan nilai di sebelah kanan bila basis data memakai kode status berbeda.
  statusValues: Object.freeze({
    Baru: "Baru",
    Diproses: "Diproses",
    Selesai: "Selesai",
    Dibatalkan: "Dibatalkan",
  }),
  whatsapp(message, number = this.whatsappNumber) {
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
  },
  phone(raw) {
    const value = raw.trim().replace(/[\s().-]/g, "");
    if (!/^(?:0|\+?62)8[1-9]\d{7,10}$/.test(value)) return "";
    return value.replace(/^(?:0|\+?62)/, "62");
  },
});
