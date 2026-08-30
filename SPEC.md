# IntentSpec v1.2

**Status:** published. **Canonical schema:** `https://intentspec.org/schema.json`.
**Conventional filename:** `intent.md`.

IntentSpec is an open format for product intent: what a change is for, who it affects, what must
be true when it is done, and how anyone will know it worked. It is designed to be written once and
read by many consumers, including coding agents that never met the person who wrote it.

It is deliberately small. IntentSpec does not describe how work is proposed, reviewed, broken into
tasks, or shipped. Workflows that do those things (OpenSpec is one) consume IntentSpec as an
upstream input rather than being replaced by it.

The key words MUST, MUST NOT, SHOULD, SHOULD NOT, and MAY are to be interpreted as described in
RFC 2119.

---

## 1. Document form

An IntentSpec document is either:

- **A JSON object** conforming to `schema.json`, or
- **A markdown file with YAML frontmatter** (`intent.md`), where the frontmatter carries schema
  fields and the body carries the same fields as `##` sections.

Both forms describe the same model. A consumer MUST accept the JSON form. A consumer SHOULD accept
the markdown form, and when it does, section content takes precedence over frontmatter for list
fields, so that a human editing the readable part of the file is not silently overridden.

Section headings for the markdown form are the field's title case: `## Objective`, `## Outcomes`,
`## Constraints`, `## Edge Cases`, `## Verification`. A renamed heading is not a stylistic choice:
it makes that section invisible to every consumer of the format.

## 2. Required fields

A document MUST carry `id`, `status`, `objective`, and `outcomes`.

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable identifier for this intent. Opaque to the format. |
| `status` | enum | `draft`, `validated`, `approved`, `shipped`, `verified`. |
| `objective` | string | Who is affected and what goes wrong for them today. |
| `outcomes` | array of string | What observably changes. |

`objective` SHOULD name an affected party and a concrete problem, in the author's own words. "The
system is slow" is not an objective; "analysts re-filter the weekly export by hand every Monday"
is. It SHOULD NOT be written to satisfy a validator.

`outcomes` SHOULD each be something a person outside the codebase could see or measure. Where a
change genuinely has no user-visible outcome (a pure refactor, tooling, documentation), the
document SHOULD say so explicitly rather than inventing one.

## 3. Optional fields

`version`, `userGoal`, `problemSeverity`, `healthMetrics`, `verification`, `scope`, `constraints`,
`edgeCases`, `evidence`, `strategicAlignment`, `alignmentNotes`, `createdAt`, `updatedAt`.

Field types, enums, and nested shapes are normative in `schema.json`, which is the machine-readable
authority. Where this prose and the schema disagree, **the schema wins** and the disagreement is a
defect to report.

Three of these carry meaning that the schema alone does not convey:

- **`constraints`** are boundaries someone could actually violate, not preferences. "Must never
  double-charge on retry" is a constraint; "should be fast" is not.
- **`edgeCases`** pair a `scenario` with an `expectedBehavior`. A failure mode with no expected
  behavior is a worry, not an edge case, and both fields are required for that reason.
- **`verification`** describes how the outcomes are confirmed: the fastest automated check, a
  manual fallback, and the observable signal once shipped. Each entry SHOULD be runnable or
  observable with a stated expected result. "Run the test suite, all green" qualifies; "add tests"
  does not.

## 4. The repo-safe evidence profile

**This section is normative for any IntentSpec document committed to a version control
repository.**

`evidence[]` items require a `type` and an `excerpt`. Read literally, that invites pasting the
source material itself, and for a document that lives in a git repository that is the wrong
outcome: everyone who clones the repository can read it, permanently, and deleting the line later
does not remove it from history.

A **repo-safe** IntentSpec document MUST NOT contain:

- raw customer or user quotes
- names, email addresses, or other identifiers of individuals
- support transcripts or session recordings
- confidential internal metrics
- credentials or secrets of any kind

In a repo-safe document, `excerpt` MUST be a summary or a reference rather than source material.
A ticket identifier, a dashboard name, a link, or a one-line paraphrase carries the same weight for
a reader and none of the exposure. Where a claim has no evidence behind it yet, it SHOULD be
labelled as an assumption rather than presented as established.

This profile does not change the schema, and a document carrying raw excerpts is still schema
valid. The distinction is where the document lives. An IntentSpec held in a private system of
record MAY carry full evidence, including quotes and attribution; the same intent, projected into a
repository, carries summaries and references pointing back at it.

Consumers that publish or commit IntentSpec documents SHOULD state which profile they apply.

## 5. Anchoring

`evidence[].anchors` MAY reference specific parts of the document, so a requirement can be traced
to what justified it. Anchor keys are `objective`, `outcome:<index>`, `constraint:<index>`, and
`edgeCase:<id>`.

Anchoring is a claim about provenance, and a file cannot vouch for itself. A document MAY record
that a person or agent confirmed something, but any consumer treating that as *authenticated*
attribution MUST obtain it from a system that can verify who wrote it. Read from a file alone,
attribution is a claim, not a fact.

## 6. Versioning

IntentSpec uses a single published version marker, currently **v1.2**. Additive fields are minor
versions and do not break existing documents. A field removal or a type change would be a major
version and has not occurred.

The version, the schema, this document, and the changelog are edited together. A version bump that
touches one and not the others is a defect.

## 7. Conformance

An implementation conforms if it accepts every document under `conformance/valid/` and rejects
every document under `conformance/invalid/`, each of which states its reason. Run the corpus with
`npm test` in this repository.

Conformance is about the format only. It says nothing about whether a document contains good
product judgment, which is not a property a schema can check.

## 8. Adapters

IntentSpec is the upstream format. Adapters carry it into specific workflows:

- **[pathmode-intent](https://github.com/pathmodeio/pathmode-intent)** carries `intent.md` into
  OpenSpec, ahead of the proposal: `intent.md -> proposal -> specs -> design -> tasks`.
- **[Pathmode](https://pathmode.io)** authors IntentSpec documents and holds the private evidence
  record and authenticated provenance behind them.

Adapters are independent of the format. Nothing here requires any particular tool, and other
implementations are welcome.

## 9. Changelog

- **v1.2** (2026-06-18): adds `scope` and `verification`. Additive, backward compatible.
- **v1.1** (2026-05-25): adds the typed `evidence` field. Additive, backward compatible.
- **v1.0** (2026-05-13): initial published version.
