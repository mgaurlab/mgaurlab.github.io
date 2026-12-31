(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const link = (text, href, cls) => {
    const a = el('a', text, cls); a.href = href;
    if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  };
  const tagLinks = tags => { const s = el('span'); tags.forEach(t => s.append(' ', link('#' + t, 'tags.html?tag=' + encodeURIComponent(t), 'tag'))); return s; };
  const pubItem = p => { const li = el('li', `${p.authors} (${p.year}). ${p.title}. `); li.append(el('i', p.venue), '.', tagLinks(p.tags)); return li; };
  const repoCard = r => { const d = el('div', '', 'card'), h = el('h3'), p = el('p', r.description); h.append(link(r.name, r.url)); d.append(h, p, tagLinks(r.tags)); return d; };
  const unique = items => [...new Set(items.flatMap(i => i.tags))].sort();

  const btn = $('copy-email');
  if (btn) btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('mahendra.gbu@gmail.com'); btn.textContent = 'Copied'; }
    catch (e) { btn.textContent = 'mahendra.gbu@gmail.com'; }
  });

  fetch('data/site-data.json?v=2').then(r => r.ok ? r.json() : Promise.reject()).then(({ publications, repos, posts = [] }) => {
    const query = new URLSearchParams(location.search);
    if ($('pub-list')) {
      const year = $('f-year'), topic = $('f-topic'), q = $('f-q');
      [...new Set(publications.map(p => p.year))].forEach(y => year.add(new Option(y, y)));
      unique(publications).forEach(t => topic.add(new Option(t, t)));
      year.value = query.get('year') || ''; topic.value = query.get('topic') || ''; q.value = query.get('q') || '';
      const draw = () => {
        const list = publications.filter(p => (!year.value || p.year == year.value) && (!topic.value || p.tags.includes(topic.value)) &&
          (p.title + p.authors).toLowerCase().includes(q.value.toLowerCase()));
        $('pub-list').replaceChildren(...(list.length ? list.map(pubItem) : [el('li', 'No publications match these filters.') ]));
        $('f-count').textContent = `${list.length} of ${publications.length} shown`;
        const u = new URL(location);
        [['year', year], ['topic', topic], ['q', q]].forEach(([k, e]) => e.value ? u.searchParams.set(k, e.value) : u.searchParams.delete(k));
        history.replaceState(null, '', u);
      };
      [year, topic, q].forEach(e => e.addEventListener('input', draw));
      $('pub-filters').hidden = false; draw();
    }
    if ($('repos')) {
      const show = tag => {
        $('repos').replaceChildren(...repos.filter(r => !tag || r.tags.includes(tag)).map(repoCard));
        [...$('repo-filters').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.tag === tag));
      };
      ['', ...unique(repos)].forEach(t => { const b = el('button', t || 'All'); b.type = 'button'; b.dataset.tag = t; b.onclick = () => show(t); $('repo-filters').append(b); });
      show('');
    }
    if ($('results')) {
      const tag = query.get('tag');
      unique([...posts, ...publications, ...repos]).forEach(t => $('tags').append(link('#' + t, 'tags.html?tag=' + encodeURIComponent(t), 'tag'), ' '));
      const match = i => !tag || i.tags.includes(tag);
      const p = publications.filter(match), r = repos.filter(match), b = posts.filter(match);
      if (b.length) $('results').append(el('h2', 'Blog posts'), ...b.map(repoCard));
      if (r.length) $('results').append(el('h2', 'Projects'), ...r.map(repoCard));
      if (p.length) { const ul = el('ul'); ul.append(...p.map(pubItem)); $('results').append(el('h2', 'Articles'), ul); }
      if (tag && !b.length && !r.length && !p.length) $('results').append(el('p', `No content found for “${tag}”.`));
    }
  }).catch(() => { if ($('results')) $('results').textContent = 'The list could not be loaded.'; });
})();
