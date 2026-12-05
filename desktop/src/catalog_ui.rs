// Katalogu: kërkimi, kategoritë dhe faqja e çdo pajisjeje.

use crate::academy::Tab;
use crate::catalog_data::{Cat, ITEMS, Item, find};
use crate::theme::*;
use crate::{Nav, bold, chip_button};
use eframe::egui::{self, CornerRadius, FontId, Margin, Rect, RichText, Sense, Stroke, StrokeKind, Vec2, pos2, vec2};

pub struct CatalogUi {
    pub query: String,
    pub cat: Option<Cat>,
    pub selected: Option<&'static str>,
    pub focus_search: bool,
}

/// Kërkim pa dallim shkronjash dhe pa ë/ç: "celes" gjen "çelës".
fn fold(s: &str) -> String {
    s.to_lowercase().replace('ë', "e").replace('ç', "c").replace('×', "x").replace(',', ".")
}

fn matches(item: &Item, q: &str) -> bool {
    if q.is_empty() {
        return true;
    }
    let mut hay = format!("{} {} {} {} {} {}", item.id, item.name, item.en, item.local, item.short, item.what);
    for (k, v) in item.specs {
        hay.push(' ');
        hay.push_str(k);
        hay.push(' ');
        hay.push_str(v);
    }
    let hay = fold(&hay);
    fold(q).split_whitespace().all(|w| hay.contains(w))
}

pub fn image(item: &Item) -> egui::Image<'static> {
    egui::Image::from_bytes(format!("bytes://katalog/{}.jpg", item.id), item.img)
}

impl CatalogUi {
    pub fn new() -> Self {
        CatalogUi { query: String::new(), cat: None, selected: None, focus_search: false }
    }

    pub fn open(&mut self, id: &'static str) {
        if find(id).is_some() {
            self.selected = Some(id);
        }
    }

    pub fn show(&mut self, ui: &mut egui::Ui, nav: &mut Option<Nav>) {
        if let Some(id) = self.selected {
            if let Some(item) = find(id) {
                self.detail(ui, item, nav);
                return;
            }
        }
        self.list(ui);
    }

    fn list(&mut self, ui: &mut egui::Ui) {
        ui.label(bold("Katalogu i pajisjeve", 26.0).color(TEXT));
        ui.label(RichText::new("Çdo pajisje me figurë, shpjegim, të dhëna teknike, si ta njohësh dhe gabimet e zakonshme.").size(15.0).color(MUTED));
        ui.add_space(12.0);
        ui.horizontal(|ui| {
            let te = egui::TextEdit::singleline(&mut self.query)
                .hint_text("Kërko: kabllo, FID, B16, WAGO, prizë…")
                .desired_width(420.0)
                .font(egui::FontId::proportional(16.0));
            let r = ui.add(te);
            if self.focus_search {
                r.request_focus();
                self.focus_search = false;
            }
            if !self.query.is_empty() && ui.button(RichText::new("Pastro").size(14.0)).clicked() {
                self.query.clear();
            }
        });
        ui.add_space(8.0);
        ui.horizontal_wrapped(|ui| {
            let all = self.cat.is_none();
            if ui.add(egui::Button::new(RichText::new("Të gjitha").size(14.0).color(if all { BG } else { TEXT })).fill(if all { ACCENT } else { CARD }).corner_radius(CornerRadius::same(16))).clicked() {
                self.cat = None;
            }
            for c in Cat::ALL {
                let on = self.cat == Some(c);
                if ui.add(egui::Button::new(RichText::new(c.name()).size(14.0).color(if on { BG } else { TEXT })).fill(if on { ACCENT } else { CARD }).corner_radius(CornerRadius::same(16))).clicked() {
                    self.cat = Some(c);
                }
            }
        });
        ui.add_space(12.0);

        let q = self.query.trim().to_string();
        let mut clicked: Option<&'static str> = None;
        egui::ScrollArea::vertical().id_salt(("katalogu_lista", q.clone(), self.cat.map(|c| c.name()))).auto_shrink([false, false]).show(ui, |ui| {
            let mut any = false;
            for c in Cat::ALL {
                if self.cat.is_some() && self.cat != Some(c) {
                    continue;
                }
                let items: Vec<&'static Item> = ITEMS.iter().filter(|i| i.cat == c && matches(i, &q)).collect();
                if items.is_empty() {
                    continue;
                }
                any = true;
                ui.label(bold(c.name(), 18.0).color(ACCENT));
                ui.add_space(6.0);
                let gap = 14.0;
                let cols = if ui.available_width() > 1100.0 { 4 } else { 3 };
                let w = ((ui.available_width() - gap * (cols as f32 - 1.0)) / cols as f32).floor();
                for row in items.chunks(cols) {
                    ui.horizontal(|ui| {
                        ui.spacing_mut().item_spacing.x = gap;
                        for item in row {
                            if card(ui, item, w) {
                                clicked = Some(item.id);
                            }
                        }
                    });
                    ui.add_space(gap);
                }
                ui.add_space(6.0);
            }
            if !any {
                ui.add_space(20.0);
                ui.label(RichText::new(format!("Asnjë pajisje për \"{q}\". Provo një fjalë tjetër, p.sh. \"kabllo\" ose \"siguresë\".")).size(16.0).color(MUTED));
            }
        });
        if let Some(id) = clicked {
            self.selected = Some(id);
        }
    }

    fn detail(&mut self, ui: &mut egui::Ui, item: &'static Item, nav: &mut Option<Nav>) {
        ui.horizontal(|ui| {
            if ui.add(egui::Button::new(RichText::new("←  Katalogu").size(14.0))).clicked() {
                self.selected = None;
            }
            ui.add_space(8.0);
            ui.label(RichText::new(item.cat.name()).size(14.0).color(MUTED));
        });
        if self.selected.is_none() {
            return;
        }
        ui.add_space(6.0);
        egui::ScrollArea::vertical().id_salt(("katalogu_faqja", item.id)).auto_shrink([false, false]).show(ui, |ui| {
            ui.label(bold(item.name, 28.0).color(TEXT));
            let mut sub = format!("Anglisht: {}", item.en);
            if !item.local.is_empty() {
                sub.push_str(&format!("   ·   Në praktikë i thonë edhe: {}", item.local));
            }
            ui.label(RichText::new(sub).size(14.0).color(MUTED));
            ui.add_space(12.0);

            let full = ui.available_width();
            let img_w = (full * 0.46).min(560.0);
            ui.horizontal_top(|ui| {
                egui::Frame::new().fill(CARD).corner_radius(CornerRadius::same(14)).inner_margin(Margin::same(6)).show(ui, |ui| {
                    ui.add(image(item).fit_to_exact_size(vec2(img_w, img_w * 640.0 / 900.0)).corner_radius(10));
                });
                ui.add_space(18.0);
                ui.vertical(|ui| {
                    ui.set_width(full - img_w - 40.0);
                    egui::Frame::new().fill(ACCENT_BG).corner_radius(CornerRadius::same(10)).inner_margin(Margin::symmetric(14, 10)).show(ui, |ui| {
                        ui.set_width(ui.available_width());
                        ui.label(RichText::new(item.short).size(17.0).color(TEXT));
                    });
                    ui.add_space(10.0);
                    section(ui, "Çfarë është", item.what);
                    section(ui, "Ku përdoret", item.where_used);
                });
            });
            ui.add_space(16.0);

            ui.label(bold("Të dhënat teknike", 18.0).color(TEXT));
            ui.add_space(6.0);
            egui::Frame::new().fill(CARD).stroke(Stroke::new(1.0, LINE)).corner_radius(CornerRadius::same(12)).inner_margin(Margin::symmetric(16, 10)).show(ui, |ui| {
                ui.set_width(ui.available_width());
                const KEY_W: f32 = 270.0;
                let val_w = (ui.available_width() - KEY_W - 24.0 - 6.0).max(220.0);
                egui::Grid::new(("specs", item.id)).num_columns(2).striped(true).spacing(vec2(24.0, 9.0)).show(ui, |ui| {
                    for (k, v) in item.specs {
                        ui.scope(|ui| {
                            ui.set_min_width(KEY_W);
                            ui.set_max_width(KEY_W);
                            ui.add(egui::Label::new(bold(*k, 15.0).color(MUTED)).wrap());
                        });
                        ui.scope(|ui| {
                            ui.set_min_width(val_w);
                            ui.set_max_width(val_w);
                            ui.add(egui::Label::new(RichText::new(*v).size(15.0)).wrap());
                        });
                        ui.end_row();
                    }
                });
            });
            ui.add_space(14.0);
            section(ui, "Si ta njohësh", item.recognize);
            ui.add_space(4.0);
            ui.label(bold("Gabimet e zakonshme", 17.0).color(TEXT));
            ui.add_space(4.0);
            for m in item.mistakes {
                ui.horizontal_wrapped(|ui| {
                    ui.label(RichText::new("✘").size(15.0).color(RED));
                    ui.label(RichText::new(*m).size(15.5));
                });
            }
            if !item.safety.is_empty() {
                ui.add_space(10.0);
                egui::Frame::new().fill(RED_BG).stroke(Stroke::new(1.0, RED)).corner_radius(CornerRadius::same(10)).inner_margin(Margin::symmetric(16, 12)).show(ui, |ui| {
                    ui.set_width(ui.available_width());
                    ui.label(bold("⚠ Siguria", 16.0).color(RED));
                    ui.label(RichText::new(item.safety).size(15.5));
                });
            }
            ui.add_space(14.0);
            ui.horizontal_wrapped(|ui| {
                if let Some(p) = item.phase {
                    if chip_button(ui, &format!("Mësoje në Akademi: Faza {}", p + 1)).clicked() {
                        *nav = Some(Nav::Academy(p, Tab::Intro));
                    }
                    ui.add_space(10.0);
                }
                if !item.related.is_empty() {
                    ui.label(RichText::new("Shiko edhe:").size(14.0).color(MUTED));
                    for r in item.related {
                        if let Some(o) = find(r) {
                            if chip_button(ui, o.name).clicked() {
                                self.selected = Some(o.id);
                            }
                        }
                    }
                }
            });
            ui.add_space(20.0);
        });
    }
}

fn section(ui: &mut egui::Ui, title: &str, text: &str) {
    ui.label(bold(title, 17.0).color(TEXT));
    ui.add_space(2.0);
    ui.label(RichText::new(text).size(15.5).line_height(Some(24.0)));
    ui.add_space(10.0);
}

fn card(ui: &mut egui::Ui, item: &'static Item, w: f32) -> bool {
    let img_h = (w * 640.0 / 900.0).floor();
    let h = img_h + 118.0;
    let (rect, resp) = ui.allocate_exact_size(Vec2::new(w, h), Sense::click());
    let hov = resp.hovered();
    let p = ui.painter_at(rect);
    p.rect_filled(rect, CornerRadius::same(14), if hov { CARD2 } else { CARD });
    p.rect_stroke(rect, CornerRadius::same(14), Stroke::new(if hov { 2.0 } else { 1.0 }, if hov { ACCENT } else { LINE }), StrokeKind::Inside);
    let ir = Rect::from_min_size(rect.min + vec2(6.0, 6.0), vec2(w - 12.0, img_h - 6.0));
    image(item).corner_radius(10).paint_at(ui, ir);
    let tg = p.layout(item.name.to_string(), FontId::new(15.5, bold_family()), TEXT, w - 28.0);
    let th = tg.size().y;
    p.galley(pos2(rect.min.x + 14.0, ir.max.y + 10.0), tg, TEXT);
    let g = p.layout(item.short.to_string(), FontId::proportional(13.0), MUTED, w - 28.0);
    p.galley(pos2(rect.min.x + 14.0, ir.max.y + 16.0 + th), g, MUTED);
    if hov {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp.clicked()
}
