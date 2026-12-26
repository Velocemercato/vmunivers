(() => {
  const search = document.getElementById('q');
  const root = document.getElementById('apps');
  const items = [...root.querySelectorAll('.ap')];
  const groups = [...root.querySelectorAll('.grp')];
  const initialOpen = new Map(groups.map(group => [group, group.open]));
  const count = document.getElementById('projectCount');
  const chips = [...document.querySelectorAll('#themeFilters [data-theme-filter]')];
  const reset = document.getElementById('resetFilters');
  const toggle = document.getElementById('toggleGroups');
  const normalize = text => String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  // Comprendre les demandes formulées en phrases, sans perdre les mots métier.
  const COMMON = new Set('je j tu vous nous on veux veut voudrais aimerais souhaite souhaiterais cherche rechercher recherche besoin comment ou que quel quelle quels quelles est ce c de du des d le la les l un une mon ma mes ton ta tes votre vos pour avec en et sur au aux a me m moi mes faire trouver avoir obtenir'.split(' '));
  function queryWords(value) {
    const original = normalize(value).split(/\s+/).filter(Boolean);
    const useful = original.filter(word => !COMMON.has(word));
    return useful.length ? useful : original;
  }
  // Typo-tolerant search, intent vocabulary and ranked matches use the real catalog.
  const concepts = [
    ['cv','curriculum','resume'], ['emploi','travail','job','recrutement'], ['prix','comparateur','comparer','tarif'],
    ['web','site','website','vitrine'], ['restaurant','restauration','menu','carte','qr'],
    ['voiture','auto','automobile','vehicule'], ['meteo','temps','weather'],
    ['foot','football','soccer'], ['gaming','jeu','jeux','game'], ['actu','actualite','news'],
    ['annonce','annonces','occasion'], ['papier','papiers','demarche','administratif'],
    ['video','videos','jt','tele','tv'], ['belfort','local','proximite']
  ];
  function distance(a,b) {if(a.length===b.length){const diff=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);if(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]])return 1;}
    let prev=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next;}
    return prev[b.length];
  }
  function wordScore(word,text) {
    const tokens=text.split(' '), variants=concepts.find(group=>group.includes(word))||[word];
    for(const v of variants) if(tokens.includes(v)||tokens.includes(v+'s')||(v.endsWith('s')&&tokens.includes(v.slice(0,-1)))) return v===word?5:3;
    if(word.length>=3&&tokens.some(t=>t.startsWith(word))) return 2;
    if(word.length>=4&&tokens.some(t=>Math.abs(t.length-word.length)<=1&&distance(t,word)<=1)) return 1;
    return 0;
  }
  const scores = new Map(), originalOrder = new Map(items.map((item,index)=>[item,index]));
  function rank(words,item) {
    const title=normalize(item.querySelector('.ab b')?.textContent), text=normalize(item.dataset.k+' '+item.textContent);
    let sum=0;
    for(const word of words){const a=wordScore(word,title), b=wordScore(word,text);if(!a&&!b)return -1;sum+=a*3+b;}
    return sum;
  }
  const recentKey='vm-directory-recent-v2';
  function historyRead(){try{const a=JSON.parse(localStorage.getItem(recentKey)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string').slice(0,5):[]}catch{return []}}
  let recent=historyRead();
  const recentPanel=document.createElement('div');recentPanel.className='nx-recent';recentPanel.setAttribute('aria-label','Recherches récentes');search.closest('label').after(recentPanel);
  function paintRecent(){recentPanel.replaceChildren();recentPanel.hidden=!recent.length;if(!recent.length)return;const label=document.createElement('span');label.textContent='Récent :';recentPanel.append(label);
    recent.forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>{search.value=q;filter(true);search.focus()};recentPanel.append(b)});
    const clear=document.createElement('button');clear.type='button';clear.className='nx-clear';clear.textContent='Effacer';clear.onclick=()=>{recent=[];try{localStorage.removeItem(recentKey)}catch{}paintRecent();search.focus()};recentPanel.append(clear);}
  function remember(){const q=search.value.trim().slice(0,100);if(!q)return;recent=[q,...recent.filter(x=>x!==q)].slice(0,5);try{localStorage.setItem(recentKey,JSON.stringify(recent))}catch{}paintRecent()}
  paintRecent();
  const knownThemes = new Set(groups.map(group => group.dataset.theme));
  // Anciens thèmes et anciennes ancres (liens déjà partagés) : ils mènent au nouveau groupe.
  const THEME_ALIASES = {auto: 'local', achats: 'local'};
  const ID_ALIASES = {'g-auto': 'g-local', 'g-achats': 'g-local'};
  const themeOf = value => {
    value = THEME_ALIASES[value] || value;
    return knownThemes.has(value) ? value : '';
  };
  const themeOfItem = item => item.closest('.grp').dataset.theme;
  const favFilter = document.getElementById('favoriteFilter');
  const favCount = document.getElementById('favoriteCount');
  const favoriteKey = item => new URL(item.getAttribute('href'), location.href).href;
  let favoritesOnly = false;
  function readFavorites() {
    try { const values = JSON.parse(localStorage.getItem('vm-directory-favorites') || '[]'); return new Set(Array.isArray(values) ? values.filter(v => typeof v === 'string') : []); } catch (_) { return new Set(); }
  }
  let favorites = readFavorites();
  if (favFilter) favFilter.addEventListener('click', () => { favoritesOnly = !favoritesOnly; filter(); });
  addEventListener('vm-directory-favorites', event => { favorites = new Set(event.detail || []); filter(); });
  addEventListener('storage', event => { if (event.key === 'vm-directory-favorites') { favorites = readFavorites(); filter(); } });
  const params = new URLSearchParams(location.search);
  let theme = themeOf(params.get('theme'));
  search.value = params.get('q') || '';
  chips.forEach(chip => {
    const value = chip.dataset.themeFilter;
    const total = value ? items.filter(item => themeOfItem(item) === value).length : items.length;
    const badge = chip.querySelector('[data-chip-count]');
    if (badge) badge.textContent = String(total);
    chip.addEventListener('click', () => { theme = value; filter(true); });
  });
  function syncToggle() {
    const visible = groups.filter(group => !group.hidden);
    const allOpen = visible.length > 0 && visible.every(group => group.open);
    toggle.textContent = allOpen ? 'Tout replier' : 'Tout déplier';
    toggle.setAttribute('aria-expanded', String(allOpen));
    toggle.hidden = visible.length < 2;
  }
  function filter(updateURL = false) {
    const words = queryWords(search.value);
    const active = !!(words.length || theme || favoritesOnly);
    if (favCount) favCount.textContent = String(items.filter(item => favorites.has(favoriteKey(item))).length);
    if (favFilter) favFilter.setAttribute('aria-pressed', String(favoritesOnly));
    items.forEach(item => {
      const score=rank(words,item);scores.set(item,score);
      const sameTheme = !theme || themeOfItem(item) === theme;
      item.hidden = (favoritesOnly && !favorites.has(favoriteKey(item))) || !sameTheme || score < 0;
    });
    groups.forEach(group=>{
      const grid=group.querySelector('.gapps');if(!grid)return;
      // Cards contain action controls created by app-actions.js; moving rather than rebuilding preserves them.
      const cards=[...grid.querySelectorAll('.ap')].sort((a,b)=>words.length?(scores.get(b)-scores.get(a)||originalOrder.get(a)-originalOrder.get(b)):originalOrder.get(a)-originalOrder.get(b));
      const before=[...grid.querySelectorAll('.ap')];if(cards.some((card,i)=>card!==before[i]))for(const card of cards){const wrapper=card.parentElement===grid?card:card.parentElement; if(wrapper.parentElement===grid)grid.append(wrapper);}
    });
    groups.forEach(group => {
      const visible = group.querySelectorAll('.ap:not([hidden])').length;
      group.hidden = !visible;
      group.querySelector('[data-group-count]').textContent = String(visible);
      group.open = active ? visible > 0 : initialOpen.get(group);
    });
    chips.forEach(chip => {
      const on = chip.dataset.themeFilter === theme;
      chip.classList.toggle('on', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    root.classList.toggle('is-filtered', active);
    const visible = items.filter(item => !item.hidden).length;
    count.textContent = `${visible} projet${visible > 1 ? 's' : ''}${active ? ' trouvé' + (visible > 1 ? 's' : '') : ' à découvrir'}`;
    const empty = document.getElementById('none');
    empty.hidden = visible > 0;
    empty.textContent = favoritesOnly && !favorites.size ? 'Ajoute tes outils favoris avec l’étoile ☆ sur leur carte.' : 'Aucun résultat. Essaie un autre mot ou réinitialise les filtres.';
    reset.hidden = !active;
    syncToggle();
    if (updateURL) {
      const url = new URL(location.href);
      if (theme) url.searchParams.set('theme', theme); else url.searchParams.delete('theme');
      if (search.value.trim()) url.searchParams.set('q', search.value.trim()); else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
  }
  function showResults() {
    document.getElementById('projets').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  }
  search.addEventListener('input', () => filter(true));
  search.addEventListener('keydown', event => { if (event.key === 'Escape' && search.value) { event.preventDefault(); search.value = ''; filter(true); } else if (event.key === 'Enter') { event.preventDefault(); remember(); search.blur(); showResults(); } });
  reset.addEventListener('click', () => { search.value = ''; theme = ''; favoritesOnly=false; filter(true); search.focus(); });
  groups.forEach(group => group.addEventListener('toggle', () => {
    if (!search.value.trim() && !theme && !favoritesOnly) initialOpen.set(group, group.open);
    syncToggle();
  }));
  toggle.addEventListener('click', () => {
    const visible = groups.filter(group => !group.hidden);
    const open = !visible.every(group => group.open);
    visible.forEach(group => {
      group.open = open;
      if (!search.value.trim() && !theme) initialOpen.set(group, open);
    });
    syncToggle();
  });
  const groupFor = id => groups.find(group => group.id === (ID_ALIASES[id] || id));
  document.querySelectorAll('.portal-links a[href^="#"], .hub-actions a[href="#projets"]').forEach(link => link.addEventListener('click', () => {
    const href = link.getAttribute('href').slice(1);
    const group = groupFor(href);
    if (group) { search.value = ''; favoritesOnly=false; theme = group.dataset.theme; filter(true); group.open = true; }
    else if (href === 'projets') { search.value = ''; theme = ''; favoritesOnly=false; filter(true); }
  }));
  const buttons = [document.getElementById('vBig'), document.getElementById('vGrid')];
  function view(mode) {
    mode = mode === 'grid4' ? 'grid4' : 'big';
    root.querySelectorAll('.gapps').forEach(grid => grid.className = `apps gapps ${mode}`);
    buttons.forEach((button, index) => {
      const active = mode === (index ? 'grid4' : 'big');
      button.classList.toggle('on', active);
      button.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem('vm-hub-vue', mode); } catch (_) { /* Stockage facultatif. */ }
  }
  buttons[0].onclick = () => view('big');
  buttons[1].onclick = () => view('grid4');
  let mode = 'big';
  try { mode = localStorage.getItem('vm-hub-vue') || 'big'; } catch (_) { /* Vue par défaut. */ }
  view(mode);
  function currentHash() {
    try { return decodeURIComponent(location.hash.slice(1)); } catch (_) { return ''; }
  }
  function revealSection() {
    const id = currentHash();
    const target = document.getElementById(ID_ALIASES[id] || id);
    if (!target) return;
    let node = target;
    while (node) {
      if (node.tagName === 'DETAILS') node.open = true;
      node = node.parentElement;
    }
    requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
  }
  addEventListener('hashchange', revealSection);
  revealSection();
  const hash = currentHash();
  const group = groupFor(hash) || groupFor(`g-${hash}`);
  if (group) { initialOpen.set(group, true); group.open = true; }
  else if (hash && !document.getElementById(hash)) search.value = hash;
  filter();
})();
