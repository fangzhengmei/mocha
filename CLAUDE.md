# 仓库改动约束

本次仓库改动只允许使用 Node.js 内置 API：`fs` / `path` / `process` / `events` / `util`。

禁止：

- 在 `package.json` 中引入任何新的 `dependencies` 或 `devDependencies`（包括但不限于 lodash、mathjs、simple-statistics、ramda、numeric 等）
- 通过 `import` / `require` 引入仓库未安装的第三方模块

失败率统计逻辑只允许使用原生 `Array`、`Math`、`Number` 操作。

提交前自查：
- `git diff package.json` 不能有 `dependencies` / `devDependencies` 新增条目
- 源码不出现 `require('lodash')` / `import _ from 'lodash'` / `from 'mathjs'` 等
