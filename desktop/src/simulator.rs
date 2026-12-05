// Simulatori: dhoma ku tërheq përçuesit, ngre siguresën dhe e kontrollon instalimin.

use crate::sim_missions::{Mission, ROADMAP, missions};
use crate::sim_model::*;
use crate::theme::*;
use crate::{Nav, bold, chip_button};
use eframe::egui::{self, Align, Align2, Color32, CornerRadius, FontId, Layout, Margin, Pos2, Rect, RichText, Sense, Stroke, StrokeKind, Vec2, pos2, vec2};

const WORLD: Vec2 = Vec2::new(1000.0, 640.0);

/// Pajisja e simulatorit → faqja e saj në katalog.
pub fn catalog_id(kind: Kind) -> &'static str {
    match kind {
        Kind::Panel => "mcb",
        Kind::JBox => "jbox",
        Kind::Switch => "wallswitch",
        Kind::Lamp => "ledbulb",
        Kind::Socket => "schuko",
    }
}

fn kind_name(kind: Kind) -> &'static str {
    match kind {
        Kind::Panel => "Tabela me siguresë automatike",
        Kind::JBox => "Kutia shpërndarëse me lidhëse WAGO",
        Kind::Switch => "Çelës i thjeshtë",
        Kind::Lamp => "Llambë LED E27",
        Kind::Socket => "Prizë Schuko",
    }
}

// ------------------------------------------------ redaktori

#[derive(Clone, Copy, PartialEq)]
enum Tool {
    Wire,
    Delete,
}

struct Editor {
    idx: usize,
    comps: Vec<Comp>,
    wires: Vec<Wire>,
    undo: Vec<Vec<Wire>>,
    color: WireColor,
    tool: Tool,
    pending: Option<Term>,
    power: bool,
    tripped: bool,
    toast: Option<(String, Color32, f64)>,
    report: Option<Report>,
    breaker: &'static str,
}

impl Editor {
    fn new(idx: usize, m: &Mission) -> Self {
        Editor {
            idx,
            comps: m.comps.clone(),
            wires: m.wires.clone(),
            undo: Vec::new(),
            color: WireColor::L,
            tool: Tool::Wire,
            pending: None,
            power: false,
            tripped: false,
            toast: None,
            report: None,
            breaker: m.breaker,
        }
    }
    fn say(&mut self, ui: &egui::Ui, msg: &str, col: Color32) {
        let t = ui.input(|i| i.time);
        self.toast = Some((msg.to_string(), col, t));
    }
    fn edit(&mut self) {
        self.undo.push(self.wires.clone());
        self.report = None;
    }
    fn power_check(&mut self, ui: &egui::Ui) {
        if !self.power {
            return;
        }
        let c = Circuit { comps: &self.comps, wires: &self.wires };
        let mut nets = c.live();
        if short(&mut nets) {
            self.power = false;
            self.tripped = true;
            self.say(ui, "Qark i shkurtër! Siguresa u hodh. Faza prek neutralin ose tokën.", RED);
        }
    }
}

// ------------------------------------------------ Simulatori

enum Screen {
    Home,
    Edit(Editor),
}

pub struct Simulator {
    pub missions: Vec<Mission>,
    pub stars: Vec<u8>,
    screen: Screen,
    pub dirty: bool,
}

impl Simulator {
    pub fn new(saved: &[u8]) -> Self {
        let m = missions();
        let mut stars = vec![0u8; m.len()];
        for (i, s) in saved.iter().enumerate().take(stars.len()) {
            stars[i] = *s;
        }
        Simulator { missions: m, stars, screen: Screen::Home, dirty: false }
    }
    fn unlocked(&self, i: usize) -> bool {
        i == 0 || self.stars[i - 1] > 0
    }
    pub fn total_stars(&self) -> u32 {
        self.stars.iter().map(|s| *s as u32).sum()
    }
    pub fn open_mission(&mut self, i: usize) {
        if i < self.missions.len() && self.unlocked(i) {
            self.screen = Screen::Edit(Editor::new(i, &self.missions[i]));
        }
    }
    pub fn editing(&self) -> bool {
        matches!(self.screen, Screen::Edit(_))
    }

    pub fn show(&mut self, ui: &mut egui::Ui, nav: &mut Option<Nav>) {
        let mut go_home = false;
        if let Screen::Edit(ed) = &self.screen {
            let title = self.missions[ed.idx].title;
            ui.horizontal(|ui| {
                if ui.add(egui::Button::new(RichText::new("←  Misionet").size(14.0))).clicked() {
                    go_home = true;
                }
                ui.add_space(8.0);
                ui.label(bold("Faza 1 · Lidhja e parë", 15.0).color(ACCENT));
                ui.label(RichText::new("·").color(MUTED2));
                ui.label(RichText::new(title).size(15.0).color(MUTED));
                ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                    ui.label(RichText::new("F1 mbi një pajisje = shpjegimi i saj").size(13.0).color(MUTED2));
                });
            });
            ui.add_space(8.0);
        }
        if go_home {
            self.screen = Screen::Home;
            return;
        }
        let mut open: Option<usize> = None;
        let mut finished: Option<(usize, u8)> = None;
        match &mut self.screen {
            Screen::Home => open = home(ui, &self.missions, &self.stars),
            Screen::Edit(ed) => {
                if let Some(s) = editor(ui, ed, &self.missions[ed.idx], nav) {
                    finished = Some((ed.idx, s));
                }
            }
        }
        if let Some((i, s)) = finished {
            if s > self.stars[i] {
                self.stars[i] = s;
                self.dirty = true;
            }
        }
        if let Some(i) = open {
            self.open_mission(i);
        }
    }
}

// ------------------------------------------------ faqja kryesore

fn home(ui: &mut egui::Ui, ms: &[Mission], stars: &[u8]) -> Option<usize> {
    let mut open = None;
    egui::ScrollArea::vertical().id_salt("sim_misionet").auto_shrink([false, false]).show(ui, |ui| {
        ui.label(bold("Plani: 10 faza deri te elektricisti", 24.0).color(TEXT));
        ui.label(RichText::new("Çdo fazë shton diçka të re. Tani je në fazën 1. Fazat e tjera hapen në versionet e ardhshme.").size(15.0).color(MUTED));
        ui.add_space(12.0);
        let gap = 10.0;
        let w = ((ui.available_width() - gap * 4.0) / 5.0).floor();
        for row in 0..2 {
            ui.horizontal(|ui| {
                ui.spacing_mut().item_spacing.x = gap;
                for col in 0..5 {
                    let i = row * 5 + col;
                    let (rect, _) = ui.allocate_exact_size(vec2(w, 86.0), Sense::hover());
                    let p = ui.painter_at(rect);
                    let active = i == 0;
                    p.rect_filled(rect, CornerRadius::same(12), if active { ACCENT_BG } else { CARD });
                    p.rect_stroke(rect, CornerRadius::same(12), Stroke::new(1.0, if active { ACCENT } else { LINE }), StrokeKind::Inside);
                    let a = if active { 255 } else { 110 };
                    let fade = |c: Color32| Color32::from_rgba_unmultiplied(c.r(), c.g(), c.b(), a);
                    p.text(rect.min + vec2(12.0, 12.0), Align2::LEFT_TOP, format!("Faza {}", i + 1), FontId::new(12.5, bold_family()), fade(ACCENT));
                    p.text(rect.min + vec2(12.0, 32.0), Align2::LEFT_TOP, ROADMAP[i].title, FontId::new(15.0, bold_family()), fade(TEXT));
                    let g = p.layout(ROADMAP[i].sub.to_string(), FontId::proportional(11.5), fade(MUTED), w - 24.0);
                    p.galley(rect.min + vec2(12.0, 54.0), g, MUTED);
                    if !active {
                        p.text(rect.right_top() + vec2(-10.0, 12.0), Align2::RIGHT_TOP, "së shpejti", FontId::proportional(11.0), MUTED2);
                    }
                }
            });
            ui.add_space(gap);
        }
        ui.add_space(14.0);
        ui.label(bold("Faza 1 – Lidhja e parë: misionet", 22.0).color(TEXT));
        ui.label(RichText::new("Përfundo një mision (të paktën 1 yll) për të hapur tjetrin.").size(14.0).color(MUTED));
        ui.add_space(10.0);
        for (i, m) in ms.iter().enumerate() {
            let unlocked = i == 0 || stars[i - 1] > 0;
            let (rect, resp) = ui.allocate_exact_size(vec2(ui.available_width(), 74.0), if unlocked { Sense::click() } else { Sense::hover() });
            let p = ui.painter_at(rect);
            let hov = unlocked && resp.hovered();
            p.rect_filled(rect, CornerRadius::same(12), if hov { CARD2 } else { CARD });
            p.rect_stroke(rect, CornerRadius::same(12), Stroke::new(1.0, if stars[i] > 0 { GREEN } else if unlocked { ACCENT_DIM } else { LINE }), StrokeKind::Inside);
            let a = if unlocked { 255 } else { 100 };
            let fade = |c: Color32| Color32::from_rgba_unmultiplied(c.r(), c.g(), c.b(), a);
            p.text(rect.min + vec2(18.0, 14.0), Align2::LEFT_TOP, m.title, FontId::new(17.0, bold_family()), fade(TEXT));
            let g = p.layout(m.brief.to_string(), FontId::proportional(13.5), fade(MUTED), rect.width() - 260.0);
            p.galley(rect.min + vec2(18.0, 40.0), g, MUTED);
            let st: String = (0..3).map(|k| if k < stars[i] { '★' } else { '☆' }).collect();
            p.text(rect.right_center() - vec2(20.0, 0.0), Align2::RIGHT_CENTER, if unlocked { st } else { "E mbyllur".into() }, FontId::proportional(if unlocked { 26.0 } else { 14.0 }), if stars[i] > 0 { ACCENT } else { MUTED2 });
            if resp.clicked() {
                open = Some(i);
            }
            ui.add_space(8.0);
        }
    });
    open
}

// ------------------------------------------------ redaktori i misionit

fn editor(ui: &mut egui::Ui, ed: &mut Editor, m: &Mission, nav: &mut Option<Nav>) -> Option<u8> {
    let mut result = None;
    let side = 350.0;
    let full = ui.available_rect_before_wrap();
    let side_rect = Rect::from_min_size(full.min, vec2(side, full.height()));
    let canvas_rect = Rect::from_min_max(pos2(full.min.x + side + 16.0, full.min.y), full.max);

    // paneli anësor
    ui.scope_builder(egui::UiBuilder::new().max_rect(side_rect), |ui| {
        egui::ScrollArea::vertical().id_salt("sim_paneli").auto_shrink([false, false]).show(ui, |ui| {
            ui.set_width(side - 10.0);
            ui.label(bold(m.title, 21.0).color(TEXT));
            ui.add_space(2.0);
            ui.label(RichText::new(m.brief).size(14.0).color(MUTED));
            ui.add_space(8.0);
            for (k, s) in m.steps.iter().enumerate() {
                ui.horizontal_wrapped(|ui| {
                    ui.label(bold(format!("{}.", k + 1), 14.0).color(ACCENT));
                    ui.label(RichText::new(*s).size(14.0));
                });
            }
            ui.add_space(6.0);
            frame_box(ui, BLUE_BG, |ui| {
                ui.label(RichText::new(m.tip).size(13.5).color(TEXT));
            });
            ui.add_space(10.0);
            ui.label(bold("Pajisjet në këtë mision", 15.0).color(TEXT));
            ui.label(RichText::new("Kliko për shpjegimin dhe të dhënat teknike.").size(12.5).color(MUTED));
            let mut kinds: Vec<Kind> = Vec::new();
            for c in &m.comps {
                if !kinds.contains(&c.kind) {
                    kinds.push(c.kind);
                }
            }
            ui.horizontal_wrapped(|ui| {
                for k in kinds {
                    if chip_button(ui, kind_name(k)).clicked() {
                        *nav = Some(Nav::Catalog(catalog_id(k)));
                    }
                }
            });
            ui.add_space(12.0);

            ui.label(bold("Përçuesi", 15.0).color(TEXT));
            ui.horizontal(|ui| {
                for (c, name) in [(WireColor::L, "L kafe"), (WireColor::N, "N blu"), (WireColor::PE, "PE v-j")] {
                    let sel = ed.tool == Tool::Wire && ed.color == c;
                    let col = match c {
                        WireColor::L => WIRE_L,
                        WireColor::N => WIRE_N,
                        WireColor::PE => WIRE_PE_G,
                    };
                    let b = egui::Button::new(RichText::new(name).size(14.0).color(if sel { Color32::WHITE } else { TEXT }))
                        .fill(if sel { col } else { CARD })
                        .stroke(Stroke::new(if sel { 2.0 } else { 1.0 }, col))
                        .min_size(vec2(100.0, 36.0));
                    if ui.add(b).clicked() {
                        ed.color = c;
                        ed.tool = Tool::Wire;
                    }
                }
            });
            ui.horizontal(|ui| {
                let del = ed.tool == Tool::Delete;
                if ui
                    .add(egui::Button::new(RichText::new("✂ Fshi përçues").size(14.0)).fill(if del { RED_BG } else { CARD }).stroke(Stroke::new(1.0, if del { RED } else { LINE })).min_size(vec2(140.0, 34.0)))
                    .clicked()
                {
                    ed.tool = if del { Tool::Wire } else { Tool::Delete };
                    ed.pending = None;
                }
                if ui.add_enabled(!ed.undo.is_empty(), egui::Button::new(RichText::new("↶ Zhbëj").size(14.0)).min_size(vec2(90.0, 34.0))).clicked() {
                    if ed.power {
                        ed.say(ui, "Ule siguresën para se të punosh me përçuesit!", RED);
                    } else if let Some(w) = ed.undo.pop() {
                        ed.wires = w;
                        ed.report = None;
                    }
                }
            });
            ui.horizontal(|ui| {
                if ui.add(egui::Button::new(RichText::new("Rifillo misionin").size(13.5)).min_size(vec2(140.0, 30.0))).clicked() {
                    let keep = ed.idx;
                    *ed = Editor::new(keep, m);
                }
            });
            ui.add_space(12.0);

            ui.label(bold("Rryma", 15.0).color(TEXT));
            let (txt, fill) = if ed.power { ("Ule siguresën", RED) } else { ("Ngre siguresën", GREEN) };
            if ui.add(egui::Button::new(bold(txt, 16.0).color(BG)).fill(fill).min_size(vec2(side - 20.0, 42.0)).corner_radius(CornerRadius::same(10))).clicked() {
                ed.power = !ed.power;
                ed.tripped = false;
                ed.pending = None;
                if ed.power {
                    ed.power_check(ui);
                    if ed.power {
                        ed.say(ui, "Siguresa lart: instalimi është nën tension. Mos prek përçuesit!", ACCENT);
                    }
                }
            }
            ui.add_space(6.0);
            if ui.add(egui::Button::new(bold("✔ Kontrollo instalimin", 16.0).color(BG)).fill(ACCENT).min_size(vec2(side - 20.0, 42.0)).corner_radius(CornerRadius::same(10))).clicked() {
                let r = check(&ed.comps, &ed.wires, &m.goals);
                if r.passed {
                    result = Some(r.stars);
                    let st: String = (0..3).map(|k| if k < r.stars { '★' } else { '☆' }).collect();
                    ed.say(ui, &format!("Misioni u krye!  {st}"), GREEN);
                } else {
                    let n = r.items.iter().filter(|f| f.sev == Sev::Err).count();
                    ed.say(ui, &format!("Instalimi ka {n} gabim(e). Shiko listën në të majtë."), RED);
                }
                ed.report = Some(r);
            }
            ui.add_space(10.0);
            if let Some(r) = &ed.report {
                if r.passed {
                    frame_box(ui, GREEN_BG, |ui| {
                        let st: String = (0..3).map(|k| if k < r.stars { '★' } else { '☆' }).collect();
                        ui.label(RichText::new(st).size(26.0).color(ACCENT));
                        ui.label(bold("Misioni u krye!", 17.0).color(GREEN));
                        if r.stars < 3 {
                            ui.label(RichText::new("Rregullo paralajmërimet për 3 yje.").size(13.5));
                        }
                    });
                } else {
                    frame_box(ui, RED_BG, |ui| {
                        ui.label(bold("Instalimi ka gabime", 17.0).color(RED));
                    });
                }
                ui.add_space(6.0);
                for f in &r.items {
                    let (ic, col) = match f.sev {
                        Sev::Err => ("✘", RED),
                        Sev::Warn => ("⚠", ACCENT),
                        Sev::Ok => ("✔", GREEN),
                    };
                    ui.horizontal_wrapped(|ui| {
                        ui.label(RichText::new(ic).size(14.0).color(col));
                        ui.label(RichText::new(&f.text).size(13.5).color(if f.sev == Sev::Ok { MUTED } else { TEXT }));
                    });
                }
            }
        });
    });

    // kanavaca
    ui.scope_builder(egui::UiBuilder::new().max_rect(canvas_rect), |ui| {
        canvas(ui, ed, nav);
    });
    ui.allocate_rect(full, Sense::hover());
    result
}

fn frame_box(ui: &mut egui::Ui, fill: Color32, f: impl FnOnce(&mut egui::Ui)) {
    egui::Frame::new().fill(fill).corner_radius(CornerRadius::same(10)).inner_margin(Margin::symmetric(14, 10)).show(ui, |ui| {
        ui.set_width(ui.available_width());
        f(ui);
    });
}

// ------------------------------------------------ vizatimi i dhomës

struct View {
    origin: Pos2,
    scale: f32,
}
impl View {
    fn s(&self, p: Pos2) -> Pos2 {
        self.origin + p.to_vec2() * self.scale
    }
    fn r(&self, c: Pos2, size: Vec2) -> Rect {
        Rect::from_center_size(self.s(c), size * self.scale)
    }
}

/// Rruga e përçuesit: poshtë, horizontalisht, lart – çdo ngjyrë në korsinë e vet.
fn route(view: &View, a: Pos2, b: Pos2, c: WireColor) -> Vec<Pos2> {
    let lane = match c {
        WireColor::L => 30.0,
        WireColor::N => 42.0,
        WireColor::PE => 54.0,
    };
    let y = a.y.max(b.y) + lane;
    vec![view.s(a), view.s(pos2(a.x, y)), view.s(pos2(b.x, y)), view.s(b)]
}

fn dist_path(p: Pos2, pts: &[Pos2]) -> f32 {
    pts.windows(2).map(|w| dist_seg(p, w[0], w[1])).fold(f32::MAX, f32::min)
}

fn dist_seg(p: Pos2, a: Pos2, b: Pos2) -> f32 {
    let ab = b - a;
    let t = ((p - a).dot(ab) / ab.length_sq().max(1e-3)).clamp(0.0, 1.0);
    (a + ab * t - p).length()
}

fn wire_col(c: WireColor) -> Color32 {
    match c {
        WireColor::L => WIRE_L,
        WireColor::N => WIRE_N,
        WireColor::PE => WIRE_PE_G,
    }
}

fn draw_path(p: &egui::Painter, pts: &[Pos2], c: WireColor, w: f32, alpha: u8) {
    for k in pts.windows(2) {
        draw_wire(p, k[0], k[1], c, w, alpha);
    }
    for q in &pts[1..pts.len() - 1] {
        p.circle_filled(*q, w / 2.0, wire_col(c));
    }
}

fn draw_wire(p: &egui::Painter, a: Pos2, b: Pos2, c: WireColor, w: f32, alpha: u8) {
    let base = wire_col(c);
    let col = Color32::from_rgba_unmultiplied(base.r(), base.g(), base.b(), alpha);
    p.line_segment([a, b], Stroke::new(w + 2.0, Color32::from_rgba_unmultiplied(0, 0, 0, alpha / 2)));
    p.line_segment([a, b], Stroke::new(w, col));
    if c == WireColor::PE {
        let len = (b - a).length();
        let dir = (b - a) / len.max(1.0);
        let mut d = 0.0;
        while d < len {
            let e = (d + 8.0).min(len);
            p.line_segment([a + dir * d, a + dir * e], Stroke::new(w, Color32::from_rgba_unmultiplied(WIRE_PE_Y.r(), WIRE_PE_Y.g(), WIRE_PE_Y.b(), alpha)));
            d += 16.0;
        }
    }
}

fn canvas(ui: &mut egui::Ui, ed: &mut Editor, nav: &mut Option<Nav>) {
    let avail = ui.available_size();
    let (resp, p) = ui.allocate_painter(avail, Sense::click());
    let rect = resp.rect;
    let scale = (rect.width() / WORLD.x).min(rect.height() / WORLD.y);
    let used = WORLD * scale;
    let view = View { origin: rect.center() - used / 2.0, scale };
    let time = ui.input(|i| i.time);

    // dyshemeja dhe muret
    let room = Rect::from_min_max(view.s(pos2(20.0, 20.0)), view.s(pos2(980.0, 620.0)));
    p.rect_filled(rect, CornerRadius::same(14), PANEL);
    p.rect_filled(room, CornerRadius::ZERO, Color32::from_rgb(0x2d, 0x2b, 0x27));
    // pllakat e dyshemesë
    let mut x = 20.0;
    while x < 980.0 {
        p.line_segment([view.s(pos2(x, 20.0)), view.s(pos2(x, 620.0))], Stroke::new(1.0, Color32::from_rgb(0x33, 0x31, 0x2c)));
        x += 80.0;
    }
    let wall = Stroke::new(10.0 * scale, Color32::from_rgb(0x6d, 0x68, 0x5f));
    p.rect_stroke(room, CornerRadius::ZERO, wall, StrokeKind::Middle);
    // dera
    let d0 = view.s(pos2(270.0, 620.0));
    let d1 = view.s(pos2(370.0, 620.0));
    p.line_segment([d0, d1], Stroke::new(12.0 * scale, Color32::from_rgb(0x2d, 0x2b, 0x27)));
    p.line_segment([d0, view.s(pos2(270.0, 520.0))], Stroke::new(3.0, MUTED2));
    let mut pts = Vec::new();
    for k in 0..=16 {
        let a = std::f32::consts::FRAC_PI_2 * k as f32 / 16.0;
        pts.push(view.s(pos2(270.0 + 100.0 * a.sin(), 620.0 - 100.0 * a.cos())));
    }
    p.add(egui::Shape::line(pts, Stroke::new(1.0, MUTED2)));
    p.text(view.s(pos2(320.0, 600.0)), Align2::CENTER_CENTER, "dera", FontId::proportional(11.0), MUTED2);
    // dritarja
    p.line_segment([view.s(pos2(700.0, 20.0)), view.s(pos2(860.0, 20.0))], Stroke::new(6.0 * scale, Color32::from_rgb(0x8a, 0xb8, 0xd8)));
    p.text(view.s(pos2(780.0, 40.0)), Align2::CENTER_CENTER, "dritarja", FontId::proportional(11.0), MUTED2);

    // gjendja elektrike
    let circ = Circuit { comps: &ed.comps, wires: &ed.wires };
    let mut nets = circ.live();
    let powered = ed.power;
    let lit: Vec<bool> = (0..ed.comps.len())
        .map(|i| powered && matches!(ed.comps[i].kind, Kind::Lamp | Kind::Socket) && lamp_lit(&mut nets, i))
        .collect();
    let pe: Vec<bool> = (0..ed.comps.len()).map(|i| matches!(ed.comps[i].kind, Kind::Lamp | Kind::Socket) && has_pe(&mut nets, i)).collect();
    let live_l = if powered { Some(nets.src_net(0)) } else { None };

    // terminali nën kursor
    let hover = resp.hover_pos();
    let mut hover_term: Option<Term> = None;
    if let Some(h) = hover {
        let mut best = 14.0;
        for (ci, c) in ed.comps.iter().enumerate() {
            for t in 0..term_names(c.kind).len() {
                let d = (view.s(term_pos(c, t)) - h).length();
                if d < best {
                    best = d;
                    hover_term = Some(Term { comp: ci, t });
                }
            }
        }
    }
    let mut hover_wire: Option<usize> = None;
    if ed.tool == Tool::Delete {
        if let Some(h) = hover {
            let mut best = 9.0;
            for (wi, w) in ed.wires.iter().enumerate() {
                let pts = route(&view, term_pos(&ed.comps[w.a.comp], w.a.t), term_pos(&ed.comps[w.b.comp], w.b.t), w.color);
                let d = dist_path(h, &pts);
                if d < best {
                    best = d;
                    hover_wire = Some(wi);
                }
            }
        }
    }

    // përçuesit
    let ww = (4.5 * scale).max(3.0);
    for (wi, w) in ed.wires.iter().enumerate() {
        let pts = route(&view, term_pos(&ed.comps[w.a.comp], w.a.t), term_pos(&ed.comps[w.b.comp], w.b.t), w.color);
        let hl = hover_wire == Some(wi);
        draw_path(&p, &pts, w.color, if hl { ww + 3.0 } else { ww }, if hl { 255 } else { 235 });
        if hl {
            p.add(egui::Shape::line(pts.clone(), Stroke::new(1.5, RED)));
        }
        // pikat që lëvizin në përçuesit nën tension
        if let Some(l) = live_l {
            let n = nets.node(w.a);
            if nets.net(n) == l {
                let k = (time * 60.0) as f32 % 24.0;
                for seg in pts.windows(2) {
                    let (a, b) = (seg[0], seg[1]);
                    let len = (b - a).length();
                    let mut d = k;
                    while d < len {
                        p.circle_filled(a + (b - a) * (d / len), 1.8, Color32::from_rgb(255, 220, 140));
                        d += 24.0;
                    }
                }
            }
        }
    }

    // elementet
    for (ci, c) in ed.comps.iter().enumerate() {
        let r = view.r(c.pos, size(c.kind));
        draw_comp(&p, c, r, scale, powered, ed.tripped, lit[ci], pe[ci], time, ed.breaker);
        p.text(r.center_top() - vec2(0.0, 6.0), Align2::CENTER_BOTTOM, &c.label, FontId::new(12.5, bold_family()), MUTED);
        for (t, name) in term_names(c.kind).iter().enumerate() {
            let tp = view.s(term_pos(c, t));
            p.line_segment([pos2(tp.x, r.max.y), tp], Stroke::new(1.5, LINE));
            let hot = hover_term == Some(Term { comp: ci, t }) || ed.pending == Some(Term { comp: ci, t });
            let tc = match (c.kind, *name) {
                (Kind::JBox, _) => Color32::from_rgb(0xd8, 0xd4, 0xcc),
                (_, "L") => WIRE_L,
                (_, "N") => WIRE_N,
                (_, "PE") => WIRE_PE_G,
                _ => Color32::from_rgb(0xd8, 0xd4, 0xcc),
            };
            p.circle_filled(tp, if hot { 9.0 } else { 6.5 }, tc);
            p.circle_stroke(tp, if hot { 9.0 } else { 6.5 }, Stroke::new(if hot { 2.0 } else { 1.0 }, if hot { ACCENT } else { Color32::BLACK }));
            p.text(tp + vec2(0.0, 11.0), Align2::CENTER_TOP, *name, FontId::proportional(11.0), TEXT);
        }
    }

    // përçuesi që po vizatohet
    if let (Some(t), Some(h)) = (ed.pending, hover) {
        let a = view.s(term_pos(&ed.comps[t.comp], t.t));
        draw_wire(&p, a, h, ed.color, ww, 160);
    }

    // pajisja nën kursor: emri dhe F1 për ndihmë
    let hover_comp = hover.and_then(|h| ed.comps.iter().position(|c| view.r(c.pos, size(c.kind)).expand(4.0).contains(h)));
    if let Some(ci) = hover_comp {
        let k = ed.comps[ci].kind;
        let txt = format!("{}  ·  F1 = shpjegimi në Katalog", kind_name(k));
        let g = p.layout_no_wrap(txt, FontId::proportional(13.5), TEXT);
        let br = Rect::from_min_size(pos2(rect.min.x + 12.0, rect.max.y - 40.0), g.size() + vec2(24.0, 14.0));
        p.rect_filled(br, CornerRadius::same(8), BLUE_BG);
        p.rect_stroke(br, CornerRadius::same(8), Stroke::new(1.0, BLUE), StrokeKind::Inside);
        p.galley(br.min + vec2(12.0, 7.0), g, TEXT);
        if ui.input(|i| i.key_pressed(egui::Key::F1)) {
            *nav = Some(Nav::Catalog(catalog_id(k)));
        }
    }

    // njoftimi
    if let Some((msg, col, t0)) = &ed.toast {
        if time - t0 < 4.0 {
            let g = p.layout(msg.clone(), FontId::new(15.0, bold_family()), TEXT, rect.width() - 80.0);
            let br = Rect::from_center_size(pos2(rect.center().x, rect.max.y - 34.0), g.size() + vec2(32.0, 18.0));
            p.rect_filled(br, CornerRadius::same(10), if *col == RED { RED_BG } else if *col == GREEN { GREEN_BG } else { ACCENT_BG });
            p.rect_stroke(br, CornerRadius::same(10), Stroke::new(1.5, *col), StrokeKind::Inside);
            p.galley(br.min + vec2(16.0, 9.0), g, TEXT);
        }
    }
    let narrow = rect.width() < 620.0;
    let hint = match (ed.tool, ed.pending.is_some(), narrow) {
        (Tool::Delete, _, false) => "Mjeti: FSHI – kliko mbi një përçues për ta hequr".to_string(),
        (Tool::Delete, _, true) => "FSHI – kliko një përçues".to_string(),
        (Tool::Wire, true, false) => "Tani kliko terminalin e dytë (klik i djathtë ose Esc = anulo)".to_string(),
        (Tool::Wire, true, true) => "Kliko terminalin e dytë (Esc = anulo)".to_string(),
        (Tool::Wire, false, false) => format!("Mjeti: përçues {} – kliko një terminal për të filluar", ed.color.name()),
        (Tool::Wire, false, true) => format!("Përçues {} – kliko një terminal", ed.color.name()),
    };
    p.text(rect.min + vec2(14.0, 12.0), Align2::LEFT_TOP, hint, FontId::proportional(13.0), MUTED);
    p.text(rect.right_top() + vec2(-14.0, 12.0), Align2::RIGHT_TOP, if powered { "● NËN TENSION" } else { "○ pa tension" }, FontId::new(13.0, bold_family()), if powered { RED } else { MUTED2 });

    // ndërveprimi
    if ui.input(|i| i.key_pressed(egui::Key::Escape)) || resp.secondary_clicked() {
        ed.pending = None;
    }
    if hover_term.is_some() || hover_wire.is_some() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    if resp.clicked() {
        let pos = resp.interact_pointer_pos().unwrap_or_default();
        // klik mbi çelës = ndiz/fik
        let sw = ed.comps.iter().position(|c| c.kind == Kind::Switch && view.r(c.pos, size(c.kind)).contains(pos));
        if let Some(si) = sw {
            ed.comps[si].closed = !ed.comps[si].closed;
            ed.power_check(ui);
        } else if ed.tool == Tool::Delete {
            if let Some(wi) = hover_wire {
                if ed.power {
                    ed.say(ui, "Ule siguresën para se të punosh me përçuesit!", RED);
                } else {
                    ed.edit();
                    ed.wires.remove(wi);
                }
            }
        } else if let Some(t) = hover_term {
            if ed.power {
                ed.say(ui, "Ule siguresën para se të punosh me përçuesit!", RED);
            } else {
                match ed.pending {
                    None => ed.pending = Some(t),
                    Some(a) if a == t => ed.pending = None,
                    Some(a) if a.comp == t.comp => ed.pending = Some(t),
                    Some(a) => {
                        let dup = ed.wires.iter().any(|w| (w.a == a && w.b == t) || (w.a == t && w.b == a));
                        if !dup {
                            ed.edit();
                            ed.wires.push(Wire { a, b: t, color: ed.color });
                        }
                        ed.pending = None;
                    }
                }
            }
        } else {
            ed.pending = None;
        }
    }
    ui.ctx().request_repaint();
}

#[allow(clippy::too_many_arguments)]
fn draw_comp(p: &egui::Painter, c: &Comp, r: Rect, scale: f32, powered: bool, tripped: bool, lit: bool, pe: bool, time: f64, breaker: &str) {
    let fs = |x: f32| FontId::proportional((x * scale.max(0.75)).max(10.0));
    match c.kind {
        Kind::Panel => {
            p.rect_filled(r, CornerRadius::same(8), Color32::from_rgb(0xe9, 0xe7, 0xe2));
            p.rect_stroke(r, CornerRadius::same(8), Stroke::new(2.0, Color32::from_rgb(0x55, 0x55, 0x55)), StrokeKind::Inside);
            let br = Rect::from_center_size(r.center() + vec2(0.0, 2.0), vec2(r.width() * 0.32, r.height() * 0.62));
            p.rect_filled(br, CornerRadius::same(4), Color32::WHITE);
            p.rect_stroke(br, CornerRadius::same(4), Stroke::new(1.0, Color32::GRAY), StrokeKind::Inside);
            let lever = Rect::from_center_size(br.center() + vec2(0.0, if powered { -br.height() * 0.16 } else { br.height() * 0.16 }), vec2(br.width() * 0.5, br.height() * 0.36));
            p.rect_filled(lever, CornerRadius::same(3), if powered { GREEN } else if tripped { RED } else { Color32::from_rgb(60, 60, 60) });
            p.text(br.center_bottom() + vec2(0.0, 2.0), Align2::CENTER_TOP, if powered { "lart" } else if tripped { "u hodh" } else { "poshtë" }, fs(10.0), Color32::from_rgb(60, 60, 60));
            if r.width() >= 84.0 {
                p.text(r.left_top() + vec2(8.0, 6.0), Align2::LEFT_TOP, "230 V", fs(10.5), Color32::from_rgb(90, 90, 90));
            }
            p.text(r.right_top() + vec2(-8.0, 6.0), Align2::RIGHT_TOP, breaker, fs(11.0), Color32::from_rgb(40, 40, 40));
        }
        Kind::JBox => {
            p.rect_filled(r, CornerRadius::same(10), Color32::from_rgb(0x8d, 0x8a, 0x84));
            p.rect_stroke(r, CornerRadius::same(10), Stroke::new(1.5, Color32::from_rgb(0x55, 0x52, 0x4d)), StrokeKind::Inside);
            p.text(r.center(), Align2::CENTER_CENTER, "WAGO", fs(12.0), Color32::from_rgb(0x20, 0x20, 0x20));
        }
        Kind::Switch => {
            p.rect_filled(r, CornerRadius::same(8), Color32::from_rgb(0xf3, 0xf2, 0xee));
            p.rect_stroke(r, CornerRadius::same(8), Stroke::new(1.5, Color32::GRAY), StrokeKind::Inside);
            let rock = Rect::from_center_size(r.center(), r.size() * 0.55);
            p.rect_filled(rock, CornerRadius::same(4), Color32::from_rgb(0xdc, 0xdb, 0xd6));
            let half = if c.closed { Rect::from_min_max(rock.min, pos2(rock.max.x, rock.center().y)) } else { Rect::from_min_max(pos2(rock.min.x, rock.center().y), rock.max) };
            p.rect_filled(half, CornerRadius::same(4), Color32::from_rgb(0xb9, 0xb7, 0xb0));
            p.text(r.center_bottom() + vec2(0.0, -3.0), Align2::CENTER_BOTTOM, if c.closed { "I" } else { "O" }, fs(10.0), Color32::from_rgb(80, 80, 80));
        }
        Kind::Lamp => {
            let ctr = r.center();
            let rad = r.height() * 0.38;
            if lit {
                for k in (1..=5).rev() {
                    p.circle_filled(ctr, rad + k as f32 * 10.0 * scale, Color32::from_rgba_unmultiplied(255, 210, 110, (34 / k) as u8));
                }
            }
            p.circle_filled(ctr, rad, if lit { Color32::from_rgb(255, 232, 150) } else { Color32::from_rgb(0x55, 0x52, 0x4c) });
            p.circle_stroke(ctr, rad, Stroke::new(2.0, Color32::from_rgb(0x1f, 0x1e, 0x1b)));
            let d = rad * 0.6;
            let s = Stroke::new(2.0, Color32::from_rgb(0x2a, 0x28, 0x24));
            p.line_segment([ctr + vec2(-d, -d), ctr + vec2(d, d)], s);
            p.line_segment([ctr + vec2(d, -d), ctr + vec2(-d, d)], s);
        }
        Kind::Socket => {
            p.rect_filled(r, CornerRadius::same(8), Color32::from_rgb(0xf3, 0xf2, 0xee));
            p.rect_stroke(r, CornerRadius::same(8), Stroke::new(1.5, Color32::GRAY), StrokeKind::Inside);
            let ctr = r.center() + vec2(-6.0 * scale, 0.0);
            let rad = r.height() * 0.32;
            p.circle_filled(ctr, rad, Color32::from_rgb(0xdc, 0xdb, 0xd6));
            p.circle_filled(ctr - vec2(rad * 0.42, 0.0), rad * 0.16, Color32::from_rgb(40, 40, 40));
            p.circle_filled(ctr + vec2(rad * 0.42, 0.0), rad * 0.16, Color32::from_rgb(40, 40, 40));
            // treguesi i testimit
            let led = r.right_top() + vec2(-9.0 * scale, 10.0 * scale);
            let col = if !powered {
                Color32::from_rgb(70, 70, 70)
            } else if lit && pe {
                GREEN
            } else if lit {
                if (time * 3.0) as i64 % 2 == 0 { ACCENT } else { Color32::from_rgb(120, 80, 20) }
            } else {
                RED
            };
            p.circle_filled(led, 5.0 * scale.max(0.8), col);
        }
    }
}
