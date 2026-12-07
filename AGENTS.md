# rklosowski.com

Personal site and blog (the same Next.js app: `blog.rklosowski.com` is rewritten to `/blog`, see `src/middleware.ts`). Posts are
Markdown files in `content/blog`. `yarn dev` while writing.

**Done means `bin/verify` passes**: it builds the site as it goes live (needs only Docker and the `verify` tool, which reads the
`x-verify` block of `compose.test.yaml`), opens every page and post in a browser and leaves a picture of each in `.verify/pages`:
look at the ones you changed. Deploys don't wait on it: run it before calling a change done; the Verify workflow runs it on demand
(`gh workflow run verify.yml --ref <branch>`). `bin/verify up` leaves a copy running.
