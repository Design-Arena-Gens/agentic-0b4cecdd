## Automated YouTube Upload Agent

This project delivers a fully automated workflow for preparing YouTube uploads. Provide a video source, language, category, monetization preference, and optional schedule. The agent generates SEO-ready metadata, a thumbnail art direction prompt, and simulates the publishing step with a final summary.

### Features
- Guided intake: video file or URL, preferred language, category, monetization, and schedule window.
- Metadata engine: crafts a 60–70 character SEO title, keyword-rich description, hashtags, tags, and a thumbnail brief.
- Upload simulation: confirms scheduling or immediate publishing and returns a consolidated summary payload.
- Built with Next.js App Router, TypeScript, and modular CSS for fast deployment on Vercel.

### Run Locally
```bash
npm install
npm run dev
```

Visit http://localhost:3000 to use the agent.

### Production Build
```bash
npm run build
npm run start
```
