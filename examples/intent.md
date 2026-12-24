---
id: retry-failed-syncs
status: draft
version: 1
---

# Retry failed evidence syncs automatically

## Objective

Support engineers on the integrations rota lose the first twenty minutes of every shift
reconciling overnight sync failures by hand, because a failed run leaves no retry and no alert.
They find out from the customer.

## Outcomes

- [ ] A failed connector run is retried within one minute with no human touch
- [ ] Morning reconciliation drops from about twenty minutes to zero on days with no permanent failure

## Constraints

- Permanent failures must never retry silently forever

## Edge Cases

- **Connector credentials expired**: retry stops after one attempt and the run is marked needs-attention
- **The same run fails three times in a row**: it stops retrying and is escalated rather than looping

## Evidence References

<!--
Repo-safe profile (SPEC.md section 8): summaries and references only. This file is committed, so
no raw customer quotes, no names, no transcripts, no internal metrics. If a claim has no evidence
behind it yet, label it as an assumption.
-->

- Ticket INT-4471 and its three linked duplicates
- Assumption: the twenty-minute figure is two engineers' recollection, not a measurement. Treat as
  an estimate until the first week of data lands.

## Verification

- Run the test suite, all green
- Force a connector failure in staging and confirm the retry fires within one minute and the run
  appears as recovered in the sync log
