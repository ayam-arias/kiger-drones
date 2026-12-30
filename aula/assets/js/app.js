/* Fotogrametría con drones · Kiger Drones
   Interacciones y laboratorios de cálculo */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (n, d = 1) => isFinite(n) ? n.toLocaleString("es-CL", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
  const clp = n => isFinite(n) ? "$" + Math.round(n).toLocaleString("es-CL") : "—";
  const num = el => parseFloat(String(el.value).replace(",", "."));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
  };

  /* ---------- Navegación general ---------- */
  const mb = $(".menu-btn");
  if (mb) mb.addEventListener("click", () => mb.setAttribute("aria-expanded", $(".nav").classList.toggle("open")));

  const top = document.createElement("button");
  top.className = "totop"; top.textContent = "↑"; top.title = "Volver arriba"; top.setAttribute("aria-label", top.title);
  top.onclick = () => window.scrollTo({ top: 0 });
  document.body.appendChild(top);

  const tocLinks = $$(".toc a");
  const secs = tocLinks.map(a => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  const bar = $(".progress i");
  function onScroll() {
    const y = window.scrollY;
    top.classList.toggle("on", y > 600);
    if (bar) {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = Math.min(100, (y / h) * 100) + "%";
    }
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < 140) cur = s.id; });
    tocLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + cur));
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Visor de imágenes */
  const lb = document.createElement("div");
  lb.className = "lightbox"; lb.innerHTML = "<div><img alt=''><p></p></div>";
  document.body.appendChild(lb);
  lb.onclick = () => lb.classList.remove("on");
  $$("figure img").forEach(img => img.addEventListener("click", () => {
    $("img", lb).src = img.src;
    const fc = img.closest("figure").querySelector("figcaption");
    $("p", lb).textContent = fc ? fc.textContent : "";
    lb.classList.add("on");
  }));
  addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("on"); });

  /* Pestañas */
  $$("[data-tabs]").forEach(box => {
    const btns = $$(".tabs button", box), panes = $$(".pane", box);
    btns.forEach((b, i) => b.addEventListener("click", () => {
      btns.forEach(x => x.classList.remove("on")); panes.forEach(x => x.classList.remove("on"));
      b.classList.add("on"); panes[i].classList.add("on");
    }));
  });

  /* Listas de verificación */
  $$("[data-checklist]").forEach(box => {
    const key = "ck-" + (window.Aula ? Aula.uid() + "-" : "") + box.dataset.checklist;
    const saved = store.get(key) || [];
    const ins = $$("input", box), st = $(".ck-status", box);
    ins.forEach((c, i) => { c.checked = !!saved[i]; c.addEventListener("change", upd); });
    function upd() {
      const v = ins.map(c => c.checked); store.set(key, v);
      const n = v.filter(Boolean).length;
      if (st) st.innerHTML = n === ins.length
        ? '<span class="ok">✔ Todo verificado (' + n + "/" + ins.length + ")</span>"
        : '<span class="bad">' + n + "/" + ins.length + " verificados</span> · " + (box.dataset.rule || "");
    }
    upd();
  });

  /* Cuestionarios */
  $$("[data-quiz]").forEach(q => {
    const items = $$(".qq", q); let right = 0, done = 0;
    const sc = $(".score", q);
    items.forEach(it => {
      const ans = it.dataset.a;
      $$("input", it).forEach(inp => inp.addEventListener("change", () => {
        if (it.classList.contains("done")) return;
        it.classList.add("done"); done++;
        $$("label", it).forEach(l => {
          const v = $("input", l).value;
          if (v === ans) l.classList.add("right");
          else if (v === inp.value) l.classList.add("wrong");
          $("input", l).disabled = true;
        });
        if (inp.value === ans) right++;
        if (done === items.length && window.Aula) Aula.quiz(right, items.length);
        sc.textContent = "Resultado: " + right + " de " + done + " correctas" + (done === items.length ? (right === items.length ? " · ¡Excelente!" : " · Repasa los temas marcados") : "");
      }));
    });
  });

  /* ---------- Laboratorios ---------- */
  const labs = {
    /* GSD = H·p/f */
    gsd(b) {
      const p = $("[name=p]", b), f = $("[name=f]", b), h = $("[name=h]", b), t = $("[name=gt]", b);
      function run() {
        const g = num(h) * (num(p) / 1000) / num(f) * 100; // cm
        $("[data-o=gsd]", b).textContent = fmt(g, 2) + " cm/px";
        const H2 = (num(t) / 100) * num(f) / (num(p) / 1000);
        $("[data-o=h2]", b).textContent = fmt(H2, 0) + " m";
        $("[data-o=ver]", b).textContent = fmt(g * 5, 0) + "–" + fmt(g * 10, 0) + " cm";
      }
      $$("input", b).forEach(i => i.addEventListener("input", run)); run();
    },
    /* Precisión esperada */
    precision(b) {
      const g = $("[name=g]", b), gcp = $("[name=gcp]", b), req = $("[name=req]", b);
      function run() {
        const G = num(g), P = num(gcp), R = num(req);
        const x1 = Math.max(G, P), x2 = Math.max(2 * G, P), z1 = Math.max(G, P), z2 = Math.max(3 * G, P);
        $("[data-o=xy]", b).textContent = fmt(x1, 1) + " – " + fmt(x2, 1) + " cm";
        $("[data-o=z]", b).textContent = fmt(z1, 1) + " – " + fmt(z2, 1) + " cm";
        const okc = x2 <= R;
        $("[data-o=v]", b).innerHTML = okc ? '<span class="ok">Cumple</span>' : '<span class="bad">Revisar: baja la altura o mejora el control</span>';
      }
      $$("input", b).forEach(i => i.addEventListener("input", run)); run();
    },
    /* Árbol de decisión del dron */
    arbol(b) {
      const st = {};
      $$("[data-k]", b).forEach(btn => btn.addEventListener("click", () => {
        const k = btn.dataset.k; st[k] = btn.dataset.v;
        $$(`[data-k=${k}]`, b).forEach(x => x.classList.toggle("sel", x === btn));
        draw();
      }));
      function draw() {
        const q2 = $("[data-q=terreno]", b), q3 = $("[data-q=espacio]", b), r = $(".res", b);
        q2.style.display = st.area === "chica" ? "" : "none";
        q3.style.display = st.area === "grande" ? "" : "none";
        let t = "";
        if (st.area === "chica" && st.terreno) t = "Multirrotor · ≈ 30 min de vuelo · 20–40 ha por vuelo. Sirve en cualquier terreno y en áreas pequeñas es la opción más práctica.";
        if (st.area === "grande" && st.espacio === "si") t = "Ala fija · ≈ 60 min de vuelo · 150–250 ha por vuelo. Requiere pista o lanzador.";
        if (st.area === "grande" && st.espacio === "no") t = "VTOL · más de 1.000 ha por jornada. Despega en espacios reducidos y vuela como ala fija.";
        r.style.display = t ? "" : "none"; r.textContent = t;
      }
      draw();
    },
    /* Planificador de misión */
    mision(b) {
      const v = n => num($(`[name=${n}]`, b));
      const cv = $("canvas", b), ctx = cv.getContext("2d");
      function run() {
        const W = v("w"), Hh = v("hpx"), p = v("p") / 1000, f = v("f"), G = v("g") / 100,
          fo = v("fo") / 100, la = v("la") / 100, L = v("L"), A = v("A"), sp = v("v"), bat = v("bat");
        const H = G * f / p;
        const fw = W * G, fl = Hh * G;                 // lado largo perpendicular al vuelo
        const dF = fl * (1 - fo), dL = fw * (1 - la);
        const lines = Math.ceil(A / dL) + 1;
        const ppl = Math.ceil(L / dF) + 2;
        const tot = lines * ppl;
        const dist = lines * L + (lines - 1) * dL;
        const tmin = dist / sp / 60, tt = tmin + 3;
        const set = (k, t) => $(`[data-o=${k}]`, b).textContent = t;
        set("H", fmt(H, 0) + " m");
        set("fp", fmt(fw, 0) + " × " + fmt(fl, 0) + " m");
        set("dF", fmt(dF, 1) + " m");
        set("dL", fmt(dL, 1) + " m");
        set("lines", lines);
        set("ppl", ppl);
        set("tot", "≈ " + tot);
        set("dist", fmt(dist / 1000, 2) + " km");
        set("t", fmt(tmin, 1) + " + 3 min");
        set("int", fmt(dF / sp, 1) + " s");
        set("ha", fmt(L * A / 10000, 1) + " ha");
        const nb = Math.ceil(tt / (bat * 0.75));
        $("[data-o=bat]", b).innerHTML = nb <= 1
          ? '<span class="ok">Cabe en una batería con margen (≈ ' + fmt(tt, 0) + " min de " + bat + ")</span>"
          : '<span class="bad">Requiere ≈ ' + nb + " vuelos (usando 75 % de cada batería)</span>";
        const leg = $("[data-o=leg]", b);
        if (leg) leg.innerHTML = H > 120 ? '<span class="bad">Altura sobre 120 m: revisa la normativa DGAC vigente y la autorización de la operación.</span>' : '<span class="ok">Altura dentro de los 120 m de referencia.</span>';
        // dibujo
        const cw = cv.width = cv.clientWidth * 2, ch = cv.height = cw * 0.55;
        ctx.clearRect(0, 0, cw, ch);
        const pad = 40, sc = Math.min((cw - 2 * pad) / L, (ch - 2 * pad) / A);
        const ox = (cw - L * sc) / 2, oy = (ch - A * sc) / 2;
        ctx.fillStyle = "#cfe0bf"; ctx.fillRect(ox, oy, L * sc, A * sc);
        ctx.strokeStyle = "#084D6E"; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.strokeRect(ox, oy, L * sc, A * sc); ctx.setLineDash([]);
        const y0 = oy + A * sc / 2 - (lines - 1) * dL * sc / 2;
        ctx.strokeStyle = "#577114"; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i < lines; i++) {
          const y = y0 + i * dL * sc, xa = ox - dF * sc, xb = ox + L * sc + dF * sc;
          if (i === 0) ctx.moveTo(i % 2 ? xb : xa, y);
          ctx.lineTo(i % 2 ? xa : xb, y);
          if (i < lines - 1) ctx.lineTo(i % 2 ? xa : xb, y + dL * sc);
        }
        ctx.stroke();
        ctx.fillStyle = "#084D6E";
        const x0 = ox + L * sc / 2 - (ppl - 1) * dF * sc / 2;
        for (let i = 0; i < lines; i++) for (let j = 0; j < ppl; j++) {
          ctx.beginPath(); ctx.arc(x0 + j * dF * sc, y0 + i * dL * sc, 3.2, 0, 7); ctx.fill();
        }
        ctx.font = "bold 22px Archivo Narrow, sans-serif"; ctx.fillStyle = "#062F44";
        ctx.fillText(L + " m", ox + L * sc / 2 - 30, oy - 12);
        ctx.save(); ctx.translate(ox - 14, oy + A * sc / 2 + 30); ctx.rotate(-Math.PI / 2); ctx.fillText(A + " m", 0, 0); ctx.restore();
      }
      $$("input", b).forEach(i => i.addEventListener("input", run));
      addEventListener("resize", run); run();
    },
    /* Diana */
    diana(b) {
      const g = $("[name=g]", b);
      function run() {
        const G = num(g);
        $("[data-o=min]", b).textContent = fmt(G * 5, 0) + "–" + fmt(G * 10, 0) + " cm";
        $("[data-o=auto]", b).textContent = "≥ " + fmt(G * 20, 0) + " cm";
      }
      g.addEventListener("input", run); run();
    },
    /* RMSE */
    rmse(b) {
      const g = $("[name=g]", b);
      function run() {
        const rows = $$("tbody tr", b);
        let sx = 0, sy = 0, sz = 0, n = 0;
        rows.forEach(r => {
          const [x, y, z] = $$("input", r).map(num);
          if ([x, y, z].every(isFinite)) { sx += x * x; sy += y * y; sz += z * z; n++; }
        });
        const rx = Math.sqrt(sx / n), ry = Math.sqrt(sy / n), rz = Math.sqrt(sz / n), rxy = Math.sqrt(rx * rx + ry * ry);
        const G = num(g), set = (k, t) => $(`[data-o=${k}]`, b).innerHTML = t;
        set("rx", fmt(rx, 1) + " cm"); set("ry", fmt(ry, 1) + " cm"); set("rz", fmt(rz, 1) + " cm"); set("rxy", fmt(rxy, 1) + " cm");
        const kxy = rxy / G, kz = rz / G;
        set("vxy", "XY: " + fmt(kxy, 1) + " × GSD → " + (kxy <= 2 ? '<span class="ok">cumple (1–2 ×)</span>' : '<span class="bad">no cumple (1–2 ×)</span>'));
        set("vz", "Z: " + fmt(kz, 1) + " × GSD → " + (kz <= 3 ? '<span class="ok">cumple (1–3 ×)</span>' : '<span class="bad">no cumple (1–3 ×)</span>'));
      }
      b.addEventListener("input", run);
      const add = $("[data-add]", b);
      if (add) add.addEventListener("click", () => {
        const tb = $("tbody", b), tr = document.createElement("tr"), n = tb.children.length + 1;
        tr.innerHTML = `<td>CH${n}</td><td><input value="0"></td><td><input value="0"></td><td><input value="0"></td>`;
        tb.appendChild(tr); run();
      });
      run();
    }
  };
  $$("[data-lab]").forEach(b => { const f = labs[b.dataset.lab]; if (f) f(b); });
})();
