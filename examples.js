import { createPitchAccent, fromAccent } from "./src/pitch-accent.js";

const source = "Kanshudo pitch-accent guide";
const tokyo = (word, reading, accent, meaning = "") => ({ word, reading, ...fromAccent(reading, accent), accent, meaning, source });

const words = [
  tokyo("気", "き", 0, "spirit"), tokyo("国", "くに", 0, "country"), tokyo("時間", "じかん", 0, "time"),
  tokyo("いつ", "いつ", 1, "when"), tokyo("天気", "てんき", 1, "weather"), tokyo("毎日", "まいにち", 1, "every day"),
  tokyo("一つ", "ひとつ", 2, "one"), tokyo("スポーツ", "スポーツ", 2, "sports"), tokyo("工場", "こうじょう", 3, "factory"),
  tokyo("木", "き", 1, "tree"), tokyo("川", "かわ", 2, "river"), tokyo("二つ", "ふたつ", 3, "two"),
  tokyo("日", "ひ", 0, "day"), tokyo("火", "ひ", 1, "fire"), tokyo("一", "いち", 2, "one"), tokyo("位置", "いち", 1, "position"),
  tokyo("紙", "かみ", 2, "paper"), tokyo("髪", "かみ", 2, "hair"), tokyo("神", "かみ", 1, "god"),
  tokyo("花", "はな", 2, "flower"), tokyo("鼻", "はな", 0, "nose"), tokyo("朝", "あさ", 1, "morning"), tokyo("麻", "あさ", 2, "flax"),
  tokyo("用意", "ようい", 1, "preparation"), tokyo("容易", "ようい", 0, "easy"), tokyo("重い", "おもい", 0, "heavy"), tokyo("思い", "おもい", 2, "thought"),
  tokyo("買う", "かう", 0, "buy"), tokyo("飼う", "かう", 1, "raise"), tokyo("橋", "はし", 2, "bridge"), tokyo("端", "はし", 0, "edge"), tokyo("箸", "はし", 1, "chopsticks"),
  tokyo("肩", "かた", 1, "shoulder"), tokyo("型", "かた", 2, "type"), tokyo("方", "かた", 2, "person"),
  tokyo("会社", "かいしゃ", 0, "company"), tokyo("世界", "せかい", 1, "world"), tokyo("日本", "にほん", 2, "Japan"), tokyo("言葉", "ことば", 3, "word"),
];
const verbs = [
  tokyo("言う", "いう", 0, "say"), tokyo("言わない", "いわない", 0, "do not say"), tokyo("言った", "いった", 0, "said"), tokyo("言って", "いって", 0, "saying"),
  tokyo("言える", "いえる", 0, "can say"), tokyo("言われる", "いわれる", 0, "is said"), tokyo("言わせる", "いわせる", 0, "make say"),
  tokyo("言わなかった", "いわなかった", 3, "did not say"), tokyo("言えば", "いえば", 2, "if saying"), tokyo("言おう", "いおう", 2, "let's say"),
  tokyo("見る", "みる", 1, "see"), tokyo("見た", "みた", 1, "saw"), tokyo("見て", "みて", 1, "seeing"), tokyo("見れば", "みれば", 1, "if seeing"),
  tokyo("食べる", "たべる", 2, "eat"), tokyo("食べた", "たべた", 1, "ate"), tokyo("食べて", "たべて", 1, "eating"), tokyo("食べれば", "たべれば", 2, "if eating"),
  tokyo("見ない", "みない", 1, "do not see"), tokyo("見なかった", "みなかった", 1, "did not see"), tokyo("見られる", "みられる", 3, "can be seen"), tokyo("見させる", "みさせる", 3, "make see"), tokyo("見ながら", "みながら", 2, "while seeing"),
];
const phrases = [
  tokyo("暑い", "あつい", 2, "hot"), tokyo("暑かった", "あつかった", 1, "was hot"), tokyo("暑くて", "あつくて", 1, "hot and"),
  { word: "暑くない", reading: "あつくない", pitch: "HLLHL", tailPitch: "L", meaning: "not hot", source },
  { word: "暑くなかった", reading: "あつくなかった", pitch: "HLLHLLL", tailPitch: "L", meaning: "was not hot", source },
  tokyo("静か", "しずか", 1, "quiet"), tokyo("安全", "あんぜん", 0, "safe"), tokyo("賑やか", "にぎやか", 2, "lively"),
  { word: "静かではない", reading: "しずかではない", pitch: "HLLLHLL", tailPitch: "L", meaning: "is not quiet", source },
  { word: "秋です", reading: "あきです", pitch: "HLLL", tailPitch: "L", meaning: "it is autumn", source },
  { word: "学生です", reading: "がくせいです", pitch: "LHHHHL", tailPitch: "L", meaning: "is a student", source },
  tokyo("私", "わたし", 0, "I"), tokyo("日本語", "にほんご", 0, "Japanese language"), tokyo("勉強", "べんきょう", 0, "study"),
  tokyo("して", "して", 0, "doing"), tokyo("います", "います", 2, "am doing"), tokyo("僕", "ぼく", 1, "I"), tokyo("先生", "せんせい", 3, "teacher"),
  tokyo("三つ", "みっつ", 3, "three"), tokyo("四つ", "よっつ", 3, "four"), tokyo("ちょっと", "ちょっと", 1, "a little"), tokyo("ちょっと", "ちょっと", 0, "a little (variant)"),
  tokyo("日本人", "にほんじん", 4, "Japanese person"), tokyo("日本海", "にほんかい", 2, "Sea of Japan"), tokyo("一人", "ひとり", 2, "alone"), tokyo("相手", "あいて", 3, "partner"), tokyo("男", "おとこ", 3, "man"),
  tokyo("お母さん", "おかあさん", 2, "mother"), tokyo("お巡りさん", "おまわりさん", 2, "policeman"),
];
const contours = [
  { word: "arbitrary 1", reading: ["la", "mi", "na", "to"], pitch: "LHLH", tailPitch: "H", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 2", reading: ["ka", "ri", "su", "to", "na"], pitch: "HLHLH", tailPitch: "L", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 3", reading: ["mo", "ra", "se", "ki", "yu", "na"], pitch: "LLHLHL", tailPitch: "H", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 4", reading: ["sa", "ne", "ri", "ko"], pitch: "HHLH", tailPitch: "L", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 5", reading: ["to", "ka", "re", "mi", "su", "na"], pitch: "LHHLLH", tailPitch: "H", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 6", reading: ["ne", "yo", "ta"], pitch: "LLH", tailPitch: "L", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 7", reading: ["ha", "lu", "mi", "se", "no"], pitch: "HHLLH", tailPitch: "H", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 8", reading: ["ki", "ra", "mo", "te", "su", "ya", "no"], pitch: "LHLHLHL", tailPitch: "L", meaning: "custom contour", source: "arbitrary LH demonstration" },
  { word: "arbitrary 9", reading: ["pu", "le", "na", "so"], pitch: "HLLH", tailPitch: "L", meaning: "custom contour", source: "arbitrary LH demonstration" }
];

export const referenceExamples = [...words, ...verbs, ...phrases, ...contours];

// These input comparisons use illustrative contours, separate from the reference words.
export const inputExamples = [
  { word: "Small kana", reading: "きゅう", pitch: "HL", meaning: "き and ゅ share the high pitch." },
  { word: "Mora array", reading: ["きゅ", "う"], pitch: "HL", meaning: "The line drops at the same point as in きゅう." },
  { word: "Dakuten", reading: "き\u3099ゅう", pitch: "HL", meaning: "き + U+3099 forms ぎ in one cell." },
  { word: "Handakuten", reading: "は\u309Aん", pitch: "HL", meaning: "は + U+309A forms ぱ in one cell." },
  { word: "Half-width", reading: "ｷﾞｭｳ", pitch: "HL", meaning: "ｷﾞ and ｭ share the high pitch." },
  { word: "Particle", reading: "きゅう", particle: "か\u3099", pitch: "LH", tailPitch: "L", accent: 2,
    meaning: "The particle が takes one grey cell after the drop." },
  { word: "Custom line", reading: "きゅう", pitch: "HL", lineParams: { stroke: "#e56b43", strokeWidth: 4, strokeLinecap: "square", strokeLinejoin: "miter" },
    meaning: "A 4px orange line with square ends." },
  { word: "Extra height", reading: "きゅう", pitch: "HL", geometry: { height: 48, highY: 4, lowY: 44, textY: 25 },
    fontParams: { fontSize: 22 }, meaning: "A 48px diagram with 22px kana." }
];

export function renderPitch(target, example, options = {}) {
  target.replaceChildren(createPitchAccent({ ...example, ...options, ariaLabel: `${example.word} (${example.reading}): ${example.pitch}` }));
}

const contrasts = [
  { word: "今日", reading: "きょう", pitch: "HL", meaning: "Small ょ joins き." },
  { word: "器用", reading: "きよう", pitch: "HLL", meaning: "Full-size よ takes its own pitch." },
  { word: "病院", reading: "びょういん", pitch: "LHHL", meaning: "Four morae with small ょ." },
  { word: "美容院", reading: "びよういん", pitch: "LHHHL", meaning: "Five morae with full-size よ." },
  { word: "来て", reading: "きて", pitch: "HL", meaning: "Two morae." },
  { word: "切手", reading: "きって", pitch: "HLL", meaning: "Small っ adds a mora." },
  { word: "おばさん", reading: "おばさん", pitch: "LHLL", meaning: "Short vowel after ば." },
  { word: "おばあさん", reading: "おばあさん", pitch: "LHHLL", meaning: "Long vowel with a separate あ." }
];

const combinations = [
  { word: "出張", reading: "しゅっちょう", pitch: "LHHL", meaning: "Two contracted sounds around っ." },
  { word: "学級", reading: "がっきゅう", pitch: "LHLH", meaning: "Dakuten, small っ and small ゅ." },
  { word: "ティッシュ", reading: "ティッシュ", pitch: "HLL", meaning: "ティ and シュ each share a pitch." },
  { word: "ヴァイオリン", reading: "ウ\u3099ァイオリン", pitch: "LHHLL", meaning: "Voiced ウ and small ァ form ヴァ." },
  { word: "デュエット", reading: "デュエット", pitch: "LHLL", meaning: "デュ takes one pitch, ッ takes another." },
  { word: "シークヮーサー", reading: "シークヮーサー", pitch: "LHHLLH", meaning: "Small ヮ joins ク. Each ー takes a pitch." },
  { word: "ミュージック", reading: "ﾐｭｰｼﾞｯｸ", pitch: "HLLHL", meaning: "Half-width kana with a long vowel." },
  { word: "ティーパーティー", reading: "ティーパーティー", pitch: "LHHLLH", meaning: "Six pitch values across eight cells." }
];

const boundaries = [
  { word: "Automatic", reading: "あぁ", pitch: "H", meaning: "The parser joins small ぁ to あ." },
  { word: "Explicit", reading: ["あ", "ぁ"], pitch: "HL", meaning: "An array lets the pitch drop between the two vowels." },
  { word: "Punctuation", reading: "わーい！", pitch: "LHLL", meaning: "！ consumes a pitch. Put it outside the SVG to keep three morae." },
  { word: "Separator", reading: "コーヒー・ショップ", pitch: "HLLLLHLL", meaning: "・ takes a pitch too. Render two words with a separator between them." },
  { word: "Space", reading: "きゅ う", pitch: "LHL", meaning: "The line rises on an empty cell. Remove the space for a two-mora word." },
  { word: "Iteration mark", reading: "すゞき", pitch: "LHH", meaning: "The renderer keeps ゞ. Supply すずき to show the full reading." },
  { word: "Mixed script", reading: "一ヶ月", pitch: "HL", meaning: "ヶ attaches to 一. The renderer cannot infer a kanji reading." },
  { word: "Kana reading", reading: "いっかげつ", pitch: "LHHLL", meaning: "Pass the five-mora reading for 一ヶ月." }
];

export const groups = [
  { id: "contrast", title: "Similar readings", note: "Compare the mora boundaries in each pair. The first four groups use sample pitches to illustrate layout, not dictionary accents.", items: contrasts },
  { id: "input", title: "Kana and layout", note: "Compare equivalent inputs, particles and style overrides.", items: inputExamples },
  { id: "combinations", title: "Complex kana and loanwords", note: "Watch small vowels, doubled consonants and long vowel marks.", items: combinations },
  { id: "boundaries", title: "Where parsing needs help", note: "These examples deliberately expose how the parser treats spaces, symbols and ambiguous kana.", items: boundaries },
  { id: "words", title: "Words and homophones", note: "Compare the same sounds with different accents. The arrow shows the pitch after the word.", items: words },
  { id: "verbs", title: "Verb forms", note: "Follow the pitch across different endings.", items: verbs },
  { id: "phrases", title: "Adjectives, phrases and longer words", note: "Compare several drops and longer stretches of high pitch.", items: phrases },
  { id: "contours", title: "Custom contours", note: "These invented examples use one pitch per Latin label.", items: contours }
];
