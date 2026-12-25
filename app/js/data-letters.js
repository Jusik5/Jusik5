/* Признаки для разбора немецких писем: кто отправитель, насколько срочно, что делать. Подсказка, а не юридическая оценка. */
window.LETTER_RULES = {
 "senders": [
  {
   "id": "inkasso",
   "n": "Фирма по взысканию долгов (Inkasso)",
   "re": [
    "inkasso(?![a-zäöüß-]*[\\s\\S]{0,25}(?:beauftrag|[uü]bergeb|abgeb|abzugeb|einschalt|einzuschalt|einleit|weiterleit))",
    "forderungs(?:management|einzug|service)",
    "creditreform|riverty|intrum|lowell|\\bcoeo\\b|pair\\s*finance|\\bpaigo\\b|\\bEOS\\b|infoscore|accredis|alektum"
   ],
   "group": "other"
  },
  {
   "id": "gv",
   "n": "Судебный исполнитель (Gerichtsvollzieher)",
   "re": [
    "gerichtsvollzieher",
    "vollziehungsbeamt",
    "vollstreckungs(?:stelle|beh[oö]rde|beamt)"
   ],
   "group": "other"
  },
  {
   "id": "gericht",
   "n": "Суд или прокуратура",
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
   "n": "Адвокат или нотариус",
   "re": [
    "rechtsanw[aä]lt",
    "anwaltskanzlei|\\bkanzlei\\b",
    "\\bnotar(?:iat|in)?\\b"
   ],
   "group": "other"
  },
  {
   "id": "rundfunk",
   "n": "Сбор за радио и ТВ (Beitragsservice)",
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
   "n": "Таможня (Zoll, налог на машину)",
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
   "n": "Полиция, штрафы (Bußgeldstelle, Ordnungsamt)",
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
   "n": "Регистрация машин, водительские права",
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
   "n": "Ausländerbehörde (ведомство по делам иностранцев)",
   "re": [
    "ausl[aä]nder(?:beh[oö]rde|amt|angelegenheiten|wesen)",
    "zuwanderungs(?:beh[oö]rde|amt)|migrationsamt|einwanderungs(?:amt|beh[oö]rde)",
    "bundesamt\\s+f[uü]r\\s+migration|\\bBAMF\\b"
   ],
   "group": "abh"
  },
  {
   "id": "jobcenter",
   "n": "Jobcenter, Agentur für Arbeit (Grundsicherungsgeld, раньше Bürgergeld)",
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
   "n": "Landesamt für Soziales (инвалидность)",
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
   "n": "Kreisverwaltung Trier-Saarburg (районное управление)",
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
   "n": "Sozialamt (социальное ведомство)",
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
   "n": "Пенсионный фонд (Deutsche Rentenversicherung)",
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
   "n": "Pflegekasse, Medizinischer Dienst (уход)",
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
   "n": "Больничная касса (Krankenkasse)",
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
   "n": "Служба ухода или дом престарелых",
   "re": [
    "pflegedienst|sozialstation",
    "(?:senioren|pflege|alten)(?:heim|zentrum|residenz|stift)",
    "tagespflege|hausnotruf"
   ],
   "group": "med"
  },
  {
   "id": "arzt",
   "n": "Врач, больница, лаборатория",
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
   "n": "Налоговая (Finanzamt)",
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
   "n": "Автостраховка",
   "re": [
    "kfz-?\\s*versicherung|kraftfahrt-?\\s*versicherung|autoversicherung",
    "kraftfahrzeug-?\\s*haftpflicht|kfz-?\\s*haftpflicht",
    "schadenfreiheitsklasse|\\bSF-?\\s*klasse|\\beVB\\b"
   ],
   "group": "auto"
  },
  {
   "id": "versicherung",
   "n": "Страховая компания",
   "re": [
    "versicherungs(?:schein|vertrag|police|gesellschaft)|versicherung\\s+(?:AG|a\\.\\s*G|SE)\\b",
    "haftpflicht|hausrat|rechtsschutz|sterbegeld|unfallversicherung|lebensversicherung",
    "allianz|huk\\s*-?\\s*coburg|\\bergo\\b|\\baxa\\b|debeka|signal\\s+iduna|generali|\\bLVM\\b|provinzial|\\bDEVK\\b|cosmos\\s*direkt|w[uü]rttembergische|gothaer|n[uü]rnberger"
   ],
   "group": "other"
  },
  {
   "id": "telefon",
   "n": "Телефон и интернет",
   "re": [
    "telekom|vodafone|telef[oó]nica|\\bo2\\b|1\\s*&\\s*1|congstar|freenet|klarmobil|mobilcom|aldi\\s*talk|lebara|lyca\\s*mobile|\\bortel\\b|\\bpyur\\b|trilan",
    "mobilfunk|festnetz|\\bDSL\\b|internet-?\\s*anschluss|glasfaser|kabelanschluss",
    "rufnummer|kundenkennwort"
   ],
   "group": "other"
  },
  {
   "id": "verkehr",
   "n": "Транспорт: автобус, поезд, проездной",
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
   "n": "Свет, газ, вода (SWT Stadtwerke и др.)",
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
   "n": "Хозяин квартиры или жилищная фирма",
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
   "n": "Городская администрация (Stadtverwaltung)",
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
   "n": "Банк или Sparkasse",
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
   "what": "Похоже, речь о выселении из квартиры (Räumung).",
   "todo": "Действуйте сегодня: с письмом идите в Sozialamt и к бесплатному консультанту Caritas, Diakonie или Verrus D. Срок пропускать нельзя — жильё ещё можно сохранить.",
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
   "what": "Похоже, это судебное требование долга (Mahnbescheid или Vollstreckungsbescheid).",
   "todo": "Срок короткий — 2 недели со дня получения, пропускать его нельзя. Сразу идите к бесплатному консультанту Caritas, Diakonie или Verrus D: он поможет отметить возражение на бланке.",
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
   "what": "Похоже, на ваш счёт или доход наложен арест за долг (Pfändung).",
   "todo": "Сразу попросите свой банк перевести счёт в P-Konto — так защитите деньги на жизнь: на P-Konto банк сам оставляет вам 1 590 € в месяц (сумма действует с 1 июля 2026 до 30 июня 2027). Затем идите к бесплатному консультанту Caritas, Diakonie или Verrus D; сроки пропускать нельзя.",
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
   "what": "Похоже, хозяин расторгает договор аренды квартиры (Kündigung).",
   "todo": "Ничего не подписывайте и не съезжайте сами. В ближайшие дни покажите письмо в Sozialamt и бесплатному консультанту Caritas, Diakonie или Verrus D; сроки пропускать нельзя.",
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
   "what": "Похоже, ведомство по делам иностранцев пишет об окончании права на пребывание или о выезде.",
   "todo": "Письмо очень важное, сроки в нём короткие, пропускать их нельзя. В тот же день идите к бесплатному консультанту для мигрантов в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, это письмо из суда: иск, вызов на заседание или судебное постановление.",
   "todo": "Запишите дату: на ответ суду часто дают всего 2 недели, срок пропускать нельзя. В тот же день покажите письмо бесплатному консультанту Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, служба сбора за радио и ТВ требует долг (Festsetzungsbescheid или Mahnung).",
   "todo": "Получателей Grundsicherung от этого сбора освобождают: подайте заявление с копией Bescheid от Sozialamt. На возражение есть 1 месяц — срок пропускать нельзя; бесплатно помогут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, долг собираются взыскать принудительно (Zwangsvollstreckung, судебный исполнитель).",
   "todo": "Не прячьте письмо: посмотрите сумму и срок, пропускать его нельзя. Сразу идите к бесплатному консультанту по долгам в Caritas, Diakonie или Verrus D — часто удаётся договориться о рассрочке.",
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
   "what": "Похоже, вам грозят отключить свет, газ, воду или телефон из-за долга.",
   "todo": "Позвоните поставщику и попросите рассрочку до даты из письма — срок пропускать нельзя. С письмом идите в Sozialamt и к бесплатному консультанту Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, ведомство требует вернуть деньги, выплаченные раньше (Rückforderung).",
   "todo": "Сразу не платите и ничего не подписывайте. На возражение (Widerspruch) есть 1 месяц — срок пропускать нельзя; покажите письмо бесплатному консультанту Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, ведомство требует документы к сроку и предупреждает: иначе выплату могут остановить.",
   "todo": "Сдайте документы до даты из письма или до этой даты письменно попросите продлить срок — пропускать его нельзя. Бесплатно помогут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, это опросный лист о нарушении правил дорожного движения (Anhörungsbogen) — ещё не штраф.",
   "todo": "Ответьте в срок из письма (обычно 1 неделя): имя и адрес указать нужно, объяснять нарушение — нет. Срок не пропускайте; бесплатно подскажут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, ведомство готовит решение не в вашу пользу и даёт вам срок высказаться (Anhörung).",
   "todo": "Объясните письменно свою сторону до даты из письма — срок пропускать нельзя. С ответом бесплатно помогут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, это штраф (Bußgeldbescheid или Verwarnung).",
   "todo": "Verwarnung обычно оплачивают за 1 неделю; на Bußgeldbescheid можно возразить (Einspruch) только в течение 2 недель. Срок пропускать нельзя; бесплатно подскажут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, это письмо от фирмы по взысканию долгов (Inkasso).",
   "todo": "Не платите сразу и ничего не подписывайте: сначала проверьте, ваш ли это долг. Срок из письма не пропускайте; бесплатно помогут консультанты по долгам Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, хозяин квартиры пишет о долге за аренду.",
   "todo": "Не ждите расторжения договора: на этой неделе идите с письмом в Sozialamt — долг могут погасить. Срок оплаты пропускать нельзя; бесплатно помогут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, это требование оплатить просроченный счёт (Mahnung).",
   "todo": "Проверьте, платили ли вы. Если долг верный — оплатите или попросите рассрочку до даты из письма: срок пропускать нельзя. Бесплатно помогут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, касса отказала в санатории или реабилитации.",
   "todo": "Отказ можно оспорить: на возражение (Widerspruch) есть 1 месяц, срок пропускать нельзя. Попросите врача о поддержке; бесплатно помогут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, это отказ или прекращение выплаты (Ablehnung, Aufhebung, Einstellung).",
   "todo": "Если не согласны, подайте возражение (Widerspruch): на это есть 1 месяц, срок пропускать нельзя. Бесплатно помогут в Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, к вам придёт эксперт оценить, какая помощь в быту вам нужна (Begutachtung).",
   "todo": "Запишите день и время, подготовьте справки врачей и список лекарств. Попросите близкого быть рядом; если день не подходит — позвоните заранее.",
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
   "what": "Похоже, письмо о вашем виде на жительство: продление, приём или готовая карточка.",
   "todo": "Посмотрите, до какого числа действует документ и назначен ли приём. Запишите дату и возьмите всё, что перечислено в письме. Для беженцев из Украины (§ 24): защита в ЕС продлена до 4 марта 2028; будет ли карточка, действующая до 4 марта 2027, продлена сама, без похода в ведомство, — решение ещё утверждают, уточните в Ausländerbehörde.",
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
   "what": "Похоже, вас приглашают прийти в назначенный день (Termin, Einladung).",
   "todo": "Запишите день, время и адрес и возьмите документы из списка. Не можете прийти — сообщите заранее и попросите другой день.",
   "template": "",
   "event": true
  },
  {
   "id": "weiter",
   "level": "yellow",
   "re": [
    "^(?![\\s\\S]*(?:(?:wird|werden)\\s[\\s\\S]{0,200}bewilligt|bewillige\\s+ich|bewilligen\\s+wir|bescheid\\s+[uü]ber\\s+die\\s+bewilligung))[\\s\\S]*?(?:weiterbewilligung|folgeantrag|fortzahlungsantrag|weitergew[aä]hrung|bewilligungszeitraum[\\s\\S]{0,60}(?:endet|abl[aä]uft)|leistungen[\\s\\S]{0,60}(?:enden\\b|laufen[\\s\\S]{0,30}\\saus\\b))"
   ],
   "what": "Похоже, срок вашего пособия заканчивается и нужно подать заявление на продление (Weiterbewilligung).",
   "todo": "Подайте заявление заранее, лучше за 6–8 недель до конца срока, и приложите выписки со счёта. Иначе выплата может прерваться.",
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
   "what": "Похоже, у вас просят дослать документы или справки.",
   "todo": "Найдите в письме список и дату, сдайте копии до срока и возьмите отметку о приёме. Не успеваете — до срока письменно попросите его продлить.",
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
   "what": "Похоже, вам прислали анкету или вопрос, на который ждут ответа.",
   "todo": "Заполните, подпишите и верните до даты из письма; копию оставьте себе. Непонятные вопросы разберите с консультантом Caritas, Diakonie или Verrus D.",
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
   "what": "Похоже, ведомство спрашивает, изменилось ли что-то в ваших доходах, жилье или семье.",
   "todo": "Ответьте письменно до даты из письма, даже если ничего не изменилось. Приложите подтверждения — например, новое решение о пенсии.",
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
   "what": "Похоже, хозяин квартиры хочет повысить аренду или ежемесячные платежи.",
   "todo": "Сразу не подписывайте: на ответ обычно есть время до конца второго месяца после получения. Покажите письмо в Mieterverein или консультанту и сообщите в Sozialamt.",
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
   "what": "Похоже, это годовой расчёт за отопление и коммунальные услуги (Nebenkostenabrechnung).",
   "todo": "Если нужно доплатить — отнесите копию в Sozialamt до срока оплаты и попросите взять доплату на себя. Если вам возвращают деньги — тоже сообщите в Sozialamt.",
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
   "what": "Похоже, письмо о вашей пенсии: новая сумма или уведомление пенсионного фонда.",
   "todo": "Если сумма пенсии изменилась — отнесите копию в Sozialamt: об изменении дохода нужно сообщать сразу. Если это Bescheid, на возражение есть 1 месяц.",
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
   "what": "Похоже, это счёт или просьба оплатить до определённого дня.",
   "todo": "Проверьте, за что счёт и до какого числа платить. Если сумма не по силам — до срока попросите рассрочку; непонятный счёт покажите консультанту.",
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
   "what": "Похоже, это подтверждение нового договора или заказа.",
   "todo": "Вспомните, заключали ли вы этот договор. Если нет или вы передумали — обычно в течение 14 дней можно письменно отказаться (Widerruf).",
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
   "what": "Похоже, это письмо о сборе за радио и ТВ (Rundfunkbeitrag).",
   "todo": "Не оставляйте без ответа. Получатели Grundsicherung могут не платить этот сбор: подайте заявление об освобождении с копией Bescheid от Sozialamt.",
   "template": "rundfunk",
   "event": false
  },
  {
   "id": "bescheid",
   "level": "yellow",
   "re": [
    "^(?![\\s\\S]*(?:bewilligungsbescheid|[aä]nderungsbescheid|bescheid\\s+[uü]ber\\s+die\\s+bewilligung|(?:wird|werden)\\s[\\s\\S]{0,200}bewilligt|bewillige\\s+ich|bewilligen\\s+wir|gew[aä]hre\\s+ich|gew[aä]hren\\s+wir|neu\\s+berechnet|neuberechnung))[\\s\\S]*?(?:rechts(?:behelfs|mittel)belehrung|(?:diese[nmr]|den\\s+vorstehenden)\\s+bescheid|ergeht\\s+folgender\\s+bescheid|bescheid\\s+[uü]ber\\b)"
   ],
   "what": "Похоже, это официальное решение ведомства (Bescheid).",
   "todo": "Прочитайте, что именно решено, и сохраните письмо. На любой Bescheid можно подать возражение (Widerspruch) в течение 1 месяца; непонятное покажите консультанту.",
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
   "what": "Похоже, это письмо для сведения: ведомство подтверждает, что получило ваше заявление или документы.",
   "todo": "Сохраните письмо как доказательство, что вы подали вовремя. Проверьте, не просят ли в нём что-нибудь дослать.",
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
   "what": "Похоже, это письмо для сведения: ведомство пересчитало вашу выплату (Änderungsbescheid).",
   "todo": "Сравните новую сумму со старой и сохраните письмо. Как на любой Bescheid, на возражение (Widerspruch) есть 1 месяц — если не согласны, покажите письмо консультанту.",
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
   "what": "Похоже, это письмо для сведения: вам что-то одобрили или назначили (Bewilligung).",
   "todo": "Проверьте сумму, срок и свои данные, письмо сохраните. Как на любой Bescheid, на возражение (Widerspruch) есть 1 месяц, если что-то посчитано неверно.",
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
   "what": "Похоже, это письмо для сведения: меняется цена, взнос или ежемесячный платёж.",
   "todo": "Посмотрите, с какого числа и на сколько меняется сумма. Если это аренда или отопление, которые оплачивает Sozialamt, — отнесите туда копию.",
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
   "what": "Похоже, это письмо для сведения: годовая справка или выписка.",
   "todo": "Сохраните письмо в папке — такие справки иногда просят Sozialamt или Finanzamt. Проверьте, нет ли в нём просьбы что-то оплатить или прислать.",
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
   "what": "Похоже, это письмо для сведения: подтверждение (Bestätigung).",
   "todo": "Проверьте, что подтверждают именно то, о чём вы просили, и что имя и даты верны. Письмо сохраните.",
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
   "what": "Похоже, это письмо для сведения: реклама или рассылка.",
   "todo": "Ничего не подписывайте, не звоните по номерам из письма и не платите за «выигрыш». Сомневаетесь, реклама ли это, — покажите письмо близким или консультанту.",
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
   "what": "Похоже, это письмо для сведения (Information, Mitteilung).",
   "todo": "Прочитайте спокойно и сохраните. Проверьте, нет ли в тексте даты, суммы или просьбы ответить — если есть, покажите письмо консультанту.",
   "template": "",
   "event": false
  }
 ]
};
