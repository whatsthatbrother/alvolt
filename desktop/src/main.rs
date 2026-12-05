#![windows_subsystem = "windows"]
//! AL Simulator – mëso elektrikën e shtëpisë: Akademia, Simulatori, Katalogu dhe Provimet.

mod academy;
mod academy_content;
mod academy_sims;
mod catalog_data;
mod catalog_ui;
mod help;
mod sim_missions;
mod sim_model;
mod simulator;
mod theme;

use academy::{AScreen, Academy, FINAL, PASS, Tab};
use catalog_ui::CatalogUi;
use eframe::egui::{self, Align, CornerRadius, Layout, Margin, RichText, Sense, Stroke, Vec2, vec2};
use simulator::Simulator;
use theme::*;

fn main() {
    if let Err(e) = run() {
        let p = save_path().with_file_name("gabim.txt");
        if let Some(d) = p.parent() {
            let _ = std::fs::create_dir_all(d);
        }
        let _ = std::fs::write(p, format!("AL Simulator nuk u hap: {e}\nKontrollo që karta grafike mbështet OpenGL 2.0 ose më të ri.\n"));
    }
}

fn run() -> eframe::Result {
    let opts = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_title("AL Simulator – Mëso elektrikën e shtëpisë")
            .with_inner_size([1400.0, 880.0])
            .with_min_inner_size([1150.0, 720.0])
            .with_icon(std::sync::Arc::new(theme::make_icon(64))),
        ..Default::default()
    };
    eframe::run_native(
        "AL Simulator",
        opts,
        Box::new(|cc| {
            egui_extras::install_image_loaders(&cc.egui_ctx);
            theme::setup(&cc.egui_ctx);
            Ok(Box::new(App::new()))
        }),
    )
}

// ------------------------------------------------ progresi

pub fn save_path() -> std::path::PathBuf {
    let base = std::env::var_os("APPDATA")
        .map(std::path::PathBuf::from)
        .or_else(|| std::env::var_os("HOME").map(|h| std::path::PathBuf::from(h).join(".config")))
        .unwrap_or_else(|| std::path::PathBuf::from("."));
    base.join("AL Simulator").join("progresi.txt")
}

fn parse_list(s: &str) -> Vec<u8> {
    s.split(',').map(|x| x.trim().parse().unwrap_or(0)).collect()
}

fn load_progress() -> ([u8; 9], Vec<u8>) {
    let mut best = [0u8; 9];
    let mut stars = Vec::new();
    if let Ok(s) = std::fs::read_to_string(save_path()) {
        for line in s.lines() {
            if let Some(v) = line.strip_prefix("akademia=") {
                for (i, x) in parse_list(v).into_iter().enumerate().take(9) {
                    best[i] = x.min(100);
                }
            } else if let Some(v) = line.strip_prefix("simulatori=") {
                stars = parse_list(v).into_iter().map(|x| x.min(3)).collect();
            }
        }
    }
    (best, stars)
}

fn save_progress(best: &[u8; 9], stars: &[u8]) {
    let p = save_path();
    if let Some(d) = p.parent() {
        let _ = std::fs::create_dir_all(d);
    }
    let j = |v: &[u8]| v.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(",");
    let _ = std::fs::write(p, format!("akademia={}\nsimulatori={}\n", j(best), j(stars)));
}

// ------------------------------------------------ rastësia

pub struct Rng(u64);
impl Rng {
    fn new() -> Self {
        let t = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos() as u64)
            .unwrap_or(0x9E3779B97F4A7C15);
        Rng(t | 1)
    }
    pub fn next(&mut self) -> u64 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        self.0 = x;
        x
    }
    pub fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
    pub fn shuffle<T>(&mut self, v: &mut [T]) {
        for i in (1..v.len()).rev() {
            let j = self.below(i + 1);
            v.swap(i, j);
        }
    }
}

// ------------------------------------------------ lundrimi

#[derive(Clone, Copy, PartialEq)]
pub enum Section {
    Academy,
    Simulator,
    Catalog,
    Exams,
    Help,
}

#[derive(Clone, Copy)]
pub enum Nav {
    Section(Section),
    Catalog(&'static str),
    Academy(usize, Tab),
    AcademyFinal,
    Mission(usize),
}

struct App {
    section: Section,
    academy: Academy,
    sim: Simulator,
    catalog: CatalogUi,
    rng: Rng,
}

impl App {
    fn new() -> Self {
        let (best, stars) = load_progress();
        let mut rng = Rng::new();
        let academy = Academy::new(&mut rng, best);
        App { section: Section::Academy, academy, sim: Simulator::new(&stars), catalog: CatalogUi::new(), rng }
    }

    fn go(&mut self, nav: Nav) {
        match nav {
            Nav::Section(s) => self.section = s,
            Nav::Catalog(id) => {
                self.section = Section::Catalog;
                self.catalog.open(id);
            }
            Nav::Academy(i, tab) => {
                self.section = Section::Academy;
                if self.academy.unlocked(i) {
                    self.academy.open_phase(i, tab, &mut self.rng);
                } else {
                    self.academy.screen = AScreen::Home;
                }
            }
            Nav::AcademyFinal => {
                self.section = Section::Academy;
                if self.academy.unlocked(FINAL) {
                    self.academy.open_final(&mut self.rng);
                }
            }
            Nav::Mission(i) => {
                self.section = Section::Simulator;
                self.sim.open_mission(i);
            }
        }
    }
}

impl eframe::App for App {
    fn ui(&mut self, ui: &mut egui::Ui, _frame: &mut eframe::Frame) {
        let mut nav: Option<Nav> = None;

        egui::Panel::left("nav")
            .exact_size(236.0)
            .resizable(false)
            .frame(egui::Frame::new().fill(PANEL).inner_margin(Margin::symmetric(16, 18)))
            .show(ui, |ui| self.sidebar(ui, &mut nav));

        egui::CentralPanel::default()
            .frame(egui::Frame::new().fill(BG).inner_margin(Margin::symmetric(26, 20)))
            .show(ui, |ui| match self.section {
                Section::Academy => self.academy.show(ui, &mut self.rng, &mut nav),
                Section::Simulator => self.sim.show(ui, &mut nav),
                Section::Catalog => self.catalog.show(ui, &mut nav),
                Section::Exams => self.exams(ui, &mut nav),
                Section::Help => help::show(ui, &mut nav),
            });

        // shkurtesat globale
        let (f1, ctrl_f) = ui.input(|i| (i.key_pressed(egui::Key::F1), i.modifiers.command && i.key_pressed(egui::Key::F)));
        if nav.is_none() && f1 && !(self.section == Section::Simulator && self.sim.editing()) {
            nav = Some(Nav::Section(Section::Help));
        }
        if ctrl_f {
            self.section = Section::Catalog;
            self.catalog.selected = None;
            self.catalog.focus_search = true;
        }
        if let Some(n) = nav {
            self.go(n);
        }
        if self.academy.dirty || self.sim.dirty {
            self.academy.dirty = false;
            self.sim.dirty = false;
            save_progress(&self.academy.best, &self.sim.stars);
        }
    }
}

impl App {
    fn sidebar(&mut self, ui: &mut egui::Ui, nav: &mut Option<Nav>) {
        ui.horizontal(|ui| {
            let (r, p) = ui.allocate_painter(Vec2::new(38.0, 38.0), Sense::hover());
            paint_logo(&p, r.rect);
            ui.add_space(4.0);
            ui.vertical(|ui| {
                ui.label(bold("AL Simulator", 19.0).color(TEXT));
                ui.label(RichText::new("Elektrika e shtëpisë").size(12.5).color(MUTED));
            });
        });
        ui.add_space(22.0);
        let items = [
            (Section::Academy, "Akademia", "Mësimet nga zero"),
            (Section::Simulator, "Simulatori", "Instalo vetë në dhomë"),
            (Section::Catalog, "Katalogu", "Pajisjet me figura"),
            (Section::Exams, "Provimet", "Testet dhe rezultatet"),
            (Section::Help, "Ndihma", "Udhëzime dhe fjalori"),
        ];
        for (s, t, d) in items {
            let active = self.section == s;
            let w = ui.available_width();
            let (rect, resp) = ui.allocate_exact_size(vec2(w, 54.0), Sense::click());
            let p = ui.painter_at(rect);
            if active {
                p.rect_filled(rect, CornerRadius::same(10), ACCENT_BG);
                p.rect_filled(egui::Rect::from_min_size(rect.min + vec2(0.0, 10.0), vec2(4.0, 34.0)), CornerRadius::same(2), ACCENT);
            } else if resp.hovered() {
                p.rect_filled(rect, CornerRadius::same(10), CARD);
            }
            p.text(rect.min + vec2(16.0, 10.0), egui::Align2::LEFT_TOP, t, egui::FontId::new(16.0, bold_family()), if active { ACCENT } else { TEXT });
            p.text(rect.min + vec2(16.0, 31.0), egui::Align2::LEFT_TOP, d, egui::FontId::proportional(12.5), MUTED);
            if resp.clicked() {
                *nav = Some(Nav::Section(s));
                if s == Section::Catalog && self.section == Section::Catalog {
                    self.catalog.selected = None;
                }
            }
            if resp.hovered() {
                ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
            }
            ui.add_space(4.0);
        }
        let room = ui.available_height() - 150.0;
        if room > 0.0 {
            ui.add_space(room);
        }
        ui.label(bold("Progresi yt", 14.0).color(TEXT));
        ui.add_space(6.0);
        let done = self.academy.passed_count();
        progress_row(ui, "Akademia", &format!("{done} / 9 faza"), done as f32 / 9.0);
        ui.add_space(8.0);
        progress_row(ui, "Simulatori", &format!("★ {} / {}", self.sim.total_stars(), self.sim.stars.len() * 3), self.sim.total_stars() as f32 / (self.sim.stars.len() * 3).max(1) as f32);
        ui.add_space(12.0);
        ui.label(RichText::new("F1 = ndihmë  ·  Ctrl+F = kërko").size(12.0).color(MUTED2));
    }

    fn exams(&mut self, ui: &mut egui::Ui, nav: &mut Option<Nav>) {
        egui::ScrollArea::vertical().id_salt("provimet").auto_shrink([false, false]).show(ui, |ui| {
            ui.label(bold("Provimet", 26.0).color(TEXT));
            ui.label(RichText::new("Testi i çdo faze ka 8 pyetje; kalohet me 80%. Provimi final ka 16 pyetje nga të gjitha fazat.").size(15.0).color(MUTED));
            ui.add_space(14.0);
            for i in 0..=FINAL {
                let unlocked = self.academy.unlocked(i);
                let best = self.academy.best[i];
                let title = if i == FINAL { "Provimi final".to_string() } else { format!("Faza {} · {}", i + 1, academy_content::PHASES[i].title) };
                egui::Frame::new()
                    .fill(if i == FINAL { ACCENT_BG } else { CARD })
                    .stroke(Stroke::new(1.0, if best >= PASS { GREEN } else { LINE }))
                    .corner_radius(CornerRadius::same(12))
                    .inner_margin(Margin::symmetric(18, 12))
                    .show(ui, |ui| {
                        ui.set_width(ui.available_width());
                        ui.horizontal(|ui| {
                            ui.vertical(|ui| {
                                ui.label(bold(&title, 16.5).color(if unlocked { TEXT } else { MUTED2 }));
                                let st = if !unlocked {
                                    "E mbyllur – kalo fazën e mëparshme".to_string()
                                } else if best >= PASS {
                                    format!("✔ E kaluar · rezultati më i mirë {best}%")
                                } else if best > 0 {
                                    format!("Rezultati më i mirë {best}% – duhet 80%")
                                } else {
                                    "Ende pa u provuar".to_string()
                                };
                                ui.label(RichText::new(st).size(13.5).color(if best >= PASS { GREEN } else { MUTED }));
                            });
                            ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                                if unlocked && chip_button(ui, if best > 0 { "Provo sërish" } else { "Bëj testin" }).clicked() {
                                    *nav = Some(if i == FINAL { Nav::AcademyFinal } else { Nav::Academy(i, Tab::Test) });
                                }
                            });
                        });
                    });
                ui.add_space(8.0);
            }
            ui.add_space(10.0);
            ui.label(bold("Misionet e Simulatorit", 18.0).color(TEXT));
            ui.add_space(6.0);
            let ms: Vec<(usize, &'static str, u8)> = self.sim.missions.iter().enumerate().map(|(i, m)| (i, m.title, self.sim.stars[i])).collect();
            for (i, t, s) in ms {
                ui.horizontal(|ui| {
                    let st: String = (0..3).map(|k| if k < s { '★' } else { '☆' }).collect();
                    ui.label(RichText::new(st).size(18.0).color(ACCENT));
                    ui.label(RichText::new(t).size(15.5));
                    if (i == 0 || self.sim.stars[i - 1] > 0) && chip_button(ui, "Hape").clicked() {
                        *nav = Some(Nav::Mission(i));
                    }
                });
            }
        });
    }
}

fn progress_row(ui: &mut egui::Ui, name: &str, val: &str, frac: f32) {
    ui.horizontal(|ui| {
        ui.label(RichText::new(name).size(12.5).color(MUTED));
        ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
            ui.label(RichText::new(val).size(12.5).color(TEXT));
        });
    });
    let (r, p) = ui.allocate_painter(Vec2::new(ui.available_width(), 6.0), Sense::hover());
    p.rect_filled(r.rect, CornerRadius::same(3), CARD2);
    let mut f = r.rect;
    f.set_width(r.rect.width() * frac.clamp(0.0, 1.0));
    if frac > 0.0 {
        p.rect_filled(f, CornerRadius::same(3), ACCENT);
    }
}

// ------------------------------------------------ ndihmës të përbashkëta

pub fn bold(t: impl Into<String>, size: f32) -> RichText {
    RichText::new(t).size(size).family(bold_family())
}

pub fn big_button(ui: &mut egui::Ui, text: &str) -> egui::Response {
    ui.add(egui::Button::new(bold(text, 16.0).color(BG)).fill(ACCENT).corner_radius(CornerRadius::same(10)).min_size(Vec2::new(170.0, 42.0)))
}

pub fn chip_button(ui: &mut egui::Ui, text: &str) -> egui::Response {
    ui.add(
        egui::Button::new(RichText::new(text).size(14.0).color(TEXT))
            .fill(CARD2)
            .stroke(Stroke::new(1.0, ACCENT_DIM))
            .corner_radius(CornerRadius::same(16))
            .min_size(Vec2::new(0.0, 30.0)),
    )
}

pub fn hint(ui: &mut egui::Ui, t: &str) {
    egui::Frame::new().fill(BLUE_BG).corner_radius(CornerRadius::same(10)).inner_margin(Margin::symmetric(16, 12)).show(ui, |ui| {
        ui.set_width(ui.available_width());
        ui.horizontal_wrapped(|ui| {
            ui.label(bold("Si ta provosh:", 15.0).color(BLUE));
            ui.label(RichText::new(t).size(15.0).color(TEXT));
        });
    });
}
