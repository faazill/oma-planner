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
