window.addEventListener("error", function () {
  ["stage", "loader"].forEach(function (id) { var n = document.getElementById(id); if (n && n.parentNode) n.parentNode.removeChild(n); });
  document.body.className = "go";
});
(() => {
  const C = CONFIG;
  const $ = (id) => document.getElementById(id);
  const text = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const digits = (s) => String(s).replace(/\D/g, "");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rm = (n) => { if (n && n.parentNode) n.parentNode.removeChild(n); };
  const on = (k) => !C.features || C.features[k] !== false;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = reduce || (navigator.hardwareConcurrency || 4) <= 3 || (navigator.deviceMemory || 4) <= 2 || !!(navigator.connection && navigator.connection.saveData);
  if (lite) document.documentElement.classList.add("lite");
  const body = document.body;
  const ev = C.events;
  const main = ev.find((e) => e.id === C.countdownTo) || ev[0];
  const GN = C.groomFull || "Samarth Sen", GP = C.groomParents || "Mahendra Sen and Asha Sen";
  const BN = C.brideFull || "Srishti Sen", BP = C.brideParents || "Naveen Sen and Mamta Sen";

  // ---------- effects ----------
  function burst(x, y, n, rect) {
    if (lite) return;
    const cols = ["#f0a500", "#ecd593", "#d9486b", "#e8782a", "#fff3c4", "#b8923a"];
    for (let i = 0; i < n; i++) {
      const s = el("i", "spark" + (rect ? " r" : ""));
      const a = rnd(0, 6.283), d = rnd(40, rect ? 170 : 110);
      s.style.cssText = `--x:${x}px;--y:${y}px;--dx:${(Math.cos(a) * d) | 0}px;--dy:${(Math.sin(a) * d - (rect ? 60 : 0)) | 0}px;--rot:${rnd(-360, 360) | 0}deg;background:${cols[i % cols.length]}`;
      body.appendChild(s);
      setTimeout(() => rm(s), 1100);
    }
  }
  function petals() {
    const box = el("div", "petals"); box.setAttribute("aria-hidden", "true");
    const cols = ["#f0a500", "#ecd593", "#d9486b", "#e8782a"];
    for (let i = 0; i < 12; i++) {
      const p = el("i");
      p.style.cssText = `left:${Math.random() * 100}%;--s:${8 + Math.random() * 10}px;--t:${11 + Math.random() * 10}s;--w:${(Math.random() * 80 - 40) | 0}px;background:${cols[i % 4]};animation-delay:${-Math.random() * 14}s`;
      box.appendChild(p);
    }
    body.appendChild(box);
  }

  // ---------- first page text ----------
  document.title = `${C.groom} & ${C.bride} | Wedding Invitation`;
  text("coverNames", `${C.groom} & ${C.bride}`);
  text("gPar", `Son of ${GP}`); text("bPar", `Daughter of ${BP}`);
  text("message", C.message); text("thanks", C.thanks); text("fam", C.footerFamilies);
  const typeIn = (node, str, base) => {
    node.setAttribute("aria-label", str);
    Array.from(str).forEach((ch, i) => {
      const s = el("span", "ch"); s.textContent = ch === " " ? "\u00a0" : ch; s.setAttribute("aria-hidden", "true");
      s.style.animationDelay = (base + i * 0.09).toFixed(2) + "s"; node.appendChild(s);
    });
  };
  typeIn($("gName"), GN, 0.9); typeIn($("bName"), BN, 2.8);
  const g = new URLSearchParams(location.search).get("guest");
  if (g) { const gn = $("guest"); gn.textContent = `Dear ${g.slice(0, 60)}`; gn.hidden = false; }
  const tor = $("toran");
  for (let i = 0; i < 11; i++) { const f = el("i"); f.style.cssText = `--h:${26 + (i % 3) * 14}px;--d:${(-i * 0.35).toFixed(2)}s`; tor.appendChild(f); }

  // roses fixed at the corners, drifting with scroll
  const roses = el("div", "roses", '<i class="rose r1"></i><i class="rose r2"></i><i class="rose r3"></i><i class="rose r4"></i>');
  roses.setAttribute("aria-hidden", "true"); body.appendChild(roses);
  let tick = false;
  window.addEventListener("scroll", () => {
    $("down").classList.add("gone");
    if (lite || tick) return;
    tick = true;
    requestAnimationFrame(() => { tick = false; roses.style.setProperty("--sy", (Math.sin(window.pageYOffset / 260) * 14).toFixed(1)); });
  }, { passive: true });

  // ---------- Save the Date: pull the tassel ----------
  text("sdate", main.date); text("sdn", `${C.groom} & ${C.bride}`);
  const sc = $("scroll"), ta = $("tassel"), sd = $("sd");
  let p = 0, opened = false, drag = false, y0 = 0, p0 = 0, moved = 0, touched = false;
  const setP = (v) => { p = Math.max(0, Math.min(1, v)); sc.style.setProperty("--p", p.toFixed(3)); };
  const anim = (to, ms, cb) => {
    const from = p, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms); setP(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); else if (cb) cb(); };
    requestAnimationFrame(step);
  };
  const openScroll = () => {
    if (opened) return; opened = true; sd.classList.add("open");
    anim(1, lite ? 1 : 1100, () => { const r = sc.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 60, 36, true); burst(r.left + r.width / 2, r.bottom, 22); });
  };
  ta.addEventListener("pointerdown", (e) => { if (opened) return; drag = true; touched = true; y0 = e.clientY; p0 = p; moved = 0; try { ta.setPointerCapture(e.pointerId); } catch (x) {} });
  ta.addEventListener("pointermove", (e) => { if (!drag) return; moved = Math.abs(e.clientY - y0); setP(p0 + (e.clientY - y0) / 280); });
  const end = () => { if (!drag) return; drag = false; if (moved < 8 || p > 0.35) openScroll(); else anim(0, 400); };
  ta.addEventListener("pointerup", end); ta.addEventListener("pointercancel", end);
  ta.addEventListener("click", () => { if (!("PointerEvent" in window)) openScroll(); });
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openScroll(); } });
  let autoT = 0;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !autoT) autoT = setTimeout(() => { if (!touched) openScroll(); }, 8000);
    }), { threshold: 0.6 }).observe(sd);
  } else openScroll();

  // countdown (one line)
  const zero = new Date(main.start).getTime();
  const cdTick = () => {
    let s = Math.max(0, Math.floor((zero - Date.now()) / 1000));
    if (!s) { text("cd", "Today we celebrate!"); return false; }
    const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
    text("cd", `${d} days \u00b7 ${h} hrs \u00b7 ${m} min \u00b7 ${s} sec`); return true;
  };
  if (cdTick()) { const iv = setInterval(() => { if (!cdTick()) { clearInterval(iv); let k = 0; const f = setInterval(() => { burst(rnd(60, innerWidth - 60), rnd(120, innerHeight * 0.5), 26); if (++k > 8) clearInterval(f); }, 700); } }, 1000); }

  // add every function to the calendar
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  if (!on("calendar")) rm($("addCal"));
  else $("addCal").addEventListener("click", () => {
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invite//EN"];
    ev.forEach((e) => {
      const s = new Date(e.start), f = new Date(s.getTime() + e.hours * 3600e3);
      L.push("BEGIN:VEVENT", `UID:${e.id}-${s.getTime()}@wedding-invite`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(s)}`, `DTEND:${stamp(f)}`,
        `SUMMARY:${e.name} - ${C.groom} & ${C.bride}`, `LOCATION:${e.venue}\\, ${e.address}`, "END:VEVENT");
    });
    L.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([L.join("\r\n")], { type: "text/calendar" }));
    a.download = "wedding-dates.ics"; body.appendChild(a); a.click(); rm(a);
  });

  // ---------- festivities carousel ----------
  const petal12 = Array.from({ length: 12 }, (_, i) => `<ellipse cx="50" cy="26" rx="9" ry="20" fill="#f5b21b" stroke="#d98f00" transform="rotate(${i * 30} 50 50)"/>`).join("");
  const paisley = '<path d="M50 12C80 14 88 46 68 66C54 80 30 76 26 58C22 42 40 38 46 50C50 58 42 64 36 58" fill="none" stroke="#7a3b12" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="40" r="3" fill="#7a3b12"/><circle cx="48" cy="30" r="2.5" fill="#7a3b12"/>';
  const SCENE = {
    haldi: `<g class="spin">${petal12}<circle cx="50" cy="50" r="12" fill="#b34a00"/></g>`,
    mehendi: `<g>${paisley}<g transform="rotate(180 50 50)">${paisley}</g></g>`,
    wedding: '<path d="M16 90V44Q50-6 84 44V90M28 90V50M72 90V50M16 44H84" fill="none" stroke="#b8923a" stroke-width="3"/><g class="flame"><path d="M50 86Q36 70 50 50Q64 70 50 86Z" fill="#ff8a00"/><path d="M50 84Q43 74 50 62Q57 74 50 84Z" fill="#ffd54a"/></g>',
    reception: '<path d="M26 28H46L43 54Q36 62 29 54ZM54 28H74L71 54Q64 62 57 54ZM36 62V86M28 86H44M64 62V86M56 86H72" fill="none" stroke="#ecd593" stroke-width="3" stroke-linejoin="round"/><g class="tw2"><path d="M50 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ecd593"/></g>'
  };
  const SW = { haldi: "#f0b323", mehendi: "#4f7a3a", wedding: "#b3263e", reception: "#1f2f5a" };
  const car = $("car"), dots = $("dots");
  ev.forEach((e, i) => {
    const t = SCENE[e.theme] ? e.theme : "wedding";
    const c = el("article", "card", `<div class="scene"><svg viewBox="0 0 100 100" aria-hidden="true">${SCENE[t]}</svg></div><h3>${esc(e.name)}</h3>
      <p class="day">${esc(e.date)}</p><p class="tm">${esc(e.time)}</p><p class="pl">${esc(e.venue)}</p>
      ${e.dress ? `<p class="dc"><i style="background:${SW[t]}"></i>Dress code: ${esc(e.dress)}</p>` : ""}`);
    c.dataset.t = t; car.appendChild(c);
    const d = el("button"); d.type = "button"; d.setAttribute("aria-label", `Show ${e.name}`);
    d.addEventListener("click", () => { car.scrollTo ? car.scrollTo({ left: c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2, behavior: "smooth" }) : (car.scrollLeft = c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2); });
    dots.appendChild(d);
  });
  const cards = Array.from(car.children);
  const upd = () => {
    const mid = car.scrollLeft + car.clientWidth / 2; let best = 0, bd = 1e9;
    cards.forEach((c, i) => {
      const cm = c.offsetLeft + c.offsetWidth / 2, d = (cm - mid) / car.clientWidth, a = Math.min(Math.abs(d), 1);
      c.style.transform = `scale(${(1 - a * 0.12).toFixed(3)}) rotateY(${(-d * 18).toFixed(1)}deg)`; c.style.opacity = (1 - a * 0.4).toFixed(2);
      if (Math.abs(cm - mid) < bd) { bd = Math.abs(cm - mid); best = i; }
    });
    Array.prototype.forEach.call(dots.children, (d, i) => d.className = i === best ? "on" : "");
  };
  let ct = false;
  car.addEventListener("scroll", () => { if (!ct) { ct = true; requestAnimationFrame(() => { ct = false; upd(); }); } }, { passive: true });
  upd(); window.addEventListener("resize", upd);

  // ---------- location cards ----------
  const MAP = '<svg viewBox="0 0 300 160" aria-hidden="true"><rect width="300" height="160" fill="#f3ebdd"/><path d="M0 110Q80 90 150 120T300 100V160H0Z" fill="#cfe3ec"/><g stroke="#fff" stroke-width="9" fill="none"><path d="M0 40H300"/><path d="M70 0V160"/><path d="M200 0V160"/><path d="M0 130L300 20"/></g><g fill="#e4d6bd"><rect x="82" y="52" width="46" height="30" rx="4"/><rect x="212" y="52" width="50" height="34" rx="4"/><rect x="10" y="52" width="48" height="30" rx="4"/></g><path class="route" d="M30 132C80 122 82 66 150 76S236 52 262 40" fill="none" stroke="#6e1f2f" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="132" r="6" fill="#fff" stroke="#6e1f2f" stroke-width="3"/><g class="pin"><path d="M262 12c-9 0-15 7-15 15 0 11 15 27 15 27s15-16 15-27c0-8-6-15-15-15z" fill="#6e1f2f"/><circle cx="262" cy="27" r="5" fill="#ecd593"/></g></svg>';
  const copyTxt = (t, b) => {
    const done = () => { const o = b.textContent; b.textContent = "Copied \u2713"; setTimeout(() => { b.textContent = o; }, 1800); };
    const fb = () => { const x = document.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;opacity:0"; body.appendChild(x); x.select(); try { document.execCommand("copy"); } catch (e) {} rm(x); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
  };
  const groups = new Map();
  ev.forEach((e) => { if (!groups.has(e.venue)) groups.set(e.venue, []); groups.get(e.venue).push(e); });
  groups.forEach((list, name) => {
    const f = list[0], full = `${name}, ${f.address}`;
    const rows = list.map((e) => `<li data-theme="${esc(e.theme || "wedding")}"><b>${esc(e.name)}</b><span>${esc(e.date)} &middot; ${esc(e.time)}</span></li>`).join("");
    const m = el("div", "mapc", `<a class="map" href="${esc(f.map)}" target="_blank" rel="noopener" aria-label="Open ${esc(name)} in Google Maps">${MAP}</a>
      <h3>${esc(name)}</h3><p class="addr">${esc(f.address)}</p><ul class="vev">${rows}</ul>
      <a class="btn solid" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(full)}" target="_blank" rel="noopener">Get directions</a>
      <button class="btn line" type="button">Copy address</button>`);
    m.querySelector("button").addEventListener("click", function () { copyTxt(full, this); });
    $("maps").appendChild(m);
  });

  // ---------- RSVP ----------
  if (!on("rsvp")) rm($("rsvpS"));
  else {
    const form = $("rsvp");
    form.addEventListener("submit", (e) => e.preventDefault());
    form.querySelectorAll("[data-rsvp]").forEach((b) => b.addEventListener("click", () => {
      const name = $("rName").value.trim();
      if (!name) { text("rNote", "Please enter your name first."); $("rName").focus(); return; }
      const yes = b.dataset.rsvp === "yes";
      const msg = yes ? `Hello! This is ${name}. We will gladly attend the wedding of ${C.groom} & ${C.bride}. Guests: ${$("rCount").value}.`
        : `Hello! This is ${name}. We regret that we cannot attend the wedding of ${C.groom} & ${C.bride}. Best wishes to you both!`;
      text("rNote", "Opening WhatsApp to send your reply...");
      const url = `https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`;
      if (yes && !lite) { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 46, true); setTimeout(() => { location.href = url; }, 900); }
      else location.href = url;
    }));
  }

  // ---------- guest details form + family contacts ----------
  const mk = (cls, id, html) => { const s = el("section", cls, html); s.id = id; return s; };
  if (C.guestForm && on("guestForm")) {
    sd.parentNode.insertBefore(mk("gold", "details", `<h2>Please share your details</h2><p class="lead">Every guest, please fill this short form. It helps us arrange your stay and welcome you properly.</p>
      <ul class="need"><li>Phone number</li><li>District and state</li><li>How many guests are coming</li></ul>
      <a class="btn dark" href="${esc(C.guestForm)}" target="_blank" rel="noopener">Fill the guest form</a><p class="note2">It takes less than a minute.</p>`), sd.nextSibling);
  }
  if (Array.isArray(C.contacts) && C.contacts.length && on("contacts")) {
    const cs = C.contacts.map((q) => `<div class="p"><b>${esc(q.name)}</b><span>${esc(q.role || "")}</span><a class="btn solid" href="tel:+${digits(q.phone)}">Call</a><a class="btn line" href="https://wa.me/${digits(q.phone)}" target="_blank" rel="noopener">WhatsApp</a></div>`).join("");
    const foot = $("foot"); foot.parentNode.insertBefore(mk("contacts", "contact", `<h2>Need help? Reach us</h2><div class="people">${cs}</div>`), foot);
  }
  $("foot").appendChild(el("div", "diyas", '<span class="diya"><i></i></span><span class="diya"><i></i></span>')).setAttribute("aria-hidden", "true");

  // ---------- music ----------
  const au = $("audio"), mb = $("music");
  const setMb = (v) => { mb.setAttribute("aria-pressed", String(v)); mb.setAttribute("aria-label", v ? "Pause background music" : "Play background music"); };
  const playAu = (fade) => {
    try { au.volume = fade ? 0 : 0.6; } catch (x) {}
    const pr = au.play();
    if (pr && pr.then) pr.then(() => { setMb(true); if (!fade) return; let v = 0; const t = setInterval(() => { v += 0.05; try { au.volume = Math.min(v, 0.6); } catch (x) {} if (v >= 0.6) clearInterval(t); }, 150); }).catch(() => {});
  };
  const hasMusic = !!C.music && on("music");
  if (hasMusic) { au.src = C.music; au.addEventListener("error", () => rm(mb)); mb.hidden = false; } else rm(mb);
  mb.addEventListener("click", () => { if (au.paused) playAu(false); else { au.pause(); setMb(false); } });

  // ---------- reveal, pause off-screen, tap sparks ----------
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll("main h2,.mapc,.rsvp,.p,.gold .lead,.foot>*").forEach((n) => { n.classList.add("rv"); io.observe(n); });
  }
  if ("IntersectionObserver" in window) {
    const lv = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)));
    document.querySelectorAll("[data-live],.foot").forEach((n) => lv.observe(n));
  }
  document.addEventListener("click", (e) => { const t = e.target; if (t && t.closest && t.closest("a,button,input,select,label,.car")) return; burst(e.clientX, e.clientY, 8); });

  // ---------- boot: loader -> book -> invitation ----------
  const stage = $("stage"), loader = $("loader"), bookBtn = $("bookBtn");
  let went = false;
  const go = () => {
    if (went) return; went = true; body.classList.remove("locked"); body.classList.add("go"); if (!lite) petals();
    if (!reduce) setTimeout(() => { if (window.pageYOffset < 20) { window.scrollBy({ top: 90, behavior: "smooth" }); setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 900); } }, 12000);
  };
  if (reduce) { rm(stage); rm(loader); go(); }
  else {
    let shown = false;
    const show = () => { if (shown) return; shown = true; loader.hidden = true; stage.hidden = false; };
    const img = new Image();
    const imgP = new Promise((r) => { img.onload = img.onerror = r; img.src = "ganesh.png"; });
    const fontP = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    Promise.all([imgP, fontP]).then(show); setTimeout(show, 5000);
    bookBtn.addEventListener("click", () => {
      if (stage.classList.contains("opening")) return;
      stage.classList.add("opening"); if (hasMusic) playAu(true);
      setTimeout(() => stage.classList.add("zoom"), 1300);
      setTimeout(go, 1700);
      setTimeout(() => rm(stage), 2500);
    });
  }
})();
