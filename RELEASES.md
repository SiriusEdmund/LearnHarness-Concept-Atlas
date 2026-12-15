# Concept Atlas v0.5.0

Explore a lesson on a collapsible graph. Search matches names, aliases, predicates and descriptions. Hover or use Tab to recall a concept without leaving the map. Expand or collapse neighbours by one or two hops while keeping nodes reachable through other open paths, step back through earlier views, and switch between the core view, the full view and local-only relationships.

**What's new against 0.3.0** — Search now covers aliases, predicates and descriptions. Expansion keeps shared paths instead of dropping connected nodes. A back stack, fit-to-canvas and source inspection were added. Optional **提炼关系** sends saved teacher text to the session model only after you confirm, with a per-session cache; local extraction remains the default. The package now ships `backend.cjs`, a reproducible `build.py`, and a larger simulated test suite.

**Install** — Use Concept-Atlas.zip with LearnHarness 0.8.0 (Plugin API v1). Extract it into the directory shown under Settings → Community plugins. Check that concept-atlas/dist/ contains manifest.json, main.js and backend.cjs, refresh and enable. Upgrading: back up the old version, replace dist only and keep its sibling data folder. No npm installation is required. For a standalone preview, download Atlas.html and open it in a browser.

**Limits** — The UI is in Chinese. The plugin reads the current session only. Older lessons may lack definitions. Local extraction reads labeled Mermaid edges, a limited set of direct Chinese statements and keyword-triggered curated links, so complex diagrams, implicit relations and images may be missed. The offline demo has no model connection. Simulated DOM tests cover search, layout, expansion, confirmation and cache handling. Full in-app validation is pending.

## 中文说明

在可折叠的二维图中探索课堂关系。搜索支持名称、别名、关系词和简介；悬停或按 Tab 可速览概念并突出直接相连的关系。可按一层或两层展开、收起相邻概念，其他通路可达的节点仍会保留；支持返回上个视图、平移缩放与适配画布，也能在「核心关系」「全部关系」「仅本地关系」之间切换。

相对 0.3.0 的变化：搜索覆盖别名、关系词和简介；展开时保留共享路径；新增返回栈、适配画布和关系来源查看。可选的「提炼关系」只有在你确认后才会把讲解文本发送给课堂模型，并按会话缓存；默认仍在本地构图。安装包新增 `backend.cjs`，并提供可复现的 `build.py` 与更完整的模拟测试。

下载 Concept-Atlas.zip，解压到 LearnHarness 0.8.0 的 Settings → Community plugins 所示目录，确认 concept-atlas/dist/ 下有 manifest.json、main.js、backend.cjs，刷新并启用。升级前备份旧版，只替换 dist，保留同级 data 目录，无需安装 npm 依赖。仅体验时下载 Atlas.html 并用浏览器打开。

插件只读取当前会话，历史课程可能缺少定义。本地构图读取带关系词的 Mermaid、部分明确的中文关系句和关键词触发的内置知识，复杂图表、隐含关系和图片可能遗漏。离线演示不连接模型。搜索、布局、展开、确认与缓存已通过模拟界面测试，尚未完成宿主应用实测。