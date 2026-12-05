// Misionet e fazës 1 dhe plani i 10 fazave.

use crate::sim_model::{Comp, Goal, Kind, Term, Wire, WireColor};
use eframe::egui::pos2;

pub struct RoadPhase {
    pub title: &'static str,
    pub sub: &'static str,
}

pub const ROADMAP: [RoadPhase; 10] = [
    RoadPhase { title: "Lidhja e parë", sub: "Tërhiq L, N dhe PE, ngre siguresën dhe testo" },
    RoadPhase { title: "Vendosja e elementeve", sub: "Priza, çelësa dhe drita: ku dhe në çfarë lartësie" },
    RoadPhase { title: "Kabllot", sub: "Lloji, seksioni, gjatësia dhe kostoja" },
    RoadPhase { title: "Tabela elektrike", sub: "Siguresat B10/B16, qarqet dhe etiketimi" },
    RoadPhase { title: "FID dhe mbrojtja", sub: "FID 30 mA, RCBO, SPD dhe defektet" },
    RoadPhase { title: "Çelësat e avancuar", sub: "Alternativ, kryqëzues, serik, rele" },
    RoadPhase { title: "Pajisjet dhe ngarkesa", sub: "Bojleri, lavatriçja, klima, mbingarkesa" },
    RoadPhase { title: "Shtëpia e plotë", sub: "Shumë dhoma, kuzhina dhe banjo" },
    RoadPhase { title: "Trefazorja", sub: "400 V, furra dhe balancimi i fazave" },
    RoadPhase { title: "Defektet dhe provimi", sub: "Gjej defektet me multimetër – provimi final" },
];

pub struct Mission {
    pub title: &'static str,
    pub brief: &'static str,
    pub steps: &'static [&'static str],
    pub tip: &'static str,
    pub breaker: &'static str,
    pub comps: Vec<Comp>,
    pub wires: Vec<Wire>,
    pub goals: Vec<Goal>,
}

fn c(kind: Kind, x: f32, y: f32, label: &str) -> Comp {
    Comp { kind, pos: pos2(x, y), label: label.into(), closed: false }
}

fn w(a: (usize, usize), b: (usize, usize), color: WireColor) -> Wire {
    Wire { a: Term { comp: a.0, t: a.1 }, b: Term { comp: b.0, t: b.1 }, color }
}

pub fn missions() -> Vec<Mission> {
    use Kind::*;
    use WireColor::*;
    vec![
        Mission {
            title: "1. Llamba e parë",
            brief: "Lidhe llambën direkt me tabelën, pa çelës. Kështu kupton bazën: faza shkon te llamba, neutrali kthehet, toka mbron.",
            steps: &[
                "Zgjidh përçuesin KAFE (L) dhe lidh L të tabelës me L të llambës.",
                "Zgjidh BLU (N) dhe lidh N të tabelës me N të llambës.",
                "Zgjidh VERDHË-JESHILE (PE) dhe lidh PE me PE.",
                "Kliko \"Ngre siguresën\" – llamba duhet të ndizet.",
                "Kliko \"Kontrollo instalimin\".",
            ],
            tip: "Kliko një terminal (rrethi i vogël), pastaj terminalin tjetër – përçuesi vizatohet vetë.",
            breaker: "B10",
            comps: vec![c(Panel, 150.0, 300.0, "Tabela"), c(Lamp, 600.0, 300.0, "Llamba")],
            wires: vec![],
            goals: vec![Goal::LampOn(1)],
        },
        Mission {
            title: "2. Shto çelësin",
            brief: "Tani drita duhet të ndizet dhe të fiket me çelës. Përdor kutinë shpërndarëse (WAGO) afër tavanit, si në një instalim të vërtetë.",
            steps: &[
                "Tabela → kutia: L në një WAGO, N në një tjetër, PE në një të tretë.",
                "Nga WAGO e fazës → terminali L i çelësit.",
                "Nga terminali 1 i çelësit → një WAGO e lirë (faza e kthyer) → L e llambës.",
                "N dhe PE nga kutia direkt te llamba.",
                "Ngre siguresën, kliko çelësin për ta ndezur/fikur, pastaj kontrollo.",
            ],
            tip: "Rregulli i artë: çelësi ndërpret FAZËN. Neutrali nuk kalon kurrë nga çelësi.",
            breaker: "B10",
            comps: vec![
                c(Panel, 140.0, 200.0, "Tabela"),
                c(JBox, 520.0, 110.0, "Kutia"),
                c(Switch, 200.0, 500.0, "Çelësi"),
                c(Lamp, 560.0, 340.0, "Llamba"),
            ],
            wires: vec![],
            goals: vec![Goal::LampSwitched(3, 2)],
        },
        Mission {
            title: "3. Prizat",
            brief: "Lidh dy priza nga kutia shpërndarëse. Prizat nuk kanë çelës: kanë rrymë gjithmonë, dhe patjetër tokë.",
            steps: &[
                "Tabela → kutia: L, N dhe PE në tri WAGO të ndryshme.",
                "Nga secila WAGO tërhiq përçuesin e vet te secila prizë (L→L, N→N, PE→PE).",
                "Ngre siguresën: dritat e testimit në priza duhet të jenë jeshile.",
                "Kontrollo instalimin.",
            ],
            tip: "Prizat lidhen në paralel: secila merr 230 V të plota.",
            breaker: "B16",
            comps: vec![
                c(Panel, 140.0, 200.0, "Tabela"),
                c(JBox, 520.0, 110.0, "Kutia"),
                c(Socket, 320.0, 500.0, "Priza 1"),
                c(Socket, 760.0, 500.0, "Priza 2"),
            ],
            wires: vec![],
            goals: vec![Goal::SocketOk(2), Goal::SocketOk(3)],
        },
        Mission {
            title: "4. Dhoma e plotë",
            brief: "Një dhomë e vërtetë: një çelës që ndez dy llamba, dhe tri priza. Gjithçka nga një kuti shpërndarëse.",
            steps: &[
                "Tabela → kutia (L, N, PE).",
                "Faza → çelësi; nga çelësi faza e kthyer → WAGO → të dyja llambat.",
                "N dhe PE nga kutia te të dyja llambat.",
                "L, N dhe PE nga kutia te të tri prizat.",
                "Testo me siguresë lart, ndiz/fik çelësin, pastaj kontrollo.",
            ],
            tip: "Në një shtëpi të vërtetë dritat dhe prizat janë në qarqe të ndara (B10 dhe B16). Këtë e bëjmë në fazën 4 – Tabela elektrike.",
            breaker: "B16",
            comps: vec![
                c(Panel, 130.0, 170.0, "Tabela"),
                c(JBox, 500.0, 95.0, "Kutia"),
                c(Switch, 190.0, 500.0, "Çelësi"),
                c(Lamp, 380.0, 300.0, "Llamba 1"),
                c(Lamp, 700.0, 300.0, "Llamba 2"),
                c(Socket, 430.0, 520.0, "Priza 1"),
                c(Socket, 640.0, 520.0, "Priza 2"),
                c(Socket, 860.0, 400.0, "Priza 3"),
            ],
            wires: vec![],
            goals: vec![Goal::LampSwitched(3, 2), Goal::LampSwitched(4, 2), Goal::SocketOk(5), Goal::SocketOk(6), Goal::SocketOk(7)],
        },
        Mission {
            title: "5. Gjej gabimet",
            brief: "Dikush e ka instaluar këtë dhomë keq. Ka tre gabime të rrezikshme. Gjeji, fshiji përçuesit e gabuar dhe lidhi saktë.",
            steps: &[
                "Fillimisht kliko \"Kontrollo instalimin\" për të parë çfarë nuk shkon.",
                "Ule siguresën para se të prekësh diçka!",
                "Me mjetin \"Fshi\" kliko mbi përçuesit e gabuar.",
                "Lidhi saktë dhe kontrollo sërish.",
            ],
            tip: "Elektricisti i mirë nuk u beson ngjyrave – e kontrollon çdo lidhje.",
            breaker: "B16",
            comps: vec![
                c(Panel, 140.0, 200.0, "Tabela"),
                c(JBox, 520.0, 110.0, "Kutia"),
                c(Switch, 200.0, 500.0, "Çelësi"),
                c(Lamp, 520.0, 330.0, "Llamba"),
                c(Socket, 800.0, 500.0, "Priza"),
            ],
            wires: vec![
                w((0, 0), (1, 0), L),
                w((0, 1), (1, 1), N),
                w((0, 2), (1, 2), PE),
                // gabimi 1: çelësi në neutral
                w((1, 0), (3, 0), L),
                w((3, 1), (2, 1), N),
                w((2, 0), (1, 1), N),
                w((1, 2), (3, 2), PE),
                // gabimi 2 dhe 3: priza pa tokë dhe neutral me ngjyrë të gabuar
                w((1, 0), (4, 0), L),
                w((1, 1), (4, 1), L),
            ],
            goals: vec![Goal::LampSwitched(3, 2), Goal::SocketOk(4)],
        },
    ]
}
