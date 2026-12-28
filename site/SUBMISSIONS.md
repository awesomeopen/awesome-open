# Submit a project, correction or revisit report

No form or intake queue is live. For current contributions, use
[Contributing](../CONTRIBUTING.md) and [the listing workflow](../WORKFLOW.md).
Catalog proposals retain owner PR review and the normal publication checks.

[Proposal #546](https://github.com/awesomeopen/awesome-open/issues/546) describes
one visible, accessible form for a new official project URL, a correction or
unlisting request for a selected record, or evidence satisfying a named Revisit
trigger. New-project intake asks only for the public official URL. Corrections
and revisits keep the selected canonical identity, revision and operation in
visible immutable page state; users edit the evidence. Never include private
links or credentials.

Prepare a deterministic copyable report locally. An optional verified prefilled
GitHub draft must disclose which data will be public before opening it. The human
reviews and sends the report. Initial scope excludes a backend, separate queue,
direct automated writes and automatic listing or delisting.

Preserve keyboard access, accessible validation and error recovery, cancellation,
stale-context checks and a manual fallback. Declarative WebMCP may fill the same
visible fields only on a verified supported browser and origin; omit
`toolautosubmit`. Fixed context must not use annotated hidden inputs. Native
registration and prefilling remain untested until implementation is verified.

This solution makes agent work inspectable and reusable by users.

The [historical anonymous receiver plan](https://github.com/awesomeopen/awesome-open/blob/3bbb6ab99006e842dda944f8becc68332c828551/site/SUBMISSIONS.md)
is deferred unless actual demand justifies it; it is not an active intake path.
