# CLAUDE.md — U Command Recon Consolidation

> **Kickoff for Claude Code:** Start with **Part B, Task 1** below — audit the current data layer and report what every page reads and writes (Base44 SDK, Supabase, Airtable) before changing anything. Do not modify code or data until that audit is reviewed. Work on a branch; never commit to `main`.

## Project
- Repo: `github.com/teamtractor/uco` (U Command — Vite + React + shadcn/ui recon app, originally Base44-generated).
- Goal: make Supabase project **`UCO`** the single source of truth for recon, repoint the app to the recon tables that already exist there, and remove the duplicated Base44 entities and the Airtable sync.

## Environment
- The app needs the Supabase **API URL** and the **anon / publishable key** for the `UCO` project in `.env.local` (Vite exposes only `VITE_`-prefixed vars to the browser — confirm/define the exact names during the Task 1 audit).
- **Never** put the service-role key, secret key, or DB connection string in client code. Those are server-side only. Ensure `.env.local` is gitignored.

## Hard scope guardrails
- Touch only the **recon** tables in `UCO`: `inventory_units`, `evaluations`, `inspection_results`, `workplans`, `workplan_line_items`, `workplan_approvals`, `final_qa`, `unit_process_status`, `equipment_templates`, `equipment_template_fields`, `checkin_records`, `receiving_records`, and the inspection library.
- Do **not** touch `dd_*`, `dms_*`, `deal_*`, `a08_*`, `customers`, `lenders`, `finance_programs`, or any other table — they belong to the deal/DMS/marketing systems.
- Do **not** touch any other Supabase project (`Production`, `DealManager`, `parts_engine_west`, `dealflow-pro`, `attachmentsusa`).
- **Non-destructive:** keep Base44 entities and the Airtable sync read-only and intact until verification passes. Nothing is deleted until the end.
- **Database migration is handled separately** (through connectors, by the operator). Claude Code does **code only**. Do not run the data migration or connect Supabase write tooling here. Coordinate via the retirement handshake (Part B, Task 7).

---

# PART A — Migration Mapping (reference: Base44 → Supabase `UCO`)

The Supabase recon schema is the target; it is already built and is the more complete model. The chain is:

`inventory_units` → `evaluations` → `inspection_results` → `workplans` → `workplan_line_items` → `workplan_approvals` → `final_qa`, tracked by `unit_process_status`.

**Entity mapping (Base44 → Supabase):**

| Base44 (retire after migrate) | → Supabase target (already built) |
|---|---|
| `UnitCard` | `inventory_units` (224 rows already present — reconcile, don't recreate) |
| `Workplan` + `ReconPlan` | `workplans` |
| `Workplan.line_items[]` + `ReconJob` | `workplan_line_items` |
| approval fields | `workplan_approvals` |
| `UnitIssue` / `ReconIssue` | `inspection_results` (+ `evaluations` header) |
| `PartsRequirement` / `ReconPart` | folded into `workplan_line_items` (`parts_list` jsonb) |
| `LaborEntry` / `ReconLaborEntry` | folded into `workplan_line_items` (labor fields, per-line `labor_rate`) |
| `VendorWork` / `ReconVendorWork` | folded into `workplan_line_items` (`outsource_*`) |
| `FinalReconQA` / `ReconFinalQA` | `final_qa` |
| `SalesRelease` / `ReconSalesRelease` | `final_qa` |
| `EquipmentType` / `EquipmentTypeField` | `equipment_templates` / `equipment_template_fields` |

Parts, labor, and vendor work **fold into `workplan_line_items`** in the Supabase model — there are no separate child tables. Child tables key on `unit_card_id` (text) = the Base44 `UnitCard.id`; preserve that value so existing links hold.

**Already wired in the Supabase schema (don't rebuild):**
- `workplan_line_items.inspection_result_id` links each line to the inspection finding that created it (inspection → work order).
- `workplan_line_items.parts_ordered` / `parts_received` / `parts_kitted` are the kitting gate for starting RECON I work.
- `final_qa` merges QC and sales release into one record (margin, listing, lot position, sign-off).

**Known cleanups (Supabase, after migration verified — operator handles DB side):**
- Collapse redundant `inventory_units` columns: `year` vs `model_year`, `status` vs `current_status`, `condition` vs `condition_type`, cents-based vs numeric cost fields.
- Add `workplans.unit_id uuid` FK → `inventory_units.id`; backfill from `unit_card_id`; drop the text column after code is repointed.

---

# PART B — Code Repoint Tasks (do these, in order)

1. **Audit the current data layer.** Map every page/component and what it reads/writes: Base44 SDK entity calls, any Supabase client calls, any Airtable calls. Answer the open question — does any screen already read the Supabase recon tables, or is it all Base44 today? Output this map before changing anything.
2. **Build one data-access module** (e.g. `src/api/recon.js`) wrapping the Supabase client, with typed read/write functions for the recon tables. All recon reads/writes go through it — the single write path.
3. **Repoint pages** to the module:
   - UnitCard / Dashboard / inventory list → `inventory_units`
   - Work-order canvas, Approvals, ShopFloor → `workplans` + `workplan_line_items` + `workplan_approvals`
   - WorkBoard, MyJobs, PartsBoard → `workplan_line_items` (filtered views)
   - Evaluation / inspection → `evaluations` + `inspection_results`
   - Final QA → `final_qa` (merge the two FinalQA pages into one)
   - Equipment templates → `equipment_templates` / `equipment_template_fields`
4. **Remove the hardcoded labor rate.** Pull the `$65` constant out of `ReconWorkOrderCanvas` and `EconomicTicker`; read rate from `workplan_line_items.labor_rate` (per line) or a single config value. Confirm the canvas total reconciles with the cost model.
5. **Remove references to retired entities** (only after that area's data is migrated and verified): the old `Recon*` set, and the per-line children now folded into `workplan_line_items`. Replace their reads with Supabase reads.
6. **Remove Airtable write paths.** Reads move to Supabase or are dropped. No component writes to Airtable.
7. **Retirement handshake:** when the code no longer references a given Base44 entity, list it so the operator can retire it from the Base44 platform. Never the reverse order — retiring an entity still referenced in code breaks the build.

## Definition of done
- One data-access module; every recon read/write goes through it to Supabase.
- No hardcoded labor rate; canvas total reconciles with the cost model.
- No code references to retired entities or to Airtable writes.
- One Final QA page.
- A unit can be created, scoped, approved, worked, QC'd, and released entirely against Supabase, with correct costs and margin.
- Branch/PR opened; no changes to deal/DMS/marketing code or other Supabase projects.
