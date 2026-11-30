# Graph Report - Cipher  (2026-11-30)

## Corpus Check
- 82 files · ~68,384 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .toml 1, .css 1)

## Summary
- 459 nodes · 1286 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Cluster 0
- Cluster 1
- Cluster 2
- Cluster 3
- Cluster 4
- Cluster 5
- Cluster 6
- Cluster 7
- Cluster 8
- Cluster 9
- Cluster 10
- Cluster 11
- Cluster 12

## God Nodes (most connected - your core abstractions)
1. `react` - 46 edges
2. `LanguageCode` - 33 edges
3. `lucide-react` - 30 edges
4. `damp` - 21 edges
5. `App()` - 20 edges
6. `motion` - 17 edges
7. `ReportStep` - 17 edges
8. `compilerOptions` - 17 edges
9. `CipherLogoMark()` - 16 edges
10. `LandingPage()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `LandingPageProps` --references--> `LanguageCode`  [EXTRACTED]
  src/landing/LandingPage.tsx → src/types/cipher.ts
- `HeroProps` --references--> `LanguageCode`  [EXTRACTED]
  src/landing/chapters/HeroChapter.tsx → src/types/cipher.ts
- `OutcomeProps` --references--> `LanguageCode`  [EXTRACTED]
  src/landing/chapters/OutcomeChapter.tsx → src/types/cipher.ts
- `App()` --calls--> `CipherLogoMark()`  [EXTRACTED]
  src/App.tsx → src/components/BrandMark.tsx
- `App()` --calls--> `OfficerConsoleApp()`  [EXTRACTED]
  src/App.tsx → src/components/officer/OfficerConsoleApp.tsx

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "Cluster 0"
Cohesion: 0.05
Nodes (86): OfficerActivityLogView(), OfficerActivityLogViewProps, formatInr(), formatShortTimestamp(), OriginBadge(), PRIORITY_META, PriorityBadge(), SLA_META (+78 more)

### Community 1 - "Cluster 1"
Cohesion: 0.06
Nodes (85): @react-three/fiber@^9.8.2, three@^0.187.0, @react-three/fiber, three, milestoneAt(), C, checkShape(), clamp01() (+77 more)

### Community 2 - "Cluster 2"
Cohesion: 0.08
Nodes (60): lucide-react, react, App(), formatLocalTimestamp(), getFormattedNowTime(), INITIAL_DRAFT, INITIAL_MESSAGES, INITIAL_NOTIFICATIONS (+52 more)

### Community 3 - "Cluster 3"
Cohesion: 0.07
Nodes (38): dependencies, lucide-react@^1.81.0, motion@^14.14.0, react@^19.0.0, react-dom@^19.0.0, @react-three/drei@^10.7.9, devDependencies, oxfmt@^0.76.0 (+30 more)

### Community 4 - "Cluster 4"
Cohesion: 0.13
Nodes (23): ARAVALLI, buildRelief(), DEPTS, distToPolyline(), E_GHATS, Emblem, g(), gp() (+15 more)

### Community 5 - "Cluster 5"
Cohesion: 0.15
Nodes (16): HeroChapter(), HeroProps, TRAILS, DrawnFingerprint(), fingerprintPaths(), JaaliPattern(), SceneContext, StickyChapterProps (+8 more)

### Community 6 - "Cluster 6"
Cohesion: 0.16
Nodes (16): motion, CAPTIONS, panel, TIMELINE, FIELDS, IncidentCard(), IntelligenceChapter(), MODULES (+8 more)

### Community 7 - "Cluster 7"
Cohesion: 0.22
Nodes (15): EvidenceChapter(), ChapterId, CHAPTERS, LANDING_COPY, RING_MILESTONES, RING_STATUS, FooterProps, LandingFooter() (+7 more)

### Community 8 - "Cluster 8"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+10 more)

### Community 9 - "Cluster 9"
Cohesion: 0.23
Nodes (12): CipherLogoMark(), JOURNEY_PATH, JourneyStatus(), OutcomeChapter(), OutcomeProps, reachedAt(), Stage(), STAGES (+4 more)

### Community 10 - "Cluster 10"
Cohesion: 0.27
Nodes (8): CipherAssistantMark(), appear, DIALOGUE, IntakeChapter(), EvidenceScene, PhoneScene, SphereScene, TimelineRingScene

### Community 11 - "Cluster 11"
Cohesion: 0.28
Nodes (8): CHECKS, DEPTS, INDIA_HUBS, INDIA_LINKS, INDIA_OUTLINE, projX(), projY(), RoutingChapter()

### Community 12 - "Cluster 12"
Cohesion: 0.39
Nodes (7): CARDS, CardSpec, Connectors(), FrameChrome(), ProblemChapter(), ScatterCard(), StickyChapter()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Cluster 2` to `Cluster 0`, `Cluster 1`, `Cluster 3`, `Cluster 4`, `Cluster 5`, `Cluster 6`, `Cluster 7`, `Cluster 9`, `Cluster 10`, `Cluster 11`, `Cluster 12`?**
  _High betweenness centrality (0.408) - this node is a cross-community bridge._
- **Should `Cluster 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05292929292929293 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Cluster 2` to `Cluster 0`, `Cluster 1`, `Cluster 3`, `Cluster 5`, `Cluster 6`, `Cluster 7`, `Cluster 9`, `Cluster 10`, `Cluster 11`, `Cluster 12`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `Cluster 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05765271105010295 - nodes in this community are weakly interconnected._
- **Why does `motion` connect `Cluster 6` to `Cluster 1`, `Cluster 3`, `Cluster 4`, `Cluster 5`, `Cluster 7`, `Cluster 9`, `Cluster 10`, `Cluster 11`, `Cluster 12`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Cluster 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08424908424908426 - nodes in this community are weakly interconnected._
- **Should `Cluster 3` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._