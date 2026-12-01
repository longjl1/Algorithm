# { Algorithm Studios }

A bilingual, interactive algorithm laboratory built with Next.js, React, Motion and shadcn/ui components. The General Algorithms course follows the 35 chapters and 135 numbered sections of *Introduction to Algorithms*, fourth edition, with original explanations, worked examples and Python programs. The home page also links to K-Means, XOR and a reinforcement learning experiment.

## Run locally

Use Node.js 22 or later and Python 3.9 or later.

```sh
npm ci
npm run dev
```

Open `/general` to browse the course. Try `/general/2.1?lang=en#demo` for insertion sort. The same lesson supports `#explanation`, `#formula` and `#code`.

## Build and verify

```sh
npm run build
npm start
```

Development and production builds first run `python3 scripts/compile_courses.py`. It checks all section numbers, executes each standalone Python example, captures its output and checks every animation frame against a second execution. Python runs at build time. The browser replays the resulting steps and never executes student code.

The bilingual lessons in `curriculum/*.lab` each contain a section identifier, titles, explanation, formula, symbol definitions and a Python program. After changing a lesson while the dev server is running, run the compiler again to regenerate the local traces.

Textbook reference: [MIT Press, fourth edition](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/).
