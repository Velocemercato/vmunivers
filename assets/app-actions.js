/* Sous chaque appli de l'annuaire : « 📤 Partager » et « 📲 Installer ».
   Installer ouvre l'appli avec ?installer=1 : la page montre alors le geste à faire (vm-guide.js côté appli). */
(() => {
  // Cartes qui n'ouvrent pas directement leur propre appli installable : adresse à installer, ou '' pour aucune.
  const INSTALL = {
    '/professionnels/': 'https://velocemercato.fr/web-studio.html',
    '/meteo/': 'https://velocemercato.fr/meteo/',
    'https://velocemercato.fr/soutenir.html': ''
  };
  const style = document.createElement('style');
  style.textContent = '.apw{display:flex;flex-direction:column;min-width:0;gap:6px}.apw>.ap{flex:1}.apw:has(>.ap[hidden]){display:none}'
    + '.apx{display:flex;gap:6px}.apx a,.apx button{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:8px 10px;border-radius:999px;border:1px solid #ffffff2e;background:#ffffff0d;color:#fff;font-family:inherit;font-weight:800;font-size:.78rem;line-height:1.1;text-decoration:none;cursor:pointer;white-space:normal;text-align:center;min-width:0}'
    + '.apx .apx-i{background:#1d3fb8;border-color:#1d3fb8}.apx a:hover,.apx button:hover{border-color:#f4cf55}'
    + '.apx a:focus-visible,.apx button:focus-visible{outline:3px solid #f4cf55;outline-offset:2px}';
  document.head.appendChild(style);
  const abs = href => new URL(href, location.href).href;
  const withInstall = href => {
    const u = new URL(href, location.href);
    u.searchParams.set('installer', '1');
    return u.href;
  };
  let favorites = new Set();
  try { const stored = JSON.parse(localStorage.getItem('vm-directory-favorites') || '[]'); if (Array.isArray(stored)) favorites = new Set(stored.filter(v => typeof v === 'string')); } catch (_) {}
  const favoriteButtons = new Map();
  function syncFavorite() {
    favoriteButtons.forEach((value, button) => {
      const active = favorites.has(value.url);
      button.textContent = active ? '★' : '☆';
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', (active ? 'Retirer des favoris : ' : 'Ajouter aux favoris : ') + value.name);
      button.title = active ? 'Retirer des favoris' : 'Ajouter aux favoris';
    });
    dispatchEvent(new CustomEvent('vm-directory-favorites', {detail:[...favorites]}));
  }
  addEventListener('storage', event => {
    if (event.key === 'vm-directory-favorites') {
      try { const stored = JSON.parse(event.newValue || '[]'); favorites = new Set(Array.isArray(stored) ? stored : []); } catch (_) { favorites = new Set(); }
      syncFavorite();
    }
  });
  document.querySelectorAll('#apps .ap').forEach(card => {
    const href = card.getAttribute('href');
    const name = (card.querySelector('.ab b') || card).textContent.trim();
    const wrap = document.createElement('div');
    wrap.className = 'apw';
    card.before(wrap);
    wrap.append(card);
    const bar = document.createElement('div');
    bar.className = 'apx';
    const share = document.createElement('button');
    share.type = 'button';
    share.textContent = '📤 Partager';
    share.setAttribute('aria-label', `Partager ${name}`);
    share.addEventListener('click', () => {
      const url = abs(href), title = `${name} · VM Univers`;
      if (window.vmShareOpen) window.vmShareOpen(url, title, name);
      else if (navigator.share) navigator.share({title, url}).catch(() => {});
    });
    const fav = document.createElement('button');
    fav.type = 'button'; fav.className = 'apx-fav';
    const key = abs(href);
    favoriteButtons.set(fav, {url:key,name});
    fav.addEventListener('click', () => {
      if (favorites.has(key)) favorites.delete(key); else favorites.add(key);
      try { localStorage.setItem('vm-directory-favorites', JSON.stringify([...favorites])); } catch (_) {}
      syncFavorite();
    });
    bar.append(fav, share);
    const target = href in INSTALL ? INSTALL[href] : href;
    if (target) {
      const inst = document.createElement('a');
      inst.className = 'apx-i';
      inst.href = withInstall(target);
      inst.textContent = '📲 Installer';
      inst.setAttribute('aria-label', `Installer ${name} sur mon téléphone`);
      bar.append(inst);
    }
    wrap.append(bar);
  });
  syncFavorite();
})();
