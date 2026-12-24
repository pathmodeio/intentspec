# Changelog

All published versions of IntentSpec. [SPEC.md section 9](SPEC.md#versioning) defines what counts
as a minor or a major change.

The version marker, `schema.json`, `SPEC.md`, the conformance corpus, and this file are edited
together. A bump that touches one and not the others is a defect.

## v1.3 — 2026-12-24

No field is added and `schema.json` is unchanged. A document that is valid under v1.2 stays valid,
except in rare cases that hid a mistake: its evidence points at an item that is not there, its only
outcomes are empty checkboxes (`- [ ]`), or its outcomes stand under a `##` without text or after a
code fence that was never properly closed.

**One text.** `SPEC.md` is now the only normative text, and intentspec.org/spec shows this same file.
Until now the site had its own version, and the two disagreed. The section numbers are now the ones
the site used. Links to the old `#2-normalization` and `#6-the-repo-safe-profile` still work.

**A compatibility promise.** A change is minor only if old documents and old tools both keep working.
Widening a type, a new enum value, a new anchor form, and a change to how Markdown is read are now
major. The site called a new enum value minor.

**Markdown is read more fully** (section 5):

- `## Scope` is part of the format. It is used when the frontmatter lists nothing in scope or out of
  scope.
- A list item that wraps over several lines is read whole. The reference implementation kept only
  the first line, which could reverse its meaning. Spaces inside a line are kept.
- Heading aliases. `objective` is read from `## Objective`, else `## Problem`, else `## Why`;
  `outcomes` from `## Outcomes`, else `## Proposed outcome`. The first heading present is the
  section, even when empty, and aliases never merge. `## What` is not an alias.
- A code fence is closed only by a line that holds nothing but the fence, of the same character and at
  least as long. Inline code such as `` ```npm test``` `` opens none.
- What ends a list item is listed in full: a label, a rule, a quote and another kind of list, besides
  blank lines, items and headings. A marker with no text beside it is not an item.
- An edge case that starts with bold text and a separator has the bold text as its scenario, so
  `**Offline:** queue it` and `**Export at 10:30** -> wait` read as their author meant.
- A `##` without text ends a section, and a `#` without text is not a title.
- Windows line endings and a byte order mark change nothing. Neither do spaces after the `---`.
- Frontmatter that holds a list or plain text is a parse failure. It is YAML 1.2.

**Rules that changed:**

- Reading JSON files is optional. v1.2 said that a consumer MUST accept them. Every tool states which
  forms it reads.

**Written down for the first time:**

- An anchor must point at an item that exists. Our validators have checked this since August 2026.
- An explicit empty list says something that a missing field does not.
- A tool that writes a document writes every value so that it is read back whole.
- A tool that writes a document back keeps the fields it does not know, or says what it removed. It
  leaves no evidence pointing at something it removed.
- An unknown field never makes a document invalid. Validators should warn about it, and about text the
  author probably meant to count: a numbered list, an edge case with no expected behavior, text on the
  line of a scope label, paragraphs in a section with no item at all, and a section that is not read
  because its heading is spelled `## Edge cases` or stands twice.

**The corpus** gains a case for every reading rule, and Markdown versions of the invalid documents that
existed only as JSON. A case with `"error": true` must fail to parse.

### Where earlier versions did not keep this promise

The promise starts at v1.3. These earlier changes would have been major under it:

- August 2026: the schema began to reject `outcomes: []`, and validators began to reject anchors
  that point nowhere. Neither was in this changelog.
- August 2026: `##` sections became part of the model. It was recorded below as editorial.
- September 2026: the heading aliases above.
- v1.3: every change under "Markdown is read more fully" above.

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

- 2026-08-30: SPEC.md documents the two markdown serializations (now section 3) and specifies
  normalization and precedence. Both describe behavior implementations already had; the spec had
  previously described only the frontmatter-carries-everything case, while real templates wrote
  `##` sections, so tools could disagree about the same file while both claiming conformance.
- 2026-08-30: SPEC.md corrects the anchor forms (now section 4.14) to match the schema's pattern, which
  accepts six forms with numeric indices. The prose had listed four and used `edgeCase:<id>`.
