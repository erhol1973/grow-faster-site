## SEI styles and scripts by route

Cause. Accumulated homepage overrides and navigation logic had raised sei-homepage.css to 12,136 bytes and sei-home-language.js to 1,477 bytes. Both exceeded their standing raw budgets (7,500 and 750 bytes). Shared navigation, page typography and layout now load through sei-shell.css and sei-navigation.js; only the three homepages request their hero, exhibit and legacy language assets. Interior pages reuse the common assets and load their own content styles.

Tests. Build both the public and reference artifacts. Run node --test tests/performance.test.cjs and the existing SEI browser navigation and content-route scenarios. The new transfer check resolves every local stylesheet and script on each homepage, sums separately compressed gzip body sizes and applies a 4,400-byte combined limit in addition to the existing raw limits.

Evidence. Both builds and six performance tests passed locally. Before: 4,460 gzip body bytes for homepage styles and scripts. After: 4,378 homepage, 2,777 framework, 3,360 contact. The figures describe compressed response bodies and exclude HTTP headers, HTML, fonts and images. Raw homepage-specific assets are now 4,702 bytes CSS and 426 bytes language JavaScript.
