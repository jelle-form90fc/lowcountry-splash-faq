/* =============================================
   Lowcountry Splash FAQ — App
   Fuse.js fuzzy search over /data/faqs.json
   ============================================= */

const CATEGORIES = [
  { id: "popular",      label: "Popular questions",     short: "Popular" },
  { id: "raceday",      label: "Race Day Logistics",    short: "Race Day" },
  { id: "course",       label: "The Swim Course",       short: "The Course" },
  { id: "safety",       label: "Safety & Conditions",   short: "Safety" },
  { id: "spectators",   label: "Spectators & Families", short: "Spectators" },
  { id: "results",      label: "Results & Awards",      short: "Results" },
  { id: "registration", label: "Registration & Cost",   short: "Registration" },
  { id: "volunteering", label: "Volunteering",          short: "Volunteer" },
  { id: "sponsorship",  label: "Sponsorship / LAPS",    short: "Sponsors" }
];

var listEl   = document.getElementById("list");
var titleEl  = document.getElementById("resTitle");
var countEl  = document.getElementById("resCount");
var emptyEl  = document.getElementById("empty");
var chipsEl  = document.getElementById("chips");
var qEl      = document.getElementById("q");
var suggEl   = document.getElementById("suggests");

var FAQS = [];
var fuse = null;
var activeCat = "popular";

/* ---------- init ---------- */
fetch("data/faqs.json")
  .then(function (r) { return r.json(); })
  .then(function (data) {
    FAQS = data;
    fuse = new Fuse(FAQS, {
      keys: [
        { name: "question", weight: 0.7 },
        { name: "keywords", weight: 0.5 },
        { name: "answer",   weight: 0.15 }
      ],
      threshold: 0.35,
      ignoreLocation: true,
      includeMatches: true,
      minMatchCharLength: 2
    });
    renderChips();
    selectCat("popular");
  })
  .catch(function () {
    listEl.innerHTML = '<div class="item"><div class="answer-inner" style="padding:20px 6px;">Could not load FAQ data. Please refresh or try again.</div></div>';
  });

/* ---------- chips ---------- */
function catLabel(id) {
  var c = CATEGORIES.find(function (c) { return c.id === id; });
  return c ? c.label : id;
}

function renderChips() {
  CATEGORIES.forEach(function (c) {
    var b = document.createElement("button");
    b.className = "chip" + (c.id === "popular" ? " chip--all" : "");
    b.type = "button";
    b.setAttribute("aria-pressed", c.id === activeCat ? "true" : "false");
    b.innerHTML = '<span class="dot"></span>' + c.short;
    b.addEventListener("click", function () {
      qEl.value = "";
      hideSuggests();
      selectCat(c.id);
    });
    chipsEl.appendChild(b);
  });
}

function syncChips() {
  var buttons = chipsEl.children;
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].setAttribute("aria-pressed", CATEGORIES[i].id === activeCat ? "true" : "false");
  }
}

/* ---------- render ---------- */
function fmtAnswer(a) {
  return a.replace(/\{([^}]+)\}/g, '<span class="ph">$1</span>');
}

function renderList(items, title) {
  titleEl.textContent = title;
  countEl.textContent = items.length ? items.length + (items.length === 1 ? " answer" : " answers") : "";
  listEl.innerHTML = "";
  emptyEl.classList.toggle("show", items.length === 0);
  listEl.style.display = items.length === 0 ? "none" : "block";

  items.forEach(function (f) {
    var item = document.createElement("div");
    item.className = "item";
    item.setAttribute("role", "listitem");

    var btn = document.createElement("button");
    btn.className = "q-btn";
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span class="qtext">' + escapeHtml(f.question) + '</span><span class="plus" aria-hidden="true"></span>';

    var ans = document.createElement("div");
    ans.className = "answer";
    ans.setAttribute("role", "region");
    ans.innerHTML = '<div class="answer-inner">' + fmtAnswer(f.answer) + '</div>';

    btn.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    item.appendChild(btn);
    item.appendChild(ans);
    listEl.appendChild(item);
  });
}

function escapeHtml(s) {
  var d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function selectCat(id) {
  activeCat = id;
  syncChips();
  var items;
  if (id === "popular") {
    items = FAQS.filter(function (f) { return f.popRank; })
                .sort(function (a, b) { return a.popRank - b.popRank; });
  } else {
    items = FAQS.filter(function (f) { return f.category === id; });
  }
  renderList(items, id === "popular" ? "Popular questions" : catLabel(id));
}

/* ---------- search ---------- */
function hideSuggests() {
  suggEl.classList.remove("show");
  suggEl.innerHTML = "";
}

function showSuggests(results, query) {
  suggEl.innerHTML = "";
  if (!results.length) { hideSuggests(); return; }

  var label = document.createElement("span");
  label.className = "s-label";
  label.textContent = "Did you mean";
  suggEl.appendChild(label);

  var tokens = query.trim().split(/\s+/).filter(Boolean).map(escapeRe);
  var re = tokens.length ? new RegExp("(" + tokens.join("|") + ")", "ig") : null;

  results.slice(0, 5).forEach(function (r) {
    var f = r.item;
    var b = document.createElement("button");
    b.className = "sugg";
    b.type = "button";
    b.setAttribute("role", "option");
    b.innerHTML = re ? f.question.replace(re, "<mark>$1</mark>") : escapeHtml(f.question);
    b.addEventListener("click", function () { openSingle(f); });
    suggEl.appendChild(b);
  });
  suggEl.classList.add("show");
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function openSingle(f) {
  qEl.value = f.question;
  hideSuggests();
  activeCat = null;
  syncChips();
  renderList([f], "Your answer");
  var first = listEl.querySelector(".item");
  if (first) {
    first.classList.add("open");
    first.querySelector(".q-btn").setAttribute("aria-expanded", "true");
  }
  document.querySelector(".results").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- input handling ---------- */
var debounce;
qEl.addEventListener("input", function () {
  clearTimeout(debounce);
  var v = qEl.value.trim();
  debounce = setTimeout(function () {
    if (v.length < 2) {
      hideSuggests();
      selectCat(activeCat || "popular");
      return;
    }
    if (!fuse) return;
    var results = fuse.search(v);
    showSuggests(results, v);
    activeCat = null;
    syncChips();
    if (results.length) {
      renderList(results.map(function (r) { return r.item; }), "“" + v + "”");
    } else {
      renderList([], "“" + v + "”");
    }
  }, 120);
});

qEl.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    if (!fuse) return;
    var results = fuse.search(qEl.value);
    if (results.length) { openSingle(results[0].item); }
  }
  if (e.key === "Escape") {
    qEl.value = "";
    hideSuggests();
    selectCat("popular");
  }
});
