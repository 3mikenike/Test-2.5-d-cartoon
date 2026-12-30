#!/bin/bash
L=root/usr/lib64/ld-linux-x86-64.so.2; LP=$PWD/root/usr/lib/x86_64-linux-gnu:$PWD
S="2d cartoon background art, indian village, clean outlines, soft painted shading, detailed, bright, empty scene, no people"
N="people, person, animal, text, watermark, photo, blurry"
g(){ $L --library-path $LP ./sd-cli -m turbo.gguf --taesd taesd.safetensors --mmap -p "$2, $S" -n "$N" --steps 3 --cfg-scale 1 -s $3 -W 768 -H 448 -t 2 -o out/$1_$3.png > run_$1.log 2>&1; echo $1_$3 >> done.txt; }
for s in 11 27; do
g yard "winter morning village street, snow covered ground and trees, mud houses with red tiled roofs, pale blue misty sky, wide open foreground path" $s
g poor "interior of a poor village hut, plain brown cracked mud plaster wall facing camera, one barred wooden window with shutters, small wall niche with oil lantern, wooden beam ceiling, bare stone floor, front view" $s
g rich "interior of a rich indian living room, cream painted wall facing camera, two arched windows with red curtains, framed pictures, polished tiled floor, front view" $s
g mansion "large beautiful indian haveli mansion exterior with arched doorways and balcony, garden, sunny blue sky, open paved courtyard in front, front view" $s
g sunrise "sunrise over misty mountains and green fields, village huts, palm trees, golden sky, wide landscape" $s
g door "closed old wooden double door of a village house at night, stone wall, moonlight, blue night, front view close" $s
done
