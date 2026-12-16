#!/bin/bash
# Records a take of the desktop app for the product film. macOS, on a copy of
# the app's source with a scripted demo engine: no real account, project or
# window is touched, and the app's own repo is not changed.
#
#   scripts/film/capture/record.sh <MultiGravity repo> <work folder>           the film's take
#   scripts/film/capture/record.sh <MultiGravity repo> <work folder> stills    the site's screenshots
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$1" && pwd)
mkdir -p "$2"
work=$(cd "$2" && pwd)

# The app, with the film director and the demo engine patched in.
rm -rf "$work/app" "$work/vendor_iced_winit" "$work/data" "$work/code" "$work/take"
mkdir -p "$work/app" "$work/take/frames"
cp -R "$repo/crates" "$repo/Cargo.toml" "$repo/Cargo.lock" "$repo/install" "$repo/docs" "$work/app/"
(cd "$work/app" && cargo fetch --quiet && patch -p1 -s < "$here/app.patch")
cp -R "$(ls -d ~/.cargo/registry/src/*/iced_winit-0.13.0 | head -1)" "$work/vendor_iced_winit"
(cd "$work/vendor_iced_winit" && patch -p1 -s < "$here/iced_winit.patch")
export CARGO_TARGET_DIR="$work/target"
(cd "$work/app" && cargo build --release -p mg-desktop)
app="$work/target/release/mg-desktop"

python3 "$here/seed.py" repos "$work"
for name in storefront mobile-app docs-site; do
  git -C "$work/code/$name" init -q -b main
  git -C "$work/code/$name" add .
  git -C "$work/code/$name" -c user.name=Demo -c user.email=demo@example.com commit -qm 'Initial commit'
done
# One quick start makes the database, then the sample accounts and chats go in.
MG_E2E_MOCK=1 MG_SMOKE_BOOT=1 MG_SMOKE_OUT="$work/smoke.json" MG_DATA_DIR="$work/data" "$app" > /dev/null
python3 "$here/seed.py" data "$work"

export MG_FILM="$work/take" MG_FILM_REPOS="$work/code" MG_HEADLESS=1 MG_DATA_DIR="$work/data"
if [ "${3:-}" = stills ]; then
  MG_FILM_STILLS=1 "$app"
  echo "Stills ready in $work/take"
  exit
fi
"$app"
ffmpeg -loglevel error -i "$work/take/raw.mkv" -fps_mode passthrough -compression_level 1 "$work/take/frames/%04d.png"
echo "Take ready. Now: node scripts/film/render.mjs '$work/take'"
