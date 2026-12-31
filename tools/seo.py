"""Search-engine tags for every page: title, description, canonical, sharing tags, h1,
breadcrumbs, related links, sitemap.xml and robots.txt.
Run from the repo root after adding or rebuilding pages:  python3 tools/seo.py   (safe to run again)
New page: add a line to PAGES. Pages in SKIP stay out of the sitemap."""
import glob, html, json, re
from concepts import CONCEPTS  # concept pages bring their own title and description
BASE = 'https://limud.avihaydigital.com/'
SITE = 'חדר הלימוד של אביחי'  # the site's name everywhere
C = {'mavo': 'מבוא לתקשורת', 'digital': 'תרבות דיגיטלית', 'psych': 'פסיכולוגיה של התקשורת',
     'ktiva': 'כתיבה מדעית', 'media': 'עיתונאות וכתיבה למדיה', 'photo': 'סדנת צילום ועריכה'}
# redirects, site tools, private corner, and the lecturers' own material
SKIP = {'sheket/', 'search/', 'mavo/hai/', 'mavo/hard/', 'digital/set1/', 'digital/set2/', 'mavo/review/', 'mavo/quiz/',
        'mavo/gemini-review.html', 'digital/lecturer-exams/', 'ktiva/exam/', 'ktiva/slides/', 'media/tasks/', 'media/prompt/', 'media/meeting-1/'}
BRAND = {'mavo/summary/', 'mavo/summary-2/', 'psych/summary/', 'digital/summary/', 'mavo/lesson-10/'}
# path: (title without the course name, description or None to keep the current one)
PAGES = {
 '': (f'{SITE} | סיכומים ותרגול לתואר בתקשורת', 'חדר הלימוד: סיכומים, מאגרי שאלות ולימוד צעד אחר צעד לתואר בתקשורת. מבוא לתקשורת, פסיכולוגיה של התקשורת, תרבות דיגיטלית, כתיבה מדעית ועוד.'),
 'mavo/': ('מבוא לתקשורת: סיכומים, שאלות ותרגול', 'סיכומים ותרגול לקורס מבוא לתקשורת: שלוש המסורות, שימושים וסיפוקים, סדר יום, הבניית המציאות, ספירלת השתיקה ופער הידע.'),
 'digital/': ('תרבות דיגיטלית: סיכומים, קריאות ותרגול', 'סיכומים ותרגול לקורס תרבות דיגיטלית: תולדות הרשת, טכנולוגיה וחברה, ויקיפדיה, הזנב הארוך, בינה מלאכותית, טרקל וסייברפסיכולוגיה.'),
 'psych/': ('פסיכולוגיה של התקשורת: סיכומים ותרגול', 'סיכומים ותרגול לקורס פסיכולוגיה של התקשורת: קונפורמיות וציות, שימושים וסיפוקים, מאסלו, טיפוח, שכנוע, עמדות ודיסוננס קוגניטיבי.'),
 'ktiva/': ('כתיבה מדעית: סיכומים, APA ותרגול', 'סיכומים ותרגול לקורס כתיבה מדעית: איך המדע חושב, מודל לאסוול, משתנים והמשגה, קריאת מאמר, יושרה אקדמית ו-APA.'),
 'media/': ('עיתונאות וכתיבה למדיה: סיכומי שיעורים', None),
 'photo/': ('סדנת צילום ועריכה: סיכומי שיעורים', None),
 'mavo/summary/': ('סיכום מבוא לתקשורת: כל החומר', 'סיכום מלא של מבוא לתקשורת, שיעורים 1 עד 12: שלוש המסורות, שימושים וסיפוקים, סדר יום, הבניית המציאות, ספירלת השתיקה, מקלוהן, מאירוביץ והגמוניה.'),
 'mavo/summary-2/': ('ספירלת השתיקה ופער הידע: סיכום שיעור 7', 'ספירלת השתיקה: הפחד להיות במיעוט ואיך נוצר מצג שווא של רוב. פער הידע: מאיפה בא הפער, ולמה מידע לא מצמצם אותו מעצמו.'),
 'mavo/lesson-9/': ('גישות פונקציונליות ומחקרי קהל: סיכום שיעור 9', 'הגישה הפונקציונלית בתקשורת: החברה כמו גוף האדם, צורך, מבנה, תפקיד ותפקוד, תפקידי התקשורת, הדוגמה של הקורונה ומחקרי קהל.'),
 'mavo/lesson-10/': ('דטרמיניזם טכנולוגי, מקלוהן, איניס ומאירוביץ: סיכום שיעור 10', 'גישות טכנולוגיות בתקשורת: דטרמיניזם טכנולוגי, מקלוהן והמדיום הוא המסר, איניס על זמן ומרחב, ומאירוביץ על הטלוויזיה מול הספר.'),
 'mavo/lesson-11/': ('מאירוביץ, פוסטמן והגישות הביקורתיות: סיכום שיעור 11', 'מאירוביץ על קוד הנגישות ועל טלוויזיה ופוליטיקה, מדיום חם וקר, הסמארטפון בטירונות, פוסטמן והילדות, ופתיחה לגישות הביקורתיות.'),
 'mavo/lesson-12/': ('ניאו-מרקסיזם, גרמשי ואסכולת ההגמוניה: סיכום שיעור 12', 'למה המהפכה של מרקס לא באה: הניאו-מרקסיסטים, אסכולת ההגמוניה, גרמשי ואידיאולוגיה שלטת, והחלום האמריקאי.'),
 'mavo/examples/': ('תיאוריות תקשורת בדוגמאות: כל נושא בדוגמה', 'כל נושא בקורס מבוא לתקשורת מוסבר דרך דוגמה, עם דוגמאות קשות לתרגול ותשובות.'),
 'mavo/timeline/': ('ציר זמן: חוקרים ואסכולות בתקשורת', None),
 'mavo/learn/': ('שלוש המסורות, צעד אחר צעד', 'לימוד בשלבים של מבוא לתקשורת: שלוש המסורות של מחקרי ההשפעה, עם שאלות ותרגול בכל פרק.'),
 'mavo/memory/': ('משחק זיכרון: חוקרים ומחקרים', 'משחק זיכרון לקורס מבוא לתקשורת: מתאימים בין חוקר למחקר לפני המבחן.'),
 'mavo/drill/': ('שאלות אמריקאיות ותרגול למבחן', 'מאגר שאלות לתרגול לקראת המבחן במבוא לתקשורת.'),
 'psych/summary/': ('סיכום פסיכולוגיה של התקשורת: הקורס המלא', 'סיכום מלא של פסיכולוגיה של התקשורת, שיעורים 1 עד 9: אש ומילגרם, שימושים וסיפוקים, טיפוח, שכנוע, עמדות, דיסוננס, העצמי וסייברפסיכולוגיה.'),
 'psych/lesson-1/': ('אש, מילגרם, זימברדו ושימושים וסיפוקים: סיכום שיעור 1', 'ניסוי אש, ניסוי מילגרם, ניסוי הכלא של זימברדו, אפקט הצופה מהצד, וגישת השימושים והסיפוקים עם חמשת סוגי הצרכים.'),
 'psych/lesson-2/': ('מאסלו, ניהול מצב רוח ותיאוריית הטיפוח: סיכום שיעור 2', 'פירמידת הצרכים של מאסלו, ניהול מצב הרוח, תיאוריית הטיפוח, מהי עמדה, ושלוש הדרגות: התרצות, הזדהות והפנמה.'),
 'psych/lesson-3/': ('שכנוע: מקור המסר ותוכן המסר, סיכום שיעור 3', 'מי משכנע ומה אומרים: אמינות, מומחיות ואטרקטיביות, היגיון מול רגש, הפחדה, פער עמדות, מסר חד-צדדי ודו-צדדי, גניבת הרעם ומסגור.'),
 'psych/lesson-4/': ('שכנוע: ראשוניות, ערוץ וקהל היעד, סיכום שיעור 4', 'מתי, איך ולמי משכנעים: ראשוניות ואחרוניות, ערוץ התקשורת, העמדה כעוגן, אפקט הבומרנג והשפעת הגיל.'),
 'psych/lesson-5/': ('תחבולות שכנוע ודיסוננס קוגניטיבי: סיכום שיעור 5', 'הצורך לחשוב ולנתח, תחבולות שכנוע, התנגדות לשכנוע, מודל ABC של עמדות ודיסוננס קוגניטיבי.'),
 'psych/lesson-6/': ('עמדות והתנהגות, ואיך מודדים עמדות: סיכום שיעור 6', 'מתי עמדות מנבאות התנהגות, תיאוריית ההתנהגות המתוכננת, מבחן האסוציאציות המרומזות (IAT), סקירות מוחיות ונוירומרקטינג.'),
 'psych/lesson-6/full/': ('עמדות והתנהגות ומדידת עמדות: סיכום מורחב, שיעור 6', None),
 'psych/lesson-7/': ('העצמי החברתי, השוואה חברתית וניטור עצמי: סיכום שיעור 7', 'העצמי החברתי: מורכבות העצמי, פערי העצמי, מודעות עצמית, הערכה עצמית וחוללות, השוואה חברתית ופייסבוק וניטור עצמי.'),
 'psych/lesson-8/': ('למידה חברתית, אלימות בטלוויזיה ויחסים פארה-חברתיים: סיכום שיעור 8', 'היבטים פסיכולוגיים של צפייה בטלוויזיה: למידה חברתית, עוררות, קתרזיס, אלימות וסיבתיות, מגדר בפרסומות ויחסים פארה-חברתיים.'),
 'psych/lesson-9/': ('פסיכולוגיה קיברנטית וניהול רושם ברשת: סיכום שיעור 9', 'פסיכולוגיה קיברנטית: ניהול רושם ברשת, עריצות הסמארטפון, טיפול נפשי מקוון ובינה מלאכותית בטיפול נפשי.'),
 'psych/timeline/': ('ציר זמן: ניסויים, חוקרים ותיאוריות', None),
 'psych/videos/': ('סרטוני הסבר קצרים', None),
 'psych/learn/': ('לימוד צעד אחר צעד', 'לימוד בשלבים של פסיכולוגיה של התקשורת, עם שאלות ותרגול בכל פרק.'),
 'psych/practice/': ('שאלות אמריקאיות ותרגול למבחן', 'מאגר שאלות לתרגול לקראת המבחן בפסיכולוגיה של התקשורת.'),
 'digital/summary/': ('סיכום תרבות דיגיטלית: הקורס המלא', 'סיכום מלא של תרבות דיגיטלית: היסטוריית הרשת, דטרמיניזם טכנולוגי, מקלוהן, ויקיפדיה, הזנב הארוך, חוכמת ההמונים, בינה מלאכותית וטרקל.'),
 'digital/lesson-8/': ('ויקיפדיה ושיתופיות: סיכום שיעור 8', 'איך נולדה ויקיפדיה ואיך היא עובדת: עריכה ופיקוח, אמינות, שינוי האוטוריטות, ולמה אנשים תורמים בחינם.'),
 'digital/lesson-9/': ('ויקיפדיה וסייברפסיכולוגיה, מרגלית: סיכום שיעור 9', 'המשך ויקיפדיה, כלל 1-9-90 ובנקלר, וסייברפסיכולוגיה לפי לירז מרגלית: למה אנחנו תלויים בוויז, בפייסבוק ובאיביי.'),
 'digital/lesson-10/': ('ווב 2.0, פארטו, המנצח לוקח הכול וחוק מטקלף: סיכום שיעור 10', 'בולבי ופירמידת הצרכים, הלייק, FOMO ונומופוביה, ויחסי כוחות ברשת: ווב 2.0, פארטו, צזנה, המנצח לוקח הכול וחוק מטקלף.'),
 'digital/lesson-10-short/': ('מרגלית ויחסי כוחות ברשת: שיעור 10 בקצרה', None),
 'digital/lesson-11/': ('הזנב הארוך וחוכמת ההמונים: סיכום שיעור 11', 'הזנב הארוך של כריס אנדרסון וחוכמת ההמונים של ג׳יימס סורוביצקי: למה שירים ישנים חוזרים, ומתי קהל חכם יותר ממומחה.'),
 'digital/lesson-11-short/': ('הזנב הארוך וחוכמת ההמונים: שיעור 11 בקצרה', 'גרסה מקוצרת של שיעור 11: הזנב הארוך של כריס אנדרסון, חוכמת ההמונים של סורוביצקי והשלמת “המנצח לוקח הכול”.'),
 'digital/lesson-12/': ('ילדות דיגיטלית, ילידים ומהגרים דיגיטליים: סיכום שיעור 12', 'ילדות בעידן הדיגיטלי לפי רונית קמפף: ילידים ומהגרים דיגיטליים, פרטיות ציבורית, פאניקה מוסרית, תיווך הורי וחוזה משפחתי חדש.'),
 'digital/lesson-12-short/': ('ילדות דיגיטלית: שיעור 12 בקצרה', 'גרסה מקוצרת של שיעור 12: ילידים ומהגרים דיגיטליים, היפוך תפקידים, פרטיות ציבורית ופאניקה מוסרית.'),
 'digital/margalit/': ('לירז מרגלית, עיצוב התודעה: סיכום פרקים 4–6', 'סיכום עיצוב התודעה של לירז מרגלית, פרקים 4–6: תלות רגשית באפליקציות, בולבי, פירמידת הצרכים הדיגיטליים והנדסת התמכרות.'),
 'digital/glossary/': ('מילון מושגים בתרבות דיגיטלית, מא׳ עד ת׳', 'מילון מושגים, חוקרים ותיאוריות בקורס תרבות דיגיטלית, מסודר לפי האל״ף-בי״ת.'),
 'digital/luddites/': ('מי היו הלודיטים: סיכום', 'מי היו הלודיטים, ואיך הסיפור שלהם מתחבר לדיון בטכנולוגיה וחברה בקורס תרבות דיגיטלית.'),
 'digital/extras/': ('פרטים שוליים ומספרים שכדאי להכיר', 'פרטים משלימים לכל נושאי הקורס תרבות דיגיטלית: היסטוריית הרשת, טכנולוגיה וחברה, שיתוף פעולה, בינה מלאכותית וטרקל.'),
 'digital/readings/': ('סיכומי קריאות החובה והרשות', None),
 'digital/learn/': ('לימוד צעד אחר צעד', 'לימוד בשלבים של תרבות דיגיטלית, עם שאלות ותרגול בכל פרק.'),
 'digital/timeline/': ('ציר זמן: האינטרנט, הבינה המלאכותית וההוגים', None),
 'digital/practice/': ('שאלות אמריקאיות ותרגול למבחן', 'מאגר שאלות לתרגול לקראת המבחן בתרבות דיגיטלית.'),
 'digital/cards/': ('כרטיסיות לחזרה', 'כרטיסיות לחזרה ולתרגול של מושגי הקורס תרבות דיגיטלית, לפי נושאים.'),
 'digital/exam-a/': ('מבחן לתרגול א׳', 'מבחן תרגול מלא בתרבות דיגיטלית, גרסה א׳.'),
 'digital/exam-b/': ('מבחן לתרגול ב׳', 'מבחן תרגול מלא בתרבות דיגיטלית, גרסה ב׳.'),
 'ktiva/summary/': ('סיכום כתיבה מדעית: הקורס המלא', 'סיכום מלא של כתיבה מדעית: מאפייני הידע המדעי, מודל לאסוול, שאלת מחקר, משתנים, המשגה, קריאת מאמר, פרפרזה ו-APA.'),
 'ktiva/explained/': ('כתיבה מדעית מוסברת בפשטות: הסיכום המוסבר', 'כל החומר של כתיבה מדעית בהסבר פשוט: ידע מדעי, מודל לאסוול, משתנים, מקורות, פרפרזה, יושרה אקדמית ו-APA.'),
 'ktiva/lessons/': ('סיכום לפי שיעורים 1 עד 7', None),
 'ktiva/videos/': ('סוגי פרסום, שיפוט עמיתים, APA ופרפרזה: סיכום המפגשים המקוונים', None),
 'ktiva/learn/': ('לימוד צעד אחר צעד', 'לימוד בשלבים של כתיבה מדעית, עם שאלות ותרגול בכל פרק.'),
 'ktiva/quiz/': ('שאלות אמריקאיות ותרגול למבחן', 'מאגר שאלות לתרגול לקראת המבחן בכתיבה מדעית.'),
 'media/lesson-0/': ('שיעור הכנה: הסדנה והפרויקט', 'שיעור ההכנה של סדנת עיתונאות וכתיבה למדיה: מה לומדים, העיתון הדיגיטלי שלי ושימוש ב-AI.'),
 'media/lesson-1/': ('כתיבה לפרסום, מבוא: סיכום שיעור 1', 'מה הופך טקסט לטקסט שאפשר לפרסם: ארבעה סוגי כתיבה, מה מייחד כתיבה עיתונאית, עקרונות היסוד ושלושת השערים.'),
 'media/lesson-2/': ('איך כותבים כותרת ופתיח: סיכום שיעור 2', 'כותרת ראשית מול כותרת משנה, למה נושא איננו סיפור, איך כותבים פתיח, וטעויות נפוצות.'),
 'media/lesson-3/': ('ידיעה חדשותית והפירמידה ההפוכה: סיכום שיעור 3', 'איך כותבים ידיעה חדשותית: המבנה, הפירמידה ההפוכה, טעויות נפוצות ואיך נראית ידיעה אמיתית.'),
 'media/lesson-4/': ('איך כותבים כתבה מגזינית: סיכום שיעור 4', 'מחדשות לסיפור: מה זה סיפור, הפתיח המגזיני, מבנה הכתבה וטעויות נפוצות.'),
 'media/lesson-5/': ('כתיבה לפלטפורמות שונות: סיכום שיעור 5', 'אותו סיפור בכתיבה אחרת: חדשות מול מגזין, מהכתבה לפוסט, ומה בודקים לפני שמתאימים לפלטפורמה.'),
 'media/lesson-6/': ('קול אישי בכתיבה: סיכום שיעור 6', 'מה זה קול אישי בכתיבה, מה הוא איננו, ומה בינה מלאכותית יודעת ולא יודעת לעשות במקומנו.'),
 'media/lesson-7/': ('כתיבה מבוססת תחקיר: סיכום שיעור 7', 'תחקיר בסיסי לכתבה: מה הוא נותן, סוגי מקורות, למה מקור אחד לא מספיק, וטעויות נפוצות.'),
 'media/lesson-9/': ('עריכת טקסט: סיכום שיעור 9', 'איך עורכים טקסט: על מה הוא באמת, מה לקצץ, האם הסדר נכון, פתיח וסיום, ועריכה עם AI.'),
 'media/lesson-10/': ('אמינות ואתיקה בעיתונאות: סיכום שיעור 10', 'איך מספרים סיפור בלי לאבד אמינות: טעויות נפוצות, לחרטט בביטחון, ומה בודקים לפני פרסום.'),
 'media/lesson-11/': ('כתיבה לסושיאל ולאינסטגרם: סיכום שיעור 11', 'איך מתאימים תוכן לרשתות בלי לאבד עומק: מה משתנה באינסטגרם, פורמטים, אורך ופתיחה, וויזואליה.'),
 'photo/lesson-1/': ('פריים, גדלי שוטים וזוויות צילום: סיכום שיעור 1', 'מושגי יסוד בצילום ובקולנוע: מהו צילום, פריים, שוט, גדלי שוטים וזוויות צילום.'),
 'photo/lesson-2/': ('המצלמה, אורך מוקד וקצב פריימים: סיכום שיעור 2', 'הכרות עם המצלמה: מהקאמרה אובסקורה לחיישן, רזולוציות, קצב פריימים, אורך מוקד וזום, והצבת חצובה.'),
 'photo/lesson-3/': ('תנועות מצלמה, פאן, טילט, דולי וקריין: סיכום שיעור 3', 'למה מניעים את המצלמה, ומה ההבדל בין סטטי, פאן, טילט, דולי וקריין.'),
 'photo/lesson-4/': ('קומפוזיציה, חוק השלישים וצילום ראיון: סיכום שיעור 4', 'קומפוזיציה: נושא ורקע, מה מושך את העין, קווים מובילים וחוק השלישים, צילום ראיון, מרחב מבט ומרחב ראש.'),
 'photo/lesson-5/': ('פוקוס ועומק שדה: סיכום שיעור 5', 'מה זה פוקוס, סוגי פוקוס בקולנוע ובטלוויזיה, מה משפיע על עומק השדה, ו-Focus Peaking.'),
 'photo/lesson-6/': ('משולש החשיפה, ISO, תריס וצמצם: סיכום שיעור 6', 'משולש הזהב של החשיפה: ISO, מהירות תריס, חוק ה-180, מפתח צמצם, סוגי חשיפה, זברה ופילטר ND.'),
 'photo/lesson-7/': ('איזון לובן, סולם קלווין ועומק שדה: סיכום שיעור 7', 'רענון על חשיפה ועומק שדה, בוקה, גלגל הצבעים, איזון לובן, סולם קלווין וכיוונון במצלמה.'),
}
# links between pages that cover connected topics: path -> [(path, text)]
P = {'uses': ('psych/lesson-1/', 'שימושים וסיפוקים'), 'cult': ('psych/lesson-2/', 'מאסלו ותיאוריית הטיפוח'), 'pers1': ('psych/lesson-3/', 'שכנוע: מקור המסר ותוכנו'),
     'diss': ('psych/lesson-5/', 'תחבולות שכנוע ודיסוננס קוגניטיבי'), 'att': ('psych/lesson-6/', 'עמדות והתנהגות'), 'self': ('psych/lesson-7/', 'העצמי וההשוואה החברתית'),
     'tv': ('psych/lesson-8/', 'למידה חברתית ואלימות בטלוויזיה'), 'cyber': ('psych/lesson-9/', 'פסיכולוגיה קיברנטית'), 'spiral': ('mavo/summary-2/', 'ספירלת השתיקה ופער הידע'),
     'aud': ('mavo/lesson-9/', 'גישות פונקציונליות ומחקרי קהל'), 'mcl': ('mavo/lesson-10/', 'מקלוהן ודטרמיניזם טכנולוגי'), 'mey': ('mavo/lesson-11/', 'מאירוביץ, פוסטמן ומרקס'), 'heg': ('mavo/lesson-12/', 'ניאו-מרקסיזם והגמוניה'), 'mavo': ('mavo/summary/', 'סיכום מבוא לתקשורת'),
     'wiki': ('digital/lesson-8/', 'ויקיפדיה ושיתופיות'), 'wiki2': ('digital/lesson-9/', 'סייברפסיכולוגיה ומרגלית'), 'power': ('digital/lesson-10/', 'המנצח לוקח הכול וחוק מטקלף'), 'tail': ('digital/lesson-11/', 'הזנב הארוך וחוכמת ההמונים'),
     'marg': ('digital/margalit/', 'מרגלית, עיצוב התודעה'), 'turk': ('digital/readings/opt-turkle/', 'טורקל, הבריחה מהשיחה'), 'para': ('digital/readings/03/', 'פישר: טכנולוגיה וחברה'), 'flew': ('digital/readings/02/', 'פלו: גישות למדיה חדשים'),
     'digi': ('digital/summary/', 'סיכום תרבות דיגיטלית'), 'psy': ('psych/summary/', 'סיכום פסיכולוגיה של התקשורת'), 'kt': ('ktiva/summary/', 'סיכום כתיבה מדעית'),
     'inv': ('media/lesson-7/', 'כתיבה מבוססת תחקיר'), 'eth': ('media/lesson-10/', 'אמינות ואתיקה'), 'head': ('media/lesson-2/', 'כותרת ופתיח'), 'news': ('media/lesson-3/', 'ידיעה חדשותית'), 'mag': ('media/lesson-4/', 'כתבה מגזינית'),
     'plat': ('media/lesson-5/', 'כתיבה לפלטפורמות'), 'soc': ('media/lesson-11/', 'כתיבה לסושיאל'), 'voice': ('media/lesson-6/', 'קול אישי'), 'edit': ('media/lesson-9/', 'עריכת טקסט'),
     'ph1': ('photo/lesson-1/', 'גדלי שוטים וזוויות'), 'ph2': ('photo/lesson-2/', 'המצלמה ואורך מוקד'), 'ph3': ('photo/lesson-3/', 'תנועות מצלמה'), 'ph4': ('photo/lesson-4/', 'קומפוזיציה וצילום ראיון'), 'ph5': ('photo/lesson-5/', 'פוקוס ועומק שדה'), 'ph6': ('photo/lesson-6/', 'ISO, תריס וצמצם'), 'ph7': ('photo/lesson-7/', 'איזון לובן'),
     'r7': ('digital/readings/07/', 'אייזקסון: המצאת הוויקי'), 'r10': ('digital/readings/10/', 'אנדרסון, הזנב הארוך'), 'r11': ('digital/readings/11/', 'סורוביצקי, חוכמת ההמונים'), 'r12': ('digital/readings/12/', 'מודריק וקמפף, ילדות בעידן הדיגיטלי'), 'child': ('digital/lesson-12/', 'שיעור 12: ילדות דיגיטלית'), 'r9': ('digital/readings/09/', 'צזנה, השולטים בעתיד'), 'raf': ('digital/readings/opt-rafaeli-ariel/', 'למה תורמים לוויקיפדיה')}
REL = {'psych/lesson-1/': 'aud cult psy', 'psych/lesson-2/': 'uses marg pers1 mavo', 'psych/lesson-3/': 'diss att psy', 'psych/lesson-4/': 'pers1 diss att', 'psych/lesson-5/': 'pers1 att psy',
 'psych/lesson-6/': 'diss pers1 self', 'psych/lesson-7/': 'cyber marg psy', 'psych/lesson-8/': 'cult mey psy', 'psych/lesson-9/': 'wiki2 turk marg self', 'psych/summary/': 'mavo digi uses cyber',
 'mavo/summary/': 'spiral mcl aud uses psy', 'mavo/summary-2/': 'aud mcl mavo', 'mavo/lesson-9/': 'uses spiral mavo', 'mavo/lesson-10/': 'mey para flew mavo', 'mavo/lesson-11/': 'heg mcl tv mavo', 'mavo/lesson-12/': 'mey spiral mavo', 'mavo/examples/': 'mavo spiral mcl',
 'digital/summary/': 'tail wiki power mcl', 'digital/lesson-8/': 'wiki2 r7 raf', 'digital/lesson-9/': 'wiki marg cyber', 'digital/lesson-10/': 'marg r9 tail', 'digital/lesson-11/': 'r10 r11 power', 'digital/lesson-12/': 'r12 turk marg', 'digital/readings/12/': 'child turk', 'digital/margalit/': 'wiki2 cyber cult',
 'digital/readings/02/': 'mcl para digi', 'digital/readings/03/': 'mcl flew digi', 'digital/readings/07/': 'wiki raf', 'digital/readings/09/': 'power digi', 'digital/readings/10/': 'tail r11', 'digital/readings/11/': 'tail r10', 'digital/readings/opt-rafaeli-ariel/': 'wiki r7', 'digital/readings/opt-turkle/': 'cyber wiki2 digi', 'digital/luddites/': 'para mcl digi',
 'ktiva/summary/': 'inv mavo', 'ktiva/explained/': 'kt inv', 'ktiva/lessons/': 'kt inv', 'ktiva/videos/': 'kt eth',
 'media/lesson-1/': 'head news plat', 'media/lesson-2/': 'news mag edit', 'media/lesson-3/': 'head mag inv', 'media/lesson-4/': 'news voice inv', 'media/lesson-5/': 'soc mag', 'media/lesson-6/': 'mag edit', 'media/lesson-7/': 'eth news kt', 'media/lesson-9/': 'head voice', 'media/lesson-10/': 'inv edit', 'media/lesson-11/': 'plat head',
 'photo/lesson-1/': 'ph3 ph4', 'photo/lesson-2/': 'ph1 ph6', 'photo/lesson-3/': 'ph1 ph4', 'photo/lesson-4/': 'ph1 ph5', 'photo/lesson-5/': 'ph6 ph7', 'photo/lesson-6/': 'ph5 ph7', 'photo/lesson-7/': 'ph6 ph5'}

esc = lambda s: html.escape(html.unescape(s), quote=True)
def one(p, s):
    m = re.search(p, s, re.S); return html.unescape(m[1]) if m else ''
seen, urls = {}, []
for f in sorted(glob.glob('**/*.html', recursive=True)):
    path = f[:-10] if f.endswith('index.html') else f
    if path in ('sheket/',) : continue
    s = open(f, encoding='utf8').read()
    if 'http-equiv="refresh"' in s: continue
    course = C.get(path.split('/')[0]); hub = path.count('/') == 1
    title, desc = one(r'<title>(.*?)</title>', s), one(r'<meta name="description" content="(.*?)"', s)
    if path in PAGES:
        t, d = PAGES[path]; desc = d or desc
        title = t if path == '' else f'{t} · {SITE}' if hub else f'{t} · {course}'
        # pages that carry the site name too; full summaries already name the course
        if path in BRAND: title = f'{t} · {SITE}' if course in t else f'{t} · {course} · {SITE}'
    elif path.startswith('digital/readings/') and 'סיכומי קריאה' in title:
        t = re.sub(r'^קריאת (חובה \d+|רשות): ', '', title.split(' · ')[0]); title = f'{t}: סיכום קריאה · {course}'
    elif path not in SKIP and path.strip('/') not in CONCEPTS and not path.startswith(('about/', 'ask/', 'luz/', 'digital/readings/')): print('NOT IN PAGES', path)
    title = re.sub(r'חדר הלימוד(?! של אביחי)', SITE, title)
    # hand-written sharing tags on the home and course pages
    s = re.sub(r'(<meta (?:property|name)="(?:og:site_name|og:title|twitter:title|og:image:alt|twitter:image:alt)" content=")([^"]*)', lambda m: m[1] + re.sub(r'חדר הלימוד(?! של אביחי)', SITE, m[2]), s)
    url = BASE + path
    # title and description
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{html.escape(title, quote=False)}</title>', s, count=1, flags=re.S)
    if desc:
        tag = f'<meta name="description" content="{esc(desc)}">'
        s = re.sub(r'<meta name="description" content=".*?">', lambda m: tag, s, count=1, flags=re.S) if '<meta name="description"' in s else s.replace('</title>', '</title>' + tag, 1)
    # generated head block
    s = re.sub(r'\n?<!--seo-->.*?<!--/seo-->', '', s, flags=re.S)
    b = []
    if 'rel="canonical"' not in s: b.append(f'<link rel="canonical" href="{url}">')
    if 'property="og:title"' not in s:
        b += ['<meta property="og:type" content="article">', '<meta property="og:locale" content="he_IL">', f'<meta property="og:site_name" content="{SITE}">',
              f'<meta property="og:title" content="{esc(title)}">', f'<meta property="og:url" content="{url}">', f'<meta property="og:image" content="{BASE}assets/og-image.png">', '<meta name="twitter:card" content="summary_large_image">']
        if desc: b.append(f'<meta property="og:description" content="{esc(desc)}">')
    if path == '': ld = {'@type': 'WebSite', 'name': SITE, 'url': BASE, 'inLanguage': 'he', 'description': desc}
    elif course:
        items = [(SITE, BASE), (course, BASE + path.split('/')[0] + '/')] + ([] if hub else [(title.split(' · ')[0], url)])
        ld = {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate(items, 1)]}
    else: ld = None
    if ld: b.append('<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', **ld}, ensure_ascii=False).replace('</', '<\\/') + '</script>')
    s = s.replace('</head>', '\n<!--seo-->' + '\n'.join(b) + '<!--/seo--></head>', 1)
    # the page's visible title is its h1 (same class, same look)
    s = re.sub(r'(<header class="dochead".*?)<div class="t">(.*?)</div>', r'\1<h1 class="t">\2</h1>', s, count=1, flags=re.S)
    # related pages
    s = re.sub(r'<!--rel-->.*?<!--/rel-->', '', s, flags=re.S)
    if path in REL:
        up = '../' * path.count('/')
        links = ' · '.join(f'<a href="{up}{P[k][0]}">{P[k][1]}</a>' for k in REL[path].split())
        i = s.rindex('</main>')
        s = s[:i] + f'<!--rel--><nav class="rel" aria-label="נושאים קרובים" style="margin-top:28px"><style>@media print{{.rel{{display:none}}}}</style><strong>נושאים קרובים:</strong> {links}</nav><!--/rel-->' + s[i:]
    open(f, 'w', encoding='utf8').write(s)
    if path not in SKIP:
        urls.append(url)
        if title in seen: print('DUPLICATE TITLE', path, seen[title])
        seen[title] = path
        if not desc: print('NO DESCRIPTION', path)
urls.sort(key=lambda u: (u.count('/'), u))
open('sitemap.xml', 'w', encoding='utf8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
print(len(urls), 'pages in sitemap')
