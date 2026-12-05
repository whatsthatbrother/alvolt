fn main() {
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        let mut res = winresource::WindowsResource::new();
        res.set_icon("assets/al.ico")
            .set("ProductName", "AL Simulator")
            .set("FileDescription", "AL Simulator - Meso elektriken e shtepise")
            .set("CompanyName", "Diar Fazliu")
            .set("LegalCopyright", "Diar Fazliu");
        if let Err(e) = res.compile() {
            println!("cargo:warning=ikona nuk u fut: {e}");
        }
    }
}
