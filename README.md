# { Algorithm Studios }

English · [简体中文](README.zh-CN.md)

A bilingual, interactive algorithm laboratory built with Next.js, React, Motion and shadcn/ui components. The General Algorithms experiments use interactive diagrams, worked examples and runnable Python programs. Section numbers link 135 topics to related reading in the fourth edition of *Introduction to Algorithms*. The three AI modules contain 36 bilingual experiments, each with a demo, explanation, LaTeX formula, time complexity and runnable Python. [Machine Learning](https://algorithm-mauve.vercel.app/machine-learning?lang=en) · [Deep Learning](https://algorithm-mauve.vercel.app/deep-learning?lang=en) · [Reinforcement Learning](https://algorithm-mauve.vercel.app/reinforcement-learning?lang=en)

[![Algorithm Studios homepage with animated icons for General Algorithm, Machine Learning, Deep Learning and Reinforcement Learning](docs/images/homepage.png)](https://algorithm-mauve.vercel.app/?lang=en)

## Run locally

Use Node.js 22 or later and Python 3.9 or later.

```sh
npm ci
npm run dev
```

Open `/general` to browse the chapter index. Try `/general/2.1?lang=en#demo` for insertion sort. The same experiment supports `#explanation`, `#formula` and `#code`.

## Build and verify

```sh
npm run build
npm start
```

Development and production builds first run `python3 scripts/compile_courses.py`. It checks all section numbers, executes each standalone Python example, captures its output and checks every animation frame against a second execution. Python runs at build time. The browser replays the resulting steps and never executes user-supplied code.

The bilingual experiments in `curriculum/*.lab` each contain a section identifier, titles, explanation, formula, symbol definitions and a Python program. After changing an experiment while the dev server is running, run the compiler again to regenerate the local traces.

## Publish the website

After `npm run build`, deploy the contents of `.next/standalone/` as the Node service and start it with `node server.js`. The build includes the browser assets in that directory. Historical study materials are available in the repository’s `archive/` directory. Point any static asset hosting at the built assets only.

## Further reading

Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein. *Introduction to Algorithms*, 4th ed. MIT Press, 2022. [Publisher’s book page](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/).
