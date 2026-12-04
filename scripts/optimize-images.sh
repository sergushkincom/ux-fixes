#!/bin/sh
# Write a .webp and a .avif next to each png you pass.
# Uses ffmpeg (libwebp and libsvtav1). No extra package.
# The site still serves images through next/image, which negotiates
# avif and webp and falls back to the png.
set -eu
if [ "$#" -eq 0 ]; then
  echo "usage: scripts/optimize-images.sh public/fixes/<slug>/before.png ..." >&2
  exit 1
fi
for png in "$@"; do
  stem=${png%.png}
  ffmpeg -y -hide_banner -loglevel error -i "$png" -c:v libwebp -quality 78 "$stem.webp"
  ffmpeg -y -hide_banner -loglevel error -i "$png" -c:v libsvtav1 -pix_fmt yuv420p -svtav1-params "preset=8:crf=32" "$stem.avif"
done
