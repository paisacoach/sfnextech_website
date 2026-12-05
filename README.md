# sfnextech.com

The SFNexTech company website. Plain HTML, CSS and a little JavaScript, with no build step and nothing to install. It's hosted free on **GitHub Pages**.

```
index.html          home page (services, products, process, why us, contact form)
privacy.html        privacy notice for the contact form
404.html            "page not found" (GitHub Pages uses it automatically)
assets/css/         styles  (brand colours at the top of style.css)
assets/js/main.js   menu, animations, contact form  ← settings at the top
assets/img/         logos, Paisa Coach icon, social share image
brand/              full logo kit: SVG + PNG, light/dark, icon, favicon
CNAME               tells GitHub Pages the domain is sfnextech.com
```

## See it on this PC

Double-click `index.html`, or run a local server for exactly what the live site will look like:

```powershell
python -m http.server 5600 --directory C:\Users\paisa\sfnextech
```

then open http://localhost:5600.

## Go live (one time)

1. **Gmail → GitHub.** Create the Gmail account, then a GitHub account with it (for example the username `sfnextech`).
2. **Create a repository** on GitHub, for example `website`. Make it **Public** (Pages is free for public repos).
3. **Push this folder** (replace `<username>`):
   ```powershell
   cd C:\Users\paisa\sfnextech
   git init -b main
   git add .
   git commit -m "SFNexTech website"
   git remote add origin https://github.com/<username>/website.git
   git push -u origin main
   ```
4. **Turn on Pages:** repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
   Custom domain: `sfnextech.com` (already in `CNAME`).
5. **Point the domain** at your domain registrar's DNS settings:

   | Type | Name | Value |
   |------|------|-------|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `<username>.github.io` |

   Remove any old A or "parking" records for `@`. DNS can take a few minutes to a few hours.
6. Back in Settings → Pages, tick **Enforce HTTPS** once it becomes available.
7. Recommended: GitHub → your profile Settings → Pages → **Add a verified domain**. This stops anyone else from claiming sfnextech.com on GitHub.

After this, every `git push` updates the live site within a minute or two.

## Contact form and email

- **Business email** `hello@sfnextech.com` doesn't exist yet. Easiest options: **Zoho Mail** (free plan, a real inbox on your domain) or **Cloudflare Email Routing** (free, forwards to your Gmail). Google Workspace is the paid option. Until it's set up, change `email` at the top of `assets/js/main.js` to an address you read. The page then shows that address everywhere. Also update the `"email"` line near the top of `index.html`.
- **Sending the form:** today the form opens the visitor's email app with their message filled in. To receive enquiries directly, sign up free at https://web3forms.com with your email, then paste the access key into `web3formsAccessKey` in `assets/js/main.js`. The key is meant to be public, so it's safe in this file.

## Before announcing the site

- [ ] Add the registered firm name, address and grievance contact in `privacy.html` (see the TODO in that file).
- [ ] Update the Paisa Coach status ("In development · Android first") when it's on Google Play, and add the Play Store link.
- [ ] Send yourself a test message through the form.
- [ ] Share the link in WhatsApp or LinkedIn to check the preview card (`assets/img/og-image.png`).

## Logo files (`brand/`)

| File | Use it for |
|------|-----------|
| `sfnextech-horizontal-light/dark` | website, letterheads, invoices, slides |
| `sfnextech-tagline-light/dark` | with "Building what's next" |
| `sfnextech-icon` (square, navy) | Google Play developer page, LinkedIn, GitHub, WhatsApp profile |
| `sfnextech-mark-light/dark` | the symbol alone, on your own background |
| `sfnextech-favicon` | browser tab icon |

Use `light` versions on white or light backgrounds and `dark` versions on navy or dark ones. Brand colours: navy `#26215C`, purple `#3C3489`, teal `#1D9E75`. The font is Roboto Bold, converted to shapes inside the files.

`brand/build-logos.mjs` regenerates every logo file if the colours or the mark ever change (instructions at the top of the file).
