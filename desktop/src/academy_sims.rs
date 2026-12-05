// Simulimet interaktive për çdo fazë.

use crate::theme::*;
use crate::{bold, Rng};
use eframe::egui::{self, pos2, vec2, Align2, Color32, CornerRadius, FontId, Margin, Painter, Pos2, Rect, RichText, Sense, Stroke, StrokeKind};

pub struct Sims {
    s1_u: f32,
    s1_r: f32,
    s2_on: [bool; 10],
    s2_price: f32,
    s3_map: [usize; 3],
    s3_reading: Option<(usize, usize)>,
    s3_answer: Option<usize>,
    s3_wins: u32,
    s4_on: bool,
    s4_phase: bool,
    s5_parallel: bool,
    s5_burnt: [bool; 3],
    s6_a: bool,
    s6_b: bool,
    s6_k: bool,
    s6_use_k: bool,
    s7_load: f32,
    s7_cable: usize,
    s7_breaker: usize,
    s8_earth: bool,
    s8_rcd: bool,
    s8_fault: bool,
    s8_touch: bool,
}

const APPL: [(&str, f32, f32); 10] = [
    ("Llambë LED", 10.0, 5.0),
    ("Televizor", 100.0, 4.0),
    ("Laptop", 65.0, 6.0),
    ("Frigorifer (mesatarisht)", 40.0, 24.0),
    ("Mikrovalë", 900.0, 0.3),
    ("Kazan uji", 2000.0, 0.3),
    ("Hekur", 2200.0, 0.5),
    ("Ngrohës me vaj", 2000.0, 6.0),
    ("Kondicioner", 1000.0, 5.0),
    ("Lavatriçe", 2200.0, 1.0),
];

const CABLES: [(&str, f32); 4] = [("1.5 mm²", 13.0), ("2.5 mm²", 20.0), ("4 mm²", 27.0), ("6 mm²", 34.0)];
const BREAKERS: [f32; 5] = [10.0, 16.0, 20.0, 25.0, 32.0];

impl Sims {
    pub fn new(rng: &mut Rng) -> Self {
        let mut map = [0usize, 1, 2];
        rng.shuffle(&mut map);
        Sims {
            s1_u: 12.0,
            s1_r: 12.0,
            s2_on: [true, true, false, true, false, false, false, false, false, false],
            s2_price: 0.10,
            s3_map: map,
            s3_reading: None,
            s3_answer: None,
            s3_wins: 0,
            s4_on: true,
            s4_phase: true,
            s5_parallel: false,
            s5_burnt: [false; 3],
            s6_a: false,
            s6_b: false,
            s6_k: false,
            s6_use_k: false,
            s7_load: 2000.0,
            s7_cable: 1,
            s7_breaker: 1,
            s8_earth: true,
            s8_rcd: true,
            s8_fault: false,
            s8_touch: false,
        }
    }

    pub fn show(&mut self, ui: &mut egui::Ui, phase: usize, rng: &mut Rng) {
        match phase {
            0 => self.sim1(ui),
            1 => self.sim2(ui),
            2 => self.sim3(ui, rng),
            3 => self.sim4(ui),
            4 => self.sim5(ui),
            5 => self.sim6(ui),
            6 => self.sim7(ui),
            _ => self.sim8(ui),
        }
    }

    // ------------------------------------------------ 1: U, I, R
    fn sim1(&mut self, ui: &mut egui::Ui) {
        let i = self.s1_u / self.s1_r;
        let p = self.s1_u * i;
        canvas(ui, 270.0, |pt, r, t| {
            let l = r.min.x + 90.0;
            let rr = r.max.x - 260.0;
            let top = r.min.y + 50.0;
            let bot = r.max.y - 50.0;
            let path = [pos2(l, top), pos2(rr, top), pos2(rr, bot), pos2(l, bot), pos2(l, top)];
            for w in path.windows(2) {
                pt.line_segment([w[0], w[1]], Stroke::new(5.0, WIRE_L));
            }
            // bateria
            let bc = pos2(l, (top + bot) / 2.0);
            pt.rect_filled(Rect::from_center_size(bc, vec2(64.0, 90.0)), CornerRadius::same(8), CARD2);
            pt.rect_stroke(Rect::from_center_size(bc, vec2(64.0, 90.0)), CornerRadius::same(8), Stroke::new(1.5, ACCENT), StrokeKind::Inside);
            pt.text(bc - vec2(0.0, 22.0), Align2::CENTER_CENTER, "+", FontId::proportional(20.0), ACCENT);
            pt.text(bc + vec2(0.0, 8.0), Align2::CENTER_CENTER, format!("{:.1} V", self.s1_u), FontId::new(15.0, bold_family()), TEXT);
            pt.text(bc + vec2(0.0, 30.0), Align2::CENTER_CENTER, "−", FontId::proportional(20.0), MUTED);
            // llamba
            let lc = pos2(rr, (top + bot) / 2.0);
            bulb(pt, lc, 30.0, (p / 40.0).min(1.0));
            pt.text(lc + vec2(0.0, 52.0), Align2::CENTER_CENTER, format!("Llamba: {:.0} Ω", self.s1_r), FontId::proportional(14.0), MUTED);
            // pikat që lëvizin (elektronet)
            let per = 2.0 * ((rr - l) + (bot - top));
            let speed = (i * 60.0).min(600.0);
            let n = 22;
            for k in 0..n {
                let d = ((k as f32 / n as f32) * per + t * speed) % per;
                let q = along(&path, d);
                if (q - bc).length() > 48.0 && (q - lc).length() > 34.0 {
                    pt.circle_filled(q, 4.0, Color32::from_rgb(255, 214, 120));
                }
            }
            // leximet
            let x = r.max.x - 200.0;
            reading(pt, pos2(x, top - 10.0), "Tensioni (U)", &format!("{:.1} V", self.s1_u), ACCENT);
            reading(pt, pos2(x, top + 50.0), "Rryma (I = U / R)", &format!("{:.2} A", i), BLUE);
            reading(pt, pos2(x, top + 110.0), "Fuqia (P = U × I)", &format!("{:.1} W", p), GREEN);
        });
        ui.add_space(10.0);
        ui.add(egui::Slider::new(&mut self.s1_u, 0.0..=24.0).step_by(0.5).text("Tensioni (V) – sa fort shtyn"));
        ui.add(egui::Slider::new(&mut self.s1_r, 1.0..=100.0).step_by(1.0).text("Rezistenca (Ω) – sa pengon"));
        ui.add_space(6.0);
        note(ui, "Vëre: më shumë volt → pikat lëvizin më shpejt (më shumë amper). Më shumë ohm → më ngadalë. Drita varet nga fuqia.");
    }

    // ------------------------------------------------ 2: fuqia dhe fatura
    fn sim2(&mut self, ui: &mut egui::Ui) {
        let w_total: f32 = APPL.iter().zip(self.s2_on.iter()).filter(|(_, on)| **on).map(|(a, _)| a.1).sum();
        let amps = w_total / 230.0;
        let kwh: f32 = APPL.iter().zip(self.s2_on.iter()).filter(|(_, on)| **on).map(|(a, _)| a.1 * a.2 * 30.0 / 1000.0).sum();
        ui.columns(2, |cols| {
            cols[0].label(bold("Pajisjet në qarkun me siguresë 16 A", 16.0));
            cols[0].add_space(6.0);
            for (k, a) in APPL.iter().enumerate() {
                cols[0].checkbox(&mut self.s2_on[k], RichText::new(format!("{}  –  {} W  ({} orë/ditë)", a.0, a.1, a.2)).size(15.0));
            }
            let ui = &mut cols[1];
            ui.label(bold("Rezultati", 16.0));
            ui.add_space(6.0);
            canvas(ui, 120.0, |pt, r, _| {
                reading(pt, pos2(r.min.x + 10.0, r.min.y + 4.0), "Fuqia totale", &format!("{:.0} W", w_total), ACCENT);
                reading(pt, pos2(r.min.x + 190.0, r.min.y + 4.0), "Rryma (P / 230)", &format!("{:.1} A", amps), BLUE);
                let bar = Rect::from_min_size(pos2(r.min.x + 10.0, r.min.y + 76.0), vec2(r.width() - 20.0, 18.0));
                pt.rect_filled(bar, CornerRadius::same(9), CARD2);
                let maxa = 30.0;
                let mut f = bar;
                f.set_width(bar.width() * (amps / maxa).min(1.0));
                let col = if amps > 16.0 { RED } else if amps > 13.0 { ACCENT } else { GREEN };
                if amps > 0.0 {
                    pt.rect_filled(f, CornerRadius::same(9), col);
                }
                let x16 = bar.min.x + bar.width() * 16.0 / maxa;
                pt.line_segment([pos2(x16, bar.min.y - 6.0), pos2(x16, bar.max.y + 6.0)], Stroke::new(2.0, TEXT));
                pt.text(pos2(x16, bar.max.y + 8.0), Align2::CENTER_TOP, "16 A", FontId::proportional(12.0), TEXT);
            });
            ui.add_space(12.0);
            let (msg, col) = if amps > 20.0 {
                ("Shumë mbi 16 A: siguresa hidhet shpejt.", RED)
            } else if amps > 16.0 {
                ("Mbi 16 A: siguresa hidhet pas pak kohe (mbingarkesë).", RED)
            } else if amps > 13.0 {
                ("Afër kufirit. Mos shto më pajisje të fuqishme.", ACCENT)
            } else {
                ("Në rregull: qarku e përballon.", GREEN)
            };
            status(ui, msg, col);
            ui.add_space(12.0);
            ui.horizontal(|ui| {
                ui.label("Çmimi yt për kWh (shiko faturën):");
                ui.add(egui::DragValue::new(&mut self.s2_price).speed(0.005).range(0.0..=1.0).prefix("€ ").fixed_decimals(3));
            });
            ui.label(RichText::new(format!("Energjia në muaj: {:.0} kWh   ·   Kosto: rreth € {:.2}", kwh, kwh * self.s2_price)).size(16.0).color(TEXT));
        });
    }

    // ------------------------------------------------ 3: gjej fazën
    fn sim3(&mut self, ui: &mut egui::Ui, rng: &mut Rng) {
        let names = ["A", "B", "C"];
        let volts = |a: usize, b: usize, map: &[usize; 3]| -> f32 {
            let (x, y) = (map[a], map[b]);
            if x == 0 || y == 0 {
                230.0
            } else {
                0.4
            }
        };
        let reading_v = self.s3_reading.map(|(a, b)| volts(a, b, &self.s3_map));
        let map = self.s3_map;
        let answered = self.s3_answer;
        let probe = self.s3_reading;
        canvas(ui, 250.0, |pt, r, _| {
            // kutia me tri vida
            let box_r = Rect::from_min_size(r.min + vec2(30.0, 20.0), vec2(330.0, 200.0));
            pt.rect_filled(box_r, CornerRadius::same(12), CARD2);
            pt.rect_stroke(box_r, CornerRadius::same(12), Stroke::new(1.0, LINE), StrokeKind::Inside);
            pt.text(box_r.min + vec2(14.0, 12.0), Align2::LEFT_TOP, "Kutia: tre përçues gri – nuk dihet cili është cili", FontId::proportional(13.0), MUTED);
            for k in 0..3 {
                let c = pos2(box_r.min.x + 70.0 + k as f32 * 95.0, box_r.center().y + 10.0);
                pt.line_segment([c, pos2(c.x, box_r.max.y)], Stroke::new(6.0, WIRE_GRAY));
                pt.circle_filled(c, 20.0, Color32::from_rgb(0xc8, 0xc8, 0xc8));
                pt.circle_stroke(c, 20.0, Stroke::new(1.5, LINE));
                let reveal = answered.is_some();
                let label = if reveal { ["L", "N", "PE"][map[k]] } else { names[k] };
                let col = if reveal { [WIRE_L, WIRE_N, WIRE_PE_G][map[k]] } else { BG };
                pt.text(c, Align2::CENTER_CENTER, label, FontId::new(17.0, bold_family()), col);
                if let Some((a, b)) = probe {
                    if a == k || b == k {
                        pt.circle_stroke(c, 25.0, Stroke::new(3.0, if a == k { RED } else { Color32::BLACK }));
                    }
                }
            }
            // multimetri
            let mm = Rect::from_min_size(pos2(r.max.x - 250.0, r.min.y + 20.0), vec2(210.0, 200.0));
            pt.rect_filled(mm, CornerRadius::same(16), Color32::from_rgb(0xD9, 0x9A, 0x2B));
            let disp = Rect::from_min_size(mm.min + vec2(18.0, 20.0), vec2(174.0, 70.0));
            pt.rect_filled(disp, CornerRadius::same(6), Color32::from_rgb(0xBF, 0xCC, 0xB4));
            let txt = match reading_v {
                Some(v) => format!("{:.1} V~", v),
                None => "- - -".into(),
            };
            pt.text(disp.center(), Align2::CENTER_CENTER, txt, FontId::monospace(28.0), Color32::from_rgb(0x1e, 0x22, 0x1a));
            pt.text(pos2(mm.center().x, mm.min.y + 120.0), Align2::CENTER_CENTER, "MULTIMETËR", FontId::new(14.0, bold_family()), Color32::from_rgb(0x3a, 0x26, 0x05));
            pt.text(pos2(mm.center().x, mm.min.y + 148.0), Align2::CENTER_CENTER, "pozicioni: V~ (AC)", FontId::proportional(13.0), Color32::from_rgb(0x3a, 0x26, 0x05));
        });
        ui.add_space(8.0);
        ui.horizontal(|ui| {
            ui.label(bold("1. Mat:", 16.0));
            for (a, b) in [(0usize, 1usize), (0, 2), (1, 2)] {
                if ui.add(egui::Button::new(RichText::new(format!("{} – {}", names[a], names[b])).size(16.0)).min_size(vec2(90.0, 36.0))).clicked() {
                    self.s3_reading = Some((a, b));
                }
            }
        });
        ui.add_space(4.0);
        ui.horizontal(|ui| {
            ui.label(bold("2. Cila është faza?", 16.0));
            for k in 0..3 {
                let enabled = self.s3_answer.is_none();
                if ui.add_enabled(enabled, egui::Button::new(RichText::new(names[k]).size(16.0)).min_size(vec2(60.0, 36.0))).clicked() {
                    self.s3_answer = Some(k);
                    if self.s3_map[k] == 0 {
                        self.s3_wins += 1;
                    }
                }
            }
            if ui.add(egui::Button::new(RichText::new("↻  Lojë e re").size(15.0)).min_size(vec2(120.0, 36.0))).clicked() {
                rng.shuffle(&mut self.s3_map);
                self.s3_answer = None;
                self.s3_reading = None;
            }
            ui.label(RichText::new(format!("Fitore: {}", self.s3_wins)).color(GREEN));
        });
        ui.add_space(6.0);
        if let Some(k) = self.s3_answer {
            if self.s3_map[k] == 0 {
                status(ui, "E saktë! Faza është ajo që ka 230 V ndaj të dy përçuesve të tjerë. Tani i sheh emrat e vërtetë.", GREEN);
            } else {
                status(ui, "Jo. Mat të tri çiftet: faza është në të dyja matjet që japin 230 V. Mes N dhe PE ka afër 0 V.", RED);
            }
        } else {
            note(ui, "Rregulli: L–N = 230 V, L–PE = 230 V, N–PE = afër 0 V.");
        }
    }

    // ------------------------------------------------ 4: llamba dhe çelësi
    fn sim4(&mut self, ui: &mut egui::Ui) {
        let on = self.s4_on;
        let on_phase = self.s4_phase;
        let danger = !on && !on_phase;
        canvas(ui, 270.0, |pt, r, _| {
            let tab = Rect::from_min_size(r.min + vec2(20.0, 30.0), vec2(110.0, 200.0));
            pt.rect_filled(tab, CornerRadius::same(10), CARD2);
            pt.text(tab.center_top() + vec2(0.0, 14.0), Align2::CENTER_CENTER, "Tabela", FontId::new(14.0, bold_family()), TEXT);
            let yl = tab.min.y + 60.0;
            let yn = tab.min.y + 160.0;
            pt.text(pos2(tab.min.x + 14.0, yl), Align2::LEFT_CENTER, "L", FontId::new(15.0, bold_family()), WIRE_L);
            pt.text(pos2(tab.min.x + 14.0, yn), Align2::LEFT_CENTER, "N", FontId::new(15.0, bold_family()), WIRE_N);
            let x0 = tab.max.x;
            let lamp = pos2(r.max.x - 170.0, (yl + yn) / 2.0);
            let sw_y = if on_phase { yl } else { yn };
            let sw_x = x0 + 170.0;
            // faza
            let live = Stroke::new(5.0, WIRE_L);
            let neu = Stroke::new(5.0, WIRE_N);
            if on_phase {
                pt.line_segment([pos2(x0, yl), pos2(sw_x - 20.0, yl)], live);
                pt.line_segment([pos2(sw_x + 20.0, yl), pos2(lamp.x, yl)], Stroke::new(5.0, if on { WIRE_L } else { LINE }));
                pt.line_segment([pos2(lamp.x, yl), pos2(lamp.x, lamp.y - 32.0)], Stroke::new(5.0, if on { WIRE_L } else { LINE }));
                pt.line_segment([pos2(lamp.x, lamp.y + 32.0), pos2(lamp.x, yn)], neu);
                pt.line_segment([pos2(lamp.x, yn), pos2(x0, yn)], neu);
            } else {
                pt.line_segment([pos2(x0, yl), pos2(lamp.x, yl)], live);
                pt.line_segment([pos2(lamp.x, yl), pos2(lamp.x, lamp.y - 32.0)], live);
                pt.line_segment([pos2(lamp.x, lamp.y + 32.0), pos2(lamp.x, yn)], Stroke::new(5.0, WIRE_N));
                pt.line_segment([pos2(lamp.x, yn), pos2(sw_x + 20.0, yn)], Stroke::new(5.0, WIRE_N));
                pt.line_segment([pos2(sw_x - 20.0, yn), pos2(x0, yn)], neu);
            }
            switch_sym(pt, pos2(sw_x - 20.0, sw_y), pos2(sw_x + 20.0, sw_y), on);
            pt.text(pos2(sw_x, sw_y + (if on_phase { -34.0 } else { 34.0 })), Align2::CENTER_CENTER, if on { "Çelësi: NDEZUR" } else { "Çelësi: FIKUR" }, FontId::proportional(13.0), MUTED);
            bulb(pt, lamp, 30.0, if on { 1.0 } else { 0.0 });
            if danger {
                pt.circle_stroke(lamp, 42.0, Stroke::new(3.0, RED));
                pt.text(lamp + vec2(50.0, -10.0), Align2::LEFT_CENTER, "230 V këtu!", FontId::new(15.0, bold_family()), RED);
                pt.text(lamp + vec2(50.0, 12.0), Align2::LEFT_CENTER, "edhe pse është fikur", FontId::proportional(13.0), RED);
            } else if !on {
                pt.text(lamp + vec2(50.0, 0.0), Align2::LEFT_CENTER, "0 V – e sigurt", FontId::new(15.0, bold_family()), GREEN);
            }
        });
        ui.add_space(8.0);
        ui.horizontal(|ui| {
            if ui.add(egui::Button::new(RichText::new(if self.s4_on { "Fike çelësin" } else { "Ndize çelësin" }).size(16.0)).min_size(vec2(160.0, 38.0))).clicked() {
                self.s4_on = !self.s4_on;
            }
            ui.add_space(20.0);
            ui.label("Ku është lidhur çelësi?");
            ui.radio_value(&mut self.s4_phase, true, RichText::new("Në fazë (saktë)").size(15.0));
            ui.radio_value(&mut self.s4_phase, false, RichText::new("Në neutral (gabim)").size(15.0));
        });
        ui.add_space(6.0);
        if danger {
            status(ui, "RREZIK: drita është fikur, por ndriçuesi ka ende fazën. Kush e ndërron llambën mund ta kapë rryma. Prandaj gjithmonë ul siguresën!", RED);
        } else if !on {
            status(ui, "Çelësi ndërpret fazën: ndriçuesi nuk ka tension. Kjo është lidhja e saktë.", GREEN);
        } else {
            note(ui, "Fike çelësin dhe krahaso dy mënyrat e lidhjes.");
        }
    }

    // ------------------------------------------------ 5: seri / paralel
    fn sim5(&mut self, ui: &mut egui::Ui) {
        let par = self.s5_parallel;
        let burnt = self.s5_burnt;
        let ok = burnt.iter().filter(|b| !**b).count();
        let any_burnt = ok < 3;
        let r1 = 529.0f32; // llambë 100 W në 230 V
        let (volt_each, total_i): ([f32; 3], f32) = if par {
            (
                [0, 1, 2].map(|k| if burnt[k] { 0.0 } else { 230.0 }),
                ok as f32 * 230.0 / r1,
            )
        } else if any_burnt {
            ([0.0; 3], 0.0)
        } else {
            ([230.0 / 3.0; 3], 230.0 / (3.0 * r1))
        };
        canvas(ui, 250.0, |pt, r, _| {
            let x0 = r.min.x + 40.0;
            let x1 = r.max.x - 60.0;
            let top = r.min.y + 50.0;
            let bot = r.max.y - 40.0;
            pt.text(pos2(x0, top - 30.0), Align2::LEFT_CENTER, "230 V", FontId::new(14.0, bold_family()), ACCENT);
            let xs = [x0 + (x1 - x0) * 0.25, x0 + (x1 - x0) * 0.5, x0 + (x1 - x0) * 0.75];
            if par {
                pt.line_segment([pos2(x0, top), pos2(x1, top)], Stroke::new(4.0, WIRE_L));
                pt.line_segment([pos2(x0, bot), pos2(x1, bot)], Stroke::new(4.0, WIRE_N));
                for k in 0..3 {
                    let c = pos2(xs[k], (top + bot) / 2.0);
                    pt.line_segment([pos2(xs[k], top), pos2(xs[k], c.y - 28.0)], Stroke::new(3.0, WIRE_L));
                    pt.line_segment([pos2(xs[k], c.y + 28.0), pos2(xs[k], bot)], Stroke::new(3.0, WIRE_N));
                    lamp_state(pt, c, burnt[k], volt_each[k]);
                }
            } else {
                let y = (top + bot) / 2.0;
                pt.line_segment([pos2(x0, top), pos2(x0, y)], Stroke::new(4.0, WIRE_L));
                pt.line_segment([pos2(x0, y), pos2(xs[0] - 28.0, y)], Stroke::new(4.0, WIRE_L));
                for k in 0..3 {
                    let c = pos2(xs[k], y);
                    let nx = if k < 2 { xs[k + 1] - 28.0 } else { x1 };
                    pt.line_segment([pos2(c.x + 28.0, y), pos2(nx, y)], Stroke::new(4.0, WIRE_GRAY));
                    lamp_state(pt, c, burnt[k], volt_each[k]);
                }
                pt.line_segment([pos2(x1, y), pos2(x1, bot)], Stroke::new(4.0, WIRE_N));
                pt.line_segment([pos2(x1, bot), pos2(x0, bot)], Stroke::new(4.0, WIRE_N));
                pt.line_segment([pos2(x0, top), pos2(x0 + 10.0, top)], Stroke::new(4.0, WIRE_L));
            }
            pt.text(pos2(r.max.x - 20.0, r.min.y + 20.0), Align2::RIGHT_CENTER, format!("Rryma totale: {:.2} A", total_i), FontId::new(14.0, bold_family()), BLUE);
        });
        ui.add_space(8.0);
        ui.horizontal(|ui| {
            ui.radio_value(&mut self.s5_parallel, false, RichText::new("Në seri").size(16.0));
            ui.radio_value(&mut self.s5_parallel, true, RichText::new("Në paralel").size(16.0));
            ui.add_space(24.0);
            for k in 0..3 {
                ui.checkbox(&mut self.s5_burnt[k], RichText::new(format!("Llamba {} e djegur", k + 1)).size(15.0));
            }
        });
        ui.add_space(6.0);
        if par {
            status(ui, "Paralel: secila llambë merr 230 V dhe ndriçon plotësisht. Nëse njëra digjet, të tjerat vazhdojnë. Kështu janë lidhur gjërat në shtëpi.", GREEN);
        } else if any_burnt {
            status(ui, "Seri: një llambë e djegur e ndërpret rrugën e vetme të rrymës – fiken të gjitha.", RED);
        } else {
            status(ui, "Seri: tensioni ndahet (rreth 77 V secila), prandaj ndriçojnë dobët. Provo të djegësh njërën.", ACCENT);
        }
    }

    // ------------------------------------------------ 6: alternativë
    fn sim6(&mut self, ui: &mut egui::Ui) {
        let lit = (self.s6_a == self.s6_b) ^ (self.s6_use_k && self.s6_k);
        let (a, b, k, use_k) = (self.s6_a, self.s6_b, self.s6_k, self.s6_use_k);
        let clicked = canvas_click(ui, 260.0, |pt, r, _| {
            let y1 = r.min.y + 80.0;
            let y2 = r.min.y + 160.0;
            let yc = (y1 + y2) / 2.0;
            let ax = r.min.x + 160.0;
            let bx = r.max.x - 250.0;
            let lamp = pos2(r.max.x - 110.0, yc);
            pt.line_segment([pos2(r.min.x + 20.0, yc), pos2(ax - 40.0, yc)], Stroke::new(5.0, WIRE_L));
            pt.text(pos2(r.min.x + 20.0, yc - 16.0), Align2::LEFT_CENTER, "L", FontId::new(14.0, bold_family()), WIRE_L);
            // çelësi A
            let a_to = if a { y1 } else { y2 };
            pt.line_segment([pos2(ax - 40.0, yc), pos2(ax, a_to)], Stroke::new(4.0, TEXT));
            for y in [y1, y2] {
                pt.circle_filled(pos2(ax, y), 5.0, TEXT);
            }
            pt.circle_filled(pos2(ax - 40.0, yc), 6.0, ACCENT);
            pt.text(pos2(ax - 20.0, y2 + 40.0), Align2::CENTER_CENTER, "Çelësi A (kliko)", FontId::new(14.0, bold_family()), TEXT);
            // korrierët
            let (kx0, kx1) = ((ax + bx) / 2.0 - 40.0, (ax + bx) / 2.0 + 40.0);
            if use_k {
                pt.line_segment([pos2(ax, y1), pos2(kx0, y1)], Stroke::new(3.5, WIRE_GRAY));
                pt.line_segment([pos2(ax, y2), pos2(kx0, y2)], Stroke::new(3.5, WIRE_GRAY));
                pt.line_segment([pos2(kx1, y1), pos2(bx, y1)], Stroke::new(3.5, WIRE_GRAY));
                pt.line_segment([pos2(kx1, y2), pos2(bx, y2)], Stroke::new(3.5, WIRE_GRAY));
                let kr = Rect::from_min_max(pos2(kx0, y1 - 20.0), pos2(kx1, y2 + 20.0));
                pt.rect_stroke(kr, CornerRadius::same(8), Stroke::new(1.0, LINE), StrokeKind::Outside);
                if k {
                    pt.line_segment([pos2(kx0, y1), pos2(kx1, y2)], Stroke::new(3.5, TEXT));
                    pt.line_segment([pos2(kx0, y2), pos2(kx1, y1)], Stroke::new(3.5, TEXT));
                } else {
                    pt.line_segment([pos2(kx0, y1), pos2(kx1, y1)], Stroke::new(3.5, TEXT));
                    pt.line_segment([pos2(kx0, y2), pos2(kx1, y2)], Stroke::new(3.5, TEXT));
                }
                pt.text(pos2((kx0 + kx1) / 2.0, y2 + 40.0), Align2::CENTER_CENTER, "Kryqëzuesi (kliko)", FontId::new(14.0, bold_family()), TEXT);
            } else {
                pt.line_segment([pos2(ax, y1), pos2(bx, y1)], Stroke::new(3.5, WIRE_GRAY));
                pt.line_segment([pos2(ax, y2), pos2(bx, y2)], Stroke::new(3.5, WIRE_GRAY));
                pt.text(pos2((ax + bx) / 2.0, y1 - 14.0), Align2::CENTER_CENTER, "korrieri 1", FontId::proportional(12.0), MUTED);
                pt.text(pos2((ax + bx) / 2.0, y2 + 14.0), Align2::CENTER_CENTER, "korrieri 2", FontId::proportional(12.0), MUTED);
            }
            // çelësi B
            let b_to = if b { y1 } else { y2 };
            for y in [y1, y2] {
                pt.circle_filled(pos2(bx, y), 5.0, TEXT);
            }
            pt.line_segment([pos2(bx + 40.0, yc), pos2(bx, b_to)], Stroke::new(4.0, TEXT));
            pt.circle_filled(pos2(bx + 40.0, yc), 6.0, ACCENT);
            pt.text(pos2(bx + 20.0, y2 + 40.0), Align2::CENTER_CENTER, "Çelësi B (kliko)", FontId::new(14.0, bold_family()), TEXT);
            pt.line_segment([pos2(bx + 40.0, yc), pos2(lamp.x - 30.0, yc)], Stroke::new(5.0, if lit { WIRE_L } else { LINE }));
            bulb(pt, lamp, 30.0, if lit { 1.0 } else { 0.0 });
            pt.line_segment([pos2(lamp.x, lamp.y + 30.0), pos2(lamp.x, r.max.y - 10.0)], Stroke::new(5.0, WIRE_N));
            pt.text(pos2(lamp.x + 10.0, r.max.y - 20.0), Align2::LEFT_CENTER, "N", FontId::new(14.0, bold_family()), WIRE_N);
            // zonat e klikimit
            let za = Rect::from_center_size(pos2(ax - 20.0, yc), vec2(90.0, 130.0));
            let zb = Rect::from_center_size(pos2(bx + 20.0, yc), vec2(90.0, 130.0));
            let zk = Rect::from_min_max(pos2(kx0, y1 - 20.0), pos2(kx1, y2 + 20.0));
            vec![(1u8, za), (2, zb), (3, zk)]
        });
        match clicked {
            Some(1) => self.s6_a = !self.s6_a,
            Some(2) => self.s6_b = !self.s6_b,
            Some(3) if self.s6_use_k => self.s6_k = !self.s6_k,
            _ => {}
        }
        ui.add_space(8.0);
        ui.horizontal(|ui| {
            if ui.button(RichText::new("Lëviz A").size(15.0)).clicked() {
                self.s6_a = !self.s6_a;
            }
            if ui.button(RichText::new("Lëviz B").size(15.0)).clicked() {
                self.s6_b = !self.s6_b;
            }
            ui.add_space(20.0);
            ui.checkbox(&mut self.s6_use_k, RichText::new("Shto çelës kryqëzues (vendi i 3-të)").size(15.0));
        });
        ui.add_space(6.0);
        if lit {
            status(ui, "Drita është NDEZUR – rryma gjen rrugë nëpër njërin korrier.", GREEN);
        } else {
            status(ui, "Drita është FIKUR – çelësat janë në korrierë të ndryshëm. Lëviz cilindo çelës.", ACCENT);
        }
    }

    // ------------------------------------------------ 7: kabllo dhe siguresë
    fn sim7(&mut self, ui: &mut egui::Ui) {
        let i = self.s7_load / 230.0;
        let (cname, cap) = CABLES[self.s7_cable];
        let br = BREAKERS[self.s7_breaker];
        let trips = i > br;
        let oversized = br > cap;
        let ratio = if trips { 0.0 } else { i / cap };
        canvas(ui, 220.0, |pt, r, t| {
            let y = r.center().y;
            let brk = Rect::from_center_size(pos2(r.min.x + 80.0, y), vec2(60.0, 110.0));
            pt.rect_filled(brk, CornerRadius::same(8), Color32::WHITE);
            let lever = Rect::from_center_size(brk.center() + vec2(0.0, if trips { 18.0 } else { -12.0 }), vec2(22.0, 30.0));
            pt.rect_filled(lever, CornerRadius::same(4), if trips { RED } else { Color32::from_rgb(40, 40, 40) });
            pt.text(brk.center_bottom() - vec2(0.0, 14.0), Align2::CENTER_CENTER, format!("B{}", br as u32), FontId::new(13.0, bold_family()), Color32::BLACK);
            pt.text(brk.center_top() - vec2(0.0, 14.0), Align2::CENTER_CENTER, if trips { "U HODH" } else { "Siguresa" }, FontId::new(13.0, bold_family()), if trips { RED } else { MUTED });
            let x0 = brk.max.x;
            let x1 = r.max.x - 150.0;
            let heat = ratio.clamp(0.0, 1.6);
            let col = if heat < 0.8 {
                lerp(GREEN, ACCENT, heat / 0.8)
            } else {
                lerp(ACCENT, RED, ((heat - 0.8) / 0.4).min(1.0))
            };
            let width = 6.0 + self.s7_cable as f32 * 4.0;
            pt.line_segment([pos2(x0, y), pos2(x1, y)], Stroke::new(width, if trips { LINE } else { col }));
            if heat > 1.0 {
                for k in 0..8 {
                    let x = x0 + 40.0 + k as f32 * (x1 - x0 - 80.0) / 7.0;
                    let off = ((t * 3.0 + k as f32) % 1.0) * 26.0;
                    pt.line_segment([pos2(x, y - 14.0 - off), pos2(x + 5.0, y - 24.0 - off)], Stroke::new(2.0, RED));
                }
                pt.text(pos2((x0 + x1) / 2.0, y + 30.0), Align2::CENTER_CENTER, "KABLLOJA PO NXEHET TEPËR", FontId::new(15.0, bold_family()), RED);
            } else {
                pt.text(pos2((x0 + x1) / 2.0, y + 30.0), Align2::CENTER_CENTER, format!("kabllo {cname} (mban rreth {cap:.0} A)"), FontId::proportional(14.0), MUTED);
            }
            let dev = Rect::from_center_size(pos2(x1 + 70.0, y), vec2(120.0, 90.0));
            pt.rect_filled(dev, CornerRadius::same(10), CARD2);
            pt.text(dev.center() - vec2(0.0, 12.0), Align2::CENTER_CENTER, format!("{:.0} W", self.s7_load), FontId::new(17.0, bold_family()), TEXT);
            pt.text(dev.center() + vec2(0.0, 14.0), Align2::CENTER_CENTER, format!("{:.1} A", i), FontId::proportional(15.0), BLUE);
        });
        ui.add_space(8.0);
        ui.add(egui::Slider::new(&mut self.s7_load, 0.0..=8000.0).step_by(100.0).text("Fuqia e pajisjeve (W)"));
        ui.horizontal(|ui| {
            ui.label("Kablloja:");
            for (k, c) in CABLES.iter().enumerate() {
                ui.selectable_value(&mut self.s7_cable, k, RichText::new(c.0).size(15.0));
            }
            ui.add_space(20.0);
            ui.label("Siguresa:");
            for (k, b) in BREAKERS.iter().enumerate() {
                ui.selectable_value(&mut self.s7_breaker, k, RichText::new(format!("B{}", *b as u32)).size(15.0));
            }
        });
        ui.add_space(6.0);
        if oversized && i > cap {
            status(ui, "RREZIK ZJARRI: siguresa është më e madhe se sa mban kablloja. Kablloja nxehet brenda murit dhe siguresa nuk hidhet!", RED);
        } else if trips {
            status(ui, "Siguresa u hodh (mbingarkesë). Mirë – e mbrojti kabllon. Zgjidhja: ndaje ngarkesën në më shumë qarqe.", BLUE);
        } else if oversized {
            status(ui, "Kujdes: tani punon, por siguresa është më e madhe se kablloja. Nëse shton ngarkesë, kablloja nxehet para se siguresa të hidhet.", ACCENT);
        } else {
            status(ui, "Në rregull: kablloja mban më shumë se siguresa, dhe rryma është nën kufirin e siguresës.", GREEN);
        }
    }

    // ------------------------------------------------ 8: FID dhe toka
    fn sim8(&mut self, ui: &mut egui::Ui) {
        let (earth, rcd, fault, touch) = (self.s8_earth, self.s8_rcd, self.s8_fault, self.s8_touch);
        let tripped = fault && rcd && (earth || touch);
        let case_live = fault && !earth && !tripped;
        canvas(ui, 280.0, |pt, r, _| {
            // tabela me FID
            let tab = Rect::from_min_size(r.min + vec2(20.0, 30.0), vec2(120.0, 160.0));
            pt.rect_filled(tab, CornerRadius::same(10), CARD2);
            pt.text(tab.center_top() + vec2(0.0, 14.0), Align2::CENTER_CENTER, "Tabela", FontId::new(14.0, bold_family()), TEXT);
            let fid = Rect::from_center_size(tab.center() + vec2(0.0, 10.0), vec2(70.0, 80.0));
            if rcd {
                pt.rect_filled(fid, CornerRadius::same(6), Color32::WHITE);
                pt.text(fid.center() - vec2(0.0, 18.0), Align2::CENTER_CENTER, "FID", FontId::new(13.0, bold_family()), Color32::BLACK);
                pt.text(fid.center(), Align2::CENTER_CENTER, "30 mA", FontId::proportional(12.0), Color32::BLACK);
                pt.text(fid.center() + vec2(0.0, 22.0), Align2::CENTER_CENTER, if tripped { "U HODH" } else { "lart" }, FontId::new(12.0, bold_family()), if tripped { RED } else { GREEN });
            } else {
                pt.text(fid.center(), Align2::CENTER_CENTER, "pa FID", FontId::proportional(14.0), MUTED);
            }
            // lavatriçja
            let m = Rect::from_min_size(pos2(r.min.x + 300.0, r.min.y + 40.0), vec2(170.0, 190.0));
            pt.rect_filled(m, CornerRadius::same(12), if case_live { Color32::from_rgb(0x6a, 0x2a, 0x26) } else { Color32::from_rgb(0xdd, 0xdb, 0xd5) });
            pt.circle_filled(m.center() + vec2(0.0, 16.0), 52.0, Color32::from_rgb(0x55, 0x5a, 0x60));
            pt.circle_filled(m.center() + vec2(0.0, 16.0), 38.0, Color32::from_rgb(0x8a, 0xa5, 0xbd));
            pt.text(m.center_top() + vec2(0.0, 16.0), Align2::CENTER_CENTER, if case_live { "TRUPI: 230 V!" } else { "Trupi: 0 V" }, FontId::new(13.0, bold_family()), if case_live { Color32::WHITE } else { Color32::BLACK });
            // kabllot
            let live_on = !tripped;
            pt.line_segment([pos2(tab.max.x, tab.min.y + 40.0), pos2(m.min.x, tab.min.y + 40.0)], Stroke::new(4.0, if live_on { WIRE_L } else { LINE }));
            pt.line_segment([pos2(tab.max.x, tab.min.y + 70.0), pos2(m.min.x, tab.min.y + 70.0)], Stroke::new(4.0, WIRE_N));
            if earth {
                pe_line(pt, pos2(tab.max.x, tab.min.y + 130.0), pos2(m.min.x, tab.min.y + 130.0));
            } else {
                pt.text(pos2((tab.max.x + m.min.x) / 2.0, tab.min.y + 130.0), Align2::CENTER_CENTER, "(pa tokë)", FontId::proportional(13.0), RED);
            }
            if fault {
                let f = pos2(m.min.x + 18.0, tab.min.y + 40.0);
                pt.line_segment([f, f + vec2(14.0, 12.0)], Stroke::new(3.0, RED));
                pt.line_segment([f + vec2(14.0, 12.0), f + vec2(6.0, 18.0)], Stroke::new(3.0, RED));
                pt.line_segment([f + vec2(6.0, 18.0), f + vec2(22.0, 30.0)], Stroke::new(3.0, RED));
                pt.text(f + vec2(28.0, 22.0), Align2::LEFT_CENTER, "defekt", FontId::new(12.0, bold_family()), RED);
            }
            // personi
            if touch {
                let px = m.max.x + 60.0;
                let head = pos2(px, m.min.y + 40.0);
                let col = if fault && !earth && !tripped || fault && !earth && rcd { RED } else { TEXT };
                pt.circle_stroke(head, 14.0, Stroke::new(2.5, col));
                pt.line_segment([head + vec2(0.0, 14.0), head + vec2(0.0, 90.0)], Stroke::new(2.5, col));
                pt.line_segment([head + vec2(0.0, 40.0), pos2(m.max.x, head.y + 50.0)], Stroke::new(2.5, col));
                pt.line_segment([head + vec2(0.0, 90.0), head + vec2(-16.0, 150.0)], Stroke::new(2.5, col));
                pt.line_segment([head + vec2(0.0, 90.0), head + vec2(16.0, 150.0)], Stroke::new(2.5, col));
            }
            pt.line_segment([pos2(m.min.x - 20.0, m.max.y + 22.0), pos2(r.max.x - 20.0, m.max.y + 22.0)], Stroke::new(3.0, WIRE_PE_G));
            pt.text(pos2(r.max.x - 24.0, m.max.y + 36.0), Align2::RIGHT_CENTER, "dyshemeja / toka", FontId::proportional(12.0), MUTED);
        });
        ui.add_space(8.0);
        ui.horizontal(|ui| {
            ui.checkbox(&mut self.s8_earth, RichText::new("Ka tokë (PE)").size(15.0));
            ui.checkbox(&mut self.s8_rcd, RichText::new("Ka FID 30 mA").size(15.0));
            ui.checkbox(&mut self.s8_fault, RichText::new("Izolimi u prish (defekt)").size(15.0));
            ui.checkbox(&mut self.s8_touch, RichText::new("Dikush e prek lavatriçen").size(15.0));
        });
        ui.add_space(6.0);
        let (msg, col) = if !fault {
            ("Gjithçka normale. Trupi i lavatriçes ka 0 V. Aktivizo \"Izolimi u prish\" për të parë çfarë ndodh.", GREEN)
        } else if earth && rcd {
            ("FID-i u hodh menjëherë: rryma iku nëpër tokë. Lavatriçja u fik dhe askush nuk rrezikohet. Kjo është mbrojtja më e mirë.", GREEN)
        } else if earth {
            ("Rryma e defektit ikën nëpër tokë. Nëse defekti është i fortë, siguresa automatike hidhet. Nëse është i dobët, mund të mbetet tension i rrezikshëm pa u hedhur asgjë. Prandaj duhet edhe FID.", ACCENT)
        } else if rcd && touch {
            ("Të godet rryma, por FID-i e ndërpret brenda rreth 30 ms. E ndien goditjen, por zakonisht shpëton. FID-i të shpëtoi jetën.", ACCENT)
        } else if rcd {
            ("Trupi i lavatriçes ka 230 V dhe ende asgjë nuk është hedhur. Rreziku pret dikë që ta prekë (atëherë FID-i hidhet).", ACCENT)
        } else if touch {
            ("RREZIK VDEKJEJE: rryma kalon nëpër trupin e personit dhe asgjë nuk e ndërpret. As tokë, as FID.", RED)
        } else {
            ("Trupi i lavatriçes ka 230 V. Kushdo që e prek rrezikon jetën. Pa tokë dhe pa FID nuk ka asnjë mbrojtje.", RED)
        };
        status(ui, msg, col);
    }
}

// ------------------------------------------------ vizatimi

fn canvas(ui: &mut egui::Ui, h: f32, f: impl FnOnce(&Painter, Rect, f32)) {
    let w = ui.available_width();
    let (resp, pt) = ui.allocate_painter(vec2(w, h), Sense::hover());
    let r = resp.rect;
    pt.rect_filled(r, CornerRadius::same(14), CARD);
    pt.rect_stroke(r, CornerRadius::same(14), Stroke::new(1.0, LINE), StrokeKind::Inside);
    let t = ui.input(|i| i.time) as f32;
    f(&pt, r, t);
    ui.ctx().request_repaint();
}

fn canvas_click(ui: &mut egui::Ui, h: f32, f: impl FnOnce(&Painter, Rect, f32) -> Vec<(u8, Rect)>) -> Option<u8> {
    let w = ui.available_width();
    let (resp, pt) = ui.allocate_painter(vec2(w, h), Sense::click());
    let r = resp.rect;
    pt.rect_filled(r, CornerRadius::same(14), CARD);
    pt.rect_stroke(r, CornerRadius::same(14), Stroke::new(1.0, LINE), StrokeKind::Inside);
    let t = ui.input(|i| i.time) as f32;
    let zones = f(&pt, r, t);
    if let Some(pos) = resp.hover_pos() {
        for (_, z) in &zones {
            if z.contains(pos) {
                ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
            }
        }
    }
    if resp.clicked() {
        if let Some(pos) = resp.interact_pointer_pos() {
            for (id, z) in zones {
                if z.contains(pos) {
                    return Some(id);
                }
            }
        }
    }
    None
}

fn along(path: &[Pos2], mut d: f32) -> Pos2 {
    for w in path.windows(2) {
        let len = (w[1] - w[0]).length();
        if d <= len {
            return w[0] + (w[1] - w[0]) * (d / len);
        }
        d -= len;
    }
    path[path.len() - 1]
}

fn lerp(a: Color32, b: Color32, t: f32) -> Color32 {
    let t = t.clamp(0.0, 1.0);
    let m = |x: u8, y: u8| (x as f32 + (y as f32 - x as f32) * t) as u8;
    Color32::from_rgb(m(a.r(), b.r()), m(a.g(), b.g()), m(a.b(), b.b()))
}

pub fn bulb(pt: &Painter, c: Pos2, r: f32, bright: f32) {
    let b = bright.clamp(0.0, 1.0);
    if b > 0.01 {
        for k in (1..=4).rev() {
            let a = (b * 40.0 / k as f32) as u8;
            pt.circle_filled(c, r + k as f32 * 9.0 * b, Color32::from_rgba_unmultiplied(255, 200, 90, a));
        }
    }
    let fill = lerp(Color32::from_rgb(0x4a, 0x47, 0x40), Color32::from_rgb(255, 226, 140), b);
    pt.circle_filled(c, r, fill);
    pt.circle_stroke(c, r, Stroke::new(2.0, Color32::from_rgb(0x20, 0x1e, 0x1b)));
    let d = r * 0.6;
    let s = Stroke::new(2.0, Color32::from_rgb(0x30, 0x2c, 0x26));
    pt.line_segment([c + vec2(-d, -d), c + vec2(d, d)], s);
    pt.line_segment([c + vec2(d, -d), c + vec2(-d, d)], s);
}

fn lamp_state(pt: &Painter, c: Pos2, burnt: bool, volts: f32) {
    let bright = (volts / 230.0).powf(1.2);
    bulb(pt, c, 26.0, if burnt { 0.0 } else { bright });
    if burnt {
        pt.text(c + vec2(0.0, 44.0), Align2::CENTER_CENTER, "e djegur", FontId::new(13.0, bold_family()), RED);
    } else {
        pt.text(c + vec2(34.0, -26.0), Align2::LEFT_CENTER, format!("{:.0} V", volts), FontId::proportional(13.0), MUTED);
    }
}

fn switch_sym(pt: &Painter, a: Pos2, b: Pos2, closed: bool) {
    pt.circle_filled(a, 5.0, TEXT);
    pt.circle_filled(b, 5.0, TEXT);
    let end = if closed { b } else { b + vec2(-6.0, -26.0) };
    pt.line_segment([a, end], Stroke::new(4.0, TEXT));
}

fn pe_line(pt: &Painter, a: Pos2, b: Pos2) {
    let len = (b - a).length();
    let n = (len / 12.0) as i32;
    let dir = (b - a) / len;
    for k in 0..n {
        let p0 = a + dir * (k as f32 * 12.0);
        let p1 = a + dir * ((k as f32 * 12.0 + 12.0).min(len));
        pt.line_segment([p0, p1], Stroke::new(4.0, if k % 2 == 0 { WIRE_PE_G } else { WIRE_PE_Y }));
    }
}

fn reading(pt: &Painter, p: Pos2, label: &str, value: &str, col: Color32) {
    pt.text(p, Align2::LEFT_TOP, label, FontId::proportional(13.0), MUTED);
    pt.text(p + vec2(0.0, 18.0), Align2::LEFT_TOP, value, FontId::new(24.0, bold_family()), col);
}

fn status(ui: &mut egui::Ui, msg: &str, col: Color32) {
    let bg = if col == GREEN {
        GREEN_BG
    } else if col == RED {
        RED_BG
    } else if col == BLUE {
        BLUE_BG
    } else {
        ACCENT_BG
    };
    egui::Frame::new()
        .fill(bg)
        .stroke(Stroke::new(1.0, col))
        .corner_radius(CornerRadius::same(10))
        .inner_margin(Margin::symmetric(16, 12))
        .show(ui, |ui| {
            ui.set_width(ui.available_width());
            ui.label(RichText::new(msg).size(16.0).color(TEXT));
        });
}

fn note(ui: &mut egui::Ui, msg: &str) {
    ui.label(RichText::new(msg).size(15.0).color(MUTED));
}

