Place cockpit-loop.webm here for WebM support.

Expected filename:
- cockpit-loop.webm

Recommended encode (10–20s, seamless loop):
- VP9, CRF 33–37, -b:v 0, 24–30 fps, 1920x1080 or 1600x900.

If you have Homebrew on macOS:
1) Install ffmpeg:
   brew install ffmpeg
2) Convert your existing MP4 to WebM:
   ffmpeg -y -i src/assets/video/cockpit-loop.mp4 -an -r 30 -c:v libvpx-vp9 -b:v 0 -crf 35 public/video/cockpit-loop.webm

Note: Files in /public are served at the site root, so the video will be available at /video/cockpit-loop.webm