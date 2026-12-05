/* משוב קוראים בסוף הגיליון: דירוג 1–5 כוכבים + הערה חופשית (רשות). שליחה אנונימית למאגר המרכזי (SITE.backend.url).
   - הודעת "תודה" מוצגת רק אחרי שהמאגר אישר שמירה (ok: true). כישלון מוצג ככישלון.
   - כל עוד אין כתובת מאגר: הטופס מוצג, השליחה מושבתת ומסומן "חיבור ממתין". שום דבר אינו נשמר או מדומה.
   - לא נאספים שם, דוא"ל, IP או מזהה משתמש. */
(function () {
  var S = window.SITE, root = document.getElementById("feedback-box");
  if (!S || !root) return;
  var B = S.backend || {};
  var ready = !!(window.mabatBackendReady && window.mabatBackendReady());
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* הכרעה D4 (2.12.2026): משוב בטופס Google Forms. כשיש קישור – כפתור לטופס בלבד.
     בלי טופס ובלי מאגר: בגרסה החיה הסעיף וקישור התפריט מוסתרים; בגרסת הבדיקה מוצג "חיבור ממתין". */
  if (B.feedbackForm && !ready) {
    root.innerHTML = '<div class="fb-form">' + (B.feedbackQuestion ? '<p class="fb-label">' + esc(B.feedbackQuestion) + "</p>" : "") +
      '<p class="fb-actions"><a class="btn" href="' + esc(B.feedbackForm) + '" target="_blank" rel="noopener" data-track="feedback_click" data-p-article="home">לטופס המשוב <span aria-hidden="true">↗</span><span class="sr-only"> (נפתח בחלון חדש)</span></a></p>' +
      '<p class="fb-privacy">הטופס נפתח ב־Google Forms. <a href="privacy.html">פרטיות</a></p></div>';
    return;
  }
  if (!ready && S.issue && S.issue.status !== "draft") {
    var sec = document.getElementById("feedback"), nl = document.getElementById("nav-feedback");
    if (sec) sec.hidden = true;
    if (nl) nl.hidden = true;
    return;
  }

  var stars = "";
  for (var n = 1; n <= 5; n++) {
    var lbl = n + " מתוך 5" + (n === 1 ? " – " + (B.feedbackLow || "") : n === 5 ? " – " + (B.feedbackHigh || "") : "");
    stars += '<input type="radio" class="sr-only" name="fb-rating" id="fb-r' + n + '" value="' + n + '">' +
      '<label for="fb-r' + n + '" class="fb-star" data-n="' + n + '" title="' + esc(lbl) + '"><span aria-hidden="true">★</span><span class="sr-only">' + esc(lbl) + "</span></label>";
  }

  root.innerHTML =
    '<form class="fb-form" novalidate>' +
    '<fieldset class="fb-rating"><legend>' + esc(B.feedbackQuestion) + "</legend>" +
    '<div class="fb-stars">' + stars + "</div>" +
    '<div class="fb-scale" aria-hidden="true"><span>' + esc(B.feedbackLow) + "</span><span>" + esc(B.feedbackHigh) + "</span></div></fieldset>" +
    '<label class="fb-label" for="fb-comment">' + esc(B.feedbackComment) + ' <small>(רשות)</small></label>' +
    '<textarea id="fb-comment" maxlength="1000" rows="3" placeholder="אין צורך לכתוב שם או פרטים מזהים"></textarea>' +
    '<div class="fb-actions"><button type="submit" class="btn"' + (ready ? "" : ' disabled aria-disabled="true"') + ">שליחת משוב</button></div>" +
    '<p class="fb-status" role="status" aria-live="polite">' +
    (ready ? "" : "<strong>חיבור ממתין:</strong> המאגר המרכזי למשוב עדיין לא חובר, ולכן אי אפשר לשלוח. שום תשובה אינה נשמרת בשלב זה.") + "</p>" +
    '<p class="fb-privacy">המשוב אנונימי. <a href="privacy.html">פרטיות</a></p>' +
    "</form>";

  var form = root.querySelector("form"), status = root.querySelector(".fb-status"), btn = root.querySelector("button");
  function paint(v) { [].forEach.call(root.querySelectorAll(".fb-star"), function (l) { l.classList.toggle("is-on", +l.getAttribute("data-n") <= v); }); }
  root.addEventListener("change", function (e) { if (e.target.name === "fb-rating") paint(+e.target.value); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!ready) return;
    var r = form.querySelector('input[name="fb-rating"]:checked');
    if (!r) { status.textContent = "יש לבחור דירוג בין 1 ל־5 כוכבים."; return; }
    var comment = root.querySelector("#fb-comment").value.trim().slice(0, 1000);
    btn.disabled = true; status.textContent = "שולח…";
    window.mabatPost({ type: "feedback", rating: +r.value, comment: comment, env: window.mabatEnv ? window.mabatEnv() : "reader" })
      .then(function () {
        form.innerHTML = '<p class="fb-done" role="status">תודה! המשוב נשמר.</p>';
        window.track && window.track("feedback_submit", { rating: +r.value, has_comment: comment ? 1 : 0 });
      })
      .catch(function () {
        btn.disabled = false;
        status.textContent = "השליחה נכשלה, והמשוב לא נשמר. אפשר לנסות שוב.";
      });
  });
})();
