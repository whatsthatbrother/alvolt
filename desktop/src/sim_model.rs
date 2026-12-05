// Modeli elektrik: elementet, terminalet, përçuesit dhe vlerësimi i qarkut.

use eframe::egui::{Pos2, Vec2, pos2, vec2};

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Kind {
    Panel,
    JBox,
    Switch,
    Lamp,
    Socket,
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum WireColor {
    L,
    N,
    PE,
}

impl WireColor {
    pub fn name(self) -> &'static str {
        match self {
            WireColor::L => "kafe (L – faza)",
            WireColor::N => "blu (N – neutrali)",
            WireColor::PE => "verdhë-jeshile (PE – toka)",
        }
    }
}

#[derive(Clone)]
pub struct Comp {
    pub kind: Kind,
    pub pos: Pos2,
    pub label: String,
    pub closed: bool, // vetëm për çelësin
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub struct Term {
    pub comp: usize,
    pub t: usize,
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub struct Wire {
    pub a: Term,
    pub b: Term,
    pub color: WireColor,
}

pub fn size(kind: Kind) -> Vec2 {
    match kind {
        Kind::Panel => vec2(130.0, 96.0),
        Kind::JBox => vec2(150.0, 54.0),
        Kind::Switch => vec2(62.0, 62.0),
        Kind::Lamp => vec2(70.0, 62.0),
        Kind::Socket => vec2(70.0, 62.0),
    }
}

pub fn term_names(kind: Kind) -> &'static [&'static str] {
    match kind {
        Kind::Panel => &["L", "N", "PE"],
        Kind::JBox => &["1", "2", "3", "4", "5"],
        Kind::Switch => &["L", "1"],
        Kind::Lamp => &["L", "N", "PE"],
        Kind::Socket => &["L", "N", "PE"],
    }
}

/// Pozicioni i terminalit në koordinatat e dhomës (poshtë elementit).
pub fn term_pos(c: &Comp, t: usize) -> Pos2 {
    let n = term_names(c.kind).len();
    let s = size(c.kind);
    let gap = if c.kind == Kind::JBox { 28.0 } else { 26.0 };
    let x0 = c.pos.x - gap * (n as f32 - 1.0) / 2.0;
    pos2(x0 + gap * t as f32, c.pos.y + s.y / 2.0 + 14.0)
}

// ------------------------------------------------ union-find

struct Uf(Vec<usize>);
impl Uf {
    fn new(n: usize) -> Self {
        Uf((0..n).collect())
    }
    fn find(&mut self, x: usize) -> usize {
        let mut r = x;
        while self.0[r] != r {
            r = self.0[r];
        }
        let mut y = x;
        while self.0[y] != r {
            let nx = self.0[y];
            self.0[y] = r;
            y = nx;
        }
        r
    }
    fn union(&mut self, a: usize, b: usize) {
        let (ra, rb) = (self.find(a), self.find(b));
        if ra != rb {
            self.0[ra] = rb;
        }
    }
}

pub struct Circuit<'a> {
    pub comps: &'a [Comp],
    pub wires: &'a [Wire],
}

pub struct Nets {
    uf: Uf,
    base: Vec<usize>,
    pub src: [usize; 3], // L, N, PE të tabelës
}

impl Nets {
    pub fn node(&self, t: Term) -> usize {
        self.base[t.comp] + t.t
    }
    pub fn net(&mut self, n: usize) -> usize {
        self.uf.find(n)
    }
    pub fn term(&mut self, c: usize, t: usize) -> usize {
        let n = self.base[c] + t;
        self.uf.find(n)
    }
    pub fn src_net(&mut self, k: usize) -> usize {
        let s = self.src[k];
        self.uf.find(s)
    }
}

impl<'a> Circuit<'a> {
    /// Ndërton rrjetat. `closed(i)` tregon nëse çelësi i është i mbyllur.
    pub fn nets(&self, closed: &dyn Fn(usize) -> bool) -> Nets {
        let mut base = Vec::with_capacity(self.comps.len());
        let mut n = 0;
        for c in self.comps {
            base.push(n);
            n += term_names(c.kind).len();
        }
        let mut uf = Uf::new(n.max(1));
        for w in self.wires {
            uf.union(base[w.a.comp] + w.a.t, base[w.b.comp] + w.b.t);
        }
        for (i, c) in self.comps.iter().enumerate() {
            if c.kind == Kind::Switch && closed(i) {
                uf.union(base[i], base[i] + 1);
            }
        }
        let p = self.comps.iter().position(|c| c.kind == Kind::Panel).unwrap_or(0);
        let src = [base[p], base[p] + 1, base[p] + 2];
        Nets { uf, base, src }
    }

    pub fn live(&self) -> Nets {
        self.nets(&|i| self.comps[i].closed)
    }
}

/// Gjendja e një llambe/prize me çelësat në pozicionin aktual.
pub fn lamp_lit(nets: &mut Nets, c: usize) -> bool {
    let (l, n) = (nets.term(c, 0), nets.term(c, 1));
    let (sl, sn) = (nets.src_net(0), nets.src_net(1));
    l != n && ((l == sl && n == sn) || (l == sn && n == sl))
}

pub fn has_pe(nets: &mut Nets, c: usize) -> bool {
    let pe = nets.term(c, 2);
    pe == nets.src_net(2)
}

pub fn short(nets: &mut Nets) -> bool {
    let (l, n, pe) = (nets.src_net(0), nets.src_net(1), nets.src_net(2));
    l == n || l == pe
}

// ------------------------------------------------ kontrolli

#[derive(Clone, Copy, PartialEq)]
pub enum Sev {
    Ok,
    Warn,
    Err,
}

pub struct Finding {
    pub sev: Sev,
    pub text: String,
}

#[derive(Clone, Copy)]
pub enum Goal {
    LampOn(usize),
    LampSwitched(usize, usize),
    SocketOk(usize),
}

pub struct Report {
    pub items: Vec<Finding>,
    pub passed: bool,
    pub stars: u8,
}

pub fn check(comps: &[Comp], wires: &[Wire], goals: &[Goal]) -> Report {
    let circ = Circuit { comps, wires };
    let mut items = Vec::new();
    let mut errors = 0;
    let mut warn_kinds = 0;
    let lbl = |i: usize| comps[i].label.clone();

    // 1. qark i shkurtër me të gjithë çelësat e mbyllur dhe të hapur
    let mut all_closed = circ.nets(&|_| true);
    let mut all_open = circ.nets(&|_| false);
    if short(&mut all_closed) || short(&mut all_open) {
        errors += 1;
        items.push(Finding { sev: Sev::Err, text: "Qark i shkurtër: faza (L) është e lidhur drejtpërdrejt me neutralin ose me tokën. Siguresa do të hidhej menjëherë.".into() });
    }
    if all_closed.src_net(1) == all_closed.src_net(2) {
        errors += 1;
        items.push(Finding { sev: Sev::Err, text: "Neutrali (N) dhe toka (PE) janë bashkuar pas tabelës. Kjo nuk lejohet: FID-i do të hidhej dhe toka mund të marrë rrymë.".into() });
    }

    // 2. qëllimet
    for g in goals {
        match *g {
            Goal::LampOn(l) => {
                let mut nets = circ.nets(&|_| true);
                if lamp_lit(&mut nets, l) {
                    items.push(Finding { sev: Sev::Ok, text: format!("{} ndizet.", lbl(l)) });
                    if nets.term(l, 1) == nets.src_net(0) {
                        warn_kinds += 1;
                        items.push(Finding { sev: Sev::Warn, text: format!("{}: faza dhe neutrali janë ndërruar te llamba. Faza duhet te terminali L (kontakti në qendër të bishtit).", lbl(l)) });
                    }
                } else {
                    errors += 1;
                    items.push(Finding { sev: Sev::Err, text: format!("{} nuk ndizet: i duhet faza (L) te terminali L dhe neutrali (N) te terminali N.", lbl(l)) });
                }
            }
            Goal::LampSwitched(l, s) => {
                let mut on = circ.nets(&|i| i == s || comps[i].kind != Kind::Switch);
                let mut off = circ.nets(&|i| i != s && comps[i].kind == Kind::Switch);
                let lit_on = lamp_lit(&mut on, l);
                let lit_off = lamp_lit(&mut off, l);
                if lit_on && !lit_off {
                    let sl = off.src_net(0);
                    let live_when_off = off.term(l, 0) == sl || off.term(l, 1) == sl;
                    if live_when_off {
                        errors += 1;
                        items.push(Finding { sev: Sev::Err, text: format!("{}: çelësi ndërpret NEUTRALIN. Kur drita fiket, llamba ka ende fazë – rrezik për këdo që e ndërron. Çelësi duhet të ndërpresë fazën.", lbl(l)) });
                    } else {
                        items.push(Finding { sev: Sev::Ok, text: format!("{} ndizet dhe fiket me {}, dhe çelësi ndërpret fazën.", lbl(l), lbl(s)) });
                    }
                    if on.term(l, 1) == on.src_net(0) {
                        warn_kinds += 1;
                        items.push(Finding { sev: Sev::Warn, text: format!("{}: faza dhe neutrali janë ndërruar te llamba.", lbl(l)) });
                    }
                } else if lit_on && lit_off {
                    errors += 1;
                    items.push(Finding { sev: Sev::Err, text: format!("{} ndizet, por nuk kalon nga {} – çelësi nuk e kontrollon.", lbl(l), lbl(s)) });
                } else {
                    errors += 1;
                    items.push(Finding { sev: Sev::Err, text: format!("{} nuk ndizet as kur {} është i ndezur.", lbl(l), lbl(s)) });
                }
            }
            Goal::SocketOk(p) => {
                let mut nets = circ.nets(&|_| true);
                if lamp_lit(&mut nets, p) {
                    items.push(Finding { sev: Sev::Ok, text: format!("{} ka 230 V.", lbl(p)) });
                } else {
                    errors += 1;
                    items.push(Finding { sev: Sev::Err, text: format!("{} nuk ka rrymë: i duhen L dhe N.", lbl(p)) });
                }
            }
        }
    }

    // 3. toka te çdo llambë dhe prizë
    let mut nets = circ.nets(&|_| true);
    for (i, c) in comps.iter().enumerate() {
        if matches!(c.kind, Kind::Lamp | Kind::Socket) {
            if has_pe(&mut nets, i) {
                items.push(Finding { sev: Sev::Ok, text: format!("{} ka tokë (PE).", lbl(i)) });
            } else {
                errors += 1;
                items.push(Finding { sev: Sev::Err, text: format!("{} nuk ka tokë (PE). Nëse prishet izolimi, trupi metalik merr 230 V.", lbl(i)) });
            }
        }
    }

    // 4. ngjyrat dhe telat pa lidhje
    let mut bad_color = 0;
    let mut dangling = 0;
    let (sl, sn, spe) = (nets.src_net(0), nets.src_net(1), nets.src_net(2));
    for w in wires {
        let na = nets.node(w.a);
        let net = nets.net(na);
        let expected = if net == sl {
            Some(WireColor::L)
        } else if net == sn {
            Some(WireColor::N)
        } else if net == spe {
            Some(WireColor::PE)
        } else {
            None
        };
        match expected {
            Some(e) if e != w.color => bad_color += 1,
            None => dangling += 1,
            _ => {}
        }
    }
    if bad_color > 0 {
        warn_kinds += 1;
        items.push(Finding { sev: Sev::Warn, text: format!("{bad_color} përçues kanë ngjyrë të gabuar. Rregulli: faza kafe, neutrali blu, toka verdhë-jeshile. Ngjyrat e gabuara mashtrojnë elektricistin e ardhshëm.") });
    } else if !wires.is_empty() {
        items.push(Finding { sev: Sev::Ok, text: "Ngjyrat e përçuesve janë të sakta.".into() });
    }
    if dangling > 0 {
        warn_kinds += 1;
        items.push(Finding { sev: Sev::Warn, text: format!("{dangling} përçues nuk lidhen me tabelën (tela të tepërt ose të harruar).") });
    }

    let passed = errors == 0;
    let stars = if passed { 3u8.saturating_sub(warn_kinds.min(2)) } else { 0 };
    items.sort_by_key(|f| match f.sev {
        Sev::Err => 0,
        Sev::Warn => 1,
        Sev::Ok => 2,
    });
    Report { items, passed, stars }
}
