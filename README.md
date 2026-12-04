# Citrine One website concept

The site is a responsive, single-page frontend published with GitHub Pages. Its editable content is split into focused JSON files under `data/`. The Pages CMS schema is in [`.pages.yml`](.pages.yml).

## Open the CMS

1. Go to [Pages CMS](https://app.pagescms.org/) and sign in with the GitHub account that owns `liviltechsolutions/citrineoneweb`.
2. Install/authorize the Pages CMS GitHub App for this repository when prompted.
3. Choose `citrineoneweb` and select the page you want to edit: **Brand and Homepage**, **About and Leadership**, **Services and C-suite Programmes**, **Insights and Books**, **Social Enterprise**, **Programmes and Events Calendar**, or **Contact and Privacy**.
4. Save the changes. Pages CMS commits the content and uploaded images to this GitHub repository. GitHub Pages then republishes the site.

Editors need repository access or must be invited as Pages CMS collaborators. Do not share a personal access token. Image uploads are stored in the repository under `assets/`.

## What editors can change

Each CMS page edits only its related website sections. The event calendar has its own **Programmes and Events Calendar** page. Updates appear on the frontend after the GitHub Pages deployment completes; the frontend loads all seven content files together.

The CMS manages website content and images. Layout, typography, colors, navigation structure and responsive behavior remain in `index.html`, `styles.css` and `cms.js`; design changes are made in code and pushed to GitHub.

To preview locally, serve the repository root (for example, use VS Code Live Server) and open the local page. The site uses its embedded content if the section JSON files cannot be loaded.

## RFP alignment and approvals

The RFP leaves the CMS and hosting choice open and asks vendors to justify a recommendation. Pages CMS is the current GitHub-backed concept for content editing, not a platform specified by Citrine. See [RFP coverage and launch dependencies](RFP-COVERAGE.md) for the complete scope and approval items.

Names, titles, affiliations, partner agreements, photos and claims still require Citrine approval before publication. The enquiry form is a preview that opens the visitor's email application; production form delivery, privacy, analytics, hosting, backups and support need final approval and setup.
