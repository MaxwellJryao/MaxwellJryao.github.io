(() => {
    const button = document.getElementById('themeToggleBtn');
    const modes = ['auto', 'light', 'dark'];
    const icons = ['fa-circle-half-stroke', 'fa-sun', 'fa-moon'];
    const device = matchMedia('(prefers-color-scheme: dark)');
    let index = 0;
    try { index = Math.max(0, modes.indexOf(localStorage.getItem('theme'))); } catch {}
    function apply() {
        const mode = modes[index];
        document.documentElement.dataset.theme = mode === 'auto' ? (device.matches ? 'dark' : 'light') : mode;
        button.querySelector('i').className = 'fa-solid ' + icons[index];
        button.querySelector('span').textContent = mode;
        button.title = 'Switch to ' + modes[(index + 1) % modes.length] + ' theme';
        button.setAttribute('aria-label', mode + ' theme. ' + button.title);
    }
    button.addEventListener('click', () => {
        index = (index + 1) % modes.length;
        try { localStorage.setItem('theme', modes[index]); } catch {}
        apply();
    });
    device.addEventListener('change', apply);
    apply();
})();
