/* ===================================================================
   תרשימים (SVG) שמשולבים בכתבות באמצעות הבלוק  :::figure <שם>  בקובץ ה־md.
   כל תרשים: title (לקוראי מסך), caption (כיתוב גלוי מתחת לתרשים), svg.
   =================================================================== */
window.FIGURES = {
  /* פרק "איך נבנה הגיליון" (מסמך 21) – לפי המפרט שבנספח המסמך:
     העורך בראש; שני ענפים מקבילים GPT ו־Claude, בלי חיבור ישיר ביניהם; שניהם מתחברים לסביבת העבודה המשותפת; ממנה חץ לתוצר. */
  team: {
    title: "מודל העבודה: העורך האנושי מוביל שני ענפים מקבילים, GPT ו־Claude Code. שניהם מתחברים לסביבת עבודה משותפת, וממנה נוצר התוצר: מבט רחב. אין חיבור ישיר בין שני הכלים.",
    caption: "מודל עבודה משולב: ניהול אנושי, התמחויות משלימות ותשתית ידע משותפת",
    svg:
      '<svg viewBox="0 0 360 462" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="fig-team-t" direction="rtl" font-family="Open Sans, Arial, sans-serif">' +
      '<title id="fig-team-t">מודל העבודה: העורך האנושי מוביל שני ענפים מקבילים, GPT ו־Claude Code. שניהם מתחברים לסביבת עבודה משותפת, וממנה נוצר התוצר: מבט רחב. אין חיבור ישיר בין שני הכלים.</title>' +
      '<defs><marker id="fig-team-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#5b6675"/></marker></defs>' +
      /* העורך */
      '<rect x="60" y="8" width="240" height="80" rx="12" fill="#1f3a5f"/>' +
      '<text x="180" y="35" text-anchor="middle" fill="#fff" font-size="16" font-weight="700">העורך האנושי</text>' +
      '<text x="180" y="57" text-anchor="middle" fill="#e6edf5" font-size="13">חזון, ניהול והכרעות</text>' +
      '<text x="180" y="76" text-anchor="middle" fill="#e6edf5" font-size="13">אחריות מקצועית ואישור</text>' +
      /* הסתעפות לשני הענפים */
      '<path d="M180 88 V106 M90 106 H270" stroke="#5b6675" stroke-width="2" fill="none"/>' +
      '<path d="M90 106 V122" stroke="#5b6675" stroke-width="2" fill="none" marker-end="url(#fig-team-a)"/>' +
      '<path d="M270 106 V122" stroke="#5b6675" stroke-width="2" fill="none" marker-end="url(#fig-team-a)"/>' +
      /* GPT – ירוק מעודן (מימין, ראשון בסדר הקריאה) */
      '<rect x="188" y="126" width="164" height="114" rx="12" fill="#e3f1e8" stroke="#3d7f57" stroke-width="1.5"/>' +
      '<text x="270" y="152" text-anchor="middle" fill="#1e4a30" font-size="15" font-weight="700">GPT</text>' +
      '<text x="270" y="177" text-anchor="middle" fill="#1e4a30" font-size="12.5">מחקר וכתיבה</text>' +
      '<text x="270" y="199" text-anchor="middle" fill="#1e4a30" font-size="12.5">עריכה וביקורת</text>' +
      '<text x="270" y="221" text-anchor="middle" fill="#1e4a30" font-size="12.5">סנכרון ותיעוד</text>' +
      /* Claude – חום בהיר */
      '<rect x="8" y="126" width="164" height="114" rx="12" fill="#f1e6d6" stroke="#9a6b3a" stroke-width="1.5"/>' +
      '<text x="90" y="152" text-anchor="middle" fill="#5a3c1c" font-size="15" font-weight="700">Claude Code</text>' +
      '<text x="90" y="177" text-anchor="middle" fill="#5a3c1c" font-size="12.5">ארגון מידע ופיתוח</text>' +
      '<text x="90" y="199" text-anchor="middle" fill="#5a3c1c" font-size="12.5">עיצוב והפקה</text>' +
      '<text x="90" y="221" text-anchor="middle" fill="#5a3c1c" font-size="12.5">בדיקות טכנולוגיות</text>' +
      /* שני הענפים אל הסביבה המשותפת */
      '<path d="M270 240 V266" stroke="#5b6675" stroke-width="2" fill="none" marker-end="url(#fig-team-a)"/>' +
      '<path d="M90 240 V266" stroke="#5b6675" stroke-width="2" fill="none" marker-end="url(#fig-team-a)"/>' +
      /* סביבת העבודה המשותפת – כחול בהיר */
      '<rect x="8" y="270" width="344" height="98" rx="12" fill="#e4eef8" stroke="#4f7fae" stroke-width="1.5"/>' +
      '<text x="180" y="298" text-anchor="middle" fill="#1f3a5f" font-size="15" font-weight="700">סביבת עבודה משותפת</text>' +
      '<text x="180" y="323" text-anchor="middle" fill="#1f3a5f" font-size="12.5">מקורות, נהלים, יומן, גרסאות</text>' +
      '<text x="180" y="346" text-anchor="middle" fill="#1f3a5f" font-size="12.5">דיאלוג, תיאום ובקרה</text>' +
      /* אל התוצר */
      '<path d="M180 368 V396" stroke="#5b6675" stroke-width="2" fill="none" marker-end="url(#fig-team-a)"/>' +
      '<rect x="90" y="400" width="180" height="54" rx="12" fill="#1f3a5f"/>' +
      '<text x="180" y="434" text-anchor="middle" fill="#fff" font-size="19" font-weight="700">מבט רחב</text>' +
      '</svg>'
  }
};
