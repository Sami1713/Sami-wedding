window.addEventListener("error", function () { var g = document.getElementById("gate"); if (g && g.parentNode) g.parentNode.removeChild(g); document.body.className = "go"; });
(() => {
  const C = CONFIG;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = reduce || (navigator.hardwareConcurrency || 4) <= 3 || (navigator.deviceMemory || 4) <= 2 || !!(navigator.connection && navigator.connection.saveData);
  if (lite) document.documentElement.classList.add("lite");
  const $ = (id) => document.getElementById(id);
  const text = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const PIN = '<svg class="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';

  // Feature switches
  document.querySelectorAll("[data-feature]").forEach((n) => {
    if (C.features[n.dataset.feature] === false) n.remove();
  });

  // Hero and text
  document.title = `${C.groom} & ${C.bride} | Wedding Invitation`;
  text("groom", C.groom); text("bride", C.bride);
  text("tagline", C.tagline); text("message", C.message);
  text("familyInvite", C.familyInvite);
  text("thanks", C.thanks); text("fam", C.footerFamilies);
  const main = C.events.find((e) => e.id === C.countdownTo) || C.events[0];
  text("heroDate", main.date);

  // Personal greeting: ?guest=Sharma%20Family
  const g = new URLSearchParams(location.search).get("guest");
  if (g) { const gn = $("guest"); gn.textContent = `Dear ${g.slice(0, 60)}`; gn.hidden = false; }

  // Events
  const evBox = $("events");
  if (evBox) C.events.forEach((e) => {
    const a = el("article", "ev",
      `<h3>${esc(e.name)}</h3><p class="when">${esc(e.date)} &middot; ${esc(e.time)}</p>
       <p class="where">${esc(e.venue)}</p><p class="d">${esc(e.about)}</p>
       ${e.dress ? `<small>Dress code: ${esc(e.dress)}</small>` : ""}`);
    a.dataset.theme = e.theme || "wedding";
    evBox.appendChild(a);
  });

  // Venues, grouped: each card lists the events held there
  const vBox = $("venues");
  if (vBox) {
    const groups = new Map();
    C.events.forEach((e) => { if (!groups.has(e.venue)) groups.set(e.venue, []); groups.get(e.venue).push(e); });
    groups.forEach((list, name) => {
      const f = list[0];
      const rows = list.map((e) => `<li data-theme="${esc(e.theme || "wedding")}"><b>${esc(e.name)}</b><span>${esc(e.date)} &middot; ${esc(e.time)}</span></li>`).join("");
      vBox.appendChild(el("div", "v", `<h3>${esc(name)}</h3><p class="addr">${esc(f.address)}</p><ul class="vev">${rows}</ul>
        <a class="btn solid" href="${esc(f.map)}" target="_blank" rel="noopener">${PIN} Open in Google Maps</a>`));
    });
  }

  // Gallery
  const gal = $("gallery");
  if (gal) C.gallery.forEach((src, i) => {
    const f = el("figure");
    if (src) { const im = new Image(); im.src = src; im.alt = `Photo ${i + 1}`; im.loading = "lazy"; im.decoding = "async"; f.appendChild(im); }
    else f.textContent = "Photo";
    gal.appendChild(f);
  });

  // Countdown
  if ($("count")) {
    const t = new Date(main.start).getTime();
    const tick = () => {
      let s = Math.max(0, Math.floor((t - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      [["cd-d", d], ["cd-h", h], ["cd-m", m], ["cd-s", s]].forEach(([id, v]) => {
        const n = $(id);
        if (n.textContent != v) { n.textContent = v; if (!reduce) { n.classList.remove("flip"); void n.offsetWidth; n.classList.add("flip"); } }
      });
    };
    tick(); setInterval(tick, 1000);
  }

  // Add to calendar (.ics)
  const cals = $("cals");
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  if (cals) C.events.forEach((e) => {
    const b = el("button", "btn line", `Add ${esc(e.name)} to calendar`);
    b.type = "button";
    b.onclick = () => {
      const s = new Date(e.start), f = new Date(s.getTime() + e.hours * 3600e3);
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invite//EN", "BEGIN:VEVENT",
        `UID:${e.id}-${s.getTime()}@wedding-invite`, `DTSTAMP:${stamp(new Date())}`,
        `DTSTART:${stamp(s)}`, `DTEND:${stamp(f)}`,
        `SUMMARY:${e.name} - ${C.groom} & ${C.bride}`, `LOCATION:${e.venue}, ${e.address}`,
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      a.download = `${e.id}.ics`; document.body.appendChild(a); a.click(); a.remove();
    };
    cals.appendChild(b);
  });

  // RSVP -> opens WhatsApp with a ready message
  const form = $("rsvp");
  if (form) {
    form.addEventListener("submit", (e) => e.preventDefault());
    form.querySelectorAll("[data-rsvp]").forEach((b) => b.addEventListener("click", () => {
      const name = $("rName").value.trim();
      if (!name) { text("rNote", "Please enter your name first."); $("rName").focus(); return; }
      const yes = b.dataset.rsvp === "yes";
      const msg = yes
        ? `Hello! This is ${name}. We will gladly attend the wedding of ${C.groom} & ${C.bride}. Guests: ${$("rCount").value}.`
        : `Hello! This is ${name}. We regret that we cannot attend the wedding of ${C.groom} & ${C.bride}. Best wishes to you both!`;
      text("rNote", "Opening WhatsApp to send your reply...");
      const url = `https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`;
      if (yes && !lite) { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 46, true); setTimeout(() => { location.href = url; }, 900); }
      else location.href = url;
    }));
  }

  // Music (play/pause only on tap)
  const mb = $("music"), au = $("audio");
  if (mb && au) {
    if (!C.music) { mb.remove(); }
    else {
      au.src = C.music; mb.hidden = false;
      au.addEventListener("error", () => mb.remove());
      mb.addEventListener("click", () => {
        const on = mb.getAttribute("aria-pressed") === "true";
        if (on) au.pause(); else au.play().catch(() => {});
        mb.setAttribute("aria-pressed", String(!on));
        mb.setAttribute("aria-label", on ? "Play background music" : "Pause background music");
      });
    }
  }


  // ---------- Guest details form + family contacts ----------
  const digits = (s) => String(s).replace(/\D/g, "");
  const mk = (cls, id, html) => { const s = el("section", cls, html); s.id = id; return s; };
  if (C.guestForm && C.features.guestForm !== false) {
    const sec = mk("sec gold", "details", `<h2>Please share your details</h2><div class="rule" aria-hidden="true"></div>
      <p class="lead">Every guest, please fill this short form. It helps us arrange your stay and welcome you properly.</p>
      <ul class="need"><li>Phone number</li><li>District and state</li><li>How many guests are coming</li></ul>
      <a class="btn dark" href="${esc(C.guestForm)}" target="_blank" rel="noopener">Fill the guest form</a>
      <p class="note2">It takes less than a minute.</p>`);
    const fam = document.querySelector('[aria-labelledby="h-family"]');
    if (fam) fam.parentNode.insertBefore(sec, fam.nextSibling);
  }
  if (Array.isArray(C.contacts) && C.contacts.length && C.features.contacts !== false) {
    const cards = C.contacts.map((p) => `<div class="p"><b>${esc(p.name)}</b><span>${esc(p.role || "")}</span><div class="pb"><a class="btn solid" href="tel:+${digits(p.phone)}">Call</a><a class="btn line" href="https://wa.me/${digits(p.phone)}" target="_blank" rel="noopener">WhatsApp</a></div></div>`).join("");
    document.querySelector("main").appendChild(mk("sec light", "contact", `<h2>Need help? Reach us</h2><div class="rule" aria-hidden="true"></div><div class="people">${cards}</div>`));
  }

  // ---------- Animations ----------
  const GANESH = '<img src="ganesh.png" alt="" decoding="async">';
  document.querySelectorAll("[data-ganesh]").forEach((n) => { n.innerHTML = GANESH; });

  const petals = () => {
    const box = el("div", "petals"); box.setAttribute("aria-hidden", "true");
    const cols = ["#f0a500", "#ecd593", "#d9486b", "#e8782a"];
    for (let i = 0; i < 14; i++) {
      const p = el("i");
      p.style.cssText = `left:${Math.random() * 100}%;--s:${8 + Math.random() * 10}px;--t:${11 + Math.random() * 10}s;--w:${(Math.random() * 80 - 40) | 0}px;background:${cols[i % 4]};animation-delay:${-Math.random() * 14}s`;
      box.appendChild(p);
    }
    document.body.appendChild(box);
  };
  const start = () => { document.body.classList.add("go"); document.body.classList.remove("locked"); if (!lite) petals(); };
  const gate = $("gate");
  if (gate) {
    text("gateNames", `${C.groom} & ${C.bride}`);
    if (reduce) { gate.remove(); start(); }
    else {
      document.body.classList.add("locked");
      $("open").addEventListener("click", () => {
        gate.classList.add("opened"); start();
        if (C.music && C.features.music !== false && au) {
          au.play().then(() => { mb.setAttribute("aria-pressed", "true"); mb.setAttribute("aria-label", "Pause background music"); }).catch(() => {});
        }
        setTimeout(() => gate.remove(), 2400);
      });
    }
  }

  // Scroll reveal
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll(".sec h2,.rule,.lead,.ev,.v,.count div,.gallery figure,.cals,.rsvp,.foot>*").forEach((n) => {
      n.classList.add("rv");
      n.style.setProperty("--d", ([...n.parentNode.children].indexOf(n) % 6) * 0.12 + "s");
      io.observe(n);
    });
  }

  // ---------- v3: toran, diyas, stars, sparks, confetti ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  function burst(x, y, n, rect) {
    if (lite) return;
    const cols = ["#f0a500", "#ecd593", "#d9486b", "#e8782a", "#fff3c4", "#c9a24b"];
    for (let i = 0; i < n; i++) {
      const s = el("i", "spark" + (rect ? " r" : ""));
      const a = rnd(0, 6.283), d = rnd(40, rect ? 170 : 110);
      s.style.cssText = `--x:${x}px;--y:${y}px;--dx:${(Math.cos(a) * d) | 0}px;--dy:${(Math.sin(a) * d - (rect ? 60 : 0)) | 0}px;--rot:${rnd(-360, 360) | 0}deg;background:${cols[i % cols.length]}`;
      document.body.appendChild(s);
      setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 1100);
    }
  }
  const tor = el("div", "toran"); tor.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 11; i++) { const f = el("i"); f.style.cssText = `--h:${26 + (i % 3) * 14}px;--d:${(-i * 0.35).toFixed(2)}s`; tor.appendChild(f); }
  document.querySelector("main").appendChild(tor);
  const foot = document.querySelector(".foot");
  if (foot) { const dv = el("div", "diyas", '<span class="diya"><i></i></span><span class="diya"><i></i></span>'); dv.setAttribute("aria-hidden", "true"); foot.appendChild(dv); }
  if (gate && !lite) for (let i = 0; i < 16; i++) { const t = el("i", "tw"); t.style.cssText = `left:${rnd(3, 97) | 0}%;top:${rnd(3, 97) | 0}%;--d:${rnd(0, 3).toFixed(1)}s`; gate.insertBefore(t, gate.firstChild); }
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t && t.closest && t.closest("a,button,input,select,label,.hg")) return;
    burst(e.clientX, e.clientY, 8);
  });
  document.querySelectorAll(".hg").forEach((g) => g.addEventListener("click", () => {
    g.classList.remove("ring"); void g.offsetWidth; g.classList.add("ring");
    const r = g.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 22);
  }));
  if ($("count")) {
    const zero = new Date(main.start).getTime(); let shown = false;
    setInterval(() => {
      if (shown || Date.now() < zero) return;
      shown = true; text("h-count", "Today we celebrate!");
      let k = 0; const f = setInterval(() => { burst(rnd(60, innerWidth - 60), rnd(120, innerHeight * 0.5), 26); if (++k > 8) clearInterval(f); }, 700);
    }, 1000);
  }
})();
