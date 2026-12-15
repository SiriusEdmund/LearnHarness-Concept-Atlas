# Concept Atlas · LearnHarness 概念图谱

[English](README.md) · **简体中文** · v0.5.0 开发版 · LearnHarness 0.8.0 起 / Plugin API v1

[插件安装包](Concept-Atlas.zip) · [离线交互演示](Atlas.html) · [源码](src/) · [此前发布的 v0.3.0](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.3.0)

## 两种模型为什么都用跳跃连接？

学完 U-Net 和 ResNet，很容易记住两者的名字，却忘了它们如何复用较早的特征。Concept Atlas 把同一个概念放在多条路径的交汇处。顺着标有「跨层特征拼接」和「残差相加」的箭头，能看到两种架构共用的思路和具体差别。Plan 的学习顺序、进度和测验结果都不参与构图。

![工业视觉示例的核心关系](docs/atlas-map.png)

## 安装和升级

1. 下载本版本的 **Concept-Atlas.zip**。若下载了整个仓库，先解压，再取出其中的 **concept-atlas** 文件夹。**Atlas.html** 是独立演示，可直接在浏览器打开。
2. 在 LearnHarness 的 **Settings → Community plugins** 打开社区插件目录。插件以本地可信代码运行，启用前请检查源码。
3. 把 **concept-atlas** 放入插件目录，确保 **concept-atlas/dist/** 下有 **manifest.json**、**main.js**、**backend.cjs**。升级前备份旧版，只替换 **dist**，保留同级 **data**。无需安装 npm 依赖。
4. 首次安装时刷新列表并启用 Concept Atlas。升级后完全退出并重新启动 LearnHarness。在教学会话右上角或折叠菜单打开「知识关联」。重新打开即可读取后续讲解。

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

## 可选的模型提炼与隐私

打开图谱不会发起模型请求。点击「提炼关系」后，界面会先显示当前课堂模型与文本长度。只有确认发送，插件才会通过 LearnHarness 把已保存的老师讲解文本交给该模型，可能消耗额度。原始作答、思考块、工具调用和 Plan 记录不单独发送，老师在讲解中引用的文字仍会包含在内。超过 54,000 字符会截取开头和结尾。

提炼结果按课堂缓存在本机插件的 **data** 文件夹，只有讲解文本和模型匹配时才会自动复用。请核对模型提炼结果。切回本地关系不会删除缓存。插件不修改教学记录或系统提示词。离线演示只含示例数据，无模型调用。

## 本地验证

在仓库根目录运行 `python3 build.py` 生成安装包、演示和校验文件，再用 Node.js 24 运行 `node test.cjs`。测试使用模拟界面和模拟模型，覆盖 Plan 隔离、跨图合并、布局、展开、搜索、速览、发送确认与缓存。见[第三方许可](src/vendor/NOTICE.txt)。

本项目是 [LearnHarness](https://github.com/amosblomqvist/learnharness) 独立社区插件。示例参考 [ResNet](https://arxiv.org/abs/1512.03385)、[U-Net](https://arxiv.org/abs/1505.04597)、[PatchCore](https://arxiv.org/abs/2106.08265) 和 [PaDiM](https://arxiv.org/abs/2011.08785)。
