/* ===================================================================
   «Учу по ФРП» — предметы. Русский язык и литература собираются своим
   движком (как раньше); остальные предметы подключаются модулями с
   одинаковым устройством: темы по классам, тип урока, техкарта,
   конспект, рабочий лист, доп. листы, презентация, задание для ИИ.
   =================================================================== */
const Subjects = (() => {
  const list = [{ id: "ru", name: "Русский язык" }, { id: "lit", name: "Литература" }, { id: "math", name: "Математика", kit: () => window.MathKit }, { id: "hist", name: "История", kit: () => window.HistKit }, { id: "eng", name: "Английский язык", kit: () => window.EngKit }, { id: "bio", name: "Биология", kit: () => window.BioKit }, { id: "geo", name: "География", kit: () => window.FrpKit?.geo() }, { id: "phys", name: "Физика", kit: () => window.FrpKit?.phys() }, { id: "chem", name: "Химия", kit: () => window.FrpKit?.chem() }, { id: "soc", name: "Обществознание", kit: () => window.FrpKit?.soc() }, { id: "inf", name: "Информатика", kit: () => window.FrpKit?.inf() }, { id: "okr", name: "Окружающий мир", kit: () => window.FrpKit?.okr() }, { id: "izo", name: "Изобразительное искусство", kit: () => window.FrpKit?.izo() }, { id: "mus", name: "Музыка", kit: () => window.FrpKit?.mus() }, { id: "tech", name: "Технология", kit: () => window.FrpKit?.tech() }, { id: "pe", name: "Физическая культура", kit: () => window.FrpKit?.pe() }, { id: "orkse", name: "ОРКСЭ", kit: () => window.FrpKit?.orkse() }, { id: "obzh", name: "ОБЖ / ОБЗР", kit: () => window.FrpKit?.obzh() }, { id: "vis", name: "Вероятность и статистика", kit: () => window.FrpKit?.vis() }, { id: "mhk", name: "Искусство (МХК)", kit: () => window.FrpKit?.mhk() }, { id: "ru1", name: "Русский язык", kit: () => window.FrpKit?.ru1() }, { id: "lit1", name: "Литературное чтение", kit: () => window.FrpKit?.lit1() }, { id: "astr", name: "Астрономия", kit: () => window.FrpKit?.astr() }];
  const ANY = { id: "any", name: "Другой предмет", kit: () => window.FrpKit?.any?.(window.state?.anyName) };
  const icons = {
    ru: "✒️", ru1: "✏️", lit: "📖", lit1: "📚", math: "📐", hist: "🏛️", eng: "💬",
    bio: "🌿", geo: "🌍", phys: "⚙️", chem: "🧪", soc: "🤝", inf: "💻", okr: "🧭",
    izo: "🎨", mus: "🎵", tech: "🛠️", pe: "🏃", orkse: "🕊️", obzh: "🛡️", vis: "📊",
    mhk: "🖼️", astr: "🔭", any: "💡"
  };
  const iconOf = id => Object.hasOwn(icons, id) ? icons[id] : icons.any;
  list.push(ANY);
  const plugin = id => { const s = list.find(x => x.id === id); return s?.kit ? s.kit() || null : null; };
  const name = id => id === "any" ? (window.state?.anyName || "Другой предмет") : (list.find(x => x.id === id)?.name || id);
  const humanities = new Set(["lit", "lit1", "ru", "ru1", "eng", "hist", "soc", "mhk", "izo", "mus", "orkse"]);
  const isContinuation = p => Number(p.lessonNo) > 1 || /^(?:продолжение|закрепление)$/.test(String(p.lessonNo || ""));
  const canPoll = p => !humanities.has(p.subject) || isContinuation(p);
  const reviewStage = /^(?:опрос|проверка (?:домашн|д\/з|знаний)|актуализация|короткое повторение|хронологическая разминка|повторение предыдущ)/i;
  const profiles = {
    hist: {
      onz: "Учитель вводит эпоху и исторический вопрос → ученики устанавливают порядок событий → сопоставляют причины и последствия → подтверждают вывод источником.",
      refl: "Формулируют исторический вопрос → составляют паспорт источника → находят свидетельство → оценивают его границы → формулируют доказательный ответ.",
      gen: "Восстанавливают хронологию темы → сопоставляют процессы и позиции → проверяют причинно-следственную схему → обосновывают обобщение.",
      compare: "Сопоставляют процессы по одним критериям: условия, действия, последствия. Подтверждают сходство и различия источниками.",
      person: "Восстанавливают контекст эпохи, соотносят решения деятеля с обстоятельствами, отделяют свидетельство от оценки и формулируют аргументированное суждение.",
      ctrl: "Получают инструктаж и критерии → выполняют работу с датами, фактами и источником → сверяют ответы с критериями."
    },
    lit: {
      movement: "Учитель вводит эпоху и понятие направления → ученики обнаруживают его признаки в примерах разных авторов → сравнивают сходства и различия → проверяют вывод на новом фрагменте.",
      genre: "Учитель даёт рабочее определение жанра → ученики сопоставляют примеры и контрпример → формулируют признаки → обосновывают жанровое решение.",
      compare: "Читают произведения отдельно → выбирают единое основание сравнения → заполняют таблицу со свидетельствами из каждого текста → объясняют различия без подмены авторов.",
      theory: "Учитель вводит литературное понятие → показывает его действие на примере → ученики находят признак и объясняют его роль → проверяют применение."
    },
    soc: { onz: "Разберите конкретную общественную ситуацию → введите понятие → примените норму или принцип к новому случаю." },
    mhk: { onz: "Учитель вводит эпоху и стиль → класс сравнивает два памятника культуры → ученики объясняют признаки по видимым деталям." },
    izo: { onz: "Покажите приём на произведении → ученики описывают наблюдаемое → применяют приём в собственной работе." },
    mus: { onz: "Учитель задаёт установку на слушание → ученики различают выразительные средства → сравнивают два фрагмента и обосновывают вывод." },
    orkse: { onz: "Вводите понятие через конкретный культурный пример → сопоставляйте точки зрения → формулируйте уважительное аргументированное суждение." },
    lit1: { onz: "Учитель знакомит с произведением → чтение с установкой → простые наблюдения по тексту → пересказ или подбор опорной строки." }
  };
  function lessonType(p) {
    const native = (plugin(p.subject) || Engine).detectType(p);
    if (!humanities.has(p.subject)) return native;
    const steps = (native.stages || []).map((title, i) => ({ title, minutes: native.mins?.[i] || 1 }));
    let openingSeen = false;
    const stages = steps.filter(x => {
      if (!reviewStage.test(x.title)) return true;
      if (!canPoll(p)) return false;
      if (/проверка (?:домашн|д\/з)/i.test(x.title)) return false;
      if (openingSeen) return false;
      openingSeen = true;
      x.title = "Связь с предыдущим этапом этой темы";
      return true;
    });
    if (!canPoll(p) && native.id !== "ctrl" && native.id !== "bio" && !stages.some(x => /^Введение в тему/.test(x.title))) {
      const insert = Math.min(1, stages.length);
      stages.splice(insert, 0, { title: "Введение в тему: слово учителя", minutes: 3 });
    }
    if (canPoll(p) && native.id !== "ctrl" && !openingSeen && !stages.some(x => /^Связь с предыдущим/.test(x.title))) {
      stages.splice(Math.min(1, stages.length), 0, { title: "Связь с предыдущим этапом этой темы", minutes: 3 });
    }
    const sum = stages.reduce((total, x) => total + x.minutes, 0);
    const duration = Math.max(stages.length, Number(p.duration) || native.mins?.reduce((a, b) => a + b, 0) || sum);
    const mins = stages.map(x => Math.max(1, Math.floor(x.minutes * duration / sum)));
    let remainder = duration - mins.reduce((a, b) => a + b, 0);
    for (const [i] of stages.map((x, i) => [i, x.minutes]).sort((a, b) => b[1] - a[1])) {
      if (!remainder) break;
      if (remainder > 0) { mins[i]++; remainder--; }
      else { const delta = Math.min(mins[i] - 1, -remainder); mins[i] -= delta; remainder += delta; }
    }
    return { ...native, stages: stages.map(x => x.title), ...(native.mins ? { mins } : {}) };
  }
  function method(p, type = p.type || lessonType(p)) {
    const common = {
      onz: "Поставь учебную задачу, покажи предметный пример, сформулируй новое знание и дай пробное применение.",
      lab: "Введи процедуру и условия, организуй практическое действие, запись наблюдений, проверку результата и вывод.",
      refl: "Дай предметное задание, локализуй ошибку, организуй коррекцию и повторное самостоятельное применение.",
      gen: "Сопоставь изученные случаи, выдели систему признаков, проверь перенос на новое задание.",
      sys: "Сопоставь изученные случаи, построй схему связей и проверь перенос знаний.",
      ctrl: "Дай инструкцию, самостоятельные задания по освоенной теме и отдельные критерии проверки."
    };
    return [profiles[p.subject]?.[type.id] || common[type.id] || type.focus,
      type.stages?.length ? "Этапы: " + type.stages.join(" → ") : ""].filter(Boolean).join("\n");
  }
  function opening(p) {
    if (!humanities.has(p.subject)) return "";
    return canPoll(p)
      ? "В начале — один краткий опрос без отвлечённых тем: восстанови уже изученный этап этой же темы. Назови конкретную пройденную биографию, произведение, документ или событие только если оно указано в материалах. При неизвестном содержании предыдущего урока учитель сам даёт связку."
      : "Первый урок по новому материалу открывает учитель: представь тему, короткий контекст, цель и вопрос урока. Исключи вступительный опрос, проверку домашнего задания и вопросы на знание нового материала. Задания после изучения материала допустимы.";
  }
  /* Проверка домашнего задания — только по тому, что действительно задавали:
     текст/файл учителя или д/з прошлого урока из «Моих уроков» (p.prevHw = { text, src }).
     Нет сведений — проверка формальная, без выдуманных заданий и ответов. */
  function hw(p) {
    if (!canPoll(p)) return null;
    const t = String(p?.prevHw?.text || "").replace(/\r/g, "").trim(); if (!t) return null;
    const clean = x => x.split("\n").map(l => l.replace(/^#+\s*/, "").replace(/^\*\*(Тема|Класс)[^\n]*$/i, "").replace(/^[-–—]{3,}$/, "").trim()).filter(l => l && !/^[*_\s]+$/.test(l) && !/^домашнее задание$/i.test(l.replace(/[*:]/g, "").trim())).join("\n").trim();
    const parts = t.split(/\n?\s*\**\s*(?:🔑)?\s*\**\s*(?:Ключ|Ответы)(?:\s*\(для учителя\))?\s*\**\s*:\s*\**/i);
    return { what: clean(parts[0]).slice(0, 1500), key: clean(parts.slice(1).join("\n")).slice(0, 800), src: p.prevHw.src || "" };
  }
  function hwCheck(p, br = "<br>") {
    const H = hw(p), nl = s => s.replace(/\n/g, br);
    if (!H) return { has: false, teacher: "Проверка выполнения домашнего задания: выборочно проверяет тетради.<br>— Какие вопросы возникли при выполнении домашнего задания?".replace(/<br>/g, br), students: "Показывают тетради, задают вопросы по домашнему заданию.", box: ["**❓ Учитель:** Какие вопросы возникли при выполнении домашнего задания? *(Выборочная проверка тетрадей.)*"] };
    const what = `**Было задано${H.src ? ` (${H.src})` : ""}:**${br}${nl(H.what)}`;
    const how = H.key ? `Взаимопроверка в парах по ключу на доске (слайде): «Сверьте ответы, отметьте «+» и «−»».` : "Фронтальная проверка: ученики называют ответы, одноклассники проверяют и дополняют.";
    return { has: true, key: H.key, what: H.what,
      teacher: `${what}${br}${how}${br}— Какое задание вызвало трудность? Разберём его у доски.`,
      students: `Проверяют${H.key ? " по ключу" : ""}; ученик у доски объясняет задание, вызвавшее трудность.${H.key ? `${br}**Ключ:** ${nl(H.key)}` : ""}`,
      box: [what, `**❓ Учитель:** ${how}`, H.key ? `**🔑 Ключ:** ${nl(H.key)}` : "", "**❓ Учитель:** Какое задание вызвало трудность? Разберём у доски."].filter(Boolean) };
  }
  // полный поурочный список тем по ФРП (js/frpplans.js): одинаковые темы подряд — 1-й, 2-й… урок по теме
  const planDupCount = P => {
    if (!P || !Array.isArray(P.l)) return 0;
    let n = 0, prev = "";
    for (const r of P.l) { const key = String(r[0] || "").trim(); if (key === prev) n++; prev = key; }
    return n;
  };
  const dedupePlan = P => {
    if (!P || !Array.isArray(P.l) || !P.l.length) return P;
    const rows = []; let prev = "";
    for (const r of P.l) { const key = String(r[0] || "").trim(); if (key === prev) continue; rows.push(r); prev = key; }
    return rows.length === P.l.length ? P : { ...P, l: rows };
  };
  // В планах истории в название урока иногда попадает служебный хвост
  // («1 из них уроков, отведённых…», «Уроки 86–102…», кодификатор).
  // Оставляем только формулировку темы; для истории убираем и номер-артефакт «1».
  const cleanPlanTitle = (title, id) => {
    let t = String(title || "").replace(/\s+/g, " ").trim();
    const cut = t.search(/\s+(?:из них уроков|Уроки\s+\d|ПЕРЕЧЕНЬ\b|\(КОДИФИКАТОР\)|РАСПРЕДЕЛЕННЫХ ПО КЛАССАМ|История нашего края)/i);
    if (cut > 0) t = t.slice(0, cut).trim();
    if (id === "hist") t = t.replace(/\s+\d{1,2}$/, "").trim();
    return t;
  };
  const cleanPlanRows = (P, id) => {
    if (!P || !Array.isArray(P.l)) return P;
    const rows = []; let prev = "";
    for (const r of P.l) {
      const title = cleanPlanTitle(r[0], id);
      if (!title || title === prev) continue;
      rows.push([title, ...r.slice(1)]); prev = title;
    }
    return { ...P, l: rows };
  };
  const planData = (id, grade) => {
    const legacy = window.FRPPlans?.[id]?.[grade];
    const official = window.FRPPlans2025?.[id]?.[grade];
    // В собранном плане 2025 бывают подряд идущие дубли одной темы. Сначала
    // схлопываем их. Затем сравниваем с базовым школьным планом по числу
    // реальных уроков: более подробный и поурочный список обычно ближе к
    // учебнику. Короткий список-оглавление не должен затирать полный план.
    const officialClean = dedupePlan(official);
    const legacyClean = dedupePlan(legacy);
    let P = officialClean || legacyClean;
    if (officialClean && legacyClean && legacyClean.l.length > officialClean.l.length) P = legacyClean;
    return cleanPlanRows(P, id);
  };
  function planTopics(id, grade) {
    const P = planData(id, grade);
    if (P) return P.l.map(([title, si], i) => ({ n: i + 1, title, section: P.s[si] || "" }));
    // ru/lit лежат в data/frp.js как rich-курсы, а не в FRPPlans.
    const courses = [].concat(window.UCHU_FRP?.[id] || []);
    const rows = courses.flatMap(c => c?.topics?.[String(grade)] || []);
    if (!rows.length) return null;
    const sections = [...new Set(rows.map(x => x.section).filter(Boolean))];
    return rows.map((x, i) => ({ n: i + 1, title: cleanPlanTitle(x.title, id), section: sections.indexOf(x.section) >= 0 ? x.section : "" })).filter(x => x.title);
  }
  /* Урок без готового материала — по ФРП: тема тематического планирования, виды деятельности (→ задания ученикам),
     понятия и элементы программного содержания, отобранные по теме урока. Ничего не придумывается сверх ФРП. */
  const IMP = { обозначать: "обозначьте", отмечать: "отметьте", наносить: "нанесите", классифицировать: "классифицируйте", измерять: "измерьте", записывать: "запишите", оценивать: "оцените", делать: "сделайте", читать: "прочитайте", раскрывать: "раскройте", характеризовать: "охарактеризуйте", показывать: "покажите", объяснять: "объясните", называть: "назовите", сравнивать: "сравните", рассказывать: "расскажите", составлять: "составьте", систематизировать: "систематизируйте", приводить: "приведите", высказывать: "выскажите", анализировать: "проанализируйте", определять: "определите", давать: "дайте", извлекать: "извлеките", описывать: "опишите", использовать: "используйте", устанавливать: "установите", сопоставлять: "сопоставьте", представлять: "представьте", выявлять: "выявите", аргументировать: "аргументируйте", обсуждать: "обсудите", формулировать: "сформулируйте", находить: "найдите", решать: "решите", распознавать: "распознайте", вычислять: "вычислите", выполнять: "выполните", изображать: "изобразите", строить: "постройте", применять: "примените", исследовать: "исследуйте", моделировать: "смоделируйте", доказывать: "докажите", записывать: "запишите", читать: "прочитайте", оценивать: "оцените", проводить: "проведите", указывать: "укажите", группировать: "сгруппируйте", классифицировать: "классифицируйте", выражать: "выразите", преобразовывать: "преобразуйте", упрощать: "упростите", переходить: "перейдите", знакомиться: "познакомьтесь", осваивать: "освойте", участвовать: "участвуйте", работать: "работайте", готовить: "подготовьте", подготавливать: "подготовьте", искать: "найдите", изучать: "изучите", конструировать: "сконструируйте", интерпретировать: "интерпретируйте", отмечать: "отметьте", вести: "ведите", понимать: "поймите", обосновывать: "обоснуйте", иллюстрировать: "проиллюстрируйте", соотносить: "соотнесите", раскладывать: "разложите", округлять: "округлите", сокращать: "сократите", отвечать: "ответьте", пересказывать: "перескажите", писать: "напишите", заполнять: "заполните", создавать: "создайте", воспринимать: "воспринимайте", кратко: "кратко", выбирать: "выберите", переводить: "переведите", сообщать: "сообщите", запрашивать: "запросите", начинать: "начните", поддерживать: "поддержите", заканчивать: "закончите", поздравлять: "поздравьте", выражать: "выразите", соглашаться: "согласитесь", приглашать: "пригласите", обращаться: "обратитесь", разыгрывать: "разыграйте", учитывать: "учтите", различать: "различите", рассчитывать: "рассчитайте", решить: "решите", проверять: "проверьте", осуществлять: "осуществите", владеть: "используйте", пользоваться: "используйте", упорядочивать: "упорядочьте", вспоминать: "вспомните", повторять: "повторите", решать: "решите", преобразовать: "преобразуйте", обобщать: "обобщите", объяснить: "объясните", находить: "найдите", рассматривать: "рассмотрите", отбирать: "отберите", понимать: "поймите", догадываться: "догадайтесь", игнорировать: "не обращайте внимания на", прогнозировать: "спрогнозируйте", устанавливать: "установите", выводить: "выведите", обнаруживать: "обнаружьте", подбирать: "подберите", выделять: "выделите", делить: "разделите", измерять: "измерьте", чертить: "начертите", вычерчивать: "начертите", отображать: "отобразите", осознавать: "осознайте", описать: "опишите", планировать: "спланируйте", приобретать: "приобретите", знать: "знайте" };
  const stems = s => new Set(String(s).toLowerCase().replace(/ё/g, "е").split(/[^а-яa-z0-9]+/).filter(w => w.length > 3).map(w => w.slice(0, 5)));
  const imper = s => String(s).replace(/(^|[,;:]\s*|\sи\s|\sили\s)([А-ЯЁа-яё]+)/g, (m, pre, w) => { const k = IMP[w.toLowerCase()]; return k ? pre + (pre === "" ? k[0].toUpperCase() + k.slice(1) : k) : m; });
  function frp(id, p, { strict = false } = {}) {
    const P = planData(id, p.grade); if (!P) return null;
    const legacy = window.FRPPlans?.[id]?.[p.grade];
    const low = x => String(strict && typeof cleanTopic === "function" ? cleanTopic(x) : x).toLowerCase().replace(/ё/g, "е").trim();
    const title = low(p.topic);
    const exactTheme = plan => plan?.th[plan.l.find(r => low(r[0]) === title)?.[2]];
    const exact = exactTheme(P) || (legacy !== P && exactTheme(legacy));
    let th = exact;
    if (!th) {
      // тема урока должна по-настоящему совпасть с темой программы: достаточно доли общих корней, а не одного общего слова («географические»)
      const q = stems(p.topic), need = Math.max(1, Math.ceil(q.size * 0.6));
      const find = PP => { let best = 0, hit = null; for (const r of PP.l) { const a = stems(r[0] + " " + (PP.th[r[2]]?.[0] || "")); let n = 0; for (const w of q) if (a.has(w)) n++; if (n > best && r[2] >= 0) { best = n; hit = PP.th[r[2]]; } } return best >= need ? hit : null; };
      if (!strict || q.size >= 2) th = find(P);
      if (!th && !strict) for (const g of Object.keys({ ...window.FRPPlans?.[id], ...window.FRPPlans2025?.[id] })) { if (g === String(p.grade)) continue; th = find(planData(id, g)); if (th) break; }
    }
    if (!th) return null;
    const q = stems(String(p.topic).replace(/«|»/g, " "));
    const rank = arr => arr.map((x, i) => { const a = stems(x); let n = 0; for (const w of q) if (a.has(w)) n++; return { x, n, i }; });
    const HEADS = /^(Коммуникативные умения|Языковые знания и умения|Диалогическая речь|Монологическая речь|Аудирование|Смысловое чтение|Письменная речь|Фонетическая сторона речи|Графика, орфография и пунктуация|Лексическая сторона речи|Грамматическая сторона речи|Социокультурные знания и умения|Компенсаторные умения)\s*:?\s*/;
    const sents = t => String(t || "").split(id === "eng" ? /(?<=[.;])\s+|(?<=:)\s+(?=[а-яё])/ : id === "geo" ? /(?<=[.;])\s+/ : /(?<=[.;])\s+(?=[А-ЯЁ])/).map(x => { let y = x.trim(); for (let k = 0; k < 3; k++) y = y.replace(HEADS, ""); return y.replace(/[;.:]$/, "").replace(/^./, c => c.toUpperCase()); }).filter(x => x.length > 12);
    const top = (arr, k) => { const r = rank(arr), hit = r.filter(x => x.n > 0).sort((a, b) => b.n - a.n || a.i - b.i); return (hit.length ? hit : r).slice(0, k).sort((a, b) => a.i - b.i).map(x => x.x); };
    const activity = String(th[2] || "").replace(/;\s+([а-яё]+)/g, (part, word) => IMP[word] ? "; " + word[0].toUpperCase() + word.slice(1) : part);
    let acts = sents(activity); if (!acts.length) acts = sents(th[1]).filter(x => /(ать|ять|еть|ить|ти)\b/.test(x.split(" ")[0]) || /^[А-Я][а-я]+ние|^Диалог|^Описание|^Повествование|^Написание|^Заполнение|^Понимание|^Чтение/.test(x));
    const terms = []; for (const m of String(th[2] + " " + th[1]).matchAll(/(?:понятий|терминов)(?: и терминов)?\s*:\s*([^.]+)/g)) for (const t of m[1].split(/[,;]\s*/)) { const v = t.trim().replace(/^и\s+/, ""); if (v.length > 2 && v.length < 60 && !terms.includes(v)) terms.push(v); }
    const rt = rank(terms).filter(x => x.n > 0).map(x => x.x);
    const sel = top(acts, 5);
    const best = rank(acts).sort((a, b) => b.n - a.n || a.i - b.i)[0]?.x || "";
    const officialActivity = rank(String(th[2] || "").split(/;\s+|(?<=[.!?])\s+(?=[А-ЯЁ])/).map(x => x.trim()).filter(x => x.length > 15))
      .sort((a, b) => b.n - a.n || a.i - b.i).find(x => x.n > 0 || exact)?.x || "";
    return { theme: th[0], exact: Boolean(exact), activity: th[2], officialActivity, goal: best.replace(/^./, c => c.toLowerCase()), tasks: sel.map(x => imper(x).replace(/\s*\((?:в том числе|в т\. ?ч\.)[^)]*\)/gi, "").replace(/\s+и\s*\(или\)\s+(?:[а-яё]+ть)\b/gi, m => { const w = m.trim().split(/\s+/).pop(); const k = IMP[w.toLowerCase()]; return " и " + (k || w); }).replace(/\s+/g, " ").trim()), terms: [...rt, ...terms.filter(x => !rt.includes(x))].slice(0, 8), content: top(sents(th[1]), 6) };
  }
  /* Документы урока по ФРП (когда у сайта нет готового набора задач и фактов по этой теме):
     задания ученикам — из видов деятельности ФРП, понятия и содержание — из программы. Ответы не выдумываются. */
  function frpDoc(kind, p, type, F, subj) {
    const cell = x => String(x || "").replace(/\|/g, "∣").replace(/\n/g, "<br>");
    // задания ученикам: только настоящие задания (глагол в повелительном наклонении); заголовки видов деятельности («Применение терминов…») не годятся
    const IMPV = /^[А-ЯЁ][а-яё]+(?:ите|ьте|йте)(?=[\s,]|$)/;
    const isPrimaryReading = p.subject === "lit1";
    const tTerm = isPrimaryReading ? [] : (F.terms || []).slice(0, 3).map(t => `Дайте определение понятия «${t}» и приведите пример.`);
    const T0 = (F.tasks || []).filter(x => IMPV.test(String(x).trim()));
    const REV = /^(?:Резервн|Повторение|Итогов|Обобщ|Подготовка к)/i.test(String(p.topic)) || /^Резервное время/.test(String(p.topic));
    const KRAY = /^Наш край/i.test(String(p.topic));
    const availableTasks = KRAY && !T0.length ? [`Найдите в краеведческих источниках (музей, библиотека, сайт архива) три факта о событиях темы «${p.topic}» в вашем крае.`, "Составьте ленту времени этих событий и отметьте на ней общероссийские события тех лет.", "Выберите одного человека вашего края этого периода и подготовьте о нём рассказ на 1–2 минуты.", "Сравните события в крае с общероссийскими: что совпало, что отличалось?"] : REV && !T0.length ? ["Выпишите из тетради три темы курса, которые вызвали затруднения, и для каждой составьте вопрос.", "Ответьте письменно на свои вопросы, пользуясь параграфами учебника.", "Составьте опорную схему или таблицу по одной из этих тем.", "Проверьте работу соседа по парте и отметьте, что осталось непонятным."] : [...T0, ...tTerm].slice(0, 5).length ? [...T0, ...tTerm].slice(0, 5) : [`Изучите материал параграфа по теме «${p.topic}» и составьте план ответа`];
    const lessonTotal = Number(p.lessonTotal) || 1;
    const lessonNo = Math.min(lessonTotal, Math.max(1, Number(p.lessonNo) || 1));
    const focus = Math.floor((lessonNo - 1) * availableTasks.length / lessonTotal);
    const T = [...availableTasks.slice(focus), ...availableTasks.slice(0, focus)];
    const practice = () => {
      const tasks = [...new Set(T.filter(task => !/параграф|по учебнику|в краеведческих источниках|соседа по парте/i.test(task)))];
      const ownExample = `Приведите пример по теме «${p.topic}». Назовите один изученный признак и поясните, как он проявляется в вашем примере.`;
      if (!tasks.length) tasks.push(ownExample, `Сформулируйте один вывод по теме «${p.topic}» и обоснуйте его на материале урока.`);
      else if (tasks.length === 1 && tasks[0] !== ownExample) tasks.push(ownExample);
      return tasks;
    };
    const Wb = p.web?.items || [], wDef = Wb.filter(x => x.kind === "def").map(x => x.text), wDate = Wb.filter(x => x.kind === "date").map(x => x.text), wFact = Wb.filter(x => x.kind === "fact").map(x => x.text);
    const terms = F.terms, cont = [...F.content, ...wFact.slice(0, 4)], H = hwCheck(p);
    const lst = (a, br = "<br>") => a.map((x, i) => `${i + 1}) ${x}`).join(br);
    const isHist = subj === "История", isEng = subj === "Английский язык";
    const readingNote = isPrimaryReading ? "<br>По ходу чтения остановитесь на строке с незнакомым словом. Прочитайте её целиком, кратко поясните значение слова в этой строке и продолжите. При разборе выразительного слова сначала спросите, какой образ оно создаёт, затем назовите приём." : "";
    const parts = st => {
      if (/^Организационный/.test(st)) return { t: isEng ? "Приветствие на английском языке, речевая разминка: — Good morning! How are you? What's the date today?" : "Приветствует учащихся, проверяет готовность к уроку.", s: "Настраиваются на работу.", u: "Регулятивные: самоорганизация." };
      if (/Проверка домашнего/.test(st)) return { t: H.teacher, s: H.students, u: "Регулятивные: контроль и коррекция." };
      if (/Актуализация|устный счёт|разминка|Повторение лексики/.test(st)) return { t: `Повторение опорных знаний по теме «${F.theme}»: — Что мы уже знаем об этом? Что изучали на прошлых уроках?${isHist ? "<br>— Найдите на ленте времени место темы урока." : ""}`, s: "Отвечают, вспоминают изученное.", u: "Познавательные: актуализация." };
      if (/Мотивация/.test(st)) return { t: `Тема урока на доске: «${p.topic}».<br>— Что вы уже знаете об этом? Какие вопросы у вас возникают?<br>— Сформулируйте вопрос (цель) урока. *(Вопросы учеников записываются на доске — к ним вернёмся в конце урока.)*`, s: "Высказывают предположения, задают вопросы, формулируют цель урока.", u: "Регулятивные: целеполагание; познавательные: постановка проблемы." };
      if (/Открытие|Изучение нового|Введение новой лексики|грамматического правила|Чтение текста/.test(st)) return { t: `Работа по плану (задания по ФРП):<br>${lst(T.slice(0, 4))}${readingNote || (terms.length ? `<br>Понятия урока (учитель называет понятие, когда ученики описали явление): ${terms.join(", ")}.` : "")}${F.content.length ? `<br>**Содержание по ФРП:** ${F.content.join("; ")}.` : ""}${wDate.length ? `<br>**Лента времени (по источникам):**<br>${wDate.slice(0, 5).join("<br>")}` : ""}${wDef.length ? `<br>**Понятия (по источникам):**<br>${wDef.slice(0, 4).join("<br>")}` : ""}${wFact.length ? `<br>**Факты (по источникам):**<br>${wFact.slice(0, 4).join("<br>")}` : ""}<br>Источник фактов и заданий — учебник${Wb.length ? " и образовательные сайты (список в конце)" : ""}.`, s: "Работают с учебником, картой, источником; выполняют задания, формулируют выводы, записывают понятия.", u: "Познавательные: смысловое чтение, анализ, вывод." };
      if (/Первичное закрепление|Тренировочные|Практикум|Причины и последствия|Речевые упражнения|изменённых условиях|Работа с текстом|Фонетическая/.test(st)) return { t: `Закрепление: ${T[T.length - 1]}.<br>Упражнения учебника к теме урока (№ ____).<br>— Вернёмся к вопросам, которые мы поставили в начале урока. На какие уже можем ответить?`, s: "Выполняют задания, отвечают на поставленные вопросы с опорой на факты.", u: "Познавательные: применение знаний; коммуникативные: аргументация." };
      if (/Речевая практика|группах|Обобщение:/.test(st)) return { t: `Работа в парах (группах): ${T.slice(0, 2).join("; ")}.<br>Представление результатов, взаимооценка.`, s: "Работают в парах (группах), представляют результат.", u: "Коммуникативные: сотрудничество." };
      if (/Самостоятельная|Проверочная|Контрольная работа/.test(st)) return { t: `Задания:<br>${lst([terms.length && !isPrimaryReading ? `Объясните значение понятий: ${terms.slice(0, 4).join(", ")}` : "", ...T.slice(0, 2)].filter(Boolean))}<br>Проверка: взаимопроверка по образцу, который учитель записывает на доске заранее.`, s: "Выполняют задания, проверяют друг друга по образцу.", u: "Регулятивные: самоконтроль." };
      if (/Обсуждение результатов/.test(st)) return { t: "Сопоставьте результаты работы с исходным вопросом. Назовите, какое наблюдение или действие подтверждает вывод.", s: "Объясняют вывод с опорой на результат работы.", u: "Познавательные: обоснование вывода." };
      if (/Инструктаж/.test(st)) return { t: "Объясняет порядок работы, критерии оценивания, время.", s: "Задают вопросы.", u: "Регулятивные: планирование." };
      if (/Итог|Рефлексия/.test(st)) return { t: "— Вернёмся к вопросам начала урока: на какие мы ответили? Что осталось непонятным?<br>— Оцените себя: «могу объяснить сам», «понял с подсказкой», «остались вопросы».", s: "Отвечают на вопросы урока, оценивают свою работу.", u: "Регулятивные: рефлексия." };
      if (/Домашнее/.test(st)) return { t: `**Базовый уровень:** параграф учебника по теме «${p.topic}»${terms.length ? `; понятия: ${terms.slice(0, 4).join(", ")}` : ""}.<br>**Повышенный уровень:** ${T[Math.min(1, T.length - 1)]}.`, s: "Записывают задание.", u: "Регулятивные: планирование." };
      return { t: "", s: "", u: "" };
    };
    const series = lessonTotal > 1 ? ` · **Урок по теме:** ${lessonNo} из ${lessonTotal}` : "";
    const head = `**Класс:** ${p.grade} · **Предмет:** ${subj} · **Тип урока:** ${type.name} · **Длительность:** ${p.duration} мин${series}`;
    const weights = type.stages.map((_, i) => Math.max(1, Number(type.mins?.[i]) || 1));
    const weightSum = weights.reduce((sum, value) => sum + value, 0);
    const duration = Math.max(weights.length, Math.round(Number(p.duration) || weightSum));
    const shares = weights.map(value => value * (duration - weights.length) / weightSum);
    const mins = shares.map(share => 1 + Math.floor(share));
    const remainder = duration - mins.reduce((sum, value) => sum + value, 0);
    const order = shares.map((share, i) => [i, share - Math.floor(share)]).sort((a, b) => b[1] - a[1]);
    for (const [i] of order.slice(0, remainder)) mins[i]++;
    if (kind === "conspect") {
      let md = `# ${p.topic}\n\n${head}\n\n**Тема по ФРП:** ${F.theme}\n\n**Цель:** ${F.goal ? `формирование умения ${F.goal}` : `освоение темы «${p.topic}»`}.\n\n**Оборудование:** учебник, презентация, рабочий лист${isHist ? ", историческая карта" : ""}.\n\n---\n\n## План урока\n\n${type.stages.map((x, i) => `${i + 1}. ${x} (${mins[i]} мин)`).join("\n")}\n\n---\n\n## Технологическая карта урока\n\n| Этап урока | Деятельность учителя | Деятельность учащихся | Задания / УУД |\n|---|---|---|---|\n`;
      type.stages.forEach((st, i) => { const r = parts(st); md += `| ${st} (${mins[i]} мин) | ${cell(r.t)} | ${cell(r.s)} | ${cell(r.u)} |\n`; });
      return md + "\n" + webBlock(p);
    }
    if (kind === "lesson") {
      let md = `# ${p.topic}\n\n${head}\n\n---\n\n## Ход урока\n\n`;
      type.stages.forEach((st, i) => { const r = parts(st); md += `### ${i + 1}. ${st} · ${mins[i]} мин\n\n| ${st.split(":")[0]} |\n|---|\n| ${cell(r.t)} |\n| **💬 Ученики:** ${cell(r.s)} |\n\n`; });
      return md + webBlock(p);
    }
    if (kind === "worksheet") {
      let md = `# ${isEng ? "Worksheet" : "Рабочий лист урока"}\n\n**Тема:** ${p.topic}\n\n✍️ ФИО: ___________________________ | 📅 Дата: _________ | 🏫 Класс: ${p.grade}\n\n### ❓ Мои вопросы к теме урока\n\n1. ________________________________________\n\n2. ________________________________________\n\n`;
      if (terms.length) md += `### 📖 Понятия урока\n\n${terms.map(t => `- **${t}** — ________________________`).join("\n")}\n\n`;
      practice().slice(0, 4).forEach((x, i) => { md += `### 🔓 Задание ${i + 1}\n\n${/[.!?]$/.test(x) ? x : x + "."}\n\n[ ________________________________________ ]\n\n[ ________________________________________ ]\n\n`; });
      return md + `### 🪞 Самооценка\n\n☐ Могу объяснить сам(а)  ☐ Понял(а) с подсказкой  ☐ Остались вопросы\n`;
    }
    if (kind === "memo") return `# Памятка\n\n**Тема:** ${p.topic}\n\n${terms.length ? `## 📖 Понятия\n\n${terms.map(t => `- ${t}`).join("\n")}\n\n` : ""}${cont.length ? `## 📌 Главное по теме\n\n${cont.map(x => `- ${x}`).join("\n")}\n\n` : ""}## 🧭 Что нужно уметь\n\n${T.map(x => `- ${x}`).join("\n")}\n`;
    if (kind === "homework") return `# Домашнее задание\n\n**Тема:** ${p.topic} · **Класс:** ${p.grade}\n\n## Базовый уровень\n\nПараграф учебника по теме урока${terms.length ? `; понятия: ${terms.slice(0, 4).join(", ")}` : ""}.\n\n## Повышенный уровень\n\n${T[Math.min(1, T.length - 1)]}.\n${T.length > 2 ? `\n## Для самопроверки\n\n${T.filter((x, i) => i !== Math.min(1, T.length - 1)).slice(0, 3).map((x, i) => `${i + 1}) ${x}.`).join("\n")}\n` : ""}`;
    if (kind === "control") {
      const opts = p.extra || {}, taskLimit = { self: 2, check: 3, test: 4 }[opts.ctrl] || 3;
      const pool = practice();
      const variant = index => {
        const tasks = (opts.variants ? pool.filter((_, i) => i % 2 === index || (pool.length % 2 && i === pool.length - 1)) : pool).slice(0, taskLimit);
        return `${opts.variants ? `## Вариант ${index + 1}\n\n` : ""}${tasks.map((task, i) => `### Задание ${i + 1}\n\n${/[.!?]$/.test(task) ? task : task + "."}\n\n[ ________________________________________ ]`).join("\n\n")}`;
      };
      return `# Проверочная работа\n\n**Тема:** ${p.topic} · **Класс:** ${p.grade}\n\n${variant(0)}${opts.variants ? "\n\n" + variant(1) : ""}${opts.keys === false ? "" : "\n\n# Критерии для учителя\n\nДля каждого задания проверьте соответствие теме, точность названных признаков и обоснованность вывода. Сверьте факты и термины с материалом, разобранным в классе."}\n`;
    }
    if (kind === "cards") {
      const c = []; let n = 0; const add = x => c.push({ id: "f" + (++n), on: true, ...x });
      add({ kind: "title", title: p.topic, points: [`${p.grade} класс · ${subj}`], img: isEng ? "" : p.topic });
      if (H.has && H.key) add({ kind: "cards", title: "Проверим домашнее задание", points: H.key.split(/\n|;\s*/).filter(Boolean).slice(0, 8) });
      add({ kind: "big", title: "Какие вопросы у вас возникают?", lead: p.topic, notes: "Вопросы учеников записываются на доске; к ним возвращаемся в конце урока." });
      add({ kind: "steps", title: "План работы", points: T.slice(0, 4).map(x => x.length > 120 ? x.slice(0, 118).replace(/\s+\S*$/, "") + "…" : x) });
      if (terms.length && !isPrimaryReading) add({ kind: "list", title: "Понятия урока", points: terms });
      if (cont.length) add({ kind: "list", title: "Главное по теме", points: cont });
      if (wDate.length) add({ kind: "list", title: "Лента времени", points: wDate.slice(0, 6) });
      // материал темы из базы сайта (теория, алгоритм, задания с ответами) – чтобы презентация была содержательной, а не из 3–4 общих слайдов
      try {
        const R = window.MaterialResolver?.resolve ? MaterialResolver.resolve(p) : null, B = t => (R?.blocks || []).find(b => b.title === t);
        const th = B("Опорная теория"), al = B("Алгоритм"), tk = B("Задания с ответами");
        if (th && !cont.length) add({ kind: "list", title: "Главное по теме", points: th.points.slice(0, 6) });
        if (al) add({ kind: "steps", title: "Алгоритм", points: al.points.slice(0, 6) });
        if (tk) { const qa = tk.points.map(x => String(x).split(/\s+—\s+/)); const half = Math.ceil(qa.length / 2);
          add({ kind: "check", title: "Решаем вместе", points: qa.slice(0, half).map(x => x[0]), answers: qa.slice(0, half).map(x => x.slice(1).join(" — ")) });
          if (qa.length > half) add({ kind: "check", title: "Проверь себя", points: qa.slice(half, half + 4).map(x => x[0]), answers: qa.slice(half, half + 4).map(x => x.slice(1).join(" — ")) }); }
      } catch (e) { console.warn("subjects cards+", e); }
      add({ kind: "list", title: "Рефлексия", points: ["На какие вопросы мы ответили?", "Могу объяснить сам(а) / понял(а) с подсказкой / остались вопросы"] });
      add({ kind: "hw", title: "Домашнее задание", points: [`Параграф учебника по теме урока`, T[Math.min(1, T.length - 1)]] });
      return c;
    }
    return "";
  }
  /* Поиск материала к уроку по российским образовательным сайтам (через функцию сайта, маршрут /facts).
     Запрос — «Что найти к уроку» (если учитель написал) или тема урока. Результат — короткие предложения
     с указанием источника: даты, определения, факты. Сайт ничего не дописывает от себя. */
  async function webFacts(p) {
    const fn = (window.UCHU_AI_CFG?.yandexFn || window.UCHU_SITE?.yandexFunction || "").replace(/\/+$/, ""); if (!fn) return null;
    const ask = String(p.find || "").trim(), topic0 = String(p.topic).split(/\.?\s*(?:Лабораторная|Практическая) работа/)[0].trim(), q = (ask ? `${ask} ${ask.toLowerCase().includes(String(topic0).toLowerCase().slice(0, 12)) ? "" : topic0}` : topic0).replace(/\s+/g, " ").trim().slice(0, 230);
    const words = [...new Set(String(ask + " " + topic0).toLowerCase().replace(/ё/g, "е").split(/[^а-яa-z0-9]+/).filter(w => w.length > 4 && !/^(урок|повтор|обобщ|контрол|тема|какие|который|найти|нужно|пожалуйста)/.test(w)).map(w => w.slice(0, 6)))].slice(0, 8);
    const qs = `q=${encodeURIComponent(q)}&w=${encodeURIComponent(words.join(","))}&s=${encodeURIComponent(p.subject || "hist")}`;
    const u = /functions\.yandexcloud\.net/.test(fn) ? `${fn}?path=${encodeURIComponent("/facts")}&${qs}` : `${fn}/facts?${qs}`;
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined }); if (!r.ok) return { ok: false, items: [], sources: [] };
      const j = await r.json(); if (!j?.ok) return { ok: false, reason: j?.reason, items: [], sources: [] };
      const items = [], seen = new Set(), sources = [];
      for (const x of j.results || []) {
        const src = { title: x.title || x.domain, url: x.url, domain: x.domain, tier: x.tier || 3 }; let used = false;
        for (const [kind, arr] of [["date", x.dates], ["def", x.defs], ["fact", x.facts]]) for (const t of arr || []) { const k = t.slice(0, 60).toLowerCase(); if (seen.has(k)) continue; seen.add(k); items.push({ kind, text: t, src }); used = true; }
        if (used) sources.push(src);
      }
      sources.sort((a, b) => a.tier - b.tier); items.sort((a, b) => a.src.tier - b.src.tier);
      return { ok: true, query: q, items: items.slice(0, 24), sources };
    } catch { return { ok: false, items: [], sources: [] }; }
  }
  // блок «найдено в источниках» для конспекта и техкарты
  const TIERS = { 1: "официальный или научный источник", 2: "образовательная платформа", 3: "разработка учителя — проверьте" };
  /* очистка текста, взятого с сайтов: ссылки, сноски, служебные фразы, разрывы */
  const cleanWeb = t => String(t || "").replace(/\[(?:\d+|[а-яa-z]{1,3}\.?)\]/gi, "").replace(/\(?https?:\/\/\S+?\)?(?=[\s,;]|$)/g, "").replace(/\bwww\.\S+/g, "")
    .replace(/Материал из Википедии[^.]*\./gi, "").replace(/(?:Читать далее|Подробнее|Скачать|Поделиться|Источник:|Cookie|©)[^.\n]*[.\n]?/gi, "").replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
  function webBlock(p, br = "\n") {
    const W = p.web; if (!W?.items?.length) return "";
    const part = (kind, title) => { const a = W.items.filter(x => x.kind === kind).map(x => cleanWeb(x.text)).filter(x => x.length > 25); return a.length ? `**${title}:**${br}${[...new Set(a)].map(x => `- ${x}`).join(br)}${br}${br}` : ""; };
    const body = part("date", "Даты и события") + part("def", "Понятия") + part("fact", "Факты");
    if (!body.trim()) return "";
    const names = [...new Set(W.sources.map(x => String(x.domain || x.title || "").replace(/^www\./, "")).filter(Boolean))];
    return `## 📚 Материал по теме${br}${br}${body}${names.length ? `*Источники: ${names.join(", ")}.*${br}` : ""}`;
  }
  return { list, plugin, lessonType, method, opening, canPoll, name, iconOf, hw, hwCheck, planData, planTopics, frp, frpDoc, webFacts, webBlock };
})();
window.Subjects = Subjects;
