# IntentSpec v1.3

<a id="status"></a>**Status:** published. **Canonical schema:** `https://intentspec.org/schema.json`.
**Conventional filename:** `intent.md`.

This document is the only normative text of IntentSpec. The page at `https://intentspec.org/spec`
shows this same text, and `https://intentspec.org/spec.md` is a summary of it. Where a summary, a
README, or a tool's documentation says something else, this document is right.

It shares the work with the schema:

- **`schema.json` decides shape:** field names, types, enums, and which keys are required.
- **This document decides everything else:** what a field means, how Markdown becomes the model,
  how anchors resolve, and what may change between versions.

Where the two disagree about shape, the schema holds, and the disagreement is a defect to report.

## <a id="abstract"></a>1. Abstract

IntentSpec is an open format for product intent: what a change is for, who it affects, what must
be true when it is done, and how anyone will know it worked. It can carry the evidence behind those
statements. It is written once and read by many consumers, including coding agents that never met
the person who wrote it.

It is deliberately small. IntentSpec does not describe how work is proposed, reviewed, broken into
tasks, or shipped. Workflows that do those things consume IntentSpec as an upstream input.

## <a id="conventions"></a>2. Conventions

The key words MUST, MUST NOT, REQUIRED, SHOULD, SHOULD NOT, RECOMMENDED, MAY, and OPTIONAL are to
be interpreted as described in RFC 2119.

- **The model** is the JSON object described by `schema.json`.
- **A document** is one IntentSpec, in any form section 3 allows.
- **A consumer** is any tool that reads a document: a coding agent, a validator, an editor.
- **Valid** has one meaning: the normalized document matches `schema.json`, and every anchor in it
  resolves (section 6).

Validity covers nothing else. Other rules in section 4 address authors, such as "an outcome MUST
NOT describe an implementation step" or "`id` MUST be non-empty". Breaking one makes a poor
document, not an invalid one. A validator MAY warn about it and MUST NOT reject the document for it.

## <a id="file-format"></a>3. File format

An `intent.md` file is UTF-8 Markdown that starts with a YAML 1.2 frontmatter block. The first line of
the file and the line that ends the block are exactly `---`. Spaces after the dashes do not count, and
a longer rule such as `----` is not a delimiter. A byte order mark and the kind of line ending carry no
meaning. There are two serializations:

- **Frontmatter-only (serialization A).** The frontmatter carries every field, and the body is
  narrative.
- **Sectioned (serialization B).** The frontmatter carries identity and scalars, while `##`
  sections carry the list fields. This is what `intent.md` usually looks like when a person or an
  agent writes it by hand.

Both describe the same model, and a document may mix them, so a consumer cannot tell from the
frontmatter that the body holds nothing. A consumer that reads Markdown MUST accept serialization A
and SHOULD accept serialization B. One that claims to read `intent.md` MUST accept both, which means
that it reads the body of every document by section 5.

The model MAY also be exchanged directly as **JSON**. A consumer is not required to read JSON
files. A validator that does MUST apply the same definition of valid.

Every tool MUST state in its documentation which of these it reads: serialization A, serialization B,
JSON.

Consumers SHOULD recognize the filename `intent.md` without configuration, and MAY accept others,
such as `*.intent.md`. A repository MAY contain several documents. Each file MUST describe exactly
one unit of intent.

```markdown
---
id: "export-json"
status: "draft"
objective: "Analysts re-filter the weekly export by hand every Monday"
outcomes:
  - "An exported file contains only the rows currently shown"
---
```

## <a id="fields"></a>4. Field reference

Field names are case-sensitive. Four fields are required: `id`, `status`, `objective`, `outcomes`.

A field this document does not define is an **unknown field**. Consumers MUST NOT fail on one.
Validators SHOULD warn about one at the top level, because it is often a typo.

`id` and `status` have no section form, so a sectioned document still needs frontmatter to be
valid. A file with sections and no frontmatter is a useful draft, but it is not yet a valid
document. A template SHOULD carry `id` and `status` from the start.

**An empty list is not the same as a missing one.** `edgeCases: []` in the frontmatter says the
author considered edge cases and found none. A missing field says nothing. Consumers SHOULD
keep the two apart. An empty `##` section says nothing either: the field then comes from the
frontmatter, if it is there.

### <a id="field-id"></a>4.1 `id`

String, required. A stable identifier for this intent, opaque to the format.

It MUST be non-empty and unique within its repository. It SHOULD be a kebab-case slug, so it is
safe in URLs, paths, and commands. A prefix such as `INT-` is allowed. Once assigned it SHOULD NOT
change, because tickets and commit messages refer to it.

### <a id="field-status"></a>4.2 `status`

Enum, required. The lifecycle state of the document.

- `draft`: the author is still shaping it.
- `validated`: it passes schema validation and a person has reviewed it.
- `approved`: it is accepted for implementation.
- `shipped`: the change is implemented and deployed.
- `verified`: the outcomes are confirmed in production.

The format does not enforce transitions, and tools MAY impose their own. New documents SHOULD start
as `draft`, and consumers MAY warn when they are asked to act on one.

### <a id="field-version"></a>4.3 `version`

Integer, optional, default `1`. The revision of this document, not the version of IntentSpec. It
SHOULD increase when the outcomes, constraints, or edge cases change.

### <a id="field-objective"></a>4.4 `objective`

String, required. Who is affected, what goes wrong for them today, and why it matters.

It SHOULD name an affected party and a concrete problem in the author's own words, usually in one
sentence. "The system is slow" is not an objective. "Analysts re-filter the weekly export by hand
every Monday" is. It SHOULD NOT be written to satisfy a validator. Implementation details belong in
the implementation plan, or in `constraints` when they are hard limits.

### <a id="field-userGoal"></a>4.5 `userGoal`

String, optional. The job the user is trying to get done, in the user's framing. `objective` is the
team's framing of the same work.

### <a id="field-problemSeverity"></a>4.6 `problemSeverity`

Enum, optional: `low`, `medium`, `high`, `critical`. Used for prioritization.

### <a id="field-outcomes"></a>4.7 `outcomes`

Array of strings, required, at least one. What is observably true when the change is done.

Each outcome MUST describe a state that a user, another system, or an automated test can observe.
It MUST NOT describe an implementation step. It SHOULD be something a person outside the codebase
could see or measure. Where a change genuinely has no user-visible outcome, such as a pure
refactor, the document SHOULD say so rather than invent one.

- An outcome: "The export contains only the currently filtered rows."
- Not an outcome: "Add a `downloadJson()` function in `utils/`."

The work is done when all outcomes are observably true.

### <a id="field-constraints"></a>4.8 `constraints`

Array of strings, optional. Boundaries someone could actually violate, not preferences. "Must never
double-charge on retry" is a constraint. "Should be fast" is not.

A consumer MUST treat every constraint as a hard limit. If it cannot meet one, it SHOULD fail
loudly rather than work around it.

### <a id="field-edgeCases"></a>4.9 `edgeCases`

Array of objects, optional. Situations outside the normal path, and what happens in them.

- `scenario`: string, required.
- `expectedBehavior`: string, required. What the system MUST do in that scenario.
- `id`: string, optional. Anchors do not use it (section 4.14).

A failure mode with no expected behavior is a worry, not an edge case, which is why both keys are
required.

### <a id="field-healthMetrics"></a>4.10 `healthMetrics`

Array of strings, optional. Properties of the existing system that MUST NOT degrade, such as
page load time. They are guardrails, not goals.

### <a id="field-strategicAlignment"></a>4.11 `strategicAlignment`

Enum, optional: `high`, `medium`, `low`, `deviation`. Advisory.

### <a id="field-alignmentNotes"></a>4.12 `alignmentNotes`

String, optional. The reason behind the `strategicAlignment` value, most useful for `deviation`.

### <a id="field-timestamps"></a>4.13 `createdAt`, `updatedAt`

Integers, optional. Unix time in milliseconds. Tools SHOULD manage them, not authors.

### <a id="field-evidence"></a>4.14 `evidence`

Array of objects, optional, added in v1.1. The observations behind the document.

- `type`: required. One of `friction`, `quote`, `observation`, `metric`, `request`.
- `excerpt`: string, required. The observation. In a committed file it is a summary or a
  reference (section 8).
- `id`: string, optional. A stable identifier for cross-referencing.
- `source`: string, optional. Where it came from, such as a ticket or dashboard.
- `anchors`: array of strings, optional. The parts of the document this item supports.

An anchor takes one of six forms:

```
objective
userGoal
outcome:N
constraint:N
edgeCase:N
healthMetric:N
```

`N` is a zero-based index into that array **after normalization**. The array MUST have an item at
that index, and `objective` or `userGoal` MUST be present when an anchor names it. A schema cannot
check this, so validators MUST.

A consumer that keys items by its own identifier, including the optional `id` of an edge case, MUST
write the index form when it emits a document.

An index is a position, not an identity. A tool or person that reorders a list MUST update the
anchors that point into it. A validator cannot detect an anchor that resolves to the wrong item.

Evidence is a claim about provenance, and a file cannot vouch for itself. A document MAY record
that someone confirmed something. A consumer that treats this as authenticated MUST obtain it from
a system that can verify who wrote it.

### <a id="field-scope"></a>4.15 `scope`

Object, optional, added in v1.2. What the implementation may change and what it must leave alone.

- `inScope`: array of strings, optional.
- `outOfScope`: array of strings, optional. A consumer that implements the change MUST NOT touch
  these, even where they look related.

A `scope` in the frontmatter is the one in effect. A `## Scope` section is read only when the
frontmatter names nothing in scope or out of scope (section 5). When a document has both and they
differ, validators SHOULD warn: an author must not have to guess which boundary an agent will follow.

Rules that apply to every change in a product belong in a product manifest or constitution, not
here.

### <a id="field-verification"></a>4.16 `verification`

Array of strings, optional, added in v1.2. How the outcomes are confirmed: the fastest automated
check, a manual fallback, and the signal to watch once shipped.

Each entry SHOULD be runnable or observable, with a stated expected result. "Run the test suite,
all green" qualifies. "Add tests" does not.

## <a id="markdown-body"></a><a id="2-normalization"></a>5. Markdown body and normalization

To produce the model from a Markdown document:

1. Parse the YAML frontmatter, if present. Malformed frontmatter is a parse failure for the whole
   document: a block that is never closed, one that is not YAML, or one that holds a list or plain text
   instead of fields. A consumer MUST NOT fall back to reading the body as if the frontmatter were
   absent. An empty block declares nothing and is not an error.
2. Remove fenced code blocks from the body, then HTML comments. Neither is content. One that is
   never closed runs to the end of the document. The lines of a fenced block go completely, and a
   line that held only a comment counts as blank. A consumer that skips this step will read template
   instructions as if the author had written them.
3. Split the rest on `##` headings. `###` does not start a section. A `#` heading, or a `##` without
   text, ends the section before it without opening a new one. Headings are matched exactly,
   including case. When a heading appears twice, the last one counts.
4. Resolve each field by the table below.

A **heading** is one to six `#` at the start of a line, followed by whitespace or by nothing. A
**fence** is three or more backticks or tildes, indented or not. A line opens no fence when it starts
with backticks and has another backtick after them, because that is inline code. A fence is closed only
by a line that holds nothing but the same character, at least as many times.

| Field | Section heading | Resolution |
|---|---|---|
| `title` | (the `#` heading) | frontmatter `title`, else frontmatter `userGoal`, else the first `#` heading that has text |
| `objective` | `## Objective`, else `## Problem`, else `## Why` | **frontmatter wins**; the section is used only when frontmatter has none |
| `outcomes` | `## Outcomes`, else `## Proposed outcome` | **the section wins when it has at least one list item**; otherwise frontmatter |
| `constraints` | `## Constraints` | same rule as `outcomes` |
| `edgeCases` | `## Edge Cases` | **the section wins when it yields at least one edge case**; otherwise frontmatter |
| `healthMetrics` | `## Health Metrics` | same rule as `outcomes` |
| `scope` | `## Scope` | **frontmatter wins**; the section is used only when frontmatter lists nothing |
| `verification` | `## Verification` | **the section wins when it yields at least one check**; otherwise frontmatter |
| everything else | (none) | frontmatter only |

A scalar in the frontmatter is a declaration, and prose should not silently override it. A readable
list is the part a person edits, and a stale frontmatter array should not silently override that.
`scope` follows the scalar rule although it holds lists: v1.2 defined it only in the frontmatter,
and two tools that disagree about it would give an agent two different boundaries.

`title` is a display name derived by this table. It is not a field of the schema, and it plays no
part in validity. The normalization corpus records it beside the model.

**Heading aliases.** Where the table lists several headings, the first one present in that order is
the field's section, even when it is empty. A canonical heading always beats its aliases, and
aliases never merge. `## What` is not an alias for `## Outcomes`: it usually states the solution.

**List items.** A list item is a line that starts with `-` or `*` followed by whitespace and text. It
may be indented, and an indented item counts like any other: nesting carries no meaning. A checkbox
after the marker, such as `[ ]` or `[x]`, is dropped. A marker with nothing else beside it is not an
item, with or without a checkbox.

An item continues over the lines that follow it, without the whitespace around each line and joined
with single spaces. Spaces inside a line are part of the text and stay: `Order  History.csv` and
`Order History.csv` are two files. Cutting an item at its first line can reverse its meaning. These end it:

- a blank line, or a heading of any level;
- another `-` or `*` marker, with or without text;
- the start of another kind of list: `+`, `1.` or `1)`, followed by whitespace;
- a line that starts with `>`;
- a line of three or more `-`, `*` or `_` and nothing else, with or without spaces between them;
- a label (see below). Outside `## Scope` and `## Verification`, only a label that is not indented:
  an indented bold line is the item's own text.

Other text in a list section is context, not an item. Numbered lists and lists with `+` are other text,
and so is a bold line outside `## Scope` and `## Verification`.

**Edge cases.** An `## Edge Cases` item MUST separate its scenario from its expected behavior in one
of these forms, and consumers MUST accept all of them: `**scenario**: expected behavior`,
`scenario: expected behavior`, `scenario -> expected behavior`, or `scenario → expected behavior`.
An item with no expected behavior is dropped.

When an item starts with bold text and a separator (`:`, `->` or `→`) follows it, the bold text is the
scenario. The colon may also stand inside the bold text. Otherwise the first separator in the item
splits it. An author SHOULD use the bold form when the scenario contains a separator of its own, as in
`**Export at 10:30**: wait for the backup`.

**Labels.** A label is a line that is only bold text, with an optional colon.

- A `## Scope` section groups its items under `**In scope:**` and `**Out of scope:**`. A bold line
  that starts with either phrase, in any case, counts as that label, and other text on the same line
  is not an item. An item belongs to the last label above it. When a label is repeated, its items are
  one list. Items under any other label, or under none, are not part of the model. A consumer SHOULD
  name them to the person or agent it serves, because the author may have meant them as limits.
- A `## Verification` section MAY group its items under labels such as `**Fastest check**` or
  `**Manual check**`, or any other. The model has no labels: `verification` is an
  **array of strings**, in document order, with the labels dropped. A consumer MAY keep labels
  internally but MUST flatten to the array form before validating.

**Unknown sections** are ignored, and consumers MUST NOT fail on them. Authors MAY use them for
context.

## <a id="validation"></a>6. Validation

A validator MUST normalize the document if it is Markdown (section 5), check the result against
`schema.json`, and check that every anchor resolves (section 4.14). A validator that reads only the
frontmatter will reject valid sectioned documents, which is a defect in the validator.

A failure MUST name the field and the rule it broke. Validators SHOULD report every error, not only
the first. Warnings, such as the one for unknown fields, MUST NOT make a document invalid.

Validators SHOULD warn when the text says something the model leaves out:

- `## Scope` items that do not count, or text on the same line as a scope label;
- a `## Scope` section that differs from the frontmatter;
- list items written with `+` or numbers;
- an edge case with no expected behavior;
- a list section that has text but no item;
- a section that is not read, because its heading differs from the one in the table only in case,
  spaces or a colon, or because the same heading stands again below it.

## <a id="conformance"></a>7. Conformance

A **document** conforms if it is valid.

A **consumer** conforms if it:

- accepts every document in `conformance/valid/` and rejects every document in
  `conformance/invalid/`, for the forms it reads;
- produces the model recorded in `conformance/normalization-corpus.json`, if it claims to read `intent.md`;
- does not fail on unknown fields or unknown sections;
- states which serializations it reads.

A tool that **writes** a document MUST write each value so that section 5 reads all of it back. An
item's text goes on one line, or on wrapped lines with nothing between them that ends the item. Joining
its lines MUST NOT change the spaces inside them. A paragraph, a comment or a code block inside a value would otherwise be left out of the model without
a trace. Whatever is not an item, such as a note about one, does not go in a list section as a list
item.

Reading a document MUST NOT change it. A tool that writes a document back MUST either keep each field
it does not know, or tell the person or agent that asked for the write which fields it removed.
Removing one silently does not conform. When it moves or removes what an anchor points at, it MUST
correct or remove that anchor too.

`conformance/normalize.mjs` is the reference implementation of section 5, and
[validate-intentspec-action](https://github.com/pathmodeio/validate-intentspec-action) is the
reference validator.

Conformance is about the format only. It says nothing about whether a document contains good
product judgment, which a schema cannot check.

## <a id="repo-safe"></a><a id="6-the-repo-safe-profile"></a>8. The repo-safe profile

**Profile version: repo-safe 1.0.** A profile constrains how the format is used in a particular
environment. It never changes what is valid, and it versions on its own schedule.

This profile applies to **any IntentSpec document committed to a version control repository**, and
a consumer that publishes or commits documents SHOULD declare that it applies it.

`evidence[]` items require an `excerpt`. Read literally, that invites pasting the source material,
and in a git repository that is the wrong outcome: everyone who clones the repository can read it,
and deleting the line later does not remove it from history.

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

A document with raw excerpts can still be valid. It does not conform to this profile. A document
held in a private system of record MAY carry full evidence; the same intent, projected into a
repository, carries summaries and references that point back at it.

## <a id="versioning"></a>9. Versioning and compatibility

IntentSpec has a two-part version, currently **v1.3**. From v1.3 on, it makes two
promises within a major version. Earlier versions did not keep them fully; the changelog lists where.

1. **Old documents keep working.** A document that is valid under one v1 version is valid under
   every later v1 version, and produces the same model. The one exception is a document that already
   used a new field's name for something of its own.
2. **Old tools keep working.** A document that uses a later v1 version is still valid for a
   validator built for an earlier one. An older consumer can read it correctly by ignoring the
   fields it does not know.

A change that breaks either promise is major, however small it looks.

| Change | Version |
|---|---|
| Wording or examples that change neither validity nor the model | none; dated in the changelog |
| A new optional field, or a new optional key inside an object | minor |
| A new rule for authors or tools that changes neither validity nor the model | minor |
| Widening a type, such as a string that may also be an object | **major** |
| A new value in an enum, such as another `status` | **major** |
| A new form for an existing pattern, such as another kind of anchor | **major** |
| Removing or renaming a field, or changing its type or meaning | **major** |
| Changing which fields are required, or rejecting something accepted before | **major** |
| Changing how existing Markdown normalizes | **major** |

The widening, enum, and pattern rows break the second promise. Every existing document stays valid,
but a tool built for an earlier version rejects the new ones.

**A new field must be safe to ignore.** An older consumer that skips it may know less, but MUST NOT
be led to misread a field it does know. A field that fails this test needs a major version.

Because a new field can collide with a name someone already uses, the changelog MUST name every
field a version adds.

The schema's `$id` URL is stable within a major version, and a new major version ships at a new URL
with a migration note. Consumers MUST state which major versions they support. A document does not
record the version it was written for. Within v1 it does not need to. A v2 would have to add a way
to tell the two apart.

This document, the schema, the changelog, and the conformance corpus are edited together. A version
that touches one and leaves another behind is a defect.

## <a id="adapters"></a>10. Adapters

Adapters carry IntentSpec into specific workflows:

- **[pathmode-intent](https://github.com/pathmodeio/pathmode-intent)** carries `intent.md` into
  OpenSpec, ahead of the proposal: `intent.md -> proposal -> specs -> design -> tasks`.
- **[Pathmode](https://pathmode.io)** authors IntentSpec documents and holds the private evidence
  record and authenticated provenance behind them.

Adapters are independent of the format. Nothing here requires a particular tool, and other
implementations are welcome.

## <a id="changelog"></a>11. Changelog

See [CHANGELOG.md](CHANGELOG.md).
