# Contributing to IntentSpec

The format is small on purpose, and the bar for adding to it is high. Most good ideas about
product intent belong in a tool or an adapter rather than in the format everyone has to implement.

## What is welcome

- **Corrections.** Anywhere `SPEC.md` and `schema.json` disagree, that is a defect. The schema
  decides field names, types and enums, and `SPEC.md` decides everything else. Open an issue and say
  which one you believe is right.
- **Conformance fixtures.** A document that you think should validate and does not, or the
  reverse, is the most useful possible report. Add it to `conformance/` with a `_reason`.
- **Adapters.** If you carry IntentSpec into another workflow, open an issue and we will link it
  from the README. You do not need permission to build one.
- **Profiles.** The repo-safe profile exists because committed files have different constraints
  from private records. Other environments may need their own.

## What is a harder sell

- **New fields.** A field must be something many consumers would read, not something one tool
  wants to store. Ask first in an issue: rejected proposals are cheaper than reverted ones.
- **Workflow features.** Proposal lifecycles, task tracking, review states, and approvals belong
  to workflows that consume IntentSpec, not to IntentSpec.

## How a change lands

1. Open an issue describing the problem, not just the proposed field.
2. If it is accepted, the change touches `schema.json`, `SPEC.md`, `CHANGELOG.md`, and the version
   marker together, with conformance fixtures covering it.
3. A change is a minor version only if old documents and old tools both keep working. Everything else
   needs a major version and a migration note. [SPEC.md section 9](SPEC.md#versioning) has the table.

## Testing

```bash
npm install
npm test
```

The corpus must pass before and after your change, with new fixtures for whatever you added.
