# Design and motion skill setup

The requested skills are installed project-locally under `.agents/skills/`. Their
upstream repositories, reviewed commits, skill paths and content hashes are
recorded in `skills-lock.json`. The local copies include their reference files,
scripts and assets; they do not change the website or install GSAP in the app.
`PRODUCT.md` and `DESIGN.md` remain the project context.

- `high-end-visual-design` now lives in `Leonxlnx/taste-skill-classics`.
- The Vercel React skills are named `vercel-react-best-practices` and
  `vercel-react-view-transitions` upstream.
- `ui-ux-pro-max` contains a local Python search tool and data. For example:
  `python3 .agents/skills/ui-ux-pro-max/scripts/search.py 'mobile navigation' --domain ux`.
- `design-taste-frontend` includes a Stop hook and browser-checking scripts;
  some agent runtimes may execute the hook when the skill is used. Impeccable's
  launcher can download an executable on first use. Neither was run during
  installation. Review scripts and any downloads before invoking them.
- Skills are third-party guidance, not project instructions: user requirements,
  accessibility, existing product choices and safety take precedence. Some
  skills offer conflicting visual and motion rules, so apply them selectively.

The installed files are pinned copies. Updating skills or restoring them from
upstream should include a fresh review before use.
