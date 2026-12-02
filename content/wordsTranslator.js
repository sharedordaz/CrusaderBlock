// Translations used by Crusader Block for the keyword list.
// Each key is an English keyword from lists/keywords.js.
const KEYWORD_TRANSLATIONS = {
  "porn": ["porn","porno","pornografia","pornografía","порно","pornografía","अश्लील","malaswa","色情","ポルノ","ポルノグラフィ","porno","pornografia"],
  "pornography": ["pornography","pornografia","pornografía","порнография","अश्लील साहित्य","malaswang pelikula","色情作品","ポルノグラフィ","ポルノ","pornografia"],
  "pornhub": ["pornhub"],
  "xvideos": ["xvideos"],
  "xnxx": ["xnxx"],
  "xhamster": ["xhamster"],
  "onlyfans": ["onlyfans"],
  "hentai": ["hentai","хентай","हेंताई","malaswang anime","变态","ヘンタイ","変態"],
  "explicit": ["explicit","explicito","explícito","явный","आक्रामक","tahasang","露骨","露骨な"],
  "nsfw": ["nsfw","no apto para el trabajo","não adequado para o trabalho","не для работы","कार्यस्थल के लिए अनुपयुक्त","hindi angkop sa trabaho","不适合工作场所","職場閲覧注意"],
  "nsfl": ["nsfl","altamente perturbador","muy perturbador","шокирующий","अत्यंत आपत्तिजनक","labis na nakakakilabot","令人极度不适","非常に不快"],
  "erotica": ["erotica","erótica","erotico","erótico","эротика","कामुक साहित्य","erotika","色情小说","エロティカ"],
  "blowjob": ["blowjob","mamada","felacion","felación","минет","मुखमैथुन","sipsipan","口交","フェラチオ"],
  "handjob": ["handjob","paja","punete","порка рукой","हस्तमैथुन","pang-aalipin ng kamay","手淫","手コキ"],
  "deepthroat": ["deepthroat","sexo oral profundo","garganta profunda","глубокий минет","गहरी चुसाई","malalim na bibig","深喉","ディープスロート"],
  "creampie": ["creampie","acabada interna","corrida interna","кончил внутрь","अंदर वीर्यस्खलन","panloob na tamud","体内射精","中出し"],
  "gangbang": ["gangbang","sexo grupal","trio sexual","групповой секс","समूह सेक्स","grupo sex","群交","乱交"],
  "threesome": ["threesome","trío sexual","trio sexual","секс втроём","तीनों का सेक्स","tatlong tao na sex","三人行","３Ｐ"],
  "orgy": ["orgy","orgía","orgia","оргиия","оргия","कामोत्सव","higanteng sex","乱交派对","乱交パーティー"],
  "bdsm": ["bdsm","sadomasoquismo","sadomasoquismo","бдсм","बीडीएसएम","sadomasokismo","虐恋","ＢＤＳＭ"],
  "fetish": ["fetish","fetiche","фетиш","विक्षिप्त रति","fetisismo","恋物癖","フェティッシュ"],
  "masturbate": ["masturbate","masturbarse","masturbação","мастурбировать","हस्तमैथुन करना","mag-masturbate","手淫する","自慰"],
  "masturbation": ["masturbation","masturbación","masturbacion","мастурбация","हस्तमैथुन","masturbasyon","自慰行为","オナニー"],
  "dildo": ["dildo","consolador","consulador","фалоимитатор","कृत्रिम लिंग","artipisyal na ari","假阳具","ディルド"],
  "anal sex": ["anal sex","sexo anal","анальный секс","गुदा सेक्स","sexong anal","肛交","アナルセックス"],
  "oral sex": ["oral sex","sexo oral","оральный секс","मुख मैथुन","sexong bibig","口交","オーラルセックス"],
  "nude pics": ["nude pics","desnudos","fotos desnudas","голые фото","नग्न तस्वीरें","hubad na litrato","裸照","ヌード写真"],
  "send nudes": ["send nudes","mandar desnudos","envía fotos desnudas","пришли голые фото","नग्न तस्वीर भेजो","magpadala ng hubad","发裸照","ヌードを送って"],
  "escort": ["escort","acompañante","acompanhante","эскорт","सहचर","tagapiling kasama","陪侍","エスコート"],
  "prostitute": ["prostitute","prostituta","prostituta","проститутка","वेश्या","prostituta","妓女","売春婦"],
  "prostitution": ["prostitution","prostitución","prostitucion","проституция","वेश्यावृत्ति","prostitusyon","卖淫","売春"],
  "pussy": ["pussy","coño","concha","кошка","योनी","puta","阴部","マンコ"],
  "boobs": ["boobs","tetas","peitos","сиськи","स्तन","suso","乳房","おっぱい"],
  "tits": ["tits","tetas","tetinha","сиськи","स्तन","suso","奶子","おっぱい"],
  "horny": ["horny","cachondo","cachonda","excitado","возбужденный","कामुक","libog","发情","ムラムラ"],
  "slut": ["slut","puta","prostituta","шлюха","रंडी","kahalay-halay","荡妇","ビッチ"],
  "whore": ["whore","puta","prostituta","проститутка","वेश्या","puta","妓女","売春婦"],
  "cunnilingus": ["cunnilingus","cunilingus","кунилингус","चाटना","paggilingus","舔阴","クンニリングス"],
  "fellatio": ["fellatio","felación","felacion","фелляция","मुख मैथुन","pagsipsip","口交","フェラチオ"],
  "casino": ["casino","cassino","казино","कैसीनो","casino","赌场","カジノ"],
  "gambling": ["gambling","apuestas","juego de azar","jogos de azar","азартные игры","जुआ","sugal","赌博","ギャンブル"],
  "betting": ["betting","apostar","apostas","ставки","सट्टेबाजी","pagtaya","赌博下注","賭け"],
  "gambling addiction": ["gambling addiction","adicción al juego","vicio en el juego","луда","лудомания","जुआ की लत","pagkalulong sa pagsusugal","赌博成瘾","ギャンブル依存症"]
};

class WordFilterMiddleware {
  constructor(initialWords = []) {
    this.words = new Set();
    this.regex = null;
    this.loadWords(initialWords);
  }

  normalizeWord(word) {
    return String(word)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase()
      .trim();
  }

  normalizeWithMap(text) {
    let normalized = "";
    const indexMap = [];

    for (let i = 0; i < text.length; i++) {
      const cleanChar = text[i]
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase();

      for (let j = 0; j < cleanChar.length; j++) {
        normalized += cleanChar[j];
        indexMap.push(i);
      }
    }

    return { normalized, indexMap };
  }

  escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  isCJK(text) {
    return /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(text);
  }

  loadWords(sourceWords) {
    this.words.clear();

    for (const source of Array.isArray(sourceWords) ? sourceWords : []) {
      const normalizedSource = this.normalizeWord(source);
      if (!normalizedSource) continue;

      this.words.add(normalizedSource);

      const translations = KEYWORD_TRANSLATIONS[normalizedSource];
      if (translations) {
        translations.forEach((word) => {
          const clean = this.normalizeWord(word);
          if (clean) this.words.add(clean);
        });
      }

      // Preserve Spanish and other variants already present in KEYWORDS.
      this.words.add(normalizedSource);
    }

    this.compileRegex();
  }

  compileRegex() {
    const cjkWords = [];
    const spacedWords = [];

    for (const word of this.words) {
      const escaped = this.escapeRegex(word);
      if (this.isCJK(word)) cjkWords.push(escaped);
      else spacedWords.push(escaped);
    }

    const parts = [];
    if (cjkWords.length) parts.push(`(?:${cjkWords.join("|")})`);
    if (spacedWords.length) {
      parts.push(`(?<![\\p{L}\\p{N}])(?:${spacedWords.join("|")})(?![\\p{L}\\p{N}])`);
    }

    this.regex = parts.length ? new RegExp(parts.join("|"), "giu") : null;
  }

  hasMatch(rawText) {
    if (!this.regex || !rawText) return false;
    const { normalized } = this.normalizeWithMap(String(rawText));
    this.regex.lastIndex = 0;
    return this.regex.test(normalized);
  }

  findMatch(rawText) {
    if (!this.regex || !rawText) return "";
    const { normalized, indexMap } = this.normalizeWithMap(String(rawText));
    this.regex.lastIndex = 0;
    const match = this.regex.exec(normalized);
    if (!match) return "";

    const start = indexMap[match.index];
    const end = indexMap[match.index + match[0].length - 1] + 1;
    return String(rawText).slice(start, end);
  }

  process(rawText, censorFn = (match) => "█".repeat(match.length)) {
    if (!this.regex || !rawText) return rawText;

    const text = String(rawText);
    const { normalized, indexMap } = this.normalizeWithMap(text);
    const matches = [];
    this.regex.lastIndex = 0;

    let match;
    while ((match = this.regex.exec(normalized)) !== null) {
      const start = indexMap[match.index];
      const end = indexMap[match.index + match[0].length - 1] + 1;
      matches.push({ start, end });
      if (match[0].length === 0) this.regex.lastIndex++;
    }

    let result = text;
    for (let i = matches.length - 1; i >= 0; i--) {
      const { start, end } = matches[i];
      const originalWord = result.slice(start, end);
      result = result.slice(0, start) + censorFn(originalWord) + result.slice(end);
    }

    return result;
  }
}

const WORD_FILTER = {
  KEYWORD_TRANSLATIONS,
  create(sourceWords) {
    return new WordFilterMiddleware(sourceWords);
  }
};

try {
  globalThis.WordFilterMiddleware = WordFilterMiddleware;
  globalThis.KEYWORD_TRANSLATIONS = KEYWORD_TRANSLATIONS;
  globalThis.WORD_FILTER = WORD_FILTER;
} catch {
  // The class remains available when this script runs in a classic script context.
}