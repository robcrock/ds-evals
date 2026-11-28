# Score card

Decided from `/proto/card`.

- Direction: Index. Every case has the same three rows: Component, Label, Accessibility. The rendered control sits with those rows.
- Component is the code check. The switch shows that result and does not flip. A passed switch stays black when it is locked.
- Label and accessibility are scored by a person, on every case that has a decision. On is passed. Off, once set, is failed. A failing row asks why.
- No decision leaves all three rows as not judged.
- `score` is the rollup of label and accessibility. Pass when both pass. Fail when either fails. Null until one of those is true.

Rejected:

- Ledger, Turn, and Docket repeated pass-when and fail-when on every row.
- Marks, Line, and Split hid the verdict word, were not a real table, or only offered a human score on the axis that case was written to stress.
- Table and Stack were the other layouts in the last round. Index was the one to keep.
- Pass, Fail, and Clear took more space than a switch, and Clear put a score back to unset.
- A hand-drawn switch, and fading a locked pass to grey.
