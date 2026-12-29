# rooms.sh <name:left:top:right:bottom of the room inside its picture, in 600ths>...: the inside of each room, and its film's first picture (from .36 down, 16:9)
for p in "$@"; do IFS=: read n l t r b <<<"$p"; l=${l:-35.5}; t=${t:-13.5}; r=${r:-565.5}; b=${b:-585.5}
ffmpeg -v error -y -i r-$n.png -vf "crop=iw*($r-$l)/600:ih*($b-$t)/600:iw*$l/600:ih*$t/600,scale=2048:2220:flags=lanczos" i-$n.png
ffmpeg -v error -y -i i-$n.png -vf "crop=2048:1152:0:2220*0.36,scale=2752:1548:flags=lanczos" f-$n.png; done
