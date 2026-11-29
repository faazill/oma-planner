# OMA

A Next.js chat and AI budget dashboard. Supabase stores private workspaces, chat history and published analyst settings. Gemini calls run on the server.

## Deploy
Use the contents of this folder as the source for the existing GitHub repository. Keep the repository's .git directory. Replace the previous pages and components directories so retired page routes are removed. Keep package.json at the existing Vercel root directory.

The existing Supabase project, oma_private schema, Email Auth configuration and Vercel environment variables are reused. For a new installation, run database/schema.sql in Supabase SQL Editor and enable Email Auth. Set the Auth Site URL to the deployed origin. Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GEMINI_API_KEY and OMA_ADMIN_TOKEN on the server. Keep actual secrets outside Git.

## Run
Use Node.js 22 with npm. Copy .env.example to .env.local for local development and fill in the credentials. Run npm ci, then npm run dev. Open http://localhost:3000. Run npm test and npm run build for verification.

## Client
Sign in at /login. Chat is at / and Dashboard is at /dashboard. Budget, tool intake, tool editing and calculation details are available within Dashboard. Each user has separate live and demonstration workspaces.

## Owner
Open /admin directly. Sign in and unlock it with OMA_ADMIN_TOKEN. Analyst settings include shared research notes, three ordered instruction layers, the provider model ID and numerical accuracy rules. Save draft retains unpublished edits. Publish applies changes globally to subsequent chat requests and newly loaded plans. Test API connection makes a live request with the proposed model ID before publishing. The People tab lists Supabase account emails, registration dates and last sign-in times in pages of 25. Access requires a signed-in session and the owner password. Lock or leave the page to clear the password from component memory.

Rules in prose guide the model. Accuracy formulas change the deterministic allocation using arithmetic on the original score named base. Demo data and catalog estimates are labeled in Dashboard.

## Guided planner release
The public landing page is at /. Its illustrated demo is separate from customer data. /chat begins the saved interview; /dashboard reads the authenticated live workspace. Empty workspaces show no synthetic recommendations. Each accepted answer is validated on the server and committed using the existing Supabase revision check. Refresh resumes the saved step. A completed tool reaches the existing allocation engine; another tool can be added in the same budget. Budget and floor scenarios are local previews. Dashboard PDF export creates a downloadable PDF in the browser.

The admin Brain has seven editors and one shared release version so script, catalog and rules publish together. Recent prior published configurations (up to 25) can be restored. Existing interviews keep their initial script; new interviews receive the current published script. A sample conversation sends the draft instructions and a computed fictional plan to Gemini without changing any live workspace. Written principles guide chat; structured formulas and prices affect calculated results. The People directory and connection test retain the existing account plus owner-token checks.

Deploy as the same Next.js project using the existing environment variables and oma_private table. No schema migration is needed from the prior research-chat release. Replace the previous source directories in the repository with this release before pushing.
