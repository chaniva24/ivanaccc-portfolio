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

**Writing a post:** run `npm run dev`, open a hobby page and click **✏️ New post**. Add a title, write
something, drop in photos and press **Publish**. You can edit or delete posts the same way.
Photos are shrunk to max 1600px automatically so the site stays fast.

Everything is saved as plain files in the project, so it ships with the site when you deploy:

| What | Where |
| --- | --- |
| Posts (Markdown) | `src/content/hobbies/<hobby-id>/<date>-<title>.md` |
| Photos | `public/hobbies/<hobby-id>/` |
| Hobby list (id, icon, title, colour) | `hobbies` in `src/data/profile.js` |

The editor only exists in `npm run dev` (it's the `garden-editor.js` Vite plugin). The deployed site
is read-only, so visitors can't post. Posts support `**bold**`, `*italic*`, `[links](https://…)`,
`- lists`, `> quotes` and `## headings`.

## Deploying

Works on **Vercel** or **Netlify** (build: `npm run build`, output: `dist`).
For single-page routing, add a rewrite of `/*` to `/index.html`
(Netlify: create `public/_redirects` containing `/*  /index.html  200`).
