(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mb = $(".mb"), menu = $("#menu");
  const toggle = v => { menu.classList.toggle("on", v); mb.setAttribute("aria-expanded", v); };
  mb.addEventListener("click", () => toggle(!menu.classList.contains("on")));
  menu.addEventListener("click", e => { if (e.target.closest("a")) toggle(false); });

  $$(".flt button").forEach(b => b.addEventListener("click", () => {
    $$(".flt button").forEach(x => x.setAttribute("aria-pressed", x === b));
    $$(".prod").forEach(p => { p.hidden = !!b.dataset.f && p.dataset.cat !== b.dataset.f; });
  }));

  const R = {
    medir: ["Levantamiento fotogramétrico", "Partimos por el uso del mapa, la superficie y la precisión que necesitas. Si quieres hacerlo tú, el curso de fotogrametría es el camino."],
    inspeccionar: ["Inspección o vigilancia aérea", "Un equipo con zoom y cámara térmica permite revisar sin exponer personas. Cuéntanos qué hay que observar y con qué frecuencia."],
    aprender: ["Capacitación RPAS", "Si partes de cero, comienza con el curso para la credencial. Si ya la tienes, puedes actualizarla o avanzar a fotogrametría."],
    comprar: ["Asesoría de compra", "Para aprender conviene un equipo compacto. Para trabajo técnico, revisa la línea Matrice 4 o el Mavic 3 Enterprise."]
  };
  const f = $("#fasesor");
  function run() {
    const o = f.elements.obj.value, r = $("#rubro").value, [t, p] = R[o];
    $("[data-r=t]", f).textContent = t; $("[data-r=p]", f).textContent = p;
    $("[data-r=a]", f).href = "https://wa.me/56975773502?text=" + encodeURIComponent("Hola. Rubro: " + r + ". Me interesa: " + t + ".");
  }
  f.addEventListener("input", run); f.addEventListener("submit", e => e.preventDefault()); run();
})();
