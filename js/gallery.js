/* حطوا الصور في فولدر images واكتبوا مساراتها هنا: ["images/1.jpg","images/2.jpg"] */
const PHOTOS = [
    "../partners/1.png",
    "../partners/2.png",
    "../partners/3.png",
    "../partners/4.png",
    "../partners/5.png",
    "../partners/6.png",
    "../partners/10.png",
    "../partners/11.png",
    "../partners/12.png",
    "../partners/13.png",
    "../partners/14.png",
    "../partners/15.png",
    "../partners/16.png",
    "../partners/New folder/1.png",
    "../partners/New folder/2.png",
    "../partners/New folder/3.png",
    "../partners/New folder/4.png",
    "../partners/New folder/5.png",
    "../partners/New folder/6.png",
    "../partners/New folder/7.png",
    "../partners/New folder/8.png",
    "../partners/New folder/9.png",
    // "../partners/New folder/المركز-الاول.png",
    "../partners/New folder/المركز-التاني.png",
    "../partners/New folder/المركز-التالث.png",
    "../partners/New folder/الاول-مكرر.png",
];

(() => {
  const box = document.getElementById('gallery-rows'), dlg = document.getElementById('viewer'), big = dlg.querySelector('img');
  const holder = i => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(${245 + i * 29 % 80},75%,58%)"/><stop offset="1" stop-color="#1c0f45"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linejoin="round"><path d="M135 115h35l12-20h36l12 20h35v90H135z"/><circle cx="200" cy="160" r="27"/></g><text x="200" y="250" fill="#fff" font-family="sans-serif" font-size="24" text-anchor="middle">${i + 1}</text></svg>`);
  const list = PHOTOS.length ? PHOTOS : Array.from({ length: 24 }, (_, i) => holder(i));

  for (let r = 0; r < 3; r++) {
    let set = list.filter((_, i) => i % 3 === r);
    if (!set.length) set = list;
    const half = [...set];
    while (half.length < 8) half.push(...set);
    const row = document.createElement('div'), track = document.createElement('div');
    row.className = 'g-row'; track.className = 'g-track';
    track.style.setProperty('--time', half.length * (6 + r) + 's');
    [...half, ...half].forEach((src, i) => {
      const b = document.createElement('button'), img = new Image();
      img.src = src; img.alt = 'صورة ' + (list.indexOf(src) + 1); 
       img.decoding = 'async';
      if (i >= set.length) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.className = 'copy-item'; }
      b.append(img);
      b.onclick = () => { big.src = src; big.alt = img.alt; dlg.showModal(); };
      track.append(b);
    });
    row.append(track); box.append(row);
  }
  dlg.onclick = () => dlg.close();
})();