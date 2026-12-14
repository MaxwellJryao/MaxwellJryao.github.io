(async () => {
    const container = document.getElementById('news-container');
    const controls = document.getElementById('newsControls');
    const [up, down] = controls.querySelectorAll('button');
    try {
        const response = await fetch('data/news.yaml');
        if (!response.ok) throw Error('Could not load news');
        const news = jsyaml.load(await response.text());
        const month = new Intl.DateTimeFormat('en-US', {month:'short',year:'numeric',timeZone:'UTC'});
        const list = document.createElement('ul');
        for (const item of news) {
            const line = document.createElement('li');
            const time = document.createElement('time');
            time.dateTime = item.date;
            time.textContent = month.format(new Date(item.date));
            const body = document.createElement('div');
            body.innerHTML = marked.parse(item.content.trim());
            line.append(time, body);
            list.append(line);
        }
        container.replaceChildren(list);

        function updateControls() {
            const range = container.scrollHeight - container.clientHeight;
            controls.hidden = range <= 1;
            up.disabled = container.scrollTop <= 1;
            down.disabled = container.scrollTop >= range - 1;
            container.classList.toggle('more', !down.disabled);
        }
        function scrollNews(direction) {
            const step = Math.max(1, container.clientHeight - 32);
            container.scrollBy({top: direction * step});
        }
        up.addEventListener('click', () => scrollNews(-1));
        down.addEventListener('click', () => scrollNews(1));
        container.addEventListener('scroll', updateControls, {passive:true});
        const observer = new ResizeObserver(updateControls);
        observer.observe(container);
        observer.observe(list);
        updateControls();
    } catch (error) {
        console.error(error);
        container.innerHTML = '<a href="data/news.yaml">Read the news archive</a>';
    }
})();
