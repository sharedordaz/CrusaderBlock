// Keywords are matched as whole phrases, case-insensitively.
const KEYWORDS = {
  // Text matching these entries is replaced with ASCII bricks.
  censor: [
    // Generales / Etiquetas
    "profanity", "explicit", "nsfw", "nsfl", "r34", "rule34", "erotica",

    // Pornografía y plataformas (Inglés / Global)
    "porn", "pornography", "pornhub", "xvideos", "xnxx", "xhamster",
    "redtube", "youporn", "brazzers", "onlyfans", "chaturbate",
    "camgirl", "camwhore", "hentai", "doujinshi", "ecchi", "jav",

    // Términos y actos sexuales explícitos (Inglés)
    "blowjob", "handjob", "footjob", "titjob", "rimjob", "deepthroat",
    "creampie", "cumshot", "bukkake", "gangbang", "threesome", "foursome",
    "orgy", "bdsm", "fetish", "voyeur", "upskirt", "milf", "gilf",
    "masturbate", "masturbation", "fap", "fapping", "dildo", "fleshlight",
    "buttplug", "anal sex", "oral sex", "sex tape", "sex cam", "cybersex",
    "nude pics", "send nudes", "dick pic", "stripclub", "stripper",
    "escort", "prostitute", "prostitution", "hooker", "brothel",
    "pussy", "boobs", "tits", "titties", "horny", "slut", "whore",
    "cunnilingus", "fellatio", "pegging", "fingering", "squirting",

    // Pornografía y términos sexuales explícitos (Español)
    "porno", "pornografía", "pornografia", "videos porno", "peliculas porno",
    "sexo oral", "sexo anal", "sexo en vivo", "cibersexo", "sexting",
    "masturbación", "masturbacion", "masturbarse", "eyaculación", "eyaculacion",
    "orgasmo", "fetiche", "fetichismo", "erótico", "erotico", "sadomasoquismo",
    "prostituta", "prostitución", "prostitucion", "burdel", "teibol", "table dance",
    "desnudos", "fotos desnuda", "fotos desnudo", "pack filtrado",
    "mamada", "felación", "felacion", "follar", "follada", "culiar",
    "cachondo", "cachonda", "tetas", "tetona", "culona", "verga", "pija",
    "chocho", "puta", "putas", "zorra", "trío sexual", "trio sexual",
    "orgía", "orgia", "consolador", "vibrador", "lubricante sexual",

    // Actrices y actores de la industria para adultos (Global / Hispano)
    "mia khalifa", "lana rhoades", "riley reid", "abella danger", "mia malkova",
    "angela white", "eva elfie", "lisa ann", "brandi love", "sasha grey",
    "asa akira", "dani daniels", "nicole aniston", "madison ivy", "leah gotti",
    "adriana chechik", "sweetie fox", "autumn falls", "emily willis", "valentina nappi",
    "kendra lust", "cory chase", "chloe surreal", "gina valentina", "elsajean", "elsa jean",
    "piper perri", "violet myers", "karlee grey", "gabbie carter", "blake blossom",
    "johnny sins", "jordi el niño polla", "jordi enp", "nacho vidal", "rocco siffredi",
    "manuel ferrara", "danny d", "keiran lee", "lexington steele", "james deen",
    "alex marin", "alex marín", "mia marin", "mia marín", "giselle montes",
    "yamileth ramirez", "karely ruiz", "esperanza gomez", "esperanza gómez",
    "apolonia lapiedra", "amarna miller", "celia blanco", "lucia lapiedra",

    // Apuestas / Gambling (Existentes)
    "casino", "gambling", "betting", "gambling addiction"
  ]
};

// Shared defaults make the arrays available to background and content contexts.
const DEFAULT_DOMAIN_SETTINGS = {
  social: false,
  youtube: false,
  gambling: false,
  piracy: false,
  custom: false,
  blockIframes: false,
  blockAllIframes: false,
  blockImages: false,
  blockVideos: false
};
