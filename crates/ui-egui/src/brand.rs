//! The Aha Swoop pen nib from `assets/app-icon/` is decoded once and shared by the app
//! bar's `Picture` and the About box, which upload and mipmap it themselves.

use std::sync::{Arc, OnceLock};

use egui::{Color32, ColorImage};

/// 128 px: sharp at 44 pt on a 2× display.
const ICON_PNG: &[u8] = include_bytes!("../../../assets/app-icon/hicolor/128x128/apps/ai.storyteller.vectorcraft.png");

/// The key a `Picture` stores the brand mark's texture under.
pub(crate) const BRAND_KEY: u64 = 0x5643_4252_414e_4421;

/// The icon's pixels (one transparent pixel if it couldn't be decoded, which a test rules out).
fn decode() -> ColorImage {
    match craft_image_codecs::decode_as(craft_image_codecs::Format::Png, ICON_PNG) {
        Ok(img) => ColorImage::from_rgba_unmultiplied([img.width() as usize, img.height() as usize], &img.to_rgba8()),
        Err(_) => ColorImage::filled([1, 1], Color32::TRANSPARENT),
    }
}

/// The brand mark's image, decoded on first use.
pub(crate) fn image() -> Arc<ColorImage> {
    static IMAGE: OnceLock<Arc<ColorImage>> = OnceLock::new();
    IMAGE.get_or_init(|| Arc::new(decode())).clone()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A broken or replaced asset falls back to one transparent pixel, and the bar and About lose
    /// their mark.
    #[test]
    fn the_icon_is_not_the_transparent_fallback() {
        let img = image();
        let [w, h] = img.size;
        assert!(w > 1 && h > 1, "{:?}", img.size);
        let alpha = |x: usize, y: usize| img.pixels[y * w + x].a();
        assert_eq!(alpha(w / 2, h / 2), 0, "the pen nib has a transparent cutout");
        assert_eq!(alpha(w / 2, h / 4), 255, "the upper stroke is opaque");
        assert_eq!(alpha(w / 4, h / 2), 255, "the left stroke is opaque");
        assert_eq!(alpha(0, 0), 0, "the outside corner is transparent");
    }
}
