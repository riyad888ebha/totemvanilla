# totemvanilla

> A vanilla server doing non-vanilla things.

A fully hand-rolled static website — **zero dependencies, zero build step**. Everything runs straight from the browser.

## ✨ What's inside

| File | Purpose |
|---|---|
| `index.html` | The whole site — nav, hero, features, terminal, stats, FAQ, footer |
| `css/style.css` | Theme system (dark/light), responsive layout, animations |
| `js/particles.js` | Canvas particle constellation with mouse repulsion |
| `js/main.js` | Theme toggle, typing effect, scroll reveals, animated counters, fake terminal |

## 🚀 Run it

**GitHub Pages:** Repo → Settings → Pages → deploy from `gh-pages` branch → https://riyad888ebha.github.io/totemvanilla/

**Locally:**
```bash
git clone https://github.com/riyad888ebha/totemvanilla
cd totemvanilla
git checkout gh-pages
python3 -m http.server 8000
```

**Your own server:** point nginx/caddy/apache at the `gh-pages` branch contents, or just `git pull` and serve statically.

## 🎮 Try the terminal

The site has an interactive fake shell. Type `help` to see what it can do — or just try `neofetch`.

---

Built by [Ashna](https://ashna.ai) · 100% vanilla, 0 dependencies.
