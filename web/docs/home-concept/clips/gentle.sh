# The page endings: 26 pictures from the middle of a camera move, made into 97 so a small turn stays smooth.
# usage: gentle.sh <clip.mp4> <name> [first picture, default 36; the phone scene uses 6]
ffmpeg -y -i "$1" -an -vf "trim=start_frame=${3:-36}:end_frame=$((${3:-36} + 26)),setpts=PTS-STARTPTS,scale=1600:900:flags=lanczos,minterpolate=fps=96:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,setpts=N/24/TB" -r 24 -frames:v 97 -c:v libx264 -crf 12 -pix_fmt yuv420p "$2-long.mp4"
E="-an -frames:v 96 -c:v libx264 -preset medium -g 1 -pix_fmt yuv420p -movflags +faststart"
ffmpeg -y -i "$2-long.mp4" $E -crf 28 "$2.mp4"
ffmpeg -y -i "$2-long.mp4" -vf scale=960:540:flags=lanczos $E -crf 29 "$2-small.mp4"
ffmpeg -y -i "$2-long.mp4" -vf "select='eq(n,48)'" -frames:v 1 -c:v libwebp -quality 86 "$2.webp"
