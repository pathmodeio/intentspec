# Governance

IntentSpec is stewarded by [Pathmode](https://pathmode.io), which maintains this repository, cuts
versions, and is responsible for keeping `schema.json` and `SPEC.md` in agreement.

That is a deliberately modest claim. Stewardship here means someone is accountable for the format
staying coherent, not that its use is controlled. Specifically:

- **The format is MIT licensed and free to implement**, including by tools that compete with
  Pathmode. No permission is required to build an adapter, a validator, or an authoring tool, and
  none of them need to mention Pathmode.
- **Adapters are independent.** Being linked from this README is not an endorsement in either
  direction, and adapters version on their own schedule.
- **Compatibility is the obligation.** Existing documents keep validating. A change that would
  break them requires a major version and a migration note, and has not happened.
- **Disagreement is resolved in the open**, in issues on this repository, and the reasoning is
  recorded in `CHANGELOG.md` rather than only in someone's memory.

If stewardship should ever move to a foundation or a wider group, that decision is made here, in
public, and recorded in the changelog.
