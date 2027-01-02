const PHOTOS = [
    "Images/01.webp",
    "Images/02.webp",
    "Images/03.webp",
    "Images/04.webp",
    "Images/05.webp",
    "Images/06.webp",
    "Images/07.webp",
    "Images/08.webp",
    "Images/09.webp",
    "Images/10.webp",
    "Images/11.webp",
    "Images/12.webp",
    "Images/13.webp",
    "Images/14.webp",
    "Images/15.webp",
    "Images/16.webp",
    "Images/17.webp",
    "Images/18.webp",
    "Images/19.webp",
    "Images/20.webp",
    "Images/21.webp",
    "Images/22.webp",
    "Images/23.webp",
    "Images/24.webp",
    "Images/25.webp",
    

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