(() => {
  const C = CONFIG;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  // Venues (unique by name)
  const vBox = $("venues");
  if (vBox) {
    const seen = new Set();
    C.events.forEach((e) => {
      if (seen.has(e.venue)) return; seen.add(e.venue);
      const v = el("div", "v", `<h3>${esc(e.venue)}</h3><p>${esc(e.address)}</p>
        <a class="btn solid" href="${esc(e.map)}" target="_blank" rel="noopener">${PIN} Open in Google Maps</a>`);
      vBox.appendChild(v);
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
      window.open(`https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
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

  // ---------- Animations ----------
  const GD = ["M12 100a88 88 0 1 0 176 0a88 88 0 1 0 -176 0","M70 64 L74 38 L87 52 L100 26 L113 52 L126 38 L130 64","M68 66 Q100 56 132 66","M100 68 V84 M92 72 Q92 82 100 82 Q108 82 108 72","M72 72 C30 60 18 108 38 136 C52 154 74 138 80 112","M128 72 C170 60 182 108 162 136 C148 154 126 138 120 112","M66 88 C48 90 42 112 52 126","M134 88 C152 90 158 112 148 126","M76 70 C72 96 80 116 92 126","M124 70 C128 96 120 116 108 126","M84 94 Q91 89 98 94","M102 94 Q109 89 116 94","M94 102 C90 126 92 150 106 162 C120 172 136 160 128 146 C123 138 113 144 118 154","M106 102 C110 122 108 138 114 146","M86 124 C76 132 72 146 80 154","M60 184 Q80 168 100 184 Q120 168 140 184","M76 186 Q100 160 124 186"];
  const GANESH = '<svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="95" stroke-width="1" stroke-dasharray="2 5"/>' +
    GD.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join("") +
    '<circle cx="91" cy="96" r="1.8" fill="currentColor"/><circle cx="109" cy="96" r="1.8" fill="currentColor"/><circle cx="100" cy="42" r="3" fill="currentColor"/></svg>';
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
  const start = () => { document.body.classList.add("go"); document.body.classList.remove("locked"); if (!reduce) petals(); };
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
})();
