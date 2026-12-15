# Concept Atlas · LearnHarness 知识关联插件

[English](README.md) · **简体中文** · **v0.3.0** · LearnHarness 0.8.0 起 / Plugin API v1 · [查看正式版 v0.3.0](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.3.0)

在教学页右上角打开「知识关联」，把当前课程的 Plan 和课堂 Mermaid 图放在一张二维画布上。忘了某个概念时，悬停即可回忆，不必离开当前知识路径。

[下载插件 ZIP](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.3.0/Concept-Atlas.zip) · [离线演示](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.3.0/Atlas.html) · [查看源码](concept-atlas/dist/main.js)

## 为什么有了 Plan 还需要这张图？

Plan 告诉你先学什么。学到残差块时，你可能更想知道两条分支在哪里汇合。比较 PatchCore 和 PaDiM 时，可能只想回忆其中一个方法保存了什么。切出去搜索或翻找旧消息，很容易打断刚才的思路。

Concept Atlas 把前置依赖和课堂里讲过的关系放在同一张画布上。需要细节时展开分支，忘记术语时悬停速览，找不到节点时直接搜索。[配套提示词](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod)能帮助老师补充关系和注释，插件也可单独使用。

## 下载哪个文件？

安装插件请下载 **Concept-Atlas.zip**，只想体验请下载 **Atlas.html**。如果使用 GitHub 的 **Code → Download ZIP**，先解压外层仓库包，只复制里面的 **concept-atlas** 文件夹。详见[版本说明](RELEASES.md)。

## 先试一试

下载 [Atlas.html](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.3.0/Atlas.html)，在浏览器中打开。依次悬停在 **PatchCore** 和 **PaDiM** 上，比较两种方法怎样描述正常样本。切换到 **ResNet 单元**，收起一个分支，再搜索「目标残差」，观察地图如何展开通往该节点的路径。

| 操作 | 效果 |
| --- | --- |
| 鼠标悬停或用 Tab 聚焦 | 显示速览卡，保持画布位置。按 Esc 关闭卡片。 |
| 单击节点 | 在底栏阅读详情。 |
| 点击 ＋ / − | 展开或收起分支。其他路径仍能到达的共享节点会保留。 |
| 拖动空白处、滚轮、双击空白处 | 平移、缩放、适配画布。 |
| 返回课堂 | 关闭地图，继续学习。 |

## 安装与更新

**macOS 快速安装** · 退出 LearnHarness，在访达按 **Shift + Command + G**，粘贴 `~/Library/Application Support/LearnHarness/data/plugins/`，将解压出的 **concept-atlas** 文件夹整个放进去，只保留一层同名目录。已有旧版请按下方步骤更新。若路径不同，以 **Community plugins** 显示的目录为准。

1. 在 **Settings → Community plugins** 中打开插件目录。社区插件以本地可信代码运行，启用前请审阅源码。
2. 将 **Concept-Atlas.zip** 解压到插件目录。确认路径为 **concept-atlas/dist/manifest.json**，同级有 **main.js**。无需安装 npm 依赖。
3. 刷新列表并启用 **Concept Atlas**。如果已加载旧版本，请重启 LearnHarness。更新前备份原目录，只替换 **dist**，保留 **data**。
4. 进入已有 Plan 的教学会话，在右上角或折叠菜单中找到「知识关联」。新讲解到达后重新打开地图即可刷新。可在设置中停用插件。

## 速览内容从哪里来

蓝色虚线表示 Plan 前置依赖，绿色实线表示课堂关系。插件按顺序尝试使用 Mermaid 注释、Plan 摘要、内置概念卡和老师的原文摘录。摘录可能不完整，没有可靠简介时仅提示已知关系。

可选用[配套教学提示词](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod)。手动制图时每行写一条箭头，使用带引号的矩形节点。注释中的 B 对应本图中的节点编号。

```mermaid
graph TD
  A["残差块"] -->|包含| B["捷径"]
  %% atlas B: 捷径把输入绕过残差分支，送到相加的位置。
```

同名概念会合并，有歧义时请加限定词。复杂 Mermaid 语法、图片和普通段落中的概念可能不会被提取。插件只读取当前教学记录的快照，不联网、不调用模型、不修改学习记录，也不会持久化跨会话知识图谱。

## 本地验证

在仓库根目录使用 Node.js 24 运行 **node test.cjs**。测试通过模拟界面检查示例图、悬停、关闭速览和搜索，不会启动 LearnHarness。**concept-atlas/dist/** 中是可直接阅读的源码，**Atlas.html** 和 **Concept-Atlas.zip** 是本版独立快照。

示例参考 [PatchCore](https://arxiv.org/abs/2106.08265)、[PaDiM](https://arxiv.org/abs/2011.08785) 和 [ResNet](https://arxiv.org/abs/1512.03385) 原论文。本项目为 [LearnHarness](https://github.com/amosblomqvist/learnharness) 独立社区插件。
