The five doors on Home. `door.html` is the model (three.js); `all.mjs` matches the paint to the wall photograph and draws every angle.

1. In an empty folder: `npm i three@0.170.0` inside a subfolder called `js`, and copy these files next to it.
2. `ANGLE=d3d11 WALL=<wall photo, 6336x2688> node all.mjs 520 128 40`
3. Turn `out/<door>-NN.png` and `out/<door>-open-01.png` into `public/assets/doors/<door>/NN.webp` and `open.webp`.

If the frame's size changes, change `.dr-leaf` in `src/styles/site/front.css` with it.
