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

(() => {
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  const notify = (message) => {
    const node = q('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(window.studioToastTimer);
    window.studioToastTimer = setTimeout(() => node.classList.remove('show'), 2600);
  };

  const style = document.createElement('style');
  style.textContent = `
    .studio{margin-top:24px;padding:24px;border:1px solid #354c78;border-radius:22px;background:linear-gradient(120deg,#101d36,#11172e 60%,#1b1640);box-shadow:0 18px 55px #0004}
    .studio-head{display:flex;align-items:end;justify-content:space-between;gap:14px;margin-bottom:16px}.studio-head h2{margin:0;font-size:26px;letter-spacing:-1px}.studio-head p{margin:6px 0 0;color:#9eafca;font-size:12px}.studio-pill{color:#c8ff4a;border:1px solid #c8ff4a44;background:#c8ff4a0d;border-radius:99px;padding:7px 10px;font-size:10px;font-weight:900;white-space:nowrap}.studio-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.studio-card{border:1px solid #ffffff14;border-radius:15px;background:#ffffff08;padding:16px;color:#f7f9ff;text-align:left;transition:.2s}.studio-card:hover{transform:translateY(-3px);background:#ffffff10;border-color:#5872a4}.studio-card b{display:block;font-size:14px;margin:9px 0 5px}.studio-card span{color:#a7b5cc;font-size:11px;line-height:1.5}.studio-icon{width:39px;height:39px;display:grid;place-items:center;border-radius:11px;background:linear-gradient(135deg,#263d6a,#3a245e);font-size:19px}.studio-projects{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.studio-project{padding:9px 11px;border:1px solid #ffffff12;background:#ffffff06;border-radius:10px;color:#aab8cf;font-size:11px}.studio-project strong{color:#f7f9ff;margin-right:5px}@media(max-width:680px){.studio{padding:17px;margin-top:14px}.studio-head{align-items:start;flex-direction:column}.studio-head h2{font-size:22px}.studio-grid{grid-template-columns:1fr 1fr}.studio-card{padding:12px}.studio-card b{font-size:12px}.studio-card span{font-size:10px}}`;
  document.head.appendChild(style);

  const studio = document.createElement('section');
  studio.className = 'studio';
  studio.id = 'studio';
  studio.innerHTML = `
    <div class="studio-head"><div><div class="eyebrow">Creator workspace</div><h2>AI Gamer Studio</h2><p>Készíts tartalmat, tervezz buildet és találd meg a következő ötletedet egy helyen.</p></div><span class="studio-pill">BETA • INGYENES</span></div>
    <div class="studio-grid">
      <button class="studio-card" data-studio="Klipkészítő"><span class="studio-icon">▣</span><b>Klipkészítő</b><span>Videó feltöltése, rövid cím, hook és Shorts-ötlet.</span></button>
      <button class="studio-card" data-studio="Thumbnail-készítő"><span class="studio-icon">▧</span><b>Thumbnail-készítő</b><span>Játék, hangulat és szöveg alapján thumbnail-terv.</span></button>
      <button class="studio-card" data-studio="Cím és hashtag"><span class="studio-icon">#</span><b>Cím + hashtag</b><span>Erősebb címek YouTube-ra, TikTokra és Reelsre.</span></button>
      <button class="studio-card" data-studio="Build-tervező"><span class="studio-icon">⚙</span><b>Build-tervező</b><span>Játék, szerep és stílus alapján összeállított alap build.</span></button>
      <button class="studio-card" data-studio="Squad-kereső"><span class="studio-icon">♟</span><b>Squad-kereső</b><span>Találj társakat játék, rang és játékstílus alapján.</span></button>
      <button class="studio-card" data-studio="Projektjeim"><span class="studio-icon">✦</span><b>Projektjeim</b><span>Mentett ötletek és korábbi tartalomtervek egy helyen.</span></button>
    </div>
    <div class="studio-projects"><span class="studio-project"><strong>0</strong> mentett projekt</span><span class="studio-project"><strong>8</strong> játékprofil</span><span class="studio-project"><strong>∞</strong> ötlet</span></div>`;
  q('.hero')?.insertAdjacentElement('afterend', studio);

  const templates = {
    'Klipkészítő': ['Klipkészítő', 'Illeszd be a saját YouTube- vagy Twitch VOD-linkedet. A következő verzió ebből keresi meg a legerősebb jeleneteket.', 'Videó elemzésének indítása'],
    'Thumbnail-készítő': ['Thumbnail-készítő', 'Írd be a játékot, a jelenet hangulatát és a thumbnail szövegét. A Studio ebből ad egy kész vizuális tervet.', 'Terv készítése'],
    'Cím és hashtag': ['Cím + hashtag', 'Írd be a játékot és a videó témáját. Több kattintható címötletet és releváns hashtag-csomagot kapsz.', 'Címek generálása'],
    'Build-tervező': ['Build-tervező', 'Írd be a játékot, a szerepedet és a játékstílusodat. A Studio ad egy gyors, személyre szabható kiindulópontot.', 'Build készítése'],
    'Squad-kereső': ['Squad-kereső', 'Írd be a játékot, a rangodat és hogy mikor szoktál játszani. Elkészítjük a keresési profilodat.', 'Profil készítése'],
    'Projektjeim': ['Projektjeim', 'A mentett projektek később itt jelennek meg. Elsőként készíts egy klipötletet vagy thumbnail-tervet.', 'Új projekt']
  };
  qa('[data-studio]').forEach((card) => card.onclick = () => {
    const [title, text, action] = templates[card.dataset.studio];
    q('#modalTitle').textContent = title;
    q('#modalText').textContent = text;
    q('#modalInput').placeholder = title === 'Squad-kereső' ? 'pl. Rocket League, Champion, este' : 'pl. Rocket League 2v2 overtime goal';
    q('#run').textContent = action;
    q('#modal').hidden = false;
    q('#modalInput').focus();
    window.studioMode = title;
  });
  q('#run').addEventListener('click', () => {
    const value = q('#modalInput')?.value.trim();
    if (!value || !window.studioMode) return;
    if (window.studioMode === 'Klipkészítő') {
      let parsed;
      try { parsed = new URL(value); } catch { notify('Érvényes YouTube- vagy Twitch-linket adj meg.'); return; }
      const allowed = ['youtube.com', 'youtu.be', 'www.youtube.com', 'twitch.tv', 'www.twitch.tv'];
      if (!allowed.includes(parsed.hostname.toLowerCase())) { notify('Most YouTube- és Twitch-linket támogatunk.'); return; }
      if (parsed.hostname.toLowerCase().includes('twitch.tv')) {
        const match = parsed.pathname.match(/\/videos\/(\d+)/);
        if (!match) { notify('Twitch VOD-link kell, például twitch.tv/videos/123456789.'); return; }
        const response = await fetch('/api/twitch/clip', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vodId: match[1], offset: 60, duration: 30, title: 'SquadLume highlight' }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) { notify(result.error || 'Nem sikerült klipet készíteni.'); return; }
        notify('A Twitch-klip elkészítése elindult.');
        q('#modal').hidden = true;
        return;
      }
      const jobs = JSON.parse(localStorage.getItem('squadlume-clip-jobs') || '[]');
      jobs.unshift({ url: value, createdAt: new Date().toISOString(), status: 'elemzésre vár' });
      localStorage.setItem('squadlume-clip-jobs', JSON.stringify(jobs.slice(0, 10)));
      notify('A videólink rögzítve. A klipkereső feldolgozásra vár.');
      q('#modal').hidden = true;
      return;
    }
    const results = {
      'Klipkészítő': `Hook: „Ezt a hibát mindenki elköveti ${value} közben.”`,
      'Thumbnail-készítő': `Terv kész: nagy kontraszt, 3 szavas cím és a fő pillanat középen.`,
      'Cím + hashtag': `Címötlet: „A legjobb pillanat ${value} közben” • #gaming #shorts #gamer`,
      'Build-tervező': `Alap build készítve: stabil kezdés, könnyen fejleszthető és agresszív játékhoz igazítva.`,
      'Squad-kereső': `Keresési profil készítve: ${value}`,
      'Projektjeim': `Új projekt létrehozva: ${value}`
    };
    notify(results[window.studioMode] || 'Projekt elkészítve.');
    q('#modal').hidden = true;
  }, {capture:true});
})();
