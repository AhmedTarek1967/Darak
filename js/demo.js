/* Darak demo: the same 200 sample listings and hard filters as the n8n workflow, run in the browser. */
(function () {
  var AREAS = ["Nasr City", "Maadi", "Heliopolis", "New Cairo", "Sheikh Zayed", "Dokki"];
  var listings = [];
  for (var i = 1; i <= 200; i++) {
    var area = AREAS[i % 6], rooms = 1 + (i * 7 % 4), size = 60 + rooms * 30 + (i % 5) * 5;
    var price = Math.round(size * (22000 + (i * 13 % 17) * 1500) / 10000) * 10000;
    listings.push({ id: i, area: area, rooms: rooms, size: size, price: price, plan: i % 3 === 0 ? "installments" : "cash", metro: i % 4 === 0, valid: i % 40 !== 0 });
  }
  var PROTECTED = /\b(muslim|christian|coptic|jewish|religio\w*|nationality|foreigners?|egyptians? only|married|single|famil(y|ies) status|bachelors?)\b|مسلم|مسيحي|قبطي|ديانة|جنسية|أجانب|متزوج|أعزب|عزاب/gi;
  var fmt = function (n) { return Math.round(n).toLocaleString("en-US"); };

  function clean(b) {
    var notes = String(b.notes || "").replace(/https?:\/\/\S+|www\.\S+/gi, "").replace(/[<>"&]/g, "").replace(/^[=+\-@\s]+/, "").trim().slice(0, 300);
    var removed = PROTECTED.test(notes); PROTECTED.lastIndex = 0;
    return { name: String(b.name || "").replace(/[<>"&]/g, "").trim().slice(0, 60) || "there", area: b.area, budget: Number(b.budget), rooms: Number(b.rooms), plan: b.plan || "any", notes: notes.replace(PROTECTED, "[removed]"), removed: removed };
  }

  function run(input) {
    var b = clean(input);
    if (!(b.budget > 0) || !(b.rooms > 0 && b.rooms <= 10)) return { error: "Enter a budget above 0 and rooms between 1 and 10." };
    var steps = [], cur = listings;
    var step = function (label, fn) { cur = cur.filter(fn); steps.push({ label: label, n: cur.length }); };
    steps.push({ label: "Sample listings", n: listings.length });
    step("Readable by AI", function (l) { return l.valid; });
    step("In " + b.area, function (l) { return l.area === b.area; });
    step("Within budget", function (l) { return l.price <= b.budget; });
    step(b.rooms + "+ rooms", function (l) { return l.rooms >= b.rooms; });
    if (b.plan !== "any") step("Pays by " + b.plan, function (l) { return l.plan === b.plan; });
    var n = b.notes.toLowerCase();
    var wantsQuiet = /quiet|metro|subway|هادئ|مترو/.test(n), wantsBright = /bright|finish|تشطيب/.test(n);
    var score = function (l) { return (wantsQuiet && l.metro ? 2 : 0) + (wantsBright && !l.metro ? 1 : 0); };
    var top = cur.slice().sort(function (a, c) { return score(c) - score(a) || a.price - c.price; }).slice(0, 5);
    steps.push({ label: "Best matches", n: top.length });
    var matches = top.map(function (l) {
      var reason = l.area + ", " + l.rooms + " rooms (you asked " + b.rooms + "+), listed " + fmt(l.price) + " EGP within budget " + fmt(b.budget) + ".";
      if (wantsQuiet) reason += l.metro ? " Quiet street near a metro station, as you asked." : " A quiet street or metro access is not stated.";
      else if (wantsBright) reason += l.metro ? " Brightness is not stated." : " Bright and well finished, as you asked.";
      return { l: l, reason: reason };
    });
    return { buyer: b, steps: steps, matches: matches };
  }

  if (typeof module !== "undefined") { module.exports = { run: run, listings: listings }; return; }

  var form = document.getElementById("demo-form"); if (!form) return;
  var out = document.getElementById("demo-out"), funnel = document.getElementById("funnel"), results = document.getElementById("results"), mail = document.getElementById("mail-body"), status = document.getElementById("demo-status"), errEl = document.getElementById("demo-error");
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  var PRESETS = { a: { area: "Nasr City", budget: 3000000, rooms: 1, plan: "installments", name: "Sara", notes: "A quiet street near a metro station" }, b: { area: "Maadi", budget: 5000000, rooms: 3, plan: "any", name: "Omar", notes: "Bright and well finished" } };
  document.querySelectorAll("[data-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () { var p = PRESETS[btn.dataset.preset]; ["name", "area", "budget", "rooms", "plan", "notes"].forEach(function (k) { form.elements[k].value = p[k]; }); form.requestSubmit(); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = Object.fromEntries(new FormData(form)); var r = run(d);
    errEl.textContent = r.error || ""; if (r.error) { form.elements.budget.focus(); return; }
    out.hidden = false; funnel.innerHTML = ""; results.innerHTML = ""; mail.innerHTML = "";
    var top = r.steps[0].n, rows = [];
    r.steps.forEach(function (s, i) {
      var row = el("div", "funnel-row" + (s.n === 0 && (i === 0 || r.steps[i - 1].n > 0) ? " stop" : "")); row.appendChild(el("span", "lbl body-6", s.label));
      var bar = el("span", "bar"), fill = el("i"); bar.appendChild(fill); row.appendChild(bar); row.appendChild(el("span", "num caption-1", s.n)); funnel.appendChild(row); rows.push([fill, s.n / top * 100]);
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { rows.forEach(function (x, i) { setTimeout(function () { x[0].style.width = x[1] + "%"; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : i * 140); }); }); });
    if (!r.matches.length) {
      results.appendChild(el("p", "body-3 demo-note", "No sample listing fits all of those filters. Try a higher budget or fewer rooms."));
      mail.parentElement.hidden = true; status.textContent = "No matches found."; return;
    }
    mail.parentElement.hidden = false;
    r.matches.forEach(function (m) {
      var c = el("article", "match"), t = el("div", "match-top");
      t.appendChild(el("h3", "title-3", m.l.area + ", " + m.l.rooms + " rooms, " + m.l.size + " sqm")); t.appendChild(el("span", "title-3 price", fmt(m.l.price) + " EGP")); c.appendChild(t);
      var tg = el("div", "tags"); tg.appendChild(el("span", "tag caption-4", m.l.plan)); if (m.l.metro) tg.appendChild(el("span", "tag caption-4", "near metro")); tg.appendChild(el("span", "tag caption-4", "sample listing #" + m.l.id)); c.appendChild(tg);
      c.appendChild(el("p", "body-6", m.reason)); results.appendChild(c);
    });
    mail.appendChild(el("p", "", "Subject: " + r.matches.length + " new matches in " + r.buyer.area)); mail.appendChild(el("p", "", "Hi " + r.buyer.name + ","));
    var ol = el("ol"); r.matches.forEach(function (m) { var li = el("li"); li.appendChild(el("b", "", m.l.area + ", " + m.l.rooms + " rooms, listed price " + fmt(m.l.price) + " EGP")); li.appendChild(document.createElement("br")); li.appendChild(document.createTextNode(m.reason)); ol.appendChild(li); }); mail.appendChild(ol);
    if (r.buyer.removed) results.appendChild(el("p", "body-6 demo-note", "Personal attributes in the notes were removed before matching, as the workflow does."));
    status.textContent = r.matches.length + " matches found.";
  });
})();
