# Concept Atlas v0.6.1

[Download / 下载安装包](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.1/Concept-Atlas.zip) · [SHA256SUMS](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.1/SHA256SUMS)

## English

Map lesson concepts, explore examples and review links on demand. The plugin list, lesson toolbar and map now use **Concept Atlas**, with an English-first bilingual description and SiriusEdmund as the author. Map controls remain in Chinese. Local summaries and the two optional review modes are unchanged.

Quit LearnHarness and unzip **Concept-Atlas.zip**. For a new installation, copy **concept-atlas** to the folder shown in Settings → Community plugins. For upgrades, back up the current plugin and replace only **concept-atlas/dist/**. Keep **data/**. Restart, enable the plugin and look for **Concept Atlas** in the teaching toolbar. **Atlas.html** is an offline demo. [Installation guide](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/blob/v0.6.1/README.md)

## 中文说明

梳理课堂概念，查看正反例，按需审查知识关联。插件列表、课堂右上角和图谱标题统一显示 **Concept Atlas**，简介先英文后中文，作者为 SiriusEdmund。图谱内部操作保留中文。本地摘要、增量审查和全局生成逻辑不变。

完全退出 LearnHarness，解压 **Concept-Atlas.zip**。首次安装时将 **concept-atlas** 放入 Settings → Community plugins 指向的目录。升级时先备份插件，仅替换 **concept-atlas/dist/**，保留 **data/** 和已有审查结果。重启并启用后，在课堂右上角查找 **Concept Atlas**。**Atlas.html** 可离线预览。[安装说明](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/blob/v0.6.1/README.zh-CN.md)

<!-- history -->

# Concept Atlas v0.6.0

[Download / 下载安装包](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.0/Concept-Atlas.zip) · [SHA256SUMS](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.0/SHA256SUMS)

## English

**What changed** · The map now distinguishes concepts encountered in class from related knowledge. Examples and counterexamples open in a separate panel. Saved turns refresh local summaries after the first map visit. Incremental review checks new material and nearby links. Global review checks the entire session. Each model request needs confirmation.

**Install or upgrade** · Quit LearnHarness. Unzip **Concept-Atlas.zip**. For a new install, copy **concept-atlas** into the folder shown in Settings → Community plugins. On macOS the default is `~/Library/Application Support/LearnHarness/data/plugins/`. For an upgrade from 0.3 or 0.5, back up the plugin and replace only **concept-atlas/dist/**. Keep **data/**. The new review cache starts fresh. Restart, enable Concept Atlas and open **知识关联** in a lesson. Check for both review buttons. To revert, quit and restore the backed-up plugin.

**Atlas.html** is an offline preview. The companion [teaching prompts v0.2.0](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod/releases/tag/v0.2.0) are optional.

## 中文说明

**本次更新** · 实线标记课堂已涉及的概念，虚线标记关联知识。正反例与场景映射集中在案例面板。首次打开图谱后，后续讲解自动生成本地摘要。增量审查只检查新增讲解和相邻关系，全局生成与更新检查当前课堂的完整图谱。两种模型请求均需手动确认。

**安装与升级** · 完全退出 LearnHarness，解压 **Concept-Atlas.zip**。首次安装将 **concept-atlas** 放入 Settings → Community plugins 指向的目录。macOS 默认目录为 `~/Library/Application Support/LearnHarness/data/plugins/`。从 0.3 或 0.5 升级时，先备份插件，只替换 **concept-atlas/dist/**，保留 **data/**。新版审查缓存从头建立。重启并启用插件，在课堂打开「知识关联」，确认可见「增量审查」和「全局生成 / 更新」。需要回退时，退出应用后还原备份。

**Atlas.html** 可离线体验。可选配套[教学提示词 v0.2.0](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod/releases/tag/v0.2.0)。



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