/* Aula virtual, versión de demostración.
   shortcut: perfiles y avance viven en este navegador, sin contraseña ni servidor;
   pasar a un servicio con autenticación real antes de abrirla a alumnos. */
(function () {
  "use strict";
  const KEY = "kiger-aula";
  const MODS = [
    ["preparacion.html", "0", "Prepara tu computador", "Requisitos e instalación"],
    ["modulo-1.html", "I", "Fundamentos", "GSD, huella, traslapes y SfM"],
    ["modulo-2.html", "II", "Drones, sensores y norma", "Plataformas, RTK y DAN 151"],
    ["modulo-3.html", "III", "Planificación del vuelo", "Misión, dianas y lista prevuelo"],
    ["modulo-4.html", "IV", "Procesamiento en WebODM", "Etapas, opciones y productos"],
    ["modulo-5.html", "V", "Calidad y entrega", "RMSE, informe y propuesta"],
    ["practica.html", "VI", "Práctica y QGIS", "Vuelo, proceso y evaluación"]
  ];
  const QUIZ = MODS.slice(1, 6).map(m => m[0]);
  const PASS = 0.6;
  const EJEMPLO = [
    { id: "ej1", name: "Alumno de ejemplo A", role: "alumno", seen: MODS.map(m => m[0]), quiz: { "modulo-1.html": 1, "modulo-2.html": 1, "modulo-3.html": 0.67, "modulo-4.html": 1, "modulo-5.html": 1 } },
    { id: "ej2", name: "Alumno de ejemplo B", role: "alumno", seen: ["preparacion.html", "modulo-1.html", "modulo-2.html", "modulo-3.html"], quiz: { "modulo-1.html": 0.67, "modulo-2.html": 0.33 } },
    { id: "ej3", name: "Alumno de ejemplo C", role: "alumno", seen: ["preparacion.html"], quiz: {} }
  ];
  function read() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.users) && Array.isArray(d.avisos)) return d; } catch (e) { /* datos ilegibles: se parte de cero */ }
    return { users: [], session: null, avisos: [{ t: "Instala WebODM y QGIS antes del 15 de enero y avisa si algo falla.", d: "2027-01-12" }] };
  }
  let db = read();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* sin almacenamiento */ } };
  const me = () => db.users.find(u => u.id === db.session) || null;
  const file = location.pathname.split("/").pop() || "index.html";
  const isMod = f => MODS.some(m => m[0] === f);
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props || {}); n.append(...kids); return n; };
  const done = (u, f) => QUIZ.includes(f) ? (u.quiz[f] || 0) >= PASS : u.seen.includes(f);
  const pct = u => Math.round(MODS.filter(m => done(u, m[0])).length / MODS.length * 100);
  const avg = u => { const v = Object.values(u.quiz); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) + " %" : "—"; };

  function enter(name, role, id) {
    let u = db.users.find(x => id ? x.id === id : x.name.toLowerCase() === name.toLowerCase() && x.role === role);
    if (!u) { u = { id: id || "u" + Date.now(), name, role, seen: [], quiz: {} }; db.users.push(u); }
    db.session = u.id; save();
    const next = new URLSearchParams(location.search).get("ir");
    location.href = isMod(next) ? next : "index.html";
  }
  function leave() { db.session = null; save(); location.href = "index.html"; }

  window.Aula = {
    uid: () => (me() || { id: "x" }).id,
    quiz(right, total) {
      const u = me(); if (!u || !QUIZ.includes(file)) return;
      u.quiz[file] = Math.max(u.quiz[file] || 0, right / total); save();
    }
  };

  const u = me();
  if (isMod(file)) {
    if (!u) { location.replace("index.html?ir=" + encodeURIComponent(file)); return; }
    if (!u.seen.includes(file)) { u.seen.push(file); save(); }
  }
  const box = document.querySelector("[data-user]");
  if (box) {
    if (u) box.append(el("span", { textContent: u.name, title: u.name }), el("button", { type: "button", textContent: "Salir", onclick: leave }));
    else if (file !== "index.html") box.append(el("button", { type: "button", textContent: "Entrar", onclick: () => { location.href = "index.html"; } }));
  }

  const root = document.getElementById("aula");
  if (!root) return;
  const demo = () => el("p", { className: "demo" }, el("b", { textContent: "Versión de demostración. " }), "Los perfiles y el avance se guardan solo en este navegador. No escribas contraseñas ni datos sensibles.");
  const panel = (title, ...kids) => el("section", { className: "panel" }, el("h2", { textContent: title }), ...kids);
  const fecha = d => new Date(d + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "long" });
  const avisos = () => db.avisos.length
    ? db.avisos.map(a => el("div", { className: "av-item" }, el("div", { textContent: a.t }), el("small", { textContent: fecha(a.d) })))
    : [el("p", { textContent: "No hay avisos." })];

  function login() {
    const name = el("input", { id: "nombre", required: true, maxLength: 60, autocomplete: "name" });
    const form = el("form", {}, el("div", { className: "fld" }, el("label", { htmlFor: "nombre", textContent: "Tu nombre" }), name), el("button", { className: "btn n", type: "submit", textContent: "Entrar como alumno" }));
    form.onsubmit = e => { e.preventDefault(); const v = name.value.trim(); if (v) enter(v, "alumno"); else name.focus(); };
    root.replaceChildren(demo(), el("div", { className: "login" },
      el("div", { className: "pic" }, el("h1", { textContent: "Aula virtual" }), el("p", { textContent: "Material, laboratorios y autoevaluaciones del curso de fotogrametría con drones." })),
      el("div", { className: "f" }, el("h2", { textContent: "Entra a tu curso" }), form,
        el("p", { className: "note", textContent: "¿Quieres ver cómo la usa el relator?" }),
        el("button", { className: "btn o", type: "button", textContent: "Entrar como relator de ejemplo", onclick: () => enter("Relator de ejemplo", "relator", "relator") }),
        el("p", { className: "note" }, "¿Aún no te inscribes? ", el("a", { href: "curso.html", textContent: "Conoce el curso" })))));
  }

  function alumno(u) {
    const p = pct(u), next = MODS.find(m => !done(u, m[0]));
    const dias = Math.ceil((new Date("2027-01-19T09:00:00-03:00") - Date.now()) / 864e5);
    root.replaceChildren(demo(),
      el("div", { className: "ahead" }, el("div", {}, el("h1", { textContent: "Hola, " + u.name.split(" ")[0] }), el("p", { textContent: next ? "Tu siguiente paso: " + next[2] : "Completaste todos los módulos." })),
        next ? el("a", { className: "btn n", href: next[0], textContent: "Continuar" }) : ""),
      el("div", { className: "dash" },
        panel("Mis módulos", ...MODS.map(m => {
          const ok = done(u, m[0]), q = u.quiz[m[0]];
          const st = ok ? (q != null ? Math.round(q * 100) + " %" : "Visto") : q != null ? "Repasar · " + Math.round(q * 100) + " %" : u.seen.includes(m[0]) ? "En curso" : "Pendiente";
          return el("a", { className: "mrow" + (ok ? " done" : ""), href: m[0] }, el("span", { className: "n", textContent: ok ? "✓" : m[1] }), el("div", {}, el("h3", { textContent: m[2] }), el("p", { textContent: m[3] })), el("span", { className: "st", textContent: st }));
        }), el("p", { className: "note", textContent: "Los módulos I a V se completan con 60 % o más en la autoevaluación." })),
        el("div", {},
          panel("Mi avance", (() => { const i = el("i"); i.style.width = p + "%"; const b = el("div", { className: "pbar" }, i); b.setAttribute("role", "progressbar"); b.setAttribute("aria-valuenow", p); b.setAttribute("aria-valuemin", 0); b.setAttribute("aria-valuemax", 100); b.setAttribute("aria-label", "Avance del curso"); return b; })(), el("p", { style: "margin:10px 0 0", textContent: p + " % completado · promedio " + avg(u) })),
          panel("Próxima clase", el("p", { textContent: dias > 0 ? "Martes 19 de enero, 09:00, Chillán. Faltan " + dias + (dias === 1 ? " día." : " días.") : "Las clases presenciales fueron el 19 y 20 de enero de 2027." })),
          panel("Avisos del relator", ...avisos()))));
  }

  function relator() {
    const al = EJEMPLO.concat(db.users.filter(x => x.role === "alumno"));
    const prom = Math.round(al.reduce((a, x) => a + pct(x), 0) / al.length);
    const t = el("textarea", { rows: 3, maxLength: 300, id: "aviso", required: true });
    const f = el("form", {}, el("label", { htmlFor: "aviso", textContent: "Nuevo aviso para los alumnos" }), t, el("button", { className: "btn n", type: "submit", textContent: "Publicar aviso", style: "margin-top:8px" }));
    f.onsubmit = e => { e.preventDefault(); const v = t.value.trim(); if (!v) return; const h = new Date(); db.avisos.unshift({ t: v, d: h.getFullYear() + "-" + String(h.getMonth() + 1).padStart(2, "0") + "-" + String(h.getDate()).padStart(2, "0") }); save(); relator(); };
    const body = el("tbody"); al.forEach(x => body.append(el("tr", {}, el("td", { textContent: x.name }), el("td", { textContent: pct(x) + " %" }), el("td", { textContent: avg(x) }), el("td", { textContent: (MODS.find(m => !done(x, m[0])) || [, , "Curso completo"])[2] }))));
    const head = el("tr"); ["Alumno", "Avance", "Promedio", "Siguiente módulo"].forEach(h => head.append(el("th", { textContent: h })));
    root.replaceChildren(demo(),
      el("div", { className: "ahead" }, el("div", {}, el("h1", { textContent: "Panel del relator" }), el("p", { textContent: al.length + " alumnos · avance promedio " + prom + " %" }))),
      el("div", { className: "dash" },
        panel("Alumnos", el("div", { className: "tscroll" }, el("table", { className: "t" }, el("thead", {}, head), body)), el("p", { className: "note", textContent: "Los alumnos de ejemplo son ficticios. También aparecen los perfiles creados en este navegador." })),
        el("div", {}, panel("Avisos", f, ...avisos()), panel("Material", ...MODS.map(m => el("div", { className: "av-item" }, el("a", { href: m[0], textContent: m[2] })))))));
  }
  if (!u) login(); else if (u.role === "relator") relator(); else alumno(u);
})();
