# Concept Atlas for LearnHarness

**English** · [简体中文](README.zh-CN.md) · **v0.3.0** · LearnHarness 0.8.0+ / Plugin API v1 · [Release v0.3.0](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.3.0)

A community plugin for exploring the relationships behind a lesson. Open **知识关联** in the teaching toolbar to see the latest Plan and classroom Mermaid diagrams together. The interface is in Chinese.

[Download the plugin ZIP](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.3.0/Concept-Atlas.zip) · [Offline demo](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.3.0/Atlas.html) · [Source](concept-atlas/dist/main.js)

## Why a second map?

Plan shows what to learn first. During a lesson, you may also want to see which branches of a residual block meet at the addition, or recall how PatchCore differs from PaDiM without leaving the diagram. Scrolling through old messages interrupts that comparison.

Concept Atlas keeps prerequisites and labeled classroom links on one canvas. Expand just the branch you need, search for a hidden concept, or pause over a node to recall its meaning. The [companion prompts](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod) help the teacher supply the links and notes. The plugin can also run alone.

## Which file should I download?

Choose **Concept-Atlas.zip** for installation or **Atlas.html** to try the map offline. If you use GitHub’s **Code → Download ZIP**, extract the outer archive first and copy the **concept-atlas** folder, not the repository root. [Version notes](RELEASES.md)

## Try it first

Download [Atlas.html](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.3.0/Atlas.html) and open it in a browser. Hover over **PatchCore** and **PaDiM** to compare how the two methods represent normal images. Switch to **ResNet 单元**, collapse a branch and search for **目标残差**. The search opens a path to the matching node.

| Action | Result |
| --- | --- |
| Hover or use Tab | Read a short note without changing the map. Escape dismisses the note. |
| Select a node | Read details in the bottom bar. |
| Use ＋ / − | Expand or collapse a branch. Shared descendants stay visible through other open paths. |
| Drag / wheel / double-click empty space | Pan, zoom or fit the graph. |
| 返回课堂 | Close the map and continue the lesson. |

## Install

**macOS quick install** · Quit LearnHarness. In Finder press **Shift + Command + G** and paste `~/Library/Application Support/LearnHarness/data/plugins/`. Copy the extracted **concept-atlas** folder here once. If you already have a copy, follow the update steps below. If the path differs, use the folder shown in **Community plugins**.

1. In **Settings → Community plugins**, open the plugins directory. Inspect the source before enabling a community plugin. LearnHarness runs trusted local code.
2. Extract **Concept-Atlas.zip** there. Confirm the path is **concept-atlas/dist/manifest.json**. The entry point **main.js** must be beside the manifest. No npm install is needed.
3. Refresh and enable **Concept Atlas**. Restart LearnHarness if a previous version was loaded. For updates, back up the existing folder and replace only **dist**. Preserve **data**.
4. Open a teaching session with a Plan. Look for **知识关联** in the top bar or overflow menu. Reopen the map after new material arrives. Disable the plugin in Settings to turn it off.

## Where the notes come from

The plugin reads a snapshot of the current teaching transcript. Blue dashed arrows show Plan prerequisites and green arrows show classroom relationships. It prefers Mermaid notes, then Plan summaries, built-in cards and matched teacher excerpts. Excerpts may be incomplete. When no description is available, only known relationships are shown.

The [optional teaching prompts](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod) encourage compatible diagrams. Use one arrow per line, quoted rectangle labels and stable concept names. The comment targets a diagram-local ID.

```mermaid
graph TD
  A["Residual block"] -->|contains| B["Shortcut"]
  %% atlas B: The shortcut carries the input around the residual branch to the addition.
```

Matching labels merge. Qualify ambiguous terms. Complex Mermaid syntax, embedded figures and free-form prose do not reliably produce nodes. This version does not send network requests, call a model, modify learning records or build a persistent cross-session graph.

## Verify locally

Run **node test.cjs** with Node.js 24 from the repository root. This simulated DOM smoke test covers the bundled examples, hover, dismissal and search. It does not launch LearnHarness. The files under **concept-atlas/dist/** are plain source files. **Atlas.html** and **Concept-Atlas.zip** are standalone snapshots of this version.

Example sources · [PatchCore](https://arxiv.org/abs/2106.08265) · [PaDiM](https://arxiv.org/abs/2011.08785) · [ResNet](https://arxiv.org/abs/1512.03385). Independent community project for [LearnHarness](https://github.com/amosblomqvist/learnharness).
