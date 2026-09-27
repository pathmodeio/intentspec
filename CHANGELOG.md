# Changelog

All published versions of IntentSpec. Additive changes are minor versions and do not break
existing documents; a field removal or type change would be major and has not occurred.

The version marker, `schema.json`, `SPEC.md`, and this file are edited together. A bump that
touches one and not the others is a defect.

## Unreleased

Normalization (SPEC.md section 2), no schema change:

- Heading aliases. `objective` is read from `## Objective`, else `## Problem`, else `## Why`;
  `outcomes` from `## Outcomes`, else `## Proposed outcome`. The first heading present is the
  section, even when empty, and aliases never merge. `## What` is not an alias.
- Effect on existing documents: one that wrote its objective or outcomes only under an alias
  heading now normalizes with that field instead of without it. One with frontmatter `outcomes`
  and a `## Proposed outcome` list but no `## Outcomes` now takes its outcomes from the list, by
  the same rule `## Outcomes` already follows. A document using the canonical headings is
  unchanged.
- The normalization corpus gains four cases pinning the order, the no-merge rule, the empty
  canonical heading, and `## What` staying unknown.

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

## Profiles

Profiles version separately from the format. A profile adds obligations without changing what
`schema.json` accepts, so it cannot be a minor version of IntentSpec, and calling it an
"unversioned clarification" would be worse: a normative MUST NOT changes what conforms, and a
change to conformance has to be nameable.

### repo-safe 1.0 — 2026-08-30

Applies to any IntentSpec document committed to a version control repository. Forbids raw customer
quotes, personal identifiers, transcripts, confidential metrics, and secrets; requires `excerpt` to
be a summary or reference. Documents that carry raw excerpts remain schema valid and remain
conforming IntentSpec documents; they do not conform to this profile.

Added because the schema requires an `excerpt` on every evidence item and describes it in terms of
quotes, which read literally invites customer material into a git repository.

## Editorial

Changes to prose that do not alter what validates and add no obligations:

- 2026-08-30: SPEC.md section 1 documents the two markdown serializations, and section 2 specifies
  normalization and precedence. Both describe behavior implementations already had; the spec had
  previously described only the frontmatter-carries-everything case, while real templates wrote
  `##` sections, so tools could disagree about the same file while both claiming conformance.
- 2026-08-30: SPEC.md section 5 corrects the anchor forms to match the schema's pattern, which
  accepts six forms with numeric indices. The prose had listed four and used `edgeCase:<id>`.
