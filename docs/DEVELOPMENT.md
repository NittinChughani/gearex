# Developing GearEx

GearEx is a dependency-free, browser-first learning platform. It is hosted as a static website and relies on third-party compilation only when someone clicks **Run code** in the Compiler. Its educational trace engine runs completely within the visitor's browser and does not compile arbitrary programs.

## Design architecture

The visual language follows a software lab: information-dense controls, monospace labels for execution state, restrained backgrounds, clear reading rhythm, and color reserved for meaningful status. The home page includes a handcrafted code/stack/heap demonstration. Short animations express real changes—active instruction, new heap value, entering a section—rather than decorating the entire interface.

The active design system uses one copper accent (`#B7754A`) and neutral white/near-black surfaces. `assets/editorial-system.css` is loaded after the legacy component and navigation styles; it removes the palette menu and suppresses decorative gradients/glows while preserving the real code/stack/heap demonstration. `assets/motion-studio.css` restores product-specific diagrams and movement after the editorial layer. `assets/certificate-themes.css` loads after it so each language certificate keeps its own design. No framework is required.

## Source map

| File | Responsibility |
|---|---|
| `index.html` | Semantic structure, editors, controls, runtime panels and metadata |
| `assets/data.js` | Original C/C++ lessons and general quizzes |
| `assets/gearex-courses.js` | Python, JavaScript, Java, C#, SQL teaching material |
| `assets/lesson-guides.js` | Four substantial, source-specific beginner teaching stages for every lesson |
| `assets/challenges.js` | C/C++ programming challenges |
| `assets/projects.js` | C/C++ guided projects |
| `assets/app.js` | Hash-routed views, appearance preferences, lessons, compiler UI and progress storage |
| `assets/compiler-service.js` | OnlineCompiler.io WebSocket client, first-run resilience, connection fallback and error categorization |
| `assets/lesson-assessments.js` | Five-question checks, 4/5 pass rule, best marks and progress migration |
| `assets/gearex-engine.js` | Pure, browser-local educational expression and statement interpreter |
| `assets/gearex-trace-ui.js` | Language auto-detection, source stepping, stack/heap visualization, playback |
| `assets/gearex-features.js` | Final assessments and score-weighted printable certificates |
| `scripts/check-content.cjs` | Content validation, generated lesson-quiz verification, HTML integrity |
| `scripts/test-tracer.cjs` | Memory, control-flow, language detection and safety-limit unit tests |

## How the trace engine works

`GearExEngine.detect(source, fallback)` detects common syntax for seven language families. `GearExEngine.run(source, language)` returns:

```js
{
  lang: 'py',
  mode: 'interpreted-subset', // or 'sql-plan'
  steps: [
    {
      line: 3,
      note: 'Assign total = 6',
      frames: [{name: 'Global', vars: {total: '6'}}],
      heap: [{id: '#1', kind: 'array', items: [{key: '0', value: '6'}]}],
      output: '6\n'
    }
  ],
  warnings: [],
  lines: ['...']
}
```

The engine uses a small parser and a controlled interpreter. It **does not evaluate arbitrary source code using `eval` or a dynamic function constructor** and never sends trace input over the network. Array and object values receive synthetic heap IDs. Variables hold either scalar values or references to those IDs; repeated references share one heap object. Function calls create distinct stack frames, and snapshots show the state after each modeled statement.

Support currently targets introductory assignments, arithmetic, comparisons, conditional branches, counting/collection loops, simple functions, arrays, objects, basic printing and C/C++ stack pointers. This is **not a standards-compliant implementation** of C, C++, Python, JavaScript, Java or C#; unsupported classes, third-party libraries, input operations, advanced memory lifetimes and complex syntax stop with a visible coverage note. The SQL trace is a conceptual clause walkthrough and does not run a database.

Bounded step counts, loop limits and recursion-depth limits prevent deliberately infinite educational snippets from locking up the browser. For accurate behavior of full programs, visitors can use the separately hosted compiler.

### Adding support for an interpreter feature

1. Update the scanner/parser only for syntax that can be modeled correctly.
2. Implement the runtime operation without using direct source evaluation.
3. Add a reproducible test to `scripts/test-tracer.cjs`, including expected step count, output and memory state.
4. Add a learning example or correct a lesson explanation when relevant.
5. Check behavior on a small screen, keyboard controls and reduced-motion mode.

Avoid false claims about executing syntax that GearEx can only annotate.


## Navigation: one view at a time

The website is a hash-routed single-page application. All top-level panels use `data-view="section-id"` on direct children of `<main>`. A route such as `#learn`, `#playground` (displayed to users as **Compiler**), or `#trace` (displayed as **Code Visualizer**) shows its matching panel and hides the others with the `hidden` attribute. The Home screen includes the hero and introductory benefits strip. Deep links `#lesson/{id}`, `#challenge/{id}` and `#project/{id}` show the existing detail panels and highlight their parent navigation item. The browser's Back and Forward navigation works through `hashchange`. On initial page load, a small script in the document head strips externally added assistant-referral campaign parameters using `history.replaceState`, without page reload. It preserves the current path, all hash routes, OAuth callback parameters (`code`, `state`), and unrelated query parameters. Regression tests are in `scripts/test-url-cleanup.cjs` and the browser smoke suite.

**When adding a new view:** give the section a unique ID and `data-view`, keep the markup initially `hidden`, and add its route ID to `GEAR_VIEWS` in `assets/app.js`. Do not add a long scrolling duplicate of that section. The active section receives `data-active` for visibility and navigation state; ornamental entrances are disabled, and reduced-motion preferences are respected.

## Color mode and the fixed brand palette

The light/dark switch (`#modeSwitch`) remains keyboard accessible. GearEx uses one design language with a warm copper action accent (`#B7754A`), neutral white/near-black surfaces, and distinct semantic colors for success/error states. Visitors cannot select another palette; the former `#themeLauncher`, `#themeMenu`, and `data-palette` controls were removed.

The chosen `mode` persists in the versioned progress object and survives reloads and export/import. The historical `theme` field remains as `none` for import/export compatibility. Previously selected palettes are ignored and converted to the fixed identity without altering lesson, assessment, or account data. `setTheme()` updates `data-mode`, the light/dark switch, and the theme-color meta tag.

`assets/editorial-system.css` establishes spacing, buttons, cards, inputs, navigation, and the product-specific learning hero. The GearEx trace demonstration is intentional proof of function, not stock hero art. Animated SVG flow paths, an execution packet, stack/heap panel entrances, and technical illustrations support the explanations. The logo preserves the original three paths and two dots but now uses the GearEx copper, graphite, sand, and ivory palette. The same versioned SVG powers the browser favicon, the header brand mark and printed certificates. The certificate stylesheet is loaded last to preserve language-specific documents. `assets/motion-studio.css` is linked again with restrained drawn technical diagrams and purpose-driven animation; `assets/motion-studio.js` preserves actual state-aware feedback. Reduced-motion and certificate print settings disable nonessential animation. Source design direction and the nine-pass audit were informed by [heydamir/unslop](https://github.com/heydamir/unslop), by Damir Sokolovsky (CC BY 4.0).


## Learning and certification

Every language track consists of lessons with a detailed explanation of its concept, worked-example reasoning, a real-world use, a specific prediction task, syntax references, executable source and practice. The four teaching paragraphs for each of the 165 lesson IDs live in `assets/lesson-guides.js` and are rendered before the shorter quick-reference teaching points. When adding a lesson, always create its four paragraphs with source-specific explanation; the content check requires all guides to be present. The `lesson-assessments.js` module derives **five multiple-choice questions from the specific lesson content** and requires 4/5 to verify a lesson. Best scores are stored in `gearex-lesson-checks-v1` and included in imported/exported progress.

Certificates unlock when all core lessons for a language have verified checks and the final assessment reaches 70%. A certificate receives up to 70 marks from lesson checks and 30 from the final assessment, for a combined score out of 100. The recipient enters their name once; the website stores it in browser localStorage and does not provide an editing control afterward.

**Browser-only limitation:** this cannot prevent browser-data resets, manual edits or identity substitution. This is a self-paced, creator-issued record, not secure or accredited verification. Do not market it as tamper-proof.

## Coding practices

Never inject untrusted source text through `innerHTML`; use `textContent` and explicit DOM creation for previews, output and variable values. The educational tracer must not make network calls, access local files, or run arbitrary user JavaScript. The compiler feature discloses that entered code is sent to the separate service.

New learning tasks must have meaningful input/output examples. Quiz distractors must be distinct and technically defensible, and each lesson must have enough educational material to produce a valid check.

## Test and release

Run these commands before merging:

```bash
node scripts/check-content.cjs
node --test scripts/test-tracer.cjs
node --test scripts/test-compiler.cjs
# Real provider integration (requires socket.io-client and public widget key):
node scripts/test-onlinecompiler-live.cjs
```

The `.github/workflows/validate.yml` workflow also checks the syntax of every production JavaScript file. Verify the live GitHub Pages deployment separately before announcing changes; successful lint checks alone do not validate interactive rendering or third-party compilation.

## Online Compiler: tested WebSocket execution

GearEx keeps its original editor and connects directly to [OnlineCompiler.io](https://onlinecompiler.io/docs/websocket) over Socket.IO using **domain-scoped public widget keys**, not the provider's embedded `widget.js` editor. `assets/compiler-config.js` contains two independently restricted keys: one for `https://gearex.vercel.app` and one for `https://nittinchughani.github.io`. The config selects the key from `window.location.origin` and deliberately returns no key for unrecognized domains. Because the provider permits only one website per widget key, never reuse one site's key on the other site. Widget keys are publicly embeddable but cannot call the provider's REST API; do not commit private REST API keys or other server secrets.

The client maps the seven existing learning tracks to the provider's current runtime identifiers: `gcc-15`, `g++-15` (C++17) / `g++-15-cpp20` (C++20), `python-3.14`, `nodejs-24`, `openjdk-25`, `dotnet-csharp-10`, and `sqlite-3`. On opening Compiler, GearEx may preconnect to the WebSocket. Each execution emits one `runcode` event; the `codeoutput` event supplies actual stdout, compiler errors, exit codes and timing. The client uses the same source and stdin editor and keeps all existing navigation and lesson links. JavaScript `prompt()` receives the documented Node stdin adapter.

**Warm and cold response budgets:** after a successful preconnect, a run has a 7-second result budget. A new browser session can use up to 18 seconds for connection startup and a first result. The client can retry an interrupted **connection handshake** once, but never retries a submitted execution. Socket.IO can try both WebSocket and long polling. The provider can still be unavailable or reach its own account limits; never invent output or blame the user's code for a service failure.

**Activation and verification:** `GearExCompiler.isConfigured()` reports whether an approved origin has a widget key; unrecognized origins return `setup_required`. The prior GitHub Pages origin passed seven-language live tests, including stdin and expected C++ errors. `scripts/test-onlinecompiler-live.cjs` now selects the same origin-specific key as the browser; the default is `https://gearex.vercel.app`, and `GEAREX_TEST_ORIGIN=https://nittinchughani.github.io` tests the legacy key instead. Unit tests verify both site keys are distinct and that unknown origins are refused. Live checks, rather than mocks, are necessary to confirm the provider's current allowlist.

**Automated regression tests:**

```bash
node --test scripts/test-compiler.cjs
```

## Preflight syntax checking and diagnostic lines

`GearExEngine.validate(source, language)` performs a **local best-effort preflight** before `GearExEngine.run()` builds a visible trace. It reports `{ok,lang,scope,issues:[{line,message,kind}]}`. Supported checks include balanced brackets, unclosed strings, and missing semicolons in common C/C++/Java/C# statements such as declarations, assignments, print calls, stream output and returns, plus malformed initializers and typical Python block indentation/colon problems. JavaScript and Python are exempt from the semicolon requirement. After preflight succeeds, the UI runs the educational interpreter once as a preview; its `errors` array carries original source line numbers for runtime and unsupported-subset failures. The UI blocks playback until detected issues are addressed. The source editor uses an accessible textarea over a synchronized, read-only rendered code layer so that affected lines display in **red** without changing the actual editable source. Each error is shown in **red** below the editor with a clickable line number. Successful checks display the exact message **“Code is Ready for Tracing”** in **green**. Any edits clear the previous check result before the next validation.

The teaching interpreter now supports **comma-separated typed variables** with or without per-variable initializers (e.g. `int a,b;`, `int a=2,b=3;`, `int a,b=5;`), keeping each variable visible in the active stack frame. This works in the supported introductory examples for C/C++, Java and C#.

**Important distinction:** these checks are not a real language compiler or parser for every feature in seven languages. Some valid advanced syntax is outside the teaching subset, and issues that depend on runtime input can appear when that input is supplied. Use the remote Compiler for real compile/run diagnostics; do not label the local supported-subset check as proof that a program is entirely error-free. SQL remains a conceptual query-plan view and is not checked against a database.

## Interactive input and trace playback

**Guided feedback:** `assets/gearex-feedback.js` and `.css` provide keyboard-friendly, accessible confirmation toasts, loading overlays for account actions, and scroll/focus highlights for compiler and visualizer input/output. Account deletion stores a one-time success message in session storage before reloading into guest mode.

**Compiler:** `GearExCompiler.findInputRequests(source, language)` scans common input APIs for Python, JavaScript, C, C++, Java and C#, producing ordered prompts. If the standard-input box has no content, `runEditor()` opens `#compilerInputWizard` and collects answers one at a time, with an additional-lines field for loops or repeated reads. Those values are combined into stdin **before** submitting to the remote compiler. If visitors already entered stdin, the wizard is bypassed. JavaScript's `prompt()` is adapted into stdin reads for Node-based remote execution. The hosted services are **not interactive terminals**: do not imply the backend pauses mid-execution or request users to type after submitting.

**Code Visualizer:** `GearExEngine.run(source,lang,{inputs:[]})` runs the supported learning subset until an input request is reached. It returns `pendingInput` with the source line, prompt, type and index, alongside the accumulated trace steps (not a generic execution error). The UI shows the prompt at the corresponding step. When an answer is entered, it replays the interpreter deterministically with the supplied inputs, then continues with the updated trace and memory snapshots. Common input calls include Python `input()`, C `scanf()/getchar()`, C++ `cin/getline()`, JavaScript `prompt()`, Java Scanner and C# `Console.ReadLine()`. Invalid numeric input can be corrected without abandoning the trace.

**Playback modes:** Build Trace is initially **manual**. When visitors click `Play trace`, display `#traceModeChooser` with Manual and Auto choices. Manual uses the existing Next/Previous buttons; Auto advances on a readable interval and can be paused. Either mode stops at required input; manual remains manual afterward, while auto can resume once that input is supplied. Reset returns to the first step without changing the source. Mode and code are not uploaded or sent to a third-party trace service.

**Limits:** the interpreter supports an educational subset, not full language semantics. Some library input APIs (such as event-driven asynchronous prompts) remain unsupported; show a coverage note instead of inventing data. Inputs in loops are requested on each supported iteration. Test with `node --test scripts/test-tracer.cjs` and `node --test scripts/test-compiler.cjs`.

## Extended beginner curriculum and program completion

Each lesson renders a four-stage authored guide from `GEAR_LESSON_GUIDES[lesson.id]`: **What does it mean?**, **Let's unpack the example**, **Where is it useful?**, and **Think before you run**. All 165 lessons have individual prose. The new guidance does not change lesson IDs, assessments, progress storage or certificates.

The Code Visualizer's source editor has a taller, resizable area. For C/C++ source, `#include` and `using namespace std;` produce explanatory setup snapshots; the interpreter also understands a small selected set of mathematical built-ins such as `sqrt()`. This does **not** mean arbitrary included library routines are executed by the local interpreter. When the final step is reached without a pending input request or warning, the visualizer shows **Program ended** and a **Run visualizer again** button. SQL remains a conceptual outline, not a database execution.


## Advanced templates, generics and error handling

34 optional advanced lessons add 34 topic quiz questions and 170 lesson checks without changing the original certificate requirements.

| Language | Topics |
|:--|:--|
| C | Status codes, errno and conversion validation, C11 generic selection, macros, void-pointer callbacks, setjmp/longjmp limitations |
| C++ | Deduction/overloads, class templates, non-type/default parameters, full/partial specialization, variadic templates/folds, C++20 concepts, custom exceptions, propagation/rethrow, RAII/unwinding, noexcept and exception guarantees |
| Python | try/except/else/finally, custom errors and chaining, TypeVar and generic classes |
| JavaScript | Error subclasses, async/await and Promise rejection, reusable dynamic functions and template literals (not TypeScript generics) |
| Java | Generic methods/bounds, wildcards and erasure, checked/unchecked exceptions, try-with-resources |
| C# | Generic classes/methods, constraints and variance, exception filters and rethrow, using and async task failures |
| SQL (SQLite) | Transactions and rollback, constraints/upsert, reusable queries and host-API parameter binding |

**Execution scope:** the real online Compiler sends source to the language runtime; the local Code Visualizer is a bounded teaching interpreter, with a bounded C++ template interpreter, not a general compiler, generic type checker or native debugger. Ten C++ template and exception extension examples now support local visualization; other advanced extensions use the real Compiler. Explicit unsupported constructs produce a coverage diagnostic instead of a misleading trace. The Compiler defaults to C++20 in its C++ standard selector and retains C++17 for compatibility. It sends `g++-15-cpp20` for C++20 and `g++-15` for C++17; C++20 concepts require the former. Python type hints and JavaScript dynamic functions are not C++ templates, and SQLite has no general SQL try/catch. Provider availability and actual supported standard flags remain external dependencies.

The extension records set `extension: true` and `execution: 'compiler'` or `execution: 'trace'`; their quiz questions also set `extension: true`. The original certificate renderer deliberately filters out extension lessons and questions, preserving existing completion and final assessment records. `scripts/test-advanced-examples.cjs` compiles and runs each extension example with native language runtimes in CI, independent of the external compiler provider.

### C/C++ preprocessor, exceptions and standard-library models

The visualizer now performs bounded single-file preprocessing for object-like and named function-like macros, `#undef`, `#if` / `#ifdef` / `#ifndef` / `#elif` / `#else` / `#endif`, and `#pragma once`. Active directives and expansions appear as trace steps with original source lines. Literal system includes are recognized; the browser does not read native headers, user files or compiler-defined macros. Token pasting, stringification, variadic macros, arbitrary pragmas and full preprocessor arithmetic are outside this subset.

The typed C++ trace models scalar and selected standard exception values, `try` / typed `catch` / `catch (...)`, rethrowing, public inherited exception constructors, scope destruction and unwinding, and non-throwing function violations. It also models `std::is_integral`, `is_floating_point`, `is_same`, `is_arithmetic`, `is_pointer` and their `_v` forms, `if constexpr`, simple `static_assert`, scalar vector/array construction, indexing, size, push/pop, range loops, front/back and modeled begin/end sorting, plus scalar `std::min`, `max`, `swap`. These are teaching models of selected library APIs, not full native header implementations, STL allocators, compiler metaprogramming or a general debugger. Unsupported behavior is diagnosed; use the real Compiler for full native execution. Ten advanced C++ lesson examples now have visualization buttons; course totals and certificate eligibility are unchanged.

### C++ template tracing

The Code Visualizer now executes a bounded C++ template subset locally: scalar function template deduction, explicit arguments, simple overload resolution, explicit function specialization, scalar reference parameters and while loops, basic class templates with scalar fields and constructors, default and non-type integer parameters, exact and pointer-pattern class specializations, arithmetic parameter-pack folds, and `std::integral` / `std::floating_point` constraints. The seven template lesson examples are tested against native C++20 output. The stack shows concrete template bindings, arguments, returns and modeled object values, not actual machine memory addresses. No source is evaluated with JavaScript eval or sent to a remote compiler for tracing. Unsupported constructs still report a coverage or semantic diagnostic; this is not a general C++ compiler/debugger. General C++ exception semantics, arbitrary templates, inheritance, complex overload ranking, full STL internals and other language features remain outside the supported trace subset. Use Compiler for these programs.


#### README product showcase maintenance

Keep the README concise and product-oriented: describe major features and link to the detailed curriculum and engineering documents instead of listing lesson types. Explain local setup, architecture and service configuration accurately.

Capture only the relevant feature panel in the actual website's dark mode, with public demonstration data and readable code. Do not publish certificate designs, entire-page screenshots, individual lesson-type galleries, or private account data. Certificate descriptions may mention the seven original language identities without showing the designs. Use the five approved compact, meaningful animations: the home preview, trace playback, roadmap switching, quiz feedback and saved-program additions. Keep the other feature panels static; prefer real product captures over decorative motion or unsupported inline scripts.

Run the Motion Studio browser workflow with `capture_readme` enabled (or `GEAREX_CAPTURE_README=1` against a local HTTP server). For local captures, install the same pinned Playwright, gifenc and pngjs dependencies listed in the workflow. The documentation capture script exports numbered image chunks for the isolated visualizer, compiler editor, concept model, roadmaps, lessons, challenges, projects, quizzes, dashboard and saved programs, plus the five animated product demonstrations. Reassemble the complete chunks, inspect the images and commit them under `assets/readme/` with accessible alt text. All five GIFs use infinite-loop metadata (repeat: 0), checked by content validation. Normal CI exercises advanced traces without publishing lesson screenshots. Update README for product changes, keep tests passing and verify the merge and deployment.

## Interaction design maintenance

Follow the nine [interaction design standards](INTERACTION_DESIGN.md) when adding or changing UI. The interaction layer is dependency-free and respects native semantics and reduced motion. Use the browser workflow to verify actual state transitions, not just visual class names. Remote compiler latency is outside GearEx's control; acknowledge a request immediately and report genuine results only.
