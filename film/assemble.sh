#!/bin/bash
# Assemble the Seans Bird film: frames -> silent video -> + audio -> + end card
# + typed referral code -> final.mp4. Run from film/ after `node render.mjs full`.
set -e
cd "$(dirname "$0")"

echo "== audio =="
python3 audio.py

echo "== silent video from frames =="
ffmpeg -y -v error -framerate 30 -i frames/f%04d.png \
  -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -crf 16 -pix_fmt yuv420p -color_range tv -colorspace bt709 \
  -movflags +faststart silent.mp4

echo "== loudnorm audio =="
ffmpeg -y -v error -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 audio.wav

echo "== filtergraph =="
python3 build_filter.py

echo "== final composite =="
ffmpeg -y -v error -i silent.mp4 -i ../assets/card-9x16.webm -i audio.wav \
  -filter_complex_script filtergraph.txt \
  -map "[vout]" -map 2:a \
  -c:v libx264 -crf 16 -pix_fmt yuv420p -color_range tv -colorspace bt709 \
  -c:a aac -b:a 160k -movflags +faststart -t 25 final.mp4

echo "== verify =="
ffprobe -v error -show_entries stream=codec_name,width,height,duration,r_frame_rate \
  -show_entries format=duration,size -of default=noprint_wrappers=1 final.mp4
for t in 1.0 7.0 14.0 20.0 24.5; do
  ffmpeg -y -v error -ss "$t" -i final.mp4 -frames:v 1 "check-$t.png"
done
ls -la final.mp4 check-*.png
