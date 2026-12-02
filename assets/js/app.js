/* ===================================================================
   בניית דף הבית מתוך קובצי הנתונים (data/*.js). אין צורך לערוך כאן.
   =================================================================== */
(function () {
  var S = window.SITE, T = window.TIMELINE || [];
  function $(sel) { return document.querySelector(sel); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* שער */
  document.title = "מבט רחב " + S.issue.number + " · " + S.issue.month + " · " + S.issue.title;
  $("#issue-meta").textContent = "גיליון " + S.issue.number + " · " + S.issue.month;
  $("#hero-title").textContent = S.issue.title;
  $("#hero-sub").textContent = S.issue.subtitle;
  $("#lead-q").textContent = S.issue.leadQuestion;
  /* המלצת צפייה (CONTENT-005): שורה קצרה בפתיחת הגיליון, לכל הקוראים */
  var tip = $("#view-tip");
  if (tip && S.issue.viewingTip) { tip.textContent = S.issue.viewingTip; tip.hidden = false; }
  var draftMode = S.issue.status === "draft";
  if (draftMode) {
    document.body.classList.add("is-draft");
    var all = [].concat.apply([], S.parts.map(function (p) { return p.articles; }));
    var cnt = { approved: 0, open: 0, workview: 0, review: 0, missing: 0 };
    all.forEach(function (a) { cnt[a.status || "missing"] = (cnt[a.status || "missing"] || 0) + 1; });
    var box = $("#draft-box");
    box.hidden = false;
    box.innerHTML = "<strong>גרסת בדיקה – לא לפרסום.</strong> מצב התוכן: " + cnt.approved + " נוסח מאושר · " + cnt.open + " מאושר עקרונית ופתוח להשלמות · " + cnt.workview + " תצוגת עבודה · " + cnt.review + " ממתין לאישור העורך · " + cnt.missing + " טרם נכתבו. " +
      "העיצוב זמני (קרוב לגיליונות 2026, לא עיצוב סופי). הכרעות הנוסחה – ביניים. המדידה: " + (window.MABAT_MEASUREMENT_ON ? "פעילה" : "כבויה (טרם חובר מזהה GA4)") + ".";
  }

  $("#formula").innerHTML = S.formula.map(function (f) {
    return '<a class="formula-item" href="#' + esc(f.anchor) + '" data-track="formula_click" data-p-part="' + esc(f.key) + '">' +
      '<span class="formula-label">' + esc(f.label) + '</span>' +
      '<span class="formula-verdict v-' + esc(f.verdict.replace(/\s/g, "-")) + '">' + esc(f.verdict) + '</span>' +
      (f.note ? '<span class="formula-note">' + esc(f.note) + '</span>' : '') + '</a>';
  }).join('<span class="formula-plus" aria-hidden="true">+</span>');

  /* הבלטה בשער: פרק שהחלק שלו מסומן featured: true ב־data/site.js ("איך נבנה הגיליון") */
  S.parts.forEach(function (part) {
    if (!part.featured || !part.articles[0]) return;
    var a = part.articles[0], el = $("#featured");
    if (!el) return;
    el.innerHTML = '<a class="featured-card" href="article.html?a=' + esc(a.slug) + '" data-track="article_click" data-p-article="' + esc(a.slug) + '" data-p-part="featured">' +
      '<span class="featured-badge">' + esc(part.lead || "") + '</span>' +
      '<span class="featured-title">' + esc(a.title) + '</span>' +
      '<span class="featured-q">' + esc(a.question) + '</span>' +
      '<span class="featured-more">לקריאה <span aria-hidden="true">←</span></span></a>';
    el.hidden = false;
  });

  /* חלקים וכרטיסים */
  var LETTERS = ["א", "ב", "ג", "ד"];
  /* גרסה חיה: כתבה שלא אושרה (למשל ראיון שטרם אושר בידי המרואיין) אינה מוצגת כלל, וחלק ריק מוסתר (2.12.2026) */
  var shownParts = draftMode ? S.parts : S.parts.map(function (p) {
    var o = {}; for (var k in p) o[k] = p[k];
    o.articles = p.articles.filter(function (a) { return a.status === "approved"; });
    return o;
  }).filter(function (p) { return p.articles.length; });
  $("#parts").innerHTML = shownParts.map(function (part) {
    var fIdx = -1;
    S.formula.forEach(function (f, i) { if (f.anchor === part.id) fIdx = i; });
    var F = fIdx >= 0 ? S.formula[fIdx] : null;
    var cards = part.articles.map(function (a, i) {
      var st = a.status || "missing"; // approved | open | workview | review | missing
      /* גרסת בדיקה: כל כרטיס מקשר (גם פרק חסר – לדף "בהכנה" עם אחראי ומקורות). גרסה חיה: רק כתבות קיימות. */
      var open = draftMode || (st !== "missing" && st !== "review");
      var badge = !draftMode ? "" : ({
        missing: '<span class="status status-missing">' + esc(a.missingNote || "חסר – טרם נכתב") + '</span>',
        review: '<span class="status status-review">נכתב · ממתין לאישור העורך</span>',
        approved: '<span class="status status-ok">נוסח מאושר · טרם אושר לפרסום</span>',
        open: '<span class="status status-draft">מאושר עקרונית · פתוח להשלמות</span>',
        workview: '<span class="status status-work">תצוגת עבודה · לא מאושר לפרסום</span>'
      })[st] || "";
      var inner =
        '<div class="card-tags">' + badge +
        '<span class="voice">' + esc(a.voice) + '</span>' +
        (a.topic ? '<span class="topic">' + esc(a.topic) + '</span>' : "") + '</div>' +
        '<h3>' + esc(a.title) + '</h3>' +
        (a.by ? '<p class="by">' + esc(a.by) + '</p>' : "") +
        '<p class="q">' + esc(a.question) + '</p>' +
        (st !== "missing" ? '<p class="views" data-views="' + esc(a.slug) + '" hidden></p>' : '') +
        (draftMode && (a.owner || a.gapNote) ? '<p class="card-gap">' + (a.gapNote ? esc(a.gapNote) + '. ' : '') + (a.owner ? '<span>אחראי: ' + esc(a.owner) + '</span>' : '') + '</p>' : '') +
        (open ? '<span class="more">' + (st === "missing" ? "לפרטי הפרק החסר" : "לקריאה") + ' <span aria-hidden="true">←</span></span>' : '<span class="soon">' + (st === "review" ? "יוצג לאחר אישור" : "בהכנה") + '</span>');
      return open
        ? '<a class="card" href="article.html?a=' + esc(a.slug) + '" data-track="article_click" data-p-article="' + esc(a.slug) + '" data-p-part="' + esc(part.id) + '" data-p-position="' + (i + 1) + '">' + inner + '</a>'
        : '<div class="card is-soon" aria-disabled="true">' + inner + '</div>';
    }).join("");
    var head = '<header class="part-head">' +
      (F ? '<span class="part-num">רכיב ' + LETTERS[fIdx] + '׳ בנוסחה</span>' : '') +
      '<h2 id="h-' + esc(part.id) + '">' + esc(part.title) + '</h2>' +
      (part.lead ? '<p class="part-lead">' + esc(part.lead) + '</p>' : '') +
      (F ? '<p class="part-verdict"><span class="formula-verdict v-' + esc(F.verdict.replace(/\s/g, "-")) + '">' + esc(F.verdict) + '</span>' +
        (F.note ? '<span class="part-verdict-note">' + esc(F.note) + '</span>' : '') + '</p>' : '') +
      '</header>';
    return '<section class="part' + (F ? ' is-formula' : '') + (part.featured ? ' is-featured' : '') + '" id="' + esc(part.id) + '" aria-labelledby="h-' + esc(part.id) + '">' +
      head + '<div class="cards' + (part.articles.length === 1 ? ' is-single' : '') + '">' + cards + '</div></section>';
  }).join("");

  /* כותרת תחתונה: הפניה לפרק "איך נבנה הגיליון" רק כשהוא קיים */
  var hm = null;
  S.parts.forEach(function (p) { p.articles.forEach(function (a) { if (a.slug === "how-made") hm = a; }); });
  var fh = $("#footer-howmade");
  if (fh) {
    fh.innerHTML = hm && hm.status && hm.status !== "missing" && hm.status !== "review"
      ? 'פירוט בפרק <a href="article.html?a=how-made">„איך נבנה הגיליון”</a>.'
      : 'פירוט יופיע בפרק „איך נבנה הגיליון” <span class="soon-inline">(בהכנה)</span>.';
  }

  /* ציר זמן + סינון */
  var topics = [];
  T.forEach(function (t) { (t.topics || []).forEach(function (x) { if (topics.indexOf(x) < 0) topics.push(x); }); });
  $("#tl-filters").innerHTML = '<button type="button" class="chip is-on" aria-pressed="true" data-topic="">הכול</button>' +
    topics.map(function (x) { return '<button type="button" class="chip" aria-pressed="false" data-topic="' + esc(x) + '">' + esc(x) + '</button>'; }).join("");
  function press(group, b) { [].forEach.call(group.children, function (c) { var on = c === b; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on ? "true" : "false"); }); }
  function renderTimeline(topic) {
    $("#timeline").innerHTML = T.filter(function (t) { return !topic || (t.topics || []).indexOf(topic) >= 0; }).map(function (t) {
      var head = '<span class="tl-month">' + esc(t.month) + (t.n ? " · גיליון " + t.n : " · אירוע") + '</span>' +
        '<h3>' + esc(t.title) + '</h3><p>' + esc(t.line) + '</p>';
      return t.url
        ? '<a class="tl-card' + (t.event ? " is-event" : "") + '" href="' + esc(t.url) + '" target="_blank" rel="noopener" data-track="timeline_click" data-p-item="' + esc(t.id) + '">' + head + '<span class="more">לגיליון ↗</span></a>'
        : '<div class="tl-card' + (t.event ? " is-event" : "") + '">' + head + '</div>';
    }).join("");
  }
  renderTimeline("");
  $("#tl-filters").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    press(this, b);
    renderTimeline(b.getAttribute("data-topic"));
    window.track && window.track("timeline_filter", { topic: b.getAttribute("data-topic") || "all" });
  });

  /* תקציר "אתגרים לביצוע" הוסר מדף הבית לפי הכרעה D2 (2.12.2026). */

  /* שער פרסום בדף הבית: בגרסה החיה כרטיס מקשר רק לכתבה שקובץ התוכן שלה מסומן approval: approved */
  if (!draftMode) {
    [].forEach.call(document.querySelectorAll("a.card[data-p-article]"), function (card) {
      var s = card.getAttribute("data-p-article");
      fetch("content/articles/" + s + ".md", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.text() : ""; })
        .then(function (t) {
          var m = t.replace(/\r/g, "").match(/^---\n[\s\S]*?\napproval:\s*(\w+)/);
          if (m && m[1] === "approved") return;
          var d = document.createElement("div");
          d.className = "card is-soon"; d.setAttribute("aria-disabled", "true");
          d.innerHTML = card.innerHTML;
          var more = d.querySelector(".more"); if (more) { more.className = "soon"; more.textContent = "בהכנה"; }
          card.parentNode.replaceChild(d, card);
        });
    });
  }
  if (location.search.indexOf("preview=live") >= 0) document.body.classList.add("is-preview-live");

  /* מונה כניסות: דף הבית נספר כ"פרק" home */
  window.trackChapter && window.trackChapter("home", "דף הבית");
  /* מספר הצפיות המצטבר בכל כרטיס כתבה (CONTENT-005). ללא מאגר מחובר: "ממתין לחיבור" בגרסת הבדיקה, מוסתר לקוראים */
  window.mabatShowViews && window.mabatShowViews(document.getElementById("parts"));

  /* קישורים כלליים */
  var sv = $("#survey-link");
  if (S.links.survey) { sv.href = S.links.survey; } else if (!draftMode) { $("#tools").hidden = true; } else { sv.classList.add("is-soon"); sv.removeAttribute("href"); sv.setAttribute("aria-disabled", "true"); sv.setAttribute("role", "link"); sv.textContent = "הסקר ייפתח בקרוב"; }
  $("#archive-link").href = S.links.archive;
  $("#org-link").href = S.links.orgSite;

  /* תפריט נייד */
  var btn = $("#menu-btn"), nav = $("#nav");
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") { nav.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); } });
})();
