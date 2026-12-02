# A Day Online

A free, browser-based security awareness game. Players live through one workday of emails, texts, calls and pop-ups for their own job, tap anything that looks suspicious, decide **scam or real**, and see every red flag they missed. At the end of the day they get a report they can download or print.

- **23 departments, 10 scenarios each** (Finance and Software engineering have 11), plus 18 shared scenarios everyone sees, including Microsoft Teams and Slack chats. Each day draws 10 moments at random (6 from the department, 4 shared), mixing scams and real messages, so no two plays are the same.
- **Configure page** (`configure.html`): set your company name, email domain, logo and banner; choose which departments people see; review, preview and switch off scenarios; and **write your own scenarios** in plain text, with a live preview.
- **Voice calls** (optional): phone calls the browser reads aloud with live captions; players tap red flags as they're said and choose what to say. Switch them on, rename the people in them and edit or write your own on the Configure page.
- **Admin page** (`admin.html`): upload your user list and the completion codes people submitted, and see who has finished.
- **No server, no accounts, no tracking.** Plain HTML and JavaScript that runs on GitHub Pages. Nothing a player does leaves their browser.

| Group | Departments |
|---|---|
| Core business | Finance · Sales · IT · Human resources · Design & product development · Senior leadership |
| Office & admin | Executive assistants · Reception & front desk · Legal & compliance · Marketing & communications · Procurement & purchasing |
| Operations | Warehouse & logistics · Customer service · Facilities & security · Field service & drivers |
| Industry | Manufacturing · Healthcare & clinical · Retail & store staff · Education & schools · Banking & tellers |
| Engineering & R&D | Software engineering · Lab & research · Quality assurance |

## Publish it on GitHub Pages

1. Create a repository (or use an existing one) and upload **everything in this folder**, keeping the folders as they are. Include the hidden `.nojekyll` file.
2. In the repository, go to **Settings › Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, and save.
3. After a minute your game is live at `https://<your-account>.github.io/<repository>/`.

## Department links

Every department has its own page, so you can send each team a link that opens straight into their department with no way to switch to another:

`https://<your-account>.github.io/<repository>/finance/` · `…/it/` · `…/hr/` · `…/sales/` and so on (the folder names match the files in `modules/`).

The Configure page's **Departments** tab lists every link with a **Copy link** button. A link works even for a department that isn't shown on the start page, so you can keep the start page short and still send other teams their own link. The main page (`…/<repository>/`) still lets people pick any department that's switched on.

## Make it yours

1. Open `https://<your-account>.github.io/<repository>/configure.html`.
2. Work through the tabs:
   - **Summary:** what's on now, and anything that needs fixing before you publish.
   - **Company:** your company name and email domain (real coworkers write from it; scams use look-alikes such as `contoso-it-support.com`), your **logo**, an optional **banner graphic** for the start page, and **completion codes** (below).
   - **Departments:** tick the departments people can choose. They're grouped the same way on the start page.
   - **Scenarios:** pick *Everyone (shared)* or a department, click **Preview** to see the screen exactly as players do (red flags outlined), untick any you don't want, or click **+ Add scenario** to write your own (next section).
3. Click **Preview the game ↗** to play with your changes. They're kept in your browser until you publish.
4. Click **Download config.js**, then upload it to the repository, replacing the old `config.js` (**Add file › Upload files**, then commit). The live site updates within a minute or two.

To keep each department working well, the Configure page asks for at least 6 scenarios per department (2 scams and 2 real) and 4 shared ones (1 of each).

**Logo and banner:** upload them on the Company tab; they're saved inside `config.js`. (A `brand/logo.png` file in the repository also works.)

**Good to know**

- `configure.html` is a public page, like the rest of the site. Anyone who finds it can look around, but they can't change your site: only a new `config.js` committed to the repository does that. Search engines are asked not to list it, and the game doesn't link to it.
- GitHub Pages sites are public on the internet. The scenarios use made-up people and vendors, but if you add your own content, don't include anything internal.
- The site has no server, so nothing is recorded automatically. Each player keeps their own report; to track who finished, use completion codes (below). For automatic tracking with Windows sign-in, use the IIS edition.

## Writing your own scenarios

On the Scenarios tab, click **+ Add scenario** (or **Use as a model** on any scenario to start from its text):

1. Pick the department (or *Everyone*), **Scam** or **Real message**, and who receives it.
2. Pick the screen: **Email, Text message (SMS), Phone call, Microsoft Teams chat, Slack message, Other work chat or Web page**, and type the text. For Teams and Slack, tick *From outside the company* to show the External label and the app's warning; for Slack, give a channel name or leave it blank for a direct message.
3. Select the suspicious words and click **⚑ Mark selected text** (or type `[[double brackets]]` around them). For a real message, mark the reassuring parts instead.
4. For each mark, pick the kind of red flag and write a one-line explanation. Add **What to do**.
5. Watch the live preview, then **Save scenario**.

Placeholders fill in automatically: `{company}`, `{domain}`, `{slug}` (for look-alikes like `{slug}-it-support.com`), `{first}`, `{name}`, `{email}`, `{role}`. Your scenarios show a **Yours** tag and can be edited, copied, switched off or deleted at any time; the built-in ones are never changed. Like everything else, they're published when you upload the new `config.js`.

## Voice calls (optional)

Voice calls are separate from the other scenarios and are off until you switch them on. On the Configure page's **Voice calls** tab:

1. Tick the calls you want, and choose **1 or 2 voice calls each day** (they take the place of shared moments).
2. Fill in the **names used in the calls**: CEO, CFO, help desk number, your bank and a regular supplier. Calls use them through codes like `{ceo}`.
3. Click **Preview**, then **▶ Play the call**, to hear one. **Edit** changes the words of any call (**Back to original** undoes it); **+ New voice call** writes your own: what the caller says, one or two choices with 2–3 answers each (safe or risky, why, and what the caller says next), and `[[marks]]` on the red flags.
4. Download `config.js` and upload it as usual.

In the game, the player answers the call, reads along as it's spoken, taps suspicious phrases, picks responses, then decides scam or real. Only red flags in the part of the call they actually heard count. The report adds **safe call responses**. Voices come from the player's computer (Edge and Windows have the most natural ones); **Captions only** plays the call silently. Built-in calls: help desk asking for your code, "CEO" gift cards, "bank fraud team", a real help desk callback, and a real delivery driver.

## Who has finished: completion codes and the admin page

1. On the Configure page's **Company** tab, tick **Show a completion code at the end of the day** and paste a link to a form (Microsoft Forms, Google Forms…) with two questions: *Work email* and *Completion code*. Publish the new `config.js`.
2. At the end of a day, players enter their work email and get a code like `ADO-7Q2KD-M4XRA`, then submit it on your form.
3. Open **admin.html**, upload your **user list** (a CSV with an `email` column; `name` and `team` optional) and the **form responses** (save them as CSV, or copy and paste the email and code columns).
4. The Users table shows **Completed / Not completed** for everyone, with date, department and both scores. Sort, filter, search, 10 per page, and export to CSV.

Each code holds the date, department and scores, and only checks out with the email it was made for, so a shared code shows up under *Codes that need a look*. Everything on the admin page stays in your browser. Anyone who reads the page source could make a valid code, so treat codes as a training record, not an exam.

## Files

| Path | What it is |
|---|---|
| `index.html` | The game |
| `configure.html` | The Configure page |
| `admin.html` | Who has finished: user list + completion codes |
| `config.js` | Your settings: company, logo, departments, hidden scenarios, your scenarios, voice calls, completion codes (made by the Configure page) |
| `modules/core.js` | Shared scenarios everyone sees, and helpers |
| `modules/<department>.js` | One file per department: its two employees and 10 scenarios |
| `modules/setup.js`, `modules/apply.js` | Read and apply `config.js` |
| `modules/custom.js` | Turns your own scenarios (in `config.js`) into game screens |
| `modules/codes.js` | Makes and checks completion codes |
| `modules/voice.js` | Voice calls: the built-in calls, speech and live captions |
| `assets/` | Styles and the mock email/phone/chat screens |
| `brand/` | Your logo |
| `finance/`, `it/`, … | One page per department, for department links (made by `tools/make-department-pages.js`) |
| `tools/check.js` | Checks scenarios after editing (needs Node.js) |

## Editing the built-in scenarios (technical)

Each department is one file in `modules/`. Copy a scenario and change it. Inside scenario text:

- `${CO}` is your company name, `${DOM}` your email domain, and `${SLUG}` the short name for look-alike scam domains.
- `H('f1', 'text')` marks a tappable part of the screen. Each red flag (`f1`, `f2`, …) in the scenario's `f:` list must appear on its screen. Real messages use `'ok'` notes only.

Then run `node tools/check.js` in the repository folder. It lists any mistake, such as a red flag that isn't on the screen, a duplicate name or a missing script tag. For a new department file, add a `<script src="modules/<name>.js">` line to `index.html`, `configure.html` and `admin.html`, next to the others, then run `node tools/make-department-pages.js` to give it its own link. (Most people won't need this: the scenario editor on the Configure page covers adding scenarios.)
