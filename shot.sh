#!/bin/bash
n=$1; w=$2; h=$3
google-chrome --headless --disable-gpu --no-sandbox --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=$w,$h --screenshot=shots/$n.png index.html 2>/dev/null
python3 /downloads/quran-site/ref/trim.py shots/$n.png
