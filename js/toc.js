(() => {
    const toggle = document.getElementById('tocToggleBtn');
    const nav = document.getElementById('tocNav');
    const links = [...nav.querySelectorAll('a')];
    const destinations = links.map(link => document.querySelector(link.hash));
    function menu(open) {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
    document.addEventListener('click', e => {
        if (!toggle.contains(e.target)) menu(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
            menu(false);
            toggle.focus();
        }
    });
    function highlight() {
        const nearEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        let current = 0;
        destinations.forEach((el, index) => {
            if (el.getBoundingClientRect().top <= 135) current = index;
        });
        if (nearEnd) {
            // Short sections can share the same scroll position at the bottom.
            const target = links.findIndex(a => a.hash === location.hash);
            current = target >= 0 && destinations[target].getBoundingClientRect().top >= 0
                ? target : links.length - 1;
        }
        if (links[current].hasAttribute('aria-current')) return;
        links.forEach(a => a.removeAttribute('aria-current'));
        links[current].setAttribute('aria-current', 'location');
    }
    window.addEventListener('hashchange', highlight);
    window.addEventListener('scroll', highlight, {passive:true});
    new ResizeObserver(highlight).observe(document.querySelector('main'));
    highlight();
})();
