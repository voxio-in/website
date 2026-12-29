# web.sh <names>: films -> <name>-in.mp4, the same backwards and faster -> <name>-out.mp4, the seated loop -> <name>-live
A=${A:-/d/vx/website/public/assets/house}; X="-an -c:v libx264 -pix_fmt yuv420p -movflags +faststart -preset slow"
for n in "$@"; do [ -f in-$n.mp4 ] || continue; (
 ffmpeg -v error -y -i in-$n.mp4 -vf "setpts='if(lt(T,1),PTS/2.2,(0.4545+(T-1)/1.2)/TB)',fps=24,scale=1920:1080:flags=lanczos" $X -crf 23 $A/$n-in.mp4
 # the end of the way in is them sitting still: the way out starts where the movement ends (seated in House.tsx)
 ffmpeg -v error -y -i $A/$n-in.mp4 -vf "trim=0:$([[ $n = phone || $n = web ]] && echo 3.54 || echo 2.87),reverse,setpts=(PTS-STARTPTS)/1.5,fps=30" $X -g 8 -crf 23 $A/$n-out.mp4
 if [ -f live-$n.mp4 ]; then ffmpeg -v error -y -i live-$n.mp4 -vf "fps=24,scale=1920:1080:flags=lanczos" $X -crf 23 $A/$n-live.mp4; ffmpeg -v error -y -i live-$n.mp4 -frames:v 1 -vf scale=1920:1080:flags=lanczos -c:v libwebp -quality 86 $A/$n-live.webp
 else ffmpeg -v error -y -sseof -0.15 -i in-$n.mp4 -update 1 -vf scale=1920:1080:flags=lanczos -c:v libwebp -quality 86 $A/$n-live.webp; fi; echo $n ok ) & done; wait
