
/* ============================ PRACTICE ============================ */
LESSONS.push({
  id: 'practice', icon: '🎯',
  title: ['Practice — revision quiz and exam-style exercises', 'تدريب — اختبار مراجعة وتمارين بأسلوب الامتحان'],
  short: ['Practice', 'تدريب'],
  lead: ['Mixed questions from the 8 courses. Answer without looking back; then read the explanation.',
         'أسئلة متنوعة من الدروس الثمانية. أجب دون الرجوع ثم اقرأ الشرح.'],
  blocks: [
    H('Quiz 1 — concepts', 'الاختبار 1 — مفاهيم'),
    QUIZ(['Concepts from all courses', 'مفاهيم من كل الدروس'],
      Q('mcq', ['Which statement is correct?', 'أي عبارة صحيحة؟'], [['DELAF = lemma + inflection graph name', 'DELAF = لِمّة + اسم رسم التصريف'], ['DELAS = list of inflected forms', 'DELAS = قائمة صيغ مصرّفة'], ['DELAF holds inflected forms with their information', 'DELAF يحوي صيغًا مصرّفة مع معلوماتها'], ['A DELAF has no grammatical codes', 'DELAF لا يحوي رموزًا نحوية']], 2, ['DELAF = inflected forms. DELAS = lemma + recipe.', 'DELAF = صيغ مصرّفة. DELAS = لِمّة + وصفة.']),
      Q('mcq', ['Where does UNITEX save the file concord.html?', 'أين يحفظ UNITEX الملف concord.html؟'], [['in the Graphs folder', 'في مجلد Graphs'], ['in the text\'s _snt folder', 'في مجلد _snt الخاص بالنص'], ['on the Desktop', 'على سطح المكتب'], ['in the App folder', 'في مجلد App']], 1, ['For 80jours.txt: 80jours_snt.', 'لـ 80jours.txt: ‏80jours_snt.']),
      Q('mcq', ['Which tool lets a graph <i>produce</i> a transformed text?', 'أي أداة تتيح للرسم <i>إنتاج</i> نص محوَّل؟'], [['outputs after "/" (transducer)', 'المخرجات بعد «/» (transducer)'], ['Norm.txt', 'Norm.txt'], ['tok_by_freq', 'tok_by_freq'], ['the BOM', 'الـ BOM']], 0, ['Outputs make a transducer.', 'المخرجات تصنع المحوّل.']),
      Q('mcq', ['A file starts with <code>EF BB BF</code>. Its encoding is…', 'ملف يبدأ بـ <code>EF BB BF</code>. ترميزه…'], [['UTF-8 with BOM', 'UTF-8 مع BOM'], ['UTF-16 BE', 'UTF-16 BE'], ['UTF-16 LE', 'UTF-16 LE'], ['ANSI', 'ANSI']], 0, ['Three bytes = UTF-8 BOM.', 'ثلاث بايتات = BOM لـ UTF-8.']),
      Q('mcq', ['What is the size of "ça" in UTF-8 without BOM? (ç = C3 A7)', 'ما حجم «ça» بـ UTF-8 بدون BOM؟ (ç = C3 A7)'], [['2 bytes', '2 بايت'], ['3 bytes', '3 بايتات'], ['4 bytes', '4 بايتات'], ['6 bytes', '6 بايتات']], 1, ['ç = 2 bytes, a = 1 byte.', 'ç = بايتان وa = بايت.']),
      Q('mcq', ['The slide "Windows-1252 (ANSI) → UTF-16LE BOM" shows that "école" goes from 5 bytes to…', 'شريحة «Windows-1252 ← UTF-16LE BOM» تُظهر أن «école» ينتقل من 5 بايتات إلى…'], [['6', '6'], ['9', '9'], ['12', '12'], ['10', '10']], 2, ['2 BOM + 10 = 12.', '2 BOM + 10 = 12.'])
    ),
    H('Quiz 2 — read the pattern', 'الاختبار 2 — اقرأ النمط'),
    NOTE('tip', 'You can check every answer in the <b>mask tester</b> of Course 4.', 'يمكنك فحص كل جواب في <b>مجرّب الأقنعة</b> في الدرس 4.'),
    QUIZ(['What does each mask recognise?', 'ماذا يطابق كل قناع؟'],
      Q('out', ['<code>&lt;DET&gt; &lt;A&gt; homme</code> — which text matches?', '<code>&lt;DET&gt; &lt;A&gt; homme</code> — أي نص يطابق؟'], [['le petit homme', 'le petit homme'], ['le homme petit', 'le homme petit'], ['petit le homme', 'petit le homme'], ['homme', 'homme']], 0, ['Determiner, adjective, then the word "homme".', 'أداة تعريف ثم صفة ثم كلمة «homme».']),
      Q('out', ['<code>il fait très* froid</code> — which text does NOT match?', '<code>il fait très* froid</code> — أي نص لا يطابق؟'], [['il fait froid', 'il fait froid'], ['il fait très froid', 'il fait très froid'], ['il fait très très froid', 'il fait très très froid'], ['il fait chaud', 'il fait chaud']], 3, ['"chaud" is not "froid".', '«chaud» ليست «froid».']),
      Q('out', ['<code>(je+il) &lt;V&gt;</code> matches…', '<code>(je+il) &lt;V&gt;</code> يطابق…'], [['"je" or "il" followed by a verb', '«je» أو «il» يليه فعل'], ['"je" and "il" followed by a verb', '«je» و«il» يليهما فعل'], ['a verb only', 'فعلًا فقط'], ['nothing', 'لا شيء']], 0, ['"+" outside brackets = union (OR).', '«+» خارج القوسين = اتحاد (أو).']),
      Q('out', ['<code>&lt;!MOT&gt;</code> matches…', '<code>&lt;!MOT&gt;</code> يطابق…'], [['punctuation and numbers', 'علامات الترقيم والأرقام'], ['all words', 'كل الكلمات'], ['unknown words', 'الكلمات المجهولة'], ['nothing', 'لا شيء']], 0, ['Not made of letters.', 'ليست من حروف.']),
      Q('out', ['<code>&lt;&lt;^[aeiouy]{2,3}$&gt;&gt;</code> matches…', '<code>&lt;&lt;^[aeiouy]{2,3}$&gt;&gt;</code> يطابق…'], [['au, ai, eau, oui', 'au وai وeau وoui'], ['table', 'table'], ['école', 'école'], ['Paris', 'Paris']], 0, ['Only vowels, 2 or 3 letters.', 'حروف علة فقط، 2 أو 3 حروف.'])
    ),
    H('Quiz 3 — Python reflexes', 'الاختبار 3 — ردود فعل Python'),
    QUIZ(['Python and encodings', 'Python والترميزات'],
      Q('mcq', ['To read <code>80jours.txt</code> (UTF-16 LE BOM) you write…', 'لقراءة <code>80jours.txt</code> (UTF-16 LE BOM) تكتب…'], [['open(f, encoding="utf-16")', 'open(f, encoding="utf-16")'], ['open(f)', 'open(f)'], ['open(f, encoding="ascii")', 'open(f, encoding="ascii")'], ['open(f, encoding="utf-8")', 'open(f, encoding="utf-8")']], 0, ['"utf-16" reads the BOM and picks the byte order.', '«utf-16» يقرأ BOM ويختار ترتيب البايتات.']),
      Q('mcq', ['To write the result in UTF-8 <b>with</b> BOM:', 'لكتابة النتيجة بـ UTF-8 <b>مع</b> BOM:'], [['open(f,"w",encoding="utf-8")', 'open(f,"w",encoding="utf-8")'], ['open(f,"w",encoding="utf-8-sig")', 'open(f,"w",encoding="utf-8-sig")'], ['open(f,"w",encoding="utf-16-le")', 'open(f,"w",encoding="utf-16-le")'], ['open(f,"w",encoding="bom")', 'open(f,"w",encoding="bom")']], 1, ['utf-8-sig.', 'utf-8-sig.']),
      Q('mcq', ['Reading a UTF-8 file with <code>encoding="cp1252"</code> turns "é" into…', 'قراءة ملف UTF-8 بـ <code>encoding="cp1252"</code> تحوّل «é» إلى…'], [['Ã©', 'Ã©'], ['é', 'é'], ['?', '?'], ['nothing', 'لا شيء']], 0, ['C3 A9 read as two cp1252 characters.', 'C3 A9 تُقرأ كمحرفين في cp1252.']),
      Q('mcq', ['Why use <code>.replace("\\u00a0", " ")</code> on the medical corpus?', 'لماذا نستعمل <code>.replace("\\u00a0", " ")</code> على المدوّنة الطبية؟'], [['Non-breaking spaces would break patterns like "20 mg"', 'المسافات غير القابلة للكسر تكسر أنماطًا مثل «20 mg»'], ['To delete accents', 'لحذف الحروف المشكّلة'], ['To change the encoding', 'لتغيير الترميز'], ['It is required by Python', 'تتطلبه Python']], 0, ['"20 mg" often contains U+00A0 instead of a normal space.', '«20 mg» تحتوي غالبًا على U+00A0 بدل الفراغ العادي.'])
    ),
    H('Mini exam — write the answer yourself', 'امتحان مصغّر — اكتب الجواب بنفسك'),
    REVEAL(['Write the DELAF line for the feminine plural noun "pommes" (lemma pomme, semantic tag z1).', 'اكتب سطر DELAF للاسم المؤنث الجمع «pommes» (اللِّمّة pomme والوسم z1).'], ['<code>pommes,pomme.N+z1:fp</code>', '<code>pommes,pomme.N+z1:fp</code>']),
    REVEAL(['Which lexical mask recognises feminine singular adjectives or masculine plural ones?', 'أي قناع معجمي يطابق الصفات المؤنثة المفردة أو المذكرة الجمع؟'], ['<code>&lt;A:fs:mp&gt;</code>', '<code>&lt;A:fs:mp&gt;</code>']),
    REVEAL(['Give the bytes of "é" in UTF-16 Big Endian and in UTF-16 Little Endian.', 'أعطِ بايتات «é» في UTF-16 Big Endian وفي UTF-16 Little Endian.'], ['BE: <code>00 E9</code> — LE: <code>E9 00</code>', 'BE: <code>00 E9</code> — LE: <code>E9 00</code>']),
    REVEAL(['Write a Python regex that finds a number followed by "mg" (e.g. "20 mg", "0,4 mg").', 'اكتب تعبيرًا نمطيًا في Python يجد رقمًا يليه «mg» (مثل «20 mg» و«0,4 mg»).'], ['<code>r"\\d+(?:[.,]\\d+)?\\s?mg"</code>', '<code>r"\\d+(?:[.,]\\d+)?\\s?mg"</code>']),
    REVEAL(['How do you make an element optional in a UNITEX regular expression?', 'كيف تجعل عنصرًا اختياريًا في تعبير UNITEX النمطي؟'], ['Make a union with the empty word: <code>(&lt;A&gt;+&lt;E&gt;)</code>. In a graph: a second parallel arrow through a box <code>&lt;E&gt;</code>.', 'اتحاد مع الكلمة الفارغة: <code>(&lt;A&gt;+&lt;E&gt;)</code>. وفي الرسم: سهم موازٍ ثانٍ عبر صندوق <code>&lt;E&gt;</code>.'])
  ]
});
