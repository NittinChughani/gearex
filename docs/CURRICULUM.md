# GearEx — Curriculum

The course currently has **165 lessons** (31 C, 36 C++, 20 Python, 19 JavaScript, 20 Java, 20 C#, 19 SQL), **147 quiz questions**, **138 C/C++ challenges** and **12 C/C++ mini-projects**. You can filter lessons by language, bookmark an item and complete its required five-question assessment (at least 4/5 correct).

## C learning track (25 lessons)

1. Your First C Program
2. Variables & Data Types
3. If, Else & Decisions
4. Loops in C
5. Functions in C
6. Arrays & Indexing
7. Operators and Expressions
8. Reading User Input
9. Switch Statements
10. Nested Loops
11. Strings and Character Arrays
12. Pointers and Addresses
13. Structures
14. Recursion
15. Dynamic Memory
16. File Input and Output
17. Enums and typedef
18. Bitwise Operations
19. Binary Search
20. Bubble Sort
21. Macros and Headers
22. Linked Lists
23. Error Checking
24. 2D Arrays
25. Scope and Storage

## C++ learning track (26 lessons)

1. Your First C++ Program
2. Input & Variables
3. Loops in C++
4. Vectors & Collections
5. Functions & References
6. Classes & Objects
7. Decisions in C++
8. std::string
9. std::array
10. References and Pointers
11. Constructors
12. Inheritance
13. Runtime Polymorphism
14. Function Templates
15. STL Algorithms
16. Maps and Dictionaries
17. Sets and Unique Values
18. Lambda Expressions
19. Exceptions and Error Handling
20. File Streams
21. Smart Pointers and RAII
22. Iterators
23. Namespaces
24. Const Correctness
25. Move Semantics
26. Mini Project: Student Grades

## Practice tracks

The challenge library covers basics, conditionals, loops, numbers, bitwise operations, strings, arrays and more advanced algorithms. Each of the **69 problem types** has a C version and a C++ version with sample cases, a hint and a reference solution. Difficulty can be filtered (Easy / Medium / Hard).

Sample compilation checks only the **first** test case via a remote compiler. A sample pass is not a complete proof of correctness.

## Project progression

C: Calculator → Gradebook → Contact Book → Inventory Manager → Notes File Manager → Library Management System.

C++: Task List CLI → Bank Account Simulator → Digital Library → Terminal Quiz Engine → Expense Tracker → Text Adventure Engine.

Suggested method: read a lesson, predict the example output, run it, solve a related challenge, and finally build a mini-project.

## New GearEx learning tracks

The five additional tracks started with eight foundation lessons each. Each lesson includes an introduction, core syntax, runnable example, key points, walkthrough and a practice task.

- **Python:** Hello World, variables, conditions, loops, functions, lists, dictionaries, classes.
- **JavaScript:** Hello World, let/const, conditions, loops, functions, arrays, objects, async/await.
- **Java:** Hello World, data types, branches, loops, methods, arrays, objects, inheritance.
- **C#:** Hello World, data types, branches, loops, methods, arrays, properties, LINQ.
- **SQL:** SELECT, WHERE, ORDER BY, aggregates, GROUP BY, JOIN, CREATE/INSERT, UPDATE.

### Assessment and awards

Complete each lesson's five-question check (minimum 4/5), finish every core lesson in the track, and pass the final assessment with at least 70%. Your certificate lists best lesson scores weighted to 70 marks and final assessment weighted to 30, for a total out of 100. Recipient name is confirmed once in this browser. Records are local and optionally synchronized to signed-in accounts and are not independently verified or accredited.


## Expanded courses and certificates

Before the optional advanced extensions, Python, JavaScript, Java, C#, and SQL had 16 core lessons each, including practical intermediate and advanced concepts. Each new lesson has a runnable example, predicted output, an exercise, a four-part teaching guide and five automatically generated lesson-check questions. The five new course tracks use their existing lesson IDs unchanged and append new IDs `*-gearex-9` through `*-gearex-16`. The certificate requirement remains all verified core lesson checks in a track plus at least 70% on its final assessment. Certificates retain the original GearEx logo and share a common credible score record, while each language has its own understated visual theme.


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

**Execution scope:** the real online Compiler sends source to the language runtime; the local Code Visualizer is a bounded teaching interpreter, with a bounded C++ template interpreter, not a general compiler, generic type checker or native debugger. Ten C++ template and exception extension examples now support local visualization; other advanced extensions use the real Compiler. Explicit unsupported constructs produce a coverage diagnostic instead of a misleading trace. C++20 concepts need a compiler configured for C++20 or newer; Python type hints and JavaScript dynamic functions are not C++ templates, and SQLite has no general SQL try/catch. Provider availability and actual supported standard flags remain external dependencies.

### C extensions (6)

- Error codes and output parameters
- errno and checked conversions
- C11 _Generic selection
- Generic macros and evaluation hazards
- Generic callbacks and void pointers
- Nonlocal control flow and cleanup

### CPP extensions (10)

- Template deduction and overloads
- Class templates and member functions
- Non-type and default template parameters
- Full and partial specialization
- Variadic templates and fold expressions
- C++20 concepts and constrained templates
- Custom exceptions and handler order
- Exception propagation and rethrowing
- RAII and stack unwinding
- noexcept and exception safety guarantees

### PY extensions (4)

- try, except, else and finally
- Custom exceptions, chaining and re-raising
- Generic functions with TypeVar
- Generic classes and bounded type variables

### JS extensions (3)

- Error subclasses and finally
- Asynchronous exceptions and Promise rejection
- Reusable JavaScript functions and template literals

### JAVA extensions (4)

- Generic classes, methods and bounds
- Wildcards, variance and type erasure
- Checked, unchecked and custom exceptions
- Try-with-resources and exception chaining

### CS extensions (4)

- Generic classes and methods in C#
- Generic constraints and variance
- Custom exceptions, filters and rethrow
- using, disposal and asynchronous exceptions

### SQL extensions (3)

- SQLite transactions and rollback
- SQLite constraints and conflict policies
- Reusable SQL queries and bound parameters

### C/C++ preprocessor, exceptions and standard-library models

The visualizer now performs bounded single-file preprocessing for object-like and named function-like macros, `#undef`, `#if` / `#ifdef` / `#ifndef` / `#elif` / `#else` / `#endif`, and `#pragma once`. Active directives and expansions appear as trace steps with original source lines. Literal system includes are recognized; the browser does not read native headers, user files or compiler-defined macros. Token pasting, stringification, variadic macros, arbitrary pragmas and full preprocessor arithmetic are outside this subset.

The typed C++ trace models scalar and selected standard exception values, `try` / typed `catch` / `catch (...)`, rethrowing, public inherited exception constructors, scope destruction and unwinding, and non-throwing function violations. It also models `std::is_integral`, `is_floating_point`, `is_same`, `is_arithmetic`, `is_pointer` and their `_v` forms, `if constexpr`, simple `static_assert`, scalar vector/array construction, indexing, size, push/pop, range loops, front/back and modeled begin/end sorting, plus scalar `std::min`, `max`, `swap`. These are teaching models of selected library APIs, not full native header implementations, STL allocators, compiler metaprogramming or a general debugger. Unsupported behavior is diagnosed; use the real Compiler for full native execution. Ten advanced C++ lesson examples now have visualization buttons; course totals and certificate eligibility are unchanged.

### C++ template tracing

The Code Visualizer now executes a bounded C++ template subset locally: scalar function template deduction, explicit arguments, simple overload resolution, explicit function specialization, scalar reference parameters and while loops, basic class templates with scalar fields and constructors, default and non-type integer parameters, exact and pointer-pattern class specializations, arithmetic parameter-pack folds, and `std::integral` / `std::floating_point` constraints. The seven template lesson examples are tested against native C++20 output. The stack shows concrete template bindings, arguments, returns and modeled object values, not actual machine memory addresses. No source is evaluated with JavaScript eval or sent to a remote compiler for tracing. Unsupported constructs still report a coverage or semantic diagnostic; this is not a general C++ compiler/debugger. General C++ exception semantics, arbitrary templates, inheritance, complex overload ranking, full STL internals and other language features remain outside the supported trace subset. Use Compiler for these programs.
