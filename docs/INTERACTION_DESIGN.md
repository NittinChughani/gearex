# Interaction design standards

Reusable across products. Motion should explain the interface, not decorate it. Keep the product's existing visual identity and use the following nine principles when the interaction calls for them.

| Principle | Design standard | GearEx implementation |
|---|---|---|
| Pulse to confirm | One brief pulse after a genuine successful action; do not pulse while idle, or imply a failed operation succeeded. | Save a lesson in place; successful feedback toast. |
| Expand the same element | Preserve identity and context. Expand the existing surface instead of replacing it with a disconnected panel. Native semantics and focus must work immediately. | Challenge hints, reference solutions, project tips and optional compiler inputs use native disclosures with in-place expansion. |
| Crossfade icon with blur | Overlap outgoing and incoming icons in the same bounds; soften with a small blur and scale change, then settle sharp. Keep the semantic state immediate. | Sun/moon inside the existing light/dark switch (180 ms). |
| Rubber band past the edge | Use diminishing resistance only at a genuine gesture boundary, then settle back. Never hijack normal scrolling, change data, or bounce the whole page. | Horizontal navigation and filter strips respond to outward horizontal gestures at an overflow boundary (10 px cap). |
| Reveal the masks | Use a short, meaningful clipping reveal to introduce newly available feedback. Do not hide primary content or focus indicators. | Quiz/lesson feedback and trace-ready feedback. |
| Stage the focus | Direct attention to the next useful state without stealing focus during typing; preserve keyboard context. Cancel stale focus work on navigation. | Quiz keyboard focus moves to feedback then the next question; compiler input/output spotlight is visibility-aware. Check code & build trace stages the actual ready/error feedback; explicit error-line buttons return to source. Manual and automatic trace mode choices stage the visualizing workspace and focus the appropriate playback control. Input requests take priority; subsequent steps scroll only the source timeline internally. |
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

## Button motion library (all ten patterns)

These are reusable pattern names and design interpretations, not a requirement to use all effects on one product. Choose by interaction purpose, brand and input method. GearEx uses only the three directional patterns below; the other seven are retained for future projects.

| Pattern | Intended interaction | GearEx decision |
|---|---|---|
| Fast forward | Stagger two small forward chevrons to communicate automatic progression, not a speed change. | Use on the Auto run mode choice. |
| Liquid arrow | Fluidly morph or stretch an arrow along a directional path. | Reserve for expressive brands and creative experiences. |
| Bouncy | A short spring-like overshoot on press or arrival; no looping bounce. | Reserve for more playful products; existing confirmation pulse is sufficient. |
| Pixel dissolve | Transition between visual states using a small pixel-grid dissolve. | Reserve for retro/game/digital-themed products; not a GearEx action effect. |
| Arrow reveal | Reveal a directional icon within a reserved mask; label and hit area stay fixed. | Use on homepage navigation, Check code & build trace and Trace my code. |
| Side swap | Exchange positions of two icons or label/icon groups within a fixed surface. | Reserve for a clear two-way action where position change is meaningful. |
| Arrow shift | Move a directional icon a few pixels in its direction on hover/focus, without moving the label. | Use on previous/next trace controls and existing directional lesson, challenge, project and quiz actions. |
| Rollover | Transition to an alternate label/icon state inside a stable control; never obscure the action name. | Reserve for compact stateful actions where an alternate state adds clarity. |
| View finder | Subtle corner brackets or framing around a selected item, preview or inspect action. | Reserve for image/media or selection tools. |
| Dock | Magnify or lift the targeted dock item locally, with neighboring space reserved. | Reserve for icon-first tool docks; do not apply to GearEx's text navigation. |

All button patterns must work without motion, preserve readable labels and stable touch targets, honor reduced-motion and keyboard focus, and avoid perpetual decorative loops. Use a short 150–320 ms effect; a disabled button must not suggest activation. Test the actual action separately from its visual treatment.


## Honest loading states

Use skeleton shimmer placeholders only during genuine loading, with static shapes for reduced motion. Match the content's layout, keep useful existing content and status text visible, and remove placeholders immediately on success or failure. No fake minimum duration, fake progress or added network dependency. GearEx displays startup placeholders for deep links (and the unresolved local progress counter on the home screen), output-shaped placeholders during real compiler requests, account-status placeholders while connecting/loading cloud progress and profile, and skeleton bars in existing asynchronous action feedback. Local lesson navigation and trace construction remain synchronous and immediate; trace validation stages the real diagnostic/ready banner instead of simulating a wait. Existing input prompts retain priority. Skeletons are decorative and hidden from assistive technology; actual status messages remain accessible.

## Landing-page editorial standards

Lead with a direct promise and one main action; don't stack redundant labels, taglines and decorative statistics. Keep the original copper-and-charcoal identity and the existing CSS-animated Python demonstration (no interactive replacement). IBM Plex Sans is self-hosted for the header and editorial landing copy, with a native font fallback; code and the simulator retain their existing typography. Group navigation into Learn, Practice, Workbench and My space using native disclosures. Every route remains accessible, including the dashboard and certificates for guests. Use real curriculum examples and contextual counts, not fabricated claims. Personal progress belongs in the dashboard. Keep entrance motion quiet around the existing simulator. Maintain keyboard support, mobile fit, reduced motion, loading-state semantics and certificate artwork.

The local Latin WOFF2 assets are from the pinned `@fontsource/ibm-plex-sans@5.0.18` distribution, with the SIL Open Font License retained in `assets/fonts/IBM-Plex-Sans-LICENSE.txt`. Only landing/header typography uses this font; the existing application and certificate layouts retain their typography.
