# A Day Online

A free, browser-based security awareness game. Players live through one workday of emails, texts, calls and pop-ups for their own job, tap anything that looks suspicious, decide **scam or real**, and see every red flag they missed. At the end of the day they get a report they can download or print.

- **23 departments, 10 scenarios each**, plus 12 shared scenarios everyone sees. Each day draws 10 moments at random (6 from the department, 4 shared), mixing scams and real messages, so no two plays are the same.
- **Configure page** (`configure.html`): set your company name and email domain, choose which departments people see, and review, preview and switch off individual scenarios.
- **No server, no accounts, no tracking.** Plain HTML and JavaScript that runs on GitHub Pages. Nothing a player does leaves their browser.

| Group | Departments |
|---|---|
| Core business | Finance · Sales · Manufacturing · IT · Human resources · Design & product development · Senior leadership |
| Office & admin | Executive assistants · Reception & front desk · Legal & compliance · Marketing & communications · Procurement & purchasing |
| Operations | Warehouse & logistics · Customer service · Facilities & security · Field service & drivers |
| Industry | Healthcare & clinical · Retail & store staff · Education & schools · Banking & tellers |
| Engineering & R&D | Software engineering · Lab & research · Quality assurance |

## Publish it on GitHub Pages

1. Create a repository (or use an existing one) and upload **everything in this folder**, keeping the folders as they are. Include the hidden `.nojekyll` file.
2. In the repository, go to **Settings › Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and save.
3. After a minute your game is live at `https://<your-account>.github.io/<repository>/`.

## Make it yours

1. Open `https://<your-account>.github.io/<repository>/configure.html`.
2. Work through the tabs:
   - **Summary:** what's on now, and anything that needs fixing before you publish.
   - **Company:** your company name and email domain. Real coworkers in the scenarios write from your domain, and the scams use look-alikes made from it, such as `contoso-it-support.com` and `contoso.co`.
   - **Departments:** tick the departments people can choose. They're grouped the same way on the start page.
   - **Scenarios:** pick *Everyone (shared)* or a department, click **Preview** to see the screen exactly as players do (red flags outlined), and untick any scenario you don't want.
3. Click **Preview the game ↗** to play with your changes. They're kept in your browser until you publish.
4. Click **Download config.js**, then upload it to the repository, replacing the old `config.js` (**Add file › Upload files**, then commit). The live site updates within a minute or two.

To keep each department working well, the Configure page asks for at least 6 scenarios per department (2 scams and 2 real) and 4 shared ones (1 of each).

**Logo:** upload your logo to the `brand` folder as `logo.png` (or `.svg`, `.jpg`, `.webp`).

**Good to know**

- `configure.html` is a public page, like the rest of the site. Anyone who finds it can look around, but they can't change your site: only a new `config.js` committed to the repository does that. Search engines are asked not to list it, and the game doesn't link to it.
- GitHub Pages sites are public on the internet. The scenarios use made-up people and vendors, but if you add your own content, don't include anything internal.
- Results aren't collected. Each player sees and keeps their own report. For tracked completions and an admin dashboard, use the IIS edition on your own server.

## Files

| Path | What it is |
|---|---|
| `index.html` | The game |
| `configure.html` | The Configure page |
| `config.js` | Your settings: company, departments, hidden scenarios (made by the Configure page) |
| `modules/core.js` | Shared scenarios everyone sees, and helpers |
| `modules/<department>.js` | One file per department: its two employees and 10 scenarios |
| `modules/setup.js`, `modules/apply.js` | Read and apply `config.js` |
| `assets/` | Styles and the mock email/phone/chat screens |
| `brand/` | Your logo |
| `tools/check.js` | Checks scenarios after editing (needs Node.js) |

## Editing or adding scenarios

Each department is one file in `modules/`. Copy a scenario and change it. Inside scenario text:

- `${CO}` is your company name, `${DOM}` your email domain, and `${SLUG}` the short name for look-alike scam domains.
- `H('f1', 'text')` marks a tappable part of the screen. Each red flag (`f1`, `f2`, …) in the scenario's `f:` list must appear on its screen. Real messages use `'ok'` notes only.

Then run `node tools/check.js` in the repository folder. It lists any mistake, such as a red flag that isn't on the screen, a duplicate name or a missing script tag. For a new department file, add a `<script src="modules/<name>.js">` line to both `index.html` and `configure.html`, next to the others.
