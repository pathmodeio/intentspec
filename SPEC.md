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

## 1. The model, and the two serializations

The model is the JSON object described by `schema.json`. Everything else in this section is about
how that object is written down.

An IntentSpec document is one of:

- **JSON.** An object conforming to `schema.json`.
- **Frontmatter-only markdown (serialization A).** A markdown file whose YAML frontmatter carries
  the schema fields. The body is free-form and contributes nothing to the model.
- **Sectioned markdown (serialization B).** A markdown file whose frontmatter carries identity and
  scalars while `##` sections carry the list fields. This is what `intent.md` usually looks like
  when a human or an agent writes it by hand.

Both markdown serializations describe the same model, and a document may mix them. A consumer MUST
accept JSON. A consumer that reads markdown MUST accept serialization A. A consumer that reads
markdown SHOULD accept serialization B, and one that claims to read `intent.md` MUST.

**Validation applies to the normalized object**, not to the file. A markdown document is valid
when the object produced by section 2 validates against `schema.json`. A validator that reads only
frontmatter will reject a conforming serialization B document, which is a defect in the validator
rather than in the document.

## 2. Normalization

To produce the model from a markdown document:

1. Parse the YAML frontmatter, if present. Malformed frontmatter is a parse failure for the whole
   document; a consumer MUST NOT fall back to reading the body as if the frontmatter were absent.
2. Remove fenced code blocks and HTML comments from the body before reading structure. Fenced
   content is examples and payloads, and comments are guidance for the author. Neither is content.
   A consumer that skips this step will read template instructions as if the author had written
   them.
3. Split the remaining body on `##` headings. `###` does not start a section. An `#` heading ends
   the preceding section without opening a new one.
4. Resolve each field by the table below.

| Field | Section heading | Resolution |
|---|---|---|
| `title` | (the `#` heading) | frontmatter `title`, else frontmatter `userGoal`, else the first `#` heading |
| `objective` | `## Objective`, else `## Problem`, else `## Why` | **frontmatter wins**; the section is used only when frontmatter has none |
| `outcomes` | `## Outcomes`, else `## Proposed outcome` | **the section wins when it has at least one list item**; otherwise frontmatter |
| `constraints` | `## Constraints` | same rule as `outcomes` |
| `edgeCases` | `## Edge Cases` | same rule as `outcomes` |
| `healthMetrics` | `## Health Metrics` | same rule as `outcomes` |
| `verification` | `## Verification` | **the section wins when it yields at least one check**; otherwise frontmatter |
| everything else | (none) | frontmatter only |

The split is deliberate and is what implementations actually do: a scalar written in frontmatter is
a declaration and should not be silently overridden by prose, while a list written as readable
markdown is the part a human edits and must not be silently overridden by a stale frontmatter
array.

**Heading aliases.** Where the table lists several headings, they are tried in the order given and
the first one present in the document is the field's section, even when that section is empty. A
canonical heading therefore always beats its aliases, and aliases never merge: a document with both
`## Problem` and `## Why` takes its objective from `## Problem` alone. The field's own rule then
applies to that section unchanged. `## Problem` and `## Proposed outcome` are the headings of
Anthropic's Claude Academy intent.md lesson; `## Why` is the What/Why shape of the explainers
built on it. `## What` is deliberately not an alias for `## Outcomes`: it usually states the
solution, and an outcome is the observable result, so it is an unknown section like any other.

**List item forms.** A list item is a line beginning with `-` or `*`, with an optional `[ ]` or
`[x]` checkbox that carries no meaning for the model. An `## Edge Cases` item MUST separate its scenario from its
expected behavior, in one of these forms, which consumers MUST all accept:
`**scenario**: expected behavior`, `scenario: expected behavior`,
`scenario -> expected behavior`, or `scenario → expected behavior`. An item with no expected
behavior is not an edge case and is dropped.

**Verification.** A `## Verification` section MAY group its items under bold labels
(`**Fastest check**`, `**Automated test**`, `**Manual check**`, `**Shipped signal**`,
`**Regression guard**`). Labels are a readability affordance for humans and for tools that
distinguish kinds of check. In the normalized object, `verification` is an **array of strings**:
each check's text, in document order, with its label dropped. Consumers that model kinds richly MAY
retain them internally, but MUST flatten to the array form before validating against
`schema.json`, which defines no object form.

**Unknown sections** are ignored. A document MAY carry sections the format does not define, such as
`## Evidence References`, and consumers MUST NOT fail on them.

## 3. Required fields

A document MUST carry `id`, `status`, `objective`, and `outcomes`.

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable identifier for this intent. Opaque to the format. |
| `status` | enum | `draft`, `validated`, `approved`, `shipped`, `verified`. |
| `objective` | string | Who is affected and what goes wrong for them today. |
| `outcomes` | array of string | What observably changes. |

`id` and `status` have no section form, so **a sectioned document still needs frontmatter** to be
valid. A file with sections and no frontmatter is a useful draft and a legitimate authoring
intermediate, but it is not yet a valid IntentSpec document, and a template that produces one
SHOULD carry `id` and `status` from the start.

`objective` SHOULD name an affected party and a concrete problem, in the author's own words. "The
system is slow" is not an objective; "analysts re-filter the weekly export by hand every Monday"
is. It SHOULD NOT be written to satisfy a validator.

`outcomes` SHOULD each be something a person outside the codebase could see or measure. Where a
change genuinely has no user-visible outcome (a pure refactor, tooling, documentation), the
document SHOULD say so explicitly rather than inventing one.

## 4. Optional fields

`version`, `userGoal`, `problemSeverity`, `healthMetrics`, `verification`, `scope`, `constraints`,
`edgeCases`, `evidence`, `strategicAlignment`, `alignmentNotes`, `createdAt`, `updatedAt`.

Field types, enums, and nested shapes are normative in `schema.json`, which is the machine-readable
authority. Where this prose and the schema disagree, **the schema wins** and the disagreement is a
defect to report.

Three carry meaning the schema alone does not convey:

- **`constraints`** are boundaries someone could actually violate, not preferences. "Must never
  double-charge on retry" is a constraint; "should be fast" is not.
- **`edgeCases`** pair a `scenario` with an `expectedBehavior`. A failure mode with no expected
  behavior is a worry, not an edge case, and both fields are required for that reason.
- **`verification`** describes how the outcomes are confirmed: the fastest automated check, a
  manual fallback, and the observable signal once shipped. Each entry SHOULD be runnable or
  observable with a stated expected result. "Run the test suite, all green" qualifies; "add tests"
  does not.

## 5. Anchoring

`evidence[].anchors` MAY reference specific parts of the document, so a requirement can be traced
to what justified it. The schema defines exactly six forms:

```
objective
userGoal
outcome:N
constraint:N
edgeCase:N
healthMetric:N
```

`N` is a zero-based index into the corresponding array, and the schema's pattern accepts digits
only. Consumers that key edge cases by an internal identifier MUST project to the indexed form
before emitting a document, because an anchor the schema rejects is not portable.

Anchoring is a claim about provenance, and a file cannot vouch for itself. A document MAY record
that a person or agent confirmed something, but any consumer treating that as *authenticated*
attribution MUST obtain it from a system that can verify who wrote it. Read from a file alone,
attribution is a claim, not a fact.

## 6. The repo-safe profile

**Profile version: repo-safe 1.0.** A profile constrains how the format is used in a particular
environment. It never changes what validates against `schema.json`, and it versions on its own
schedule, independently of IntentSpec itself.

This profile applies to **any IntentSpec document committed to a version control repository**, and
a consumer that publishes or commits documents SHOULD declare that it applies it.

`evidence[]` items require a `type` and an `excerpt`. Read literally, that invites pasting the
source material itself, and for a document living in a git repository that is the wrong outcome:
everyone who clones the repository can read it, permanently, and deleting the line later does not
remove it from history.

Under repo-safe 1.0, a document MUST NOT contain:

- raw customer or user quotes
- names, email addresses, or other identifiers of individuals
- support transcripts or session recordings
- confidential internal metrics
- credentials or secrets of any kind

`excerpt` MUST be a summary or a reference rather than source material. A ticket identifier, a
dashboard name, a link, or a one-line paraphrase carries the same weight for a reader and none of
the exposure. Where a claim has no evidence behind it yet, it SHOULD be labelled an assumption
rather than presented as established.

A document carrying raw excerpts remains schema valid and remains a conforming IntentSpec document;
it simply does not conform to this profile. An IntentSpec held in a private system of record MAY
carry full evidence, including quotes and attribution; the same intent, projected into a
repository, carries summaries and references pointing back at it.

## 7. Versioning

IntentSpec uses a single published version marker, currently **v1.2**. Additive fields are minor
versions and do not break existing documents. A field removal or a type change would be a major
version and has not occurred.

Profiles version separately (section 6), because a profile can add obligations without changing
what the schema accepts, and conflating the two would make a prose change look like a format
change.

The version, the schema, this document, and the changelog are edited together. A version bump that
touches one and not the others is a defect.

## 8. Conformance

An implementation conforms if it accepts every document under `conformance/valid/` and rejects
every document under `conformance/invalid/`, each of which states its reason. The corpus covers
both serializations, including markdown documents produced by a real authoring template. Run it
with `npm test`.

Conformance is about the format only. It says nothing about whether a document contains good
product judgment, which is not a property a schema can check.

## 9. Adapters

IntentSpec is the upstream format. Adapters carry it into specific workflows:

- **[pathmode-intent](https://github.com/pathmodeio/pathmode-intent)** carries `intent.md` into
  OpenSpec, ahead of the proposal: `intent.md -> proposal -> specs -> design -> tasks`.
- **[Pathmode](https://pathmode.io)** authors IntentSpec documents and holds the private evidence
  record and authenticated provenance behind them.

Adapters are independent of the format. Nothing here requires any particular tool, and other
implementations are welcome.

## 10. Changelog

See [CHANGELOG.md](CHANGELOG.md).
