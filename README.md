# IntentSpec

An open format for **product intent**: what a change is for, who it affects, what must be true when
it is done, and how anyone will know it worked.

Its conventional file is **`intent.md`**. If you only take one thing from this repository, take the
filename and the four questions.

This repository uses the format for its own product boundary: [read its intent.md](intent.md).

- **Specification:** [SPEC.md](SPEC.md) (v1.3, the only normative text)
- **JSON Schema:** [schema.json](schema.json), also served at `https://intentspec.org/schema.json`
- **Site:** [intentspec.org](https://intentspec.org), which shows the same specification

## What it is for

Product decisions get made in conversations, tickets, and heads, and then an agent or a new
engineer builds from a description that no longer carries the reason. IntentSpec is a small,
portable place to put the reason, in a shape that both people and tools can read.

```yaml
objective:  who is affected and what goes wrong for them today
outcomes:   what observably changes
constraints: what must never happen
edgeCases:  failure modes, each with its expected behavior
verification: how you will know it worked
```

## What it is not

IntentSpec is **not a workflow**. It does not describe how work is proposed, reviewed, broken into
tasks, or shipped, and it does not ship a CLI that runs your project.

Workflows that do those things consume it. [OpenSpec](https://github.com/Fission-AI/OpenSpec) is a
complete change workflow whose lifecycle starts at the proposal; IntentSpec sits upstream of that,
and the [pathmode-intent](https://github.com/pathmodeio/pathmode-intent) adapter carries an
`intent.md` into it:

```
IntentSpec                open product-intent format
└── intent.md             the concrete adoption artifact
    ├── Pathmode          authoring, evidence, provenance
    └── pathmode-intent   adapter into OpenSpec
                          intent.md -> proposal -> specs -> design -> tasks
```

Other adapters are welcome, including ones nobody here wrote.

## Repo-safe evidence

`intent.md` usually lives in a git repository, which means everyone who clones it can read it,
permanently. [SPEC.md section 8](SPEC.md#repo-safe) defines the **repo-safe
profile** normatively: summaries and references in the committed file, raw evidence and
authenticated attribution somewhere that can actually protect them.

This matters because the schema requires an `excerpt` on each evidence item, which read literally
invites pasting the source material. In a repo-safe document the excerpt is a ticket id, a
dashboard name, a link, or a one-line paraphrase.

## Conformance

An implementation conforms if it accepts everything in `conformance/valid/` and rejects everything
in `conformance/invalid/`, for the forms it reads. Each invalid fixture states what it violates. One
that reads `intent.md` also has to produce the models in `conformance/normalization-corpus.json`.

```bash
npm install
npm test
```

Conformance is about the format only. It cannot tell you whether a document contains good product
judgment, which is not a property a schema can check.

## Contributing

Proposals, corrections, and adapter links are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and
[GOVERNANCE.md](GOVERNANCE.md). The format is stewarded by [Pathmode](https://pathmode.io) and
usable by anyone under MIT, including by tools that compete with it.

## License

MIT.
