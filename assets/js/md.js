/* ממיר Markdown מינימלי (ללא תלות חיצונית) – מפריד תוכן מעיצוב.
   נתמך: כותרות (## ### ####), פסקאות, **מודגש**, *נטוי*, [קישור](כתובת), רשימות, קו מפריד (---), טבלאות (| א | ב |).

   ציטוט: שורות רצופות שמתחילות ב־">" הן ציטוט אחד. שורה אחרונה שמתחילה ב־"> — " היא שם הדובר/המקור.
     > הטקסט המצוטט
     > — שלי קרן, יו"ר האיגוד

   תיבות (בלוקים) – שורת פתיחה ":::סוג כותרת־אופציונלית" ושורת סגירה ":::":
     :::data כותרת      – תיבת נתונים (בתוכה מותר הכול: פסקאות, רשימות, מודגש, קישורים)
     :::quote           – ציטוט מודגש בתיבה (שורה אחרונה "— שם" = מקור)
     :::source          – הערת מקור (טקסט קטן)
     :::evidence כותרת  – תיבת "מבחן הנוסחה" / ארבע רמות הראיה. פסקה שמתחילה ב־**…** היא שורה; **הכרעה…** מודגשת.
     :::note כותרת      – תיבת הערה כללית
     :::flow כותרת      – תרשים שלבים: שורה אחת שהשלבים בה מופרדים ב־"←"
     :::figure שם       – תרשים SVG מתוך data/figures.js (שורת סגירה ":::" מיד אחריה)
     :::photo קובץ.jpg  – תצלום מקור מ־assets/img: שורת "alt: תיאור", שורות כיתוב, ושורה אחרונה "— קרדיט".
                          מקור, אירוע, תאריך, קרדיט והרשאה של כל תצלום מתועדים ב־content/PHOTOS.md.
   העיצוב של כל תיבה מוגדר ב־style.css בלבד; עדכון תוכן אינו מחייב שינוי קוד. */
window.md = function (src) {
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function inline(s) {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+|[\w./?=#&;-]+)\)/g, function (_, t, u) {
      var ext = /^https?:/.test(u);
      return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener" data-track="source_open" data-p-url="' + u + '"' : "") + ">" + t + "</a>";
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    return s;
  }
  var BOX = { data: "box-data", quote: "box-quote", source: "box-source", evidence: "evidence", note: "box-note", flow: "flow", figure: "fig", photo: "photo" };

  function render(lines) {
    var out = [], para = [], list = null, quote = null, i = 0;
    function flushPara() { if (para.length) { out.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; } }
    function flushList() { if (list) { out.push("<" + list.t + ">" + list.items.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</" + list.t + ">"); list = null; } }
    function flushQuote() {
      if (!quote) return;
      var cite = null;
      if (quote.length > 1 && /^[—–-]\s+/.test(quote[quote.length - 1])) cite = quote.pop().replace(/^[—–-]\s+/, "");
      out.push("<blockquote><p>" + quote.map(inline).join("<br>") + "</p>" + (cite ? "<cite>" + inline(cite) + "</cite>" : "") + "</blockquote>");
      quote = null;
    }
    function flush() { flushPara(); flushList(); flushQuote(); }

    while (i < lines.length) {
      var l = lines[i], m;
      /* תיבה */
      if ((m = l.match(/^:::\s*(\w+)\s*(.*)$/)) && BOX[m[1]]) {
        flush();
        var type = m[1], title = m[2].trim(), inner = [];
        i++;
        while (i < lines.length && !/^:::\s*$/.test(lines[i])) { inner.push(lines[i]); i++; }
        i++; // דילוג על שורת הסגירה
        var html;
        if (type === "photo") {
          /* תצלום מקור: ":::photo <קובץ ב־assets/img>", שורת "alt: …", שורות כיתוב, ושורה אחרונה "— קרדיט". */
          var alt = "", cap = [], credit = "";
          inner.forEach(function (x) {
            var t = x.trim(); if (!t) return;
            if (/^alt:/.test(t)) alt = t.replace(/^alt:\s*/, "");
            else if (/^[—–-]\s+/.test(t)) credit = t.replace(/^[—–-]\s+/, "");
            else cap.push(t);
          });
          var file = title.replace(/[^\w.-]/g, "");
          var src = (window.IMG_DATA && window.IMG_DATA[file]) || ("assets/img/" + file);
          /* שער קרדיט (CONTENT-005): תצלום בלי שורת קרדיט, או שהקרדיט שלו מסומן "לאימות", אינו מוצג לקוראים
             (גרסה חיה או ?preview=live). בגרסת הבדיקה הוא מוצג עם סימון "קרדיט חסר". */
          var creditMissing = !credit || /לאימות/.test(credit);
          var liveView = !(window.SITE && window.SITE.issue && window.SITE.issue.status === "draft");
          if (creditMissing && liveView) { continue; }
          if (creditMissing) credit = (credit ? credit + " · " : "") + "**קרדיט חסר – לא יוצג לקוראים**";
          html = '<figure class="photo"><img src="' + src + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">' +
            ((cap.length || credit) ? "<figcaption>" + inline(cap.join(" ")) + (credit ? ' <span class="photo-credit">' + inline(credit) + "</span>" : "") + "</figcaption>" : "") + "</figure>";
        } else if (type === "figure") {
          /* תרשים SVG מתוך data/figures.js (window.FIGURES[שם]). אם הקובץ לא נטען – לא מוצג דבר. */
          var F = window.FIGURES && window.FIGURES[title];
          html = F ? '<figure class="fig">' + F.svg + (F.caption ? "<figcaption>" + inline(F.caption) + "</figcaption>" : "") + "</figure>" : "";
        } else if (type === "flow") {
          /* תרשים שלבים: שורת טקסט אחת שהשלבים בה מופרדים ב־"←". הטקסט עצמו אינו משתנה. */
          var steps = inner.join(" ").split("←").map(function (x) { return x.trim(); }).filter(Boolean);
          html = '<figure class="flow"' + (title ? ' aria-label="' + esc(title) + '"' : "") + ">" + (title ? "<figcaption>" + inline(title) + "</figcaption>" : "") +
            '<ol class="flow-steps">' + steps.map(function (s) { return "<li>" + inline(s) + "</li>"; }).join("") + "</ol></figure>";
        } else if (type === "quote") {
          var q = inner.filter(function (x) { return x.trim(); }), c = null;
          if (q.length > 1 && /^[—–-]\s+/.test(q[q.length - 1])) c = q.pop().replace(/^[—–-]\s+/, "");
          html = '<figure class="box-quote"><blockquote><p>' + q.map(inline).join("<br>") + "</p></blockquote>" + (c ? "<figcaption>" + inline(c) + "</figcaption>" : "") + "</figure>";
        } else {
          html = '<aside class="' + BOX[type] + '"' + (title ? ' aria-label="' + esc(title) + '"' : "") + ">" +
            (title ? "<h2>" + inline(title) + "</h2>" : "") + render(inner) + "</aside>";
        }
        out.push(html);
        continue;
      }
      /* טבלה: שורת כותרות "| א | ב |", שורת הפרדה "|---|---|", ואחריהן שורות. בנייד כל שורה הופכת לכרטיס (data-label). */
      if (/^\s*\|/.test(l) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
        flush();
        var cells = function (row) { return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(function (c) { return c.trim(); }); };
        var head = cells(l), rows = [];
        i += 2;
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(cells(lines[i])); i++; }
        out.push('<div class="table-wrap md-table-wrap"><table class="md-table"><thead><tr>' +
          head.map(function (h) { return '<th scope="col">' + inline(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
          rows.map(function (r) {
            return "<tr>" + head.map(function (h, k) { return '<td data-label="' + esc(h) + '">' + inline(r[k] || "") + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table></div>");
        continue;
      }
      if (!l.trim()) { flush(); i++; continue; }
      if ((m = l.match(/^(#{2,4})\s+(.*)$/))) { flush(); var n = m[1].length; out.push("<h" + n + ">" + inline(m[2]) + "</h" + n + ">"); i++; continue; }
      if (/^---+$/.test(l.trim())) { flush(); out.push("<hr>"); i++; continue; }
      if ((m = l.match(/^>\s?(.*)$/))) { flushPara(); flushList(); (quote = quote || []).push(m[1]); i++; continue; }
      flushQuote();
      if ((m = l.match(/^\s*[-*]\s+(.*)$/))) { flushPara(); if (!list || list.t !== "ul") { flushList(); list = { t: "ul", items: [] }; } list.items.push(m[1]); i++; continue; }
      if ((m = l.match(/^\s*\d+\.\s+(.*)$/))) { flushPara(); if (!list || list.t !== "ol") { flushList(); list = { t: "ol", items: [] }; } list.items.push(m[1]); i++; continue; }
      if (list) flushList();
      para.push(l.trim());
      i++;
    }
    flush();
    return out.join("\n");
  }
  return render(String(src || "").replace(/\r/g, "").split("\n"));
};
