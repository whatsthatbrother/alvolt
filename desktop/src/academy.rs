// Akademia: mësimet nga zero, me hyrje, kartela, simulime dhe teste.

use crate::academy_content::{INTROS, PHASES};
use crate::academy_sims::Sims;
use crate::catalog_data;
use crate::theme::*;
use crate::{Nav, Rng, big_button, bold, chip_button, hint};
use eframe::egui::{self, Align, Color32, CornerRadius, FontId, Layout, Margin, RichText, Sense, Stroke, Vec2};

pub const FINAL: usize = 8;
pub const PASS: u8 = 80;
const FINAL_QUESTIONS: usize = 16;

// ------------------------------------------------ testi

struct QItem {
    phase: usize,
    q: usize,
    perm: Vec<usize>,
}

pub struct Quiz {
    pub which: usize,
    items: Vec<QItem>,
    pos: usize,
    chosen: Option<usize>,
    score: usize,
    done: bool,
    recorded: bool,
}

impl Quiz {
    pub fn new(which: usize, rng: &mut Rng) -> Self {
        let pick = |p: usize, q: usize, rng: &mut Rng| {
            let n = PHASES[p].quiz[q].opts.len();
            let mut perm: Vec<usize> = (0..n).collect();
            rng.shuffle(&mut perm);
            QItem { phase: p, q, perm }
        };
        let mut items = Vec::new();
        if which == FINAL {
            let mut all: Vec<(usize, usize)> = Vec::new();
            for (p, ph) in PHASES.iter().enumerate() {
                for q in 0..ph.quiz.len() {
                    all.push((p, q));
                }
            }
            rng.shuffle(&mut all);
            for &(p, q) in all.iter().take(FINAL_QUESTIONS) {
                items.push(pick(p, q, rng));
            }
        } else {
            let mut qs: Vec<usize> = (0..PHASES[which].quiz.len()).collect();
            rng.shuffle(&mut qs);
            for q in qs {
                items.push(pick(which, q, rng));
            }
        }
        Quiz { which, items, pos: 0, chosen: None, score: 0, done: false, recorded: false }
    }
    fn percent(&self) -> u8 {
        ((self.score * 100) / self.items.len().max(1)) as u8
    }
}

// ------------------------------------------------ Akademia

#[derive(Clone, Copy, PartialEq)]
pub enum Tab {
    Intro,
    Learn,
    Try,
    Test,
}

#[derive(Clone, Copy, PartialEq)]
pub enum AScreen {
    Home,
    Phase(usize),
    Final,
}

pub struct Academy {
    pub screen: AScreen,
    pub tab: Tab,
    card: usize,
    pub best: [u8; 9],
    quiz: Option<Quiz>,
    sims: Sims,
    pub dirty: bool,
}

impl Academy {
    pub fn new(rng: &mut Rng, best: [u8; 9]) -> Self {
        Academy { screen: AScreen::Home, tab: Tab::Intro, card: 0, best, quiz: None, sims: Sims::new(rng), dirty: false }
    }

    pub fn unlocked(&self, i: usize) -> bool {
        if i == FINAL {
            return (0..FINAL).all(|p| self.best[p] >= PASS);
        }
        i == 0 || self.best[i - 1] >= PASS
    }

    pub fn passed_count(&self) -> usize {
        (0..9).filter(|&i| self.best[i] >= PASS).count()
    }

    pub fn open_phase(&mut self, i: usize, tab: Tab, rng: &mut Rng) {
        self.screen = AScreen::Phase(i);
        self.tab = tab;
        self.card = 0;
        self.quiz = if tab == Tab::Test { Some(Quiz::new(i, rng)) } else { None };
    }

    pub fn open_final(&mut self, rng: &mut Rng) {
        self.screen = AScreen::Final;
        self.quiz = Some(Quiz::new(FINAL, rng));
    }

    pub fn show(&mut self, ui: &mut egui::Ui, rng: &mut Rng, nav: &mut Option<Nav>) {
        match self.screen {
            AScreen::Home => self.home(ui, rng),
            AScreen::Phase(i) => self.phase(ui, i, rng, nav),
            AScreen::Final => {
                if ui.add(egui::Button::new(RichText::new("←  Të gjitha fazat").size(14.0))).clicked() {
                    self.screen = AScreen::Home;
                    self.quiz = None;
                    return;
                }
                ui.add_space(6.0);
                ui.label(bold("Provimi final", 28.0).color(TEXT));
                ui.label(RichText::new("16 pyetje të rastësishme nga të gjitha fazat. Për ta kaluar duhet 80%.").size(15.0).color(MUTED));
                ui.add_space(14.0);
                if self.quiz.is_none() {
                    self.quiz = Some(Quiz::new(FINAL, rng));
                }
                self.quiz_ui(ui, rng);
            }
        }
    }

    // ------------------------------------------------ faqja kryesore e Akademisë
    fn home(&mut self, ui: &mut egui::Ui, rng: &mut Rng) {
        egui::ScrollArea::vertical().id_salt("akademia_faqja").auto_shrink([false, false]).show(ui, |ui| {
            ui.label(bold("Akademia – mësimet nga zero", 26.0).color(TEXT));
            ui.add_space(2.0);
            ui.label(
                RichText::new("Çdo fazë ka 4 hapa: Hyrja (çfarë do të mësosh), Mëso (kartela të shkurtra), Provo (simulim) dhe Testi. Me 80% në test hapet faza tjetër.")
                    .size(15.0)
                    .color(MUTED),
            );
            ui.add_space(16.0);
            let cols = 3;
            let gap = 14.0;
            let w = ((ui.available_width() - gap * (cols as f32 - 1.0)) / cols as f32).floor();
            let mut clicked: Option<usize> = None;
            for row in 0..3 {
                ui.horizontal(|ui| {
                    ui.spacing_mut().item_spacing.x = gap;
                    for c in 0..cols {
                        let i = row * cols + c;
                        if self.phase_tile(ui, i, w) {
                            clicked = Some(i);
                        }
                    }
                });
                ui.add_space(gap);
            }
            if let Some(i) = clicked {
                if i == FINAL {
                    self.open_final(rng);
                } else {
                    self.open_phase(i, Tab::Intro, rng);
                }
            }
        });
    }

    fn phase_tile(&self, ui: &mut egui::Ui, i: usize, w: f32) -> bool {
        let unlocked = self.unlocked(i);
        let passed = self.best[i] >= PASS;
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(w, 150.0), if unlocked { Sense::click() } else { Sense::hover() });
        let p = ui.painter_at(rect);
        let hovered = unlocked && resp.hovered();
        p.rect_filled(rect, CornerRadius::same(14), if hovered { CARD2 } else { CARD });
        let border = if passed { GREEN } else if unlocked { ACCENT_DIM } else { LINE };
        p.rect_stroke(rect, CornerRadius::same(14), Stroke::new(if hovered { 2.0 } else { 1.0 }, border), egui::StrokeKind::Inside);
        let (num, title, sub) = if i == FINAL {
            ("★".to_string(), "Provimi final", "16 pyetje nga të gjitha fazat")
        } else {
            ((i + 1).to_string(), PHASES[i].title, PHASES[i].sub)
        };
        let alpha = if unlocked { 255 } else { 90 };
        let c = |col: Color32| Color32::from_rgba_unmultiplied(col.r(), col.g(), col.b(), alpha);
        let badge = egui::Rect::from_min_size(rect.min + Vec2::new(16.0, 16.0), Vec2::new(40.0, 40.0));
        p.rect_filled(badge, CornerRadius::same(10), if passed { GREEN_BG } else { ACCENT_BG });
        p.text(badge.center(), egui::Align2::CENTER_CENTER, num, FontId::new(20.0, bold_family()), c(if passed { GREEN } else { ACCENT }));
        p.text(rect.min + Vec2::new(16.0, 72.0), egui::Align2::LEFT_TOP, title, FontId::new(18.0, bold_family()), c(TEXT));
        let galley = p.layout(sub.to_string(), FontId::proportional(13.5), c(MUTED), w - 32.0);
        p.galley(rect.min + Vec2::new(16.0, 98.0), galley, MUTED);
        let status = if !unlocked {
            "E mbyllur".to_string()
        } else if passed {
            format!("✔ E kaluar · {}%", self.best[i])
        } else if self.best[i] > 0 {
            format!("Më i miri: {}%", self.best[i])
        } else {
            "Fillo →".to_string()
        };
        p.text(
            egui::pos2(rect.max.x - 16.0, rect.min.y + 26.0),
            egui::Align2::RIGHT_CENTER,
            status,
            FontId::proportional(13.0),
            if passed { GREEN } else if unlocked { ACCENT } else { MUTED2 },
        );
        resp.clicked()
    }

    // ------------------------------------------------ faza
    fn phase(&mut self, ui: &mut egui::Ui, i: usize, rng: &mut Rng, nav: &mut Option<Nav>) {
        let ph = &PHASES[i];
        ui.horizontal(|ui| {
            if ui.add(egui::Button::new(RichText::new("←  Fazat").size(14.0))).clicked() {
                self.screen = AScreen::Home;
                self.quiz = None;
            }
            ui.add_space(8.0);
            ui.label(bold(format!("Faza {}", i + 1), 15.0).color(ACCENT));
            ui.label(RichText::new("·").color(MUTED2));
            ui.label(RichText::new(ph.sub).size(15.0).color(MUTED));
        });
        if self.screen == AScreen::Home {
            return;
        }
        ui.label(bold(ph.title, 28.0).color(TEXT));
        ui.add_space(10.0);
        ui.horizontal(|ui| {
            for (t, n, label) in [(Tab::Intro, "0", "Hyrja"), (Tab::Learn, "1", "Mëso"), (Tab::Try, "2", "Provo"), (Tab::Test, "3", "Testi")] {
                let active = self.tab == t;
                let txt = RichText::new(format!("{n}  {label}")).size(16.0).color(if active { BG } else { TEXT });
                let b = egui::Button::new(txt)
                    .fill(if active { ACCENT } else { CARD })
                    .stroke(Stroke::new(1.0, if active { ACCENT } else { LINE }))
                    .corner_radius(CornerRadius::same(20))
                    .min_size(Vec2::new(112.0, 38.0));
                if ui.add(b).clicked() {
                    self.tab = t;
                    if t == Tab::Test && self.quiz.as_ref().map(|q| q.which != i).unwrap_or(true) {
                        self.quiz = Some(Quiz::new(i, rng));
                    }
                }
                ui.add_space(4.0);
            }
        });
        ui.add_space(14.0);
        match self.tab {
            Tab::Intro => self.intro(ui, i, nav),
            Tab::Learn => self.learn(ui, i),
            Tab::Try => {
                egui::ScrollArea::vertical().id_salt(("provo", i)).auto_shrink([false, false]).show(ui, |ui| {
                    hint(ui, ph.sim_hint);
                    ui.add_space(10.0);
                    self.sims.show(ui, i, rng);
                    ui.add_space(16.0);
                    if big_button(ui, "Gati? Shko te testi  →").clicked() {
                        self.tab = Tab::Test;
                        self.quiz = Some(Quiz::new(i, rng));
                    }
                    ui.add_space(10.0);
                });
            }
            Tab::Test => {
                if self.quiz.as_ref().map(|q| q.which != i).unwrap_or(true) {
                    self.quiz = Some(Quiz::new(i, rng));
                }
                self.quiz_ui(ui, rng);
            }
        }
    }

    fn intro(&mut self, ui: &mut egui::Ui, i: usize, nav: &mut Option<Nav>) {
        let it = &INTROS[i];
        egui::ScrollArea::vertical().id_salt(("hyrja", i)).auto_shrink([false, false]).show(ui, |ui| {
            egui::Frame::new()
                .fill(CARD)
                .stroke(Stroke::new(1.0, LINE))
                .corner_radius(CornerRadius::same(16))
                .inner_margin(Margin::same(26))
                .show(ui, |ui| {
                    ui.set_width(ui.available_width());
                    ui.label(bold("Çfarë do të mësosh", 19.0).color(TEXT));
                    ui.add_space(6.0);
                    for g in it.goals {
                        ui.horizontal_wrapped(|ui| {
                            ui.label(RichText::new("✔").size(16.0).color(GREEN));
                            ui.label(RichText::new(*g).size(16.5));
                        });
                    }
                    ui.add_space(14.0);
                    ui.columns(2, |cols| {
                        cols[0].label(bold("Para se të fillosh", 16.0).color(ACCENT));
                        cols[0].label(RichText::new(it.before).size(15.5));
                        cols[1].label(bold("Koha", 16.0).color(ACCENT));
                        cols[1].label(RichText::new(format!("rreth {} minuta, me test", it.minutes)).size(15.5));
                    });
                    ui.add_space(14.0);
                    ui.label(bold("Pse ka rëndësi në praktikë", 16.0).color(ACCENT));
                    ui.label(RichText::new(it.why).size(15.5).line_height(Some(24.0)));
                });
            if !it.devices.is_empty() {
                ui.add_space(14.0);
                ui.label(bold("Pajisjet që lidhen me këtë fazë", 16.0).color(TEXT));
                ui.label(RichText::new("Kliko për t'i parë në Katalog, me figurë dhe të dhëna teknike.").size(13.5).color(MUTED));
                ui.add_space(6.0);
                ui.horizontal_wrapped(|ui| {
                    for id in it.devices {
                        if let Some(item) = catalog_data::find(id) {
                            if chip_button(ui, item.name).clicked() {
                                *nav = Some(Nav::Catalog(item.id));
                            }
                        }
                    }
                });
            }
            ui.add_space(18.0);
            if big_button(ui, "Fillo mësimin  →").clicked() {
                self.tab = Tab::Learn;
                self.card = 0;
            }
        });
    }

    fn learn(&mut self, ui: &mut egui::Ui, i: usize) {
        let ph = &PHASES[i];
        let n = ph.cards.len();
        let card = &ph.cards[self.card.min(n - 1)];
        egui::ScrollArea::vertical().id_salt(("meso", i, self.card)).auto_shrink([false, false]).show(ui, |ui| {
            egui::Frame::new()
                .fill(CARD)
                .stroke(Stroke::new(1.0, LINE))
                .corner_radius(CornerRadius::same(16))
                .inner_margin(Margin::same(28))
                .show(ui, |ui| {
                    ui.set_width(ui.available_width());
                    ui.label(RichText::new(format!("Mësimi {} nga {}", self.card + 1, n)).size(13.0).color(MUTED));
                    ui.add_space(4.0);
                    ui.label(bold(card.title, 24.0).color(TEXT));
                    ui.add_space(12.0);
                    ui.label(RichText::new(card.text).size(18.0).color(TEXT).line_height(Some(28.0)));
                    ui.add_space(18.0);
                    egui::Frame::new().fill(ACCENT_BG).corner_radius(CornerRadius::same(10)).inner_margin(Margin::symmetric(16, 12)).show(ui, |ui| {
                        ui.set_width(ui.available_width());
                        ui.horizontal_wrapped(|ui| {
                            ui.label(bold("Mbaje mend:", 16.0).color(ACCENT));
                            ui.label(RichText::new(card.key).size(16.0).color(TEXT));
                        });
                    });
                });
            ui.add_space(16.0);
            ui.horizontal(|ui| {
                let (r, p) = ui.allocate_painter(Vec2::new(n as f32 * 22.0, 20.0), Sense::hover());
                for k in 0..n {
                    let c = egui::pos2(r.rect.min.x + 8.0 + k as f32 * 22.0, r.rect.center().y);
                    if k == self.card {
                        p.circle_filled(c, 6.0, ACCENT);
                    } else {
                        p.circle_filled(c, 5.0, if k < self.card { ACCENT_DIM } else { LINE });
                    }
                }
                ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                    if self.card + 1 < n {
                        if big_button(ui, "Tjetra  →").clicked() {
                            self.card += 1;
                        }
                    } else if big_button(ui, "Provoje vetë  →").clicked() {
                        self.tab = Tab::Try;
                    }
                    if self.card > 0
                        && ui.add(egui::Button::new(RichText::new("←  Para").size(16.0)).min_size(Vec2::new(110.0, 42.0)).corner_radius(CornerRadius::same(10))).clicked()
                    {
                        self.card -= 1;
                    }
                });
            });
        });
    }

    // ------------------------------------------------ testi
    fn quiz_ui(&mut self, ui: &mut egui::Ui, rng: &mut Rng) {
        let Some(quiz) = self.quiz.as_mut() else { return };
        let total = quiz.items.len();

        if quiz.done {
            let pct = quiz.percent();
            let which = quiz.which;
            if !quiz.recorded {
                quiz.recorded = true;
                if pct > self.best[which] {
                    self.best[which] = pct;
                    self.dirty = true;
                }
            }
            let passed = pct >= PASS;
            let score = quiz.score;
            let mut action = 0;
            egui::ScrollArea::vertical().id_salt("rezultati").auto_shrink([false, false]).show(ui, |ui| {
                egui::Frame::new()
                    .fill(if passed { GREEN_BG } else { CARD })
                    .stroke(Stroke::new(1.5, if passed { GREEN } else { ACCENT_DIM }))
                    .corner_radius(CornerRadius::same(16))
                    .inner_margin(Margin::same(32))
                    .show(ui, |ui| {
                        ui.set_width(ui.available_width());
                        ui.vertical_centered(|ui| {
                            ui.label(bold(format!("{score} / {total}"), 54.0).color(if passed { GREEN } else { ACCENT }));
                            ui.label(RichText::new(format!("{pct}%")).size(20.0).color(MUTED));
                            ui.add_space(10.0);
                            let msg = if which == FINAL && passed {
                                "Urime! E kalove provimin final. Tani i di bazat e elektrikës së shtëpisë."
                            } else if passed && which + 1 < FINAL {
                                "Bravo! E kalove fazën. Faza tjetër u hap."
                            } else if passed {
                                "Bravo! I kalove të 8 fazat. Tani të pret provimi final."
                            } else {
                                "Pak më shumë. Lexo edhe një herë mësimet ose provo simulimin, pastaj provo sërish."
                            };
                            ui.label(RichText::new(msg).size(19.0).color(TEXT));
                        });
                    });
                ui.add_space(18.0);
                ui.horizontal(|ui| {
                    if ui.add(egui::Button::new(RichText::new("↻  Provo sërish").size(16.0)).min_size(Vec2::new(160.0, 42.0)).corner_radius(CornerRadius::same(10))).clicked() {
                        action = 1;
                    }
                    if which != FINAL {
                        if !passed
                            && ui.add(egui::Button::new(RichText::new("Kthehu te mësimet").size(16.0)).min_size(Vec2::new(180.0, 42.0)).corner_radius(CornerRadius::same(10))).clicked()
                        {
                            action = 2;
                        }
                        if passed && which + 1 < FINAL && big_button(ui, &format!("Faza {}  →", which + 2)).clicked() {
                            action = 3;
                        }
                        if passed && which + 1 == FINAL && big_button(ui, "Provimi final  →").clicked() {
                            action = 4;
                        }
                    }
                });
            });
            match action {
                1 => self.quiz = Some(Quiz::new(which, rng)),
                2 => {
                    self.tab = Tab::Learn;
                    self.card = 0;
                }
                3 => self.open_phase(which + 1, Tab::Intro, rng),
                4 => self.open_final(rng),
                _ => {}
            }
            return;
        }

        let item = &quiz.items[quiz.pos];
        let q = &PHASES[item.phase].quiz[item.q];
        let perm = item.perm.clone();
        let from_phase = item.phase;
        let which = quiz.which;
        egui::ScrollArea::vertical().id_salt(("pyetja", which, quiz.pos)).auto_shrink([false, false]).show(ui, |ui| {
            ui.horizontal(|ui| {
                ui.label(RichText::new(format!("Pyetja {} nga {}", quiz.pos + 1, total)).size(14.0).color(MUTED));
                if which == FINAL {
                    ui.label(RichText::new(format!("· nga faza {}", from_phase + 1)).size(14.0).color(MUTED2));
                }
                ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                    ui.label(RichText::new(format!("Të sakta: {}", quiz.score)).size(14.0).color(GREEN));
                });
            });
            let (r, p) = ui.allocate_painter(Vec2::new(ui.available_width(), 8.0), Sense::hover());
            p.rect_filled(r.rect, CornerRadius::same(4), CARD2);
            let mut f = r.rect;
            f.set_width(r.rect.width() * (quiz.pos as f32 + if quiz.chosen.is_some() { 1.0 } else { 0.0 }) / total as f32);
            p.rect_filled(f, CornerRadius::same(4), ACCENT);
            ui.add_space(18.0);
            ui.label(bold(q.q, 23.0).color(TEXT));
            ui.add_space(16.0);
            for (k, &oi) in perm.iter().enumerate() {
                let letter = ["A", "B", "C", "D", "E"][k];
                let answered = quiz.chosen.is_some();
                let is_correct = oi == q.correct;
                let is_chosen = quiz.chosen == Some(oi);
                let (fill, stroke, col) = if answered && is_correct {
                    (GREEN_BG, GREEN, TEXT)
                } else if answered && is_chosen {
                    (RED_BG, RED, TEXT)
                } else if answered {
                    (CARD, LINE, MUTED)
                } else {
                    (CARD, LINE, TEXT)
                };
                let mark = if answered && is_correct { "  ✔" } else if answered && is_chosen { "  ✘" } else { "" };
                let b = egui::Button::new(RichText::new(format!("{letter}.   {}{mark}", q.opts[oi])).size(17.0).color(col))
                    .fill(fill)
                    .stroke(Stroke::new(if answered && (is_correct || is_chosen) { 2.0 } else { 1.0 }, stroke))
                    .corner_radius(CornerRadius::same(12))
                    .min_size(Vec2::new(ui.available_width(), 52.0));
                let resp = ui.add(b);
                if !answered && resp.clicked() {
                    quiz.chosen = Some(oi);
                    if is_correct {
                        quiz.score += 1;
                    }
                }
                ui.add_space(8.0);
            }
            if let Some(ch) = quiz.chosen {
                let ok = ch == q.correct;
                ui.add_space(6.0);
                egui::Frame::new()
                    .fill(if ok { GREEN_BG } else { RED_BG })
                    .corner_radius(CornerRadius::same(12))
                    .inner_margin(Margin::symmetric(18, 14))
                    .show(ui, |ui| {
                        ui.set_width(ui.available_width());
                        ui.label(bold(if ok { "E saktë!" } else { "Jo tamam." }, 17.0).color(if ok { GREEN } else { RED }));
                        ui.label(RichText::new(q.why).size(16.0).color(TEXT));
                    });
                ui.add_space(14.0);
                ui.with_layout(Layout::right_to_left(Align::Min), |ui| {
                    let last = quiz.pos + 1 == total;
                    if big_button(ui, if last { "Shiko rezultatin  →" } else { "Pyetja tjetër  →" }).clicked() {
                        if last {
                            quiz.done = true;
                        } else {
                            quiz.pos += 1;
                            quiz.chosen = None;
                        }
                    }
                });
            }
        });
    }
}
