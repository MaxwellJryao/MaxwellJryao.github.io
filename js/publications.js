// The site bibliography uses flat, brace-delimited fields, one per line.
function parseBibliography(source) {
    return source.split(/^@/m).slice(1).map(entry => {
        const key = entry.match(/^\w+\{([^,]+),/)?.[1];
        const paper = {key};
        for (const [, field, value] of entry.matchAll(/^\s*(\w+)\s*=\s*\{(.*)\},?\s*$/gm)) {
            paper[field] = value.trim();
        }
        return paper;
    }).filter(p => p.key && p.title && p.author && p.year);
}

function citationFor(p) {
    const type = p.proceedings ? 'inproceedings' : 'article';
    const venue = p.venues.split(' [')[0];
    const fullName = {
        ICLR: 'International Conference on Learning Representations',
        EMNLP: 'Proceedings of the Conference on Empirical Methods in Natural Language Processing',
        NeurIPS: 'Advances in Neural Information Processing Systems'
    };
    const fields = {
        title: '{' + p.title + '}',
        author: p.author.replace(/[*†]/g, ''),
        [p.proceedings ? 'booktitle' : 'journal']: fullName[venue] || venue,
        year: p.year,
        volume: p.volume, pages: p.pages,
        url: p.proceedings || p.arxiv
    };
    const entries = Object.entries(fields).filter(([,v]) => v).map(([k,v]) => '  ' + k + ' = {' + v + '}');
    return '@' + type + '{' + p.key + ',\n' + entries.join(',\n') + '\n}';
}

function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
}

const paperDialog = document.getElementById('paperDialog');
function showDialog(p, content) {
    document.getElementById('dialogTitle').textContent = p.title;
    document.getElementById('dialogBody').replaceChildren(...content);
    paperDialog.showModal();
}
paperDialog.addEventListener('click', e => {
    if (e.target !== paperDialog) return;
    const box = paperDialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) paperDialog.close();
});

function showCitation(p) {
    const code = element('pre', '', citationFor(p));
    const copy = element('button', 'action', 'Copy BibTeX');
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(code.textContent);
            copy.textContent = 'Copied ✓';
        } catch {
            const selection = window.getSelection();
            selection.selectAllChildren(code);
            copy.textContent = document.execCommand('copy') ? 'Copied ✓' : 'Text selected. Press Ctrl+C or ⌘C';
        }
    });
    showDialog(p, [code, copy]);
}

function renderPaper(p, illustrated) {
    const article = element('article', 'publication');
    const body = element('div', 'paper-body');
    const meta = element('div', 'meta');
    const [venue, award] = p.venues.replace(/\]$/, '').split(' [');
    const preprint = venue.startsWith('arXiv');
    meta.append(element('span', preprint ? 'preprint':'venue', (preprint ? 'Preprint' : venue) + ' ' + p.year));
    if (award) meta.append(element('span', 'award', '★ ' + award));

    const title = element('h3', 'pub-title');
    const link = element('a', '', p.title);
    link.href = p.proceedings || p.arxiv;
    title.append(link);
    const authors = element('p', 'pub-authors');
    p.author.split(/\s+and\s+/).forEach((author,i) => {
        const name = author.split(/,\s*/).reverse().join(' ');
        if (i) authors.append(', ');
        authors.append(name.startsWith('Jiarui Yao') ? element('strong','',name) : name);
    });
    const resources = element('div', 'pub-links');
    const addAction = (name, icon, url) => {
        const action = element(url ? 'a' : 'button');
        if (url) action.href = url;
        const symbol = element('i','fa-solid fa-' + icon);
        symbol.setAttribute('aria-hidden','true');
        action.append(symbol, name);
        resources.append(action);
        return action;
    };
    if (p.arxiv) addAction('arXiv','file-lines',p.arxiv);
    if (p.proceedings) addAction('Proceedings','book-open',p.proceedings);
    if (p.webpage) addAction('Project','arrow-up-right-from-square',p.webpage);
    if (p.dataset) addAction('Dataset','database',p.dataset);
    if (p.code) addAction('Code','code',p.code);
    if (p.media) {
        const enlarge = () => {
            const image = element('img', 'large-figure');
            image.src = p.media;
            image.alt = 'Figure from ' + p.title;
            showDialog(p, [image]);
        };
        if (illustrated) {
            const figure = element('button','figure');
            figure.setAttribute('aria-label','Enlarge figure from ' + p.title);
            const preview = element('img');
            preview.src = p.media;
            preview.alt = '';
            preview.addEventListener('error', () => figure.remove());
            figure.append(preview);
            figure.addEventListener('click', enlarge);
            article.append(figure);
        } else {
            addAction('Figure','image').addEventListener('click',enlarge);
        }
    }
    addAction('BibTeX','quote-left').addEventListener('click', () => showCitation(p));
    body.append(meta, title, authors, resources);
    article.append(body);
    return article;
}

(async () => {
    const list = document.getElementById('publications-container');
    const section = document.getElementById('publications');
    const expand = document.getElementById('pubExpand');
    const tabs = [...document.querySelectorAll('[data-view]')];
    const years = document.getElementById('yearNav');
    try {
        const response = await fetch('data/publications.bib');
        if (!response.ok) throw Error('Could not load bibliography');
        const all = parseBibliography(await response.text()).sort((a,b) => b.year - a.year);
        if (!all.length) throw Error('Empty bibliography');
        document.getElementById('total').textContent = all.length;
        const dates = [...new Set(all.map(p => p.year))];
        let year = dates[0];

        function updateExpansion() {
            const expanded = list.classList.contains('expanded');
            const scrollable = list.scrollHeight > list.clientHeight + 1;
            expand.hidden = !expanded && !scrollable;
            expand.setAttribute('aria-expanded', String(expanded));
            expand.textContent = expanded ? 'Collapse ↑' : 'Expand all ↗';
            if (scrollable) list.tabIndex = 0;
            else list.removeAttribute('tabindex');
        }

        expand.addEventListener('click', () => {
            const offset = list.scrollTop;
            const expanded = list.classList.toggle('expanded');
            updateExpansion();
            if (expanded) {
                // Keep the same paper in view as scrolling moves to the page.
                window.scrollBy({top:offset, behavior:'instant'});
            } else {
                section.scrollIntoView({behavior:'instant'});
            }
        });
        new ResizeObserver(updateExpansion).observe(list);
        window.matchMedia('(max-width:760px)').addEventListener('change', () => {
            list.classList.remove('expanded');
            updateExpansion();
        });

        function render(view) {
            tabs.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.view === view)));
            years.hidden = view !== 'year';
            for (const btn of years.children) btn.setAttribute('aria-pressed',String(btn.value === year));
            const papers = all.filter(p => view === 'year' ? p.year === year : view === 'all' || p.selected === 'true');
            list.classList.toggle('compact', view !== 'selected');
            list.classList.remove('expanded');
            list.replaceChildren(...papers.map(p => renderPaper(p,view === 'selected')));
            list.scrollTop = 0;
            updateExpansion();
            document.getElementById('pubStatus').textContent = papers.length + ' papers shown';
        }
        function switchView(view) {
            const top = section.getBoundingClientRect().top;
            render(view);
            // A sticky filter may have been clicked far down the previous list.
            const clipped = !expand.hidden && expand.getBoundingClientRect().bottom > window.innerHeight;
            if (top < 0 || top > window.innerHeight / 3 || clipped) {
                section.scrollIntoView({behavior:'instant'});
            }
        }
        dates.forEach(date => {
            const btn = element('button', '', date);
            btn.value = date;
            btn.addEventListener('click', () => {year = date; switchView('year');});
            years.append(btn);
        });
        tabs.forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
        render('selected');
    } catch (error) {
        document.querySelector('.views').hidden = true;
        console.error(error);
    }
})();
