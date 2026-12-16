# Concept Atlas · LearnHarness 概念图谱

[English](README.md) · **简体中文** · [v0.6.1](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.6.1) · LearnHarness 0.8.0 起 / Plugin API v1

[插件安装包](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.1/Concept-Atlas.zip) · [离线交互演示](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.1/Atlas.html) · [源码](src/) · [此前发布的 v0.3.0](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.3.0)

插件列表、课堂右上角和面板标题统一显示 **Concept Atlas**。简介先英文后中文，图谱内部操作保留中文。

**本次更新** · 实线标记课堂已涉及的概念，虚线标记关联知识。正反例与场景映射集中在案例面板。首次打开图谱后，后续讲解自动生成本地摘要。增量审查只检查新增讲解和相邻关系，全局生成与更新检查当前课堂的完整图谱。两种模型请求均需手动确认。

## 两种模型为什么都用跳跃连接？

学完 U-Net 和 ResNet，很容易记住两者的名字，却忘了它们如何复用较早的特征。Concept Atlas 把同一个概念放在多条路径的交汇处。顺着标有「跨层特征拼接」和「残差相加」的箭头，能看到两种架构共用的思路和具体差别。Plan 的学习顺序、进度和测验结果都不参与构图。

![工业视觉示例的核心关系](docs/atlas-map.png)

## 安装和升级

**安装与升级** · 完全退出 LearnHarness，解压 **Concept-Atlas.zip**。首次安装将 **concept-atlas** 放入 Settings → Community plugins 指向的目录。macOS 默认目录为 `~/Library/Application Support/LearnHarness/data/plugins/`。从 0.3、0.5 或 0.6.0 升级时，先备份插件，只替换 **concept-atlas/dist/**，保留 **data/**。保留 0.6.0 的审查缓存。重启并启用插件，在课堂打开「Concept Atlas」，确认可见「增量审查」和「全局生成 / 更新」。需要回退时，退出应用后还原备份。

**Atlas.html** 可离线体验。可选配套[教学提示词 v0.2.0](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod/releases/tag/v0.2.0)。

## 如何探索

| 操作 | 看到的内容 |
| --- | --- |
| 核心关系 / 全部关系 | 切换精简视图与当前课堂已建立的全部关系。 |
| 悬停或按 Tab | 速览简介，并突出直接相连的概念和关系词。 |
| 点击节点 | 聚焦它的入边和出边，选择「延伸一层」或「延伸两层」继续探索。 |
| 点击 ＋ / − | 在原图展开或收起相邻概念，共享的节点仍会保留。 |
| 搜索 | 支持名称、部分别名、关系词和简介。按 Enter 聚焦首个结果。 |
| 返回、拖动、滚轮、双击空白 | 恢复上个视图、平移、缩放、适配画布。 |
| 关系来源 | 查看每条关系的来源，也可切回仅显示本地关系。 |

![聚焦跳跃连接](docs/atlas-junction.png)

## 图谱如何生成

本地构图读取当前课堂老师讲解中的带关系词的 Mermaid、部分明确的中文关系句，以及由关键词触发的内置知识。内置知识覆盖部分计算机视觉、优化、误差和业务能力概念，可补充课堂未逐字提到的关系。普通示例编号和无关系词的流程箭头会被过滤。复杂 Mermaid、隐含关系、图片内容及含糊表述可能遗漏或被错误匹配。「全部关系」指本次构图收录的集合，不能保证穷尽整个学科。

在其他学科中，可让老师画有明确关系词的图，或配合[图形教学提示词](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod)。下例的两条路径汇入同一个概念。注释可选，编号只在这张课堂图中有效。

```mermaid
flowchart TD
  A["U-Net"] -->|跨层特征拼接| B["跳跃连接"]
  C["ResNet"] -->|残差相加| B
  B -->|U-Net 中使用| D["通道拼接"]
  B -->|ResNet 中使用| E["逐元素相加"]
  %% atlas B: 较早的特征绕过中间层，直接参与后面的计算。
```

## 案例和审查

主图用实线和实心点标记已学习的概念，用虚线和空心点标记关联知识。已学习表示概念在课堂讲解中出现过，不等于已掌握。点「例」查看正例和反例，点「查看映射」把同一情境下的不同概念放在一起。搜索也能找到案例。打开「关系来源」可以按类型查看箭头、对照讲解和检查改写记录。

| 操作 | 范围 | 模型请求 |
| --- | --- | --- |
| 打开图谱、老师完成一轮讲解 | 本地提取、规则检查和逐段摘要缓存 | 无 |
| 增量审查 | 首次检查已有讲解，此后只发新增摘要及相邻关系 | 有新增且确认后发送一次 |
| 全局生成 / 更新 | 当前课堂所有段落的压缩摘要和图谱关系，包括跨主题联系 | 每次手动确认后发送一次 |

首次打开某课堂图谱后，插件会在该课堂后续回合保存时更新本地摘要。摘要和模型结果位于插件 **data** 目录，删除对应的 .digest.json 可停止该课的后台摘要更新，重新打开图谱会恢复。模型结果按课堂与模型隔离。增补讲解可沿用旧结果，修改或删除已审查的讲解会使旧结果失效。全局审查按当前图谱修订，允许移除错误关系。切换到本地视图可查看未应用模型修改的图。

模型调用独立于教学对话。确认前可见模型及资料字符数，字符数不等于 token 数。只发送老师讲解的摘要和图谱资料，老师引用的文字可能包含在内。原始作答、思考块、工具调用和 Plan 不单独发送。摘要可能遗漏细节，超过 54,000 字符时先缩短每段摘要，仍超限则不发送。模型引用会核对讲解编号和术语，不能保证语义准确，也不联网查证。离线演示可切换工业视觉与业务能力示例，审查按钮仅预览本地摘要。

## 给课堂图添加信息

在同一 Mermaid 图内按需写以下注释。类型支持分类、组成、实现、依赖、输入输出、因果、目的、对比和应用。案例名相同的内容放入同一映射。

```mermaid
graph TD
  A["业务能力"] -->|服务于| B["业务结果"]
  %% atlas-type A B | 目的
  %% atlas-related B
  %% atlas-case A | 正例 | 门店补货 | 补货决策 | 根据需求和库存决定补货量。
  %% atlas-case A | 反例 | 门店补货 | 发送库存表 | 一次操作无法证明决策能力。
```

若本机两个源码仓库相邻，且已安装旧版插件并启用两份提示词，完全退出 LearnHarness 后双击 **Update-LearnHarness.command**。它会备份并替换三个插件文件和规划、教学两份提示词，保留 data、设置及其余提示词。该脚本仅适合 macOS 默认目录，不在通用插件压缩包内。

## 本地验证

在仓库根目录运行 `python3 build.py` 生成安装包、演示和校验文件，再用 Node.js 24 运行 `node test.cjs`。测试使用模拟界面和模拟模型，覆盖 Plan 隔离、跨图合并、布局、展开、搜索、速览、发送确认与缓存。见[第三方许可](src/vendor/NOTICE.txt)。

本项目是 [LearnHarness](https://github.com/amosblomqvist/learnharness) 独立社区插件。示例参考 [ResNet](https://arxiv.org/abs/1512.03385)、[U-Net](https://arxiv.org/abs/1505.04597)、[PatchCore](https://arxiv.org/abs/2106.08265) 和 [PaDiM](https://arxiv.org/abs/2011.08785)。
