# Aha Swoop artwork

`vectorcraft.svg` is the master Aha Swoop mark. Its gradient pen nib identifies the vector
illustration app in Aha Studio. The existing filenames and `ai.storyteller.vectorcraft` desktop
ID keep build scripts, installations and file associations compatible. See [LICENSE.txt](LICENSE.txt)
for the artwork license and trademark reservation.

| Files | Purpose |
|---|---|
| `vectorcraft-small.svg`, `hicolor/scalable/apps/*.svg` | Copies of the master for scalable icons and the installer |
| `hicolor/*/apps/*.png` | Linux desktop icons, web shortcuts and embedded application icons |
| `vectorcraft-1024.png` | Full-size export and Nightly source |
| `vectorcraft-macos-512.png`, `vectorcraft.icns` | macOS runtime and bundle icons |
| `vectorcraft.ico` | Windows executable and installer |
| `vectorcraft-nightly.png`, `vectorcraft-nightly-1024.png` | Nightly feed icon (256 px) and padded macOS master (1024 px) |
| `vectorcraft-nightly.ico`, `vectorcraft-nightly.icns` | Nightly Windows and macOS icons |

## Regeneration

Run `packaging/icons.sh` from the repository root with `resvg` and Cargo installed. On macOS,
`iconutil` also builds the `.icns`. Run `python3 packaging/nightly-icons.py` with FFmpeg to
regenerate the darker Nightly variants. The checked-in exports do not require these tools at launch.

The light and dark README wordmarks live in `docs/brand/`. Their Inter lettering is outlined,
so they do not depend on a web font.
