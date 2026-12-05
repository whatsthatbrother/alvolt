// Ndihma: si përdoret programi, shkurtesat, siguria dhe fjalori.

use crate::theme::*;
use crate::{Nav, Section, bold, chip_button};
use eframe::egui::{self, CornerRadius, Margin, RichText, Stroke, vec2};

const GLOSSARY: &[(&str, &str, &str)] = &[
    ("Tensioni", "Voltage", "\"Shtypja\" elektrike, në volt (V)"),
    ("Rryma", "Current", "Sa elektrone kalojnë, në amper (A)"),
    ("Rezistenca", "Resistance", "Pengimi i rrymës, në ohm (Ω)"),
    ("Fuqia", "Power", "Puna në sekondë, në vat (W)"),
    ("Energjia", "Energy", "Fuqia × koha, në kWh – këtë e paguan"),
    ("Faza (L)", "Phase / Live", "Përçuesi me 230 V – i rrezikshëm"),
    ("Neutrali (N)", "Neutral", "Rruga e kthimit të rrymës"),
    ("Toka (PE)", "Protective earth", "Përçuesi verdhë-jeshil i sigurisë"),
    ("Siguresë automatike", "Circuit breaker (MCB)", "Mbron kabllon"),
    ("FID", "RCD / RCCB", "Mbron njerëzit, 30 mA"),
    ("RCBO", "RCBO", "FID + siguresë në një pajisje"),
    ("Mbrojtës i mbitensionit", "Surge protector (SPD)", "Mbron elektronikën nga rrufetë"),
    ("Qark i shkurtër", "Short circuit", "Faza prek direkt neutralin ose tokën"),
    ("Mbingarkesë", "Overload", "Më shumë rrymë se sa mban kablloja"),
    ("Kutia shpërndarëse", "Junction box", "Ku bashkohen kabllot"),
    ("Çelës alternativ", "Two-way switch", "Ndez dritën nga dy vende"),
    ("Seksioni", "Cross-section", "Trashësia e bakrit në mm²"),
    ("Rënia e tensionit", "Voltage drop", "Tensioni që humbet në kabllo të gjata"),
    ("Kapikore", "Ferrule", "Tub metalik për fundin e përçuesit me fije"),
    ("Tokëzimi", "Earthing / Grounding", "Lidhja me tokën"),
];

pub fn show(ui: &mut egui::Ui, nav: &mut Option<Nav>) {
    egui::ScrollArea::vertical().id_salt("ndihma").auto_shrink([false, false]).show(ui, |ui| {
        ui.label(bold("Ndihma", 26.0).color(TEXT));
        ui.label(RichText::new("Si përdoret AL Simulator, shkurtesat, rregullat e sigurisë dhe fjalori.").size(15.0).color(MUTED));
        ui.add_space(14.0);

        card(ui, "Rruga e rekomanduar e mësimit", |ui| {
            let steps: [(&str, &str, Option<Nav>); 5] = [
                ("1", "Akademia, fazat 1–4: bazat, faza/neutrali/toka dhe qarku i llambës.", Some(Nav::Section(Section::Academy))),
                ("2", "Simulatori, misionet 1–3: lidh vetë llambën, çelësin dhe prizat.", Some(Nav::Section(Section::Simulator))),
                ("3", "Akademia, fazat 5–8: paraleli, çelësat alternativë, kabllot, siguresat dhe FID-i.", Some(Nav::Section(Section::Academy))),
                ("4", "Simulatori, misionet 4–5: dhoma e plotë dhe gjetja e gabimeve.", Some(Nav::Section(Section::Simulator))),
                ("5", "Provimi final. Kur të duhet ndonjë pajisje, hape në Katalog.", Some(Nav::Section(Section::Exams))),
            ];
            for (n, t, target) in steps {
                ui.allocate_ui_with_layout(vec2(ui.available_width(), 34.0), egui::Layout::left_to_right(egui::Align::Center), |ui| {
                    ui.set_min_height(34.0);
                    ui.label(bold(n, 16.0).color(ACCENT));
                    ui.label(RichText::new(t).size(15.5));
                    if let Some(tg) = target {
                        if chip_button(ui, "Hape").clicked() {
                            *nav = Some(tg);
                        }
                    }
                });
                ui.add_space(2.0);
            }
        });

        card(ui, "Katër pjesët e programit", |ui| {
            for (t, d) in [
                ("Akademia", "Mësimet nga zero. Çdo fazë: Hyrja → Mëso → Provo → Testi."),
                ("Simulatori", "Dhoma ku tërheq përçuesit L, N, PE, ngre siguresën dhe e kontrollon instalimin si elektricist."),
                ("Katalogu", "Çdo pajisje (kabllo, siguresë, FID, prizë, WAGO…) me figurë, të dhëna teknike dhe gabimet e zakonshme."),
                ("Provimet", "Rezultatet e testeve dhe provimi final."),
            ] {
                ui.horizontal_wrapped(|ui| {
                    ui.label(bold(t, 15.5).color(ACCENT));
                    ui.label(RichText::new(d).size(15.5));
                });
            }
        });

        card(ui, "Shkurtesat", |ui| {
            egui::Grid::new("keys").num_columns(2).spacing(vec2(24.0, 8.0)).show(ui, |ui| {
                for (k, d) in [
                    ("F1", "Në Simulator, mbi një pajisje: hap faqen e saj në Katalog. Gjetkë: hap Ndihmën."),
                    ("Ctrl + F", "Hap Katalogun dhe kërkimin."),
                    ("Esc  /  klik i djathtë", "Anulon përçuesin që po tërheq në Simulator."),
                    ("Klik mbi çelës", "Ndez ose fik çelësin në dhomën e Simulatorit."),
                ] {
                    egui::Frame::new().fill(CARD2).corner_radius(CornerRadius::same(6)).inner_margin(Margin::symmetric(10, 4)).show(ui, |ui| {
                        ui.label(bold(k, 14.5));
                    });
                    ui.label(RichText::new(d).size(15.0));
                    ui.end_row();
                }
            });
        });

        card(ui, "Pesë rregullat e sigurisë – para çdo pune me rrymë", |ui| {
            for (i, r) in [
                "Shkëpute rrymën: ule siguresën e qarkut ose çelësin kryesor.",
                "Siguroje që të mos ndizet sërish: ngjit shënim mbi siguresë dhe njofto të tjerët.",
                "Kontrollo që nuk ka tension: mat L–N, L–PE dhe N–PE me tester me dy pola.",
                "Tokëzo dhe lidhe në të shkurtër (te instalimet e tensionit të lartë).",
                "Mbuloji pjesët pranë që mbeten nën tension.",
            ]
            .iter()
            .enumerate()
            {
                ui.horizontal_wrapped(|ui| {
                    ui.label(bold(format!("{}.", i + 1), 15.5).color(RED));
                    ui.label(RichText::new(*r).size(15.5));
                });
            }
        });

        card(ui, "Fjalori shqip – anglisht", |ui| {
            egui::Grid::new("glossary").num_columns(3).striped(true).spacing(vec2(22.0, 7.0)).show(ui, |ui| {
                ui.label(bold("Shqip", 14.5).color(MUTED));
                ui.label(bold("Anglisht", 14.5).color(MUTED));
                ui.label(bold("Kuptimi", 14.5).color(MUTED));
                ui.end_row();
                for (a, b, c) in GLOSSARY {
                    ui.label(bold(*a, 15.0));
                    ui.label(RichText::new(*b).size(15.0).color(BLUE));
                    ui.label(RichText::new(*c).size(15.0));
                    ui.end_row();
                }
            });
        });

        card(ui, "Rreth programit", |ui| {
            ui.label(RichText::new("AL Simulator 0.1 · Faza 1 e zhvillimit").size(15.0));
            ui.label(RichText::new(format!("Progresi ruhet automatikisht në: {}", crate::save_path().display())).size(13.5).color(MUTED));
            ui.add_space(6.0);
            ui.label(
                RichText::new("Ky program është për të mësuar si funksionon elektrika. Puna në instalimet 230/400 V kërkon kujdes, vegla të duhura dhe, sipas rregullave në Kosovë, elektricist të licencuar.")
                    .size(14.5)
                    .color(ACCENT),
            );
        });
    });
}

fn card(ui: &mut egui::Ui, title: &str, f: impl FnOnce(&mut egui::Ui)) {
    egui::Frame::new().fill(CARD).stroke(Stroke::new(1.0, LINE)).corner_radius(CornerRadius::same(14)).inner_margin(Margin::same(20)).show(ui, |ui| {
        ui.set_width(ui.available_width());
        ui.label(bold(title, 18.0).color(TEXT));
        ui.add_space(8.0);
        f(ui);
    });
    ui.add_space(12.0);
}
