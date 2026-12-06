/* ===================================================================
   «Учу по ФРП» — конспект урока для учителя (удобный для печати).
   Строится из технологической карты того же урока, но без колонок и без
   результатов ФРП: этапы идут по порядку, каждое задание — в своей рамке.
   • Общий формат рамки: название задания, вопрос учителя, ожидаемый ответ
     ученика, вывод учителя.
   • Упражнение по русскому языку: слева задание, справа алгоритм решения,
     ниже — ключи.
   • Литература: фрагменты текста с вопросами и ответами, вывод после каждой части.
   =================================================================== */
const LessonNotes = (() => {
  "use strict";
  const clean = s => String(s || "").replace(/\s+/g, " ").trim();
  const cell = s => clean(s).replace(/\|/g, "∣");
  const excerpt = text => String(text || "").split("\n").map(line => line.trim() ? `<em>${esc(line).replace(/\|/g, "&#124;")}</em>` : "").join("<br>");
  const low = s => String(s || "").toLowerCase();

  /* ---------- разбор техкарты ---------- */
  function head(md) {
    const pick = re => (md.match(re) || [])[1] || "";
    const tbl = label => clean(pick(new RegExp(`^\\|[ \\t]*\\*{0,2}${label}\\*{0,2}[ \\t]*\\|[ \\t]*([^\\n|]+)`, "im")))
      .replace(/^\*\*|\*\*$/g, "").replace(/&#124;/g, "|");
    return {
      title: tbl("Тема(?: урока)?") || pick(/^#\s+(.+)$/m),
      meta: pick(/^(\*\*Класс:\*\*.+)$/m),
      goal: tbl("Цель(?: урока)?") || pick(/\*\*Цель:\*\*[ \t]*([^\n]+)/),
      equip: pick(/\*\*Оборудование:\*\*\s*([^\n]+)/) || tbl("Ресурсы"),
      text: pick(/\*\*Текст для анализа:\*\*\s*([^\n]+)/),
      book: pick(/\*\*Опора в учебнике:\*\*\s*([^\n]+)/) || tbl("Учебник"),
      type: tbl("Тип урока")
    };
  }
  function section(md, title) {
    const i = md.search(new RegExp("^##\\s+" + title, "m")); if (i < 0) return "";
    const rest = md.slice(i).replace(/^##[^\n]*\n/, "");
    const j = rest.search(/^##\s|^---\s*$/m);
    return (j < 0 ? rest : rest.slice(0, j)).trim();
  }
  function blockTable(md) {
    const heading = md.match(/^\s*\*{0,2}(?:Таблица\s*)?2\.\s*Блочно-модульное[^\n]*$/im);
    if (!heading) return null;
    const body = md.slice(heading.index + heading[0].length).trimStart();
    const table = body.match(/^(?:[ \t]*\|[^\n]*(?:\n|$))+/);
    return table ? { lines: table[0].trimEnd().split("\n"), supplement: body.slice(table[0].length).trim() } : null;
  }
  function rows(md) {
    const blocks = blockTable(md);
    if (blocks) return blockRows(blocks.lines);
    const table = md.match(/^\|[ \t]*(?:\*\*)?(?:Этап|№)[^\n]*\|[^\n]*(?:Учител|Деятельность)[^\n]*(?:\n\|[^\n]*)+/im);
    return table ? table[0].split("\n").slice(2).map(line => line.trim().slice(1, -1)
      .split(/(?<!\\)\|/).map(x => x.trim().replace(/\\\||&#124;/g, "|"))) : [];
  }
  /* реплики учителя → вопросы с ожидаемыми ответами и пометки */
  function talk(cellText) {
    const qs = [], notes = [];
    const ans = s => { const m = s.match(/\*\((?:(?:Верный ответ ученика|Ожидаемый ответ|Ориентир для учителя|Ориентир):\s*)?([^)]*(?:\([^)]*\)[^)]*)*)\)\*\s*$/); return m ? [s.slice(0, m.index).trim(), clean(m[1])] : [s.trim(), ""]; };
    for (let line of String(cellText).split(/<br\s*\/?>/i)) {
      line = line.replace(/\*?\((?:Наводящий вопрос|Если затрудняются)[^)]*\)\*?/gi, "").trim(); if (!line) continue;
      if (/^[^\wА-Яа-яЁё]*(↳\s*)?(Если (ученики )?затрудня|Если не (ответ|справ)|Наводящий вопрос)/i.test(line)) continue;
      if (/^\*\(/.test(line) && qs.length) { qs[qs.length - 1].a = clean(ans(line)[1] || line.replace(/^\*\(|\)\*$/g, "")); continue; }
      let pre = "";
      const k = line.indexOf(" — "), opened = k > 0 ? (line.slice(0, k).match(/«/g) || []).length - (line.slice(0, k).match(/»/g) || []).length : 0; if (!/^—/.test(line) && k > 0 && opened <= 0 && /\?/.test(line.slice(k))) { pre = line.slice(0, k).trim(); line = line.slice(k + 1).trim(); }
      if (pre) notes.push(pre);
      if (/^—/.test(line)) { const [q, a] = ans(line.replace(/^—\s*/, "")); qs.push({ q, a: /^ответы учеников$|^целевая установка/i.test(a) ? "" : a }); }
      else notes.push(line);
    }
    return { qs, notes };
  }
  function task(cellText) {
    const m = String(cellText).match(/\*\*Задание:?\*\*(?:\s*\*\((?:источник|из материалов):\s*([^)]*)\)\*)?:?\s*([\s\S]*)$/i);
    if (!m) return null;
    const lines = m[2].split(/(?:<br\s*\/?>|\n)/i).map(x => x.trim()).filter(Boolean);
    const keyLabel = /^\*{0,2}(?:Ответ(?:ы|ы и критерии)?|Ключ(?:и)?|Решение|Эталон)\*{0,2}:\*{0,2}\s*/i;
    const contextLabel = /^(?:\*{0,2}(?:Проверка|Результаты|Задача этапа|Схема-опора|Деятельность учащихся|Ученики|Задание)\*{0,2}:|\*\((?:Верный|Ожидаемый) ответ)/i;
    const stop = lines.findIndex(x => keyLabel.test(x) || contextLabel.test(x));
    const split = stop < 0 ? lines.length : stop;
    const key = keyLabel.test(lines[split] || "") ? [lines[split].replace(keyLabel, ""), ...lines.slice(split + 1)].join(" ").trim() : "";
    return { src: clean(m[1] || ""), text: lines.slice(0, split).join("<br>"), key };
  }

  /* ---------- выводы учителя ---------- */
  function conclusion(stage, p, ctx) {
    const s = low(stage), RK = p.plan?.rukit, K = p.plan?.kit;
    if (p.subject === "lit") {
      if (/итог|рефлекс|вывод|синтез|обобщ/.test(s) && K?.answer) return K.answer;
      if (/аналит|анализ|беседа|комментар|сравн|сопостав|композиц/.test(s) && K?.conclusions?.length) return K.conclusions[ctx.lc++ % K.conclusions.length];
      if (/мотивац|организац/.test(s) && K?.problem) return `Главный вопрос урока: ${K.problem}`;
      if (/восприят|чтени/.test(s)) return "Первое впечатление записали — проверим его анализом текста.";
      if (/аналит|анализ|беседа|комментар/.test(s)) return "Записываем вывод: как устроен текст (композиция, образы, средства) и что этим хочет сказать автор.";
      if (/мотивац/.test(s)) return "Ставим цель: ответить на главный вопрос урока — к концу урока вернёмся к нему.";
      if (/синтез/.test(s)) return "Формулируем тему и идею стихотворения, называем лирического героя и жанр.";
      return "";
    }
    const rule = ctx.rule || (RK?.algo ? RK.algo.steps.slice(1).join(" ") : "");
    const alg = RK?.algo?.name ? `«${RK.algo.name}»` : "правило";
    if (/построени|проект выхода|постановк/.test(s)) return "";
    if (/мотивац|самоопредел/.test(s)) return "";
    if (/актуализ|пробн/.test(s)) return "Ответы разошлись: знаний, которые у нас есть, не хватает для уверенного выбора.";
    if (/выявлени|затруднен/.test(s)) return `Вопрос урока: от чего зависит выбор — ${RK?.algo?.name ? "по какому условию применять " + alg : "по какому условию делать выбор"}?`;
    if (/реализац|открыти|изучени|нового/.test(s)) return rule ? `Правило: ${rule}` : "Правило сформулировали и проверили на разобранных примерах.";
    if (/первичн|закреплен|проговарив|тренинг/.test(s)) return RK?.algo ? `Рассуждаем по алгоритму ${alg} вслух, шаг за шагом.` : "Рассуждаем по правилу вслух, шаг за шагом.";
    if (/самостоятел|самопровер|эталон|контрол/.test(s)) return "Сверили работу с эталоном; ошибки разобрали по шагам алгоритма.";
    if (/включени|повторени|систем/.test(s)) return "Новое правило связали с тем, что уже знали; оно пригодится в любом тексте.";
    if (/рефлекс|итог/.test(s)) return RK?.algo ? `Сегодня мы разобрали правило ${alg} и научились применять его по алгоритму – шаг за шагом.` : "Подводим итог: что узнали и чему научились.";
    if (/домашн/.test(s)) return "";
    return "";
  }

  /* ---------- рамки ---------- */
  const box = (title, lines) => `| ${cell(title)} |\n|---|\n${lines.filter(Boolean).map(l => `| ${l} |`).join("\n")}\n\n`;
  function qaBox(title, qs, students, concl) {
    const lines = [];
    qs.forEach((x, i) => { lines.push(`**❓ Вопрос учителя${qs.length > 1 ? " " + (i + 1) : ""}:** ${cell(x.q)}`); lines.push(`**💬 Ответы учеников (ориентир):** ${x.a ? cell(x.a) : `<i>${cell(students || "свободные ответы; выслушать 2–3 мнения, не оценивать сразу")}</i>`}`); });
    if (concl) lines.push(`**✅ Вывод (формулируют ученики, учитель уточняет):** ${cell(concl)}`);
    return box(title, lines);
  }
  function exBox(n, t, p) {
    const RK = p.plan?.rukit, algo = RK?.algo;
    const steps = algo ? algo.steps.map((s, i) => `${i + 1}) ${cell(s)}`).join("<br>") : "1) Прочитайте задание и найдите, к какому правилу оно относится.<br>2) Примените правило к каждому примеру.<br>3) Проверьте себя по образцу.";
    const keys = [t.src ? `по ключу пособия (${cell(t.src)})` : "", algo?.ex?.length ? `образцы: ${cell(algo.ex.join("; "))}` : ""].filter(Boolean).join("; ");
    const text = String(t.text || "").split("<br>").map(x => cell(x)).join("<br>");
    return `| 📝 Упражнение ${n}${t.src ? ` · ${cell(t.src)}` : ""} | 🧭 Алгоритм решения${algo ? ` «${cell(algo.name)}»` : ""} |\n|---|---|\n| <span class="nw">${text}</span> | ${steps} |\n| **🔑 Ключи:** ${keys || "проверить по правилу; ответы — на листе «Ответы» рабочего листа"} |  |\n\n`;
  }

  function blockRows(lines) {
    lines = lines.map(x => x.trim()).filter(x => !/^\|\s*:?-{2,}/.test(x));
    const out = []; let cur = null;
    for (const l of lines) {
      const t = l.slice(1, -1).trim(); if (!t) continue;
      const stage = t.match(/^\*{0,2}Блок\s*\d+[.)]?\s*\*{0,2}\s*([^*]+?)\s*\*{0,2}$/i);
      if (stage) { if (cur) out.push(cur); cur = { stage: stage[1], teacher: [], students: [], materials: [] }; continue; }
      if (!cur) continue;
      const field = t.match(/^\*{0,2}([^:*]+?)\*{0,2}:\*{0,2}\s*([\s\S]*)$/);
      const label = field?.[1] || "", value = field?.[2].replace(/&#124;|\\\|/g, "|") || "";
      if (/^(Учитель|Деятельность учителя)$/i.test(label)) cur.teacher.push(value);
      else if (/^(Ученики|Учащиеся|Деятельность (?:учеников|учащихся))$/i.test(label)) cur.students.push(value);
      else if (/^Домашнее задание$/i.test(label)) { if (!/Домашнее задание/i.test(cur.stage)) cur.stage += " · Домашнее задание"; cur.teacher.push(value); }
      else if (/^(Материалы|Ресурсы)$/i.test(label)) cur.materials.push(value);
      else if (/^\*\*Задание(?=[:*])/i.test(t)) cur.materials.push(t);
    }
    if (cur) out.push(cur);
    return out.map(c => [c.stage, c.teacher.join("<br>"), c.students.join("<br>"), c.materials.join("<br>")]);
  }

  /* ---------- сборка: вёрстка по образцу конспектов учителя (Layout) ---------- */
  const strip = s => String(s || "").replace(/<br\s*\/?>/gi, " ").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  function build(techMd, p) {
    const md = String(techMd || ""), H = head(md), R = rows(md), ru = p.subject === "ru", K = p.plan?.kit, X = Layout.md;
    const ctx = { lc: 0, rule: "" };
    const rk = ru && p.plan?.rukit; if (rk?.algo) ctx.rule = rk.algo.steps.slice(1).join(" ");
    const imp = md.match(/> 💡 ВАЖНО:\s*([^\n]+)/); if (ru && !ctx.rule && imp && !/⟦/.test(imp[1])) ctx.rule = clean(imp[1].replace(/\*\([^)]*\)\*/g, ""));
    const typeName = (H.meta.match(/Тип урока:\*\*\s*([^·]+)/) || [])[1] || p.type?.name || "";
    const prob = !ru && K?.problem ? K.problem : (md.match(/Проблемный вопрос[^:\n]*:\**\s*([^\n]+)/) || [])[1] || "";
    let out = X.kicker(p) + `# ${H.title || p.topic}\n\n`;
    out += X.passport([["Учебник", H.book], ["Проблемный вопрос", strip(prob).length >= 25 ? strip(prob) : ""], ["Понятия урока", !ru && K?.terms?.length ? "вводятся по ходу работы с текстом: " + K.terms.map(t => t.term).join(", ") : ""], ["Текст", H.text]]);
    // план урока
    const st = R.map((c, i) => {
      const stage = c[0] || `Этап ${i + 1}`, name = stage.replace(/\s*\(\d+\s*мин\)\s*$/, ""), min = (stage.match(/\((\d+)\s*мин\)/) || [])[1] || "";
      const t = ru ? task(c[3] || "") || task(c[1] || "") : null;
      const side = strip(ru ? c[3] : c[2]);
      const mat = t?.src ? t.src : /рабоч[а-я]* лист/i.test(side) ? "рабочий лист" : /слайд|доск/i.test(side + c[1]) ? "доска, слайд" : !ru && K?.fragments?.length && /аналит|анализ|комментар|беседа/i.test(name) ? "текст произведения" : "беседа";
      return { c, name, min, t, side, mat };
    });
    if (st.length) out += X.plan(st.map(s => ({ name: s.name.split(/[(:]/)[0].trim(), min: s.min, mat: s.mat })));
    out += X.legend();
    // литература без загруженного текста: отрывки не выдумываем (искажение недопустимо), а указываем, где искать, — начало и конец цитаты с многоточием
    if (p.subject === "lit" && !p.plan?.textSource && !p.plan?.text && !p.plan?.works?.some(w => w.text) && /«[^»]+»/.test(p.topic)) {
      const Wk = window.LitKit?.workOf?.(p.topic);
      out += X.box("⚠ Текст произведения", ["Сайт не получил дословный текст (Викитека недоступна или произведение не найдено). Отрывки здесь намеренно не пересказаны и не переписаны по памяти, чтобы не исказить авторский текст.", "**Что сделать:** на странице создания урока вставьте текст в поле «Вставьте текст» (или загрузите файл) и соберите урок заново, тогда отрывки появятся здесь дословно. Точный текст нужен для дословного цитирования; достоверный пересказ и объяснение в комплекте не выдавайте за авторскую цитату."]);
      if (Wk?.anchors?.length) out += X.qa(Wk.anchors.map((a, j) => [`**Отрывок ${j + 1}. ${a.label}.** Найдите в тексте место, которое начинается словами «${String(a.find).replace(/[.,;:!?…]+$/, "")}…» и дочитайте до конца абзаца (строфы).${a.qa?.[0] ? " " + a.qa[0][0] : ""}`, a.qa?.[0]?.[1] || ""]), ["Найдите в тексте и прочитайте", "Ответ учеников"]);
    }
    const analysisStage = st.findIndex(s => /аналит|анализ|комментар|беседа/i.test(s.name));
    const readingStage = st.findIndex(s => /восприят|чтени|знакомств/i.test(s.name));
    const fragmentStage = analysisStage >= 0 ? analysisStage : Math.max(0, readingStage);
    const contexts = new Map((K?.fragments || []).map(f => [f.n, LitKit.contextFor(K, f)]));
    const fragmentNotes = new Set([...contexts.values()].flatMap(items => items.map(item => item.note)));
    const explained = new Set();
    const wordNotes = context => context.filter(item => {
      if (item.term || explained.has(item.label)) return false;
      explained.add(item.label);
      return true;
    }).map(item => item.note);
    let ex = 0, fragDone = false, impressionsDone = false;
    st.forEach((S, i) => {
      const { c, name, min, t, side } = S, T = talk(c[1] || ""), students = ru ? strip(c[2]) : "";
      const short = name.split(/[(]/)[0].trim();
      out += X.block(i + 1, short, min);
      const writes = (strip(c[1]).match(/[Зз]апиш(?:ите|ем)\s+([^.?!]{4,80})/) || [])[1] || "";
      out += X.meta(S.mat !== "беседа" ? S.mat : "", writes);
      // слово учителя: переходы, пояснения (без вариантов «если не ответили…»)
      const word = [], frBlocks = [];
      const hasEx = ru && t && t.text && !/⟦/.test(t.text);
      for (const n of T.notes) {
        if (fragmentNotes.has(n)) continue;
        if (hasEx && /^Форма работы:/i.test(n)) continue;
        if (/^Алгоритм «.*на слайде/.test(n) || /если затрудня|если не (ответ|справ)|наводящ/i.test(n)) continue;
        if (/^(Медленное чтение|Итог анализа|Прогноз|Как автор этого добивается|Предварительный комментарий|Нравственный выбор)[^<]*:$/.test(n.trim())) continue;
        // отрывок произведения — отдельным блоком с полным текстом, а не обрывком внутри слов учителя
        const fm = !ru && K?.fragments?.length && n.trim().match(/^\*\*Работа (?:с фрагментом|с частью)\s+(\d+)[^*]*\*\*/);
        const ff = fm && K.fragments.find(f => String(f.n) === fm[1]);
        if (ff) { frBlocks.push(ff); continue; }
        word.push(n.replace(/^🔗\s*\*?Переход:\*?\s*/, "").replace(/^📌\s*/, ""));
      }
      if (word.length) out += X.row("Учитель", word);
      // этап анализа с разбором по отрывкам: отрывки и вопросы к ним идут ниже подпунктами – здесь не повторяем;
      // вопросы ко всему тексту (прогноз, перелом, финал, чтение вслух) – после разбора отрывков
      const fragStageNow = !ru && K?.fragments?.length && !fragDone && i === fragmentStage;
      const PER_PART = /^\d+-я (строфа|часть)|^(Начало|Середина|Финал фрагмента) \(|Какое слово здесь рисует|Почему автору в этом месте важен|Попробуем убрать это слово/;
      let afterQs = [];
      if (fragStageNow) { frBlocks.length = 0; afterQs = T.qs.filter(x => !PER_PART.test(clean(x.q)) && !/^Представьте, что вы прочитали/.test(clean(x.q))); T.qs = []; }
      for (const ff of frBlocks) out += X.box(`Отрывок ${ff.n}. ${ff.label}${ff.whole ? "" : ` (строки ${ff.from}–${ff.to})`}`, excerpt(ff.text));
      // вопрос учителя — рядом ответ учеников
      if (T.qs.length) out += X.qa(T.qs.map((x, k) => [x.q, x.a || (k === 0 && students ? students : "")]));
      // схема на доске — на этапе открытия нового знания (по учебнику: принятые обозначения)
      const sc = ru && !ctx.sch && (rk?.scheme || window.Schemes?.find("ru", p.topic));
      if (sc && /реализац|открыти|изучени|нового|наблюден/i.test(name)) { ctx.sch = 1; out += X.row("На доске", [`**Схема: ${sc.t}**`, ...sc.s.map(x => Schemes.html(x)), ...(sc.ex || []).map(x => "Пример: " + Schemes.html(x)), sc.l ? `<i>${Schemes.html(sc.l)}</i>` : ""].filter(Boolean)); }
      // рабочий лист
      if (/рабоч[а-я]* лист/i.test(side)) out += X.row("Рабочий лист", side.replace(/^.*?(рабоч[а-я]* лист)/i, (m, a) => a.replace(/^./, ch => ch.toUpperCase())));
      // упражнение — рядом алгоритм его выполнения, ниже ответы
      if (t && t.text && !/⟦/.test(t.text)) {
        ex++;
        const algo = rk?.algo;
        const L0 = String(t.text).split("<br>").map(x => clean(x)).filter(Boolean);
        const lines = L0; // Полное условие нельзя обрезать и заменять ссылкой на отсутствующий источник.
        const steps = algo ? algo.steps : ["Прочитай задание, найди, что нужно сделать.", ctx.rule ? `Вспомни правило: ${ctx.rule}` : "Вспомни правило урока.", "Выполни задание по правилу для каждого примера.", "Обозначь графически то, что требует задание.", "Проверь себя: перечитай и сверь с правилом."];
        const pre = ru && /актуализ|пробн|выявлен|мотивац/i.test(name);
        out += X.ex(`Упражнение ${ex}${t.src ? ` · ${t.src}` : ""}`, lines, pre ? ["Выполните задание так, как считаете верным, без подсказок.", "Поставьте «?» там, где сомневаетесь.", "Сравните ответы с соседом: где они разошлись?"] : steps, pre ? "Пробное действие" : algo?.name);
        const key = typeof Base !== "undefined" && Base.keyFor ? Base.keyFor(t.text) : "";
        out += X.row("Ответы", t.key || students || key || [t.src ? `по ключу пособия (${t.src})` : "проверить по правилу", algo?.ex?.length ? `образцы: ${algo.ex.join("; ")}` : ""].filter(Boolean).join("; "));
      }
      // литература: работа с фрагментами текста — по блокам: установка на чтение → отрывок → словарная работа → вопросы → вывод
      if (fragStageNow) {
        fragDone = true;
        K.fragments.forEach((f, j) => {
          const qa = (K.qa.find(x => x.n === f.n) || { items: [] }).items;
          out += X.sub(`${i + 1}.${j + 1}`, `${f.part ? "Часть" : "Фрагмент"} ${f.n}. ${f.label}`);
          const firstQ = qa[0] ? (qa[0].steps ? qa[0].steps[0] : qa[0].q) : "";
          out += X.box("Установка на чтение", [`Прочитаем ${f.part ? "эту часть" : "фрагмент"}${f.whole ? "" : ` (строки ${f.from}–${f.to})`}.${firstQ ? ` Обратите внимание, чтобы потом ответить: ${clean(firstQ)}` : ""}`]);
          out += X.box(`Отрывок ${f.n}. ${f.label}`, excerpt(f.text));
          if (!impressionsDone && window.Variety?.impressionsLines) {
            out += X.box("Первые впечатления после слушания", Variety.impressionsLines());
            impressionsDone = true;
          }
          if (f.why) out += X.row("Зачем читаем отрывок", [f.why]);
          const context = contexts.get(f.n);
          const words = wordNotes(context);
          if (words.length) out += X.row("Пояснения при чтении", words);
          const pairs = qa.flatMap(x => x.steps ? x.steps.map((q, k) => [q, x.as?.[k] || (k === x.steps.length - 1 ? x.a : "")]) : [[x.q, x.a]]);
          out += X.qa(pairs, ["Вопрос, задание учителя", "Ответ учеников"]);
          const terms = context.filter(item => item.term);
          if (terms.length) out += X.row("Разбор выражений", terms.map(item => item.note));
          if (K.conclusions?.[j]) out += X.box("Вывод", [`Учитель: «${clean(K.conclusions[j])}»`]);
        });
        if (afterQs.length) { out += X.sub(`${i + 1}.${K.fragments.length + 1}`, "Весь текст: перелом и финал"); out += X.qa(afterQs.map(x => [x.q, x.a || ""])); }
      }
      // работа с текстом на остальных этапах: сам текст (дословно) должен быть перед глазами учителя там, где о нём говорят
      if (!ru && K?.fragments?.length) {
        const fr = K.fragments;
        if (/восприят|чтени|знакомств/.test(low(name)) && !ctx.readDone && !fragStageNow) {
          ctx.readDone = 1;
          const whole = fr[0].whole || fr[0].part;
          const body = whole ? fr.map(f => f.text).join("\n\n") : fr[0].text;
          out += X.box(whole ? "Текст для чтения (дословно)" : `Отрывок для первого чтения: ${fr[0].label} (дословно)`, excerpt(body));
          if (window.Variety?.impressionsLines) {
            out += X.box("Первые впечатления после слушания", Variety.impressionsLines());
            impressionsDone = true;
          }
          const words = (whole ? fr : fr.slice(0, 1)).flatMap(f => wordNotes(contexts.get(f.n)));
          if (words.length) out += X.row("Пояснения при чтении", words);
          if (!whole && fr.length > 1) out += X.box("Остальные отрывки", [`Читаем по ходу анализа (этап «Аналитический блок»): ${fr.slice(1).map(f => f.label).join("; ")}.`]);
        }
        if (/синтез|обобщ|итог/.test(low(name)) && !/рефлекс|домашн/.test(low(name)) && !ctx.refDone) {
          ctx.refDone = 1;
          const refs = [...fr.map(f => f.text.split("\n").filter(l => l.trim())[0]), ...(K.terms || []).map(t => t.ex)].filter(Boolean).map(x => String(x).replace(/[«»]/g, "").replace(/[…]+$/, "").trim()).filter(x => x.length >= 12);
          const uniq = [...new Set(refs)].slice(0, 6);
          if (uniq.length) out += X.box("Опорные строки для ответа (ученики подтверждают вывод словами текста)", uniq.map(x => `«${clean(x)}${/[.!?…]$/.test(x) ? "" : "…"}»`));
        }
      }
      const concl = conclusion(name, p, ctx);
      if (concl && !(fragDone && /аналит|анализ|комментар|беседа/.test(low(name)))) out += X.box("Вывод", [concl]);
    });
    if (!R.length) {
      out += "*Этапы урока не найдены — откройте технологическую карту.*\n\n";
      for (const f of K?.fragments || []) {
        out += X.box(`Отрывок ${f.n}. ${f.label}`, excerpt(f.text));
        if (f.why) out += X.row("Зачем читаем отрывок", [f.why]);
        const notes = contexts.get(f.n).map(item => item.note);
        if (notes.length) out += X.row("Комментарий к отрывку", notes);
      }
    }
    if (ru && rk?.theory?.length) out += X.box("Тетрадь · запись на уроке", rk.theory);
    if (!ru && K?.conclusions?.length) out += X.box("Тетрадь · выводы урока", K.conclusions);
    const table = blockTable(md);
    const embedded = (table?.lines || []).filter(line => line.includes("<!--techmap-content-->") && !line.includes("<!--work-excerpt-->"))
      .map(line => techmapContentSource(line.replace(/^\s*\|\s*|\s*\|\s*$/g, "")));
    const supplement = [...embedded, table?.supplement].filter(Boolean).join("\n\n");
    if (supplement) out += "\n\n" + supplement + "\n";
    else {
      const hw = section(md, "Домашнее задание");
      if (hw) out += X.box("Домашнее задание", hw.split("\n").map(x => x.replace(/^[-*]\s*/, "").trim()).filter(Boolean));
    }
    return Layout.merge(out).replace(/ +»/g, "»");
  }
  return { build, head, rows, section, talk, task };
})();
window.LessonNotes = LessonNotes;
