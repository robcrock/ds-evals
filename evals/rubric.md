# Label decision rubric

Component is checked by code. You score label and accessibility on every case that has a decision. On is passed. Off, once you set it, is failed. Two different wordings can both pass. If you are unsure, fail.

| Row | Who | Pass | Fail |
| --- | --- | --- | --- |
| Label | You | The visible text names the action or destination. An icon has no visible text. | The words are missing, vague, forbidden, or they name the wrong thing. |
| Accessibility | You | The name is present. It matches the visible text when there is any. An icon's name says what activating it does. | The name is missing, forbidden, or it does not say what the control does. |
| Component | Code | The component matches the case. | The component does not match, or there is no decision. |

`score` is the rollup of label and accessibility. Pass when both pass. Fail when either fails. Leave it null until then. A note belongs on the row that failed.

Schema, Component, and ForbiddenLabel stay automatic checks, each 0 or 1. No decision leaves label and accessibility unjudged.
