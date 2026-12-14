# whoekage.github.io

Static research blog for **Phail Sharq (`@whoekage`)** — zero external build dependencies (plain HTML5 + CSS + KaTeX CDN + crisp data-driven SVGs).

## Publishing to GitHub Pages (5 minutes)

1. Create a public GitHub repository named **`whoekage.github.io`** under account `whoekage`.
2. Verify your Hugging Face link in `about.html` and `posts/single-4090-vq4-moe-95k.html` (`huggingface.co/whoekage`).
3. Copy this directory outside the private workspace and push:
   ```bash
   cp -r blog_site /tmp/whoekage.github.io
   cd /tmp/whoekage.github.io
   git init -b main
   git add .
   git commit -m "Initial research blog + Post #1 (VQ4 MoE 95K on single RTX 4090)"
   git remote add origin git@github.com:whoekage/whoekage.github.io.git
   git push -u origin main
   ```
4. In GitHub repo settings → **Pages** → Source: **Deploy from a branch** → `main` / `/ (root)` → Save.
5. Site goes live in ~1 minute at `https://whoekage.github.io`.

## Regenerating the 3 SVG charts from repo logs

From the main workspace root:
```bash
python3 scripts/gen_blog_charts.py
```
