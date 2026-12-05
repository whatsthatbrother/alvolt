use eframe::egui::{self, Color32, CornerRadius, FontData, FontDefinitions, FontFamily, Pos2, Rect, Stroke};
use std::sync::Arc;

pub const BG: Color32 = Color32::from_rgb(0x1b, 0x1a, 0x18);
pub const PANEL: Color32 = Color32::from_rgb(0x22, 0x21, 0x1e);
pub const CARD: Color32 = Color32::from_rgb(0x29, 0x27, 0x24);
pub const CARD2: Color32 = Color32::from_rgb(0x33, 0x31, 0x2d);
pub const LINE: Color32 = Color32::from_rgb(0x45, 0x42, 0x3d);
pub const TEXT: Color32 = Color32::from_rgb(0xEE, 0xEA, 0xE3);
pub const MUTED: Color32 = Color32::from_rgb(0xB1, 0xAC, 0xA2);
pub const MUTED2: Color32 = Color32::from_rgb(0x86, 0x82, 0x7a);
pub const ACCENT: Color32 = Color32::from_rgb(0xE8, 0xA3, 0x3D);
pub const ACCENT_DIM: Color32 = Color32::from_rgb(0x9a, 0x6c, 0x2a);
pub const ACCENT_BG: Color32 = Color32::from_rgb(0x3a, 0x2f, 0x1e);
pub const GREEN: Color32 = Color32::from_rgb(0x74, 0xC6, 0x5E);
pub const GREEN_BG: Color32 = Color32::from_rgb(0x23, 0x33, 0x1f);
pub const RED: Color32 = Color32::from_rgb(0xE8, 0x5D, 0x55);
pub const RED_BG: Color32 = Color32::from_rgb(0x3d, 0x22, 0x20);
pub const BLUE: Color32 = Color32::from_rgb(0x6F, 0xA8, 0xEC);
pub const BLUE_BG: Color32 = Color32::from_rgb(0x1f, 0x2b, 0x3a);
pub const WIRE_L: Color32 = Color32::from_rgb(0xB0, 0x63, 0x2E);
pub const WIRE_N: Color32 = Color32::from_rgb(0x3D, 0x86, 0xE0);
pub const WIRE_PE_G: Color32 = Color32::from_rgb(0x3f, 0xa3, 0x3f);
pub const WIRE_PE_Y: Color32 = Color32::from_rgb(0xF2, 0xCF, 0x2A);
pub const WIRE_GRAY: Color32 = Color32::from_rgb(0x9a, 0x96, 0x8e);

pub fn bold_family() -> FontFamily {
    FontFamily::Name("bold".into())
}

fn read_first(paths: &[&str]) -> Option<Vec<u8>> {
    paths.iter().find_map(|p| std::fs::read(p).ok())
}

pub fn setup(ctx: &egui::Context) {
    let mut fonts = FontDefinitions::default();
    let regular = read_first(&[
        "C:\\Windows\\Fonts\\segoeui.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]);
    let boldf = read_first(&[
        "C:\\Windows\\Fonts\\seguisb.ttf",
        "C:\\Windows\\Fonts\\segoeuib.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]);
    let defaults = fonts.families.get(&FontFamily::Proportional).cloned().unwrap_or_default();
    let mut bold_list = Vec::new();
    if let Some(b) = boldf {
        fonts.font_data.insert("ui-bold".into(), Arc::new(FontData::from_owned(b)));
        bold_list.push("ui-bold".to_string());
    }
    if let Some(r) = regular {
        fonts.font_data.insert("ui-regular".into(), Arc::new(FontData::from_owned(r)));
        if let Some(f) = fonts.families.get_mut(&FontFamily::Proportional) {
            f.insert(0, "ui-regular".into());
        }
        if bold_list.is_empty() {
            bold_list.push("ui-regular".into());
        }
    }
    bold_list.extend(defaults);
    fonts.families.insert(bold_family(), bold_list);
    ctx.set_fonts(fonts);

    ctx.all_styles_mut(|style| {
        let v = &mut style.visuals;
        *v = egui::Visuals::dark();
        v.panel_fill = BG;
        v.window_fill = PANEL;
        v.extreme_bg_color = CARD2;
        v.override_text_color = Some(TEXT);
        v.selection.bg_fill = ACCENT_DIM;
        v.selection.stroke = Stroke::new(1.0, ACCENT);
        v.hyperlink_color = ACCENT;
        for w in [&mut v.widgets.inactive, &mut v.widgets.hovered, &mut v.widgets.active, &mut v.widgets.open] {
            w.corner_radius = CornerRadius::same(8);
        }
        v.widgets.inactive.weak_bg_fill = CARD;
        v.widgets.inactive.bg_fill = CARD2;
        v.widgets.inactive.bg_stroke = Stroke::new(1.0, LINE);
        v.widgets.hovered.weak_bg_fill = CARD2;
        v.widgets.hovered.bg_fill = LINE;
        v.widgets.hovered.bg_stroke = Stroke::new(1.0, ACCENT_DIM);
        v.widgets.active.weak_bg_fill = LINE;
        v.widgets.active.bg_fill = ACCENT_DIM;
        v.widgets.noninteractive.bg_stroke = Stroke::new(1.0, LINE);
        style.spacing.item_spacing = egui::vec2(10.0, 8.0);
        style.spacing.button_padding = egui::vec2(14.0, 8.0);
        style.spacing.slider_width = 320.0;
        style.spacing.interact_size.y = 26.0;
        use egui::{FontId, TextStyle};
        style.text_styles.insert(TextStyle::Body, FontId::proportional(16.0));
        style.text_styles.insert(TextStyle::Button, FontId::proportional(15.0));
        style.text_styles.insert(TextStyle::Small, FontId::proportional(12.5));
        style.text_styles.insert(TextStyle::Heading, FontId::new(24.0, bold_family()));
    });
}

const BOLT: [(f32, f32); 7] = [(0.60, 0.06), (0.22, 0.56), (0.46, 0.56), (0.38, 0.94), (0.80, 0.40), (0.55, 0.40), (0.66, 0.06)];

fn inside(poly: &[(f32, f32)], x: f32, y: f32) -> bool {
    let mut c = false;
    let n = poly.len();
    let mut j = n - 1;
    for i in 0..n {
        let (xi, yi) = poly[i];
        let (xj, yj) = poly[j];
        if ((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi) {
            c = !c;
        }
        j = i;
    }
    c
}

/// Ikona e dritares: rrufe portokalli mbi katror të errët.
pub fn make_icon(size: u32) -> egui::IconData {
    let mut rgba = vec![0u8; (size * size * 4) as usize];
    let s = size as f32;
    let r = s * 0.22;
    for py in 0..size {
        for px in 0..size {
            let (x, y) = (px as f32 + 0.5, py as f32 + 0.5);
            // katror me kënde të rrumbullakëta
            let cx = x.clamp(r, s - r);
            let cy = y.clamp(r, s - r);
            let inside_sq = (x - cx).powi(2) + (y - cy).powi(2) <= r * r;
            if !inside_sq {
                continue;
            }
            let i = ((py * size + px) * 4) as usize;
            let (u, v) = (x / s, y / s);
            let col = if inside(&BOLT, u, v) { [0xE8, 0xA3, 0x3D] } else { [0x24, 0x22, 0x1f] };
            rgba[i..i + 4].copy_from_slice(&[col[0], col[1], col[2], 255]);
        }
    }
    egui::IconData { rgba, width: size, height: size }
}

pub fn paint_logo(p: &egui::Painter, rect: Rect) {
    p.rect_filled(rect, CornerRadius::same(8), CARD2);
    let pts: Vec<Pos2> = BOLT
        .iter()
        .map(|&(u, v)| Pos2::new(rect.min.x + u * rect.width(), rect.min.y + v * rect.height()))
        .collect();
    // rrufeja nuk është konvekse: e vizatojmë si dy trekëndësha + vija
    let tri = |a: usize, b: usize, c: usize| {
        egui::Shape::convex_polygon(vec![pts[a], pts[b], pts[c]], ACCENT, Stroke::NONE)
    };
    p.add(tri(0, 1, 2));
    p.add(tri(0, 2, 6));
    p.add(tri(2, 5, 6));
    p.add(tri(5, 3, 4));
    p.add(tri(2, 3, 5));
}
