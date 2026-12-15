# Concept Atlas for LearnHarness

**English** · [简体中文](README.zh-CN.md) · v0.5.0 development build · LearnHarness 0.8.0+ / Plugin API v1

[Plugin ZIP](Concept-Atlas.zip) · [Interactive offline example](Atlas.html) · [Source](src/) · [Earlier v0.3.0 release](https://github.com/SiriusEdmund/LearnHarness-Concept-Atlas/releases/tag/v0.3.0)

## How do two architectures use the same idea?

U-Net and ResNet both use skip connections. One concatenates features across layers, the other adds a residual. Concept Atlas draws both arrows into one shared concept and labels each link with its meaning. The map is independent of Plan order, progress and quiz outcomes. The interface is in Chinese.

![Core relationships in a computer vision lesson](docs/atlas-map.png)

## Install or upgrade

1. Download **Concept-Atlas.zip** from this revision. If you downloaded the repository archive, unpack it first and locate **concept-atlas** inside. Open **Atlas.html** separately in a browser to explore the offline example.
2. Open the plugins folder from **Settings → Community plugins** in LearnHarness. Review community plugins before enabling them. They run as trusted local code.
3. Place the **concept-atlas** folder there. Verify that **concept-atlas/dist/** contains **manifest.json**, **main.js** and **backend.cjs**. For upgrades, back up the old version, replace **dist** only and keep its sibling **data**. No npm installation is required.
4. Refresh the plugin list and enable Concept Atlas on first install. Fully quit and restart LearnHarness after upgrades. Open **知识关联** from the teaching toolbar or overflow menu. Reopen the map to pick up later explanations.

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

## Optional inference and privacy

Opening the map makes no inference request. Choose **提炼关系** to see the session model and text length. Only after confirmation does LearnHarness send saved teacher text to that model, which can consume quota. Raw learner replies, thinking blocks, tool calls and Plan records are excluded. Text the teacher quotes in an explanation is still part of that explanation. For text over 54,000 characters, only the beginning and end are included.

The plugin caches extracted relationships in its local **data** directory per session. Matching lecture text and model allow reuse. Check generated relationships against the lesson. Switching to local-only display keeps the cache. The plugin leaves lesson records and system prompts unchanged. The standalone demo has no model connection.

## Verify locally

Run `python3 build.py` in the repository root to rebuild the package, demo and checksums. Use Node.js 24 to run `node test.cjs`. Simulated UI and model tests cover Plan isolation, diagram merging, layout, expansion, search, hover, confirmation and cache handling. See [third-party notices](src/vendor/NOTICE.txt).

Independent community project for [LearnHarness](https://github.com/amosblomqvist/learnharness). Example references include [ResNet](https://arxiv.org/abs/1512.03385), [U-Net](https://arxiv.org/abs/1505.04597), [PatchCore](https://arxiv.org/abs/2106.08265) and [PaDiM](https://arxiv.org/abs/2011.08785).
