/* Ознаки для розбору німецьких листів: хто відправник, наскільки терміново, що робити. Підказка, а не юридична оцінка. */
window.LETTER_RULES = {
 "senders": [
  {
   "id": "inkasso",
   "n": "Фірма зі стягнення боргів (Inkasso)",
   "re": [
    "inkasso(?![a-zäöüß-]*[\\s\\S]{0,25}(?:beauftrag|[uü]bergeb|abgeb|abzugeb|einschalt|einzuschalt|einleit|weiterleit))",
    "forderungs(?:management|einzug|service)",
    "creditreform|riverty|intrum|lowell|\\bcoeo\\b|pair\\s*finance|\\bpaigo\\b|\\bEOS\\b|infoscore|accredis|alektum"
   ],
   "group": "other"
  },
  {
   "id": "gv",
   "n": "Судовий виконавець (Gerichtsvollzieher)",
   "re": [
    "gerichtsvollzieher",
    "vollziehungsbeamt",
    "vollstreckungs(?:stelle|beh[oö]rde|beamt)"
   ],
   "group": "other"
  },
  {
   "id": "gericht",
   "n": "Суд або прокуратура",
   "re": [
    "amtsgericht|landgericht|sozialgericht|verwaltungsgericht|arbeitsgericht|oberlandesgericht",
    "mahngericht|mahnabteilung",
    "staatsanwaltschaft",
    "landesjustizkasse|gerichtskasse"
   ],
   "group": "other"
  },
  {
   "id": "anwalt",
   "n": "Адвокат або нотаріус",
   "re": [
    "rechtsanw[aä]lt",
    "anwaltskanzlei|\\bkanzlei\\b",
    "\\bnotar(?:iat|in)?\\b"
   ],
   "group": "other"
  },
  {
   "id": "rundfunk",
   "n": "Збір за радіо і ТБ (Beitragsservice)",
   "re": [
    "rundfunk\\s*beitr[aä]g",
    "beitrags\\s*service",
    "ARD\\s*,?\\s*ZDF",
    "deutschlandradio",
    "beitragsnummer"
   ],
   "group": "other"
  },
  {
   "id": "zoll",
   "n": "Митниця (Zoll, податок на авто)",
   "re": [
    "hauptzollamt",
    "\\bzollamt\\b",
    "generalzolldirektion",
    "kraftfahrzeugsteuer|kfz-?\\s*steuer"
   ],
   "group": "auto"
  },
  {
   "id": "bussgeld",
   "n": "Поліція, штрафи (Bußgeldstelle, Ordnungsamt)",
   "re": [
    "bu(?:ß|ss|b)geld(?:stelle|beh[oö]rde|bescheid)?",
    "polizei(?:pr[aä]sidium|inspektion|direktion|wache)?",
    "ordnungsamt|ordnungsbeh[oö]rde",
    "verkehrs[uü]berwachung",
    "verwarn(?:ung|geld|ungsgeld)"
   ],
   "group": "auto"
  },
  {
   "id": "kfz",
   "n": "Реєстрація авто, водійські права",
   "re": [
    "zulassungs(?:stelle|beh[oö]rde)|kfz-?\\s*zulassung",
    "f[uü]hrerscheinstelle|fahrerlaubnisbeh[oö]rde",
    "stra(?:ß|ss|b)enverkehrs(?:amt|beh[oö]rde)",
    "kraftfahrt-?\\s*bundesamt"
   ],
   "group": "auto"
  },
  {
   "id": "abh",
   "n": "Ausländerbehörde (відомство у справах іноземців)",
   "re": [
    "ausl[aä]nder(?:beh[oö]rde|amt|angelegenheiten|wesen)",
    "zuwanderungs(?:beh[oö]rde|amt)|migrationsamt|einwanderungs(?:amt|beh[oö]rde)",
    "bundesamt\\s+f[uü]r\\s+migration|\\bBAMF\\b"
   ],
   "group": "abh"
  },
  {
   "id": "jobcenter",
   "n": "Jobcenter, Agentur für Arbeit (Grundsicherungsgeld, раніше Bürgergeld)",
   "re": [
    "job\\s*-?\\s*center",
    "agentur\\s+f[uü]r\\s+arbeit|arbeitsagentur|bundesagentur",
    "b[uü]rgergeld",
    "grundsicherungsgeld|grundsicherung\\s+f[uü]r\\s+arbeits?\\s*suchende"
   ],
   "group": "soz"
  },
  {
   "id": "versorgung",
   "n": "Landesamt für Soziales (інвалідність)",
   "re": [
    "landesamt\\s+f[uü]r\\s+soziales",
    "versorgungsamt",
    "schwerbehinderten(?:ausweis|recht|angelegenheiten)",
    "\\bLSJV\\b"
   ],
   "group": "soz"
  },
  {
   "id": "kreis",
   "n": "Kreisverwaltung Trier-Saarburg (районне управління)",
   "re": [
    "kreisverwaltung",
    "landkreis\\s+trier",
    "kreis\\s+trier\\s*-?\\s*saarburg",
    "verbandsgemeinde"
   ],
   "group": "soz"
  },
  {
   "id": "sozialamt",
   "n": "Sozialamt (соціальне відомство)",
   "re": [
    "sozialamt",
    "amt\\s+f[uü]r\\s+soziales",
    "soziales\\s+und\\s+wohnen",
    "grundsicherung",
    "sozialhilfe",
    "SGB\\s*XII",
    "fachbereich\\s+soziales|sozialverwaltung"
   ],
   "group": "soz"
  },
  {
   "id": "drv",
   "n": "Пенсійний фонд (Deutsche Rentenversicherung)",
   "re": [
    "deutsche\\s+rentenversicherung|rentenversicherung",
    "\\bDRV\\b",
    "renten\\s*service",
    "knappschaft\\s*-?\\s*bahn\\s*-?\\s*see",
    "rentenanpassung"
   ],
   "group": "soz"
  },
  {
   "id": "pflege",
   "n": "Pflegekasse, Medizinischer Dienst (догляд)",
   "re": [
    "pflegekasse",
    "medizinischer\\s+dienst",
    "\\bMDK?\\s+(?:rheinland|nord|bayern|baden|hessen|westfalen|sachsen|berlin|bund)",
    "pflegegutachten|pflegebegutachtung"
   ],
   "group": "med"
  },
  {
   "id": "kk",
   "n": "Лікарняна каса (Krankenkasse)",
   "re": [
    "krankenkasse|gesundheitskasse|krankenversicherung",
    "\\bA[O0]K\\b",
    "techniker\\s+krankenkasse|die\\s+techniker|\\bTK\\b",
    "barmer",
    "\\bDAK\\b|\\bIKK\\b|\\bBKK\\b|\\bKKH\\b|\\bhkk\\b|\\bSBK\\b|viactiv",
    "knappschaft",
    "versichertennummer"
   ],
   "group": "med"
  },
  {
   "id": "pflegedienst",
   "n": "Служба догляду або будинок для літніх",
   "re": [
    "pflegedienst|sozialstation",
    "(?:senioren|pflege|alten)(?:heim|zentrum|residenz|stift)",
    "tagespflege|hausnotruf"
   ],
   "group": "med"
  },
  {
   "id": "arzt",
   "n": "Лікар, лікарня, лабораторія",
   "re": [
    "arztpraxis|gemeinschaftspraxis|praxis\\s+(?:f[uü]r|dr)",
    "dr\\.?\\s*med",
    "(?:fach|haus|zahn|augen)[aä]rzt",
    "krankenhaus|klinikum|\\bklinik",
    "mutterhaus|barmherzige[nr]?\\s+br[uü]der|br[uü]derkrankenhaus",
    "\\blabor\\b|laborgemeinschaft|\\bMVZ\\b|radiologie",
    "verrechnungsstelle|\\bPVS\\b",
    "apotheke|sanit[aä]tshaus|h[oö]rakustik|optiker"
   ],
   "group": "med"
  },
  {
   "id": "finanzamt",
   "n": "Податкова (Finanzamt)",
   "re": [
    "finanzamt",
    "bundeszentralamt\\s+f[uü]r\\s+steuern",
    "steuernummer|steuerbescheid|einkommensteuer",
    "steuer-?\\s*identifikationsnummer|steuer-?\\s*id\\b"
   ],
   "group": "other"
  },
  {
   "id": "kfzvers",
   "n": "Автострахування",
   "re": [
    "kfz-?\\s*versicherung|kraftfahrt-?\\s*versicherung|autoversicherung",
    "kraftfahrzeug-?\\s*haftpflicht|kfz-?\\s*haftpflicht",
    "schadenfreiheitsklasse|\\bSF-?\\s*klasse|\\beVB\\b"
   ],
   "group": "auto"
  },
  {
   "id": "versicherung",
   "n": "Страхова компанія",
   "re": [
    "versicherungs(?:schein|vertrag|police|gesellschaft)|versicherung\\s+(?:AG|a\\.\\s*G|SE)\\b",
    "haftpflicht|hausrat|rechtsschutz|sterbegeld|unfallversicherung|lebensversicherung",
    "allianz|huk\\s*-?\\s*coburg|\\bergo\\b|\\baxa\\b|debeka|signal\\s+iduna|generali|\\bLVM\\b|provinzial|\\bDEVK\\b|cosmos\\s*direkt|w[uü]rttembergische|gothaer|n[uü]rnberger"
   ],
   "group": "other"
  },
  {
   "id": "telefon",
   "n": "Телефон та інтернет",
   "re": [
    "telekom|vodafone|telef[oó]nica|\\bo2\\b|1\\s*&\\s*1|congstar|freenet|klarmobil|mobilcom|aldi\\s*talk|lebara|lyca\\s*mobile|\\bortel\\b|\\bpyur\\b|trilan",
    "mobilfunk|festnetz|\\bDSL\\b|internet-?\\s*anschluss|glasfaser|kabelanschluss",
    "rufnummer|kundenkennwort"
   ],
   "group": "other"
  },
  {
   "id": "verkehr",
   "n": "Транспорт: автобус, поїзд, проїзний",
   "re": [
    "deutschland\\s*-?\\s*ticket",
    "verkehrsverbund|\\bVRT\\b|verkehrsbetriebe",
    "deutsche\\s+bahn|\\bDB\\s+(?:vertrieb|fernverkehr|regio)",
    "bef[oö]rderungsentgelt|fahrausweis|fahrpreisnacherhebung"
   ],
   "group": "other"
  },
  {
   "id": "energie",
   "n": "Світло, газ, вода (SWT Stadtwerke та ін.)",
   "re": [
    "stadtwerke|\\bSWT\\b",
    "\\bE\\.?ON\\b|westenergie|\\bRWE\\b|vattenfall|\\bEnBW\\b|eprimo|yello\\s*strom|energieversorg|pfalzwerke|innogy|energis",
    "strom(?:lieferung|liefervertrag|rechnung|abrechnung|anbieter|vertrag)|erdgas|gasliefer|fernw[aä]rme",
    "z[aä]hlernummer|abschlagsplan"
   ],
   "group": "other"
  },
  {
   "id": "vermieter",
   "n": "Власник квартири або житлова фірма",
   "re": [
    "vermieter|hausverwaltung|hausverwalter|immobilienverwaltung|wohnungsverwaltung",
    "wohnungs(?:bau|gesellschaft|genossenschaft|unternehmen|baugesellschaft)|wohnbau|baugenossenschaft",
    "\\bgbt\\b|wogebe|vonovia|haus\\s*(?:&|und)\\s*grund",
    "mietverh[aä]ltnis|mietvertrag|mietsache|\\bmieter(?:in)?\\b",
    "(?:neben|betriebs|heiz)kostenabrechnung|mieterh[oö]hung"
   ],
   "group": "wohnen"
  },
  {
   "id": "stadt",
   "n": "Міська адміністрація (Stadtverwaltung)",
   "re": [
    "stadtverwaltung|stadt\\s+trier",
    "b[uü]rgeramt|b[uü]rgerb[uü]ro|einwohnermeldeamt|standesamt",
    "wohngeld(?:stelle|beh[oö]rde)?",
    "stadtkasse|verbandsgemeindekasse|kreiskasse"
   ],
   "group": "soz"
  },
  {
   "id": "bank",
   "n": "Банк або Sparkasse",
   "re": [
    "sparkasse|volksbank|raiffeisenbank|\\bVR-?\\s*bank|sparda|postbank|commerzbank|deutsche\\s+bank|targobank|santander|\\bING-?\\s*DiBa|\\bING\\s+(?:bank|deutschland)|comdirect|\\bDKB\\b|\\bN26\\b|norisbank|hypovereinsbank",
    "kontoauszug|girokonto|kontof[uü]hrung|basiskonto|pf[aä]ndungsschutzkonto|\\bP-?\\s*Konto",
    "dispositionskredit|dispokredit|kreditkarte|girocard|online-?\\s*banking"
   ],
   "group": "other"
  }
 ],
 "signals": [
  {
   "id": "raeumung",
   "level": "red",
   "re": [
    "r[aä]umungsklage(?!\\s+(?:zu\\s+)?(?:erheben|einreichen|einzureichen))",
    "r[aä]umungs(?:termin|titel|urteil|vollstreckung)",
    "zwangsr[aä]umung"
   ],
   "what": "Схоже, йдеться про виселення з квартири (Räumung).",
   "todo": "Дійте сьогодні: з листом ідіть до Sozialamt і до безплатного консультанта Caritas, Diakonie або Verrus D. Строк пропускати не можна — житло ще можна зберегти.",
   "template": "wohn-schulden",
   "event": false
  },
  {
   "id": "mahnbescheid",
   "level": "red",
   "re": [
    "mahngericht|zentrales\\s+mahn",
    "antragsgegner",
    "vollstreckungsbescheid\\s+(?:vom|des\\s+amtsgerichts)",
    "gegen\\s+(?:diesen|den)\\s+(?:mahn|vollstreckungs)bescheid"
   ],
   "what": "Схоже, це судова вимога сплатити борг (Mahnbescheid або Vollstreckungsbescheid).",
   "todo": "Строк короткий — 2 тижні від дня отримання, пропускати його не можна. Одразу йдіть до безплатного консультанта Caritas, Diakonie або Verrus D: він допоможе позначити заперечення на бланку.",
   "template": "",
   "event": false
  },
  {
   "id": "pfaendung",
   "level": "red",
   "re": [
    "pf[aä]ndungs-?\\s*und\\s*(?:[uü]berweisungs|einziehungs)",
    "kontopf[aä]ndung|pf[aä]ndungsverf[uü]gung|pf[aä]ndungsbeschluss",
    "drittschuldner",
    "(?:konto|guthaben|rente|forderung)[\\s\\S]{0,40}gepf[aä]ndet",
    "pf[aä]ndung\\s+(?:ihres|des|ihrer)\\s+(?:girokontos?|kontos?|guthabens|rente)"
   ],
   "what": "Схоже, на ваш рахунок або дохід накладено арешт за борг (Pfändung).",
   "todo": "Одразу попросіть свій банк перевести рахунок у P-Konto — так захистите гроші на життя: на P-Konto банк сам залишає вам 1 590 € на місяць (сума чинна з 1 липня 2026 до 30 червня 2027). Потім ідіть до безплатного консультанта Caritas, Diakonie або Verrus D; строки пропускати не можна.",
   "template": "",
   "event": false
  },
  {
   "id": "kuendigung-wohnung",
   "level": "red",
   "re": [
    "k[uü]ndigung\\s+(?:des|ihres)\\s+(?:wohnraum)?miet(?:verh[aä]ltnisses|vertrag(?:e?s)?)",
    "(?:fristlose|au(?:ß|ss|b)erordentliche|ordentliche)\\s+k[uü]ndigung[\\s\\S]{0,200}(?:miet|wohnung)",
    "eigenbedarf",
    "k[uü]ndige[n]?\\s+(?:ich|wir)[\\s\\S]{0,100}(?:mietverh[aä]ltnis|mietvertrag|wohnung)",
    "mietverh[aä]ltnis[\\s\\S]{0,80}(?:gek[uü]ndigt|endet\\s+(?:am|zum|mit))"
   ],
   "what": "Схоже, власник розриває договір оренди квартири (Kündigung).",
   "todo": "Нічого не підписуйте і не виїжджайте самі. Найближчими днями покажіть лист у Sozialamt і безплатному консультантові Caritas, Diakonie або Verrus D; строки пропускати не можна.",
   "template": "wohn-schulden",
   "event": false
  },
  {
   "id": "ausreise",
   "level": "red",
   "re": [
    "ausreise(?:aufforderung|pflicht|frist)",
    "abschiebung",
    "ausweisungsverf[uü]gung",
    "grenz[uü]bertrittsbescheinigung",
    "aufenthalts(?:titel|erlaubnis)[\\s\\S]{0,80}(?:erloschen|widerrufen|zur[uü]ckgenommen|nicht\\s+verl[aä]ngert)",
    "(?:verl[aä]ngerung|erteilung)[\\s\\S]{0,60}aufenthalts[\\s\\S]{0,80}abgelehnt"
   ],
   "what": "Схоже, відомство у справах іноземців пише про закінчення права на перебування або про виїзд.",
   "todo": "Лист дуже важливий, строки в ньому короткі, пропускати їх не можна. Того ж дня йдіть до безплатного консультанта для мігрантів у Caritas, Diakonie або Verrus D.",
   "template": "",
   "event": false
  },
  {
   "id": "gericht",
   "level": "red",
   "re": [
    "ladung\\s+(?:zum|zur|als|zu\\s+dem)",
    "klageschrift|klageerwiderung|klage\\s+(?:wurde|ist)\\s+(?:erhoben|eingereicht|zugestellt)",
    "m[uü]ndliche[nr]?\\s+verhandlung|g[uü]tetermin|verhandlungstermin",
    "strafbefehl",
    "verteidigungsanzeige",
    "in\\s+dem\\s+rechtsstreit|in\\s+der\\s+(?:straf|bu(?:ß|ss|b)geld|familien|betreuungs)sache",
    "\\bbeklagte[nr]?\\b"
   ],
   "what": "Схоже, це лист із суду: позов, виклик на засідання або судова постанова.",
   "todo": "Запишіть дату: на відповідь суду часто дають лише 2 тижні, строк пропускати не можна. Того ж дня покажіть лист безплатному консультантові Caritas, Diakonie або Verrus D.",
   "template": "",
   "event": true
  },
  {
   "id": "rundfunk-festsetzung",
   "level": "red",
   "re": [
    "(?:rundfunk|beitragsservice)[\\s\\S]{0,600}(?:festsetzungsbescheid|festgesetzt|r[uü]ckst[aä]nd|mahnung|vollstreckung|s[aä]umniszuschl)",
    "(?:festsetzungsbescheid|festgesetzt|r[uü]ckst[aä]nd|mahnung|vollstreckung|s[aä]umniszuschl)[\\s\\S]{0,600}(?:rundfunk|beitragsservice)"
   ],
   "what": "Схоже, служба збору за радіо і ТБ вимагає борг (Festsetzungsbescheid або Mahnung).",
   "todo": "Отримувачів Grundsicherung від цього збору звільняють: подайте заяву з копією Bescheid від Sozialamt. На заперечення є 1 місяць — строк пропускати не можна; безплатно допоможуть у Caritas, Diakonie або Verrus D.",
   "template": "rundfunk",
   "event": false
  },
  {
   "id": "vollstreckung",
   "level": "red",
   "re": [
    "zwangsvollstreckung",
    "vollstreckungs(?:ank[uü]ndigung|auftrag|ma(?:ß|ss|b)nahme|ersuchen|verfahren|beh[oö]rde|stelle)",
    "verm[oö]gensauskunft|eidesstattliche\\s+versicherung",
    "gerichtsvollzieher|vollziehungsbeamt",
    "haftbefehl",
    "sachpf[aä]ndung|beitreibung"
   ],
   "what": "Схоже, борг збираються стягнути примусово (Zwangsvollstreckung, судовий виконавець).",
   "todo": "Не ховайте лист: подивіться суму і строк, пропускати його не можна. Одразу йдіть до безплатного консультанта з боргів у Caritas, Diakonie або Verrus D — часто вдається домовитися про розстрочку.",
   "template": "raten",
   "event": false
  },
  {
   "id": "sperrung",
   "level": "red",
   "re": [
    "sperr(?:androhung|ank[uü]ndigung|termin|auftrag)",
    "(?:sperrung|unterbrechung|einstellung)\\s+(?:der|des|ihres|ihrer)\\s+(?:strom|gas|wasser|energie|w[aä]rme)?-?\\s*(?:versorgung|lieferung|belieferung|anschluss(?:es)?|z[aä]hlers?)",
    "versorgungsunterbrechung|liefersperre|abwendungsvereinbarung",
    "(?:strom|gas|wasser|versorgung|anschluss|z[aä]hler|rufnummer|mobilfunk)[\\s\\S]{0,60}(?:sperren|gesperrt|abgestellt|abstellen|unterbrechen|unterbrochen)"
   ],
   "what": "Схоже, вам погрожують вимкнути світло, газ, воду або телефон через борг.",
   "todo": "Зателефонуйте постачальникові й попросіть розстрочку до дати з листа — строк пропускати не можна. З листом ідіть до Sozialamt і до безплатного консультанта Caritas, Diakonie або Verrus D.",
   "template": "raten",
   "event": false
  },
  {
   "id": "rueckforderung",
   "level": "red",
   "re": [
    "erstattungsbescheid|r[uü]ckforderungsbescheid|aufhebungs-?\\s*und\\s*erstattungs",
    "r[uü]ckforderung\\s+(?:von|der|in\\s+h[oö]he|zu\\s+unrecht)",
    "[uü]berzahlung\\s+(?:in\\s+h[oö]he|von\\s+\\d|ist\\s+entstanden|entstanden|eingetreten)",
    "(?:betrag|summe)\\s+(?:von|in\\s+h[oö]he\\s+von)\\s+[\\d.,]+\\s*(?:€|euro|eur)[\\s\\S]{0,80}(?:zu\\s+erstatten|zur[uü]ckzuzahlen|zur[uü]ckzu[uü]berweisen)",
    "(?:haben|sind)\\s+sie[\\s\\S]{0,80}(?:zu\\s+erstatten|zur[uü]ckzuzahlen)|von\\s+ihnen\\s+zu\\s+erstatten",
    "§\\s*50\\s+(?:abs\\.?\\s*\\d\\s+)?SGB\\s*X\\b",
    "forder[en]{1,2}\\s+(?:ich|wir)[\\s\\S]{0,80}zur[uü]ck\\b",
    "zur[uü]ckgefordert|zur[uü]ckzufordern",
    "zu\\s+viel\\s+erhalten|zu\\s+unrecht\\s+(?:erbracht|gezahlt|bezogen|erhalten)",
    "[uü]berzahl(?:ung|te[nrs]?)[\\s\\S]{0,160}(?:zur[uü]ckzuzahlen|zu\\s+erstatten|zur[uü]ckgefordert)",
    "[\\d.,]+\\s*(?:€|euro|eur)\\s[\\s\\S]{0,80}(?:zur[uü]ckzuzahlen|zur[uü]ckzu[uü]berweisen)"
   ],
   "what": "Схоже, відомство вимагає повернути гроші, виплачені раніше (Rückforderung).",
   "todo": "Одразу не платіть і нічого не підписуйте. На заперечення (Widerspruch) є 1 місяць — строк пропускати не можна; покажіть лист безплатному консультантові Caritas, Diakonie або Verrus D.",
   "template": "widerspruch",
   "event": false
  },
  {
   "id": "mitwirkung",
   "level": "red",
   "re": [
    "aufforderung\\s+zur\\s+mitwirkung|mitwirkungsaufforderung|erinnerung\\s+an\\s+(?:die\\s+|ihre\\s+)?mitwirkung",
    "§\\s*66\\s+(?:abs\\.?\\s*\\d\\s+)?SGB\\s*I\\b",
    "fehlende[rn]?\\s+mitwirkung|mitwirkungspflicht(?:en)?[\\s\\S]{0,80}(?:nicht\\s+nach|verletz)",
    "(?:andernfalls|anderenfalls|ansonsten)[\\s\\S]{0,120}(?:versag|entz[io]|eingestellt|einstellen|abgelehnt|ablehnen)",
    "(?:sollte[n]?|wenn|falls)[\\s\\S]{0,40}(?:unterlagen|nachweise|angaben|frist|termin|aufforderung)[\\s\\S]{0,120}(?:nicht|kein)[\\s\\S]{0,160}(?:versag|entz[io]|eingestellt|einstellen|abgelehnt|ablehnen)"
   ],
   "what": "Схоже, відомство вимагає документи до певного строку й попереджає: інакше виплату можуть зупинити.",
   "todo": "Здайте документи до дати з листа або до цієї дати письмово попросіть продовжити строк — пропускати його не можна. Безплатно допоможуть у Caritas, Diakonie або Verrus D.",
   "template": "frist",
   "event": false
  },
  {
   "id": "owi-anhoerung",
   "level": "red",
   "re": [
    "anh[oö]rungsbogen|anh[oö]rbogen",
    "anh[oö]rung[\\s\\S]{0,80}(?:bu(?:ß|ss|b)geld|ordnungswidrigkeit|betroffene)",
    "zeugenfragebogen|zeugenanh[oö]rung",
    "[aä]u(?:ß|ss|b)erung\\s+(?:als|des|der)\\s+betroffene"
   ],
   "what": "Схоже, це опитувальний лист про порушення правил дорожнього руху (Anhörungsbogen) — ще не штраф.",
   "todo": "Дайте відповідь у строк із листа (зазвичай 1 тиждень): ім’я та адресу вказати треба, пояснювати порушення — ні. Строк не пропускайте; безплатно підкажуть у Caritas, Diakonie або Verrus D.",
   "template": "auto-anhoerung",
   "event": false
  },
  {
   "id": "anhoerung",
   "level": "red",
   "re": [
    "anh[oö]rung\\s+(?:nach|gem[aä](?:ß|ss|b)|gem\\.|zur|zu\\s+der|wegen|im\\s+rahmen)",
    "§\\s*24\\s+(?:abs\\.?\\s*\\d\\s+)?SGB\\s*X\\b",
    "gelegenheit[\\s\\S]{0,60}(?:[aä]u(?:ß|ss|b)ern|stellungnahme|stellung\\s+zu\\s+nehmen)",
    "beabsichtige[n]?\\s+(?:ich|wir)|(?:ich|wir)\\s+beabsichtige[n]?|ist\\s+beabsichtigt"
   ],
   "what": "Схоже, відомство готує рішення не на вашу користь і дає вам строк висловитися (Anhörung).",
   "todo": "Поясніть письмово свою позицію до дати з листа — строк пропускати не можна. З відповіддю безплатно допоможуть у Caritas, Diakonie або Verrus D.",
   "template": "frist",
   "event": false
  },
  {
   "id": "bussgeld",
   "level": "red",
   "re": [
    "(?:diese[nrm]?|der|den|dem|des)\\s+bu(?:ß|ss|b)geldbescheid",
    "bu(?:ß|ss|b)geldbescheid(?:e?s)?\\s+(?:vom|nr|aktenzeichen)",
    "geldbu(?:ß|ss|b)e\\s+(?:von|in\\s+h[oö]he|festgesetzt)|geldbu(?:ß|ss|b)e\\s*:?\\s*\\d",
    "verwarnungsgeld|verwarngeld|schriftliche\\s+verwarnung|verwarnung\\s+mit",
    "fahrverbot|punkte?\\s+im\\s+fahreignungsregister"
   ],
   "what": "Схоже, це штраф (Bußgeldbescheid або Verwarnung).",
   "todo": "Verwarnung зазвичай сплачують за 1 тиждень; на Bußgeldbescheid можна подати заперечення (Einspruch) лише протягом 2 тижнів. Строк пропускати не можна; безплатно підкажуть у Caritas, Diakonie або Verrus D.",
   "template": "auto-einspruch",
   "event": false
  },
  {
   "id": "inkasso",
   "level": "red",
   "re": [
    "inkasso(?![a-zäöüß-]*[\\s\\S]{0,25}(?:beauftrag|[uü]bergeb|abgeb|abzugeb|einschalt|einzuschalt|einleit|weiterleit))",
    "forderungsmanagement|forderungseinzug",
    "(?:wurden|sind)\\s+(?:wir\\s+)?(?:von|durch)[\\s\\S]{0,160}(?:forderung[\\s\\S]{0,80}beauftragt|beauftragt[\\s\\S]{0,160}forderung)",
    "hauptforderung|forderungsaufstellung|gesamtforderung",
    "au(?:ß|ss|b)ergerichtlich"
   ],
   "what": "Схоже, це лист від фірми зі стягнення боргів (Inkasso).",
   "todo": "Не платіть одразу і нічого не підписуйте: спершу перевірте, чи це ваш борг. Строк із листа не пропускайте; безплатно допоможуть консультанти з боргів Caritas, Diakonie або Verrus D.",
   "template": "",
   "event": false
  },
  {
   "id": "mietrueckstand",
   "level": "red",
   "re": [
    "mietr[uü]ckst[aä]nd|mietschuld",
    "r[uü]ckst[aä]ndige[nr]?\\s+miet",
    "miet(?:e|en|zahlung|zahlungen|zins)\\s[\\s\\S]{0,80}(?:nicht\\s+(?:gezahlt|bezahlt|eingegangen|entrichtet)|im\\s+r[uü]ckstand)",
    "zahlungsr[uü]ckstand[\\s\\S]{0,120}miet"
   ],
   "what": "Схоже, власник квартири пише про борг за оренду.",
   "todo": "Не чекайте розірвання договору: цього тижня йдіть із листом до Sozialamt — борг можуть погасити. Строк оплати пропускати не можна; безплатно допоможуть у Caritas, Diakonie або Verrus D.",
   "template": "wohn-schulden",
   "event": false
  },
  {
   "id": "mahnung",
   "level": "red",
   "re": [
    "(?:\\d\\s*\\.|erste|zweite|dritte|letzte|diese[rs]?|unsere[rs]?)\\s*mahnung",
    "\\bmahnung\\s+(?:vom|nr\\.?|zur?|f[uü]r|[uü]ber|vor|sehr\\s+geehrte)|\\bmahnung\\s*[:!\\n\\r]|\\bmahnstufe|\\bmahnbetrag|\\bletztmalig",
    "letzte\\s+(?:zahlungs)?(?:aufforderung|erinnerung)",
    "mahngeb[uü]hr(?:en)?\\s*:?\\s*\\d|mahnkosten\\s*:?\\s*\\d|s[aä]umniszuschl[aä]g",
    "(?:zahlungs|beitrags)r[uü]ckstand|r[uü]ckst[aä]ndige[rnms]?\\s+(?:betrag|beitr[aä]ge|forderung|zahlung)",
    "noch\\s+(?:immer\\s+)?nicht\\s+(?:beglichen|bezahlt|ausgeglichen|eingegangen)|keinen?\\s+zahlungseingang",
    "befinden\\s+sie\\s+sich[\\s\\S]{0,30}verzug|sind\\s+sie[\\s\\S]{0,20}in\\s+verzug",
    "r[uü]cklastschrift|lastschrift[\\s\\S]{0,80}(?:nicht\\s+eingel[oö]st|zur[uü]ckgegeben|zur[uü]ckgebucht|mangels\\s+deckung)",
    "ruhen\\s+(?:der|ihrer|des)\\s+leistung|leistungsanspruch\\s+ruht",
    "\\bmahnung\\s+kunden|lastschrift[\\s\\S]{0,80}nicht\\s+(?:ausgef[uü]hrt|m[oö]glich)|einzug[\\s\\S]{0,60}(?:nicht\\s+(?:ausgef[uü]hrt|eingel[oö]st|m[oö]glich)|konnte[\\s\\S]{0,60}nicht)"
   ],
   "what": "Схоже, це вимога сплатити прострочений рахунок (Mahnung).",
   "todo": "Перевірте, чи ви платили. Якщо борг правильний — сплатіть або попросіть розстрочку до дати з листа: строк пропускати не можна. Безплатно допоможуть у Caritas, Diakonie або Verrus D.",
   "template": "raten",
   "event": false
  },
  {
   "id": "ablehnung-kur",
   "level": "red",
   "re": [
    "(?:rehabilitation|\\breha\\b|vorsorgeleistung|vorsorgema(?:ß|ss|b)nahme|\\bkur\\b|kurma(?:ß|ss|b)nahme|anschlussheilbehandlung)[\\s\\S]{0,400}(?:abgelehnt|ablehnen|lehnen\\s+wir|nicht\\s+bewillig|nicht\\s+[uü]bernehmen|nicht\\s+entsprechen)",
    "(?:abgelehnt|ablehnen|lehnen\\s+wir|ablehnung)[\\s\\S]{0,400}(?:rehabilitation|\\breha\\b|vorsorgeleistung|vorsorgema(?:ß|ss|b)nahme|\\bkur\\b|kurma(?:ß|ss|b)nahme)"
   ],
   "what": "Схоже, каса відмовила в санаторії або реабілітації.",
   "todo": "Відмову можна оскаржити: на заперечення (Widerspruch) є 1 місяць, строк пропускати не можна. Попросіть лікаря про підтримку; безплатно допоможуть у Caritas, Diakonie або Verrus D.",
   "template": "kur-widerspruch",
   "event": false
  },
  {
   "id": "ablehnung",
   "level": "red",
   "re": [
    "ablehnungsbescheid|versagungsbescheid|entziehungsbescheid|einstellungsbescheid|aufhebungsbescheid|widerspruchsbescheid",
    "(?:wird|werden|wurde|ist|m[uü]ssen\\s+wir)\\s[\\s\\S]{0,60}(?:abgelehnt|ablehnen)",
    "lehne[n]?\\s+(?:ich|wir)[\\s\\S]{0,120}\\bab\\b",
    "(?:kann|k[oö]nnen|konnten?)\\s+(?:ich|wir)?[\\s\\S]{0,60}nicht\\s+(?:entsprechen|entsprochen|bewillig|[uü]bernehmen|[uü]bernommen|gew[aä]hr|stattgegeben)",
    "(?:leistung|zahlung|bewilligung|hilfe|rente|pflegegeld)(?:en)?\\s+(?:wird|werden|wurden?|ist|sind)\\s[\\s\\S]{0,80}(?:eingestellt|entzogen|versagt)|ganz\\s+aufgehoben",
    "kein(?:en)?\\s+anspruch|widerspruch[\\s\\S]{0,40}zur[uü]ckgewiesen",
    "(?:kosten[uü]bernahme|kostenzusage|bewilligung|genehmigung)[\\s\\S]{0,80}(?:nicht\\s+m[oö]glich|nicht\\s+erfolgen|nicht\\s+erteilt)",
    "(?:wird|werden)\\s[\\s\\S]{0,60}\\bkein(?:e|en)?\\s[\\s\\S]{0,40}mehr\\s+(?:bewilligt|gew[aä]hrt|gezahlt|geleistet)"
   ],
   "what": "Схоже, це відмова або припинення виплати (Ablehnung, Aufhebung, Einstellung).",
   "todo": "Якщо не згодні, подайте заперечення (Widerspruch): на це є 1 місяць, строк пропускати не можна. Безплатно допоможуть у Caritas, Diakonie або Verrus D.",
   "template": "widerspruch",
   "event": false
  },
  {
   "id": "md-begutachtung",
   "level": "yellow",
   "re": [
    "pflegebegutachtung|begutachtung(?:stermin)?",
    "gutachter(?:in)?\\b[\\s\\S]{0,200}(?:besuch|termin|kommt)",
    "hausbesuch",
    "feststellung\\s+(?:der|ihrer)\\s+pflegebed[uü]rftigkeit"
   ],
   "what": "Схоже, до вас прийде експерт оцінити, яка допомога в побуті вам потрібна (Begutachtung).",
   "todo": "Запишіть день і час, підготуйте довідки лікарів і перелік ліків. Попросіть когось із близьких бути поруч; якщо день не підходить — зателефонуйте заздалегідь.",
   "template": "",
   "event": true
  },
  {
   "id": "aufenthalt",
   "level": "yellow",
   "re": [
    "(?:ihr|ihre|ihres|der|die|des)\\s+aufenthalts(?:titel|erlaubnis)(?:ses|s|es)?\\s[\\s\\S]{0,80}(?:l[aä]uft|endet|ablauf|g[uü]ltig|verl[aä]nger|abhol|fertig|bereit)",
    "verl[aä]ngerung[\\s\\S]{0,60}aufenthalts",
    "fiktionsbescheinigung[\\s\\S]{0,80}(?:ausgestellt|abhol|g[uü]ltig|verl[aä]nger)",
    "elektronische[rn]?\\s+aufenthaltstitel",
    "vorsprache\\s+(?:bei|in)\\s+der\\s+ausl[aä]nder",
    "abholung\\s+(?:ihres|des)\\s+(?:elektronischen\\s+)?aufenthalt"
   ],
   "what": "Схоже, лист про ваш дозвіл на перебування: продовження, прийом або готова картка.",
   "todo": "Подивіться, до якого числа чинний документ і чи призначено прийом. Запишіть дату і візьміть усе, що перелічено в листі. Для біженців з України (§ 24): захист у ЄС продовжено до 4 березня 2028; чи подовжать картку, чинну до 4 березня 2027, автоматично, без візиту до відомства, — рішення ще затверджують, уточніть в Ausländerbehörde.",
   "template": "verl",
   "event": true
  },
  {
   "id": "termin",
   "level": "yellow",
   "re": [
    "einladung|lade[n]?\\s+(?:ich|wir)\\s+sie[\\s\\S]{0,80}\\sein\\b",
    "termin\\s+(?:am|f[uü]r\\s+den|zur|zum|ist|findet|wurde)|ihr\\s+termin|terminbest[aä]tigung|neuer\\s+termin",
    "vorsprache|pers[oö]nlich\\s+(?:vorzusprechen|vorsprechen|zu\\s+erscheinen|erscheinen)",
    "bitte\\s+(?:kommen|erscheinen)\\s+sie|bitte\\s+bringen\\s+sie[\\s\\S]{0,80}\\smit\\b",
    "vorladung",
    "\\bam\\s+(?:montag|dienstag|mittwoch|donnerstag|freitag)[\\s\\S]{0,40}\\bum\\s+\\d{1,2}\\s?[.:]\\s?\\d{2}\\s*uhr"
   ],
   "what": "Схоже, вас запрошують прийти в призначений день (Termin, Einladung).",
   "todo": "Запишіть день, час і адресу та візьміть документи з переліку. Не можете прийти — повідомте заздалегідь і попросіть інший день.",
   "template": "",
   "event": true
  },
  {
   "id": "weiter",
   "level": "yellow",
   "re": [
    "^(?![\\s\\S]*(?:(?:wird|werden)\\s[\\s\\S]{0,200}bewilligt|bewillige\\s+ich|bewilligen\\s+wir|bescheid\\s+[uü]ber\\s+die\\s+bewilligung))[\\s\\S]*?(?:weiterbewilligung|folgeantrag|fortzahlungsantrag|weitergew[aä]hrung|bewilligungszeitraum[\\s\\S]{0,60}(?:endet|abl[aä]uft)|leistungen[\\s\\S]{0,60}(?:enden\\b|laufen[\\s\\S]{0,30}\\saus\\b))"
   ],
   "what": "Схоже, строк вашої допомоги закінчується і треба подати заяву на продовження (Weiterbewilligung).",
   "todo": "Подайте заяву заздалегідь, краще за 6–8 тижнів до кінця строку, і додайте виписки з рахунку. Інакше виплата може перерватися.",
   "template": "weiter",
   "event": false
  },
  {
   "id": "unterlagen",
   "level": "yellow",
   "re": [
    "(?:folgende|fehlende|nachstehende)[rn]?\\s+(?:unterlagen|nachweise|belege|angaben|dokumente)",
    "(?:unterlagen|nachweise|belege|kontoausz[uü]ge|dokumente)[\\s\\S]{0,100}(?:einzureichen|einreichen|vorzulegen|vorlegen|nachzureichen|nachreichen|zuzusenden|zusenden|[uü]bersenden)",
    "ben[oö]tige[n]?\\s+(?:ich|wir)[\\s\\S]{0,60}(?:noch|folgende)",
    "reichen\\s+sie[\\s\\S]{0,100}\\s(?:ein|nach)\\b",
    "unvollst[aä]ndig|fehlen\\s+(?:uns\\s+|mir\\s+)?noch"
   ],
   "what": "Схоже, у вас просять дослати документи або довідки.",
   "todo": "Знайдіть у листі перелік і дату, здайте копії до строку і візьміть відмітку про прийняття. Не встигаєте — до строку письмово попросіть його продовжити.",
   "template": "frist",
   "event": false
  },
  {
   "id": "fragebogen",
   "level": "yellow",
   "re": [
    "fragebogen|frageb[oö]gen|erhebungsbogen|selbstauskunft",
    "(?:formular|vordruck|erkl[aä]rung|antrag)[\\s\\S]{0,80}(?:ausgef[uü]llt|auszuf[uü]llen|ausf[uü]llen|unterschrieben|unterschreiben)[\\s\\S]{0,80}(?:zur[uü]ck|senden|einreichen)",
    "(?:ausgef[uü]llt|unterschrieben)[\\s\\S]{0,40}zur[uü]ck",
    "(?:haben\\s+wir|habe\\s+ich)\\s+(?:noch\\s+)?(?:eine\\s+|folgende\\s+)?(?:r[uü]ck)?fragen?\\b|um\\s+(?:r[uü]ckmeldung|r[uü]ckruf|r[uü]ckantwort|stellungnahme)\\b",
    "lebensbescheinigung|lichtbild|einkommensanfrage"
   ],
   "what": "Схоже, вам надіслали анкету або запитання, на яке чекають відповіді.",
   "todo": "Заповніть, підпишіть і поверніть до дати з листа; копію залиште собі. Незрозумілі запитання розберіть із консультантом Caritas, Diakonie або Verrus D.",
   "template": "",
   "event": false
  },
  {
   "id": "aenderung-anfrage",
   "level": "yellow",
   "re": [
    "ver[aä]nderungsmitteilung|[aä]nderungsmitteilung",
    "[uü]berpr[uü]fung\\s+(?:ihrer|der)\\s+(?:pers[oö]nlichen|wirtschaftlichen|einkommens|verm[oö]gens|anspruchsvoraussetzungen)",
    "(?:ob|inwieweit)\\s+sich[\\s\\S]{0,80}(?:verh[aä]ltnisse|einkommen|[aä]nderungen)[\\s\\S]{0,40}(?:ge[aä]ndert|ergeben)",
    "haben\\s+sich[\\s\\S]{0,60}(?:[aä]nderungen|verh[aä]ltnisse)[\\s\\S]{0,40}(?:ergeben|ge[aä]ndert)"
   ],
   "what": "Схоже, відомство запитує, чи змінилося щось у ваших доходах, житлі або сім’ї.",
   "todo": "Дайте письмову відповідь до дати з листа, навіть якщо нічого не змінилося. Додайте підтвердження — наприклад, нове рішення про пенсію.",
   "template": "aenderung",
   "event": false
  },
  {
   "id": "mieterhoehung",
   "level": "yellow",
   "re": [
    "mieterh[oö]hung|mietanpassung",
    "erh[oö]hung\\s+der\\s+(?:miete|grundmiete|kaltmiete|nettokaltmiete|nettomiete|vorauszahlung|betriebskostenvorauszahlung)",
    "zustimmung\\s+zur\\s+(?:miet)?erh[oö]hung|§\\s*558",
    "modernisierungs(?:ank[uü]ndigung|umlage|ma(?:ß|ss|b)nahme)",
    "neue\\s+(?:gesamt)?miete\\s+(?:betr[aä]gt|ab)"
   ],
   "what": "Схоже, власник квартири хоче підвищити оренду або щомісячні платежі.",
   "todo": "Одразу не підписуйте: на відповідь зазвичай є час до кінця другого місяця після отримання. Покажіть лист у Mieterverein або консультантові й повідомте Sozialamt.",
   "template": "aenderung",
   "event": false
  },
  {
   "id": "nebenkosten",
   "level": "yellow",
   "re": [
    "(?:neben|betriebs|heiz)kosten-?\\s*abrechnung|heiz-?\\s*und\\s*(?:betriebs|neben)kostenabrechnung",
    "jahres(?:verbrauchs|end)?abrechnung|verbrauchsabrechnung|jahresrechnung",
    "abrechnung[\\s\\S]{0,600}(?:nachzahlung|nachforderung|guthaben)",
    "(?:nachzahlung|nachforderung)[\\s\\S]{0,300}(?:abrechnung|abschlag|vorauszahlung)"
   ],
   "what": "Схоже, це річний розрахунок за опалення і комунальні послуги (Nebenkostenabrechnung).",
   "todo": "Якщо треба доплатити — віднесіть копію до Sozialamt до строку оплати і попросіть узяти доплату на себе. Якщо вам повертають гроші — теж повідомте Sozialamt.",
   "template": "nebenkosten",
   "event": false
  },
  {
   "id": "rente",
   "level": "yellow",
   "re": [
    "rentenanpassung|anpassung\\s+(?:der|ihrer)\\s+rente",
    "(?:ihre|die)\\s+(?:alters|witwen|witwer|erwerbsminderungs|regelalters)?rente\\s+(?:betr[aä]gt|erh[oö]ht|[aä]ndert|wird\\s+(?:neu|ab))",
    "neue[rn]?\\s+(?:renten)?zahlbetrag|monatliche[rn]?\\s+zahlbetrag|rentenzahlbetrag"
   ],
   "what": "Схоже, лист про вашу пенсію: нова сума або повідомлення пенсійного фонду.",
   "todo": "Якщо сума пенсії змінилася — віднесіть копію до Sozialamt: про зміну доходу треба повідомляти одразу. Якщо це Bescheid, на заперечення є 1 місяць.",
   "template": "aenderung",
   "event": false
  },
  {
   "id": "rechnung",
   "level": "yellow",
   "re": [
    "\\brechnung",
    "zahlungsaufforderung|zahlungserinnerung|geb[uü]hrenbescheid|kostenbescheid|liquidation",
    "zahlbar|zahlungsziel|f[aä]llig\\s+(?:am|bis|zum)",
    "bitte\\s+(?:[uü]berweisen|zahlen|begleichen)|(?:[uü]berweisen|zahlen|begleichen)\\s+sie",
    "(?:zu\\s+zahlen(?:der)?|offener|f[aä]lliger)\\s+betrag|rechnungsbetrag",
    "erh[oö]htes\\s+bef[oö]rderungsentgelt|fahrpreisnacherhebung",
    "freundliche\\s+erinnerung|sicher(?:lich)?\\s+[uü]bersehen"
   ],
   "what": "Схоже, це рахунок або прохання сплатити до певного дня.",
   "todo": "Перевірте, за що рахунок і до якого числа платити. Якщо сума не під силу — до строку попросіть розстрочку; незрозумілий рахунок покажіть консультантові.",
   "template": "raten",
   "event": false
  },
  {
   "id": "vertrag-neu",
   "level": "yellow",
   "re": [
    "auftragsbest[aä]tigung|vertragsbest[aä]tigung|bestellbest[aä]tigung",
    "willkommen\\s+(?:bei|als|im)|herzlich\\s+willkommen",
    "vielen\\s+dank\\s+f[uü]r\\s+ihr(?:e|en)?\\s+(?:auftrag|bestellung|vertrauen|vertragsabschluss)",
    "widerrufsbelehrung|widerrufsrecht|widerrufsfrist",
    "ihr(?:en)?\\s+neue[rn]?\\s+(?:vertrag|tarif|stromvertrag|mobilfunkvertrag)",
    "vertragsbeginn|mindestvertragslaufzeit|lieferbeginn"
   ],
   "what": "Схоже, це підтвердження нового договору або замовлення.",
   "todo": "Пригадайте, чи укладали ви цей договір. Якщо ні або ви передумали — зазвичай протягом 14 днів можна письмово відмовитися (Widerruf).",
   "template": "widerruf",
   "event": false
  },
  {
   "id": "rundfunk",
   "level": "yellow",
   "re": [
    "rundfunk\\s*beitr[aä]g",
    "beitrags\\s*service",
    "beitragsnummer|beitragskonto"
   ],
   "what": "Схоже, це лист про збір за радіо і ТБ (Rundfunkbeitrag).",
   "todo": "Не залишайте без відповіді. Отримувачі Grundsicherung можуть не платити цей збір: подайте заяву про звільнення з копією Bescheid від Sozialamt.",
   "template": "rundfunk",
   "event": false
  },
  {
   "id": "bescheid",
   "level": "yellow",
   "re": [
    "^(?![\\s\\S]*(?:bewilligungsbescheid|[aä]nderungsbescheid|bescheid\\s+[uü]ber\\s+die\\s+bewilligung|(?:wird|werden)\\s[\\s\\S]{0,200}bewilligt|bewillige\\s+ich|bewilligen\\s+wir|gew[aä]hre\\s+ich|gew[aä]hren\\s+wir|neu\\s+berechnet|neuberechnung))[\\s\\S]*?(?:rechts(?:behelfs|mittel)belehrung|(?:diese[nmr]|den\\s+vorstehenden)\\s+bescheid|ergeht\\s+folgender\\s+bescheid|bescheid\\s+[uü]ber\\b)"
   ],
   "what": "Схоже, це офіційне рішення відомства (Bescheid).",
   "todo": "Прочитайте, що саме вирішено, і збережіть лист. На будь-який Bescheid можна подати заперечення (Widerspruch) протягом 1 місяця; незрозуміле покажіть консультантові.",
   "template": "widerspruch",
   "event": false
  },
  {
   "id": "eingang",
   "level": "green",
   "re": [
    "eingangsbest[aä]tigung|zwischennachricht|zwischenbescheid|sachstandsmitteilung",
    "best[aä]tige[n]?\\s+(?:ich|wir)[\\s\\S]{0,60}(?:eingang|erhalt)",
    "(?:antrag|schreiben|widerspruch|unterlagen|nachricht|e-?mail)[\\s\\S]{0,80}(?:ist|sind|haben\\s+wir|habe\\s+ich)[\\s\\S]{0,40}(?:eingegangen|erhalten)",
    "bearbeitung[\\s\\S]{0,80}(?:zeit\\s+in\\s+anspruch|dauern|geduld)|um\\s+(?:etwas\\s+|ein\\s+wenig\\s+)?geduld"
   ],
   "what": "Схоже, це лист для відома: відомство підтверджує, що отримало вашу заяву або документи.",
   "todo": "Збережіть лист як доказ, що ви подали вчасно. Перевірте, чи не просять у ньому щось дослати.",
   "template": "",
   "event": false
  },
  {
   "id": "aenderungsbescheid",
   "level": "green",
   "re": [
    "[aä]nderungsbescheid",
    "neuberechnung|neu\\s+(?:berechnet|festgesetzt|festgestellt)",
    "[aä]nderung\\s+(?:der|ihrer)\\s+(?:leistung|bewilligung|leistungsh[oö]he)"
   ],
   "what": "Схоже, це лист для відома: відомство перерахувало вашу виплату (Änderungsbescheid).",
   "todo": "Порівняйте нову суму зі старою і збережіть лист. Як на будь-який Bescheid, на заперечення (Widerspruch) є 1 місяць — якщо не згодні, покажіть лист консультантові.",
   "template": "widerspruch",
   "event": false
  },
  {
   "id": "bewilligung",
   "level": "green",
   "re": [
    "bewilligungsbescheid|leistungsbescheid|abhilfebescheid|feststellungsbescheid|befreiungsbescheid|bescheid\\s+[uü]ber\\s+die\\s+bewilligung",
    "(?:wird|werden|wurden?)\\s(?:(?!\\bnicht\\b|\\bkein|\\babgelehnt)[\\s\\S]){0,200}?(?:bewilligt|gew[aä]hrt|genehmigt|anerkannt|[uü]bernommen)",
    "bewillige[n]?\\s+(?:ich|wir)|gew[aä]hre[n]?\\s+(?:ich|wir)|[uü]bernehme[n]?\\s+(?:ich|wir)",
    "(?:kosten[uü]bernahme|kostenzusage|genehmigung)(?![\\s\\S]{0,80}(?:\\bnicht\\b|abgelehnt|\\bkeine?\\b))",
    "wird\\s+stattgegeben|(?:ihrem|dem)\\s+antrag(?:(?!\\bnicht\\b)[\\s\\S]){0,60}?entsprochen",
    "pflegegrad\\s*[1-5]|grad\\s+der\\s+behinderung"
   ],
   "what": "Схоже, це лист для відома: вам щось схвалили або призначили (Bewilligung).",
   "todo": "Перевірте суму, строк і свої дані, лист збережіть. Як на будь-який Bescheid, на заперечення (Widerspruch) є 1 місяць, якщо щось пораховано неправильно.",
   "template": "widerspruch",
   "event": false
  },
  {
   "id": "anpassung",
   "level": "green",
   "re": [
    "beitragsanpassung|preisanpassung|preis[aä]nderung|preiserh[oö]hung|tarif[aä]nderung|tarifanpassung",
    "(?:neue[rn]?|ge[aä]nderte[rn]?)\\s+(?:abschlag|beitrag|preis|tarif|monatsbeitrag|zusatzbeitrag)",
    "abschlags(?:plan|[aä]nderung|anpassung)|zusatzbeitrag|beitragssatz",
    "sonderk[uü]ndigungsrecht",
    "[aä]nderung\\s+(?:der|unserer)\\s+(?:preise|beitr[aä]ge|entgelte|geb[uü]hren)"
   ],
   "what": "Схоже, це лист для відома: змінюється ціна, внесок або щомісячний платіж.",
   "todo": "Подивіться, з якого числа і на скільки змінюється сума. Якщо це оренда або опалення, які оплачує Sozialamt, — віднесіть туди копію.",
   "template": "aenderung",
   "event": false
  },
  {
   "id": "jahresmitteilung",
   "level": "green",
   "re": [
    "jahresmitteilung|jahresbescheinigung|jahres[uü]bersicht|jahreskontoauszug|jahressteuerbescheinigung",
    "renteninformation|rentenauskunft|versicherungsverlauf|rentenbezugsmitteilung",
    "(?:beitrags|steuer|versicherungs|mitglieds|zins)bescheinigung|bescheinigung\\s+(?:[uü]ber|f[uü]r|zur\\s+vorlage)",
    "zur\\s+vorlage\\s+beim?\\s|kontoauszug|standmitteilung|wertmitteilung"
   ],
   "what": "Схоже, це лист для відома: річна довідка або виписка.",
   "todo": "Збережіть лист у теці — такі довідки інколи просить Sozialamt або Finanzamt. Перевірте, чи немає в ньому прохання щось сплатити або надіслати.",
   "template": "",
   "event": false
  },
  {
   "id": "bestaetigung",
   "level": "green",
   "re": [
    "best[aä]tigung|best[aä]tige[n]?\\s+(?:ich|wir|ihnen)|hiermit\\s+wird\\s+best[aä]tigt",
    "(?:ist|wurde)\\s+(?:erfolgreich\\s+)?(?:ge[aä]ndert|eingerichtet|aktualisiert|storniert|abgemeldet|umgemeldet)"
   ],
   "what": "Схоже, це лист для відома: підтвердження (Bestätigung).",
   "todo": "Перевірте, що підтверджують саме те, про що ви просили, і що ім’я та дати правильні. Лист збережіть.",
   "template": "",
   "event": false
  },
  {
   "id": "werbung",
   "level": "green",
   "re": [
    "sonderangebot|exklusive[sn]?\\s+angebot|vorteilsangebot|rabatt|gutschein|treuepr[aä]mie|pr[aä]mie\\s+sichern",
    "gewinnspiel|gewinnbenachrichtigung|gewinn[uü]bergabe|sie\\s+haben\\s+gewonnen|hauptgewinn",
    "jetzt\\s+(?:bestellen|sichern|wechseln|anrufen|zugreifen|testen|sparen)|nur\\s+f[uü]r\\s+kurze\\s+zeit|\\bgratis\\b|kostenlos\\s+testen",
    "an\\s+alle\\s+haushalte|an\\s+die\\s+bewohner|postwurf|\\bwerbung|\\bprospekt",
    "spendenaufruf|ihre\\s+spende|spenden\\s+sie|kaffeefahrt"
   ],
   "what": "Схоже, це лист для відома: реклама або розсилка.",
   "todo": "Нічого не підписуйте, не телефонуйте за номерами з листа і не платіть за «виграш». Маєте сумнів, чи це реклама, — покажіть лист близьким або консультантові.",
   "template": "",
   "event": false
  },
  {
   "id": "info",
   "level": "green",
   "re": [
    "zu\\s+ihrer\\s+information|zur\\s+(?:ihrer\\s+)?(?:information|kenntnis(?:nahme)?)",
    "informieren\\s+(?:wir\\s+)?sie|m[oö]chten\\s+(?:wir\\s+)?sie[\\s\\S]{0,40}(?:informieren|hinweisen)|teilen\\s+(?:wir\\s+)?ihnen\\s+mit",
    "mitteilung|information|merkblatt|rundschreiben",
    "[aä]nderung\\s+(?:der|unserer)\\s+(?:allgemeinen\\s+gesch[aä]ftsbedingungen|AGB|[oö]ffnungszeiten|bankverbindung|anschrift)|datenschutz"
   ],
   "what": "Схоже, це лист для відома (Information, Mitteilung).",
   "todo": "Прочитайте спокійно і збережіть. Перевірте, чи немає в тексті дати, суми або прохання відповісти — якщо є, покажіть лист консультантові.",
   "template": "",
   "event": false
  }
 ]
};
