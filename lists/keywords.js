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

    // Apuestas / Gambling (Existentes)
    "casino", "gambling", "betting", "gambling addiction"
  ]
};

// Shared defaults make the arrays available to background and content contexts.
const DEFAULT_DOMAIN_SETTINGS = {
  social: false,
  youtube: false,
  gambling: false,
  custom: false
};
