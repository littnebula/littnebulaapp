// Functions that operate on data to generate or modify word cloud data
import { DataPoint } from "@/components/ScatterPlotComponent";
import { CloudAnalytics, Word } from "@prisma/client";

export const languageSet: Record<string, string> = {
  'en': "English",
  'fr': "French",
  'de': "Generic German",
  'de-DE': "Germany German",
  'de-AT': "Austria German",
  'ru': "Russian",
  'ru-Cyrl': "Cyrillic Russian",
  'uk': "Ukrainian",
  'hi': "Hindi",
  'fil': "Filipino",
  'sm': "Samoan",
  'id': "Indonesian",
  'ar': "Arabic",
  'vi': "Vietnamese",
  'ko': "Korean",
  'haw': "Hawaiian",
  'hwc': "Hawaiian Pidgin",
  'es': "Generic Spanish",
  'es-MX': "Mexico Spanish",
  'es-AR': "Argentina Spanish",
  'ja': "Japanese",
  'zh': "Generic Chinese",
  'zh-CN': "Simplified Chinese",
  'zh-TW': "Taiwan Chinese",
}

const EN_FUNCTION_WORDS: string[] = [
  "a", "an", "the", "this", "that", "these", "those", "my", "your", "his", "her",
  "its", "our", "their", "whose", "all", "another", "any", "both", "each", "either",
  "enough", "every", "few", "little", "many", "more", "most", "much", "neither",
  "no", "other", "several", "some", "i", "me", "you", "he", "him", "she", "it",
  "we", "us", "they", "them", "mine", "yours", "hers", "ours", "theirs", "myself",
  "yourself", "himself", "herself", "itself", "ourselves", "yourselves", "themselves",
  "anybody", "anyone", "anything", "everybody", "everyone", "everything", "nobody",
  "none", "nothing", "one", "somebody", "someone", "something", "who", "whom",
  "which", "what", "whoever", "whatever", "whichever", "about", "above", "across",
  "after", "against", "along", "amid", "among", "around", "as", "at", "before",
  "behind", "below", "beneath", "beside", "besides", "between", "beyond", "but",
  "by", "concerning", "considering", "despite", "down", "during", "except", "for",
  "from", "in", "inside", "into", "like", "near", "of", "off", "on", "onto", "out",
  "outside", "over", "past", "regarding", "round", "since", "through", "throughout",
  "till", "to", "toward", "towards", "under", "underneath", "unlike", "until", "up",
  "upon", "via", "with", "within", "without", "and", "or", "so", "yet", "nor",
  "although", "because", "if", "unless", "when", "whenever", "where", "whereas",
  "wherever", "whether", "while", "be", "am", "is", "are", "was", "were", "being",
  "been", "do", "does", "did", "doing", "done", "have", "has", "had", "having",
  "can", "could", "may", "might", "must", "shall", "should", "will", "would",
  "very", "really", "quite", "rather", "too", "almost", "not", "never", "there", "how"
];
const FR_FUNCTION_WORDS: string[] = [
  // Articles & Determiners
  "le", "la", "les", "l", "un", "une", "des", "du", "de", "d", "au", "aux",
  "ce", "cet", "cette", "ces", "mon", "ton", "son", "ma", "ta", "sa", "mes",
  "tes", "ses", "notre", "votre", "leur", "nos", "vos", "leurs", "quel",
  "quelle", "quels", "quelles", "tout", "toute", "tous", "toutes", "chaque",
  "quelque", "quelques", "plusieurs", "aucun", "aucune", "autre", "autres", "même", "mêmes",
  // Pronouns
  "je", "j", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles",
  "me", "m", "te", "t", "se", "s", "lui", "y", "en", "moi", "toi", "soi", "eux",
  "celui", "celle", "ceux", "celles", "ceci", "cela", "ça",
  "qui", "que", "qu", "quoi", "dont", "où", "lequel", "laquelle", "lesquels", "lesquelles",
  // Prepositions
  "à", "après", "avant", "avec", "chez", "contre", "dans", "depuis", "derrière",
  "devant", "durant", "entre", "envers", "hors", "jusque", "malgré", "par",
  "parmi", "pendant", "pour", "près", "sans", "sauf", "selon", "sous", "suivant",
  "sur", "vers", "via",
  // Conjunctions
  "mais", "ou", "et", "donc", "or", "ni", "car", "comme", "lorsque", "puisque",
  "quand", "quoique", "si", "sinon",
  // Auxiliaries & Modals (common forms) & Negation/Particles
  "être", "suis", "es", "est", "sommes", "êtes", "sont", "étais", "était", "étions", "étiez", "étaient", "été",
  "avoir", "ai", "as", "a", "avons", "avez", "ont", "avais", "avait", "avions", "aviez", "avaient", "eu",
  "pouvoir", "peux", "peut", "pouvons", "pouvez", "peuvent",
  "devoir", "dois", "doit", "devons", "devez", "doivent",
  "vouloir", "veux", "veut", "voulons", "voulez", "veulent",
  "ne", "n", "pas", "plus", "jamais", "rien", "personne", "très", "trop", "bien", "aussi"
];
const DE_FUNCTION_WORDS: string[] = [
  // Articles & Determiners
  "der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "eines",
  "kein", "keine", "keinen", "keinem", "keiner", "keines",
  "dieser", "diese", "dieses", "diesen", "diesem", "jener", "jene", "jenes",
  "mein", "dein", "sein", "ihr", "unser", "euer", "meine", "deine", "seine", "ihre", "unsere", "eure",
  "alle", "alles", "einige", "etwas", "jede", "jeder", "jedes", "manche", "mehrere", "solche", "viel", "viele", "wenig", "wenige",
  // Pronouns
  "ich", "du", "er", "sie", "es", "wir", "ihr", "mich", "dich", "sich", "uns", "euch",
  "mir", "dir", "ihm", "ihnen", "man", "jemand", "niemand", "nichts",
  "wer", "wen", "wem", "wessen", "was", "welcher", "welche", "welches",
  // Prepositions
  "ab", "an", "auf", "aus", "außer", "bei", "bis", "durch", "entlang", "für",
  "gegen", "gegenüber", "hinter", "in", "im", "ins", "mit", "nach", "neben",
  "ohne", "seit", "trotz", "über", "um", "unter", "von", "vom", "vor", "während",
  "wegen", "zu", "zum", "zur", "zwischen",
  // Conjunctions
  "aber", "als", "bevor", "da", "damit", "dass", "denn", "doch", "ehe", "falls",
  "indem", "nachdem", "ob", "obgleich", "obwohl", "oder", "seitdem", "sobald",
  "sofern", "solange", "sondern", "sowie", "und", "weil", "wenn", "wie", "wo",
  // Auxiliaries, Modals & Particles
  "sein", "bin", "bist", "ist", "sind", "seid", "war", "waren", "gewesen",
  "haben", "habe", "hast", "hat", "habt", "hatte", "hatten", "gehabt",
  "werden", "wird", "wurde", "wurden", "geworden",
  "können", "kann", "kannst", "könnt", "konnte", "müssen", "muss", "musst", "müsst", "musste",
  "dürfen", "darf", "darfst", "dürft", "durfte", "sollen", "soll", "sollst", "sollt", "sollte",
  "wollen", "will", "willst", "wollt", "wollte", "mögen", "mag", "magst", "mögt", "mochte", "möchte",
  "nicht", "nie", "niemals", "sehr", "zu", "auch", "noch", "schon", "nur", "mal", "halt", "eben"
];
const ES_FUNCTION_WORDS: string[] = [
  // Articles & Determiners
  "el", "la", "los", "las", "un", "una", "unos", "unas", "lo", "al", "del",
  "este", "esta", "estos", "estas", "esto", "ese", "esa", "esos", "esas", "eso",
  "aquel", "aquella", "aquellos", "aquellas", "aquello",
  "mi", "mis", "tu", "tus", "su", "sus", "nuestro", "nuestra", "nuestros", "nuestras",
  "vuestro", "vuestra", "vuestros", "vuestras",
  "todo", "toda", "todos", "todas", "otro", "otra", "otros", "otras",
  "mucho", "mucha", "muchos", "muchas", "poco", "poca", "pocos", "pocas",
  "algún", "alguno", "alguna", "algunos", "algunas", "ningún", "ninguno", "ninguna",
  "cada", "varios", "varias", "ambos", "ambas", "demás",
  // Pronouns
  "yo", "tú", "él", "ella", "usted", "nosotros", "nosotras", "vosotros", "vosotras", "ellos", "ellas", "ustedes",
  "me", "te", "se", "nos", "os", "le", "les", "mí", "ti", "sí", "conmigo", "contigo", "consigo",
  "mío", "mía", "míos", "mías", "tuyo", "tuya", "tuyos", "tuyas", "suyo", "suya", "suyos", "suyas",
  "alguien", "algo", "nadie", "nada", "cualquiera",
  "que", "qué", "quien", "quién", "quienes", "quiénes", "cual", "cuál", "cuales", "cuáles", "cuyo", "cuya", "donde", "dónde", "cuando", "cuándo", "como", "cómo",
  // Prepositions
  "a", "ante", "bajo", "cabe", "con", "contra", "de", "desde", "durante", "en",
  "entre", "hacia", "hasta", "mediante", "para", "por", "según", "sin", "so",
  "sobre", "tras", "versus", "vía",
  // Conjunctions
  "y", "e", "ni", "o", "u", "pero", "mas", "sino", "aunque", "porque", "pues",
  "puesto", "ya", "si", "mientras", "apenas", "luego", "así",
  // Auxiliaries, Modals & Particles
  "ser", "soy", "eres", "es", "somos", "sois", "son", "era", "eran", "fue", "fueron", "sido",
  "estar", "estoy", "estás", "está", "estamos", "estáis", "están", "estaba", "estaban", "estuvo", "estado",
  "haber", "he", "has", "ha", "hay", "hemos", "habéis", "han", "había", "hubo", "habido",
  "poder", "puedo", "puedes", "puede", "podemos", "pueden", "deber", "debo", "debes", "debe", "debemos", "deben",
  "no", "nunca", "jamás", "tampoco", "muy", "más", "menos", "tan", "tanto", "también"
];
const RU_FUNCTION_WORDS: string[] = [
  // Pronouns & Determiners
  "я", "ты", "он", "она", "оно", "мы", "вы", "они", "меня", "тебя", "его", "её", "нас", "вас", "их",
  "мне", "тебе", "ему", "ей", "нам", "вам", "им", "мной", "тобой", "им", "ей", "нами", "вами", "ими",
  "себя", "себе", "собой", "мой", "моя", "моё", "мои", "твой", "твоя", "твоё", "твои",
  "наш", "наша", "наше", "наши", "ваш", "ваша", "ваше", "ваши", "свой", "своя", "своё", "свои",
  "этот", "эта", "это", "эти", "тот", "та", "то", "те", "такой", "такая", "такое", "такие",
  "весь", "вся", "всё", "все", "каждый", "любой", "другой", "иной", "сам", "сама", "само", "сами",
  "кто", "что", "кого", "чего", "кому", "чему", "кем", "чем", "какой", "чей", "который",
  "кто-то", "что-то", "никто", "ничто", "некого", "нечего",
  // Prepositions
  "в", "во", "на", "с", "со", "к", "ко", "по", "о", "об", "обо", "от", "ото", "до",
  "из", "изо", "у", "за", "над", "надо", "под", "подо", "перед", "передо", "при",
  "про", "без", "безо", "для", "ради", "через", "сквозь", "между", "около", "вокруг", "после", "кроме", "вместо",
  // Conjunctions & Particles
  "и", "а", "но", "да", "или", "либо", "то", "ни", "же", "ли", "бы", "б",
  "чтобы", "чтоб", "если", "когда", "пока", "хотя", "потому", "так", "как", "будто", "словно", "чем",
  "не", "ни", "уже", "уж", "ещё", "даже", "лишь", "только", "ведь", "вон", "вот", "очень", "совсем"
];
const JA_FUNCTION_WORDS: string[] = [
  // Case, Binding & Conjunctive Particles (助詞)
  "は", "が", "を", "に", "へ", "と", "で", "から", "まで", "より", "の", "や", "か",
  "も", "ね", "よ", "な", "わ", "ぞ", "ぜ", "さ", "かな", "かしら",
  "だけ", "しか", "ばかり", "ほど", "くらい", "ぐらい", "など", "なんか", "なんて",
  "こそ", "さえ", "すら", "でも", "だって", "って",
  "けれど", "けれども", "けど", "が", "のに", "ので", "し", "たり", "ながら", "ば", "たら", "なら", "ても", "でも",
  // Demonstratives (こそあど) & Pronouns
  "これ", "それ", "あれ", "どれ", "この", "その", "あの", "どの",
  "ここ", "そこ", "あそこ", "どこ", "こちら", "そちら", "あちら", "どちら",
  "こう", "そう", "ああ", "どう", "こんな", "そんな", "あんな", "どんな",
  "私", "わたし", "僕", "ぼく", "俺", "おれ", "あなた", "君", "きみ", "彼", "かれ", "彼女", "かのじょ",
  "私たち", "彼ら", "誰", "だれ", "何", "なに", "なん", "いつ", "なぜ",
  // Auxiliaries, Copula & Formal Nouns (助動詞・形式名詞)
  "だ", "です", "である", "ます", "ました", "ません", "でした", "ない", "なかった",
  "たい", "たがる", "らしい", "ようだ", "みたいだ", "そうだ", "だろう", "でしょう",
  "する", "した", "して", "いる", "いた", "いて", "ある", "あった", "あって",
  "れる", "られる", "せる", "させる", "こと", "もの", "ため", "よう", "ところ", "わけ", "はず", "つもり"
];
const ZH_SIMPLIFIED_FUNCTION_WORDS: string[] = [
// Structural, Aspect & Modal Particles (助词)
"的", "地", "得", "了", "着", "过", "吗", "呢", "吧", "啊", "呀", "哇", "啦", "嘛", "罢了", "而已",
// Pronouns & Demonstratives
"我", "你", "您", "他", "她", "它", "我们", "你们", "他们", "她们", "它们", "咱们", "自己", "别人", "大家",
"这", "这个", "这些", "这里", "这儿", "这么", "这样",
"那", "那个", "那些", "那里", "那儿", "那么", "那样",
"哪", "哪个", "哪些", "哪里", "哪儿", "怎么", "怎么样", "什么", "谁", "多少", "几", "为什么",
// Prepositions & Coverbs (介词)
"在", "从", "自", "自从", "到", "向", "往", "朝", "对", "对于", "关于", "至于",
"把", "被", "叫", "让", "给", "替", "为", "为了", "因为", "由于", "按照", "根据", "通过", "经过", "除了", "连",
// Conjunctions (连词)
"和", "跟", "与", "同", "及", "以及", "或", "或者", "还是", "而", "而且", "并且", "并", "不但", "不仅",
"但是", "可是", "然而", "却", "不过", "只是", "虽然", "尽管", "即使", "哪怕",
"如果", "假如", "假设", "要是", "只要", "只有", "除非", "无论", "不管",
"所以", "因此", "因而", "于是", "既然", "那么",
// Adverbs, Auxiliaries & Negation
"不", "没", "没有", "别", "莫", "非", "未", "是", "有", "会", "能", "能够", "可以", "可能", "应该", "应当", "必须", "得", "要", "想", "愿意",
"很", "非常", "太", "更", "最", "挺", "十分", "极", "都", "也", "还", "就", "才", "再", "又", "已经", "正在", "将", "曾", "曾经", "只", "仅"
];
const ZH_TRADITIONAL_FUNCTION_WORDS: string[] = [
// Structural, Aspect & Modal Particles
"的", "地", "得", "了", "著", "過", "嗎", "呢", "吧", "啊", "呀", "哇", "啦", "嘛", "罷了", "而已",
// Pronouns & Demonstratives
"我", "你", "您", "他", "她", "它", "牠", "我們", "你們", "他們", "她們", "它們", "咱們", "自己", "別人", "大家",
"這", "這個", "這些", "這裡", "這兒", "這麼", "這樣",
"那", "那個", "那些", "那裡", "那兒", "那麼", "那樣",
"哪", "哪個", "哪些", "哪裡", "哪兒", "怎麼", "怎麼樣", "什麼", "誰", "多少", "幾", "為什麼",
// Prepositions & Coverbs
"在", "從", "自", "自從", "到", "向", "往", "朝", "對", "對於", "關於", "至於",
"把", "被", "叫", "讓", "給", "替", "為", "為了", "因為", "由於", "按照", "根據", "通過", "經過", "除了", "連",
// Conjunctions
"和", "跟", "與", "同", "及", "以及", "或", "或者", "還是", "而", "而且", "並且", "並", "不但", "不僅",
"但是", "可是", "然而", "卻", "不過", "只是", "雖然", "儘管", "即使", "哪怕",
"如果", "假如", "假設", "要是", "只要", "只有", "除非", "無論", "不管",
"所以", "因此", "因而", "於是", "既然", "那麼",
// Adverbs, Auxiliaries & Negation
"不", "沒", "沒有", "別", "莫", "非", "未", "是", "有", "會", "能", "能夠", "可以", "可能", "應該", "應當", "必須", "得", "要", "想", "願意",
"很", "非常", "太", "更", "最", "挺", "十分", "極", "都", "也", "還", "就", "才", "再", "又", "已經", "正在", "將", "曾", "曾經", "只", "僅"
];
const KO_FUNCTION_WORDS: string[] = [
  // Case, Auxiliary & Conjunctive Particles (조사)
  "은", "는", "이", "가", "을", "를", "의", "에", "에서", "에게", "한테", "께",
  "으로", "로", "와", "과", "랑", "이랑", "하고", "보다", "처럼", "만큼", "같이",
  "도", "만", "까지", "부터", "조차", "마저", "밖에", "마다", "씩", "이나", "나",
  "든지", "이든지", "라도", "이라도", "야", "이야", "아", "어", "여", "이여",
  // Pronouns & Demonstratives (대명사 / 관형사)
  "나", "저", "내", "제", "우리", "저희", "너", "네", "너희", "당신", "그", "그녀",
  "그들", "자기", "자신", "누구", "누가", "무엇", "뭐", "어디", "언제", "어느", "무슨", "어떤",
  "이것", "그것", "저것", "이거", "그거", "저거", "여기", "거기", "저기", "이", "그", "저",
  "이런", "그런", "저런", "이렇게", "그렇게", "저렇게", "모든", "각", "여러", "다른", "아무",
  // Conjunctive Adverbs & Discourse Markers (접속부사)
  "그리고", "그러나", "하지만", "그런데", "그래서", "그러므로", "따라서", "그러면", "그럼",
  "또는", "혹은", "아니면", "즉", "곧", "왜냐하면", "비록", "만약", "만일", "게다가", "더욱이",
  // Auxiliary Verbs/Adjectives, Bound Nouns & Negation (보조용언 / 의존명사 / 부정)
  "이다", "입니다", "이에요", "예요", "아니다", "아니에요", "아닙니다",
  "있다", "있습니다", "있어요", "없다", "없습니다", "없어요",
  "하다", "합니다", "해요", "되다", "됩니다", "돼요",
  "것", "거", "수", "때", "중", "등", "뿐", "대로", "만큼", "때문에", "위해", "대해",
  "안", "못", "아주", "매우", "너무", "정말", "진짜", "참", "더", "덜", "가장", "제일", "잘", "다", "모두", "또", "다시", "이미", "벌써", "아직"
];
const AR_FUNCTION_WORDS: string[] = [
  // Pronouns (Independent & Attached/Relative/Demonstrative) (الضمائر وأسماء الإشارة والأسماء الموصولة)
  "أنا", "نحن", "أنت", "أنتِ", "أنتما", "أنتم", "أنتن", "هو", "هي", "هما", "هم", "هن",
  "إياي", "إيانا", "إياك", "إياكما", "إياكم", "إياكن", "إياه", "إياها", "إياهما", "إياهم", "إياهن",
  "هذا", "هذه", "هذان", "هاتان", "هؤلاء", "ذلك", "تلك", "أولئك", "هنا", "هناك", "هنالك",
  "الذي", "التي", "اللذان", "اللتان", "الذين", "اللاتي", "اللواتي", "من", "ما", "ماذا", "أي", "أية",
  // Prepositions & Locatives (حروف الجر والظروف)
  "في", "من", "إلى", "على", "عن", "مع", "عند", "لدى", "لدن", "بين", "فوق", "تحت",
  "أمام", "خلف", "وراء", "حول", "دون", "بدون", "سوى", "غير", "ضد", "نحو", "تجاه", "خلال", "عبر", "منذ", "مذ", "حتى", "كي", "لكي",
  "ب", "ل", "ك", "و", "ف",
  // Conjunctions & Interrogatives (حروف العطف وأدوات الاستفهام والشرط)
  "و", "ف", "ثم", "أو", "أم", "بل", "لكن", "لكنّ", "إما", "إذا", "إن", "لو", "لولا", "لما", "كلما", "بينما", "حيثما", "كما", "لأن", "بما",
  "هل", "أ", "أين", "متى", "كيف", "لماذا", "كم",
  // Particles, Negation & Auxiliary Verbs (أدوات النفي والتوكيد وكان وأخواتها وإن وأخواتها)
  "لا", "لم", "لن", "ليس", "ليست", "ليسوا", "ما", "إنّ", "أنّ", "كأنّ", "ليت", "لعلّ",
  "قد", "لقد", "سوف", "س", "يا", "أيها", "أيتها",
  "كان", "كانت", "كانوا", "يكون", "تكون", "أصبح", "صار", "ظل", "بات", "مازال", "لايزال",
  "كل", "بعض", "جميع", "كلا", "كلتا", "جداً", "فقط", "أيضاً", "هكذا", "كذلك"
];
const HI_FUNCTION_WORDS: string[] = [
  // Postpositions (परसर्ग / कारक चिह्न)
  "का", "के", "की", "को", "से", "में", "पर", "ने", "तक", "लिए", "द्वारा",
  "साथ", "पास", "ऊपर", "नीचे", "अंदर", "बाहर", "आगे", "पीछे", "पहले", "बाद", "बीच", "तरफ", "ओर", "बिना", "बगैर", "अलावा", "सिवा", "बारे", "अनुसार",
  // Pronouns & Demonstratives (सर्वनाम)
  "मैं", "हम", "तू", "तुम", "आप", "यह", "वह", "ये", "वे",
  "मेरा", "मेरी", "मेरे", "हमारा", "हमारी", "हमारे", "तेरा", "तेरी", "तेरे", "तुम्हारा", "तुम्हारी", "तुम्हारे", "आपका", "आपकी", "आपके",
  "इसका", "इसकी", "इसके", "उसका", "उसकी", "उसके", "इनका", "इनकी", "इनके", "उनका", "उनकी", "उनके", "अपना", "अपनी", "अपने",
  "मुझे", "हमें", "तुझे", "तुम्हें", "आपको", "इसे", "उसे", "इन्हें", "उन्हें", "मुझको", "हमको", "तुमको", "इसको", "उसको",
  "इस", "उस", "इन", "उन", "जिस", "जिन", "किस", "किन",
  "जो", "जिसे", "जिन्हें", "जिसका", "जिसकी", "जिसके", "कौन", "क्या", "कब", "कहाँ", "कैसे", "क्यों", "कितना", "कितनी", "कितने",
  "कोई", "कुछ", "सब", "सभी", "सारा", "सारी", "सारे", "हर", "प्रत्येक", "अन्य", "दूसरा", "दूसरी", "दूसरे", "स्वयं", "खुद",
  // Conjunctions (समुच्चयबोधक)
  "और", "तथा", "एवं", "या", "अथवा", "किंतु", "परंतु", "पर", "लेकिन", "मगर", "बल्कि",
  "कि", "क्योंकि", "चूँकि", "इसलिए", "अतः", "तो", "यदि", "अगर", "यद्यपि", "हालांकि", "फिर", "भी", "जब", "तब", "जहाँ", "वहाँ", "जैसे", "वैसे",
  // Auxiliary Verbs, Modals & Particles (सहायक क्रियाएँ / निपात / क्रियाविशेषण)
  "है", "हैं", "हूँ", "हो", "था", "थी", "थे", "थीं", "होना", "होता", "होती", "होते", "हुआ", "हुई", "हुए", "होगा", "होगी", "होंगे",
  "सकना", "सकता", "सकती", "सकते", "सका", "सकी", "सके", "चुकना", "चुका", "चुकी", "चुके", "चाहिए", "पड़ना", "पड़ता", "पड़ा",
  "नहीं", "न", "मत", "ही", "भी", "तो", "तक", "भर", "सिर्फ", "केवल", "बहुत", "अधिक", "ज्यादा", "कम", "अभी", "अब", "यहाँ", "वहाँ", "ऐसे", "ऐसे ही"
];
const UK_FUNCTION_WORDS: string[] = [
  // Pronouns & Determiners (Займенники та означальні слова)
  "я", "ти", "він", "вона", "воно", "ми", "ви", "вони",
  "мене", "тебе", "його", "її", "нас", "вас", "їх",
  "мені", "тобі", "йому", "їй", "нам", "вам", "їм",
  "мною", "тобою", "ним", "нею", "нами", "вами", "ними",
  "себе", "собі", "собою",
  "мій", "моя", "моє", "мої", "твій", "твоя", "твоє", "твої",
  "наш", "наша", "наше", "наші", "ваш", "ваша", "ваше", "ваші",
  "свій", "своя", "своє", "свої", "їхній", "їхня", "їхнє", "їхні",
  "цей", "ця", "це", "ці", "той", "та", "те", "ті", "такий", "така", "таке", "такі",
  "весь", "вся", "все", "всі", "увесь", "уся", "усе", "усі",
  "кожний", "кожна", "кожне", "кожні", "кожен", "будь-який", "інший", "інша", "інше", "інші",
  "сам", "сама", "саме", "самі", "самий",
  "хто", "що", "кого", "чого", "кому", "чому", "ким", "чим",
  "який", "яка", "яке", "які", "чий", "чия", "чиє", "чиї", "котрий", "котра", "котре", "котрі",
  "хтось", "щось", "ніхто", "ніщо", "нікого", "нічого", "дехто", "дещо",
  // Prepositions (Прийменники)
  "в", "у", "ув", "уві", "вві", "на", "з", "із", "зі", "зо", "до", "по",
  "о", "об", "від", "од", "за", "над", "наді", "під", "піді", "перед", "переді",
  "при", "про", "без", "для", "заради", "через", "крізь", "між", "поміж",
  "біля", "коло", "навколо", "після", "крім", "окрім", "замість", "серед", "щодо", "проти", "вздовж", "поперек",
  // Conjunctions & Particles (Сполучники та частки)
  "і", "й", "та", "а", "але", "проте", "однак", "зате", "або", "чи", "ні",
  "же", "ж", "лише", "тільки", "б", "би", "бо", "адже", "тому",
  "щоб", "щоби", "якщо", "якби", "коли", "поки", "доки", "хоч", "хоча", "так", "як", "наче", "неначе", "ніби", "нібито", "ніж", "аніж",
  "не", "ані", "вже", "уже", "ще", "навіть", "ось", "он", "от", "дуже", "зовсім", "майже", "також", "теж"
];
const ID_FUNCTION_WORDS: string[] = [
  // Pronouns & Demonstratives (Kata Ganti & Kata Tunjuk)
  "saya", "aku", "ku", "kamu", "engkau", "kau", "mu", "anda", "dia", "ia", "nya",
  "beliau", "kami", "kita", "kalian", "mereka",
  "ini", "itu", "sini", "situ", "sana", "begini", "begitu",
  "apa", "siapa", "mana", "kapan", "bilamana", "bagaimana", "mengapa", "kenapa", "berapa",
  "yang", "sesuatu", "seseorang", "masing-masing", "sendiri",
  // Prepositions (Kata Depan / Preposisi)
  "di", "ke", "dari", "pada", "kepada", "daripada", "dalam", "atas", "bawah",
  "antara", "dengan", "tanpa", "untuk", "bagi", "guna", "demi", "buat",
  "tentang", "mengenai", "terhadap", "oleh", "sejak", "semenjak", "sampai", "hingga",
  "selama", "sebelum", "sesudah", "setelah", "sekitar", "menurut", "melalui", "lewat", "bersama", "selain", "kecuali",
  // Conjunctions (Kata Hubung / Konjungsi)
  "dan", "serta", "atau", "tetapi", "tapi", "namun", "melainkan", "sedangkan", "padahal",
  "karena", "sebab", "oleh karena", "sehingga", "maka", "akibatnya",
  "jika", "kalau", "apabila", "bila", "jikalau", "asal", "asalkan", "andaikan", "seandainya",
  "walaupun", "meskipun", "biarpun", "kendati", "sungguhpun",
  "bahwa", "agar", "supaya", "ketika", "saat", "waktu", "tatkala", "sewaktu", "sementara", "sambil", "seraya",
  // Auxiliaries, Modals, Quantifiers & Particles (Kata Tugas, Modalitas & Partikel)
  "adalah", "ialah", "merupakan", "yaitu", "yakni",
  "akan", "sedang", "tengah", "telah", "sudah", "belum", "masih", "pernah",
  "bisa", "dapat", "mampu", "boleh", "harus", "wajib", "perlu", "mesti", "mau", "ingin", "hendak",
  "tidak", "tak", "bukan", "jangan", "tiada",
  "sangat", "amat", "sekali", "terlalu", "paling", "lebih", "kurang", "cukup", "agak", "hampir",
  "juga", "pula", "pun", "lagi", "hanya", "cuma", "saja", "semua", "seluruh", "segala", "setiap", "tiap", "banyak", "sedikit", "beberapa", "para", "sang", "si", "kah", "lah", "tah"
];
const FIL_FUNCTION_WORDS: string[] = [
  // Case Markers & Linkers (Pananda at Pang-angkop)
  "ang", "ng", "sa", "mga", "si", "ni", "kay", "sina", "nina", "kina", "na", "g",
  // Pronouns & Demonstratives (Panghalip)
  "ako", "ko", "akin", "ikaw", "ka", "mo", "iyo", "siya", "niya", "kanya", "kaniya",
  "kami", "namin", "amin", "tayo", "natin", "atin", "kayo", "ninyo", "inyo", "sila", "nila", "kanila",
  "ito", "nito", "dito", "rito", "iyan", "niyan", "diyan", "riyan", "iyon", "noon", "doon", "roon",
  "ganito", "ganyan", "ganoon", "gayon",
  "ano", "sino", "kanino", "nino", "alin", "saan", "nasaan", "kailan", "paano", "bakit", "magkano", "ilan", "gaano",
  "lahat", "bawat", "iba", "ibang", "marami", "kaunti", "konti", "ilan", "sinuman", "anuman", "saanman", "kailanman", "sarili",
  // Prepositions & Locatives (Pang-ukol)
  "para", "ukol", "tungkol", "hinggil", "laban", "ayon", "alinsunod", "mula", "buhat", "hanggang",
  "dahil", "sanhi", "bunga", "pamamagitan", "loob", "labas", "itaas", "ibabaw", "ilalim", "harap", "likod", "tabi", "gitna", "pagitan", "kabila", "bukod", "maliban", "walang", "may", "mayroon", "meron",
  // Conjunctions (Pangatnig)
  "at", "o", "ni", "pero", "ngunit", "subalit", "datapwat", "bagaman", "kahit", "kasi", "sapagkat", "palibhasa",
  "kaya", "kung", "kapag", "pag", "basta", "upang", "nang", "habang", "samantala", "bago", "pagkatapos", "matapos", "simula", "tuwing", "parang", "gaya", "tulad",
  // Particles, Modals & Negation (Ingklitik, Modal at Pananggi)
  "ay", "ba", "pa", "na", "nga", "din", "rin", "daw", "raw", "yata", "kaya", "naman", "lang", "lamang", "pala", "sana", "muna", "man", "po", "ho",
  "hindi", "di", "huwag", "wag", "wala",
  "dapat", "kailangan", "maaari", "pwede", "puede", "puwede", "gusto", "nais", "ibig", "ayaw",
  "napaka", "masyado", "masyadong", "mas", "pinaka", "sobra", "sobrang", "medyo", "halos", "talaga", "talagang", "totoo", "totoong"
];
const VI_FUNCTION_WORDS: string[] = [
  // Classifiers, Articles & Quantifiers (Loại từ & Lượng từ)
  "cái", "con", "chiếc", "người", "cây", "quả", "trái", "bức", "tấm", "tờ", "quyển", "cuốn", "bài", "bộ", "cặp", "đôi",
  "những", "các", "mỗi", "mọi", "từng", "vài", "một vài", "nhiều", "ít", "tất cả", "toàn bộ", "cả", "một",
  // Pronouns & Demonstratives (Đại từ & Chỉ từ)
  "tôi", "tao", "tớ", "mình", "ta", "chúng tôi", "chúng ta", "bọn tôi", "tụi mình",
  "bạn", "cậu", "mày", "các bạn", "bọn mày",
  "anh", "chị", "em", "ông", "bà", "cô", "chú", "bác", "dì", "dượng", "cậu", "mợ", "con", "cháu",
  "nó", "hắn", "y", "họ", "chúng", "chúng nó", "bọn họ", "người ta", "ai", "gì", "cái gì", "đâu", "nào", "bao giờ", "khi nào", "bao nhiêu", "mấy", "sao", "tại sao", "vì sao", "thế nào", "như thế nào",
  "này", "đây", "kia", "đó", "ấy", "đấy", "nọ", "kìa", "thế", "vậy", "như vậy", "như thế",
  // Prepositions (Giới từ)
  "ở", "tại", "từ", "đến", "tới", "vào", "ra", "lên", "xuống", "qua", "sang", "về",
  "trên", "dưới", "trong", "ngoài", "trước", "sau", "giữa", "cạnh", "bên", "gần", "xa",
  "của", "cho", "với", "cùng", "bằng", "về", "theo", "vì", "bởi", "do", "nhờ", "để", "ngoài ra", "trừ",
  // Conjunctions (Liên từ)
  "và", "với", "cùng", "hay", "hoặc", "nhưng", "mà", "song", "tuy", "tuy nhiên", "mặc dù", "dù",
  "vì", "bởi vì", "do", "nên", "cho nên", "vì vậy", "vì thế", "do đó",
  "nếu", "giá", "giá như", "hễ", "miễn là", "trừ khi", "khi", "lúc", "trong khi", "sau khi", "trước khi", "từ khi", "đến khi", "rồi", "thì", "mà", "rằng", "là", "như",
  // Tense/Aspect Markers, Modals, Negation & Final Particles (Phó từ, Trợ từ & Tiểu từ)
  "đã", "đang", "sẽ", "vừa", "mới", "từng", "sắp",
  "không", "chưa", "chẳng", "chả", "đừng", "chớ", "phi",
  "có", "là", "bị", "được", "phải", "cần", "nên", "có thể", "dám", "muốn", "toan", "định",
  "rất", "quá", "lắm", "hơi", "khá", "cực", "vô cùng", "cũng", "vẫn", "còn", "đều", "chỉ", "mỗi", "lại", "nữa", "thêm",
  "à", "ạ", "ơi", "nhé", "nhỉ", "chứ", "đấy", "đó", "mà", "thôi", "vậy", "sao", "hả", "hở"
];
const HAW_FUNCTION_WORDS: string[] = [
  // Determiners, Articles & Demonstratives (Kaʻi)
  "ka", "ke", "nā", "he", "kahi", "kekahi", "kekāhi",
  "kēia", "kēnā", "kēlā", "ua", "ia", "nei", "nā", "lā",
  "koʻu", "kuʻu", "kaʻu", "kō", "kāu", "kona", "kāna",
  "kākou", "kāua", "mākou", "māua", "ʻoukou", "ʻolua", "lākou", "lāua",
  "ko", "kā", "o", "a",
  // Pronouns & Interrogatives (Papani)
  "au", "wau", "ʻoe", "ʻoia", "ia", "kākou", "kāua", "mākou", "māua", "ʻoukou", "ʻolua", "lākou", "lāua",
  "wai", "aha", "hea", "ʻauhea", "pehea", "ʻehia", "ʻahia", "ināhea", "āhea", "no ke aha",
  // Prepositions & Case Markers (ʻAmi)
  "ʻo", "i", "iā", "ma", "mai", "aku", "aʻe", "iho", "me", "no", "nō", "na", "nā",
  "e", "ē", "ā", "pēlā", "pēia", "pēnā", "loko", "waho", "luna", "lalo", "mua", "hope", "waena", "ʻaoʻao",
  // Tense/Aspect Markers, Conjunctions & Particles (ʻAmi Verb / Hui / Hunekuhi)
  "ua", "e", "ana", "ke", "i", "mai", "ʻaʻole", "ʻaʻohe", "ʻole",
  "a", "ā", "akā", "naʻe", "iho", "hoʻi", "nō", "wale", "paha", "anei", "auaneʻi",
  "inā", "i", "o", "ʻoiai", "no ka mea", "i mea e", "me he mea lā", "like", "ʻoi", "loa", "nui", "iki", "pau", "hou"
];
const SM_FUNCTION_WORDS: string[] = [
  // Articles & Demonstratives
  "le", "se", "ni", "ā", "lā", "lenei", "lenā", "lelā", "nei", "nā", "lā", "ia",
  // Pronouns & Possessives
  "aʻu", "ʻou", "ʻoe", "ʻe", "ia", "na", "tātou", "tāʻua", "mātou", "māʻua", "ʻoutou", "ʻoulua", "lātou", "lāʻua",
  "loʻu", "laʻu", "lou", "lau", "lona", "lana", "lotātou", "latātou", "lotāʻua", "latāʻua",
  "lomātou", "lamātou", "lomāʻua", "lamāʻua", "loʻoutou", "laʻoutou", "loʻoulua", "laʻoulua", "lolātou", "lalātou", "lolāʻua", "lalāʻua",
  "o", "a", "lo", "la",
  // Interrogatives
  "ai", "ā", "fea", "ofea", "afea", "anafea", "faʻapefea", "fia", "ʻaiseā", "pe",
  // Prepositions & Directionals
  "i", "iā", "mo", "ma", "mai", "atu", "aʻe", "ifo", "e", "talu", "seʻia", "vagana",
  "totonu", "fafo", "luga", "lalo", "luma", "tua", "totogatonu", "tafatafa", "va",
  // Tense/Aspect Markers, Conjunctions & Particles
  "ʻua", "sa", "na", "e", "te", "ʻoloʻo", "ʻo", "ʻia", "seʻi", "neʻi",
  "lē", "leai", "ʻaua", "soia",
  "ma", "ae", "peitaʻi", "po", "pe", "afai", "ana", "ina", "ʻina", "auā", "ona", "talu ai", "e ui lava",
  "foʻi", "lava", "naʻo", "tau", "tele", "itiiti", "uma", "toe", "faʻapea", "pei"
];

export const FillerWordsRef: Record<string, string[]> = {
  'en': EN_FUNCTION_WORDS,
  'fr': FR_FUNCTION_WORDS,
  'de': DE_FUNCTION_WORDS,
  'de-DE': DE_FUNCTION_WORDS,
  'de-AT': [...DE_FUNCTION_WORDS, "eh", "fei", "gell", "heuer", "jänner", "obschon"],
  'ru': RU_FUNCTION_WORDS,
  'ru-Cyrl': RU_FUNCTION_WORDS,
  'uk': UK_FUNCTION_WORDS,
  'hi': HI_FUNCTION_WORDS,
  'fil': FIL_FUNCTION_WORDS,
  'sm': SM_FUNCTION_WORDS,
  'id': ID_FUNCTION_WORDS,
  'ar': AR_FUNCTION_WORDS,
  'vi': VI_FUNCTION_WORDS,
  'ko': KO_FUNCTION_WORDS,
  'haw': HAW_FUNCTION_WORDS,
  'hwc': [...EN_FUNCTION_WORDS, ...HAW_FUNCTION_WORDS],
  'es': ES_FUNCTION_WORDS,
  'es-MX': [...ES_FUNCTION_WORDS, "acá", "allá", "mero", "órale", "pues"],
  'es-AR': [...ES_FUNCTION_WORDS, "vos", "che", "acá", "allá", "re"],
  'ja': JA_FUNCTION_WORDS,
  'zh': ZH_SIMPLIFIED_FUNCTION_WORDS,
  'zh-CN': ZH_SIMPLIFIED_FUNCTION_WORDS,
  'zh-TW': ZH_TRADITIONAL_FUNCTION_WORDS
}

export function getHSLColor(hue: number, sat: number, lit: number): string {
  return `hsl(${hue}, ${sat}%, ${lit}%)`
}

export interface WCGenData {
  wordcloud: Word[],
  totalwords: number,
}

export function getSupportedLocales(): Array<string> {
  const languageTags: Array<string> = [];
  for (const lang of Object.keys(languageSet)) {
    languageTags.push(lang)
  }
  return Intl.Segmenter.supportedLocalesOf(languageTags);
}

export function generateWordCloudData(sourceText: string, language: string, filteringstyle: string): WCGenData {
  // console.log(getSupportedLocales())
  // Splitting text by words in language
  const words: string[] = [];
  const SegmRef: Intl.Segmenter = new Intl.Segmenter(language, {granularity: 'word'});
  const segments: Intl.Segments = SegmRef.segment(sourceText.toUpperCase());

  for (const segment of segments) {
    if (segment.isWordLike) {
      words.push(segment.segment);
    }
  }
  // Counting word repetitions
  const wordCountingBuffer: Record<string, number> = words.reduce<Record<string, number>>((acc, word) => {
    acc[word] = (acc[word] ?? 0) + 1;
    return acc;
  }, {});
  // Organizing counted words into array data
  const worddata: Word[] = [];
  const fillerset = new Set<string>(FillerWordsRef[language]);
  let isfiller: boolean = false;
  for (const key of Object.keys(wordCountingBuffer)) {
    isfiller = fillerset.has(key.toLowerCase()); // using table look up for better performance instead of array scanning
    if (isfiller) {
      if (filteringstyle !== 'RemoveFiller') {
        let wordvalue: number = wordCountingBuffer[key];
        if (filteringstyle === 'IgnoreFiller') { wordvalue = wordvalue *-1 }
        worddata.push(
        {
          'text': key,
          'value': wordvalue,
          'id': 0,
          'wordcloudId': 0,
          'annotation': null,
        })
      }
    } else {
      worddata.push(
      {
        'text': key,
        'value': wordCountingBuffer[key],
        'id': 0,
        'wordcloudId': 0,
        'annotation': null,
      }
    )
    }
  }
  worddata.sort((a: Word, b: Word)=> b.value - a.value)
  const totalcounter: number = worddata.reduce((sum, word) => sum + Math.abs(word.value), 0);
  // console.log(totalcounter);
  const newWCD: WCGenData = {
      wordcloud: worddata,
      totalwords: totalcounter,
  }
  // returns object containing array of counted words and total words in text
  return newWCD
}

export function truncateString(str: string, limit: number) {
  if (str.length < limit) {
    return str;
  }
  return str.slice(0, (limit - 3)) + '...'
}

export function getFormattedData(wordcloud?: Word[], visiblewords?: number): Word[] {
  if (!wordcloud || !visiblewords) {
    return []
  }
  const formattedData: Word[] = [];
  let visibleTotal: number = 0;
  for (let i: number = 0; i < Math.min(visiblewords, wordcloud.length); i++) {
    formattedData.push(
      {
        'text': truncateString(wordcloud[i].text, 40),
        'value': Math.abs(wordcloud[i].value),
        'id': 0,
        'wordcloudId': 0,
        'annotation': wordcloud[i].annotation,
      }
    )
    visibleTotal += Math.abs(wordcloud[i].value);
  }
  if (formattedData.length == 0) {
    return []
  }
  const scaleFactor: number = 1000 / (formattedData[0].value/ visibleTotal)
  for (let i: number = 0; i < Math.min(visiblewords, formattedData.length); i++) {
    formattedData[i].value = formattedData[i].value * scaleFactor / visibleTotal;
  }
  return formattedData;
}

export function stringToHslColor(
  seed: string,
  saturation: number = 70,
  lightness: number = 50
): string {
  // 1. Create a numeric hash from the string
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }

  // 2. Map the hash to a Hue value between 0 and 359
  const hue = Math.abs(hash) % 360;

  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

export interface WCAnalytics {
  totalwordcount: number,
  uniquecount: number, // count of words in word list
  uniquepercent: number, // percentage of unique out of source total
  clouduniquepercent: number, // percentage of words in cloud out of total unqiue words
  cloudtotalvalue: number, // total value of words in cloud display
  cloudvaluepercent: number, // percentage of cloud value out of to source total

  cloudvalueavg: number,  // average value of words in cloud
  cloudvaluestd: number,  // standard deviation ^
  cloudcharavg: number,   // average character count of words in cloud  
  cloudcharstd: number,   // standard dev ^

  wordvalueavg: number,
  wordvaluestd: number,
  wordcharavg: number,
  wordcharstd: number,
  ignoredvaluetotal: number,
  ignoredvalueavg: number,
  ignoredvaluepercent: number,

  cloudslope: number,
}

export function calculateCloudAnalytics(words: Word[], sourceTotal: number, displayCount: number): WCAnalytics | CloudAnalytics {
  // initial sorting of word total word list
  words.sort((a: Word, b: Word)=> b.value - a.value);
  const result: WCAnalytics = {
    totalwordcount: sourceTotal,
    uniquecount: words.length,
    uniquepercent: words.length / sourceTotal *100,
    clouduniquepercent: 0,
    cloudtotalvalue: 0,
    cloudvaluepercent: 0,
    cloudvalueavg: 0,
    cloudvaluestd: 0,
    cloudcharavg: 0,
    cloudcharstd: 0,
    wordvalueavg: 0,
    wordvaluestd: 0,
    wordcharavg: 0,
    wordcharstd: 0,

    ignoredvaluetotal: 0,
    ignoredvalueavg: 0,
    ignoredvaluepercent: 0,

    cloudslope: 0,
  }
  const cloudWordsCount: number =  Math.min(displayCount, words.length);
  const valueTrack: number[] = [];
  const charTrack: number[] = [];
  const ignoredTrack: number[] = [];
  result.clouduniquepercent = cloudWordsCount / words.length;
  for (let i = 0; i < cloudWordsCount; i++) {
    result.cloudtotalvalue += Math.abs(words[i].value);
    valueTrack.push(Math.abs(words[i].value))
    for (let j = 0; j < Math.abs(words[i].value); j++) {
      charTrack.push(words[i].text.length) // per word instance not just each uniwue word
    }
  }
  result.cloudvaluepercent = result.cloudtotalvalue / sourceTotal *100
  result.cloudvalueavg = valueTrack.reduce((sum, val) => sum + val, 0) / valueTrack.length;
  result.cloudvaluestd = getStandardDeviation(valueTrack, result.cloudvalueavg);
  result.cloudcharavg = charTrack.reduce((sum, val) => sum + val, 0) / charTrack.length;
  result.cloudcharstd = getStandardDeviation(charTrack, result.cloudcharavg);

  for (let i = cloudWordsCount; i < words.length; i++) {
    valueTrack.push(Math.abs(words[i].value))
    for (let j = 0; j < Math.abs(words[i].value); j++) {
      charTrack.push(words[i].text.length)
    }
    if (words[i].value < 0) {
      ignoredTrack.push(Math.abs(words[i].value))
    }
  }
  result.wordvalueavg = valueTrack.reduce((sum, val) => sum + val, 0) / valueTrack.length;
  result.wordvaluestd = getStandardDeviation(valueTrack, result.wordvalueavg);
  result.wordcharavg = charTrack.reduce((sum, val) => sum + val, 0) / charTrack.length;
  result.wordcharstd = getStandardDeviation(charTrack, result.wordcharavg);
  if (ignoredTrack.length > 0) {
    result.ignoredvaluetotal = ignoredTrack.reduce((sum, val) => sum + val, 0);
    result.ignoredvalueavg = result.ignoredvaluetotal / ignoredTrack.length;
  }
  result.ignoredvaluepercent = result.ignoredvaluetotal / sourceTotal * 100;

  const cloudpoints: DataPoint[] = words.slice(0, cloudWordsCount).map((w, i) => ({x: cloudWordsCount -1 -i, y: Math.abs(w.value)}))
  const trendlinedata: DataPoint[] = calculateBestFitLine(cloudpoints);
  if (trendlinedata.length == 2) {
    result.cloudslope = (trendlinedata[1].y - trendlinedata[0].y) / (trendlinedata[1].x - trendlinedata[0].x);
  }
  return result;
}

export function calculateBestFitLine(points: DataPoint[]): DataPoint[] {
  const n = points.length;
  if (n < 2) return [];

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  let minX = points[0].x;
  let maxX = points[0].x;

  for (const point of points) {
    sumX += point.x;
    sumY += point.y;
    sumXY += point.x * point.y;
    sumXX += point.x * point.x;

    if (point.x < minX) minX = point.x;
    if (point.x > maxX) maxX = point.x;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return [
    { x: minX, y: slope * minX + intercept },
    { x: maxX, y: slope * maxX + intercept },
  ];
}

function getStandardDeviation(values: number[], mean: number, useSample = false): number {
  const n = values.length;
  if (n === 0) return 0;
  if (useSample && n === 1) return 0;
  
  const squaredDiffSum = values.reduce((sum, val) => {
    const diff = val - mean;
    return sum + diff * diff;
  }, 0);
  
  const variance = squaredDiffSum / (useSample ? n - 1 : n);
  return Math.sqrt(variance);
}

export const clamp = (val: number, min = 0, max = 1): number => 
  Math.min(max, Math.max(min, val));

export function inverseLerp(start: number, end: number, value: number): number {
  if (start === end) return 0; // Prevent division by zero
  return (value - start) / (end - start);
}

