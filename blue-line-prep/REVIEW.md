# Blue Line Prep release review

The training engine retains the legacy path for the first eleven weeks. Later sessions use the adaptive plan. The release adds a shortened session option, last-set logging, completion undo, a symptom shortcut, recovery adjustments and clearer handling of missing running data. The light and dark themes remain familiar.

The public build has no personal timetable, measured history or preloaded workout log. Its self-hosted runtime removes the need for third-party JavaScript. The private training device supplies the calendar and the browser holds progress. The user must keep a separate private backup for device loss or browser storage removal. A local snapshot on the same device does not suffice for those cases.

Use HANDOFF.md for the maintenance and verification procedure. Release through a reviewed GitHub pull request and the connected site build. Verify the production commit and the public setup view without importing any real data on a preview origin.
