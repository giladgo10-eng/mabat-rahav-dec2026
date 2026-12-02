/* לוח הקריאה והמשוב לעורך (stats.html). שולף נתונים מצטברים מהמאגר המרכזי (SITE.backend.url) עם מפתח העורך.
   המפתח נשמר רק ב־sessionStorage של הדפדפן עד סגירת הלשונית, ואינו נשלח בכתובת (POST בלבד). */
(function () {
  var S = window.SITE, box = document.getElementById("stats-box");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var url = S && S.backend && S.backend.url;
  if (!url) {
    box.innerHTML = '<p class="stats-pending"><strong>חיבור ממתין.</strong> המאגר המרכזי טרם הוקם, ולכן אין עדיין נתוני כניסות או משוב. אין כאן נתוני דמה. ההקמה: <code>tools/backend/README.md</code>.</p>';
    return;
  }
  var titles = { home: "דף הבית" };
  S.parts.forEach(function (p) { p.articles.forEach(function (a) { titles[a.slug] = p.title + " · " + a.title; }); });

  /* בדיקת קליטה: שולחת כניסת בדיקה אחת (chapter=selftest, env=dev) ומציגה אם המאגר אישר שמירה. לא נספרת כקורא. */
  function selfTest(out) {
    out.textContent = "שולח בדיקה…";
    fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "view", chapter: "selftest", env: "dev" }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { out.textContent = j && j.ok ? "✔ המאגר קלט את הבדיקה (שורה חדשה בגיליון views, env=dev)." : "✘ המאגר השיב שגיאה: " + ((j && j.error) || "לא ידוע"); })
      .catch(function () { out.textContent = "✘ אין חיבור למאגר. בדקו שהכתובת מסתיימת ב־/exec ושהפריסה היא Anyone."; });
  }

  function form(msg) {
    box.innerHTML = (msg ? '<p class="stats-pending">' + esc(msg) + "</p>" : "") +
      '<form id="k-form"><label for="k">מפתח העורך</label> <input type="password" id="k" autocomplete="off" required> <button type="submit" class="btn">הצגת נתונים</button></form>' +
      '<p><button type="button" id="st-btn">בדיקת קליטה במאגר</button> <span id="st-out" role="status"></span></p>';
    document.getElementById("st-btn").addEventListener("click", function () { selfTest(document.getElementById("st-out")); });
    document.getElementById("k-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var k = document.getElementById("k").value.trim();
      try { sessionStorage.setItem("mabat_ed_key", k); } catch (x) {}
      load(k);
    });
  }

  function load(key) {
    box.innerHTML = "<p>טוען…</p>";
    fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "stats", key: key }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) { try { sessionStorage.removeItem("mabat_ed_key"); } catch (x) {} form(j && j.error === "unauthorized" ? "המפתח שגוי." : "השליפה נכשלה."); return; }
        render(j);
      })
      .catch(function () { form("אין חיבור למאגר. נסו שוב."); });
  }

  function render(j) {
    var v = j.views || {}, ids = Object.keys(titles);
    Object.keys(v).forEach(function (k) { if (ids.indexOf(k) < 0) ids.push(k); });
    var totR = 0, totD = 0;
    var rows = ids.map(function (id) {
      var r = (v[id] && v[id].reader) || 0, d = (v[id] && v[id].dev) || 0; totR += r; totD += d;
      return "<tr><td>" + esc(titles[id] || id) + "<br><code>" + esc(id) + "</code></td><td>" + r + "</td><td>" + d + "</td></tr>";
    }).join("");
    var f = j.feedback || { count: 0, dist: [0, 0, 0, 0, 0], comments: [] };
    var fr = f.reader || f;
    box.innerHTML =
      "<h2>כניסות לפי פרק</h2>" +
      '<p class="note">נכון ל־' + esc(j.generated || "") + '. כניסה = ביקור בפרק (פעם אחת לכל פרק בכל ביקור). „פיתוח ובדיקה” כולל את כל הכניסות בגרסת הבדיקה ובמחשבי הצוות.</p>' +
      '<div class="table-wrap"><table><thead><tr><th scope="col">פרק</th><th scope="col">קוראים</th><th scope="col">פיתוח ובדיקה</th></tr></thead><tbody>' + rows +
      "<tr><th>סה״כ</th><th>" + totR + "</th><th>" + totD + "</th></tr></tbody></table></div>" +
      "<h2>משוב קוראים</h2>" +
      "<p>" + esc(S.backend.feedbackQuestion) + "</p>" +
      "<p><strong>" + (fr.count || 0) + "</strong> משובים מקוראים" + (fr.count ? " · ממוצע <strong>" + fr.avg + "</strong> מתוך 5" : "") +
      (f.devCount ? " · (" + f.devCount + " משובי בדיקה לא נכללו)" : "") + "</p>" +
      '<div class="table-wrap"><table><thead><tr><th scope="col">דירוג</th><th scope="col">מספר</th></tr></thead><tbody>' +
      [5, 4, 3, 2, 1].map(function (n) { return "<tr><td>" + "★".repeat(n) + " (" + n + ")</td><td>" + ((fr.dist || [])[n - 1] || 0) + "</td></tr>"; }).join("") +
      "</tbody></table></div>" +
      "<h3>הערות חופשיות</h3>" +
      ((fr.comments && fr.comments.length) ? "<ul>" + fr.comments.map(function (c) { return "<li><small>" + esc(c.t) + " · " + c.rating + "★</small><br>" + esc(c.comment) + "</li>"; }).join("") + "</ul>" : "<p>אין עדיין הערות.</p>");
  }

  var saved = null;
  try { saved = sessionStorage.getItem("mabat_ed_key"); } catch (x) {}
  if (saved) load(saved); else form("");
})();
