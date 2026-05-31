# Changelog

## v0.6.1

- 适配新版 115 页面（React SPA），移除旧版 iframe 依赖。
- 改为基于 `webapi.115.com/files` 的 fetch/xhr 拦截建立文件缓存。
- 新版工具栏注入与导出菜单重构，支持 Aria2 RPC、文本导出、批量打开、设置。
- 小文件下载流程改为 `files/download?dl=1&pickcode=...` -> `file_url_302` -> 最终 `file_url`。
- 页面注入与脚本路径逻辑修复（支持源码路径与构建路径）。
- 修复多处乱码提示文案（Aria2 测试、toast 等）。
- 构建链兼容修复（新增 `gulpfile.js`，兼容当前 Node 环境常见 ESM/CJS 问题）。

