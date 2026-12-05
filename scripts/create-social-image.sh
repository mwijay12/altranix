#!/usr/bin/env bash
# Render the social card locally; no external fonts or services required.
set -euo pipefail
logo=public/altraware-logo.png
output=public/images/altraware-social-v2.png
bold=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
regular=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
convert -size 1200x630 gradient:'#101315-#251a17' \
  -fill '#e84a27' -draw 'circle 1200,565 1090,565' \
  -fill none -stroke '#ffb184' -strokewidth 1 -draw 'circle 1200,565 1110,565' \
  -stroke none -fill '#f8f5ef' -draw 'roundrectangle 68,58 172,134 19,19' \
  \( "$logo" -resize 82x60 \) -geometry +79+65 -composite \
  -font "$bold" -fill '#f8f5ef' -pointsize 36 -draw "text 195,107 'altraware'" \
  -font "$bold" -fill '#ffa47f' -pointsize 19 -draw "text 76,255 'DAR ES SALAAM  ·  TANZANIA'" \
  -fill '#f8f5ef' -pointsize 68 -draw "text 74,358 'Rooted at home.'" \
  -fill '#ff9b76' -pointsize 68 -draw "text 74,452 'Built for your world.'" \
  -font "$regular" -fill '#ddd5ce' -pointsize 25 -draw "text 76,536 'Websites · Apps · Business systems'" \
  "$output"
