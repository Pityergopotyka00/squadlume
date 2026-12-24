(() => {
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  const notify = (message) => {
    const node = q('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(window.squadToastTimer);
    window.squadToastTimer = setTimeout(() => node.classList.remove('show'), 2600);
  };

  // Real image backgrounds for the cards. The cards still have CSS fallbacks if a remote image is unavailable.
  const images = {
    'rift runners': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=85',
    'block frontier': 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=900&q=85',
    'rocket league': 'https://kanaliiga.fi/dataflow/kanaliiga/files/media/rlsolita1024x576_809.jpg',
    'city nights': 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=85',
    'starfall arena': 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=85',
    wildline: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=85',
    'neon circuit': 'https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=900&q=85',
    'terra forge': 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=900&q=85'
  };
  qa('.game').forEach((card) => {
    const art = card.querySelector('.art');
    const image = images[card.dataset.name];
    if (image && art) {
      art.style.backgroundImage = `linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,.08) 72%),url("${image}")`;
      art.style.backgroundSize = 'cover';
      art.style.backgroundPosition = 'center';
    }
  });

  const descriptions = {
    'Rift Runners': 'Gyors online akció, ahol a jó reflex és a csapatmunka számít.',
    'Block Frontier': 'Építs, fedezz fel és játssz együtt a csapatoddal.',
    'Rocket League': 'Autós futball, kompetitív meccsek és rengeteg gyakorlás.',
    'City Nights': 'Nyitott világú történet, felfedezés és esti városi hangulat.',
    'Starfall Arena': 'Rövid, pörgős PvP körök és folyamatos verseny a ranglistán.',
    Wildline: 'Közös kaland, felfedezés és túlélés egy veszélyes világban.',
    'Neon Circuit': 'Neonfényes online versenyek, ahol minden kanyar számít.',
    'Terra Forge': 'Nyugodtabb építés, kreatív projektek és közös világok.'
  };
  const gameLinks = {'Rocket League':'https://www.rocketleague.com/'};
  let modalMode = 'tool';
  const openModal = (title, text, mode = 'tool') => {
    modalMode = mode;
    q('#modalTitle').textContent = title;
    q('#modalText').textContent = text;
    q('#modalInput').value = '';
    q('#run').textContent = mode === 'game' ? 'Keresés a weben' : 'Indítás';
    q('#modal').hidden = false;
    q('#modalInput').focus();
  };
  qa('.game').forEach((card) => card.addEventListener('click', (event) => {
    if (event.target.closest('.save')) return;
    const name = card.querySelector('.art b').textContent;
    openModal(name, `${descriptions[name]} Keresd meg a játékot, vagy mentsd el a könyvtáradba.`, 'game');
  }));
  qa('.tool').forEach((button) => button.onclick = () => {
    const name = button.dataset.tool;
    const text = name === 'Csapatkereső'
      ? 'Írd be a játékot és a szerepedet. A SquadLume készít egy gyors keresési profilt.'
      : name === 'Build- és loadout-készítő'
        ? 'Írd be a játékot és a kedvenc szerepedet. Ezután kapsz egy alap build-ötletet.'
        : 'Írd be a játékot vagy a videó témáját, és kapsz egy használható klipötletet.';
    openModal(name, text);
  });
  q('#run').onclick = () => {
    const value = q('#modalInput').value.trim();
    if (!value) return notify(modalMode === 'game' ? 'Írd be, mit szeretnél megkeresni.' : 'Írj be egy játékot a folytatáshoz.');
    if (modalMode === 'game') {
      const title = q('#modalTitle').textContent;
      const link = gameLinks[title] || `https://www.google.com/search?q=${encodeURIComponent(title + ' game')}`;
      window.open(link, '_blank', 'noopener,noreferrer');
      notify('Megnyitottam a játék oldalát.');
    } else if (q('#modalTitle').textContent === 'Klip- és videóötletek') {
      notify(`Ötlet kész: ${value} — „3 dolog, amit bárcsak előbb tudtam volna”`);
    } else if (q('#modalTitle').textContent === 'Csapatkereső') {
      notify(`Keresési profil készítve: ${value}`);
    } else {
      notify(`Alap loadout elkészítve: ${value}`);
    }
    q('#modal').hidden = true;
  };

  // Keyboard-friendly quick actions and a clear visual hint that cards are interactive.
  qa('.game').forEach((card) => { card.setAttribute('tabindex', '0'); card.addEventListener('keydown', (event) => { if (event.key === 'Enter') card.click(); }); });
  if (location.hash === '#saved') setTimeout(() => q('#saved')?.scrollIntoView(), 50);
})();
