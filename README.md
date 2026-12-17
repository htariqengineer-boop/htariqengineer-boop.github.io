# Portfolio website

A plain static site (HTML + CSS + JavaScript). No build step and no framework, so it hosts free on GitHub Pages.

## The one rule

**No firm or client project work, ever.** Every piece on this site is a demo built from scratch for the site: our own models, renders, tools and simulations.

## Files

| File | What it is |
|---|---|
| `index.html` | All the text and sections. Look for `<!-- EDIT -->` comments. |
| `css/style.css` | Look and feel. The colours at the top restyle the whole site. |
| `js/main.js` | Work filters, the hero tower, and the "Push a building" demo. |
| `assets/img/` | Images. A card shows its image automatically once a file with the right name is here. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. Leave it. |

## Add a new showcase piece

1. Copy one `<article class="card">` block in the Work section of `index.html`.
2. Set `data-cat` to `rendering`, `coding`, `simulation` or `visualization` (more than one is fine, separated by spaces).
3. Save the image as `assets/img/<name>.jpg` and point the card's `src` at it. Use about 1600 px wide, JPG, under 500 KB.
4. Remove `soon` from the card's class once the piece is finished.
5. Videos: upload to YouTube or Vimeo and embed. GitHub rejects files over 100 MB.

## Preview locally

```powershell
py -3.11 -m http.server 8790
```
Then open http://127.0.0.1:8790

## Put it online (GitHub Pages, one-time setup)

1. Create a free account at github.com.
2. Create a **public** repository named exactly `<your-username>.github.io`.
3. Upload everything in this folder **except** `.claude/`. On the repo page: *Add file → Upload files* and drag the files in. Or use git:
   ```powershell
   git init
   git add .
   git commit -m "First version"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
   git push -u origin main
   ```
4. Repo → **Settings → Pages** → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.
5. About a minute later the site is live at `https://<your-username>.github.io`.

To update the site, edit the files and upload or push again. It redeploys automatically.

## Custom domain (optional, about $10–15 a year)

1. Buy `yourname.com` (Cloudflare Registrar or Namecheap).
2. Repo → Settings → Pages → *Custom domain*: enter it. GitHub shows the DNS records to add at the registrar.
3. Tick **Enforce HTTPS** once it turns available.
