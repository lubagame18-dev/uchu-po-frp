import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const mediaCode = read("js/app-part1.js").split("const Media = ")[1].split("\n\nconst HELP_MD")[0];
const slidesCode = read("js/slides.js").split("const SlideEditor = ")[1].split("\nwindow.SlideEditor")[0];
const visualPlan = await import("../js/visualplan.js").then(m => m.default);
const artwork = {
  title: "File:Lake Baikal.jpg",
  imageinfo: [{
    mime: "image/jpeg", width: 2000, height: 900,
    url: "https://upload.wikimedia.org/baikal.jpg",
    thumburl: "https://upload.wikimedia.org/1280px-baikal.jpg",
    descriptionurl: "https://commons.wikimedia.org/wiki/File:Lake_Baikal.jpg",
    extmetadata: { LicenseShortName: { value: "CC BY-SA 4.0" }, Artist: { value: "<b>Photographer</b>" } }
  }]
};

function setup(fetch, people, browser = {}) {
  const saved = new Map();
  const ctx = vm.createContext({
    window: { UCHU_PEOPLE: people ? { people } : undefined }, document: { addEventListener() {}, createElement: () => ({ getContext: () => ({}) }) }, URLSearchParams, AbortSignal, fetch, debounce: fn => fn,
    uid: () => String(saved.size + 1),
    ...browser, Store: { put: async (_table, id, blob) => saved.set(id, blob) }
  });
  const Media = vm.runInContext("const Media = " + mediaCode + "\nMedia", ctx);
  const editor = vm.runInContext("const SlideEditor = " + slidesCode + "\nSlideEditor", ctx);
  return { Media, editor, saved };
}

test("старые заглушки и ИИ-изображения убираются, текст и фото учителя сохраняются", () => {
  const { Media, editor } = setup();
  const svg = visualPlan.resolveQuery({
    editorial_check: { visual_strategy: "svg_code" },
    extra_sources: { svg_markup: visualPlan.fallbackSvg("lit|9|Повесть", "lit") }
  }).value;
  const source = '## Домашнее задание\n\n<!--@ {"full":"left","bgimg":"' + svg + '","acc":"right"} -->\n\n' +
    'Прочитайте главу.\n\n' + Media.mdImage("Книга", svg, {}) + "\n\n" +
    Media.mdImage("Повесть — иллюстрация (нейросеть)", "idb:ai", {});
  const slide = editor.parse(source);
  assert.equal(slide.body, "Прочитайте главу.");
  assert.equal(slide.set.full, undefined);
  assert.equal(slide.set.bgimg, undefined);
  assert.equal(editor.parse("## Источник\n\n![Фото](idb:teacher)").body, "![Фото](idb:teacher)");
});

test("точная статья даёт лицензированное фото с подписью и копией для экспорта", async () => {
  const { Media, saved } = setup(async input => {
    const url = new URL(input);
    if (url.hostname === "ru.wikipedia.org") {
      assert.equal(url.searchParams.get("titles"), "Байкал");
      return Response.json({ query: { pages: { 1: { title: "Байкал", pageimage: "Lake Baikal.jpg" } } } });
    }
    if (url.hostname === "en.wikipedia.org") throw new Error("offline");
    if (url.hostname === "commons.wikimedia.org") return Response.json({ query: { pages: { 1: artwork } } });
    return new Response(new Blob(["image data"], { type: "image/jpeg" }));
  });
  const output = await Media.autoFill("## Байкал\n\nСамое глубокое озеро мира.\n\n![Озеро](search:Байкал)");
  assert.match(output, /Самое глубокое озеро мира/);
  assert.match(output, /idb:img-1/);
  assert.match(output, /credit=Photographer · CC BY-SA 4.0/);
  assert.match(output, /source=https:\/\/commons\.wikimedia\.org/);
  assert.equal(saved.size, 1);
});

test("при отсутствии результата и на служебных слайдах остаётся только текст", async () => {
  const { Media, saved } = setup(async () => { throw new Error("offline"); });
  const output = await Media.autoFill("## План урока\n\n1. Прочитаем текст.\n\n![Книга](search:книга)\n\n---\n\n## Байкал\n\n![Озеро](commons:Байкал)");
  assert.match(output, /1\. Прочитаем текст\./);
  assert.doesNotMatch(output, /(?:search|commons):/);
  assert.equal(saved.size, 0);
});

test("пиктограммы и изображения с маркировкой ИИ отфильтровываются", async () => {
  const { Media } = setup(async () => Response.json({ query: { pages: {
    1: { ...artwork, title: "File:Lake Baikal icon.png" },
    2: { ...artwork, title: "File:Lake Baikal AI-generated.jpg" }
  } } }));
  assert.equal(await Media.findIllustration("Lake Baikal"), null);
});

test("пользовательский сайт не подключает генератор изображений", () => {
  assert.doesNotMatch(read("index.html"), /js\/imagegen\.js|id="(?:deckAiChk|wsAiChk)"/);
  assert.doesNotMatch(read("js/slides.js"), /sxAiPic|ImageGen\.image/);
  assert.doesNotMatch(read("js/app-part2.js"), /ImageGen\.|aiDeckPics/);
});

const griboedov = {
  name: "Александр Сергеевич Грибоедов", img: "img/people/griboedov.webp",
  wikidata: "Q15001", forms: ["А. С. Грибоедов", "Грибоедов"]
};
const pushkin = {
  name: "Александр Сергеевич Пушкин", img: "img/people/pushkin.webp",
  wikidata: "Q7200", forms: ["А. С. Пушкин", "Пушкин"]
};
const people = { griboedov, pushkin };

test("имя и отчество не заменяют подтверждение личности портрета", async () => {
  const { Media } = setup(async () => Response.json({}), people);
  const decoy = { title: pushkin.name, url: pushkin.img, exact: true, local: true, personId: pushkin.wikidata };
  const expected = { title: griboedov.name, url: griboedov.img, local: true, personId: griboedov.wikidata };
  for (const q of [griboedov.name, "Грибоедов, Александр Сергеевич", "Портрет Александра Сергеевича Грибоедова"]) {
    assert.equal(Media.pickBest(q, [decoy]), null);
    assert.equal(Media.pickBest(q, [decoy, expected]), expected);
    assert.equal((await Media.search(q))[0].url, griboedov.img);
  }
  assert.equal(Media.mismatchedPortrait(griboedov.name, pushkin.name + ", 1799–1837", "idb:old"), true);
  const output = await Media.autoFill("## " + griboedov.name + "\n\n![Портрет](search:Пушкин)");
  assert.match(output, /griboedov\.webp/);
  assert.doesNotMatch(output, /pushkin\.webp/);
});

test("дубли распознаются по одному файлу Викисклада и близкому отпечатку", () => {
  const { Media } = setup();
  const a = Media.imageIdentity({ page: "https://commons.wikimedia.org/wiki/File:Portrait_(author).jpg" });
  const b = Media.imageIdentity({ page: "https://commons.wikimedia.org/wiki/File:Portrait_%28author%29.jpg?ref=test" });
  assert.equal(a, b);
  const reference = "01".repeat(32);
  const used = new Set(["visual:" + reference]);
  assert.equal(Media.similarImage("1111" + reference.slice(4), used), true);
  assert.equal(Media.similarImage("10".repeat(32), used), false);
});

test("проверка получает пиксели и предметный промпт и запоминает отклонённый кадр", async () => {
  const calls = [];
  const { Media } = setup(undefined, undefined, {
    window: { AI: { imageReviewAvailable: () => true, reviewImage: async (...args) => {
      calls.push(args);
      return '{"verdict":"reject","observed":"Канцелярская папка вместо лабораторной установки"}';
    } } },
    createImageBitmap: async () => ({ width: 900, height: 600, close() {} }),
    document: { addEventListener() {}, createElement: () => ({
      getContext: () => ({ fillRect() {}, drawImage() {} }),
      toDataURL: () => "data:image/jpeg;base64,QUJD"
    }) }
  });
  const review = Media.imageReviewer({ subject: "chem", topic: "Перегонка" });
  const hit = { url: "https://example.com/image.jpg", title: "Неверная подпись" };
  assert.equal(await review(new Blob(), hit, "перегонная установка", "Разделение смесей"), "reject");
  assert.equal(await review(new Blob(), hit, "перегонная установка", "Разделение смесей"), "reject");
  assert.equal(calls.length, 1);
  assert.match(calls[0][0], /состав вещества/);
  assert.match(calls[0][0], /Разделение смесей/);
  assert.match(calls[0][1], /^data:image\/jpeg;base64,/);
});

test("кандидат, отклонённый анализом изображения, не вставляется", async () => {
  const { Media, saved } = setup(async input => {
    const url = new URL(input);
    if (url.hostname.endsWith("wikipedia.org")) return Response.json({ query: { pages: { 1: { title: "Байкал", pageimage: "Lake Baikal.jpg" } } } });
    if (url.hostname === "commons.wikimedia.org") return Response.json({ query: { pages: { 1: artwork } } });
    return new Response(new Blob(["image data"], { type: "image/jpeg" }));
  });
  assert.equal(await Media.findIllustration("Байкал", { review: async () => "reject" }), null);
  assert.equal(saved.size, 0);
  assert.equal((await Media.findIllustration("Байкал", { review: async () => "accept" })).hit.verified, "deepseek");
});
