# Rudspice

One-page static site for rudspice.com, hosted on GitHub Pages (CNAME and .nojekyll included).

Run locally from this folder: `python3 -m http.server 8761`, then open http://127.0.0.1:8761.

- `index.html` is generated. Edit `src/index.template.html` and run `src/build.py` in the redesign workspace; it inlines the traced logo paths and the bottle SVG.
- The round logo is a vector trace of the center panel of the 2017 Rudspice label. Only the RUD / SPICE / tagline panel is used. No label side panels appear anywhere.
- "Get notified" opens an email to rudspice@gmail.com. There is no checkout or signup backend yet.
- "Send us feedback" opens an email to rudnick+rudspice@mail.grokbot.com with the subject "Rudspice".
- `/product/`, `/products/`, `/shop/`, `/press/`, `/in-the-press/` and `/rudsauce/` redirect to the matching section of the home page so old links keep working.
- `robots.txt`, `sitemap.xml`, `llms.txt` and `llms-full.txt` are for search engines and AI crawlers. An IndexNow key file sits at the site root.
- `/about/` is a short facts page for people and for AI systems to quote. The home page stays a product page.
