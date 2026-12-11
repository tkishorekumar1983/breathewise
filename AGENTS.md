<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Keep normalized air readings and deterministic advice in a browser-safe domain module; provider category and provenance govern decisions so missing data is never estimated.
- Keep AI requests in validated TanStack server functions and use the Lovable gateway; this prevents exposing credentials and keeps health-context prompts on the server.
- Use separate content routes with the shared application shell; navigation must preserve the user's selected city, activity and voluntary sensitivity context.
- Keep sample observations distinct from real readings in every display and AI prompt; no live integration should be implied by the demo adapter.
- Keep chat limits and input validation in one browser-safe schema shared by the UI and server function; this prevents request constraints drifting apart.
- Remount the chat when location, activity, or sensitivity changes; this isolates conversation history and pending responses from outdated context.
- Only plot history for the supplied time range; intraday points must never be relabeled as daily observations.
- Use the shared accessible dialog for location selection; focus trapping, Escape dismissal, and focus restoration must work consistently.
- Fetch air quality through a validated public server function and a server-only provider adapter; external failures return unavailable readings and never fall back to demos.
- Prime initial air readings in the root loader and share city-keyed TanStack Query data across content views; this avoids duplicated browser fetch logic and mismatched city readings.
- Normalize the provider's documented US AQI bands, units and timestamps in a browser-safe adapter with regression tests; modeled provider data must be attributed and never described as sensor measurements.
- AI handlers fetch provider context server-side through the same adapter, not from caller-supplied readings; this prevents forged AQI values from entering guidance.
- The public Open-Meteo endpoint is for non-commercial use under its provider terms; commercial deployments require an appropriately licensed provider connection.
