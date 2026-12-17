(() => {
  const C = CONFIG;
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
      text("cd-d", d); text("cd-h", h); text("cd-m", m); text("cd-s", s);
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
})();
