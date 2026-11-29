# OMA Planner

```text
oma-planner/
  lib/planner.mjs          Model economics, frontiers, allocation and baselines
  lib/store.js             Validated cloud writes with revision checks
  config/models.json       Six fictional model setups with INR prices and scores
  config/archetypes.json   Ten editable tool archetypes and operating patterns
  config/demo.json         Fictional coaching centre with four tools
  pages/index.js           CFO dashboard
  pages/intake.js          Create or edit a tool
  pages/setup.js           Company budget and essential floors
  pages/how.js             Formulas, assumptions, catalog and archetype defaults
  pages/_app.js            Workspace selection and loading
  pages/api/workspace.js   Workspace read/write endpoint
  components/              Shared layout, tradeoff chart and form controls
  styles/global.css        Responsive page styles
  tests/planner.test.mjs   Calculation and allocation tests
  package.json
  package-lock.json
  database/schema.sql      Hosted Postgres schema
```

## Calculation module

Start with `lib/planner.mjs`. The pure functions accept inputs in rupees, tokens, seconds and monthly workload units.

- `evaluate(tool, model, valueFactor, mistakeFactor)` calculates unit cost, monthly cost, accuracy, value, mistake losses and profit.
- `frontier(options)` returns the best attainable model at each spending threshold. A point applies from its own cost up to the next point’s cost, exclusive.
- `plan(state, models, valueFactor, mistakeFactor)` returns feasible candidates, curves, picks, reserved cost, errors, totals and both baselines. Factors default to 1.

## Pages

Open the dashboard to see the fictional Meridian Coaching Centre. Choose **My workspace** in the top right to enter company inputs. The two workspaces save separately.

1. In **Setup**, enter the company name and monthly budget.
2. In **Tool intake**, enter one workload. Choose its archetype, volume unit and token usage per unit. Set its latency limit and financial assumptions. An unclassified tool can be saved and classified later. Select a tool name on the dashboard to edit it.
3. In **Setup**, set the minimum accuracy for each essential tool.
4. In **Dashboard**, inspect model selections, spend, profit and available balance. Select a tool in Budget tradeoff to inspect its curve. Expand the table for feasible models and thresholds. Both sensitivity sliders update the dashboard without saving changes to the inputs.
5. In **How it works**, inspect all formulas, assumptions, catalog values and archetype defaults.

## Install and run

Install Node.js 22 or newer with npm. Extract the archive, then run:

```sh
cd oma-planner
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Stop the process with Ctrl+C.

```sh
npm test
npm run build
npm start
```

## Hosted database and admin setup
Create a Supabase project. Run database/schema.sql once in its SQL Editor. Copy .env.example to .env.local and fill in the project URL, server-side service role key, Gemini API key and a long random OMA_ADMIN_TOKEN. Restart Next.js. When deploying, configure the same values in the hosting service's server environment. Demo and live records are seeded separately in Postgres on first use. Admin saves update the selected workspace. The Gemini connection test sends a fixed prompt. Budget calculations run without calling Gemini. Previous local JSON records are not imported automatically.

The original no-login setup and intake routes can change company inputs. Restrict deployment access before storing confidential data.

## Logic in plain English

Price one task by multiplying input tokens by input price and output tokens by output price, adding those amounts, and dividing by one million. Multiply by monthly volume. Expected successful tasks equal volume times accuracy. Expected failures equal volume times one minus accuracy. Profit is the value of successes minus model spend and failure losses.

Drop models that exceed the latency limit. Essential tools must also meet their accuracy floor. For each eligible price, keep the setup that earns the highest profit at or below that price. Optional tools can stay unfunded at zero value and zero cost. For an essential tool, start at the cheapest qualifying setup even if its direct profit is negative.

Pay the essential floors first. Compare each tool’s next profitable upgrade, divide the gain in profit by its extra cost, then take the best affordable ratio. Repeat until no upgrade fits. This greedy rule can leave a balance and can miss the globally best combination of indivisible upgrades.

Cheapest and strongest baselines fund every tool with its cheapest or highest-ranked eligible model. They can exceed the monthly budget. A baseline is unavailable when any tool lacks an eligible model. Sensitivity scales both financial assumptions independently and repeats the allocation.

Revenue response to quality is assumed by the client, not measured. Results depend on the value-per-success inputs.

## Placeholder demo check

Every financial input, catalog price, quality score and latency in the demo is a placeholder. Default budget is ₹1,00,000. The illustrative spend is ₹92,032 and the balance is ₹7,968. Expected monthly profit under those assumptions is ₹7,48,088. The support floor costs ₹5,454 before upgrades.

Prices are INR per million tokens. For image and video workloads, enter token-equivalent usage per image or video hour. Native per-image billing, routing mixtures, cache discounts and multi-step execution need their own measured effective inputs. The configured archetype patterns are guidance and do not introduce hidden discounts.


## Client and admin access
Clients open Your plan, submit new tools, and expand spending alternatives when needed. Open Admin with the server's OMA_ADMIN_TOKEN to manage company settings, minimum accuracy, existing tools, catalog estimates and the Gemini connection. Admin changes apply to the selected workspace. Lock admin clears the key from the current page. Workspace reads and new tool submissions remain open to visitors with app access.

## Current release — private accounts, research and chat
Run the full database/schema.sql again in Supabase SQL Editor before deploying this release. The new oma_private table stores account-scoped plans and chat, plus owner-only research. Existing shared records remain in the old table and are not assigned to any account. Enable Email authentication and set Authentication → URL Configuration → Site URL to the deployed origin. Users sign up at /login, confirm email if required, and sign in again when their access session expires. The server verifies the session for workspace and chat access.

Open /admin directly while signed in and enter OMA_ADMIN_TOKEN. Save drafts privately; publish instructions and a Gemini model for future chat replies, and per-task accuracy overrides for numerical allocations. Written equations guide Gemini; the deterministic optimizer executes the structured score rules. Published instructions are sent to Gemini and should contain no secrets. Chat sends the user's plan and recent messages to Gemini when they send a question. Chat retains the latest 60 messages per user and workspace. User budget settings are under Budget. This section supersedes the previous no-login and admin navigation instructions.
