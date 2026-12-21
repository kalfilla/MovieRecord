#!/usr/bin/env bash
set -euo pipefail

source_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
public_dir="$(cd -- "$source_dir/../apps/web/public" && pwd)"
export_dir="$(mktemp -d)"
trap 'rm -rf -- "$export_dir"' EXIT

render_png() {
  inkscape "$source_dir/$1.svg" --export-area-page --export-width="$2" --export-filename="$export_dir/$3"
  convert "$export_dir/$3" -strip "PNG32:$export_dir/clean-$3"
  mv -- "$export_dir/clean-$3" "$export_dir/$3"
}

render_png movierecord 2172 movierecord.png
render_png favicon 1254 favicon.png
render_png favicon 32 favicon-32.png
render_png favicon 180 apple-touch-icon.png

for name in movierecord favicon; do
  convert "$export_dir/$name.png" -background '#0a0e0f' -alpha remove -alpha off -strip -quality 94 "$export_dir/$name.jpg"
  cp -- "$source_dir/$name.svg" "$export_dir/"
done

convert "$export_dir/favicon.png" -define icon:auto-resize=64,48,32,16 "$export_dir/favicon.ico"
mkdir -p "$public_dir/brand" "$public_dir/fonts"
install -m 0644 "$export_dir/favicon.ico" "$public_dir/favicon.ico"
install -m 0644 "$export_dir/"*.{svg,png,jpg} "$public_dir/brand/"
install -m 0644 "$source_dir/fonts/CascadiaCode.ttf" "$source_dir/fonts/OFL.txt" "$source_dir/fonts/AllertaStencil-Regular.woff2" "$source_dir/fonts/AllertaStencil-OFL.txt" "$public_dir/fonts/"
