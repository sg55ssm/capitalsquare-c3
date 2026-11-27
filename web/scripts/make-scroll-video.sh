#!/usr/bin/env bash
# Tạo video hero chạy theo cuộn từ phim 3D dự án.
# Mã hoá all-intra (-g 1) để tua tới/lui theo cuộn mượt, không giật.
# Dùng: bash scripts/make-scroll-video.sh OPENING_v3.mp4 00:00:12 00:00:20
set -euo pipefail
IN="$1"; FROM="${2:-0}"; TO="${3:-}"
OUT_DIR="$(dirname "$0")/../public/media"; mkdir -p "$OUT_DIR"
RANGE=(-ss "$FROM"); [ -n "$TO" ] && RANGE+=(-to "$TO")
# Desktop 1920px
ffmpeg -y "${RANGE[@]}" -i "$IN" -an -vf "fps=24,scale=1920:-2" \
  -c:v libx264 -preset slow -crf 24 -g 1 -pix_fmt yuv420p -movflags +faststart "$OUT_DIR/hero.mp4"
# Mobile 960px (dùng sau nếu cần tách bản mobile)
ffmpeg -y "${RANGE[@]}" -i "$IN" -an -vf "fps=24,scale=960:-2" \
  -c:v libx264 -preset slow -crf 26 -g 1 -pix_fmt yuv420p -movflags +faststart "$OUT_DIR/hero-mobile.mp4"
ls -lh "$OUT_DIR"
