<div align="center">
  <img src="assets/favicon.svg" width="94" height="94" alt="GearEx logo" />
  <h1>GearEx</h1>
  <p><strong>Write a line. See what changes.</strong></p>
  <p>A free, open-source programming workbench built around practice, understanding, and visible progress.</p>
  <p>
    <a href="https://gearex.vercel.app/"><img alt="Launch GearEx" src="https://img.shields.io/badge/OPEN_GEAREX-B7754A?style=for-the-badge&logoColor=white"></a>
    <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/LICENSE-MIT-985633?style=for-the-badge"></a>
    <img alt="7 Languages" src="https://img.shields.io/badge/LANGUAGES-7-B7754A?style=for-the-badge">
  </p>
  <p><a href="https://gearex.vercel.app/">Visit the website</a> · <a href="docs/CURRICULUM.md">Explore the curriculum</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
</div>

---

## The idea

Reading code is one thing. Understanding what happens inside a program is another.

**GearEx** brings guided programming lessons, practical coding challenges, a built-in **Code Visualizer**, assessments and course certificates together in one place. It helps learners trace fundamental code operations and see how variables, function calls, stack frames and heap objects change.

No signup is needed. The website is open-source, built with HTML, CSS and JavaScript, and hosted primarily on Vercel, with GitHub Pages retained as a secondary deployment.

## Explore the workbench

GearEx organizes its learning tools into focused views, with direct links to the production website. Start anywhere without an account.

| View | What you can do |
|:--|:--|
| [Home](https://gearex.vercel.app/#home) | Explore the animated code-and-memory demonstration and choose a learning activity. |
| [Roadmaps](https://gearex.vercel.app/#path) | Follow a recommended sequence of lessons for each of the seven languages. |
| [Lessons](https://gearex.vercel.app/#learn) | Filter 165 guided lessons, read worked examples, bookmark topics and complete lesson checks. |
| [Challenges](https://gearex.vercel.app/#practice) | Practice 138 C/C++ problems with difficulty filters, sample input/output, hints and reference solutions. Online sample testing checks the first sample, not every possible case. |
| [Compiler](https://gearex.vercel.app/#playground) | Edit and execute code in seven languages using the configured remote provider; supply standard input or trace supported examples locally. |
| [Quizzes](https://gearex.vercel.app/#quiz) | Practice from a bank of 147 questions, see answer feedback and review results. |
| [Concept models](https://gearex.vercel.app/#visualize) | Explore interactive illustrations of loops, array indexing and pointers, separate from the execution-based Code Visualizer. |
| [Projects](https://gearex.vercel.app/#projects) | Build 12 guided C/C++ mini-projects with requirements, starter ideas, milestones and checklists. |
| [Dashboard](https://gearex.vercel.app/#dashboard) | Resume learning, manage bookmarks and saved programs, review progress, export/import backups and optionally sign in. |
| [Code Visualizer](https://gearex.vercel.app/#trace) | Step through supported programs with source highlighting, stack/heap views, input prompts and output. |
| [Certificates](https://gearex.vercel.app/#certificate) | Complete verified lessons and a final assessment, then view or print the language-specific certificate. |
| [About](https://gearex.vercel.app/#about) · [Privacy](https://gearex.vercel.app/#privacy) | Learn about the open-source project, local storage, cloud accounts and external code execution. |

## Motion Studio

GearEx uses a restrained animation system: code-flow tracing and memory transitions on the homepage, hand-drawn technical diagrams on learning views, soft navigational entrances and button/card interaction, and genuine execution changes in the Code Visualizer. These effects never alter the underlying learning state.

- **Learn through motion:** the visualizer highlights real changes in memory, active source lines and output without changing execution speed or trace results.
- **Accessible by design:** the system's reduced-motion preference disables decorative animation; the original controls and layout remain usable. Print and page visibility protections are included.
- **Lightweight implementation:** native CSS and browser animation APIs, without additional animation libraries or dependencies.

For implementation details and verification, see [Motion design and verification](docs/MOTION.md).

## Optional accounts and personal learning space

GearEx remains entirely usable as a **guest**: all seven language tracks, the compiler, Code Visualizer, lessons, quizzes and certificates remain available without creating an account.

The live website includes a personalized dashboard with a **display name, user-selected profile photo**, animated progress cards, Continue Learning recommendations, and a saved-program gallery. A signed-in Supabase account can privately synchronize completed lessons, scores, certificates and code drafts across devices. On a first sign-in, the learner explicitly chooses whether to import existing guest progress; code-draft conflicts are designed to preserve a separate backup. Export important programs before synchronization: the current merge implementation has a known edge case when a conflicting draft identifier reaches 130 characters.

**Live status (18 November 2026):** GearEx is live at **[gearex.vercel.app](https://gearex.vercel.app/)**. Google sign-in works for public users, and cloud lesson progress persists on Vercel after refreshing. Profile name/photo persistence has been manually tested with Supabase. Automated content, compiler, account-model and guest browser checks pass; email magic-link sign-in and full multi-account privacy checks have not been confirmed end-to-end for this release.

**Account deletion status (18 November 2026):** the `delete-account` Supabase Edge Function is deployed and **ACTIVE (v2)**. It now allows browser requests from both `https://gearex.vercel.app` and the previous GitHub Pages origin, while requiring a verified Supabase session and explicit `DELETE` confirmation. An actual signed-in account deletion was successfully tested on the previous GitHub Pages deployment; the new Vercel origin needs a final disposable-account end-to-end test. Cloud profile/progress foreign keys use `ON DELETE CASCADE`, and avatar storage is private. The [account deletion health workflow](.github/workflows/deploy-account-deletion.yml) checks the live endpoint on changes and weekly **without a Supabase access token**; it does not deploy new function code.

**Supabase setup for maintainers and forks:** [Read the setup and secure deployment guide](docs/SUPABASE_SETUP.md), including database RLS, private photo storage, authentication redirects and the account-deletion function.



## What you can learn

| Language | Lessons | Focus areas |
|:--|--:|:--|
| **C** | 31 | Variables, arrays, pointers, functions, memory and data structures |
| **C++** | 36 | OOP, references, STL, templates and algorithms |
| **Python** | 20 | Types, loops, functions, collections, classes and intermediate programming |
| **JavaScript** | 19 | Arrays, functions, objects, asynchronous fundamentals and intermediate programming |
| **Java** | 20 | Data types, methods, objects, inheritance and intermediate programming |
| **C#** | 20 | Methods, arrays, properties, LINQ and intermediate programming |
| **SQL** | 19 | SELECT, filters, aggregates, grouping, joins and intermediate queries |
| **Total** | **165** | Seven guided learning tracks |

<details>
<summary><strong>More ways to practice</strong></summary>
<br>

| Learning resource | Available |
|:--|--:|
| C/C++ coding challenges | 138 |
| Guided C/C++ projects | 12 |
| General quiz questions | 147 |
| Lesson-specific knowledge checks | 825 (5 per lesson) |
| Creator-issued course certificates | One per language, after meeting completion requirements |

</details>

## Lessons that teach from the beginning

Every one of the **165 lessons** now has a full, topic-specific learning guide. Instead of leaving a new learner with a short definition, each lesson provides four readable stages:

| Stage | What you'll understand |
|:--|:--|
| **01 · What does it mean?** | The idea in plain language, with terminology explained rather than assumed |
| **02 · Let's unpack the example** | What the actual example does, how values change, and why each major part matters |
| **03 · Where is it useful?** | A concrete situation where the concept is used |
| **04 · Think before you run** | A specific change or prediction to practice independent reasoning |

For example, the **C Variables & Data Types** lesson explains why an `int` holds whole numbers, how `double` differs, what `char` represents, how the values in the code are initialized, and why `printf` uses different format specifiers. The new guides sit alongside syntax references, worked code, output, challenges, and **five-question completion assessments**. Existing scores and certificates remain intact.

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

## Meet the Code Visualizer

<p align="center">
  <img src="assets/readme/visualizer-preview.svg" alt="Original illustration showing the GearEx source editor, active instruction, call stack and shared heap array" width="100%" />
</p>

GearEx has a **built-in Code Visualizer** to help learners understand how code works by tracing it step by step.

Use a short example from a lesson, write your own source, or click **Trace my code** from the **Compiler**. GearEx recognizes familiar syntax and provides:

- **Larger source editor, completion and replay:** The expanded coding area shows more lines at once. The last execution step displays **Program ended** and a **Run visualizer again** control.
- **Manual or Auto playback:** click **Play trace** and choose **Manual — Next step** (recommended for learning) or **Auto run**. Manual moves one instruction at a time; Auto uses timed steps and can be paused.
- **Line-by-line stepping** with highlighted source and explanations.
- **Call-stack views** showing function frames and variables.
- **Heap diagrams** for arrays, objects and shared references.
- **Output tracking** and Previous, Next, Play and Reset controls.
- **Input-aware tracing** that pauses at supported input requests, asks for the value, then resumes execution and updates variables, stack frames and output. Multiple inputs inside loops are requested as execution reaches them.
- **Visible source errors before tracing:** GearEx checks common syntax problems and supported-subset execution errors before playback. An affected source line turns **red** in the editor, with the exact error and clickable line number displayed in **red** below it. When no issue is found, the status shows **“Code is Ready for Tracing”** in **green**. Editing the code clears the old status so you can check the corrected version.
- **Automatic language detection** across the seven course languages.

**Input support:** the native Code Visualizer can pause for Python `input()`, JavaScript `prompt()`, C `scanf()` and `getchar()`, C++ `cin` and `getline()`, Java `Scanner.nextInt()/nextLine()/next()`, and C# `Console.ReadLine()` in supported basic examples. Input prompts are local to your browser; your answers are used to rebuild the educational trace rather than submitted to an online debugging website.

**Validation scope:** the local preflight identifies common missing semicolons in C, C++, Java and C# declarations, assignments, output statements and returns—not just variable declarations. It also checks malformed initializers, unmatched brackets, unclosed string literals and common Python colon/indentation mistakes. JavaScript and Python do not require semicolons at the end of ordinary statements. It also checks for runtime and unsupported-subset issues that can be observed without additional input. The visualizer supports grouped declarations like `int a,b;` and `int a=3, b=5;`. These are **basic checks, not a complete compiler or language syntax certification**; other errors may be discovered after input is provided. Use **Compiler** for full language diagnostics.

**Headers and namespaces:** The visualizer recognizes literal C/C++ system `#include` and `using namespace std;` as setup syntax and models selected library APIs. It does not open native or local header files. Some common math functions such as `sqrt`, `pow`, `abs` and `sin` can be traced in simple examples, but it **does not execute arbitrary header implementations or third-party libraries**. Full compilation uses the remote Compiler with whichever headers the provider actually has installed.

**Accuracy and scope:** the visualizer is a browser-based *educational interpreter* for supported foundational features, **not a full debugger or complete language runtime**. Advanced operations and unsupported library calls can stop with a coverage note. For SQL, the visualizer explains query stages; use the Compiler to run SQL queries and see actual results.

### C/C++ preprocessor, exceptions and standard-library models

The visualizer now performs bounded single-file preprocessing for object-like and named function-like macros, `#undef`, `#if` / `#ifdef` / `#ifndef` / `#elif` / `#else` / `#endif`, and `#pragma once`. Active directives and expansions appear as trace steps with original source lines. Literal system includes are recognized; the browser does not read native headers, user files or compiler-defined macros. Token pasting, stringification, variadic macros, arbitrary pragmas and full preprocessor arithmetic are outside this subset.

The typed C++ trace models scalar and selected standard exception values, `try` / typed `catch` / `catch (...)`, rethrowing, public inherited exception constructors, scope destruction and unwinding, and non-throwing function violations. It also models `std::is_integral`, `is_floating_point`, `is_same`, `is_arithmetic`, `is_pointer` and their `_v` forms, `if constexpr`, simple `static_assert`, scalar vector/array construction, indexing, size, push/pop, range loops, front/back and modeled begin/end sorting, plus scalar `std::min`, `max`, `swap`. These are teaching models of selected library APIs, not full native header implementations, STL allocators, compiler metaprogramming or a general debugger. Unsupported behavior is diagnosed; use the real Compiler for full native execution. Ten advanced C++ lesson examples now have visualization buttons; course totals and certificate eligibility are unchanged.

### C++ template tracing

The Code Visualizer now executes a bounded C++ template subset locally: scalar function template deduction, explicit arguments, simple overload resolution, explicit function specialization, scalar reference parameters and while loops, basic class templates with scalar fields and constructors, default and non-type integer parameters, exact and pointer-pattern class specializations, arithmetic parameter-pack folds, and `std::integral` / `std::floating_point` constraints. All eleven published template and advanced exception lesson examples are tested against native C++20 output; selected standalone STL examples are also compared. The stack shows concrete template bindings, arguments, returns and modeled object values, not actual machine memory addresses. No source is evaluated with JavaScript eval or sent to a remote compiler for tracing. Unsupported constructs still report a coverage or semantic diagnostic; this is not a general C++ compiler/debugger. General C++ exception semantics, arbitrary templates, inheritance, complex overload ranking, full STL internals and other language features remain outside the supported trace subset. Use Compiler for these programs.


#### See the advanced visualizer in action

The following are actual screenshots captured by the repository's Chromium browser tests from the working GearEx interface, using public demonstration programs. They show the source timeline, step explanation, modeled call stack and output at representative execution steps.

| Capture | What to look for |
|:--|:--|
| **Macro expansion** | The original source is preserved while the preprocessor step displays the expanded expression. |
| **Exception unwinding** | The throwing function's stack frame and local guard are shown as destruction begins. |
| **Type traits and containers** | The template binding and vector's updated elements appear together in the call stack. |

<p align="center">
  <img src="assets/readme/advanced-preprocessor.jpg" width="100%" alt="GearEx C/C++ preprocessing trace showing SCALE(x) expanded to multiplication by 5 at the original source line" />
  <br />
  <em>Macro expansion — the selected instruction remains linked to the original source.</em>
</p>

<p align="center">
  <img src="assets/readme/advanced-exception.jpg" width="100%" alt="GearEx C++ exception execution showing the Guard object and function stack at the start of destructor unwinding" />
  <br />
  <em>Exception handling — the guard is destroyed while the exception propagates.</em>
</p>

<p align="center">
  <img src="assets/readme/advanced-traits-stl.jpg" width="100%" alt="GearEx C++ template trace showing the int template binding and vector contents after push_back" />
  <br />
  <em>Type traits and STL — concrete type bindings and container changes appear together.</em>
</p>

<sub>Actual Chromium captures from the [advanced visualizer browser regression run](https://github.com/NittinChughani/gearex/actions/runs/47424503127). The memory panels show educational models, not native debugger addresses.</sub>

## A learning flow that measures understanding

<p align="center">
  <img src="assets/readme/learning-journey.svg" alt="Learn, pass a five-question lesson check, pass a final assessment, then receive a certificate scored out of 100" width="100%" />
</p>

A lesson doesn't count as complete simply because someone opened it. Every lesson ends with **five questions**, and learners need **4/5** correct to verify it. The best result from retakes counts toward the certificate.

After all core lessons in a language are verified, a final assessment opens. Learners must score **70% or higher** to unlock the certificate.

| Certificate component | Raw score used | Weighted marks |
|:--|:--|--:|
| Lesson checks | Best score across core lessons in a language | **70** |
| Final assessment | Correct answers on the language's final assessment | **30** |
| **Overall** | **Both components combined** | **100** |

Certificates display the learner's name, language, score breakdown, total marks, overall performance, issue date and **Certified by creator: Nittin Chughani**.

Names are entered and confirmed once per browser through the normal interface. These certificates document self-paced learning; because results are controlled by the learning client (stored locally and optionally synchronized to a signed-in account), they are **not identity-verified, tamper-proof or institution-accredited**.

### Seven language-specific certificate designs

<p align="center">
  <img src="assets/readme/certificate-showcase.svg" width="100%" alt="Seven illustrative GearEx certificate layouts: C ivory engineering diploma, C++ blue split editorial, Python flowing blue and gold, JavaScript yellow product studio, Java ceremonial burgundy, C# purple architecture, and SQL teal analytical report" />
</p>

*Design previews, not screenshots or issued credentials. Each reflects the language-specific layout in the current certificate renderer, uses the original GearEx emblem and contains illustrative placeholder information. The actual certificate is populated with the learner's recorded name, scores and issue date.*

| Language | Design |
|:--|:--|
| C | Ivory engineering diploma, engraved navy seal and horizontal evidence rail |
| C++ | Blue engineering spine with an ivory editorial award panel |
| Python | Asymmetrical blue-and-gold flowing composition and achievement medallion |
| JavaScript | High-contrast yellow and graphite studio composition with a browser-window motif |
| Java | Formal burgundy ceremonial frame with symmetrical academic typography |
| C# | Purple architectural composition with offset typography and geometric monogram |
| SQL | Teal analytical report with a query header, evidence table and result dial |

The 34 optional advanced extensions do not change the original 131-lesson certificate core or revoke existing certificates. All seven use the same eligibility requirements and score weighting. Responsive layouts and print-specific styling are provided by `assets/certificate-themes.css`; the original emblem is loaded from `assets/favicon.svg`.

## Designed around your workflow

GearEx uses a **focused, single-page interface**. Clicking a navigation item switches to its own view—there is no need to scroll past the entire website to reach the Compiler, a course or the Code Visualizer. Lessons and projects also open in their own detail views.

<details open>
<summary><strong>Appearance and personalization</strong></summary>

GearEx uses one deliberate visual identity: **warm Copper (`#B7754A`), white, and near-black**. Copper appears on primary actions, progress, selected states, and small technical details—not on large page backgrounds. There is no palette picker. The original GearEx gear-and-exchange symbol keeps its exact geometry, now recolored in graphite, copper, sand, and ivory to match the site and browser favicon.

The top-right **Light / Dark** switch changes reading contrast without changing the accent. The mode is remembered locally and included in progress backups. Older saved color themes are safely mapped to the same GearEx identity without changing lesson or account data.

The homepage features an animated code-and-memory trace instead of decorative gradients. Code-flow paths draw, stack/heap panels settle into place, and the current execution step is highlighted. Section diagrams, focused view transitions, card interactions, quizzes and progress updates have purposeful motion, with an accessible reduced-motion mode.

</details>

## Write and run code in the Compiler

The GearEx **Compiler** lets you edit programs and request execution in C, C++, Python, JavaScript, Java, C# and SQL, subject to the available runtime.

### Interactive input in the Compiler

When code uses a recognized input command and the standard-input box is empty, GearEx displays a **guided input prompt** before running the program. You can enter the requested values in order, add extra input lines for loops, then run. The **Standard input** field also remains available if you prefer to paste all inputs yourself. For JavaScript programs using `prompt()`, the remote Node runtime receives a small standard-input adapter so the program can use the provided answers.

**Technical limitation:** the hosted compiler services take standard input **before** execution; they do not provide a live interactive terminal session. GearEx collects values in advance and passes them to the compiler as stdin, then shows the real program output. Programs with input requirements that cannot be determined statically may need additional lines entered manually. The Code Visualizer is different: it can actually pause and ask during its supported execution trace.


Actual code execution uses **[OnlineCompiler.io](https://onlinecompiler.io/)** through its browser WebSocket API, using the original GearEx editor rather than an embedded third-party editor. The new API supports **C, C++, Python, JavaScript, Java, C# and SQLite**, with built-in standard headers. Programs are sent unchanged, except for the already-documented Node `prompt()` stdin adapter.

**Configured:** GearEx uses **two separate public OnlineCompiler.io widget/WebSocket keys** in `assets/compiler-config.js`, automatically selected by the browser's exact origin: the new widget key for `https://gearex.vercel.app`, and the original widget key for `https://nittinchughani.github.io`. Each key is restricted to its respective website in the provider dashboard. No separate `widget.js` editor is embedded—the original GearEx compiler sends runs through the documented Socket.IO API. Widget keys are designed for public browsers and **are not private REST API keys**; never publish secret credentials. Unknown origins do not receive a production key, so their compiler remains unavailable until configured. Visitors do not need a GearEx account to run code.

**Responsiveness:** GearEx prewarms and reuses an authenticated WebSocket. Normal warm runs retain a **7-second execution-response budget**. A brand-new visit allows up to **18 seconds total** to accommodate a cold connection and initial execution; only a failed connection handshake may be retried, **never a submitted program**. The UI distinguishes provider delays from code errors and guides focus to input or output. Actual runtime performance and availability depend on the external provider and the learner's network.

**Verification:** earlier live smoke tests successfully executed C, C++, Python, JavaScript, Java, C# and SQL with the GitHub Pages origin, including an intentional compiler error. The current [Vercel-origin smoke workflow](.github/workflows/live-compiler-smoke.yml) checks the new production origin; successful local/simulated connection tests do not guarantee a specific provider account's origin allowlist, limits or real-browser behavior. The [earlier GitHub Pages provider smoke run](https://github.com/NittinChughani/gearex/actions/runs/43880876135) is retained for reference.

**Privacy:** source code and standard input are sent to the external execution service. Do not include credentials or personal information. Refer to the provider's data policy if submitting sensitive material.

The Code Visualizer is separate from the Compiler and works locally in the browser for its supported teaching subset.

**Interaction feedback:** the Compiler and Visualizer scroll to and briefly highlight requested input and produced output. Profile changes, photo uploads, account deletion, sign-in and progress imports have visible progress states; user-initiated changes show accessible confirmation or error toasts. Successful account deletion displays confirmation after returning to guest mode.

## Getting started

**[Open the live website](https://gearex.vercel.app/)** to begin immediately, or run a local copy:

```bash
git clone https://github.com/NittinChughani/gearex.git
cd gearex
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser. No framework, npm install or account is required.

### Project structure

```text
gearex/
├── index.html                     # Navigation, views and markup
├── assets/
│   ├── favicon.svg               # GearEx copper/graphite logo and browser-tab favicon
│   ├── style.css                 # Existing component styles
│   ├── studio.css                # Programming-studio UI
│   ├── navigation-shell.css      # Light/dark switch and view routing
│   ├── editorial-system.css      # Copper accents, white/charcoal surfaces
│   ├── premium-studio.css        # Supporting component and workbench styles
│   ├── studio-motion.js          # View animation and staggered cards
│   ├── motion-studio.css         # Restored educational motion and SVG path drawing
│   ├── motion-studio.js          # State-aware learning interaction feedback
│   ├── app.js                    # Hash routing, lessons, compiler UI, progress
│   ├── compiler-config.js        # Public browser widget key (configured by site owner)
│   ├── compiler-service.js       # Prewarmed WebSocket, cold-start budget, execution guard
│   ├── gearex-feedback.js        # Accessible notifications and guided scroll highlights
│   ├── gearex-feedback.css       # Responsive feedback visual styles
│   ├── account-ui.css            # Personalized animated guest/account dashboard
│   ├── gearex-account-data.js    # Normalized, conflict-aware learning snapshots
│   ├── gearex-accounts.js        # Guest-first auth, sync and private profile photos
│   ├── supabase-config.js        # Public Supabase URL and publishable key (configured on production; configure separately for forks)
│   ├── lesson-guides.js          # 165 detailed, topic-specific beginner explanations
│   ├── gearex-engine.js          # Built-in teaching interpreter
│   ├── gearex-trace-ui.js        # Code Visualizer stack/heap interface
│   ├── gearex-features.js        # Assessments and certificates
│   ├── certificate-themes.css    # Seven language-specific certificate layouts
│   ├── lesson-assessments.js     # Five-question lesson completion tests
│   ├── data.js                   # C/C++ curriculum
│   ├── gearex-courses.js         # Foundation lessons for five additional tracks
│   ├── gearex-courses-advanced.js # Forty intermediate and advanced lessons
│   ├── challenges.js            # C/C++ practice
│   ├── projects.js              # C/C++ project briefs
│   └── readme/                  # Visualizer, learning journey and certificate illustrations
├── robots.txt                    # Search crawler guidance
├── sitemap.xml                   # Canonical production sitemap
├── docs/                          # Curriculum, setup and development notes
├── supabase/                      # RLS schema and secure deletion Edge Function
├── scripts/                       # Validation and unit tests
└── .github/workflows/            # CI validation
```

### Run the checks

```bash
node scripts/check-content.cjs
node --test scripts/test-tracer.cjs
node --test scripts/test-compiler.cjs
node --test scripts/test-accounts.cjs
node --test scripts/test-motion.cjs
node --test scripts/test-certificate-layout.cjs
node --test scripts/test-shell.cjs
node --test scripts/test-url-cleanup.cjs
node --test scripts/test-advanced-examples.cjs
```

Local browser checks for guest profiles, code saving and responsive layout are available through `scripts/test-account-browser.cjs` and the dedicated GitHub Actions browser workflow (Playwright required). The main validation workflow also runs certificate layout, navigation, clean-URL and motion regressions; separate workflows cover browser interaction, live compiler connectivity and the account-deletion endpoint.

GitHub Actions checks JavaScript syntax, curriculum integrity and visualizer behavior. GearEx remains a static website; the GitHub `main` branch is connected to Vercel for automatic deployments, and GitHub Pages remains an option.

## Progress, privacy and collaboration

**Guests:** appearance preference, progress, lesson scores, bookmarks, optional photos and drafts are stored in this device's **localStorage**. The dashboard supports Export/Import progress and saved programs. **Signed-in users (Supabase is configured on production; forks require setup):** learning snapshots and photos sync to private account records, protected by Supabase Row Level Security; email is managed by Supabase Auth. Browser code execution still sends source and program input to OnlineCompiler.io. No signup is needed. Users can remove profile photos and request secure account deletion using the project-owner-deployed Edge Function. See the in-site Privacy view.

Contributions that improve lesson quality, compiler reliability, tracing coverage, accessibility, testing and translations are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

---

<div align="center">
  <img src="assets/favicon.svg" width="42" height="42" alt="" />
  <p><strong>Created by Nittin Chughani</strong></p>
  <p>A Computer Science &amp; Engineering student building useful open-source tools that help people learn and solve everyday problems.</p>
  <sub>Made for people who learn by building · MIT License</sub>
</div>
