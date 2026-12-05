// Generated from the AL Simulator desktop source (academy_content.rs, catalog_data.rs).
// Edit the lessons here; keep it in sync with desktop/ if the desktop app changes.
// Phases 9–13 (web 0.3) are web-only for now; port them to desktop/src/academy_content.rs.
export const PHASES = [
 {
  "title": "Çfarë është rryma?",
  "sub": "Volt, amper dhe ohm – me shembullin e ujit",
  "simHint": "Lëvizi rrëshqitësit. Shiko si ndryshon shpejtësia e pikave (rryma) dhe drita e llambës.",
  "cards": [
   {
    "title": "Mendoje si ujë në gyp",
    "text": "Rrymën nuk e shohim, por ujin po. Imagjino një rezervuar uji lart dhe një gyp që zbret poshtë. Uji rrjedh sepse ka shtypje. Te rryma ndodh e njëjta gjë: diçka e shtyn, diçka rrjedh, dhe diçka e pengon.",
    "key": "Rryma sillet shumë si uji në gyp."
   },
   {
    "title": "Tensioni (Volt, V) = shtypja",
    "text": "Tensioni është forca që e shtyn rrymën. Sa më shumë volt, aq më fort shtyhet. Bateria e telefonit ka rreth 4 V, bateria e veturës 12 V, priza në mur 230 V. Tensioni matet gjithmonë mes dy pikave.",
    "key": "Volt = sa fort shtyn."
   },
   {
    "title": "Rryma (Amper, A) = sa rrjedh",
    "text": "Rryma është sasia që kalon nëpër kabllo çdo sekondë, si litrat e ujit nëpër gyp. Sa më shumë amper, aq më shumë nxehet kablloja. Prandaj kabllot dhe siguresat zgjidhen sipas amperëve.",
    "key": "Amper = sa kalon. Amperët e nxehin kabllon."
   },
   {
    "title": "Rezistenca (Ohm, Ω) = pengesa",
    "text": "Rezistenca është sa e pengon materiali rrymën, si një gyp i ngushtë. Bakri e pengon shumë pak (prandaj kabllot janë prej bakri). Plastika dhe goma e pengojnë aq shumë sa rryma nuk kalon (prandaj izolimi është prej plastike).",
    "key": "Ohm = sa pengon."
   },
   {
    "title": "Formula e vetme që të duhet tani",
    "text": "Rryma = Tensioni / Rezistenca, ose shkurt I = U / R. Më shumë shtypje → më shumë rrymë. Më shumë pengesë → më pak rrymë. Shembull: 12 V dhe 6 Ω → 12 / 6 = 2 A.",
    "key": "I = U / R"
   }
  ],
  "quiz": [
   {
    "q": "Me çfarë njësie matet tensioni?",
    "opts": [
     "Volt (V)",
     "Amper (A)",
     "Ohm (Ω)",
     "Vat (W)"
    ],
    "correct": 0,
    "why": "Tensioni është shtypja dhe matet në volt."
   },
   {
    "q": "Çfarë e nxeh kabllon?",
    "opts": [
     "Tensioni i lartë",
     "Rryma (amperët)",
     "Ngjyra e kabllos",
     "Gjatësia e izolimit"
    ],
    "correct": 1,
    "why": "Sa më shumë amper kalojnë, aq më shumë nxehet kablloja."
   },
   {
    "q": "Në shembullin me ujë, tensioni është si…",
    "opts": [
     "Sasia e ujit që rrjedh",
     "Shtypja e ujit",
     "Gypi i ngushtë",
     "Rrota e mullirit"
    ],
    "correct": 1,
    "why": "Tensioni = shtypja që e shtyn rrymën."
   },
   {
    "q": "Nëse rezistenca rritet dhe tensioni mbetet i njëjtë, rryma…",
    "opts": [
     "Rritet",
     "Zvogëlohet",
     "Mbetet e njëjtë",
     "Bëhet gjithmonë zero"
    ],
    "correct": 1,
    "why": "I = U / R. Më shumë pengesë → më pak rrymë."
   },
   {
    "q": "U = 12 V dhe R = 6 Ω. Sa është rryma?",
    "opts": [
     "72 A",
     "2 A",
     "0,5 A",
     "18 A"
    ],
    "correct": 1,
    "why": "I = U / R = 12 / 6 = 2 A."
   },
   {
    "q": "Cili material e përçon mirë rrymën?",
    "opts": [
     "Plastika",
     "Goma",
     "Bakri",
     "Druri i thatë"
    ],
    "correct": 2,
    "why": "Bakri ka rezistencë shumë të vogël, prandaj kabllot bëhen prej bakri."
   },
   {
    "q": "Pse zogu mbi largpërçues nuk e kap rryma?",
    "opts": [
     "Sepse ka pupla",
     "Të dyja këmbët i ka në të njëjtin tel, s'ka diferencë tensioni",
     "Largpërçuesit s'kanë rrymë",
     "Sepse është i lehtë"
    ],
    "correct": 1,
    "why": "Rryma kalon vetëm kur ka diferencë tensioni mes dy pikave. Mes këmbëve të zogut ajo është zero."
   },
   {
    "q": "Kur kalon rryma në një qark?",
    "opts": [
     "Gjithmonë",
     "Vetëm kur qarku është i mbyllur",
     "Vetëm kur kablloja është e kuqe",
     "Vetëm natën"
    ],
    "correct": 1,
    "why": "Rryma duhet të ketë rrugë të plotë: shkon dhe kthehet. Nëse qarku hapet, rryma ndalet."
   }
  ],
  "intro": {
   "goals": [
    "Çfarë janë tensioni (volt), rryma (amper) dhe rezistenca (ohm)",
    "Si t'i kuptosh me shembullin e ujit në gyp",
    "Formula e parë: I = U / R"
   ],
   "before": "Asgjë. Kjo është pika e nisjes.",
   "why": "Çdo gjë tjetër në elektrikë – siguresat, kabllot, rreziku për njeriun – shpjegohet me këto tre madhësi. Pa to, rregullat duken si për t'u mësuar përmendsh; me to, ato bëhen logjike.",
   "devices": [],
   "minutes": 15
  }
 },
 {
  "title": "Fuqia dhe fatura",
  "sub": "Vat, kilovat-orë dhe sa mban një prizë",
  "simHint": "Ndiz pajisjet në të njëjtin qark me siguresë 16 A. Shiko kur siguresa fillon të rrezikohet dhe sa kWh harxhon në muaj.",
  "cards": [
   {
    "title": "Fuqia (Vat, W) = sa punë bën pajisja",
    "text": "Fuqia të tregon sa \"fort\" punon një pajisje: sa dritë jep llamba, sa nxehtësi jep ngrohësi. E gjen të shkruar në etiketën e çdo pajisjeje, p.sh. 2000 W. 1000 W = 1 kW.",
    "key": "Vat = sa punë bën pajisja."
   },
   {
    "title": "Formula më e përdorur: P = U × I",
    "text": "Fuqia = Tensioni × Rryma. Në shtëpi tensioni është gjithmonë 230 V, kështu që nga vatët e gjen rrymën: I = P / 230. Shembull: ngrohësi 2300 W → 2300 / 230 = 10 A.",
    "key": "I = P / 230 (në shtëpi)"
   },
   {
    "title": "Truku i shpejtë në kokë",
    "text": "Çdo 1000 W në 230 V janë rreth 4,3 A. Një prizë me siguresë 16 A mban rreth 3600 W gjithsej. Pra kazani i ujit 2000 W + hekuri 2200 W në të njëjtin qark janë tepër.",
    "key": "1000 W ~ 4,3 A. Priza 16 A ~ 3600 W."
   },
   {
    "title": "Fatura paguhet në kWh",
    "text": "Njehsori nuk numëron vatë, por energji: kilovat-orë (kWh). kWh = kilovat × orë. Bojleri 2 kW që punon 3 orë harxhon 6 kWh. Llamba LED 10 W duhet të punojë 100 orë për të harxhuar 1 kWh.",
    "key": "kWh = kW × orë. Këtë e paguan."
   }
  ],
  "quiz": [
   {
    "q": "Formula e fuqisë është:",
    "opts": [
     "P = U × I",
     "P = U / I",
     "P = I − U",
     "P = U + R"
    ],
    "correct": 0,
    "why": "Fuqia = Tensioni × Rryma."
   },
   {
    "q": "Ngrohësi 2300 W në 230 V tërheq sa rrymë?",
    "opts": [
     "1 A",
     "10 A",
     "23 A",
     "100 A"
    ],
    "correct": 1,
    "why": "I = P / U = 2300 / 230 = 10 A."
   },
   {
    "q": "Çfarë paguan në faturën e rrymës?",
    "opts": [
     "Vatë",
     "Volt",
     "Kilovat-orë (kWh)",
     "Amper"
    ],
    "correct": 2,
    "why": "Njehsori numëron energjinë: kWh."
   },
   {
    "q": "Bojleri 2000 W punon 2 orë. Sa energji harxhon?",
    "opts": [
     "2 kWh",
     "4 kWh",
     "1000 kWh",
     "0,5 kWh"
    ],
    "correct": 1,
    "why": "2 kW × 2 orë = 4 kWh."
   },
   {
    "q": "Sa vat mban afërsisht një prizë me siguresë 16 A?",
    "opts": [
     "1600 W",
     "3600 W",
     "10 000 W",
     "230 W"
    ],
    "correct": 1,
    "why": "230 V × 16 A = 3680 W, pra rreth 3600 W."
   },
   {
    "q": "1000 W në 230 V janë afërsisht:",
    "opts": [
     "1 A",
     "4,3 A",
     "10 A",
     "43 A"
    ],
    "correct": 1,
    "why": "1000 / 230 = 4,3 A."
   },
   {
    "q": "Llamba LED 10 W e ndezur 100 orë harxhon:",
    "opts": [
     "1 kWh",
     "10 kWh",
     "100 kWh",
     "0,1 kWh"
    ],
    "correct": 0,
    "why": "0,01 kW × 100 orë = 1 kWh."
   },
   {
    "q": "Kazani 2000 W + hekuri 2200 W në një prizë 16 A:",
    "opts": [
     "Nuk ka asnjë problem",
     "Bëjnë rreth 18 A – siguresa mund të hidhet",
     "Bëjnë vetëm 4 A",
     "Priza fiket vetëm natën"
    ],
    "correct": 1,
    "why": "4200 W / 230 = 18,3 A, mbi 16 A."
   }
  ],
  "intro": {
   "goals": [
    "Çfarë është fuqia (vat) dhe si gjendet rryma nga vatët e pajisjes",
    "Sa mban një prizë me siguresë 16 A",
    "Si llogaritet energjia në kWh dhe fatura"
   ],
   "before": "Faza 1: tensioni, rryma dhe rezistenca.",
   "why": "Kur di sa amper tërheq çdo pajisje, kupton pse hidhet siguresa, cila kabllo të duhet dhe ku shkon fatura e rrymës.",
   "devices": [
    "ledbulb",
    "schuko"
   ],
   "minutes": 15
  }
 },
 {
  "title": "Faza, neutrali dhe toka",
  "sub": "Tre përçuesit që vijnë në çdo prizë",
  "simHint": "Lojë: tri vida të shënuara A, B, C. Mat tensionin mes çdo çifti dhe gjej cila është faza.",
  "cards": [
   {
    "title": "L – Faza (kafe)",
    "text": "Faza sjell 230 V. Ky është përçuesi i rrezikshëm: nëse e prek, të godet rryma. Ngjyra standarde: kafe (në instalimet trefazore edhe e zezë dhe gri).",
    "key": "Faza = 230 V = rrezik."
   },
   {
    "title": "N – Neutrali (blu)",
    "text": "Neutrali është rruga e kthimit të rrymës. Normalisht ka afër 0 V ndaj tokës. Por kujdes: kur pajisja punon, nëpër neutral kalon rrymë, dhe nëse neutrali këputet, mund të bëhet i rrezikshëm.",
    "key": "Neutrali = rruga e kthimit."
   },
   {
    "title": "PE – Toka (verdhë-jeshile)",
    "text": "Toka lidhet me pjesët metalike të pajisjeve (lavatriçe, bojler, furrë). Normalisht nëpër të nuk kalon asgjë. Nëse diçka prishet brenda pajisjes, toka e merr rrymën dhe mbrojtja e ndërpret menjëherë.",
    "key": "Toka = mbrojtja jote."
   },
   {
    "title": "Si e gjen fazën me matje",
    "text": "Mos u beso ngjyrave në shtëpi të vjetra. Mat: L–N = 230 V, L–PE = 230 V, N–PE = afër 0 V. Faza është ai përçues që ka 230 V ndaj të dy të tjerëve.",
    "key": "Faza ka 230 V ndaj të dyve."
   },
   {
    "title": "Pse të godet edhe kur prek vetëm fazën",
    "text": "Te trafoja e lagjes, neutrali është i lidhur me tokën. Ti qëndron në dysheme, pra në tokë. Kur prek fazën, rryma kalon nëpër trupin tënd në tokë dhe kthehet te trafoja. Qarku mbyllet nëpër ty.",
    "key": "Trupi yt mund të bëhet \"kabllo\"."
   }
  ],
  "quiz": [
   {
    "q": "Ngjyra standarde e fazës (L) është:",
    "opts": [
     "Blu",
     "Kafe",
     "Verdhë-jeshile",
     "E bardhë"
    ],
    "correct": 1,
    "why": "Faza është kafe (edhe e zezë/gri në trefazore)."
   },
   {
    "q": "Ngjyra e neutralit (N) është:",
    "opts": [
     "Blu",
     "Kafe",
     "Verdhë-jeshile",
     "E kuqe"
    ],
    "correct": 0,
    "why": "Neutrali është blu."
   },
   {
    "q": "Përçuesi verdhë-jeshil është:",
    "opts": [
     "Faza",
     "Neutrali",
     "Toka mbrojtëse (PE)",
     "Përçues rezervë"
    ],
    "correct": 2,
    "why": "Verdhë-jeshilja përdoret vetëm për tokën."
   },
   {
    "q": "Sa volt mat mes L dhe N në prizë?",
    "opts": [
     "0 V",
     "12 V",
     "Rreth 230 V",
     "400 V"
    ],
    "correct": 2,
    "why": "Mes fazës dhe neutralit ka 230 V."
   },
   {
    "q": "Sa volt mat normalisht mes N dhe PE?",
    "opts": [
     "Afër 0 V",
     "230 V",
     "400 V",
     "110 V"
    ],
    "correct": 0,
    "why": "Neutrali është i lidhur me tokën te trafoja, prandaj mes tyre ka pak ose aspak tension."
   },
   {
    "q": "Pse të godet rryma kur prek vetëm fazën?",
    "opts": [
     "Nuk të godet kurrë",
     "Neutrali te trafoja është i lidhur me tokën, trupi yt mbyll qarkun",
     "Sepse faza ka 400 V",
     "Sepse ajri përçon"
    ],
    "correct": 1,
    "why": "Rryma kalon nga faza nëpër trup në tokë dhe kthehet te trafoja."
   },
   {
    "q": "Për çfarë shërben toka (PE)?",
    "opts": [
     "Sjell rrymën te pajisja",
     "I jep rrymës së defektit rrugë, që mbrojtja të hidhet",
     "Kursen energji",
     "E bën dritën më të fortë"
    ],
    "correct": 1,
    "why": "Toka ekziston për rastin e defektit, që rryma të mos kalojë nëpër njeri."
   },
   {
    "q": "Në një shtëpi të vjetër, si e gjen fazën me siguri?",
    "opts": [
     "Sipas ngjyrës",
     "E mat me tester ose multimetër",
     "E prek lehtë",
     "Sipas trashësisë"
    ],
    "correct": 1,
    "why": "Ngjyrat mund të jenë gabim. Vetëm matja të thotë të vërtetën."
   }
  ],
  "intro": {
   "goals": [
    "Tre përçuesit e çdo prize: faza, neutrali dhe toka",
    "Ngjyrat standarde dhe pse nuk duhet t'u besosh në shtëpitë e vjetra",
    "Si gjendet faza me matje"
   ],
   "before": "Fazat 1 dhe 2.",
   "why": "Kjo është baza e sigurisë: duhet ta dish cili përçues është i rrezikshëm dhe si e mbron toka njeriun kur prishet një pajisje.",
   "devices": [
    "nym3x25",
    "schuko",
    "flushbox"
   ],
   "minutes": 20
  }
 },
 {
  "title": "Llamba dhe çelësi",
  "sub": "Qarku i parë dhe rregulli më i rëndësishëm",
  "simHint": "Ndiz/fik çelësin dhe ndërro vendin e çelësit (në fazë ose në neutral). Shiko kur ndriçuesi mbetet i rrezikshëm.",
  "cards": [
   {
    "title": "Qarku më i thjeshtë",
    "text": "Faza del nga siguresa në tabelë → shkon te çelësi → nga çelësi te llamba → nga llamba rryma kthehet nëpër neutral. Kur e fik çelësin, rruga ndërpritet dhe llamba fiket.",
    "key": "Siguresa → çelësi → llamba → neutrali."
   },
   {
    "title": "Rregulli i artë: çelësi ndërpret FAZËN",
    "text": "Nëse çelësi lidhet gabim në neutral, llamba prapë fiket, por faza mbetet te ndriçuesi. Kush e ndërron llambën duke menduar \"është e fikur\" mund ta kapë rryma.",
    "key": "Çelësi gjithmonë në fazë."
   },
   {
    "title": "Para punës: ule siguresën",
    "text": "Çelësi i dritës nuk është mjet sigurie, sepse mund të jetë lidhur gabim. Para se të prekësh ndriçuesin: ul siguresën, pastaj kontrollo me tester që s'ka tension.",
    "key": "Siguresa poshtë + kontrollo me tester."
   },
   {
    "title": "Brenda kutisë së çelësit",
    "text": "Te një çelës i thjeshtë arrijnë zakonisht vetëm dy përçues: faza që vjen dhe faza që shkon te llamba. Neutrali lidhet në kutinë shpërndarëse dhe shkon drejt te llamba. Prandaj çelësat smart shpesh kërkojnë neutral shtesë.",
    "key": "Te çelësi: zakonisht vetëm 2 përçues."
   }
  ],
  "quiz": [
   {
    "q": "Çelësi i dritës duhet të ndërpresë:",
    "opts": [
     "Neutralin",
     "Fazën",
     "Tokën",
     "Nuk ka rëndësi"
    ],
    "correct": 1,
    "why": "Kështu, kur drita është e fikur, ndriçuesi nuk ka tension."
   },
   {
    "q": "Pse është i rrezikshëm çelësi i lidhur në neutral?",
    "opts": [
     "Llamba nuk fiket",
     "Llamba fiket, por ndriçuesi ka ende fazë",
     "Harxhon më shumë rrymë",
     "Çelësi digjet"
    ],
    "correct": 1,
    "why": "Faza arrin te llamba edhe kur çelësi është i fikur."
   },
   {
    "q": "Para se të ndërrosh një ndriçues duhet:",
    "opts": [
     "Vetëm ta fikësh çelësin",
     "Ta ulësh siguresën dhe të kontrollosh me tester",
     "Të veshësh doreza leshi",
     "Të presësh natën"
    ],
    "correct": 1,
    "why": "Çelësi mund të jetë lidhur gabim. Siguresa + tester = siguri."
   },
   {
    "q": "Te bishti i llambës E27, faza lidhet te:",
    "opts": [
     "Filetimi anash",
     "Kontakti në qendër",
     "Te të dyja",
     "Nuk lidhet"
    ],
    "correct": 1,
    "why": "Kështu filetimi që mund ta prekësh gjatë vidhosjes është neutrali."
   },
   {
    "q": "Çelësi dhe llamba janë lidhur:",
    "opts": [
     "Në seri",
     "Në paralel",
     "Nuk janë të lidhur",
     "Pa kabllo"
    ],
    "correct": 0,
    "why": "Çelësi është në seri: rryma duhet të kalojë nëpër të për të arritur te llamba."
   },
   {
    "q": "Sa përçues arrijnë zakonisht te një çelës i thjeshtë?",
    "opts": [
     "Një",
     "Dy",
     "Pesë",
     "Asnjë"
    ],
    "correct": 1,
    "why": "Faza që vjen dhe faza që shkon te llamba."
   },
   {
    "q": "Neutrali i llambës shkon:",
    "opts": [
     "Te çelësi",
     "Drejt te llamba (nga kutia shpërndarëse)",
     "Te priza",
     "Në tokë"
    ],
    "correct": 1,
    "why": "Neutrali nuk kalon nga çelësi."
   },
   {
    "q": "Çelësat smart shpesh kërkojnë:",
    "opts": [
     "Bateri",
     "Neutral te kutia e çelësit",
     "Kabllo rrjeti",
     "Dy siguresa"
    ],
    "correct": 1,
    "why": "Elektronika e tyre duhet të ushqehet vazhdimisht."
   }
  ],
  "intro": {
   "goals": [
    "Si funksionon qarku i dritës: siguresë → çelës → llambë → neutral",
    "Rregulli i artë: çelësi ndërpret fazën",
    "Çfarë ka brenda kutisë së çelësit dhe të llambës"
   ],
   "before": "Faza 3: faza, neutrali dhe toka.",
   "why": "Ky është instalimi më i shpeshtë në çdo shtëpi. Në Simulator do ta lidhësh vetë menjëherë pas kësaj faze.",
   "devices": [
    "wallswitch",
    "ledbulb",
    "wago",
    "jbox"
   ],
   "minutes": 20
  }
 },
 {
  "title": "Seri dhe paralel",
  "sub": "Dy mënyrat si lidhen pajisjet",
  "simHint": "Zgjidh seri ose paralel, pastaj \"digje\" një llambë. Krahaso çfarë ndodh me të tjerat.",
  "cards": [
   {
    "title": "Në seri = njëra pas tjetrës",
    "text": "Rryma kalon nëpër të gjitha njëra pas tjetrës. Tensioni ndahet mes tyre. Nëse njëra prishet, ndalen të gjitha, si dritat e vjetra të pemës së Vitit të Ri.",
    "key": "Seri: njëra prishet → fiken të gjitha."
   },
   {
    "title": "Në paralel = krah për krah",
    "text": "Çdo pajisje lidhet direkt me fazën dhe neutralin dhe merr 230 V të plota. Nëse njëra prishet, të tjerat punojnë. Kështu janë lidhur të gjitha prizat dhe llambat në shtëpi.",
    "key": "Paralel: secila merr 230 V."
   },
   {
    "title": "Në paralel rrymat mblidhen",
    "text": "Çdo pajisje e re që ndez në të njëjtin qark shton amperët e saj. Siguresa sheh vetëm shumën. Kur shuma kalon kufirin (p.sh. 16 A), siguresa hidhet për ta mbrojtur kabllon.",
    "key": "Më shumë pajisje → më shumë amper."
   },
   {
    "title": "Ku përdoret seria në shtëpi?",
    "text": "Çelësi është në seri me llambën: prandaj e ndërpret atë. Siguresa është në seri me gjithë qarkun: prandaj e ndërpret të gjithë qarkun.",
    "key": "Çelësi dhe siguresa janë në seri."
   }
  ],
  "quiz": [
   {
    "q": "Prizat dhe llambat në shtëpi lidhen:",
    "opts": [
     "Në seri",
     "Në paralel",
     "Në rreth",
     "Pa rregull"
    ],
    "correct": 1,
    "why": "Në paralel, që secila të marrë 230 V dhe të punojë veç."
   },
   {
    "q": "Në lidhje paralele, çdo pajisje merr:",
    "opts": [
     "230 V të plota",
     "Gjysmën e tensionit",
     "0 V",
     "400 V"
    ],
    "correct": 0,
    "why": "Secila është e lidhur direkt me L dhe N."
   },
   {
    "q": "Në seri, nëse një llambë digjet:",
    "opts": [
     "Të tjerat ndriçojnë më fort",
     "Fiken të gjitha",
     "Nuk ndodh asgjë",
     "Siguresa hidhet"
    ],
    "correct": 1,
    "why": "Rruga e vetme e rrymës ndërpritet."
   },
   {
    "q": "Në paralel, rrymat e pajisjeve:",
    "opts": [
     "Mblidhen",
     "Zbriten",
     "Mbeten si e para",
     "Anulohen"
    ],
    "correct": 0,
    "why": "Rryma totale = shuma e rrymave të çdo pajisjeje."
   },
   {
    "q": "Dy llamba të njëjta në seri në 230 V – secila merr:",
    "opts": [
     "230 V",
     "115 V",
     "460 V",
     "0 V"
    ],
    "correct": 1,
    "why": "Në seri tensioni ndahet: 230 / 2 = 115 V."
   },
   {
    "q": "Pse siguresa hidhet kur ndez shumë pajisje në një qark?",
    "opts": [
     "Sepse tensioni rritet",
     "Sepse rryma totale kalon kufirin",
     "Sepse priza nxehet nga jashtë",
     "Sepse ndryshon frekuenca"
    ],
    "correct": 1,
    "why": "Rrymat mblidhen dhe kalojnë vlerën e siguresës."
   },
   {
    "q": "Çelësi lidhet me llambën:",
    "opts": [
     "Në seri",
     "Në paralel",
     "Në trekëndësh",
     "Me tokën"
    ],
    "correct": 0,
    "why": "Vetëm në seri mund ta ndërpresë rrymën e llambës."
   },
   {
    "q": "Dritat e vjetra të pemës fikeshin të gjitha kur digjej njëra, sepse ishin:",
    "opts": [
     "Në paralel",
     "Në seri",
     "Pa tokë",
     "Me LED"
    ],
    "correct": 1,
    "why": "Në seri një llambë e djegur e ndërpret gjithë rrugën."
   }
  ],
  "intro": {
   "goals": [
    "Lidhja në seri dhe në paralel",
    "Pse të gjitha prizat dhe llambat në shtëpi lidhen në paralel",
    "Pse mblidhen rrymat dhe hidhet siguresa"
   ],
   "before": "Faza 4: qarku i llambës.",
   "why": "Kur e kupton paralelin, kupton pse një qark me shumë pajisje e mbingarkon kabllon – dhe pse elektricistët i ndajnë pajisjet në qarqe të veçanta.",
   "devices": [
    "schuko",
    "mcb"
   ],
   "minutes": 15
  }
 },
 {
  "title": "Çelësat alternativë",
  "sub": "Ndiz dritën nga dy ose më shumë vende",
  "simHint": "Kliko çelësat A dhe B (dhe kryqëzuesin nëse e aktivizon). Vëre që cilido çelës e ndryshon gjendjen e dritës.",
  "cards": [
   {
    "title": "Problemi",
    "text": "Në korridor ose në shkallë dëshiron ta ndezësh dritën poshtë dhe ta fikësh lart. Me çelësa të thjeshtë kjo nuk bëhet. Për këtë ekziston çelësi alternativ.",
    "key": "Dy vende → dy çelësa alternativë."
   },
   {
    "title": "Çelësi alternativ ka 3 kontakte",
    "text": "Një kontakt i përbashkët dhe dy dalje. Çelësi e lidh kontaktin e përbashkët ose me daljen 1 ose me daljen 2. Mes dy çelësave shkojnë dy përçues që quhen korrierë.",
    "key": "1 i përbashkët + 2 dalje."
   },
   {
    "title": "Si lidhet",
    "text": "Faza → kontakti i përbashkët i çelësit A. Dy daljet e A → dy daljet e B (korrierët). Kontakti i përbashkët i B → llamba. Neutrali → direkt te llamba. Kur të dy çelësat janë në të njëjtin korrier, drita ndizet.",
    "key": "Njësoj = ndezur, ndryshe = fikur."
   },
   {
    "title": "Tre ose më shumë vende",
    "text": "Mes dy alternativëve vendos çelës kryqëzues (4 kontakte). Ai i kalon korrierët drejt ose i kryqëzon. Mund të vendosësh sa të duash kryqëzues. Në pallate përdoret edhe automati i shkallëve që e fik dritën vetë pas pak minutash.",
    "key": "Alternativ – kryqëzues – … – alternativ."
   }
  ],
  "quiz": [
   {
    "q": "Për ta ndezur një dritë nga dy vende përdoren:",
    "opts": [
     "Dy çelësa të thjeshtë",
     "Dy çelësa alternativë",
     "Një çelës serik",
     "Dy priza"
    ],
    "correct": 1,
    "why": "Çelësat alternativë punojnë në çift."
   },
   {
    "q": "Sa kontakte ka një çelës alternativ?",
    "opts": [
     "2",
     "3",
     "4",
     "6"
    ],
    "correct": 1,
    "why": "Një i përbashkët dhe dy dalje."
   },
   {
    "q": "Dy përçuesit mes dy çelësave alternativë quhen:",
    "opts": [
     "Neutralë",
     "Korrierë",
     "Tokë",
     "Faza kryesore"
    ],
    "correct": 1,
    "why": "Korrierët (travelers) lidhin daljet e dy çelësave."
   },
   {
    "q": "Për 3 ose më shumë vende shtohet:",
    "opts": [
     "Çelës kryqëzues mes alternativëve",
     "Çelës serik",
     "Siguresë",
     "Prizë"
    ],
    "correct": 0,
    "why": "Kryqëzuesi vendoset mes dy alternativëve."
   },
   {
    "q": "Çelësi serik (i dyfishtë) shërben për:",
    "opts": [
     "Ndezje nga dy vende",
     "Dy grupe dritash veç e veç nga një vend",
     "Rritje të fuqisë",
     "Fikje automatike"
    ],
    "correct": 1,
    "why": "Ka dy butona për dy grupe dritash, p.sh. ndriçuesi (abazhuri) me dy grupe llambash."
   },
   {
    "q": "Te kontakti i përbashkët i çelësit të parë alternativ lidhet:",
    "opts": [
     "Faza nga siguresa",
     "Neutrali",
     "Toka",
     "Asgjë"
    ],
    "correct": 0,
    "why": "Faza hyn te kontakti i përbashkët i çelësit A."
   },
   {
    "q": "Drita punon vetëm kur të dy çelësat janë \"lart\". Shkaku më i mundshëm:",
    "opts": [
     "Llamba e prishur",
     "Një korrier është lidhur te kontakti i përbashkët",
     "Siguresa e vogël",
     "Mungon toka"
    ],
    "correct": 1,
    "why": "Ky është gabimi më i shpeshtë te alternativët."
   },
   {
    "q": "Në shkallët e pallatit, drita që fiket vetë pas pak minutash punon me:",
    "opts": [
     "Automat shkallësh",
     "Çelës kryqëzues",
     "FID",
     "Termostat"
    ],
    "correct": 0,
    "why": "Automati i shkallëve është një rele me kohë."
   }
  ],
  "intro": {
   "goals": [
    "Çelësi alternativ: drita nga dy vende",
    "Çelësi kryqëzues: tre ose më shumë vende",
    "Gabimi më i shpeshtë dhe si gjendet"
   ],
   "before": "Faza 4: qarku i llambës.",
   "why": "Korridoret, shkallët dhe dhomat e gjumit kanë pothuajse gjithmonë dritë nga dy vende. Është një nga lidhjet që gabohen më shpesh.",
   "devices": [
    "wallswitch",
    "jbox",
    "wago"
   ],
   "minutes": 20
  }
 },
 {
  "title": "Kabllot dhe siguresat",
  "sub": "Pse 1,5 mm² me B10 dhe 2,5 mm² me B16",
  "simHint": "Zgjidh fuqinë e pajisjeve, kabllon dhe siguresën. Shiko kur kombinimi është i sigurt dhe kur kablloja rrezikon të marrë zjarr.",
  "cards": [
   {
    "title": "Kablloja duhet të jetë aq e trashë sa rryma",
    "text": "Sa më shumë amper, aq më e trashë duhet kablloja. Trashësia matet në mm² (seksioni i bakrit). Kablloja e hollë me shumë rrymë nxehet, izolimi shkrihet dhe mund të marrë zjarr.",
    "key": "Më shumë amper → kabllo më e trashë."
   },
   {
    "title": "Siguresa mbron KABLLON",
    "text": "Siguresa automatike zgjidhet sipas kabllos, jo sipas pajisjes. Detyra e saj është ta ndërpresë rrymën para se kablloja të nxehet tepër. Ajo hidhet ngadalë kur ka mbingarkesë dhe menjëherë kur ka qark të shkurtër.",
    "key": "Siguresa = roja e kabllos."
   },
   {
    "title": "Çiftet që duhet t'i mbash mend",
    "text": "Ndriçimi: kabllo 1,5 mm² me siguresë B10. Prizat dhe bojleri: 2,5 mm² me B16. Furrë njëfazore: 6 mm² me B32. Shkronja B është kurba, numri është amperët.",
    "key": "1,5 → B10, 2,5 → B16, 6 → B32."
   },
   {
    "title": "Gabimi që djeg shtëpi",
    "text": "Siguresa B16 hidhet shpesh dhe dikush e ndërron me B25. Tani kablloja 2,5 mm² mund të mbingarkohet pa u hedhur siguresa. Ajo nxehet brenda murit. Zgjidhja e duhur: ndaje ngarkesën në më shumë qarqe ose vendos kabllo më të trashë.",
    "key": "Kurrë siguresë më e madhe se kablloja."
   },
   {
    "title": "Lidhjet e përçuesve",
    "text": "Përdor lidhëse me levë (WAGO) ose kleme me vidë të shtrënguara mirë. Përdredhja me shirit izolues nuk lejohet: lirohet, nxehet dhe shkakton zjarr. Lidhja e lirshme është shkaku nr. 1 i zjarreve elektrike.",
    "key": "WAGO po, përdredhje jo."
   }
  ],
  "quiz": [
   {
    "q": "Siguresa automatike mbron kryesisht:",
    "opts": [
     "Njeriun",
     "Kabllon",
     "Llambën",
     "Njehsorin"
    ],
    "correct": 1,
    "why": "Ajo e ndërpret rrymën para se kablloja të nxehet tepër."
   },
   {
    "q": "Për ndriçim përdoret zakonisht:",
    "opts": [
     "1,5 mm² me B10",
     "0,5 mm² me B16",
     "10 mm² me B10",
     "2,5 mm² me B32"
    ],
    "correct": 0,
    "why": "Ndriçimi: 1,5 mm² me B10."
   },
   {
    "q": "Për priza përdoret zakonisht:",
    "opts": [
     "1,5 mm² me B25",
     "2,5 mm² me B16",
     "1 mm² me B16",
     "6 mm² me B6"
    ],
    "correct": 1,
    "why": "Prizat: 2,5 mm² me B16."
   },
   {
    "q": "Siguresa B16 hidhet shpesh. Zgjidhja e duhur:",
    "opts": [
     "Ta ndërrosh me B25",
     "Ta ndash ngarkesën në më shumë qarqe",
     "Ta lidhësh me tel",
     "Ta mbash poshtë"
    ],
    "correct": 1,
    "why": "Siguresa më e madhe e lë kabllon pa mbrojtje."
   },
   {
    "q": "\"B16\" do të thotë:",
    "opts": [
     "Kurba B, 16 amper",
     "16 volt",
     "16 priza",
     "Seksioni 16 mm²"
    ],
    "correct": 0,
    "why": "Shkronja = kurba, numri = rryma nominale."
   },
   {
    "q": "Lidhja me përdredhje dhe shirit izolues është:",
    "opts": [
     "E mirë",
     "E palejueshme – lirohet dhe nxehet",
     "E detyrueshme",
     "Vetëm për neutralin"
    ],
    "correct": 1,
    "why": "Përdor lidhëse WAGO ose kleme me vidë."
   },
   {
    "q": "Për kabllo shumë të gjata (p.sh. 40 m deri te garazhi) duhet kabllo:",
    "opts": [
     "Më e hollë",
     "Më e trashë",
     "E njëjta",
     "Pa izolim"
    ],
    "correct": 1,
    "why": "Në kabllo të gjata humbet tension; kablloja më e trashë e zvogëlon humbjen."
   },
   {
    "q": "Siguresa hidhet menjëherë sapo e ngre. Shkaku më i mundshëm:",
    "opts": [
     "Mbingarkesë e lehtë",
     "Qark i shkurtër",
     "Tension i ulët",
     "Llamba LED"
    ],
    "correct": 1,
    "why": "Hedhja menjëherë = qark i shkurtër. Hedhja pas pak = mbingarkesë."
   }
  ],
  "intro": {
   "goals": [
    "Pse kablloja duhet të jetë aq e trashë sa rryma",
    "Çiftet kabllo + siguresë: 1,5 mm² → B10, 2,5 mm² → B16",
    "Pse siguresa mbron kabllon dhe si lidhen përçuesit saktë"
   ],
   "before": "Fazat 2 dhe 5: fuqia dhe paraleli.",
   "why": "Këtu ndodhin gabimet që shkaktojnë zjarre: siguresë më e madhe se kablloja dhe lidhje të lirshme.",
   "devices": [
    "nym3x15",
    "nym3x25",
    "nym5x25",
    "h07vk",
    "mcb",
    "mainswitch"
   ],
   "minutes": 25
  }
 },
 {
  "title": "FID-i dhe siguria",
  "sub": "Mbrojtja që të shpëton jetën",
  "simHint": "Ndrysho kushtet te lavatriçja: toka, FID-i, defekti dhe prekja. Shiko kur je i sigurt dhe kur jo.",
  "cards": [
   {
    "title": "Sa rrymë është e rrezikshme për njeriun?",
    "text": "Rreth 1 mA e ndien. Rreth 10 mA muskujt ngërçohen dhe nuk e lëshon dot telin. Rreth 30 mA bëhet e rrezikshme. Mbi 50 mA zemra mund të ndalet. Siguresa 16 A nuk e vëren fare rrymën që kalon nëpër trup.",
    "key": "30 mA = kufiri i rrezikut."
   },
   {
    "title": "FID-i (RCD) krahason dy rryma",
    "text": "Sa rrymë shkon nëpër fazë, aq duhet të kthehet nëpër neutral. Nëse mungojnë më shumë se 30 mA, ato po ikin diku tjetër, ndoshta nëpër një njeri. FID-i hidhet kur kjo diferencë arrin 30 mA (IΔn). Koha e hedhjes është tjetër gjë: sipas IEC 61008-1 duhet të jetë ≤ 300 ms kur diferenca është 30 mA dhe ≤ 40 ms kur është 150 mA (5 × IΔn). Në praktikë shumica hidhen brenda 20–40 ms.",
    "key": "FID-i mbron NJERIUN."
   },
   {
    "title": "Toka + FID = mbrojtje e plotë",
    "text": "Toka i jep rrymës së defektit një rrugë të lehtë, kështu që mbrojtja hidhet para se dikush ta prekë pajisjen. FID-i shpëton edhe kur nuk ka tokë. Bashkë janë mbrojtja më e mirë.",
    "key": "Toka + FID."
   },
   {
    "title": "Testo FID-in",
    "text": "Në FID ka një buton T (Test). Shtype çdo disa muaj: duhet të hidhet menjëherë. Nëse nuk hidhet, FID-i është i prishur dhe nuk të mbron më.",
    "key": "Butoni T çdo disa muaj."
   },
   {
    "title": "Nëse dikë e kap rryma",
    "text": "Mos e prek me duar. Ndërprite rrymën: ule siguresën ose çelësin kryesor. Nëse s'mundesh, largoje me diçka të thatë që nuk përçon (dru, plastikë). Thirr 112. Edhe nëse duket mirë, duhet ta shohë mjeku.",
    "key": "Së pari ndërprite rrymën, pastaj 112."
   }
  ],
  "quiz": [
   {
    "q": "FID-i (RCD) 30 mA mbron kryesisht:",
    "opts": [
     "Kabllon",
     "Njeriun nga goditja elektrike",
     "Llambat",
     "TV-në nga rrufeja"
    ],
    "correct": 1,
    "why": "Ai hidhet kur rryma ikën nëpër tokë, p.sh. nëpër një njeri."
   },
   {
    "q": "Si e kupton FID-i që ka problem?",
    "opts": [
     "Mat temperaturën",
     "Krahason rrymën që shkon në L me atë që kthehet në N",
     "Mat tensionin",
     "Numëron pajisjet"
    ],
    "correct": 1,
    "why": "Diferenca mes L dhe N = rrymë që po ikën diku tjetër."
   },
   {
    "q": "Butoni T në FID shërben për:",
    "opts": [
     "Ta fikur dritën",
     "Ta testuar që FID-i punon",
     "Ta rritur fuqinë",
     "Ta rivendosur njehsorin"
    ],
    "correct": 1,
    "why": "Shtype çdo disa muaj; duhet të hidhet."
   },
   {
    "q": "Sa shpesh rekomandohet testi i FID-it?",
    "opts": [
     "Asnjëherë",
     "Çdo disa muaj",
     "Çdo 20 vjet",
     "10 herë në ditë"
    ],
    "correct": 1,
    "why": "Çdo disa muaj mjafton."
   },
   {
    "q": "Nëse dikë e ka kapur rryma, gjëja e parë:",
    "opts": [
     "Ta tërheqësh me dorë",
     "Ta ndërpresësh rrymën",
     "Ta lagësh me ujë",
     "Të presësh"
    ],
    "correct": 1,
    "why": "Përndryshe mund të të kapë edhe ty."
   },
   {
    "q": "Testeri-kaçavidë me llambë:",
    "opts": [
     "Është mjet i sigurt për të vendosur që s'ka rrymë",
     "Është vetëm orientues – për siguri përdor tester me dy pola ose multimetër",
     "Mat amperët",
     "Mat kWh"
    ],
    "correct": 1,
    "why": "Ai mund të gënjejë në të dy drejtimet."
   },
   {
    "q": "Lavatriçja pa tokë dhe me izolim të prishur:",
    "opts": [
     "Është e sigurt",
     "Trupi i saj mund të ketë 230 V – rrezik",
     "Punon më mirë",
     "Harxhon më pak"
    ],
    "correct": 1,
    "why": "Pa tokë, rryma e defektit nuk ka ku të ikë derisa dikush ta prekë."
   },
   {
    "q": "Rregulla e parë para çdo pune me rrymë:",
    "opts": [
     "Shkëpute rrymën dhe kontrollo që s'ka tension",
     "Vish orën",
     "Ndiz dritën",
     "Hap dritaren"
    ],
    "correct": 0,
    "why": "Shkëpute, siguroje, kontrolloje – gjithmonë."
   }
  ],
  "intro": {
   "goals": [
    "Sa rrymë është e rrezikshme për njeriun",
    "Si funksionon FID-i (30 mA) dhe pse toka + FID janë mbrojtja e plotë",
    "Çfarë bën kur dikë e kap rryma"
   ],
   "before": "Fazat 3 dhe 7.",
   "why": "Kjo fazë ka të bëjë drejtpërdrejt me jetën. FID-i është pajisja e vetme në tabelë që mbron njerëzit.",
   "devices": [
    "rcd",
    "rcbo",
    "spd"
   ],
   "minutes": 20
  }
 },
 {
  "title": "Rryma alternative dhe 50 Hz",
  "sub": "Vala sinusoidale, 230 V efektive dhe piku 325 V",
  "simHint": "Kalo nga DC te AC, ndrysho tensionin dhe frekuencën. Lëviz miun ose gishtin mbi ekran për të lexuar tensionin në çdo çast.",
  "cards": [
   {
    "title": "DC: rryma në një drejtim",
    "text": "Bateria jep rrymë të vazhduar (DC). Plusi mbetet gjithmonë plus dhe tensioni është i njëjtë në çdo çast. Shembuj: bateria e veturës 12 V, paneli solar, dalja e karikuesit të telefonit 5 V.",
    "key": "DC = një drejtim, tension i qëndrueshëm."
   },
   {
    "title": "AC: rryma që ndërron drejtim",
    "text": "Në prizë tensioni ndryshon vazhdimisht si valë (sinusoide): ngrihet deri në +325 V, bie në 0, zbret deri në −325 V dhe kthehet. Rryma ndërron drejtim 100 herë në sekondë.",
    "key": "AC = valë që ndërron drejtim."
   },
   {
    "title": "50 Hz: 50 valë në sekondë",
    "text": "Frekuenca tregon sa valë të plota ka në një sekondë. Në Evropë, përfshirë Kosovën, rrjeti punon me 50 Hz: një valë zgjat 20 ms (1/50 s) dhe tensioni kalon nga zero 100 herë në sekondë. Në SHBA rrjeti është 60 Hz.",
    "key": "50 Hz → një valë zgjat 20 ms."
   },
   {
    "title": "230 V është vlera efektive (RMS)",
    "text": "Pse themi 230 V kur piku është 325 V? Sepse tensioni është afër pikut vetëm për një çast. Vlera efektive (RMS) është ajo që jep të njëjtën nxehtësi si një tension DC: 230 V AC e nxeh kazanin njëlloj si 230 V DC. Për valë sinusoidale: piku = 230 × √2 ≈ 325 V, dhe nga piku pozitiv te negativi janë rreth 650 V. Multimetri në V~ tregon vlerën efektive.",
    "key": "Ueff = 230 V, Upik = 230 × √2 ≈ 325 V."
   },
   {
    "title": "Pse rrjeti përdor AC",
    "text": "Me transformator, tensioni AC ngrihet dhe ulet lehtë. Për të njëjtën fuqi, tension më i lartë do të thotë rrymë më e vogël, dhe humbjet në tela (I² × R) bien shumë. Prandaj energjia bartet larg me qindra mijëra volt dhe afër shtëpisë transformatori e ul në 230/400 V. Transformatori nuk punon me DC.",
    "key": "Transformatori punon vetëm me AC."
   },
   {
    "title": "Sa lejohet të lëvizë tensioni",
    "text": "Sipas IEC 60038, tensioni nominal i rrjetit është 230 V dhe në prizë lejohet të lëvizë ±10 %: nga 207 deri në 253 V. Izolimi i kabllove dhe i pajisjeve duhet të durojë pikun dhe mbitensionet e shkurtra, jo vetëm 230 V. Kabllot NYM janë për 300/500 V.",
    "key": "Rrjeti: 230 V ±10 % (207–253 V)."
   }
  ],
  "quiz": [
   {
    "q": "Sa është piku i tensionit në një prizë 230 V?",
    "opts": [
     "230 V",
     "325 V",
     "400 V",
     "650 V"
    ],
    "correct": 1,
    "why": "Për valë sinusoidale piku = 230 × √2 ≈ 325 V."
   },
   {
    "q": "Cila është frekuenca e rrjetit elektrik në Kosovë?",
    "opts": [
     "50 Hz",
     "60 Hz",
     "100 Hz",
     "230 Hz"
    ],
    "correct": 0,
    "why": "Në Evropë, përfshirë Kosovën, rrjeti punon me 50 Hz."
   },
   {
    "q": "Sa zgjat një valë e plotë kur frekuenca është 50 Hz?",
    "opts": [
     "2 ms",
     "10 ms",
     "20 ms",
     "50 ms"
    ],
    "correct": 2,
    "why": "Perioda T = 1 / f = 1 / 50 = 0,02 s = 20 ms."
   },
   {
    "q": "Multimetri në V~ te priza tregon rreth 230 V. Çfarë vlere është kjo?",
    "opts": [
     "Piku",
     "Vlera efektive (RMS)",
     "Vlera nga piku në pik",
     "Mesatarja e thjeshtë, që për sinusoide është zero"
    ],
    "correct": 1,
    "why": "Multimetri tregon vlerën efektive, atë që jep të njëjtën nxehtësi si DC."
   },
   {
    "q": "Bateria e veturës jep:",
    "opts": [
     "Rrymë alternative 50 Hz",
     "Rrymë të vazhduar (DC)",
     "Rrymë trefazore",
     "Rrymë që ndërron drejtim 100 herë në sekondë"
    ],
    "correct": 1,
    "why": "Bateria ka plus dhe minus të qëndrueshëm: DC."
   },
   {
    "q": "Pse energjia bartet larg me tension shumë të lartë?",
    "opts": [
     "Sepse rryma bëhet më e madhe",
     "Sepse për të njëjtën fuqi rryma bëhet më e vogël dhe humbjet në tela bien",
     "Sepse telat bëhen më të ftohtë kur ka tension",
     "Sepse tensioni i lartë është më i sigurt"
    ],
    "correct": 1,
    "why": "P = U × I: me U të lartë, I bie, dhe humbjet I² × R zvogëlohen shumë."
   },
   {
    "q": "Një kazan me rezistencë lidhet njëherë në 230 V AC dhe njëherë në 230 V DC. Si nxehet?",
    "opts": [
     "Më shumë me AC, sepse piku është 325 V",
     "Njëlloj",
     "Më shumë me DC",
     "Me AC nuk nxehet"
    ],
    "correct": 1,
    "why": "Kjo është vetë përkufizimi i vlerës efektive: 230 V AC efektive = e njëjta nxehtësi si 230 V DC."
   },
   {
    "q": "Sipas IEC 60038, tensioni në prizë mund të lëvizë brenda:",
    "opts": [
     "200–260 V",
     "207–253 V (230 V ±10 %)",
     "Vetëm saktësisht 230 V",
     "180–300 V"
    ],
    "correct": 1,
    "why": "230 V ±10 % = 207–253 V."
   }
  ],
  "intro": {
   "goals": [
    "Dallimi mes rrymës së vazhduar (DC) dhe alternative (AC)",
    "Pse 230 V është vlera efektive dhe piku është 325 V",
    "Çfarë do të thotë 50 Hz dhe pse rrjeti përdor AC"
   ],
   "before": "Faza 1: volti, amperi dhe ohmi.",
   "why": "Çdo matje në prizë lidhet me këtë. 230 V është vlera efektive, por izolimi dhe pajisjet duhet të durojnë pikun 325 V.",
   "devices": [
    "nym3x25"
   ],
   "minutes": 20
  }
 },
 {
  "title": "Fuqia aktive, reaktive dhe cos φ",
  "sub": "Trekëndëshi i fuqisë: W, var dhe VA",
  "simHint": "Ndrysho fuqinë dhe cos φ. Shiko si rritet rryma kur cos φ bie, pastaj shto një kondensator për ta korrigjuar.",
  "cards": [
   {
    "title": "Kur rryma vonohet pas tensionit",
    "text": "Te kazani ose hekuri (rezistencë e pastër) rryma dhe tensioni arrijnë pikun në të njëjtin çast. Te motorët, kompresorët dhe transformatorët ka bobina, dhe rryma vonohet pas tensionit. Ky vonim matet me këndin φ (fi).",
    "key": "Bobinat e vonojnë rrymën."
   },
   {
    "title": "Tri fuqi",
    "text": "Fuqia aktive P, në vat (W), bën punë të dobishme: nxehtësi, dritë, lëvizje. Fuqia reaktive Q, në var, shkon e vjen mes rrjetit dhe fushës magnetike të motorit; nuk bën punë, por ngarkon kabllot. Fuqia e dukshme S, në VA, është S = U × I: kjo është ajo që e ndien kablloja.",
    "key": "P në W, Q në var, S në VA."
   },
   {
    "title": "Trekëndëshi i fuqisë",
    "text": "P dhe Q janë dy brinjët e trekëndëshit kënddrejtë, S është hipotenuza: S² = P² + Q². Faktori i fuqisë është cos φ = P / S. Shembull: P = 800 W dhe Q = 600 var japin S = 1000 VA dhe cos φ = 0,8.",
    "key": "S² = P² + Q², cos φ = P / S."
   },
   {
    "title": "Pse motori tërheq më shumë rrymë",
    "text": "Rryma e vërtetë është I = P / (U × cos φ). Motor 1000 W me cos φ 0,8: 1000 / (230 × 0,8) ≈ 5,4 A. Kazan 1000 W: 1000 / 230 ≈ 4,3 A. Kablloja dhe siguresa duhet të mbajnë rrymën e vërtetë. Pajisjet elektronike kanë edhe shtrembërim të valës; aty flitet për faktor fuqie λ, por ideja është e njëjtë.",
    "key": "cos φ më i vogël → më shumë amper për të njëjtat vat."
   },
   {
    "title": "Korrigjimi i faktorit të fuqisë",
    "text": "Kondensatori tërheq rrymë reaktive në drejtim të kundërt me bobinën. I lidhur paralel me motorin, ai e jep Q-në aty pranë, rryma nga rrjeti zvogëlohet dhe cos φ afrohet te 1. Në fabrika kjo bëhet me bateri kondensatorësh automatike. Njehsori shtëpiak mat kWh (energjinë aktive); shumë biznese paguajnë edhe energjinë reaktive (kvarh).",
    "key": "Kondensatori e kompenson Q-në."
   },
   {
    "title": "Pse gjeneratori shënohet në kVA",
    "text": "Gjeneratori, UPS-i dhe transformatori kufizohen nga rryma që i nxeh, pavarësisht nga cos φ. Prandaj shënohen në kVA. Një gjenerator 5 kVA me ngarkesë me cos φ 0,8 jep vetëm 4 kW fuqi aktive.",
    "key": "kVA × cos φ = kW."
   }
  ],
  "quiz": [
   {
    "q": "Me çfarë njësie matet fuqia reaktive?",
    "opts": [
     "W",
     "var",
     "VA",
     "kWh"
    ],
    "correct": 1,
    "why": "Fuqia reaktive Q matet në var (volt-amper reaktiv)."
   },
   {
    "q": "Faktori i fuqisë cos φ është:",
    "opts": [
     "Q / P",
     "P / S",
     "S / P",
     "U / I"
    ],
    "correct": 1,
    "why": "cos φ = fuqia aktive / fuqia e dukshme."
   },
   {
    "q": "P = 800 W dhe Q = 600 var. Sa është S?",
    "opts": [
     "1400 VA",
     "200 VA",
     "1000 VA",
     "480 VA"
    ],
    "correct": 2,
    "why": "S = √(800² + 600²) = √1 000 000 = 1000 VA."
   },
   {
    "q": "Pajisje 1150 W në 230 V me cos φ = 0,5 tërheq:",
    "opts": [
     "2,5 A",
     "5 A",
     "10 A",
     "0,5 A"
    ],
    "correct": 2,
    "why": "I = P / (U × cos φ) = 1150 / (230 × 0,5) = 10 A. Me cos φ = 1 do të ishte 5 A."
   },
   {
    "q": "Me çfarë korrigjohet faktori i fuqisë te motorët?",
    "opts": [
     "Me rezistencë në seri",
     "Me kondensatorë paralel",
     "Me siguresë më të madhe",
     "Me kabllo më të hollë"
    ],
    "correct": 1,
    "why": "Kondensatori e jep fuqinë reaktive lokalisht, kështu rryma nga rrjeti bie."
   },
   {
    "q": "Cila pajisje ka cos φ afër 1?",
    "opts": [
     "Motori i kompresorit",
     "Ngrohësi me rezistencë",
     "Transformatori pa ngarkesë",
     "Ballasti magnetik i fluoreshentes"
    ],
    "correct": 1,
    "why": "Rezistenca e pastër nuk e vonon rrymën: φ = 0, cos φ = 1."
   },
   {
    "q": "Gjenerator 10 kVA, ngarkesa me cos φ 0,8. Sa kW jep më së shumti?",
    "opts": [
     "10 kW",
     "12,5 kW",
     "8 kW",
     "6 kW"
    ],
    "correct": 2,
    "why": "P = S × cos φ = 10 × 0,8 = 8 kW."
   },
   {
    "q": "Pse fuqia reaktive është problem, edhe pse nuk bën punë?",
    "opts": [
     "Sepse rrit rrymën në kabllo dhe humbjet",
     "Sepse e ul tensionin në zero",
     "Sepse e fik FID-in",
     "Nuk është problem fare"
    ],
    "correct": 0,
    "why": "Rryma reaktive kalon nëpër kabllo dhe transformator, i nxeh dhe zë kapacitet pa bërë punë."
   }
  ],
  "intro": {
   "goals": [
    "Tri fuqitë: aktive (W), reaktive (var) dhe e dukshme (VA)",
    "Si ndikon cos φ te rryma e vërtetë",
    "Si korrigjohet faktori i fuqisë dhe pse gjeneratorët shënohen në kVA"
   ],
   "before": "Faza 2 (fuqia) dhe faza 9 (AC).",
   "why": "Kablloja, siguresa dhe gjeneratori zgjidhen sipas amperëve të vërtetë. Me cos φ të ulët, një motor mund ta mbingarkojë qarkun edhe pse vatët duken pak.",
   "devices": [
    "mcb"
   ],
   "minutes": 25
  }
 },
 {
  "title": "Sistemi trefazor 230/400 V",
  "sub": "L1, L2, L3, neutrali dhe balancimi",
  "simHint": "Ndrysho ngarkesat në L1, L2 dhe L3 dhe shiko rrymën në neutral. Pastaj kliko „Këput neutralin (N)“ dhe shiko tensionet në priza.",
  "cards": [
   {
    "title": "Tri faza, 120° larg njëra-tjetrës",
    "text": "Transformatori jep tri tensione AC: L1, L2 dhe L3. Secila ka 230 V ndaj neutralit, por e arrijnë pikun njëra pas tjetrës, me zhvendosje 120°, pra një të tretën e valës (rreth 6,7 ms në 50 Hz).",
    "key": "L1, L2, L3: 120° larg njëra-tjetrës."
   },
   {
    "title": "Pse 230 × √3 ≈ 400 V",
    "text": "Mes dy fazave tensioni nuk është 230 + 230, sepse ato nuk e arrijnë pikun njëkohësisht. Diferenca e dy tensioneve me 120° mes tyre është √3 herë më e madhe: 230 × 1,732 ≈ 398 V, që shkruhet 400 V. Prandaj rrjeti quhet 230/400 V.",
    "key": "Fazë–N = 230 V, fazë–fazë = 400 V."
   },
   {
    "title": "Ngjyrat sipas HD 308 S2",
    "text": "L1 kafe, L2 e zezë, L3 gri, N blu dhe PE verdhë-gjelbër. Në kabllon NYM-J 5G2,5 i gjen të pestë. Në instalimet e vjetra ngjyrat mund të jenë të tjera, prandaj mat gjithmonë para se të prekësh.",
    "key": "Kafe, e zezë, gri = L1, L2, L3."
   },
   {
    "title": "Balancimi dhe rryma në neutral",
    "text": "Rrymat e tri fazave kthehen nëpër një neutral të përbashkët. Kur ngarkesat janë të barabarta, ato anulojnë njëra-tjetrën dhe në neutral nuk rrjedh rrymë: I_N = 0. Kur nuk janë, neutrali bart diferencën. Prandaj qarqet e shtëpisë ndahen sa më barabartë mes L1, L2 dhe L3. Kujdes: pajisjet elektronike krijojnë harmonikë të treta që mblidhen në neutral edhe kur fazat janë të balancuara.",
    "key": "Ngarkesa të balancuara → I_N = 0."
   },
   {
    "title": "Ylli dhe trekëndëshi",
    "text": "Në yll (Y), çdo ngarkesë lidhet mes një faze dhe pikës së përbashkët, dhe merr 230 V. Në trekëndësh (Δ), çdo ngarkesë lidhet mes dy fazave, dhe merr 400 V. Motori me tabelë „230/400 V“ lidhet në yll në rrjetin 400 V; motori „400/690 V“ lidhet në trekëndësh. Fuqia trefazore: P = √3 × U × I × cos φ.",
    "key": "Y = 230 V për bobinë, Δ = 400 V për bobinë."
   },
   {
    "title": "Rreziku i neutralit të këputur",
    "text": "Nëse neutrali i përbashkët këputet, ngarkesat e fazave të ndryshme mbeten në seri mes 400 V. Faza me pak ngarkesë merr shumë më tepër se 230 V, deri afër 400 V, dhe pajisjet digjen; faza me shumë ngarkesë merr pak tension. Prandaj neutrali nuk siguruhet dhe nuk ndërpritet kurrë vetëm, dhe vidat e tij shtrëngohen mirë.",
    "key": "N i këputur = tensione të rrezikshme në priza."
   }
  ],
  "quiz": [
   {
    "q": "Sa është tensioni mes L1 dhe L2 në rrjetin 230/400 V?",
    "opts": [
     "230 V",
     "400 V",
     "460 V",
     "690 V"
    ],
    "correct": 1,
    "why": "Fazë–fazë = 230 × √3 ≈ 400 V."
   },
   {
    "q": "Cila është ngjyra e L2 sipas HD 308 S2?",
    "opts": [
     "Kafe",
     "E zezë",
     "Gri",
     "Blu"
    ],
    "correct": 1,
    "why": "L1 kafe, L2 e zezë, L3 gri."
   },
   {
    "q": "Sa gradë janë larg njëra-tjetrës fazat?",
    "opts": [
     "90°",
     "120°",
     "180°",
     "360°"
    ],
    "correct": 1,
    "why": "Tri faza të ndara barabartë në një valë: 360° / 3 = 120°."
   },
   {
    "q": "Tri ngarkesa të barabarta 2 kW në L1, L2 dhe L3. Sa rrymë rrjedh në neutral?",
    "opts": [
     "0 A",
     "8,7 A",
     "26 A",
     "Sa një fazë"
    ],
    "correct": 0,
    "why": "Kur ngarkesat janë të balancuara, rrymat anulojnë njëra-tjetrën dhe I_N = 0."
   },
   {
    "q": "Çfarë ndodh kur këputet neutrali dhe ngarkesat janë të pabalancuara?",
    "opts": [
     "Të gjitha pajisjet fiken pa rrezik",
     "Faza me ngarkesë të vogël merr tension shumë më të lartë se 230 V",
     "Tensionet mbeten 230 V",
     "Hidhet çdo herë siguresa e neutralit"
    ],
    "correct": 1,
    "why": "Pika e përbashkët zhvendoset: aty ku ngarkesa është e vogël, tensioni ngrihet drejt 400 V."
   },
   {
    "q": "Motor me tabelë 230/400 V në rrjetin 230/400 V lidhet në:",
    "opts": [
     "Yll (Y)",
     "Trekëndësh (Δ)",
     "Vetëm në një fazë",
     "Seri me neutralin"
    ],
    "correct": 0,
    "why": "Në yll, çdo bobinë merr 230 V, siç kërkon tabela e motorit."
   },
   {
    "q": "Ngarkesë trefazore: U = 400 V, I = 10 A, cos φ = 1. Sa është fuqia?",
    "opts": [
     "4 kW",
     "6,9 kW",
     "12 kW",
     "2,3 kW"
    ],
    "correct": 1,
    "why": "P = √3 × 400 × 10 × 1 ≈ 6928 W ≈ 6,9 kW."
   },
   {
    "q": "Pse nuk vendoset kurrë siguresë vetëm në neutral?",
    "opts": [
     "Sepse neutrali nuk ka rrymë",
     "Sepse nëse ndërpritet, pajisjet mbeten nën fazë dhe tensionet çbalancohen",
     "Sepse siguresat janë vetëm për 400 V",
     "Sepse e shtrenjton tabelën"
    ],
    "correct": 1,
    "why": "Neutrali i ndërprerë lë fazën në pajisje dhe në trefazor e zhvendos pikën e përbashkët."
   }
  ],
  "intro": {
   "goals": [
    "Pse rrjeti është 230/400 V dhe nga vjen √3",
    "Ngjyrat L1/L2/L3 dhe balancimi i ngarkesave",
    "Ylli, trekëndëshi dhe rreziku i neutralit të këputur"
   ],
   "before": "Fazat 9 dhe 10.",
   "why": "Shumë shtëpi të reja kanë furnizim trefazor. Një neutral i këputur mund të djegë në një çast frigoriferin, televizorin dhe kompjuterin.",
   "devices": [
    "nym5x25",
    "mainswitch"
   ],
   "minutes": 30
  }
 },
 {
  "title": "Tokëzimi dhe banjoja",
  "sub": "TT, TN-S, TN-C-S, barazimi i potencialeve, zonat dhe IP",
  "simHint": "Zgjidh një pajisje, pastaj kliko në planimetri për ta vendosur. Shiko zonën, nëse lejohet dhe IP-në minimale. Kliko një pajisje të vendosur për ta hequr.",
  "cards": [
   {
    "title": "Dy shkronjat e sistemit",
    "text": "Shkronja e parë tregon si është tokëzuar burimi (transformatori): T = drejtpërdrejt në tokë. Shkronja e dytë tregon si tokëzohen trupat metalikë të pajisjeve në shtëpi: T = me elektrodën e vet në tokë; N = përmes një përçuesi të rrjetit deri te pika e tokëzuar e transformatorit.",
    "key": "Shkronja e parë = burimi, e dyta = shtëpia."
   },
   {
    "title": "TN-S, TN-C dhe TN-C-S",
    "text": "Te TN-S, neutrali (N) dhe përçuesi mbrojtës (PE) vijnë të ndarë që nga transformatori. Te TN-C, një përçues i vetëm PEN bën punën e të dyve. Te TN-C-S, rrjeti sjell PEN-in dhe në hyrje të shtëpisë ai ndahet në PE dhe N; pas asaj pike ata nuk bashkohen më kurrë.",
    "key": "TN-C-S: PEN-i ndahet një herë, në hyrje."
   },
   {
    "title": "TT: elektroda e vet",
    "text": "Te TT, shtëpia ka elektrodën e vet të tokëzimit, të ndarë nga ajo e rrjetit. Rruga e defektit kalon nëpër dhé, kështu që rryma shpesh nuk mjafton për ta hedhur siguresën automatike. Prandaj te TT mbrojtja kryesore është FID-i, me kushtin RA × IΔn ≤ 50 V (IEC 60364-4-41). Me 30 mA kjo jep teorikisht RA ≤ 1666 Ω; në praktikë synohet shumë më pak.",
    "key": "TT = FID-i është mbrojtja kryesore."
   },
   {
    "title": "Rregulli i hekurt i PEN-it",
    "text": "PEN-i nuk ndërpritet, nuk siguruhet dhe nuk kalon kurrë nëpër çelës ose FID. Lejohet vetëm në instalime fikse me prerje së paku 10 mm² bakër ose 16 mm² alumin (IEC 60364-5-54), dhe shënohet verdhë-gjelbër me shenja blu në skaje. Nëse PEN-i këputet, trupat metalikë të pajisjeve mund të marrin tension. Në shtëpi të vjetra hasen priza ku PE është lidhur me N brenda prizës („nulim“): kjo është e rrezikshme.",
    "key": "PEN: kurrë i ndërprerë, kurrë i ribashkuar."
   },
   {
    "title": "Barazimi i potencialeve (PEB)",
    "text": "Shina kryesore e tokëzimit lidh bashkë PE-në e instalimit, elektrodën e tokëzimit, tubat metalikë të ujit dhe të gazit, ngrohjen qendrore dhe konstruksionin metalik. Kështu, gjatë një defekti, të gjitha pjesët metalike që mund t'i prekësh njëkohësisht kanë afërsisht të njëjtin potencial, pa diferencë të rrezikshme mes tyre.",
    "key": "Gjithçka metalike lidhet në shinën kryesore."
   },
   {
    "title": "Zonat në banjo (IEC 60364-7-701)",
    "text": "Zona 0 është brenda vaskës ose tabakasë së dushit. Zona 1 është mbi zonën 0, deri në 2,25 m nga dyshemeja (ose deri te koka fikse e dushit, nëse është më lart). Zona 2 është 0,60 m përreth zonës 1, deri në 2,25 m. Të gjithë qarqet e banjës kanë FID 30 mA, dhe prizat 230 V vendosen vetëm jashtë zonave 0, 1 dhe 2. Disa vende kanë rregulla më të rrepta, p.sh. Mbretëria e Bashkuar kërkon 3 m nga zona 1.",
    "key": "0 brenda, 1 sipër, 2 = 60 cm përreth."
   },
   {
    "title": "Shkallët IP (IEC 60529)",
    "text": "Shifra e parë tregon mbrojtjen nga trupat e ngurtë: 2 = gishti, 5 = pluhuri i kufizuar, 6 = aspak pluhur. Shifra e dytë tregon mbrojtjen nga uji: 0 = asnjë, 4 = spërkatje nga çdo drejtim, 5 = rrymë uji, 7 = zhytje e përkohshme deri 1 m. IP20 = brenda në vend të thatë, IP44 = spërkatje, IP65 = jashtë me rrymë uji, IP67 = zhytje e përkohshme. Në banjo: zona 0 kërkon IPX7, zonat 1 dhe 2 IPX4 (IPX5 aty ku pastrohet me rrymë uji).",
    "key": "Shifra e dytë = uji: 4 spërkatje, 7 zhytje."
   }
  ],
  "quiz": [
   {
    "q": "Te sistemi TN-C-S, ku ndahet PEN-i në PE dhe N?",
    "opts": [
     "Në çdo prizë",
     "Në hyrje të instalimit, dhe pas kësaj nuk bashkohen më",
     "Te ndriçuesi",
     "Nuk ndahet kurrë"
    ],
    "correct": 1,
    "why": "PEN-i ndahet një herë, në hyrje. Pas kësaj N dhe PE mbeten të ndarë."
   },
   {
    "q": "Te sistemi TT, mbrojtja kryesore nga goditja elektrike është:",
    "opts": [
     "Siguresa automatike",
     "FID-i",
     "Kablloja më e trashë",
     "Llamba LED"
    ],
    "correct": 1,
    "why": "Rryma e defektit nëpër dhé është e vogël; FID-i e zbulon edhe atë."
   },
   {
    "q": "Cili veprim me PEN-in është i ndaluar?",
    "opts": [
     "Ta ndash në PE dhe N në hyrje",
     "Ta ndërpresësh me çelës ose siguresë",
     "Ta shënosh me blu në skaje",
     "Ta bësh 10 mm² bakër"
    ],
    "correct": 1,
    "why": "PEN-i bart edhe mbrojtjen; nëse ndërpritet, trupat metalikë mund të marrin tension."
   },
   {
    "q": "Ku lejohet priza 230 V në banjo sipas IEC 60364-7-701?",
    "opts": [
     "Në zonën 1",
     "Në zonën 2",
     "Jashtë zonave 0, 1 dhe 2, me FID 30 mA",
     "Kudo, nëse është IP44"
    ],
    "correct": 2,
    "why": "Prizat 230 V vendosen jashtë zonave, dhe të gjithë qarqet e banjës kanë FID 30 mA."
   },
   {
    "q": "Deri në çfarë lartësie shkon zona 1 mbi vaskë (pa kokë dushi më lart)?",
    "opts": [
     "1,20 m",
     "2,00 m",
     "2,25 m",
     "3,00 m"
    ],
    "correct": 2,
    "why": "Zonat 1 dhe 2 shkojnë deri në 2,25 m nga dyshemeja."
   },
   {
    "q": "Cila IP minimale kërkohet për një ndriçues në zonën 2?",
    "opts": [
     "IP20",
     "IPX4",
     "IPX7",
     "Nuk kërkohet"
    ],
    "correct": 1,
    "why": "Zonat 1 dhe 2 kërkojnë së paku IPX4."
   },
   {
    "q": "Shifra 7 në IP67 do të thotë:",
    "opts": [
     "Mbrojtje nga spërkatja",
     "Mbrojtje nga zhytja e përkohshme në ujë",
     "Mbrojtje nga pluhuri",
     "Rezistencë ndaj zjarrit"
    ],
    "correct": 1,
    "why": "Shifra e dytë 7 = zhytje e përkohshme (deri 1 m, 30 minuta)."
   },
   {
    "q": "Barazimi kryesor i potencialeve lidh në një shinë:",
    "opts": [
     "Vetëm fazat",
     "PE-në, elektrodën e tokëzimit dhe tubat metalikë të ujit dhe gazit",
     "Neutralin me fazën",
     "Vetëm llambat"
    ],
    "correct": 1,
    "why": "Kështu pjesët metalike nuk kanë diferencë tensioni mes tyre gjatë një defekti."
   }
  ],
  "intro": {
   "goals": [
    "Dallimi mes TT, TN-S, TN-C dhe TN-C-S",
    "Rregulli i PEN-it dhe barazimi i potencialeve",
    "Zonat 0, 1 dhe 2 në banjo dhe shkallët IP"
   ],
   "before": "Fazat 8 (FID-i) dhe 11 (trefazori).",
   "why": "Banjoja është vendi ku trupi i lagur ka rezistencën më të vogël. Sistemi i tokëzimit vendos nëse të shpëton siguresa apo FID-i kur ka defekt.",
   "devices": [
    "rcd",
    "rcbo",
    "schuko"
   ],
   "minutes": 30
  }
 },
 {
  "title": "Mbrojtja e avancuar",
  "sub": "Kurbat B, C, D, tipet e FID-it, SPD dhe rënia e tensionit",
  "simHint": "Zgjidh një skenar, zgjidh mbrojtjen dhe kliko „Kontrollo“. Çdo përgjigje ka shpjegimin e vet.",
  "cards": [
   {
    "title": "Kurba tregon kur hidhet bobina magnetike",
    "text": "Pjesa termike, që mbron nga mbingarkesa, sillet njëlloj te B, C dhe D. Ndryshon pragu i shkyçjes së menjëhershme (IEC 60898-1): B mes 3 dhe 5 × In, C mes 5 dhe 10 × In, D mes 10 dhe 20 × In.",
    "key": "B 3–5, C 5–10, D 10–20 × In."
   },
   {
    "title": "Kur B, kur C, kur D",
    "text": "B: priza, ndriçim dhe kabllo të gjata në shtëpi. C: motorë, kompresorë, pompa, shumë drivera LED në një qark, sepse rryma e nisjes do ta hidhte B-në. D: transformatorë të mëdhenj, makina saldimi, motorë me nisje të rëndë. Sa më e lartë kurba, aq më e madhe duhet të jetë rryma e qarkut të shkurtër: për C së paku 10 × In, që kablloja të shkyçet menjëherë.",
    "key": "Nisje e madhe → kurbë më e lartë, por kabllo më e shkurtër."
   },
   {
    "title": "Tipet e FID-it: AC, A, F, B",
    "text": "AC zbulon vetëm rrymë alternative sinusoidale. A zbulon edhe DC pulsuese dhe duron deri 6 mA DC të lëmuar. F është si A, plus frekuenca të përziera nga inverterët njëfazorë, dhe duron deri 10 mA DC. B zbulon edhe DC të lëmuar dhe frekuenca deri 1 kHz.",
    "key": "AC < A < F < B."
   },
   {
    "title": "Pse inverteri e verbon FID-in AC",
    "text": "Një defekt në pajisje me inverter (kondicioner, pompë nxehtësie, lavatriçe me motor inverter, inverter solar) mund të japë DC të lëmuar. Ajo e ngop bërthamën magnetike të FID-it dhe atëherë ai nuk hidhet më, as për defekte normale. Prandaj tipi AC lejohet vetëm aty ku dihet që ngarkesa nuk ka DC, dhe disa vende e kanë ndaluar. Për shtëpi minimumi është tipi A; për pajisjet me inverter ndiq manualin (shpesh F ose B).",
    "key": "Inverter → së paku A, shpesh F ose B."
   },
   {
    "title": "Karikuesi i veturës elektrike",
    "text": "Sipas IEC 60364-7-722, çdo pikë karikimi ka FID-in e vet 30 mA, së paku tipi A. Për defektet me DC mbi 6 mA duhet ose FID tipi B, ose tipi A bashkë me një pajisje që zbulon 6 mA DC (RDC-DD sipas IEC 62955). Shumë karikues (wallbox) e kanë këtë pajisje brenda; shiko manualin.",
    "key": "EV: FID i veçantë + mbrojtje nga 6 mA DC."
   },
   {
    "title": "SPD: mbrojtja nga mbitensionet",
    "text": "Rrufeja dhe ndërrimet në rrjet krijojnë impulse prej mijëra voltësh. SPD-ja i devijon në tokë. Tipi 1 (provuar me impuls 10/350 µs) vendoset në hyrje kur ndërtesa ka rrufepritës. Tipi 2 (8/20 µs) vendoset në tabelën kryesore dhe është mbrojtja bazë. Tipi 3 vendoset pranë pajisjeve të ndjeshme, pas një tipi 2. Ka edhe pajisje të kombinuara tipi 1+2.",
    "key": "Rrufepritës → tipi 1; tabela → tipi 2; pajisja → tipi 3."
   },
   {
    "title": "Rënia e tensionit dhe mbrojtja",
    "text": "Kablloja e gjatë ka dy efekte. Tensioni bie (kufijtë 3 % për ndriçim dhe 5 % për të tjerat, sipas aneksit G të IEC 60364-5-52), dhe rryma e qarkut të shkurtër në fund të saj zvogëlohet. Nëse kjo rrymë nuk arrin pragun magnetik (5 × In për B, 10 × In për C), siguresa nuk hidhet në kohë. Kontrolloji të dyja te Veglat.",
    "key": "Kabllo e gjatë: kontrollo ΔU dhe shkyçjen."
   }
  ],
  "quiz": [
   {
    "q": "Siguresa me kurbë C hidhet menjëherë kur rryma arrin:",
    "opts": [
     "1,45 × In",
     "3–5 × In",
     "5–10 × In",
     "10–20 × In"
    ],
    "correct": 2,
    "why": "Sipas IEC 60898-1, kurba C ka shkyçjen magnetike mes 5 dhe 10 × In."
   },
   {
    "q": "Për një kompresor me rrymë nisjeje të madhe, kurba më e përshtatshme zakonisht është:",
    "opts": [
     "B",
     "C",
     "Nuk ka rëndësi",
     "Vetëm FID"
    ],
    "correct": 1,
    "why": "Rryma e nisjes 5–8 × In do ta hidhte B-në; C e duron."
   },
   {
    "q": "Pse FID-i tipi AC nuk rekomandohet për një kondicioner me inverter?",
    "opts": [
     "Sepse hidhet shumë shpejt",
     "Sepse DC e lëmuar nga një defekt mund ta verbojë",
     "Sepse është më i shtrenjtë",
     "Sepse kondicioneri nuk ka nevojë për FID"
    ],
    "correct": 1,
    "why": "DC e ngop bërthamën dhe FID-i AC mund të mos hidhet më fare."
   },
   {
    "q": "Karikuesi EV nuk ka zbulim të integruar për 6 mA DC (RDC-DD). Çfarë FID duhet?",
    "opts": [
     "Tipi AC",
     "Tipi A",
     "Tipi B",
     "Nuk duhet FID"
    ],
    "correct": 2,
    "why": "Pa RDC-DD, mbrojtja nga DC e lëmuar kërkon FID tipi B (IEC 60364-7-722)."
   },
   {
    "q": "SPD tipi 1 vendoset:",
    "opts": [
     "Pranë televizorit",
     "Në hyrje, kur ndërtesa ka rrufepritës",
     "Vetëm në banjo",
     "Pas çdo llambe"
    ],
    "correct": 1,
    "why": "Tipi 1 përballon rrymat e rrufesë (10/350 µs) që hyjnë nga rrufepritësi."
   },
   {
    "q": "Rryma e qarkut të shkurtër në fund të një kabllo është 100 A. Cila siguresë e garanton shkyçjen e menjëhershme?",
    "opts": [
     "B16",
     "C16",
     "D16",
     "C20"
    ],
    "correct": 0,
    "why": "B16 kërkon 5 × 16 = 80 A ≤ 100 A. C16 kërkon 160 A, D16 320 A, C20 200 A."
   },
   {
    "q": "Çfarë shton FID-i tipi F krahasuar me tipin A?",
    "opts": [
     "Zbulon frekuenca të përziera dhe duron deri 10 mA DC",
     "Mbron kabllon nga mbingarkesa",
     "Ka butonin T",
     "Funksionon pa neutral"
    ],
    "correct": 0,
    "why": "Tipi F është bërë për inverterët njëfazorë."
   },
   {
    "q": "Ku vendoset SPD tipi 3?",
    "opts": [
     "Në hyrje para njehsorit",
     "Pranë pajisjes së ndjeshme, pas një tipi 2",
     "Në vend të siguresës",
     "Në elektrodën e tokëzimit"
    ],
    "correct": 1,
    "why": "Tipi 3 është mbrojtja e fundit, afër pajisjes, dhe punon bashkë me tipin 2."
   }
  ],
  "intro": {
   "goals": [
    "Kur zgjidhet kurba B, C ose D",
    "Tipet e FID-it AC, A, F, B dhe pse inverteri e ndryshon zgjedhjen",
    "SPD tipi 1, 2 dhe 3, dhe lidhja me rënien e tensionit"
   ],
   "before": "Fazat 7, 8 dhe 10.",
   "why": "Pajisjet moderne (inverterë, panele solare, vetura elektrike) e kanë ndryshuar mbrojtjen. Një FID i gabuar mund të duket në rregull dhe të mos hidhet kur duhet.",
   "devices": [
    "mcb",
    "rcd",
    "rcbo",
    "spd"
   ],
   "minutes": 30
  }
 }
];

export const CATS = [
 {
  "id": "Kabllot",
  "name": "Kabllot dhe përçuesit"
 },
 {
  "id": "Mbrojtja",
  "name": "Mbrojtja në tabelë"
 },
 {
  "id": "Prizat",
  "name": "Prizat dhe çelësat"
 },
 {
  "id": "Lidhjet",
  "name": "Lidhëset dhe kutitë"
 },
 {
  "id": "Ndricimi",
  "name": "Ndriçimi"
 }
];

export const ITEMS = [
 {
  "id": "nym3x15",
  "cat": "Kabllot",
  "name": "Kabllo NYM-J 3×1,5 mm²",
  "en": "NYM-J 3G1.5 installation cable",
  "local": "PP-Y 3×1,5",
  "short": "Kablloja standarde për qarqet e ndriçimit.",
  "what": "Kabllo instalimi me tre përçues bakri të ngurtë (një tel i vetëm për çdo përçues), secili me izolim PVC me ngjyrë, të gjithë brenda një mbështjellësi të përbashkët gri. Shkronja \"J\" në emër tregon që njëri përçues është verdhë-jeshil, pra ka përçues toke.",
  "whereUsed": "Qarqet e ndriçimit: nga tabela te kutitë shpërndarëse, te çelësat dhe te ndriçuesit. Vendoset nën suva, mbi suva ose në gypa, në ambiente të thata dhe të lagështa brenda ndërtesës.",
  "specs": [
   [
    "Përçuesit",
    "3 × 1,5 mm² bakër i ngurtë (klasa 1)"
   ],
   [
    "Ngjyrat",
    "kafe (L), blu (N), verdhë-jeshile (PE)"
   ],
   [
    "Tensioni nominal",
    "300/500 V"
   ],
   [
    "Diametri i jashtëm",
    "rreth 8,3–9 mm (sipas prodhuesit)"
   ],
   [
    "Temperatura maks. e përçuesit",
    "70 °C"
   ],
   [
    "Rrezja min. e përkuljes",
    "4 × diametri i jashtëm"
   ],
   [
    "Rryma e lejuar (orientuese)",
    "rreth 14,5–19,5 A, sipas mënyrës së vendosjes"
   ],
   [
    "Siguresa tipike",
    "B10 (në disa raste B13)"
   ]
  ],
  "recognize": "Mbështjellës gri me tekstin e printuar \"NYM-J 3×1,5\" ose \"3G1,5\" dhe \"300/500 V\". Krahasuar me 2,5 mm², përçuesit janë dukshëm më të hollë (diametri i bakrit rreth 1,4 mm).",
  "mistakes": [
   "Përdoret për prizat e kuzhinës, bojlerin ose pajisje të fuqishme. Për to përdoret 2,5 mm² me B16.",
   "Siguresa më e madhe se sa mban kablloja (p.sh. B20 në 1,5 mm²).",
   "Mbështjellësi zhvishet aq gjatë sa përçuesit dalin jashtë kutisë pa mbrojtje.",
   "Përkulje shumë e fortë që e çan izolimin."
  ],
  "safety": "Para se ta presësh ose ta zhveshësh, ule siguresën dhe kontrollo me tester që nuk ka tension.",
  "related": [
   "nym3x25",
   "mcb",
   "wago"
  ],
  "phase": 6
 },
 {
  "id": "nym3x25",
  "cat": "Kabllot",
  "name": "Kabllo NYM-J 3×2,5 mm²",
  "en": "NYM-J 3G2.5 installation cable",
  "local": "PP-Y 3×2,5",
  "short": "Kablloja standarde për prizat dhe pajisjet e fuqishme njëfazore.",
  "what": "E njëjta ndërtim si NYM-J 3×1,5, por me përçues bakri 2,5 mm², pra mban më shumë rrymë. Tre përçues: faza, neutrali dhe toka.",
  "whereUsed": "Qarqet e prizave, bojleri, lavatriçja, tharësja, kondicioneri, lavastoviljet. Në përgjithësi çdo qark njëfazor me siguresë 16 A.",
  "specs": [
   [
    "Përçuesit",
    "3 × 2,5 mm² bakër i ngurtë (klasa 1)"
   ],
   [
    "Ngjyrat",
    "kafe (L), blu (N), verdhë-jeshile (PE)"
   ],
   [
    "Tensioni nominal",
    "300/500 V"
   ],
   [
    "Diametri i jashtëm",
    "rreth 9,6–10,5 mm (sipas prodhuesit)"
   ],
   [
    "Temperatura maks. e përçuesit",
    "70 °C"
   ],
   [
    "Rrezja min. e përkuljes",
    "4 × diametri i jashtëm"
   ],
   [
    "Rryma e lejuar (orientuese)",
    "rreth 19,5–27 A, sipas mënyrës së vendosjes"
   ],
   [
    "Siguresa tipike",
    "B16 (B20 vetëm nëse llogaritja e lejon)"
   ]
  ],
  "recognize": "Teksti \"NYM-J 3×2,5\" ose \"3G2,5\" në mbështjellës. Përçuesi i bakrit ka diametër rreth 1,8 mm, pra duket qartë më i trashë se te 1,5 mm².",
  "mistakes": [
   "Rritja e siguresës te B25 sepse \"B16 hidhet shpesh\". Kablloja nxehet brenda murit pa u ndërprerë rryma.",
   "Disa pajisje të fuqishme (bojler + ngrohës + kazan) në të njëjtin qark.",
   "Kabllo shumë e gjatë pa e llogaritur rënien e tensionit."
  ],
  "safety": "Kur shton priza në një qark ekzistues, kontrollo që kablloja e qarkut të jetë 2,5 mm² dhe jo 1,5 mm².",
  "related": [
   "nym3x15",
   "nym5x25",
   "mcb",
   "schuko"
  ],
  "phase": 6
 },
 {
  "id": "nym5x25",
  "cat": "Kabllot",
  "name": "Kabllo NYM-J 5×2,5 mm²",
  "en": "NYM-J 5G2.5 installation cable",
  "local": "PP-Y 5×2,5",
  "short": "Kabllo me pesë përçues për lidhjet trefazore 400 V.",
  "what": "Kabllo instalimi me pesë përçues bakri 2,5 mm²: tri faza, neutrali dhe toka. Përdoret aty ku pajisja merr të tria fazat.",
  "whereUsed": "Furra elektrike me pllaka, karikuesit e veturave elektrike, pompat e nxehtësisë, motorët trefazorë, prizat industriale CEE (të kuqe) dhe nën-tabelat.",
  "specs": [
   [
    "Përçuesit",
    "5 × 2,5 mm² bakër i ngurtë"
   ],
   [
    "Ngjyrat",
    "kafe (L1), e zezë (L2), gri (L3), blu (N), verdhë-jeshile (PE)"
   ],
   [
    "Tensioni nominal",
    "300/500 V"
   ],
   [
    "Diametri i jashtëm",
    "rreth 11,5–13 mm (sipas prodhuesit)"
   ],
   [
    "Rryma e lejuar (orientuese)",
    "rreth 20–24 A për fazë, sipas vendosjes"
   ],
   [
    "Mbrojtja tipike",
    "siguresë trefazore 3 × B16 (ose sipas pajisjes)"
   ]
  ],
  "recognize": "Mbështjellës më i trashë, teksti \"NYM-J 5×2,5\" ose \"5G2,5\". Kur e hap, sheh pesë ngjyra.",
  "mistakes": [
   "Ngatërrimi i fazave me neutralin te furra: një pllakë merr 400 V dhe digjet.",
   "Neutrali i lidhur keq ose i lirshëm. Në trefazore kjo mund t'i djegë pajisjet, sepse tensioni në disa priza ngjitet drejt 400 V.",
   "Përdorimi i përçuesit gri si neutral. Neutrali është gjithmonë blu."
  ],
  "safety": "Në instalimet trefazore ka 400 V mes fazave. Puno vetëm me çelësin kryesor të fikur.",
  "related": [
   "nym3x25",
   "mcb",
   "mainswitch"
  ],
  "phase": 6
 },
 {
  "id": "h07vk",
  "cat": "Kabllot",
  "name": "Përçues fleksibël H07V-K",
  "en": "H07V-K single-core flexible wire",
  "local": "P/F",
  "short": "Përçues i vetëm me shumë fije të holla, për tabela dhe gypa.",
  "what": "Përçues i vetëm bakri, i përbërë nga shumë fije të holla (klasa 5), me izolim PVC. Është shumë më i butë se teli i ngurtë, prandaj përkulet lehtë.",
  "whereUsed": "Lidhjet brenda tabelës elektrike (mes siguresave, FID-it dhe shinave), instalimet brenda gypave dhe kanaleve të mbyllura, dhe brenda ndriçuesve.",
  "specs": [
   [
    "Përçuesi",
    "bakër me fije të holla, klasa 5 (IEC 60228)"
   ],
   [
    "Tensioni nominal",
    "450/750 V"
   ],
   [
    "Seksionet e zakonshme",
    "1,5 / 2,5 / 4 / 6 / 10 / 16 mm²"
   ],
   [
    "Diametri (1,5 mm²)",
    "rreth 3 mm"
   ],
   [
    "Temperatura maks. e përçuesit",
    "70 °C"
   ],
   [
    "Standardi",
    "EN 50525-2-31"
   ]
  ],
  "recognize": "Kur e zhvesh, sheh shumë fije të holla bakri në vend të një teli të vetëm. Prodhohet në shumë ngjyra; verdhë-jeshilja përdoret vetëm për tokën.",
  "mistakes": [
   "Futet në klemë me vidë pa kapikore (ferrule): fijet shpërndahen dhe lidhja lirohet.",
   "Vendoset direkt në mur pa gyp. H07V-K nuk ka mbështjellës mbrojtës, prandaj duhet gyp ose kanal.",
   "Ngjyrë e gabuar: p.sh. verdhë-jeshile për fazë."
  ],
  "safety": "Në fundin e përçuesit me fije vendos gjithmonë kapikore dhe shtrëngoje me pincën e duhur.",
  "related": [
   "mcb",
   "wago",
   "nym3x25"
  ],
  "phase": 6
 },
 {
  "id": "mcb",
  "cat": "Mbrojtja",
  "name": "Siguresë automatike B16 (MCB)",
  "en": "Miniature circuit breaker (MCB), B16",
  "local": "automat, siguresë",
  "short": "Mbron kabllon nga mbingarkesa dhe nga qarku i shkurtër.",
  "what": "Pajisje modulare në tabelë që e ndërpret rrymën kur ajo kalon kufirin. Brenda ka dy mekanizma: një bimetal (termik) që reagon ngadalë ndaj mbingarkesës, dhe një bobinë (magnetike) që reagon menjëherë ndaj qarkut të shkurtër.",
  "whereUsed": "Në tabelë, një për çdo qark: ndriçimi (zakonisht B10), prizat (B16), bojleri (B16), furra (3 × B16) etj.",
  "specs": [
   [
    "Standardi",
    "EN 60898-1"
   ],
   [
    "Shkronja (kurba)",
    "B: hidhet menjëherë në 3–5 × In · C: 5–10 × In · D: 10–20 × In"
   ],
   [
    "Numri",
    "rryma nominale In, p.sh. 16 A"
   ],
   [
    "Aftësia ndërprerëse",
    "zakonisht 4500, 6000 ose 10000 A (numri në kuti)"
   ],
   [
    "Tensioni",
    "230/400 V AC"
   ],
   [
    "Gjerësia",
    "1 modul = 17,5 mm për çdo pol"
   ],
   [
    "Montimi",
    "në shinë DIN 35 mm"
   ]
  ],
  "recognize": "Kuti e bardhë e ngushtë me levë. Në pjesën e përparme shkruan p.sh. \"B16\". Numri brenda katrorit (p.sh. 6000) është aftësia ndërprerëse në amper.",
  "mistakes": [
   "Zgjidhet sipas pajisjes në vend të kabllos. Siguresa e mbron kabllon.",
   "Ngrihet sërish disa herë pa e gjetur shkakun e hedhjes.",
   "Kurba C në qarqe shtëpiake pa nevojë: me kabllo të gjata mund të mos hidhet mjaft shpejt.",
   "Mendohet se mbron njerëzit. Për njerëzit duhet FID-i 30 mA."
  ],
  "safety": "Nëse hidhet menjëherë sapo e ngre, ka qark të shkurtër. Mos e mbaj me dorë lart, gjej defektin.",
  "related": [
   "rcd",
   "rcbo",
   "nym3x25",
   "nym3x15"
  ],
  "phase": 6
 },
 {
  "id": "rcd",
  "cat": "Mbrojtja",
  "name": "FID 40 A / 30 mA, tipi A (RCCB)",
  "en": "Residual current circuit breaker (RCCB / RCD)",
  "local": "FID, diferencial",
  "short": "Mbron njerëzit nga goditja elektrike.",
  "what": "Mat rrymën që shkon nëpër fazë dhe atë që kthehet nëpër neutral. Nëse mes tyre ka diferencë (p.sh. rryma po ikën në tokë nëpër një njeri), e ndërpret qarkun shumë shpejt.",
  "whereUsed": "Në tabelë, përpara siguresave të qarqeve. Detyrueshëm për prizat, banjon, jashtë dhe vendet e lagështa. Në shtëpitë moderne zakonisht ka dy ose më shumë FID, të ndara mes qarqeve.",
  "specs": [
   [
    "Standardi",
    "EN 61008 (tipet F dhe B edhe EN 62423)"
   ],
   [
    "40 A",
    "rryma maksimale që kalon nëpër të. Kjo NUK është rryma e hedhjes"
   ],
   [
    "IΔn 30 mA",
    "diferenca e rrymës ku hidhet (mbrojtja e njerëzve)"
   ],
   [
    "Koha e hedhjes",
    "≤ 300 ms në IΔn, ≤ 40 ms në 5 × IΔn"
   ],
   [
    "Tipi AC",
    "vetëm rrymë alternative (i vjetër)"
   ],
   [
    "Tipi A",
    "AC + DC pulsuese – standardi i sotëm për shtëpi"
   ],
   [
    "Tipi F / B",
    "për pajisje me inverter / karikues veturash dhe inverterë solarë"
   ],
   [
    "Gjerësia",
    "2 module (2 pole) ose 4 module (4 pole)"
   ]
  ],
  "recognize": "Kuti më e gjerë me butonin \"T\" (Test) dhe me shënimin \"IΔn 30mA\" ose \"0,03A\".",
  "mistakes": [
   "Mendohet se mbron kabllon nga mbingarkesa. Nuk e mbron; për këtë duhen siguresat automatike.",
   "Neutrali i një qarku lidhet pas FID-it tjetër, kështu FID-i hidhet \"pa arsye\".",
   "Butoni T nuk shtypet kurrë, dhe FID-i i prishur nuk vërehet.",
   "Shumë pajisje elektronike nën një FID të vetëm: rrjedhjet e tyre të vogla mblidhen."
  ],
  "safety": "Shtype butonin T rregullisht (p.sh. çdo 6 muaj ose sipas prodhuesit). Nëse nuk hidhet, ndërroje menjëherë.",
  "related": [
   "rcbo",
   "mcb",
   "spd"
  ],
  "phase": 7
 },
 {
  "id": "rcbo",
  "cat": "Mbrojtja",
  "name": "RCBO B16 / 30 mA",
  "en": "Residual current breaker with overcurrent protection (RCBO)",
  "local": "FID me siguresë",
  "short": "FID dhe siguresë automatike në një pajisje të vetme.",
  "what": "Kombinon dy mbrojtje: si siguresë automatike mbron kabllon (mbingarkesa dhe qarku i shkurtër), dhe si FID mbron njerëzit (30 mA).",
  "whereUsed": "Kur dëshiron që çdo qark të ketë FID-in e vet: një defekt në lavatriçe fik vetëm qarkun e lavatriçes dhe jo gjysmën e shtëpisë.",
  "specs": [
   [
    "Standardi",
    "EN 61009"
   ],
   [
    "B16",
    "kurba B, rryma nominale 16 A (si te siguresa automatike)"
   ],
   [
    "30 mA",
    "rryma e diferencës ku hidhet"
   ],
   [
    "Tipi",
    "zakonisht A"
   ],
   [
    "Gjerësia",
    "1 ose 2 module (sipas modelit)"
   ]
  ],
  "recognize": "Ka butonin T si FID-i, por në pjesën e përparme shkruan edhe kurbën dhe rrymën, p.sh. \"B16 30mA\".",
  "mistakes": [
   "Ngatërrohet me FID-in e thjeshtë (RCCB), i cili nuk e mbron kabllon.",
   "Neutrali i qarkut nuk kalon nëpër RCBO-në e vet."
  ],
  "safety": "Edhe këtu, testo butonin T rregullisht.",
  "related": [
   "rcd",
   "mcb"
  ],
  "phase": 7
 },
 {
  "id": "spd",
  "cat": "Mbrojtja",
  "name": "SPD tipi 2 (mbrojtje nga mbitensioni)",
  "en": "Surge protective device (SPD), type 2",
  "local": "odvodnik, mbrojtës i mbitensionit",
  "short": "Mbron elektronikën nga pikat e tensionit prej rrufeve dhe ndërrimeve në rrjet.",
  "what": "Kur tensioni rritet papritur (p.sh. nga një rrufe afër), SPD-ja bëhet përçuese brenda nanosekondave dhe e dërgon pikën e tensionit në tokë, kështu nuk arrin te pajisjet.",
  "whereUsed": "Në tabelën kryesore, menjëherë pas çelësit kryesor. Mbron TV-në, routerin, kompjuterët, kaldajat me elektronikë etj.",
  "specs": [
   [
    "Standardi",
    "EN 61643-11, tipi 2"
   ],
   [
    "Uc",
    "275 V – tensioni maksimal i vazhdueshëm"
   ],
   [
    "In",
    "20 kA – rryma nominale e shkarkimit (8/20 µs)"
   ],
   [
    "Imax",
    "40 kA – rryma maksimale e shkarkimit"
   ],
   [
    "Up",
    "≤ 1,5 kV – niveli i mbrojtjes"
   ],
   [
    "Treguesi",
    "dritare jeshile = në rregull, e kuqe = ndërroje kasetën"
   ]
  ],
  "recognize": "Pajisje modulare me kaseta të futshme dhe dritare të vogël treguese me ngjyrë.",
  "mistakes": [
   "Përçuesit lidhës janë të gjatë dhe me lakime. Ata duhet të jenë sa më të shkurtër (rekomandohet gjithsej ≤ 0,5 m).",
   "Lidhje e dobët me tokën. Pa tokë të mirë, SPD-ja nuk punon.",
   "Treguesi është i kuq dhe askush nuk e vëren."
  ],
  "safety": "SPD-ja nuk e zëvendëson rrufepritësin e ndërtesës dhe nuk të mbron ty nga goditja elektrike.",
  "related": [
   "mainswitch",
   "rcd"
  ],
  "phase": 7
 },
 {
  "id": "mainswitch",
  "cat": "Mbrojtja",
  "name": "Çelësi kryesor 40 A (ndarës)",
  "en": "Main switch-disconnector (isolator)",
  "local": "çelësi kryesor, glavna sklopka",
  "short": "Fik gjithë tabelën me një lëvizje.",
  "what": "Çelës i fuqishëm që e ndan gjithë instalimin nga rrjeti. Nuk ka mbrojtje: nuk hidhet vetë, as nga mbingarkesa as nga defekti. Shërben vetëm për ta ndezur ose fikur gjithçka.",
  "whereUsed": "I pari në tabelë, menjëherë pas njehsorit. Përdoret kur punon në tabelë ose në raste emergjence.",
  "specs": [
   [
    "Standardi",
    "EN 60947-3"
   ],
   [
    "Rryma nominale",
    "p.sh. 40 A ose 63 A"
   ],
   [
    "Polet",
    "2P (njëfazor) ose 4P (trefazor)"
   ],
   [
    "Ngjyra e levës",
    "shpesh e kuqe, që të gjendet shpejt"
   ]
  ],
  "recognize": "Levë e madhe, shpesh e kuqe, me shenjat \"I\" (ndezur) dhe \"0\" (fikur).",
  "mistakes": [
   "Mendohet se mbron qarkun. Nuk mbron; mbrojtja vjen nga siguresat dhe FID-i.",
   "Kur punon në tabelë mendohet se \"gjithçka është e fikur\". Kabllot që vijnë nga njehsori deri te çelësi kryesor mbeten nën tension!"
  ],
  "safety": "Edhe me çelësin kryesor të fikur, terminalet e hyrjes së tij kanë ende tension.",
  "related": [
   "mcb",
   "rcd",
   "spd"
  ],
  "phase": 6
 },
 {
  "id": "schuko",
  "cat": "Prizat",
  "name": "Priza Schuko 16 A (tipi F)",
  "en": "Schuko socket (CEE 7/3, type F)",
  "local": "priza, shteker",
  "short": "Priza standarde në Kosovë dhe në pjesën më të madhe të Evropës.",
  "what": "Prizë me dy vrima për fazën dhe neutralin dhe me dy kapëse metalike anash për tokën. Kapëset e tokës e prekin spinën para se kunjat të arrijnë kontaktet, kështu toka lidhet e para.",
  "whereUsed": "Në të gjitha dhomat. Për banjo, ballkon dhe jashtë përdoret versioni me kapak (IP44 ose më shumë).",
  "specs": [
   [
    "Standardi",
    "CEE 7/3 (spina CEE 7/4)"
   ],
   [
    "Rryma / tensioni",
    "16 A / 250 V"
   ],
   [
    "Fuqia maksimale",
    "rreth 3600 W"
   ],
   [
    "Polariteti",
    "nuk ka – spina futet në të dy drejtimet"
   ],
   [
    "Montimi",
    "në kuti muri Ø 60–68 mm"
   ],
   [
    "Mbrojtja nga uji",
    "IP20 brenda; IP44+ me kapak për vende të lagështa"
   ]
  ],
  "recognize": "Gropë e rrumbullakët me dy vrima dhe dy kapëse metalike, lart dhe poshtë.",
  "mistakes": [
   "Toka nuk lidhet: priza punon, por pa mbrojtje.",
   "Vidat e klemeve nuk shtrëngohen mirë: priza nxehet dhe nxihet.",
   "Disa pajisje të fuqishme në të njëjtën prizë ose zgjatues."
  ],
  "safety": "Prizat e nxira, plastika e shkrirë ose era e djegur tregojnë lidhje të lirshme. Ndërroje menjëherë.",
  "related": [
   "flushbox",
   "nym3x25",
   "rcd"
  ],
  "phase": 2
 },
 {
  "id": "wallswitch",
  "cat": "Prizat",
  "name": "Çelës i thjeshtë (njëpolar)",
  "en": "One-way light switch",
  "local": "çelës, prekidač",
  "short": "Ndez dhe fik një dritë nga një vend.",
  "what": "Çelës që e hap dhe e mbyll një përçues të vetëm, fazën, që shkon te llamba. Ka dy terminale: hyrjen (L) dhe daljen drejt llambës (shpesh e shënuar me shigjetë ose \"1\").",
  "whereUsed": "Dhoma, banjo, depo dhe kudo që drita ndizet nga një vend. Për dy vende përdoret çelësi alternativ, për tre e më shumë edhe kryqëzuesi.",
  "specs": [
   [
    "Rryma / tensioni",
    "zakonisht 10 AX / 250 V (\"X\" = edhe për ngarkesa me LED dhe fluoreshente)"
   ],
   [
    "Terminalet",
    "L (faza hyrëse) dhe 1 / ↑ (faza drejt llambës)"
   ],
   [
    "Montimi",
    "në kuti muri Ø 60–68 mm"
   ]
  ],
  "recognize": "Pllakë me tast të madh. Prapa, te mekanizmi, ka dy terminale.",
  "mistakes": [
   "Lidhet në neutral në vend të fazës: drita fiket, por ndriçuesi mbetet me fazë.",
   "Përdoret për ngarkesa më të mëdha se sa mban (p.sh. ngrohës)."
  ],
  "safety": "Çelësi nuk është mjet sigurie. Para se të prekësh ndriçuesin, ule siguresën.",
  "related": [
   "ledbulb",
   "flushbox",
   "nym3x15"
  ],
  "phase": 3
 },
 {
  "id": "wago",
  "cat": "Lidhjet",
  "name": "Lidhëse WAGO 221-413",
  "en": "WAGO 221-413 lever splicing connector",
  "local": "WAGO, klemë me levë",
  "short": "Lidh deri në tre përçues pa vida, shpejt dhe sigurt.",
  "what": "Lidhëse me tre hyrje dhe me levë portokalli për secilën. E ngre levën, fut përçuesin e zhveshur, e ul levën dhe përçuesi mbetet i shtrënguar fort nga susta brenda. Trupi transparent tregon nëse përçuesi ka hyrë deri në fund.",
  "whereUsed": "Në kutitë shpërndarëse dhe në kutitë e ndriçuesve, për të bashkuar fazat me fazat, neutralet me neutralet dhe tokat me tokat.",
  "specs": [
   [
    "Hyrjet",
    "3 (221-412 ka 2, 221-415 ka 5)"
   ],
   [
    "Seksioni",
    "0,2–4 mm² (fije të holla 0,14–4 mm²)"
   ],
   [
    "Llojet e përçuesve",
    "i ngurtë, me fije, me fije të holla – vetëm bakër"
   ],
   [
    "Gjatësia e zhveshjes",
    "11 mm"
   ],
   [
    "Rryma / tensioni nominal",
    "32 A / 450 V"
   ],
   [
    "Temperatura maks.",
    "85 °C (T85)"
   ],
   [
    "Përmasat",
    "18,8 × 8,4 × 18,6 mm"
   ]
  ],
  "recognize": "Trup transparent me leva portokalli. Në pjesën e sipërme ka vrima të vogla testimi për majat e multimetrit.",
  "mistakes": [
   "Zhveshje shumë e shkurtër: bakri nuk arrin te susta, ose izolimi zihet brenda.",
   "Zhveshje shumë e gjatë: bakri i zhveshur del jashtë lidhëses.",
   "Leva lihet gjysmë e ngritur.",
   "Përzihen faza dhe neutrali në të njëjtën WAGO."
  ],
  "safety": "Pas çdo lidhjeje, tërhiqe lehtë përçuesin për ta kontrolluar, dhe shiko përmes trupit transparent që bakri ka hyrë deri në fund.",
  "related": [
   "jbox",
   "flushbox",
   "nym3x15",
   "h07vk"
  ],
  "phase": 3
 },
 {
  "id": "flushbox",
  "cat": "Lidhjet",
  "name": "Kutia e prizës për mur (Ø 68 mm)",
  "en": "Flush-mounting device box",
  "local": "dozna",
  "short": "Kutia në mur ku montohen prizat dhe çelësat.",
  "what": "Kuti e rrumbullakët plastike që futet në vrimën e murit. Brenda saj vjen kablloja, kurse priza ose çelësi vidhosen në dy shtyllat e saj.",
  "whereUsed": "Për çdo prizë dhe çelës në mur me tulla, beton ose gips. Kutitë më të thella (rreth 60 mm) lënë hapësirë edhe për lidhëse WAGO.",
  "specs": [
   [
    "Diametri",
    "68 mm (vrima hapet me kurorë Ø 68)"
   ],
   [
    "Thellësia",
    "rreth 45 mm (version i thellë rreth 60 mm)"
   ],
   [
    "Largësia e vidave",
    "60 mm – përshtatet me mekanizmat standardë"
   ],
   [
    "Hyrjet",
    "vrima të paraprera për gypa dhe kabllo"
   ]
  ],
  "recognize": "Gotë plastike e rrumbullakët me vrima të paraprera anash dhe dy shtylla për vida.",
  "mistakes": [
   "Vendoset e shtrembër ose shumë thellë: priza nuk rri drejt.",
   "Kutia mbushet tepër me përçues dhe priza nuk futet.",
   "Përdoret kuti për mur me tulla në mur gipsi (për gips ka kuti të veçanta me kapëse)."
  ],
  "safety": "Para se të hapësh vrimën në mur, kontrollo me detektor që aty nuk kalojnë kabllo ose gypa.",
  "related": [
   "schuko",
   "wallswitch",
   "wago"
  ],
  "phase": 2
 },
 {
  "id": "jbox",
  "cat": "Lidhjet",
  "name": "Kutia shpërndarëse IP65",
  "en": "Surface-mount junction box, IP65",
  "local": "razvodna kutija",
  "short": "Kutia ku bashkohen dhe degëzohen kabllot.",
  "what": "Kuti me kapak ku kabllot që vijnë nga tabela ndahen drejt çelësave, ndriçuesve dhe prizave. Brenda saj përçuesit lidhen me lidhëse WAGO. Versioni IP65 ka membrana gome që nuk lënë të hyjë uji dhe pluhuri.",
  "whereUsed": "Mbi mur në bodrume, garazhe, punëtori dhe jashtë. Në dhoma zakonisht përdoren kuti shpërndarëse nën suva, afër tavanit.",
  "specs": [
   [
    "Përmasat",
    "p.sh. 100 × 100 × 50 mm"
   ],
   [
    "Mbrojtja",
    "IP65 – plotësisht e mbyllur për pluhurin, e mbrojtur nga rrjedha e ujit"
   ],
   [
    "Hyrjet",
    "membrana gome që shpohen sipas diametrit të kabllos"
   ]
  ],
  "recognize": "Kuti katrore gri me kapak dhe katër vida, me konuse gome anash.",
  "mistakes": [
   "Membrana shpohet më e madhe se kablloja: humbet IP65.",
   "Kutia mbulohet me suva ose pllaka dhe më vonë nuk gjendet më.",
   "Lidhje me shirit izolues në vend të lidhëseve."
  ],
  "safety": "Kutitë shpërndarëse duhet të mbeten të arritshme. Mos i mbyll përgjithmonë pas mobiljeve ose në mur.",
  "related": [
   "wago",
   "nym3x15",
   "nym3x25"
  ],
  "phase": 3
 },
 {
  "id": "ledbulb",
  "cat": "Ndricimi",
  "name": "Llambë LED E27 (A60)",
  "en": "LED lamp, E27 cap, A60 shape",
  "local": "sijalica",
  "short": "Llamba e zakonshme e shtëpisë, me filetim të madh E27.",
  "what": "Llambë LED me formën klasike të dardhës (A60 = diametër 60 mm) dhe filetim E27. Brenda bishtit ka një ushqyes elektronik (driver) që e kthen 230 V AC në rrymën që u duhet LED-ve.",
  "whereUsed": "Ndriçues tavani, llamba tavoline dhe aplikë. Për ndriçues të vegjël përdoret E14 (filetim 14 mm); për spote GU10.",
  "specs": [
   [
    "Filetimi",
    "E27 = 27 mm (E14 = 14 mm)"
   ],
   [
    "Drita (lumen)",
    "470 lm ≈ 40 W · 806 lm ≈ 60 W · 1055 lm ≈ 75 W · 1521 lm ≈ 100 W (llambë klasike)"
   ],
   [
    "Fuqia reale",
    "p.sh. 7,5–8,6 W për 806 lm"
   ],
   [
    "Ngjyra e dritës",
    "2700 K e ngrohtë · 4000 K neutrale · 6500 K e ftohtë"
   ],
   [
    "CRI (Ra)",
    "≥ 80 për shtëpi; ≥ 90 për ngjyra më natyrale"
   ],
   [
    "Dimer",
    "vetëm nëse shkruan \"dimmable\""
   ]
  ],
  "recognize": "Te ambalazhi kërko lumenët (lm), jo vatët: lumenët tregojnë sa dritë jep llamba.",
  "mistakes": [
   "Zgjidhet sipas vatëve si te llambat e vjetra. Te LED krahasohen lumenët.",
   "Llambë jo e dimueshme në dimer: dridhet ose prishet.",
   "Shkëlqim i lehtë kur është e fikur: çelësi është në neutral ose ka tension të induktuar."
  ],
  "safety": "Ndërroje llambën vetëm me çelësin të fikur, dhe për ndriçues të rinj me siguresën të ulur. Te bishti, faza duhet të jetë te kontakti në qendër.",
  "related": [
   "wallswitch",
   "nym3x15"
  ],
  "phase": 3
 }
];
