# My Portfolio: a garden island

A React + Vite portfolio where visitors explore a small **3D isometric garden island**
(three.js through react-three-fiber). Each building opens a page in a floating panel.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in /dist
npm run preview   # preview the build
```

## How the garden works

| Building | Opens |
| --- | --- |
| 🌿 Greenhouse | About me (`/about`) |
| 🔨 Workshop | Projects (`/projects`, `/projects/:id`) |
| ✉️ Post cottage + mailbox | Contact (`/contact`) |
| 🪧 Welcome sign | Home / intro card (`/`) |

- **Tap or click** the ground to walk there. **Hold and drag** and the gardener follows your cursor or finger. **WASD / arrow keys** work too.
- Walk to a door and press **Enter**, tap the floating label, or click the building itself.
- The nav pills also walk the gardener to the matching building.
- **8 golden seeds** are hidden around the island. Each one you find grows into a flower (progress is saved in the browser).
- Desktop: pages open in a side panel. Mobile: a bottom sheet (tap the grip to expand).

## Make it yours

| What | Where |
| --- | --- |
| Name, bio, uni, skills, experience, hobbies, socials | `src/data/profile.js` |
| Projects | `src/data/projects.js` |
| Colours, fonts | top of `src/styles/global.css` (`:root`) |
| Island layout: building spots, trees, seeds, paths | `src/world/layout.js` |
| Building models | `src/world/Buildings.jsx` |
| The gardener character | `src/world/Player.jsx` |
| Trees, flowers, butterflies, petals, clouds | `src/world/Nature.jsx` |
| Your CV | `public/cv.pdf` |

Everything 3D is built from simple shapes in code, so there are no model files to download.

## Hobby journals (photos + posts)

Each hobby card on the About page opens its own page at `/about/hobbies/<id>`.

**Writing a post (from your phone or the live site):**

1. Go to `/login` on the site (e.g. `https://chaniva24.github.io/ivanaccc-portfolio/login`). It's not in the menu.
2. Follow the steps there to create a GitHub *fine-grained token*: only the `ivanaccc-portfolio` repo,
   permission **Contents: Read and write**. Paste it in. Do this once per device.
3. Open a hobby page and press **✏️ New post**. Add a title, write something, add photos, press **Publish**.
   You can edit or delete posts the same way.

Publishing saves the post and photos into this GitHub repo as one commit (your repo is the database).
GitHub then rebuilds the site, so visitors see the post in about 1–2 minutes. You see it right away.
Photos are shrunk to max 1600px automatically so the site stays fast.

| What | Where |
| --- | --- |
| Posts (Markdown) | `src/content/hobbies/<hobby-id>/<date>-<title>.md` |
| Photos | `public/hobbies/<hobby-id>/` |
| Hobby list (id, icon, title, colour) | `hobbies` in `src/data/profile.js` |
| GitHub repo used for saving | top of `src/lib/github.js` |

The token stays in your browser only. Visitors don't have one, so they can only read.
Posts support `**bold**`, `*italic*`, `[links](https://…)`, `- lists`, `> quotes` and `## headings`.

> **Run `git pull` before you edit code on your laptop.** Posts you publish from the site are commits
> on GitHub, so your laptop copy falls behind. Pulling first avoids "divergent branches" errors.

## Deploying (GitHub Pages, free)

1. Push this repo to GitHub. It must be **public** for free GitHub Pages.
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Done. `.github/workflows/deploy.yml` builds and publishes on every push to `main`. The site lives at
   `https://chaniva24.github.io/ivanaccc-portfolio/`. Check progress in the repo's **Actions** tab.

The workflow sets the `/ivanaccc-portfolio/` base path and copies `index.html` to `404.html`, so links
like `/about/hobbies/baking` work when opened directly.
