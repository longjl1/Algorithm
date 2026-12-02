# { Algorithm Studios }

[English](README.md) · 简体中文

Algorithm Studios 是一个支持中英文的交互式算法实验室，使用 Next.js、React、Motion 和 shadcn/ui 构建。在通用算法模块里，你可以逐步播放演示，对照同一组输入理解算法、公式和 Python 代码。135 个小节沿用《算法导论》第 4 版的编号，方便查找对应的延伸阅读。三个 AI 模块各有 12 个中英文实验，均提供演示、讲解、LaTeX 公式、时间复杂度和可运行的 Python。[机器学习](https://algorithm-mauve.vercel.app/machine-learning?lang=zh) · [深度学习](https://algorithm-mauve.vercel.app/deep-learning?lang=zh) · [强化学习](https://algorithm-mauve.vercel.app/reinforcement-learning?lang=zh)

[![Algorithm Studios 主页，展示通用算法、机器学习、深度学习和强化学习四个实验入口](docs/images/homepage.png)](https://algorithm-mauve.vercel.app/?lang=zh)

## 本地运行

需要 Node.js 22 或更高版本，以及 Python 3.9 或更高版本。在项目根目录执行以下命令即可启动实验室。

```sh
npm ci
npm run dev
```

打开 `http://localhost:3000/general?lang=zh` 浏览章节目录。以插入排序为例，进入 `/general/2.1?lang=zh#demo`，点击「插入 4」，就能看到 7 和 5 依次让位。每个实验都支持用 `#demo`、`#explanation`、`#formula` 和 `#code` 直接跳到演示、算法讲解、公式和代码。[在线体验插入排序](https://algorithm-mauve.vercel.app/general/2.1?lang=zh#demo)

## 构建与验证

```sh
npm run build
node .next/standalone/server.js
```

启动开发服务和执行生产构建时，项目都会先运行 `python3 scripts/compile_courses.py`。脚本检查章节编号，执行每个 Python 示例并记录演示步骤，再独立运行一次，对照输出验证每一帧。浏览器播放构建时生成的步骤。

实验内容位于 `curriculum/*.lab`，包含节号、中英文标题与讲解、公式、符号说明和 Python 示例。开发服务运行期间修改实验后，可以再运行一次 `python3 scripts/compile_courses.py` 生成新的演示数据。

## 部署网站

运行 `npm run build` 后，将 `.next/standalone/` 的完整内容部署到 Node.js 服务器，并在该目录运行 `node server.js`。构建脚本会将浏览器所需的静态资源一并复制进去。历史学习资料位于仓库的 `archive/` 目录，发布网站时只需部署构建产物。

## 延伸阅读

Thomas H. Cormen、Charles E. Leiserson、Ronald L. Rivest、Clifford Stein 著，《算法导论》（*Introduction to Algorithms*）第 4 版，MIT Press，2022 年。[出版社书目](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/)
