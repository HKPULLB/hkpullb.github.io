# Language Learning and Bilingualism Lab (LLB Lab) Website

Static bilingual (English / Simplified Chinese) academic website for the **Language Learning and Bilingualism Lab** at **The Hong Kong Polytechnic University**, designed for hosting on **GitHub Pages** with zero build tools required.

## Directory Structure

```text
LLB_Lab_Website/
├── index.html            # Home (Hero, Mission & Timeline, Themes, Latest News)
├── research.html         # Current & Archived Research Studies
├── people.html           # Director, Current Members (hover/tap childhood photo), Alumni
├── publications.html     # Filterable & searchable publications list
├── resources.html        # Databases, clinical references, partner labs, news archive
├── participate.html      # Family study sign-ups & student recruitment
├── assets/
│   ├── css/style.css     # PolyU Deep Burgundy + Warm Ivory design system
│   ├── js/i18n.js        # Bilingual EN / 中文 switcher
│   ├── js/app.js         # Dynamic renderers & interactive filters
│   └── images/           # Lab logo, campus photo, and member portraits
└── data/
    ├── studies.js        # Edit here to add/update recruiting or archived studies
    ├── people.js         # Edit here to add/update lab members or alumni
    ├── publications.js   # Edit here to add new publications
    └── news.js           # Edit here to add new lab news items
```

## Local Preview

Double-click `index.html` directly in any browser (no server required), or run:

```bash
python3 -m http.server 8000
```

and open `http://localhost:8000/`.

## How to Update Content (No HTML Required)

- **Add/update a research study**: Open `data/studies.js` and edit `active` (for recruiting studies — automatically syncs both `research.html` and `participate.html`) or `archived` (for completed/past studies).
- **Add a publication**: Open `data/publications.js` and add a new object at the top of `window.LLB_PUBLICATIONS` (`year`, `theme`: `"mandarin"` | `"bilingualism"` | `"lexical"`, `citation`, `doi`).
- **Add/update a lab member**: Put their portrait in `assets/images/people/` (compress to < 500 KB) and add an entry in `data/people.js`. Optional `photoAlt` enables the hover/tap childhood photo effect.
- **Add lab news**: Add a new object at the top of `data/news.js`. The top 3 items automatically appear on the Home page.

## Native Form Setup (`participate.html` → Google Groups)

Both bilingual forms on `participate.html` (Study Participation Interest & Internship/RA Application) submit via **FormSubmit** (`https://formsubmit.co/ajax/hkpullb@googlegroups.com`) configured in `data/studies.js` (`window.LLB_FORMS`), forwarding formatted table emails directly to the lab Google Group (`hkpullb@googlegroups.com`).

- **First-time activation**: After submitting the first test entry on `participate.html`, check `hkpullb@googlegroups.com` for FormSubmit's one-click **"Activate Form"** email. Once clicked, all future submissions arrive automatically.
- **Note**: FormSubmit requires the page to be served over `http://` or `https://` (e.g. GitHub Pages or `python3 -m http.server 8000`) rather than `file://` for AJAX submission.

## Deploy to GitHub Pages (Organization)

1. Create a GitHub Organization (e.g., `hkpullblab`).
2. Create a public repository named `hkpullblab.github.io` inside that Organization.
3. Push all files from this folder to the `main` branch.
4. Go to **Settings → Pages → Source: Deploy from a branch (`main` / `/ (root)`)**.
5. Your site will be live at `https://hkpullblab.github.io/` within 1–2 minutes.
