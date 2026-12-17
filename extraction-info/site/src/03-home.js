
/* ============================ HOME ============================ */
LESSONS.push({
  id: 'home', icon: '🏠',
  title: ['Welcome — Extraction d\'information', 'مرحبًا — استخراج المعلومات'],
  short: ['Home', 'الرئيسية'],
  lead: ['A step-by-step course site for the module "Extraction d\'information" (NLP) — explained slowly, with examples, quizzes and exercises. No knowledge needed to start.',
         'موقع دروس خطوة بخطوة لمادة «استخراج المعلومات» (معالجة اللغة الطبيعية) — شرح بطيء مع أمثلة واختبارات وتمارين. لا تحتاج أي معرفة مسبقة للبدء.'],
  blocks: [
    H('What is this module about? (in one minute)', 'عن ماذا تتحدث هذه المادة؟ (في دقيقة)'),
    P('Computers are good with tables (Excel, databases). But the world is full of <b>plain text</b>: news, medical reports, emails. <b>Information extraction</b> means: <i>teach the computer to pick the useful facts out of plain text</i> — names, dates, scores, drug doses… and put them in a clean structure.',
      'الحاسوب ممتاز مع الجداول (Excel وقواعد البيانات). لكن العالم مليء <b>بالنصوص العادية</b>: أخبار، تقارير طبية، رسائل. <b>استخراج المعلومات</b> يعني: <i>علّم الحاسوب أن يلتقط الحقائق المفيدة من النص العادي</i> — أسماء، تواريخ، نتائج، جرعات أدوية… ثم يضعها في بنية مرتبة.'),
    P('In this course you use a program called <b>UNITEX</b> (dictionaries + graphs) and the language <b>Python</b> (scripts, regular expressions) to do it.',
      'في هذه المادة تستعمل برنامج <b>UNITEX</b> (قواميس + رسوم) ولغة <b>Python</b> (سكربتات وتعابير نمطية) للقيام بذلك.'),
    H('The 8 courses', 'الدروس الثمانية'),
    CARDS(
      { i: '🧠', href: '#ch1', t: ['Course 1 — What is NLP / extraction?', 'الدرس 1 — ما هي المعالجة واستخراج المعلومات؟'], d: ['NLP, named entities, uses, platforms, installing UNITEX.', 'NLP، الكيانات المسمّاة، الاستعمالات، المنصات، تثبيت UNITEX.'] },
      { i: '🖥️', href: '#ch2', t: ['Course 2 — First steps in UNITEX', 'الدرس 2 — الخطوات الأولى في UNITEX'], d: ['Folders, opening a text, preprocessing, files created. Exercises 1–2.', 'المجلدات، فتح نص، المعالجة المسبقة، الملفات الناتجة. تمرينان 1–2.'] },
      { i: '🔡', href: '#ch3', t: ['Course 3 — Encodings & BOM', 'الدرس 3 — الترميز و BOM'], d: ['ASCII, Windows-1252, Latin-1, UTF-8, UTF-16, bytes. Live byte viewer. Exercises 1–4.', 'ASCII وWindows-1252 وLatin-1 وUTF-8 وUTF-16 والبايتات. عارض بايتات حي. تمارين 1–4.'] },
      { i: '📚', href: '#ch4', t: ['Course 4 — DELA dictionaries & lexical masks', 'الدرس 4 — قواميس DELA والأقنعة المعجمية'], d: ['DELAF format, &lt;N+z1&gt;, negation, union, star, filters. Live mask tester.', 'صيغة DELAF و&lt;N+z1&gt; والنفي والاتحاد والنجمة والمرشحات. مجرّب أقنعة حي.'] },
      { i: '🕸️', href: '#ch5', t: ['Course 5 — Extraction graphs', 'الدرس 5 — رسوم الاستخراج'], d: ['Boxes, case, concordance, calling a dictionary, subgraphs, loops, the dates exercise.', 'الصناديق، حالة الأحرف، concordance، استدعاء قاموس، الرسوم الفرعية، الحلقات، تمرين التواريخ.'] },
      { i: '🔁', href: '#ch6', t: ['Course 6 — Outputs, inflection, variables', 'الدرس 6 — المخرجات والتصريف والمتغيرات'], d: ['Transducers, Merge vs Replace, DELAS inflection, input/output variables.', 'المحوّلات، Merge مقابل Replace، تصريف DELAS، متغيرات الإدخال والإخراج.'] },
      { i: '🧭', href: '#ch7', t: ['Course 7 — Contexts', 'الدرس 7 — السياقات'], d: ['Right/left context, negative context, nested contexts. Exercises 1–10 explained.', 'السياق الأيمن/الأيسر، السياق السالب، السياقات المتداخلة. تمارين 1–10 مشروحة.'] },
      { i: '🐍', href: '#ch8', t: ['Course 8 — Python + UNITEX, medical corpus', 'الدرس 8 — Python + UNITEX، المدوّنة الطبية'], d: ['Launching UNITEX from scripts, extracting drug names, and the graded posologie assignment — tested on your real corpus.', 'تشغيل UNITEX من سكربت، استخراج أسماء الأدوية، وواجب posologie — مجرّب على مدوّنتك الحقيقية.'] },
      { i: '🎯', href: '#practice', t: ['Practice & revision quiz', 'تدريب واختبار مراجعة'], d: ['Mixed questions from all courses.', 'أسئلة متنوعة من كل الدروس.'] },
      { i: '📖', href: '#glossary', t: ['Glossary', 'المسرد'], d: ['Every term in simple words.', 'كل مصطلح بكلمات بسيطة.'] }
    ),
    H('How to use this site', 'كيف تستعمل الموقع'),
    UL(
      ['Go in order: 1 → 8. Each lesson starts from zero and builds on the previous one.', 'اتبع الترتيب: 1 ← 8. كل درس يبدأ من الصفر ويبني على السابق.'],
      ['Read the <b>"like I\'m five"</b> boxes first, then the details.', 'اقرأ أولًا صناديق <b>«بتبسيط شديد»</b> ثم التفاصيل.'],
      ['Try the live tools (byte viewer, mask tester, posologie tester) — playing is the fastest way to understand.', 'جرّب الأدوات الحية (عارض البايتات، مجرّب الأقنعة، مجرّب posologie) — اللعب أسرع طريقة للفهم.'],
      ['Answer the quiz at the end of every lesson. Your answers are saved in your browser.', 'أجب عن اختبار نهاية كل درس. تُحفظ إجاباتك في متصفحك.']
    ),
    NOTE('info', '<b>Honest note about the sources.</b> The teacher\'s slides are mostly screenshots of the UNITEX window. I read all the text, the exercise statements and the data files (<code>corpus-medical.txt</code>, <code>80jours_exercice2.txt</code>, the encoding examples). Where a slide only showed a picture of a graph, I explain what the graph does in words and give the equivalent Python or regular expression. Everything marked <b>tested</b> was run on real files.',
         '<b>ملاحظة صريحة عن المصادر.</b> شرائح الأستاذ هي في معظمها لقطات شاشة لنافذة UNITEX. قرأت كل النصوص وصياغات التمارين وملفات البيانات (<code>corpus-medical.txt</code> و<code>80jours_exercice2.txt</code> وأمثلة الترميز). وحيث اكتفت الشريحة بصورة رسم بياني شرحتُ وظيفته بالكلمات وأعطيت ما يعادله في Python أو تعبيرًا نمطيًا. وكل ما كُتب عليه <b>مُجرَّب</b> شُغّل على ملفات حقيقية.'),
    NOTE('warn', 'Your graded assignment (<code>posologie.grf</code> + <code>concord.html</code>) had a deadline on <b>27 November</b>. Lesson 8 still explains it fully, because the same ideas can come back in the exam.',
         'واجبك المقيَّم (<code>posologie.grf</code> + <code>concord.html</code>) كان موعده <b>27 نوفمبر</b>. الدرس 8 يشرحه كاملًا مع ذلك، لأن الأفكار نفسها قد تعود في الامتحان.')
  ]
});
