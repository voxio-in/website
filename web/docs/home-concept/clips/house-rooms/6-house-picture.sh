# house.sh: the rooms set into the building's own beams -> public/assets/house/house.webp and each room's picture
A=${A:-/d/vx/website/public/assets/house}; mkdir -p $A
P=(chen:165:151:1248:1353 sarah:1471:151:1247:1353 muthu:2780:151:1248:1353 rahim:4085:151:1251:1353 phone:165:1572:1248:1359 web:1471:1572:1247:1359 yours:2780:1572:2556:1359)
IN=(-i house1.png); F="[0]null[b0]"; k=0
for p in "${P[@]}"; do IFS=: read n x y w h <<<"$p"; [ -f i-$n.png ] || continue; IN+=(-i i-$n.png); j=$((k+1)); F="$F;[$j]scale=$w:$h:flags=lanczos[r$j];[b$k][r$j]overlay=$x:$y[b$j]"; k=$j; done
ffmpeg -v error -y "${IN[@]}" -filter_complex "$F;[b$k]crop=5288:2914:108:90,format=rgb24[o]" -map "[o]" -frames:v 1 whole.png
ffmpeg -v error -y -i whole.png -vf scale=2752:-2:flags=lanczos -c:v libwebp -quality 86 $A/house.webp
for p in "${P[@]}"; do n=${p%%:*}; [ $n = yours ] && s=i-yours-169.png || s=i-$n.png; [ -f $s ] && ffmpeg -v error -y -i $s -vf scale=1920:-2:flags=lanczos -c:v libwebp -quality 86 $A/$n.webp; done
ls -la $A/*.webp | awk '{print $5,$9}'
