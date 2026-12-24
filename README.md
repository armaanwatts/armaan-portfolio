# Armaan Watts — Portfolio

A paper-inspired personal portfolio with animated cutout portraits, project case studies, education, skills, leadership, achievements, Side Quests, studio and journal.

## Development
Use Node 24+.
- `npm run build` embeds the website and assets in the Cloudflare Worker artifact.
- `npm run validate` validates the deployable entry point.
- `npm test` tests the worker with a local in-memory SQLite adapter.
- `npm run dev` previews the built artifact with a mock owner and in-memory data. Local preview data does not publish.

## Hosted content
The Site is initially private. Open `/admin` and activate the editor while the Site is private. The editor is then bound to that authenticated user's site-specific identity. Claim the editor before opening the audience to outside visitors. Only the owner can update content and upload media. The Site uses D1 for persistent content and R2 for uploads. A content backup can be downloaded from the editor.

The initial résumé and project facts come from Armaan's previous portfolio. The studio accepts direct video uploads and Instagram, LinkedIn, and YouTube links. Review the portfolio before making it available to external recruiters. The included résumé contains Armaan's previously published contact details.

The initial project visuals are typographic covers. Upload actual screenshots in the editor when available. Hero artwork uses previously created stylised portraits; the About image is from the previous portfolio.

Font license texts are in assets/.

## Vercel deployment
Run `npm run build:vercel`; Vercel uses the generated `public/` directory. This static export renders the portfolio from `web/default.json` and copies its assets. The owner editor and media uploads continue to use the hosted Site's database and storage bindings.
