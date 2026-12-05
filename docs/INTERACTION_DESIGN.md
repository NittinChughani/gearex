# Interaction design standards

Reusable across products. Motion should explain the interface, not decorate it. Keep the product's existing visual identity and use the following nine principles when the interaction calls for them.

| Principle | Design standard | GearEx implementation |
|---|---|---|
| Pulse to confirm | One brief pulse after a genuine successful action; do not pulse while idle, or imply a failed operation succeeded. | Save a lesson in place; successful feedback toast. |
| Expand the same element | Preserve identity and context. Expand the existing surface instead of replacing it with a disconnected panel. Native semantics and focus must work immediately. | Challenge hints, reference solutions, project tips and optional compiler inputs use native disclosures with in-place expansion. |
| Crossfade icon with blur | Overlap outgoing and incoming icons in the same bounds; soften with a small blur and scale change, then settle sharp. Keep the semantic state immediate. | Sun/moon inside the existing light/dark switch (180 ms). |
| Rubber band past the edge | Use diminishing resistance only at a genuine gesture boundary, then settle back. Never hijack normal scrolling, change data, or bounce the whole page. | Horizontal navigation and filter strips respond to outward horizontal gestures at an overflow boundary (10 px cap). |
| Reveal the masks | Use a short, meaningful clipping reveal to introduce newly available feedback. Do not hide primary content or focus indicators. | Quiz/lesson feedback and trace-ready feedback. |
| Stage the focus | Direct attention to the next useful state without stealing focus during typing; preserve keyboard context. Cancel stale focus work on navigation. | Quiz keyboard focus moves to feedback then the next question; compiler input/output spotlight is visibility-aware. |
| Fitts's Law | Make frequent controls large, near related content and sufficiently separated; target at least 44 CSS px high for primary and compact action controls where practical. | Navigation, compact actions, lesson bookmarks, quiz options, trace-mode and appearance controls. |
| Hick's Law | Reduce competing decisions through clear primary actions, grouping and progressive disclosure. Never hide required information or remove capabilities. | Extra compiler input is optional and collapsed; normal input and the next action stay visible. |
| Doherty Threshold | Aim for acknowledgment in about 400 ms or less. Display honest pending state for longer operations; do not fake completion or add artificial waiting. | Local quiz/trace/bookmark changes are immediate; compiler pending feedback is set before the remote request and duplicate runs are blocked. |

## Motion rules

- Use short 150–320 ms transitions for microinteractions, a small amplitude and the product's existing easing/accent. Do not replay a success animation on hover or continually.
- No motion is required to use any feature. Respect reduced-motion preference, print, visibility, keyboard focus and interruption. Do not block input or delay semantic state changes to finish animation.
- Keep real state and visual state separate. Never fabricate progress, results, grades, network latency or confirmation.
- Test both modes, mobile and desktop, keyboard and pointer interaction, edge limits, rapid interruption, and reduced motion. Confirm the actual outcome, not simply that a CSS class exists.
- Fitts's Law and Hick's Law are usability principles, not blanket rules to enlarge or hide every element. The Doherty Threshold is a responsiveness target, not a guarantee of remote service execution time.

Further reading: [Fitts's Law](https://lawsofux.com/fittss-law/), [Hick's Law](https://lawsofux.com/hicks-law/), [Doherty Threshold](https://lawsofux.com/doherty-threshold/).
