# USTHB Learning Hub

A bilingual (French / Arabic) learning platform for USTHB courses. It is a plain static website: HTML, CSS and JavaScript, with no build step and no dependencies.

| Path | What it is | Status |
|---|---|---|
| `index.html` | **Hub home page:** courses, tools, exam preparation, "continue learning", search (Ctrl K) | New |
| `reseaux-site/` | **Réseaux Informatiques:** virtual lab TP1 → TP6 (topologies, IP calculator, Cisco IOS simulator, timed mock exams…) | Redesigned |
| `sys02-site/` | **SYS02:** operating systems, TP1 → TP3 (English / Arabic) | Kept as is, with a link back to the hub |
| ThGRA | Graph theory | No content in the repository yet. The hub shows an honest "in preparation" state. |

## Run locally

Open `index.html` in a browser. That's enough.

Optionally, use a local server so the progress (`localStorage`) is shared between pages exactly as it will be in production:

```bash
npx serve .          # or: python -m http.server 8000
```

Then open http://localhost:3000 (or :8000).

## Deploy (Vercel)

1. Import the GitHub repository into Vercel.
2. **Framework preset:** Other.
3. **Root Directory:** the repository root (`./`).
4. **Build command:** none.
5. **Output directory:** `./`.

The root `vercel.json` adds the security headers and caching. `.vercelignore` excludes `course-materials/` and `coursework/`.

> If an existing Vercel project used `reseaux-site/` as its root directory, switch it to `./` so the hub is served at `/` and the lab at `/reseaux-site/`. The lab still works on its own, but then its "Hub" link has nothing to point to.

Netlify also works: publish directory `.`, no build command.

## Design system

**Tokens.** All colours, fonts, radii, shadows and spacing live in a single file: `reseaux-site/css/tokens.css`. Both the hub and the lab load it.

**Palette:**

| Token | Colour | Used for |
|---|---|---|
| `--navy` | navy | dark structural elements |
| `--accent` | indigo | interactions |
| `--teal` | teal | networking and technical labels |
| `--ok` / `--warn` / `--bad` | green / amber / red | states |

**Fonts:**

- Inter (French)
- IBM Plex Sans Arabic (Arabic)
- JetBrains Mono (code, IP addresses, commands)

**Themes.** Light and dark themes follow the system setting, can be toggled manually, and the choice is saved (`usthb-res-theme`).

**Languages.** Three modes: FR + ع (side-by-side bilingual), FR, and ع.

- The ع mode switches the whole interface to RTL (`<html dir="rtl">`).
- Code, IP addresses, terminals and diagrams stay left-to-right.
- The setting is shared between the hub and the lab (`usthb-res-lang`).

**Reusable components (CSS classes):**

| Area | Classes |
|---|---|
| Bilingual blocks | `.bi` |
| Callouts | `.note`, with variants `.warn`, `.bad`, `.ok`, `.sup`, `.info` |
| Steps | `ol.steps` |
| Collapsible explanations | `details.xp` |
| Questions and answers | `.qa` (Q&A card with "show answer" button) |
| Code and commands | `.code` (command block with copy button) |
| Source labels | `.chip` (`off`, `exp`, `sup`, `ex`, `exam`) |
| Diagrams | `.topo` (interactive topology) |
| Exams | `.xm` (exam mode) |
| Navigation | `.crumbs` (breadcrumb), `.pager` |
| Hub only | `.course`, `.tile`, `.panel` |

## Adding content

- **New TP in Réseaux:** see `reseaux-site/README.md` (one file in `js/content/`, then one line in `index.html`).
- **New course (e.g. ThGRA):**
  1. Create `thgra-site/`, reusing `reseaux-site/css/tokens.css` and the `core.js` engine.
  2. Replace the empty state in `index.html` (`#thT` card) with the real course card.
  3. Add its entries to the `CAT` catalogue in `assets/hub.js`.

## Honesty rules

- No invented statistics or data.
- Progress is only what is saved in the visitor's own browser.
- Every educational block is labelled by source:
  - official (TP booklet, with the page);
  - explanation;
  - supplementary;
  - new exercise;
  - mock exam (non-official).
