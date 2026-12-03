// Classic script (not a module). Static mock content, written in the app's default
// language (Hungarian). Illustrative only — read it through window.storage, never
// directly. This is mock content, not UI chrome, so it is intentionally not routed
// through t(). A new string here needs an entry in seed-en.js (English mode).
//
// Replace these placeholders with the project's real mock data; add more tables as
// the product needs them, with a getter in storage.js.

window.SEED_CONTENT = {
  // Home carousel. gradient: navy-gold | blue-teal | gold-navy | teal-navy
  carousel: [
    { id: "c1", title: "Üdv az appban: ismerd meg az újdonságokat", category: "Újdonság", gradient: "navy-gold", link: "#" },
    { id: "c2", title: "Három tipp a gyors induláshoz", category: "Tippek", gradient: "blue-teal", link: "#" },
    { id: "c3", title: "Mi változott a legutóbbi frissítésben?", category: "Hírek", gradient: "gold-navy", link: "#" },
  ],

  // Demo feed on the home page.
  feed: [
    { id: "f1", icon: "star", title: "Első elem", description: "Rövid leírás az első elemről." },
    { id: "f2", icon: "calendar", title: "Második elem", description: "Rövid leírás a második elemről." },
    { id: "f3", icon: "chat", title: "Harmadik elem", description: "Rövid leírás a harmadik elemről." },
  ],

  // Notification inbox seed (per user, read state lives in the db).
  notifications: [
    { id: "n1", title: "Üdvözlünk!", text: "A fiókod elkészült, jó böngészést.", at: "2026-10-15T09:42:00" },
    { id: "n2", title: "Új funkció érhető el", text: "Nézd meg a beállításokat.", at: "2026-10-13T16:05:00" },
  ],
};
