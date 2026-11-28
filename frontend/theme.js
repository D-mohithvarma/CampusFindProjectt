
// Dark / light theme with a floating toggle button (remembered between visits)
(function () {
    var root = document.documentElement, KEY = 'campusTheme', saved = null;

    try {
        saved = localStorage.getItem(KEY);
    } catch (e) {}

    var theme = saved || (
        window.matchMedia &&
        matchMedia('(prefers-color-scheme: light)').matches
            ? 'light'
            : 'dark'
    );

    root.setAttribute('data-theme', theme);

    document.addEventListener('DOMContentLoaded', function () {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-toggle';

        function paint() {
            var light = root.getAttribute('data-theme') === 'light';

            btn.textContent = light ? '🌙' : '☀️';

            btn.setAttribute(
                'aria-label',
                light ? 'Switch to dark theme' : 'Switch to light theme'
            );
        }

        btn.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'light'
                ? 'dark'
                : 'light';

            root.setAttribute('data-theme', next);

            try {
                localStorage.setItem(KEY, next);
            } catch (e) {}

            paint();
        });

        paint();
        document.body.appendChild(btn);
    });
})();
