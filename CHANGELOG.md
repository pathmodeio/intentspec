# Changelog

All published versions of IntentSpec. Additive changes are minor versions and do not break
existing documents; a field removal or type change would be major and has not occurred.

The version marker, `schema.json`, `SPEC.md`, and this file are edited together. A bump that
touches one and not the others is a defect.

## v1.2 — 2026-06-18

Added, both optional and backward compatible:

- `scope`: an object with `inScope` and `outOfScope` string arrays.
- `verification`: a string array describing how the outcomes are confirmed, typically the fastest
  automated check, a manual fallback, and the observable signal once shipped.

## v1.1 — 2026-05-25

- Added the typed `evidence` field: an array of items carrying `type` (`friction`, `quote`,
  `observation`, `metric`, `request`), a required `excerpt`, an optional stable `id`, and optional
  `anchors` tying an item to a specific part of the document.

## v1.0 — 2026-05-13

- Initial published version: `id`, `status`, `objective`, `outcomes` required; `version`,
  `userGoal`, `problemSeverity`, `healthMetrics`, `constraints`, `edgeCases`,
  `strategicAlignment`, `alignmentNotes`, `createdAt`, `updatedAt` optional.

## Unversioned clarifications

Changes to prose that do not alter what validates:

- 2026-08-30: `SPEC.md` section 4 defines the **repo-safe evidence profile** normatively. This is a
  usage profile, not a schema change: a document carrying raw excerpts is still schema valid, and
  the profile governs documents committed to a repository. It was added because the schema's
  required `excerpt` read as an invitation to paste customer material into git.
