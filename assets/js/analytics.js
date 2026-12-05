/* ===================================================================
   מדידה – Google Analytics 4, הסכמה מפורשת בלבד (UPD-002, 5.12.2026)
   - כל עוד MEASUREMENT_ID ריק, המדידה כבויה לגמרי (לא נטען קוד של Google).
   - בלי הסכמה לא נטען קוד של Google ולא נשלח דבר. רק אחרי "מסכים/ה" (או הסכמה שמורה) נטען gtag ונשלחים נתונים.
   - אין User-ID ואין איסוף פרטים מזהים. תשובות המחשבון אינן נשלחות.
   - מונה כניסות לפרקים: אירוע chapter_view (GA4) + ספירה מצטברת במאגר מרכזי (SITE.backend.url).
     תנועת פיתוח ובדיקה מסומנת ומופרדת מתנועת קוראים (ראו mabatEnv למטה).
   =================================================================== */
(function () {
  var MEASUREMENT_ID = "G-1ZTXS8RSJB"; // UPD-002: נכס GA4 "מבט רחב" (גלעד, 5.12.2026)
  var CONSENT_KEY = "mabat_consent"; // "granted" | "denied"

  function readConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function saveConsent(v) {
    try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {}
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  var enabled = !!MEASUREMENT_ID;
  window.MABAT_MEASUREMENT_ON = enabled;
  /* מצב בדיקה: הוספת ?debug=1 לכתובת מדפיסה כל אירוע לקונסול (גם כשהמדידה כבויה) ומפעילה DebugView ב־GA4 */
  try { window.MABAT_DEBUG = /[?&]debug=1/.test(location.search); } catch (e) {}

  /* UPD-002: טעינת GA4 רק אחרי הסכמה. נקרא פעם אחת בלבד (loaded) – אין טעינה או page_view כפולים. */
  var loaded = false;
  function startGA() {
    if (!enabled || loaded) return;
    loaded = true;
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    /* קבוצת תוכן = הכתבה (slug) או "home", וגיליון = התיקייה הראשונה בכתובת (למשל mabat-rahav-dec2026).
       כך דוח "Pages and screens" ב־GA4 מציג צפיות לכל כתבה ולכל גיליון, וגם בגיליונות הבאים. */
    var path = location.pathname, art = /[?&]a=([a-z0-9-]+)/i.exec(location.search);
    var group = /article\.html$/.test(path) ? (art ? art[1] : "article") : /(\/|index\.html)$/.test(path) ? "home" : path.split("/").pop().replace(/\.html$/, "");
    var seg = path.split("/")[1] || "";
    gtag("config", MEASUREMENT_ID, { content_group: group, issue_id: (seg && seg.indexOf(".") < 0) ? seg : "root",
      allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
    document.head.appendChild(s);
  }

  /* מעקב אירוע. שימוש: track("article_click", {article: "budget"}). בלי הסכמה – לא נשלח ולא נשמר בתור. */
  window.track = function (name, params) {
    params = params || {};
    if (window.MABAT_DEBUG) console.log("[track" + (loaded ? "" : ":off") + "]", name, JSON.stringify(params));
    if (!loaded) return;
    if (window.MABAT_DEBUG) params.debug_mode = true;
    gtag("event", name, params);
  };

  /* באנר הסכמה – מוצג רק כשהמדידה פעילה ולא נבחרה תשובה */
  function showBanner() {
    if (!enabled || readConsent()) return;
    var b = document.createElement("div");
    b.className = "consent";
    b.setAttribute("role", "dialog");
    b.setAttribute("aria-label", "הסכמה למדידה");
    b.innerHTML =
      '<p>האתר מודד באופן אנונימי באילו כתבות ובאילו כלים משתמשים, כדי לשפר את הגיליונות הבאים. ' +
      'לא נאסף מידע מזהה. <a href="privacy.html">מדיניות פרטיות</a></p>' +
      '<div class="consent-actions"><button type="button" data-c="granted">מסכים/ה</button>' +
      '<button type="button" class="secondary" data-c="denied">לא, תודה</button></div>';
    b.addEventListener("click", function (e) {
      var v = e.target && e.target.getAttribute("data-c");
      if (!v) return;
      saveConsent(v);
      if (v === "granted") startGA(); // שולח page_view אחד לעמוד הנוכחי
      b.remove();
    });
    document.body.appendChild(b);
  }

  /* מעקב אוטומטי: כל אלמנט עם data-track="שם_אירוע" ו-data-*-param */
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track]");
    if (!el) return;
    var p = {};
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a.name.indexOf("data-p-") === 0) p[a.name.slice(7)] = a.value;
    }
    window.track(el.getAttribute("data-track"), p);
  });

  /* ---------- סביבת התנועה: פיתוח/בדיקה מול קוראים ----------
     "dev" כאשר: שרת מקומי במחשב (ראו DEV_HOST) / קובץ מקומי / תצוגת Drive, או ?dev=1 (נשמר בדפדפן; ?dev=0 מבטל),
     או כשהגיליון עדיין בגרסת בדיקה (issue.status = draft). אחרת "reader".
     ב־GA4 תנועת dev נשלחת עם traffic_type=internal (לסינון במסנן "Internal traffic"). במאגר המרכזי היא נשמרת בעמודה env. */
  function devFlag() {
    try {
      var q = location.search;
      if (/[?&]dev=1/.test(q)) localStorage.setItem("mabat_dev", "1");
      if (/[?&]dev=0/.test(q)) localStorage.removeItem("mabat_dev");
      return localStorage.getItem("mabat_dev") === "1";
    } catch (e) { return false; }
  }
  var DEV_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
  var DEV_FLAG = devFlag();
  window.mabatEnv = function () {
    var draft = window.SITE && window.SITE.issue && window.SITE.issue.status === "draft" && !/[?&]preview=live/.test(location.search);
    return (DEV_HOST || DEV_FLAG || draft) ? "dev" : "reader";
  };
  if (enabled && (DEV_HOST || DEV_FLAG)) gtag("set", { traffic_type: "internal" });
  /* UPD-002: הסכמה שמורה – טעינה מיד, אחרי סימון תנועת הפיתוח (כדי שגם ה־page_view הראשון יסומן) */
  if (enabled && readConsent() === "granted") startGA();

  /* ---------- מאגר מרכזי (מונה ומשוב) ---------- */
  function backendUrl() { return (window.SITE && window.SITE.backend && window.SITE.backend.url) || ""; }
  window.mabatBackendReady = function () { return !!backendUrl(); };
  /* POST ב־text/plain: בקשה "פשוטה" ללא preflight, והתשובה (JSON) קריאה. מחזיר Promise לתשובה. */
  window.mabatPost = function (payload) {
    var url = backendUrl();
    if (!url) return Promise.reject(new Error("backend-pending"));
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (j) { if (!j || j.ok !== true) throw new Error((j && j.error) || "not-saved"); return j; });
  };

  /* ---------- כניסה לפרק: אירוע GA4 chapter_view + ספירה מצטברת במאגר ----------
     chapter_id = ה־slug (מזהה יציב). כניסה נספרת פעם אחת לכל פרק בכל ביקור (sessionStorage). */
  window.trackChapter = function (chapterId, title) {
    var env = window.mabatEnv();
    var p = { chapter_id: chapterId, chapter_title: title || "", env: env };
    if (env === "dev") p.traffic_type = "internal";
    window.track("chapter_view", p);
    if (!backendUrl()) { if (window.MABAT_DEBUG) console.log("[counter:pending] אין כתובת מאגר – הכניסה לא נספרה"); return; }
    var key = "mabat_seen_" + chapterId;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) {}
    window.mabatPost({ type: "view", chapter: chapterId, env: env }).catch(function (e) {
      if (window.MABAT_DEBUG) console.log("[counter:error]", e && e.message);
    });
  };

  /* ---------- הצגת מספר הצפיות המצטבר לכל כתבה (CONTENT-005, החלטת גלעד: מוצג לכל הקוראים) ----------
     כל אלמנט [data-views="<slug>"] מקבל את מספר הצפיות של קוראים (env = reader) מהמאגר המרכזי.
     - אין מאגר מחובר: בגרסת הבדיקה מוצג "צפיות: ממתין לחיבור"; בגרסה לקוראים האלמנט נשאר מוסתר. אין מספר מדומה.
     - המאגר מחזיר מספרים מצטברים בלבד (פעולה ציבורית "counts"), בלי משובים ובלי מזהים.
     - כשל בקריאה: בגרסת הבדיקה מוצג "צפיות: לא זמין"; לקוראים – מוסתר. */
  var countsPromise = null;
  window.mabatShowViews = function (root) {
    if (!root) return;
    var els = root.querySelectorAll("[data-views]");
    if (!els.length) return;
    var draft = !!(window.SITE && window.SITE.issue && window.SITE.issue.status === "draft"); // ?preview=live כבר מעביר ל־live ב־site.js
    function setAll(fn) { [].forEach.call(els, function (el) { var t = fn(el.getAttribute("data-views")); if (t === null) { el.hidden = true; return; } el.textContent = t; el.hidden = false; }); }
    if (!backendUrl()) { setAll(function () { return draft ? "צפיות: ממתין לחיבור" : null; }); return; }
    if (!countsPromise) countsPromise = window.mabatPost({ type: "counts" });
    countsPromise.then(function (j) {
      var v = j.views || {};
      setAll(function (slug) { var n = +v[slug] || 0; return "צפיות: " + n.toLocaleString("he-IL"); });
    }).catch(function () { setAll(function () { return draft ? "צפיות: לא זמין" : null; }); });
  };

  /* גלילה ל־75% בעמוד כתבה */
  window.trackReadDepth = function (slug) {
    var sent = false;
    window.addEventListener("scroll", function () {
      if (sent) return;
      var h = document.documentElement;
      if ((h.scrollTop + window.innerHeight) / h.scrollHeight >= 0.75) {
        sent = true; window.track("article_read_75", { article: slug });
      }
    }, { passive: true });
  };

  document.addEventListener("DOMContentLoaded", showBanner);
})();
