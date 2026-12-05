// Përmbajtja e mësimeve dhe e testeve për çdo fazë.

pub struct Card {
    pub title: &'static str,
    pub text: &'static str,
    pub key: &'static str,
}

pub struct Q {
    pub q: &'static str,
    pub opts: &'static [&'static str],
    pub correct: usize,
    pub why: &'static str,
}

pub struct Phase {
    pub title: &'static str,
    pub sub: &'static str,
    pub cards: &'static [Card],
    pub sim_hint: &'static str,
    pub quiz: &'static [Q],
}

pub const PHASES: &[Phase] = &[
    // ---------------- 1 ----------------
    Phase {
        title: "Çfarë është rryma?",
        sub: "Volt, amper dhe ohm – me shembullin e ujit",
        cards: &[
            Card {
                title: "Mendoje si ujë në gyp",
                text: "Rrymën nuk e shohim, por ujin po. Imagjino një rezervuar uji lart dhe një gyp që zbret poshtë. Uji rrjedh sepse ka shtypje. Te rryma ndodh e njëjta gjë: diçka e shtyn, diçka rrjedh, dhe diçka e pengon.",
                key: "Rryma sillet shumë si uji në gyp.",
            },
            Card {
                title: "Tensioni (Volt, V) = shtypja",
                text: "Tensioni është forca që e shtyn rrymën. Sa më shumë volt, aq më fort shtyhet. Bateria e telefonit ka rreth 4 V, bateria e veturës 12 V, priza në mur 230 V. Tensioni matet gjithmonë mes dy pikave.",
                key: "Volt = sa fort shtyn.",
            },
            Card {
                title: "Rryma (Amper, A) = sa rrjedh",
                text: "Rryma është sasia që kalon nëpër kabllo çdo sekondë, si litrat e ujit nëpër gyp. Sa më shumë amper, aq më shumë nxehet kablloja. Prandaj kabllot dhe siguresat zgjidhen sipas amperëve.",
                key: "Amper = sa kalon. Amperët e nxehin kabllon.",
            },
            Card {
                title: "Rezistenca (Ohm, Ω) = pengesa",
                text: "Rezistenca është sa e pengon materiali rrymën, si një gyp i ngushtë. Bakri e pengon shumë pak (prandaj kabllot janë prej bakri). Plastika dhe goma e pengojnë aq shumë sa rryma nuk kalon (prandaj izolimi është prej plastike).",
                key: "Ohm = sa pengon.",
            },
            Card {
                title: "Formula e vetme që të duhet tani",
                text: "Rryma = Tensioni / Rezistenca, ose shkurt I = U / R. Më shumë shtypje → më shumë rrymë. Më shumë pengesë → më pak rrymë. Shembull: 12 V dhe 6 Ω → 12 / 6 = 2 A.",
                key: "I = U / R",
            },
        ],
        sim_hint: "Lëvizi rrëshqitësit. Shiko si ndryshon shpejtësia e pikave (rryma) dhe drita e llambës.",
        quiz: &[
            Q { q: "Me çfarë njësie matet tensioni?", opts: &["Volt (V)", "Amper (A)", "Ohm (Ω)", "Vat (W)"], correct: 0, why: "Tensioni është shtypja dhe matet në volt." },
            Q { q: "Çfarë e nxeh kabllon?", opts: &["Tensioni i lartë", "Rryma (amperët)", "Ngjyra e kabllos", "Gjatësia e izolimit"], correct: 1, why: "Sa më shumë amper kalojnë, aq më shumë nxehet kablloja." },
            Q { q: "Në shembullin me ujë, tensioni është si…", opts: &["Sasia e ujit që rrjedh", "Shtypja e ujit", "Gypi i ngushtë", "Rrota e mullirit"], correct: 1, why: "Tensioni = shtypja që e shtyn rrymën." },
            Q { q: "Nëse rezistenca rritet dhe tensioni mbetet i njëjtë, rryma…", opts: &["Rritet", "Zvogëlohet", "Mbetet e njëjtë", "Bëhet gjithmonë zero"], correct: 1, why: "I = U / R. Më shumë pengesë → më pak rrymë." },
            Q { q: "U = 12 V dhe R = 6 Ω. Sa është rryma?", opts: &["72 A", "2 A", "0.5 A", "18 A"], correct: 1, why: "I = U / R = 12 / 6 = 2 A." },
            Q { q: "Cili material e përçon mirë rrymën?", opts: &["Plastika", "Goma", "Bakri", "Druri i thatë"], correct: 2, why: "Bakri ka rezistencë shumë të vogël, prandaj kabllot bëhen prej bakri." },
            Q { q: "Pse zogu mbi largpërçues nuk e kap rryma?", opts: &["Sepse ka pupla", "Të dyja këmbët i ka në të njëjtin tel, s'ka diferencë tensioni", "Largpërçuesit s'kanë rrymë", "Sepse është i lehtë"], correct: 1, why: "Rryma kalon vetëm kur ka diferencë tensioni mes dy pikave. Mes këmbëve të zogut ajo është zero." },
            Q { q: "Kur kalon rryma në një qark?", opts: &["Gjithmonë", "Vetëm kur qarku është i mbyllur", "Vetëm kur kablloja është e kuqe", "Vetëm natën"], correct: 1, why: "Rryma duhet të ketë rrugë të plotë: shkon dhe kthehet. Nëse qarku hapet, rryma ndalet." },
        ],
    },
    // ---------------- 2 ----------------
    Phase {
        title: "Fuqia dhe fatura",
        sub: "Vat, kilovat-orë dhe sa mban një prizë",
        cards: &[
            Card {
                title: "Fuqia (Vat, W) = sa punë bën pajisja",
                text: "Fuqia të tregon sa \"fort\" punon një pajisje: sa dritë jep llamba, sa nxehtësi jep ngrohësi. E gjen të shkruar në etiketën e çdo pajisjeje, p.sh. 2000 W. 1000 W = 1 kW.",
                key: "Vat = sa punë bën pajisja.",
            },
            Card {
                title: "Formula më e përdorur: P = U × I",
                text: "Fuqia = Tensioni × Rryma. Në shtëpi tensioni është gjithmonë 230 V, kështu që nga vatët e gjen rrymën: I = P / 230. Shembull: ngrohësi 2300 W → 2300 / 230 = 10 A.",
                key: "I = P / 230 (në shtëpi)",
            },
            Card {
                title: "Truku i shpejtë në kokë",
                text: "Çdo 1000 W në 230 V janë rreth 4.3 A. Një prizë me siguresë 16 A mban rreth 3600 W gjithsej. Pra kazani i ujit 2000 W + hekuri 2200 W në të njëjtin qark janë tepër.",
                key: "1000 W ~ 4.3 A. Priza 16 A ~ 3600 W.",
            },
            Card {
                title: "Fatura paguhet në kWh",
                text: "Njehsori nuk numëron vatë, por energji: kilovat-orë (kWh). kWh = kilovat × orë. Bojleri 2 kW që punon 3 orë harxhon 6 kWh. Llamba LED 10 W duhet të punojë 100 orë për të harxhuar 1 kWh.",
                key: "kWh = kW × orë. Këtë e paguan.",
            },
        ],
        sim_hint: "Ndiz pajisjet në të njëjtin qark me siguresë 16 A. Shiko kur siguresa fillon të rrezikohet dhe sa kWh harxhon në muaj.",
        quiz: &[
            Q { q: "Formula e fuqisë është:", opts: &["P = U × I", "P = U / I", "P = I − U", "P = U + R"], correct: 0, why: "Fuqia = Tensioni × Rryma." },
            Q { q: "Ngrohësi 2300 W në 230 V tërheq sa rrymë?", opts: &["1 A", "10 A", "23 A", "100 A"], correct: 1, why: "I = P / U = 2300 / 230 = 10 A." },
            Q { q: "Çfarë paguan në faturën e rrymës?", opts: &["Vatë", "Volt", "Kilovat-orë (kWh)", "Amper"], correct: 2, why: "Njehsori numëron energjinë: kWh." },
            Q { q: "Bojleri 2000 W punon 2 orë. Sa energji harxhon?", opts: &["2 kWh", "4 kWh", "1000 kWh", "0.5 kWh"], correct: 1, why: "2 kW × 2 orë = 4 kWh." },
            Q { q: "Sa vat mban afërsisht një prizë me siguresë 16 A?", opts: &["1600 W", "3600 W", "10 000 W", "230 W"], correct: 1, why: "230 V × 16 A = 3680 W, pra rreth 3600 W." },
            Q { q: "1000 W në 230 V janë afërsisht:", opts: &["1 A", "4.3 A", "10 A", "43 A"], correct: 1, why: "1000 / 230 = 4.3 A." },
            Q { q: "Llamba LED 10 W e ndezur 100 orë harxhon:", opts: &["1 kWh", "10 kWh", "100 kWh", "0.1 kWh"], correct: 0, why: "0.01 kW × 100 orë = 1 kWh." },
            Q { q: "Kazani 2000 W + hekuri 2200 W në një prizë 16 A:", opts: &["Nuk ka asnjë problem", "Bëjnë rreth 18 A – siguresa mund të hidhet", "Bëjnë vetëm 4 A", "Priza fiket vetëm natën"], correct: 1, why: "4200 W / 230 = 18.3 A, mbi 16 A." },
        ],
    },
    // ---------------- 3 ----------------
    Phase {
        title: "Faza, neutrali dhe toka",
        sub: "Tre përçuesit që vijnë në çdo prizë",
        cards: &[
            Card {
                title: "L – Faza (kafe)",
                text: "Faza sjell 230 V. Ky është përçuesi i rrezikshëm: nëse e prek, të godet rryma. Ngjyra standarde: kafe (në instalimet trefazore edhe e zezë dhe gri).",
                key: "Faza = 230 V = rrezik.",
            },
            Card {
                title: "N – Neutrali (blu)",
                text: "Neutrali është rruga e kthimit të rrymës. Normalisht ka afër 0 V ndaj tokës. Por kujdes: kur pajisja punon, nëpër neutral kalon rrymë, dhe nëse neutrali këputet, mund të bëhet i rrezikshëm.",
                key: "Neutrali = rruga e kthimit.",
            },
            Card {
                title: "PE – Toka (verdhë-jeshile)",
                text: "Toka lidhet me pjesët metalike të pajisjeve (lavatriçe, bojler, furrë). Normalisht nëpër të nuk kalon asgjë. Nëse diçka prishet brenda pajisjes, toka e merr rrymën dhe mbrojtja e ndërpret menjëherë.",
                key: "Toka = mbrojtja jote.",
            },
            Card {
                title: "Si e gjen fazën me matje",
                text: "Mos u beso ngjyrave në shtëpi të vjetra. Mat: L–N = 230 V, L–PE = 230 V, N–PE = afër 0 V. Faza është ai përçues që ka 230 V ndaj të dy të tjerëve.",
                key: "Faza ka 230 V ndaj të dyve.",
            },
            Card {
                title: "Pse të godet edhe kur prek vetëm fazën",
                text: "Te trafoja e lagjes, neutrali është i lidhur me tokën. Ti qëndron në dysheme, pra në tokë. Kur prek fazën, rryma kalon nëpër trupin tënd në tokë dhe kthehet te trafoja. Qarku mbyllet nëpër ty.",
                key: "Trupi yt mund të bëhet \"kabllo\".",
            },
        ],
        sim_hint: "Lojë: tri vida të shënuara A, B, C. Mat tensionin mes çdo çifti dhe gjej cila është faza.",
        quiz: &[
            Q { q: "Ngjyra standarde e fazës (L) është:", opts: &["Blu", "Kafe", "Verdhë-jeshile", "E bardhë"], correct: 1, why: "Faza është kafe (edhe e zezë/gri në trefazore)." },
            Q { q: "Ngjyra e neutralit (N) është:", opts: &["Blu", "Kafe", "Verdhë-jeshile", "E kuqe"], correct: 0, why: "Neutrali është blu." },
            Q { q: "Përçuesi verdhë-jeshil është:", opts: &["Faza", "Neutrali", "Toka mbrojtëse (PE)", "Përçues rezervë"], correct: 2, why: "Verdhë-jeshilja përdoret vetëm për tokën." },
            Q { q: "Sa volt mat mes L dhe N në prizë?", opts: &["0 V", "12 V", "Rreth 230 V", "400 V"], correct: 2, why: "Mes fazës dhe neutralit ka 230 V." },
            Q { q: "Sa volt mat normalisht mes N dhe PE?", opts: &["Afër 0 V", "230 V", "400 V", "110 V"], correct: 0, why: "Neutrali është i lidhur me tokën te trafoja, prandaj mes tyre ka pak ose aspak tension." },
            Q { q: "Pse të godet rryma kur prek vetëm fazën?", opts: &["Nuk të godet kurrë", "Neutrali te trafoja është i lidhur me tokën, trupi yt mbyll qarkun", "Sepse faza ka 400 V", "Sepse ajri përçon"], correct: 1, why: "Rryma kalon nga faza nëpër trup në tokë dhe kthehet te trafoja." },
            Q { q: "Për çfarë shërben toka (PE)?", opts: &["Sjell rrymën te pajisja", "I jep rrymës së defektit rrugë, që mbrojtja të hidhet", "Kursen energji", "E bën dritën më të fortë"], correct: 1, why: "Toka ekziston për rastin e defektit, që rryma të mos kalojë nëpër njeri." },
            Q { q: "Në një shtëpi të vjetër, si e gjen fazën me siguri?", opts: &["Sipas ngjyrës", "E mat me tester ose multimetër", "E prek lehtë", "Sipas trashësisë"], correct: 1, why: "Ngjyrat mund të jenë gabim. Vetëm matja të thotë të vërtetën." },
        ],
    },
    // ---------------- 4 ----------------
    Phase {
        title: "Llamba dhe çelësi",
        sub: "Qarku i parë dhe rregulli më i rëndësishëm",
        cards: &[
            Card {
                title: "Qarku më i thjeshtë",
                text: "Faza del nga siguresa në tabelë → shkon te çelësi → nga çelësi te llamba → nga llamba rryma kthehet nëpër neutral. Kur e fik çelësin, rruga ndërpritet dhe llamba fiket.",
                key: "Siguresa → çelësi → llamba → neutrali.",
            },
            Card {
                title: "Rregulli i artë: çelësi ndërpret FAZËN",
                text: "Nëse çelësi lidhet gabim në neutral, llamba prapë fiket, por faza mbetet te ndriçuesi. Kush e ndërron llambën duke menduar \"është e fikur\" mund ta kapë rryma.",
                key: "Çelësi gjithmonë në fazë.",
            },
            Card {
                title: "Para punës: ule siguresën",
                text: "Çelësi i dritës nuk është mjet sigurie, sepse mund të jetë lidhur gabim. Para se të prekësh ndriçuesin: ul siguresën, pastaj kontrollo me tester që s'ka tension.",
                key: "Siguresa poshtë + kontrollo me tester.",
            },
            Card {
                title: "Brenda kutisë së çelësit",
                text: "Te një çelës i thjeshtë arrijnë zakonisht vetëm dy përçues: faza që vjen dhe faza që shkon te llamba. Neutrali lidhet në kutinë shpërndarëse dhe shkon drejt te llamba. Prandaj çelësat smart shpesh kërkojnë neutral shtesë.",
                key: "Te çelësi: zakonisht vetëm 2 përçues.",
            },
        ],
        sim_hint: "Ndiz/fik çelësin dhe ndërro vendin e çelësit (në fazë ose në neutral). Shiko kur ndriçuesi mbetet i rrezikshëm.",
        quiz: &[
            Q { q: "Çelësi i dritës duhet të ndërpresë:", opts: &["Neutralin", "Fazën", "Tokën", "Nuk ka rëndësi"], correct: 1, why: "Kështu, kur drita është e fikur, ndriçuesi nuk ka tension." },
            Q { q: "Pse është i rrezikshëm çelësi i lidhur në neutral?", opts: &["Llamba nuk fiket", "Llamba fiket, por ndriçuesi ka ende fazë", "Harxhon më shumë rrymë", "Çelësi digjet"], correct: 1, why: "Faza arrin te llamba edhe kur çelësi është i fikur." },
            Q { q: "Para se të ndërrosh një ndriçues duhet:", opts: &["Vetëm ta fikësh çelësin", "Ta ulësh siguresën dhe të kontrollosh me tester", "Të veshësh doreza leshi", "Të presësh natën"], correct: 1, why: "Çelësi mund të jetë lidhur gabim. Siguresa + tester = siguri." },
            Q { q: "Te bishti i llambës E27, faza lidhet te:", opts: &["Filetimi anash", "Kontakti në qendër", "Te të dyja", "Nuk lidhet"], correct: 1, why: "Kështu filetimi që mund ta prekësh gjatë vidhosjes është neutrali." },
            Q { q: "Çelësi dhe llamba janë lidhur:", opts: &["Në seri", "Në paralel", "Nuk janë të lidhur", "Pa kabllo"], correct: 0, why: "Çelësi është në seri: rryma duhet të kalojë nëpër të për të arritur te llamba." },
            Q { q: "Sa përçues arrijnë zakonisht te një çelës i thjeshtë?", opts: &["Një", "Dy", "Pesë", "Asnjë"], correct: 1, why: "Faza që vjen dhe faza që shkon te llamba." },
            Q { q: "Neutrali i llambës shkon:", opts: &["Te çelësi", "Drejt te llamba (nga kutia shpërndarëse)", "Te priza", "Në tokë"], correct: 1, why: "Neutrali nuk kalon nga çelësi." },
            Q { q: "Çelësat smart shpesh kërkojnë:", opts: &["Bateri", "Neutral te kutia e çelësit", "Kabllo rrjeti", "Dy siguresa"], correct: 1, why: "Elektronika e tyre duhet të ushqehet vazhdimisht." },
        ],
    },
    // ---------------- 5 ----------------
    Phase {
        title: "Seri dhe paralel",
        sub: "Dy mënyrat si lidhen pajisjet",
        cards: &[
            Card {
                title: "Në seri = njëra pas tjetrës",
                text: "Rryma kalon nëpër të gjitha njëra pas tjetrës. Tensioni ndahet mes tyre. Nëse njëra prishet, ndalen të gjitha, si dritat e vjetra të pemës së Vitit të Ri.",
                key: "Seri: njëra prishet → fiken të gjitha.",
            },
            Card {
                title: "Në paralel = krah për krah",
                text: "Çdo pajisje lidhet direkt me fazën dhe neutralin dhe merr 230 V të plota. Nëse njëra prishet, të tjerat punojnë. Kështu janë lidhur të gjitha prizat dhe llambat në shtëpi.",
                key: "Paralel: secila merr 230 V.",
            },
            Card {
                title: "Në paralel rrymat mblidhen",
                text: "Çdo pajisje e re që ndez në të njëjtin qark shton amperët e saj. Siguresa sheh vetëm shumën. Kur shuma kalon kufirin (p.sh. 16 A), siguresa hidhet për ta mbrojtur kabllon.",
                key: "Më shumë pajisje → më shumë amper.",
            },
            Card {
                title: "Ku përdoret seria në shtëpi?",
                text: "Çelësi është në seri me llambën: prandaj e ndërpret atë. Siguresa është në seri me gjithë qarkun: prandaj e ndërpret të gjithë qarkun.",
                key: "Çelësi dhe siguresa janë në seri.",
            },
        ],
        sim_hint: "Zgjidh seri ose paralel, pastaj \"digje\" një llambë. Krahaso çfarë ndodh me të tjerat.",
        quiz: &[
            Q { q: "Prizat dhe llambat në shtëpi lidhen:", opts: &["Në seri", "Në paralel", "Në rreth", "Pa rregull"], correct: 1, why: "Në paralel, që secila të marrë 230 V dhe të punojë veç." },
            Q { q: "Në lidhje paralele, çdo pajisje merr:", opts: &["230 V të plota", "Gjysmën e tensionit", "0 V", "400 V"], correct: 0, why: "Secila është e lidhur direkt me L dhe N." },
            Q { q: "Në seri, nëse një llambë digjet:", opts: &["Të tjerat ndriçojnë më fort", "Fiken të gjitha", "Nuk ndodh asgjë", "Siguresa hidhet"], correct: 1, why: "Rruga e vetme e rrymës ndërpritet." },
            Q { q: "Në paralel, rrymat e pajisjeve:", opts: &["Mblidhen", "Zbriten", "Mbeten si e para", "Anulohen"], correct: 0, why: "Rryma totale = shuma e rrymave të çdo pajisjeje." },
            Q { q: "Dy llamba të njëjta në seri në 230 V – secila merr:", opts: &["230 V", "115 V", "460 V", "0 V"], correct: 1, why: "Në seri tensioni ndahet: 230 / 2 = 115 V." },
            Q { q: "Pse siguresa hidhet kur ndez shumë pajisje në një qark?", opts: &["Sepse tensioni rritet", "Sepse rryma totale kalon kufirin", "Sepse priza nxehet nga jashtë", "Sepse ndryshon frekuenca"], correct: 1, why: "Rrymat mblidhen dhe kalojnë vlerën e siguresës." },
            Q { q: "Çelësi lidhet me llambën:", opts: &["Në seri", "Në paralel", "Në trekëndësh", "Me tokën"], correct: 0, why: "Vetëm në seri mund ta ndërpresë rrymën e llambës." },
            Q { q: "Dritat e vjetra të pemës fikeshin të gjitha kur digjej njëra, sepse ishin:", opts: &["Në paralel", "Në seri", "Pa tokë", "Me LED"], correct: 1, why: "Në seri një llambë e djegur e ndërpret gjithë rrugën." },
        ],
    },
    // ---------------- 6 ----------------
    Phase {
        title: "Çelësat alternativë",
        sub: "Ndiz dritën nga dy ose më shumë vende",
        cards: &[
            Card {
                title: "Problemi",
                text: "Në korridor ose në shkallë dëshiron ta ndezësh dritën poshtë dhe ta fikësh lart. Me çelësa të thjeshtë kjo nuk bëhet. Për këtë ekziston çelësi alternativ.",
                key: "Dy vende → dy çelësa alternativë.",
            },
            Card {
                title: "Çelësi alternativ ka 3 kontakte",
                text: "Një kontakt i përbashkët dhe dy dalje. Çelësi e lidh kontaktin e përbashkët ose me daljen 1 ose me daljen 2. Mes dy çelësave shkojnë dy përçues që quhen korrierë.",
                key: "1 i përbashkët + 2 dalje.",
            },
            Card {
                title: "Si lidhet",
                text: "Faza → kontakti i përbashkët i çelësit A. Dy daljet e A → dy daljet e B (korrierët). Kontakti i përbashkët i B → llamba. Neutrali → direkt te llamba. Kur të dy çelësat janë në të njëjtin korrier, drita ndizet.",
                key: "Njësoj = ndezur, ndryshe = fikur.",
            },
            Card {
                title: "Tre ose më shumë vende",
                text: "Mes dy alternativëve vendos çelës kryqëzues (4 kontakte). Ai i kalon korrierët drejt ose i kryqëzon. Mund të vendosësh sa të duash kryqëzues. Në pallate përdoret edhe automati i shkallëve që e fik dritën vetë pas pak minutash.",
                key: "Alternativ – kryqëzues – … – alternativ.",
            },
        ],
        sim_hint: "Kliko çelësat A dhe B (dhe kryqëzuesin nëse e aktivizon). Vëre që cilido çelës e ndryshon gjendjen e dritës.",
        quiz: &[
            Q { q: "Për ta ndezur një dritë nga dy vende përdoren:", opts: &["Dy çelësa të thjeshtë", "Dy çelësa alternativë", "Një çelës serik", "Dy priza"], correct: 1, why: "Çelësat alternativë punojnë në çift." },
            Q { q: "Sa kontakte ka një çelës alternativ?", opts: &["2", "3", "4", "6"], correct: 1, why: "Një i përbashkët dhe dy dalje." },
            Q { q: "Dy përçuesit mes dy çelësave alternativë quhen:", opts: &["Neutralë", "Korrierë", "Tokë", "Faza kryesore"], correct: 1, why: "Korrierët (travelers) lidhin daljet e dy çelësave." },
            Q { q: "Për 3 ose më shumë vende shtohet:", opts: &["Çelës kryqëzues mes alternativëve", "Çelës serik", "Siguresë", "Prizë"], correct: 0, why: "Kryqëzuesi vendoset mes dy alternativëve." },
            Q { q: "Çelësi serik (i dyfishtë) shërben për:", opts: &["Ndezje nga dy vende", "Dy grupe dritash veç e veç nga një vend", "Rritje të fuqisë", "Fikje automatike"], correct: 1, why: "Ka dy butona për dy grupe dritash, p.sh. llusteri me dy grupe." },
            Q { q: "Te kontakti i përbashkët i çelësit të parë alternativ lidhet:", opts: &["Faza nga siguresa", "Neutrali", "Toka", "Asgjë"], correct: 0, why: "Faza hyn te kontakti i përbashkët i çelësit A." },
            Q { q: "Drita punon vetëm kur të dy çelësat janë \"lart\". Shkaku më i mundshëm:", opts: &["Llamba e prishur", "Një korrier është lidhur te kontakti i përbashkët", "Siguresa e vogël", "Mungon toka"], correct: 1, why: "Ky është gabimi më i shpeshtë te alternativët." },
            Q { q: "Në shkallët e pallatit, drita që fiket vetë pas pak minutash punon me:", opts: &["Automat shkallësh", "Çelës kryqëzues", "FID", "Termostat"], correct: 0, why: "Automati i shkallëve është një rele me kohë." },
        ],
    },
    // ---------------- 7 ----------------
    Phase {
        title: "Kabllot dhe siguresat",
        sub: "Pse 1.5 mm² me B10 dhe 2.5 mm² me B16",
        cards: &[
            Card {
                title: "Kablloja duhet të jetë aq e trashë sa rryma",
                text: "Sa më shumë amper, aq më e trashë duhet kablloja. Trashësia matet në mm² (seksioni i bakrit). Kablloja e hollë me shumë rrymë nxehet, izolimi shkrihet dhe mund të marrë zjarr.",
                key: "Më shumë amper → kabllo më e trashë.",
            },
            Card {
                title: "Siguresa mbron KABLLON",
                text: "Siguresa automatike zgjidhet sipas kabllos, jo sipas pajisjes. Detyra e saj është ta ndërpresë rrymën para se kablloja të nxehet tepër. Ajo hidhet ngadalë kur ka mbingarkesë dhe menjëherë kur ka qark të shkurtër.",
                key: "Siguresa = roja e kabllos.",
            },
            Card {
                title: "Çiftet që duhet t'i mbash mend",
                text: "Ndriçimi: kabllo 1.5 mm² me siguresë B10. Prizat dhe bojleri: 2.5 mm² me B16. Furrë njëfazore: 6 mm² me B32. Shkronja B është kurba, numri është amperët.",
                key: "1.5 → B10, 2.5 → B16, 6 → B32.",
            },
            Card {
                title: "Gabimi që djeg shtëpi",
                text: "Siguresa B16 hidhet shpesh dhe dikush e ndërron me B25. Tani kablloja 2.5 mm² mund të mbingarkohet pa u hedhur siguresa. Ajo nxehet brenda murit. Zgjidhja e duhur: ndaje ngarkesën në më shumë qarqe ose vendos kabllo më të trashë.",
                key: "Kurrë siguresë më e madhe se kablloja.",
            },
            Card {
                title: "Lidhjet e përçuesve",
                text: "Përdor lidhëse me levë (WAGO) ose kleme me vidë të shtrënguara mirë. Përdredhja me shirit izolues nuk lejohet: lirohet, nxehet dhe shkakton zjarr. Lidhja e lirshme është shkaku nr. 1 i zjarreve elektrike.",
                key: "WAGO po, përdredhje jo.",
            },
        ],
        sim_hint: "Zgjidh fuqinë e pajisjeve, kabllon dhe siguresën. Shiko kur kombinimi është i sigurt dhe kur kablloja rrezikon të marrë zjarr.",
        quiz: &[
            Q { q: "Siguresa automatike mbron kryesisht:", opts: &["Njeriun", "Kabllon", "Llambën", "Njehsorin"], correct: 1, why: "Ajo e ndërpret rrymën para se kablloja të nxehet tepër." },
            Q { q: "Për ndriçim përdoret zakonisht:", opts: &["1.5 mm² me B10", "0.5 mm² me B16", "10 mm² me B10", "2.5 mm² me B32"], correct: 0, why: "Ndriçimi: 1.5 mm² me B10." },
            Q { q: "Për priza përdoret zakonisht:", opts: &["1.5 mm² me B25", "2.5 mm² me B16", "1 mm² me B16", "6 mm² me B6"], correct: 1, why: "Prizat: 2.5 mm² me B16." },
            Q { q: "Siguresa B16 hidhet shpesh. Zgjidhja e duhur:", opts: &["Ta ndërrosh me B25", "Ta ndash ngarkesën në më shumë qarqe", "Ta lidhësh me tel", "Ta mbash poshtë"], correct: 1, why: "Siguresa më e madhe e lë kabllon pa mbrojtje." },
            Q { q: "\"B16\" do të thotë:", opts: &["Kurba B, 16 amper", "16 volt", "16 priza", "Seksioni 16 mm²"], correct: 0, why: "Shkronja = kurba, numri = rryma nominale." },
            Q { q: "Lidhja me përdredhje dhe shirit izolues është:", opts: &["E mirë", "E palejueshme – lirohet dhe nxehet", "E detyrueshme", "Vetëm për neutralin"], correct: 1, why: "Përdor lidhëse WAGO ose kleme me vidë." },
            Q { q: "Për kabllo shumë të gjata (p.sh. 40 m deri te garazhi) duhet kabllo:", opts: &["Më e hollë", "Më e trashë", "E njëjta", "Pa izolim"], correct: 1, why: "Në kabllo të gjata humbet tension; kablloja më e trashë e zvogëlon humbjen." },
            Q { q: "Siguresa hidhet menjëherë sapo e ngre. Shkaku më i mundshëm:", opts: &["Mbingarkesë e lehtë", "Qark i shkurtër", "Tension i ulët", "Llamba LED"], correct: 1, why: "Hedhja menjëherë = qark i shkurtër. Hedhja pas pak = mbingarkesë." },
        ],
    },
    // ---------------- 8 ----------------
    Phase {
        title: "FID-i dhe siguria",
        sub: "Mbrojtja që të shpëton jetën",
        cards: &[
            Card {
                title: "Sa rrymë është e rrezikshme për njeriun?",
                text: "Rreth 1 mA e ndien. Rreth 10 mA muskujt ngërçohen dhe nuk e lëshon dot telin. Rreth 30 mA bëhet e rrezikshme. Mbi 50 mA zemra mund të ndalet. Siguresa 16 A nuk e vëren fare rrymën që kalon nëpër trup.",
                key: "30 mA = kufiri i rrezikut.",
            },
            Card {
                title: "FID-i (RCD) krahason dy rryma",
                text: "Sa rrymë shkon nëpër fazë, aq duhet të kthehet nëpër neutral. Nëse mungojnë më shumë se 30 mA, ato po ikin diku tjetër, ndoshta nëpër një njeri. FID-i e ndërpret rrymën brenda rreth 30 milisekondave.",
                key: "FID-i mbron NJERIUN.",
            },
            Card {
                title: "Toka + FID = mbrojtje e plotë",
                text: "Toka i jep rrymës së defektit një rrugë të lehtë, kështu që mbrojtja hidhet para se dikush ta prekë pajisjen. FID-i shpëton edhe kur nuk ka tokë. Bashkë janë mbrojtja më e mirë.",
                key: "Toka + FID.",
            },
            Card {
                title: "Testo FID-in",
                text: "Në FID ka një buton T (Test). Shtype çdo disa muaj: duhet të hidhet menjëherë. Nëse nuk hidhet, FID-i është i prishur dhe nuk të mbron më.",
                key: "Butoni T çdo disa muaj.",
            },
            Card {
                title: "Nëse dikë e kap rryma",
                text: "Mos e prek me duar. Ndërprite rrymën: ule siguresën ose çelësin kryesor. Nëse s'mundesh, largoje me diçka të thatë që nuk përçon (dru, plastikë). Thirr 112. Edhe nëse duket mirë, duhet ta shohë mjeku.",
                key: "Së pari ndërprite rrymën, pastaj 112.",
            },
        ],
        sim_hint: "Ndrysho kushtet te lavatriçja: toka, FID-i, defekti dhe prekja. Shiko kur je i sigurt dhe kur jo.",
        quiz: &[
            Q { q: "FID-i (RCD) 30 mA mbron kryesisht:", opts: &["Kabllon", "Njeriun nga goditja elektrike", "Llambat", "TV-në nga rrufeja"], correct: 1, why: "Ai hidhet kur rryma ikën nëpër tokë, p.sh. nëpër një njeri." },
            Q { q: "Si e kupton FID-i që ka problem?", opts: &["Mat temperaturën", "Krahason rrymën që shkon në L me atë që kthehet në N", "Mat tensionin", "Numëron pajisjet"], correct: 1, why: "Diferenca mes L dhe N = rrymë që po ikën diku tjetër." },
            Q { q: "Butoni T në FID shërben për:", opts: &["Ta fikur dritën", "Ta testuar që FID-i punon", "Ta rritur fuqinë", "Ta resetuar njehsorin"], correct: 1, why: "Shtype çdo disa muaj; duhet të hidhet." },
            Q { q: "Sa shpesh rekomandohet testi i FID-it?", opts: &["Asnjëherë", "Çdo disa muaj", "Çdo 20 vjet", "10 herë në ditë"], correct: 1, why: "Çdo disa muaj mjafton." },
            Q { q: "Nëse dikë e ka kapur rryma, gjëja e parë:", opts: &["Ta tërheqësh me dorë", "Ta ndërpresësh rrymën", "Ta lagësh me ujë", "Të presësh"], correct: 1, why: "Përndryshe mund të të kapë edhe ty." },
            Q { q: "Testeri-kaçavidë me llambë:", opts: &["Është mjet i sigurt për të vendosur që s'ka rrymë", "Është vetëm orientues – për siguri përdor tester me dy pola ose multimetër", "Mat amperët", "Mat kWh"], correct: 1, why: "Ai mund të gënjejë në të dy drejtimet." },
            Q { q: "Lavatriçja pa tokë dhe me izolim të prishur:", opts: &["Është e sigurt", "Trupi i saj mund të ketë 230 V – rrezik", "Punon më mirë", "Harxhon më pak"], correct: 1, why: "Pa tokë, rryma e defektit nuk ka ku të ikë derisa dikush ta prekë." },
            Q { q: "Rregulla e parë para çdo pune me rrymë:", opts: &["Shkëpute rrymën dhe kontrollo që s'ka tension", "Vish orën", "Ndiz dritën", "Hap dritaren"], correct: 0, why: "Shkëpute, siguroje, kontrolloje – gjithmonë." },
        ],
    },
];

// ------------------------------------------------ hyrja e çdo faze

pub struct Intro {
    pub goals: &'static [&'static str],
    pub before: &'static str,
    pub why: &'static str,
    pub devices: &'static [&'static str],
    pub minutes: u32,
}

pub const INTROS: &[Intro] = &[
    Intro {
        goals: &[
            "Çfarë janë tensioni (volt), rryma (amper) dhe rezistenca (ohm)",
            "Si t'i kuptosh me shembullin e ujit në gyp",
            "Formula e parë: I = U / R",
        ],
        before: "Asgjë. Kjo është pika e nisjes.",
        why: "Çdo gjë tjetër në elektrikë – siguresat, kabllot, rreziku për njeriun – shpjegohet me këto tre madhësi. Pa to, rregullat duken si për t'u mësuar përmendsh; me to, ato bëhen logjike.",
        devices: &[],
        minutes: 15,
    },
    Intro {
        goals: &[
            "Çfarë është fuqia (vat) dhe si gjendet rryma nga vatët e pajisjes",
            "Sa mban një prizë me siguresë 16 A",
            "Si llogaritet energjia në kWh dhe fatura",
        ],
        before: "Faza 1: tensioni, rryma dhe rezistenca.",
        why: "Kur di sa amper tërheq çdo pajisje, kupton pse hidhet siguresa, cila kabllo të duhet dhe ku shkon fatura e rrymës.",
        devices: &["ledbulb", "schuko"],
        minutes: 15,
    },
    Intro {
        goals: &[
            "Tre përçuesit e çdo prize: faza, neutrali dhe toka",
            "Ngjyrat standarde dhe pse nuk duhet t'u besosh në shtëpitë e vjetra",
            "Si gjendet faza me matje",
        ],
        before: "Fazat 1 dhe 2.",
        why: "Kjo është baza e sigurisë: duhet ta dish cili përçues është i rrezikshëm dhe si e mbron toka njeriun kur prishet një pajisje.",
        devices: &["nym3x15", "schuko", "flushbox"],
        minutes: 20,
    },
    Intro {
        goals: &[
            "Si funksionon qarku i dritës: siguresë → çelës → llambë → neutral",
            "Rregulli i artë: çelësi ndërpret fazën",
            "Çfarë ka brenda kutisë së çelësit dhe të llambës",
        ],
        before: "Faza 3: faza, neutrali dhe toka.",
        why: "Ky është instalimi më i shpeshtë në çdo shtëpi. Në Simulator do ta lidhësh vetë menjëherë pas kësaj faze.",
        devices: &["wallswitch", "ledbulb", "wago", "jbox"],
        minutes: 20,
    },
    Intro {
        goals: &[
            "Lidhja në seri dhe në paralel",
            "Pse të gjitha prizat dhe llambat në shtëpi lidhen në paralel",
            "Pse mblidhen rrymat dhe hidhet siguresa",
        ],
        before: "Faza 4: qarku i llambës.",
        why: "Kur e kupton paralelin, kupton pse një qark me shumë pajisje e mbingarkon kabllon – dhe pse elektricistët i ndajnë pajisjet në qarqe të veçanta.",
        devices: &["schuko", "mcb"],
        minutes: 15,
    },
    Intro {
        goals: &[
            "Çelësi alternativ: drita nga dy vende",
            "Çelësi kryqëzues: tre ose më shumë vende",
            "Gabimi më i shpeshtë dhe si gjendet",
        ],
        before: "Faza 4: qarku i llambës.",
        why: "Korridoret, shkallët dhe dhomat e gjumit kanë pothuajse gjithmonë dritë nga dy vende. Është një nga lidhjet që gabohen më shpesh.",
        devices: &["wallswitch", "jbox", "wago"],
        minutes: 20,
    },
    Intro {
        goals: &[
            "Pse kablloja duhet të jetë aq e trashë sa rryma",
            "Çiftet kabllo + siguresë: 1,5 mm² → B10, 2,5 mm² → B16",
            "Pse siguresa mbron kabllon dhe si lidhen përçuesit saktë",
        ],
        before: "Fazat 2 dhe 5: fuqia dhe paraleli.",
        why: "Këtu ndodhin gabimet që shkaktojnë zjarre: siguresë më e madhe se kablloja dhe lidhje të lirshme.",
        devices: &["nym3x15", "nym3x25", "nym5x25", "h07vk", "mcb", "mainswitch"],
        minutes: 25,
    },
    Intro {
        goals: &[
            "Sa rrymë është e rrezikshme për njeriun",
            "Si funksionon FID-i (30 mA) dhe pse toka + FID janë mbrojtja e plotë",
            "Çfarë bën kur dikë e kap rryma",
        ],
        before: "Fazat 3 dhe 7.",
        why: "Kjo fazë ka të bëjë drejtpërdrejt me jetën. FID-i është pajisja e vetme në tabelë që mbron njerëzit.",
        devices: &["rcd", "rcbo", "spd"],
        minutes: 20,
    },
];
