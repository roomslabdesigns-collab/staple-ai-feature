# Staple AI feature concept: turning repeated force-accepts into rules

**▶ Live demo: https://roomslabdesigns-collab.github.io/staple-ai-feature/** (best on a desktop screen, 1280×720 or larger)

> **Unofficial concept.** I built this prototype on my own to explore a feature idea. I'm not affiliated with Staple AI, and this is not Staple AI's code or product. The logo is a placeholder, and every name, invoice and number in it is made up.

This is a front-end prototype of a **Reconcile details** screen for matching invoices, purchase orders and delivery orders. It is styled after the newer dark-teal look in Staple AI's public product videos. On top of that screen it adds one idea:

**If a reviewer keeps force-accepting the same kind of exception, the product should notice and offer to turn that habit into an approved rule, with limits, an end date and an audit trail.**

There is no backend and no AI. All data is hard-coded in [`src/data`](src/data), and every action only changes the state in the browser.

![Reconcile details screen](docs/reconcile-details.jpg)

---

## The problem

During three-way matching (invoice, PO and delivery order), reviewers spend a lot of time on small, low-risk exceptions. A common one: a supplier's unit price is a fraction of a percent above the PO. The reviewer force-accepts it, then does the same thing again the next day, and many more times that month.

That repeated decision holds useful information. It is lost in a list of individual clicks.

## The idea

1. **Ask why.** Force Accept asks for a reason (Partial delivery / Name spelled differently / Approved price change) and an optional comment, so each accept is recorded with its reason.
2. **Show history.** When "Approved price change" is picked, the modal shows how often this supplier's under-1% price changes were accepted this month. It also warns if the current change is larger than those, for example 6.9% when past accepts were all under 1%.
3. **Spot the pattern.** On the 14th accept of the same kind this month, a banner appears:
   *"You've accepted 'price differs by under 1% for Northwind Engineering' 14 times this month. Create a rule?"*
4. **Offer a rule a person controls.** "Review rule" opens a side panel with:
   - the condition (supplier, price difference under 1%),
   - a **maximum line amount** and an **end date**, both editable,
   - a live preview of which open exceptions the rule would close,
   - a fixed note: *"Bank details and amounts above the limit are always reviewed by a person"*,
   - **Approve rule** and **Dismiss**.
5. **Keep a record.** When the rule is approved, matching exceptions are closed and labelled *"Auto-accepted by rule #12"*. An entry is added to the **Audit trail** tab: *"Rule #12 approved by Thamada · 19 Dec 2026"*.

| Force Accept with a reason | Suggested rule | Audit trail |
|---|---|---|
| ![Force Accept modal](docs/force-accept-modal.jpg) | ![Rule side panel](docs/rule-panel.jpg) | ![Audit trail](docs/audit-trail.jpg) |

## What you can do in the prototype

- **Document Summary:** invoice INV-2026-3512, Northwind Engineering, PO and DO numbers. It can be collapsed.
- **Three check tabs:** Header check, Invoice ⇄ PO line item check, Invoice ⇄ DO check. Each shows how many exceptions are still open.
- **Line-items table:** compares Invoice, Purchase Order and Delivery Order quantities and prices. Open mismatches are red; resolved rows show *Forced* or *Auto-accepted* chips.
- **Exceptions panel:**
  - progress ("10 of 16 resolved"),
  - a *Critical only* filter,
  - Exceptions / Resolved / Audit trail views.
- **Bottom bar:**
  - Force Accept and Force Accept Row,
  - Prev / Next through open exceptions.
- **Reset demo** (top right): puts everything back to the starting state.

### Try it in 30 seconds

1. Open the **Invoice ⇄ PO line item check** tab and click the **GSK-DN50** row. It is a 0.95% price difference.
2. Click **Force Accept**. "Approved price change" is already picked, and the supplier history appears. Click **Confirm**.
3. That is the 14th accept this month, so the rule banner appears. Click **Review rule**.
4. Change the limit to see the preview update, then click **Approve rule**.
5. **PIPE-SS-2** is now *Auto-accepted by rule #12*. Open **Audit trail** to see the approval.
6. Click **Reset demo** to start again.

## Run it locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open the address Vite prints, usually http://localhost:5173. It is laid out for desktop screens and tested at 1280×720 and larger.

### Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Production builds use the base path `/staple-ai-feature/` (set in [`vite.config.ts`](vite.config.ts)).

## Tech

- Vite + React 18 + TypeScript (strict)
- Tailwind CSS v4 (brand colours in [`src/index.css`](src/index.css))
- [lucide-react](https://lucide.dev) icons
- Native `<dialog>` for the modal and side panel, so focus trapping and Escape-to-close come built in

## Project structure

```
src/
  data/                  all demo data (no backend)
    shell.ts             navigation, breadcrumb, signed-in user
    reconcile.ts         document summary, line items, header fields, exceptions
    history.ts           13 past force-accepts for this supplier
    rules.ts             the under-1% price pattern, rule defaults, matching logic
    audit.ts             starting audit trail
  components/
    Sidebar.tsx, Header.tsx, ui.tsx      app shell, buttons, cards, chips
    reconcile/
      state.tsx          in-memory state: force accept, rule approval, audit log
      CheckTabs.tsx, CheckTables.tsx     tabs and comparison tables
      ExceptionsPanel.tsx                panel, rule banner, audit trail
      ForceAcceptModal.tsx               reason + comment + supplier history
      RulePanel.tsx                      suggested rule side panel
      BottomBar.tsx, DocumentSummary.tsx
  App.tsx                screen layout and selection logic
```

## Limits and known gaps

- **Not saved.** Nothing is stored. Reloading or clicking Reset demo starts over.
- **Placeholder controls.** These buttons are there for the look only and do nothing yet:
  - the sidebar navigation,
  - Help and Notifications,
  - Back, Export, Refresh and More,
  - Manage columns,
  - the panel's close (✕).
- **Not an exact copy of the reference UI.** The table uses one combined item-code column instead of one per document. Mismatched values are outlined in red instead of shaded pink. There is no "Withdraw Force Accept" yet. The panel tab is called "Resolved", not "Force Accepts".
- **One-supplier rule matching.** The rule only checks the "price under 1%" pattern for this one supplier. A real version would learn patterns from history across suppliers and exception types.

## About me

**Thamada Ashish**

I built this concept to show how I think about product problems in document automation: find a repeated manual decision, make the reasoning behind it visible, and give the reviewer an easy, controlled way to automate it, without taking people out of the loop for risky cases.

I designed the feature and the flow, studied Staple AI's public product videos for the visual language, and built the prototype.

---

*Concept by Thamada Ashish · not affiliated with Staple AI*
