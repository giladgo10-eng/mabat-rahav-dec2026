/* טעינת כתבה: article.html?a=<slug> טוען את content/articles/<slug>.md
   מבנה הקובץ: כותרת־קדמית בין שתי שורות "---" (שדות: title, kicker, by, voice, status, statusNote, source, compare), ואחריה גוף ב־Markdown.
   status: approved | open | workview – בגרסת בדיקה מוצגת הערת סטטוס בראש הכתבה.
   מקורות: data/sources.js (window.SOURCES[slug]); השוואת עמדות: window.COMPARE[compare]. */
(function () {
  var slug = (new URLSearchParams(location.search).get("a") || "").replace(/[^a-z0-9-]/gi, "");
  var box = document.getElementById("article");
  var draftMode = !window.SITE || window.SITE.issue.status === "draft";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function notReady() { box.innerHTML = "<p>הכתבה עדיין בהכנה. <a href='index.html'>לדף הבית</a></p>"; }
  if (!slug) { box.innerHTML = "<p>לא נבחרה כתבה. <a href='index.html'>לדף הבית</a></p>"; return; }

  var LABEL = {
    approved: "נוסח מאושר · טרם אושר לפרסום",
    open: "מאושר עקרונית · פתוח להשלמות",
    workview: "תצוגת עבודה · לא מאושר לפרסום",
    review: "נכתב · ממתין לאישור העורך"
  };

  /* ניווט פנימי: כתבה שבכותרת הקדמית שלה toc: yes מקבלת תוכן עניינים מכותרות ה־h2 שבגופה */
  function buildToc(body) {
    var hs = [].slice.call(body.querySelectorAll("h2")).filter(function (h) { return !h.closest("aside, figure"); });
    if (hs.length < 3) return;
    hs.forEach(function (h, i) { if (!h.id) h.id = "s" + (i + 1); });
    var nav = document.createElement("nav");
    nav.className = "toc"; nav.setAttribute("aria-label", "בפרק זה");
    nav.innerHTML = '<p class="toc-title">בפרק זה</p><ol>' + hs.map(function (h) { return '<li><a href="#' + h.id + '">' + esc(h.textContent) + "</a></li>"; }).join("") + "</ol>";
    body.parentNode.insertBefore(nav, body);
  }

  function parse(text) {
    var meta = {}, body = text.replace(/\r/g, "");
    var m = body.match(/^---\n([\s\S]*?)\n---\n?/);
    if (m) {
      m[1].split("\n").forEach(function (l) { var i = l.indexOf(":"); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
      body = body.slice(m[0].length);
    }
    return { meta: meta, body: body };
  }

  function link(url, text, cls) {
    return '<a' + (cls ? ' class="' + cls + '"' : "") + ' href="' + esc(url) + '" target="_blank" rel="noopener" data-track="source_open" data-p-article="' + esc(slug) + '">' + esc(text) + "</a>";
  }

  function compareBlock(key) {
    var C = window.COMPARE && window.COMPARE[key];
    if (!C) return "";
    return '<aside class="compare" aria-label="' + esc(C.title) + '"><h2>' + esc(C.title) + "</h2>" +
      '<div class="compare-cols">' + C.sides.map(function (s) {
        return '<div class="compare-col"><h3>' + esc(s.who) + '</h3><p class="compare-role">' + esc(s.role) + "</p><ul>" +
          s.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" +
          (s.url ? link(s.url, s.linkText + " ↗", "compare-link") : "") + "</div>";
      }).join("") + '</div><p class="compare-note">' + esc(C.note) + "</p></aside>";
  }

  function sourcesBlock(list) {
    list = (list || []).filter(function (s) { return draftMode || !s.internal; });
    if (!list.length) return "";
    return '<aside class="sources" aria-labelledby="h-src"><h2 id="h-src">מקורות ולהעמקה</h2><ul>' +
      list.map(function (s) {
        var st = s.internal ? '<span class="src-tag src-internal">פנימי – לא לפרסום</span>' :
          '<span class="src-tag src-' + (s.status === "פורסם" ? "pub" : s.status === "טעון אימות" ? "check" : "bg") + '">' + esc(s.status) + "</span>";
        return '<li class="' + (s.internal ? "is-internal" : "") + '">' +
          '<div class="src-head">' + (s.url ? link(s.url, s.name + " ↗") : "<strong>" + esc(s.name) + "</strong>") + "</div>" +
          '<div class="src-meta"><span class="src-type">' + esc(s.type) + "</span>" + st + "</div>" +
          (s.note ? '<p class="src-note">' + esc(s.note) + "</p>" : "") +
          (draftMode && s.check ? '<p class="src-check">לבדיקה לפני פרסום: ' + esc(s.check) + "</p>" : "") +
          "</li>";
      }).join("") + "</ul>" +
      (draftMode ? '<p class="src-foot">גרסת בדיקה: מסמכים פנימיים מוצגים כאן לצורך העריכה בלבד ויוסתרו אוטומטית בגרסה לפרסום.</p>' : "") +
      "</aside>";
  }

  fetch("content/articles/" + slug + ".md", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (text) {
      var A = parse(text), M = A.meta;
      /* שער פרסום: בגרסה החיה מוצגת רק כתבה שמצב האישור שלה "approved" (מאושר לפרסום ע"י גלעד) */
      if (!draftMode && M.approval !== "approved") { notReady(); return; }
      document.title = "מבט רחב · " + (M.title || "");
      if (draftMode && M.status === "workview") document.body.classList.add("is-workview");
      var ctx = partOf(slug);
      box.innerHTML =
        '<header class="article-head">' +
        (ctx && ctx.label ? '<p class="chapter-label">' + esc(ctx.label) + "</p>" : "") +
        (M.voice ? '<span class="voice">' + esc(M.voice) + "</span>" : "") +
        "<h1>" + esc(M.title) + "</h1>" +
        (M.kicker ? '<p class="kicker">' + esc(M.kicker) + "</p>" : "") +
        (M.by ? '<p class="by">' + esc(M.by) + "</p>" : "") +
        '<p class="views" data-views="' + esc(slug) + '" hidden></p>' +
        "</header>" +
        /* הערת סטטוס: ללא קישור למסמך העריכה הפנימי (הוסר זמנית, 23.11) */
        (draftMode && LABEL[M.status] ? '<p class="draft-note st-' + esc(M.status) + '" role="note"><strong>' + LABEL[M.status] + ".</strong> " + esc(M.statusNote || "") + "</p>" : "") +
        (draftMode ? editorial(M) : "") +
        '<div class="article-body">' + md(A.body) + "</div>" +
        compareBlock(M.compare) +
        sourcesBlock(window.SOURCES && window.SOURCES[slug]);
      boxEvidence(box.querySelector(".article-body"));
      if (M.toc === "yes") buildToc(box.querySelector(".article-body"));
      articleNav();
      articleFeedback();
      window.track && window.track("article_view", { article: slug });
      window.trackChapter && window.trackChapter(slug, M.title || "");
      window.mabatShowViews && window.mabatShowViews(box);
      window.trackReadDepth && window.trackReadDepth(slug);
    })
    .catch(function () { if (draftMode && gapPage()) return; notReady(); });

  /* פרק חסר (גרסת בדיקה בלבד): כותרת, תיאור, סטטוס, אחראי ומקורות – מתוך data/site.js */
  function gapPage() {
    var ctx = partOf(slug);
    if (!ctx) return false;
    var a = ctx.article;
    document.title = "מבט רחב · " + a.title + " (בהכנה)";
    box.innerHTML =
      '<header class="article-head">' +
      (ctx.label ? '<p class="chapter-label">' + esc(ctx.label) + "</p>" : "") +
      (a.voice ? '<span class="voice">' + esc(a.voice) + "</span>" : "") +
      "<h1>" + esc(a.title) + "</h1>" +
      '<p class="kicker">' + esc(a.question) + "</p></header>" +
      '<p class="draft-note st-missing" role="note"><strong>פרק חסר – טרם נכתב.</strong> ' + esc(a.gapNote || "") + "</p>" +
      '<dl class="gap-meta">' +
      "<dt>סטטוס</dt><dd>טרם נכתב</dd>" +
      "<dt>אחראי</dt><dd>" + esc(a.owner || "טרם נקבע") + "</dd>" +
      "<dt>מקורות קיימים</dt><dd>" + ((a.sources && a.sources.length) ? "<ul>" + a.sources.map(function (s) {
        return "<li>" + (s.url ? link(s.url, s.name + " ↗") : esc(s.name)) + "</li>";
      }).join("") + "</ul>" : "לא צוינו") + "</dd>" +
      "</dl>" +
      '<p class="src-foot">דף זה מוצג בגרסת הבדיקה בלבד, כדי שהגיליון ייראה כמכלול. הרשימה המרוכזת של הפערים: <code>content/GAPS.md</code>.</p>';
    articleNav();
    window.trackChapter && window.trackChapter(slug, a.title);
    return true;
  }

  /* לוח עריכה פנימי – מוצג רק בגרסת בדיקה, לא לקוראים */
  function editorial(M) {
    var AP = { draft: "טיוטה", pending: "ממתין לאישור", approved: "מאושר לפרסום" };
    var qs = (M.questions || "").split("|").map(function (x) { return x.trim(); }).filter(Boolean);
    return '<details class="editorial"><summary>פרטי עריכה (פנימי) · גרסה ' + esc(M.version || "?") + " · " + esc(AP[M.approval] || "מצב אישור לא הוגדר") + "</summary>" +
      "<dl>" +
      "<dt>קובץ</dt><dd><code>content/articles/" + esc(slug) + ".md</code></dd>" +
      "<dt>גרסה</dt><dd>" + esc(M.version || "—") + "</dd>" +
      "<dt>עודכן</dt><dd>" + esc(M.updated || "—") + "</dd>" +
      "<dt>אחראי תוכן</dt><dd>" + esc(M.owner || "—") + "</dd>" +
      "<dt>מצב אישור</dt><dd>" + esc(AP[M.approval] || "—") + "</dd>" +
      "<dt>שינוי אחרון</dt><dd>" + esc(M.change || "—") + "</dd>" +
      "<dt>שאלות פתוחות</dt><dd>" + (qs.length ? "<ul>" + qs.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul>" : "—") + "</dd>" +
      "</dl><p class=\"editorial-foot\">היסטוריית גרסאות: <code>content/CHANGELOG.md</code> והיסטוריית GitHub. לוח כל הכתבות: <a href=\"editor.html\">editor.html</a></p></details>";
  }

  /* הפרק שאליו שייכת הכתבה (מתוך data/site.js) – לתווית הפרק ולניווט */
  function partOf(s) {
    if (!window.SITE) return null;
    var L = ["א", "ב", "ג", "ד"], res = null;
    window.SITE.parts.forEach(function (p) {
      p.articles.forEach(function (a) {
        if (a.slug !== s) return;
        var fi = -1;
        window.SITE.formula.forEach(function (f, i) { if (f.anchor === p.id) fi = i; });
        res = { part: p, article: a, label: fi >= 0 ? "רכיב " + L[fi] + "׳ בנוסחה · " + p.title : p.title };
      });
    });
    return res;
  }

  /* עיצוב בלבד: הסעיף המסכם ("ארבע שאלות לסיכום…" / "מבחן הנוסחה: …") עוטף בתיבת ראיות. הטקסט אינו משתנה. */
  function boxEvidence(body) {
    if (!body) return;
    [].slice.call(body.querySelectorAll("h2")).forEach(function (h) {
      if (h.closest(".evidence")) return; // כבר בתוך תיבת :::evidence מפורשת
      if (!/^(ארבע שאלות לסיכום|מבחן הנוסחה)/.test(h.textContent.trim())) return;
      var aside = document.createElement("aside");
      aside.className = "evidence";
      aside.setAttribute("aria-label", h.textContent.trim());
      h.parentNode.insertBefore(aside, h);
      var n = h;
      while (n && !(n !== h && /^H2$/.test(n.tagName))) {
        var next = n.nextElementSibling;
        aside.appendChild(n);
        n = next;
      }
    });
    [].forEach.call(body.querySelectorAll(".evidence p"), function (p) {
      var s = p.firstElementChild;
      if (s && s.tagName === "STRONG" && p.firstChild === s) {
        p.classList.add("ev-row");
        if (/^הכרע/.test(s.textContent)) p.classList.add("ev-verdict");
      }
    });
  }

  /* UPD-001: כפתור לטופס המשוב בתחתית כל כתבה – אותו טופס ואותם נוסחים כמו בדף הבית (feedback.js). בלי קישור – לא מוצג דבר. */
  function articleFeedback() {
    var B = (window.SITE && window.SITE.backend) || {}, nav = document.getElementById("article-nav");
    if (!B.feedbackForm || !nav || document.getElementById("article-feedback")) return;
    var s = document.createElement("section");
    s.id = "article-feedback"; s.className = "article-feedback"; s.setAttribute("aria-labelledby", "h-afb");
    s.innerHTML = '<h2 id="h-afb">מבט רחב – דעתך חשובה לנו</h2><div class="fb-form">' +
      (B.feedbackQuestion ? '<p class="fb-label">' + esc(B.feedbackQuestion) + "</p>" : "") +
      '<p class="fb-actions"><a class="btn" href="' + esc(B.feedbackForm) + '" target="_blank" rel="noopener" data-track="feedback_click" data-p-article="' + esc(slug) + '">לטופס המשוב <span aria-hidden="true">↗</span><span class="sr-only"> (נפתח בחלון חדש)</span></a></p>' +
      '<p class="fb-privacy">הטופס נפתח ב־Google Forms. <a href="privacy.html">פרטיות</a></p></div>';
    nav.parentNode.insertBefore(s, nav.nextSibling);
  }

  /* ניווט: הפרק הקודם / הבא מבין הכתבות הזמינות */
  function articleNav() {
    var nav = document.getElementById("article-nav");
    if (!nav || !window.SITE) return;
    var list = [];
    window.SITE.parts.forEach(function (p) { p.articles.forEach(function (a) { var st = a.status || "missing"; if (draftMode || (st !== "missing" && st !== "review")) list.push(a); }); });
    var i = -1; list.forEach(function (a, k) { if (a.slug === slug) i = k; });
    if (i < 0) return;
    var prev = list[i - 1], next = list[i + 1];
    nav.innerHTML =
      (prev ? '<a class="nav-prev" href="article.html?a=' + esc(prev.slug) + '"><span class="nav-dir">→ הקודם</span><span class="nav-title">' + esc(prev.title) + "</span></a>" : "<span></span>") +
      (next ? '<a class="nav-next" href="article.html?a=' + esc(next.slug) + '"><span class="nav-dir">הבא ←</span><span class="nav-title">' + esc(next.title) + "</span></a>" : '<a class="nav-next" href="index.html#feedback"><span class="nav-dir">סיום ←</span><span class="nav-title">דעתך חשובה לנו: משוב על הגיליון</span></a>');
    nav.hidden = false;
  }

  /* פס התקדמות קריאה */
  var bar = document.getElementById("progress-bar");
  if (bar) {
    var upd = function () {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + "%";
    };
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
  }
})();
