# Concept Atlas for LearnHarness

**English** · [简体中文](README.zh-CN.md) · [v0.6.1](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.6.1) · LearnHarness 0.8.0+ / Plugin API v1

[Plugin ZIP](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.1/Concept-Atlas.zip) · [Interactive offline example](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/download/v0.6.1/Atlas.html) · [Source](src/) · [Earlier v0.3.0 release](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.3.0)

The plugin list and lesson toolbar now show **Concept Atlas**. The description appears in English followed by Chinese. The map controls remain in Chinese.

**What changed** · The map now distinguishes concepts encountered in class from related knowledge. Examples and counterexamples open in a separate panel. Saved turns refresh local summaries after the first map visit. Incremental review checks new material and nearby links. Global review checks the entire session. Each model request needs confirmation.

## How do two architectures use the same idea?

U-Net and ResNet both use skip connections. One concatenates features across layers, the other adds a residual. Concept Atlas draws both arrows into one shared concept and labels each link with its meaning. The map is independent of Plan order, progress and quiz outcomes. The interface is in Chinese.

![Core relationships in a computer vision lesson](docs/atlas-map.png)

## Install or upgrade

**Install or upgrade** · Quit LearnHarness. Unzip **Concept-Atlas.zip**. For a new install, copy **concept-atlas** into the folder shown in Settings → Community plugins. On macOS the default is `~/Library/Application Support/LearnHarness/data/plugins/`. For an upgrade from 0.3, 0.5 or 0.6.0, back up the plugin and replace only **concept-atlas/dist/**. Keep **data/**. Version 0.6.0 review data stays available. Restart, enable Concept Atlas and open **Concept Atlas** in a lesson. Check for both review buttons. To revert, quit and restore the backed-up plugin.

**Atlas.html** is an offline preview. The companion [teaching prompts v0.2.0](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod/releases/tag/v0.2.0) are optional.

## Explore

| Action | Result |
| --- | --- |
| 核心关系 / 全部关系 | Switch between the core view and all relationships in the current graph. |
| Hover or Tab | Read a short definition and highlight immediate relationships. |
| Select a concept | Focus on incoming and outgoing links. Extend the view by one or two more hops. |
| ＋ / − | Expand or collapse neighbors while preserving nodes reachable by other open paths. |
| Search | Match names, known aliases, predicates and descriptions. Enter focuses the first result. |
| 返回, drag, wheel, double-click background | Restore the previous view, pan, zoom or fit. |
| 关系来源 | Inspect sources or switch back to local relationships only. |

![Focusing on skip connections](docs/atlas-junction.png)

## Building the graph

Local extraction reads labeled Mermaid edges and a limited set of direct Chinese statements in the teacher's explanations. Keywords can also activate curated links for computer vision, optimization, error and business capability concepts. These links may add context beyond what the teacher said. Example numbering and unlabeled procedural arrows are filtered. Complex diagrams, implicit relations and images may be missed. The full view includes the relationships that were built for this session. Coverage is not exhaustive.

For other subjects, ask for explicitly labeled links or use the optional [visual teaching prompts](https://github.com/SiriusEdmund/Learnharness-prompt-GraphicTeachingMethod). IDs are local to each figure. An optional comment supplies a hover note.

```mermaid
flowchart TD
  A["U-Net"] -->|concatenates features| B["Skip connection"]
  C["ResNet"] -->|adds a residual| B
  B -->|in U-Net| D["Channel concatenation"]
  B -->|in ResNet| E["Elementwise addition"]
  %% atlas B: Earlier features bypass intermediate layers to participate in a later operation.
```

## Cases, reviews and privacy

A solid dot marks a concept encountered in the lesson. Mastery is assessed separately. A hollow dot and dashed outline indicate related knowledge. Click a case badge to inspect examples and counterexamples, then **查看映射** to compare roles within one scenario. Search also matches cases. **关系来源** filters predicates by type, shows review decisions and links classroom evidence to the relevant teacher turn.

Opening a map builds it locally. From that point on, saved turns in that session refresh local summaries even with the map closed. Removing its .digest.json stops background updates until you reopen the map. The plugin stores summaries and review results under its **data** folder. Append-only changes preserve previous reviews. Editing reviewed turns invalidates them. Caches are scoped to the session and reviews also to the selected model.

**增量审查** reviews unreviewed summaries with nearby links. It sends nothing when up to date. **全局生成 / 更新** reviews the current session across topics, including the existing graph. Both require confirmation before a single request to the session model in an independent context. Check the model and character count before sending. Quoted material may survive summarization. Raw learner responses, thinking, tools and Plan are excluded. Long inputs are shortened across all turns, then blocked if still above 54,000 characters. Summaries can lose details. Reference checks match terms and turn numbers, without external verification. Switch to the local graph to compare. The offline demo offers two sample lessons and previews local summaries without calling a model.

Inside a Mermaid fence add optional metadata with local IDs. Use **%% atlas-related B** for an extension, **%% atlas-type A B | 目的** to identify a purpose, or **%% atlas-case A | 正例 | Restocking | Reorder decision | Choose quantities from demand and stock.** for a case. Use 反例 for a counterexample. Matching scenario names group the mappings.

On macOS with both source checkouts side by side and both overrides already active, quit LearnHarness and run **Update-LearnHarness.command**. It backs up and updates three plugin files and the Planning and Teaching overrides in the default installation. The generic plugin ZIP excludes this local helper.

## Verify locally

Run `python3 build.py` in the repository root to rebuild the package, demo and checksums. Use Node.js 24 to run `node test.cjs`. Simulated UI and model tests cover Plan isolation, diagram merging, layout, expansion, search, hover, confirmation and cache handling. See [third-party notices](src/vendor/NOTICE.txt).

Independent community project for [LearnHarness](https://github.com/amosblomqvist/learnharness). Example references include [ResNet](https://arxiv.org/abs/1512.03385), [U-Net](https://arxiv.org/abs/1505.04597), [PatchCore](https://arxiv.org/abs/2106.08265) and [PaDiM](https://arxiv.org/abs/2011.08785).
