# Graph Report - DevnetraStudy  (2026-12-05)

## Corpus Check
- 331 files · ~2,520,713 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 3376 nodes · 8193 edges · 234 communities (110 shown, 124 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 159 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `29890de5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pick
- construct.js
- paperfold.js
- linear.js
- puzzle.js
- completion.js
- counting.js
- cubes.js
- di.js
- mirror.js
- venn.js
- dotsit.js
- mens3d.js
- triangles.js
- figseries.js
- quadri.js
- scripts/regions.js
- fmt
- PolityApp.js
- inputoutput.js
- wordseq.js
- StudyApp.js
- gcd
- trig.js
- circular.js
- alphabet.js
- analogy.js
- inequality.js
- coding.js
- clock.js
- classify.js
- circles.js
- number.js
- blood.js
- figclass.js
- missingnum.js
- truth.js
- app.js
- ch/ds.js
- critical.js
- figanalogy.js
- syllogism.js
- direction.js
- statements.js
- mens2d.js
- mathops.js
- text
- StaticGK.js
- coord.js
- label
- letterseries.js
- heights.js
- perm.js
- poly.js
- prob.js
- pickOneQ
- fastcalc.js
- roots.js
- package.json
- algebra.js
- ranking.js
- sgk/index.js
- util.js
- quadeq.js
- kit.js
- printMap
- indices.js
- series.js
- calendar.js
- situation.js
- quizEnd
- isSyllabusItem
- chapters/index.js
- hcflcm.js
- speed.js
- StaticGK
- FoldAll
- races.js
- basic
- lineq.js
- simplify.js
- log.js
- mixture.js
- partnership.js
- trains.js
- work.js
- pos
- StudyIcons.js
- chapters/ds.js
- pipes.js
- ratio.js
- loadRemote
- start.js
- shares.js
- shuffle
- render
- buildQ
- stats.js
- manifest.json
- sw.js
- orderBuild
- next.config.mjs
- perms
- app/page.js
- icons.js
- dock.js
- go
- numbers.js
- classify
- chain.js
- interest.js
- K
- unknownQ
- pageCleared

## God Nodes (most connected - your core abstractions)
1. `pick()` - 345 edges
2. `ri()` - 295 edges
3. `shuffle()` - 193 edges
4. `mkS()` - 145 edges
5. `mk()` - 110 edges
6. `gcd()` - 110 edges
7. `fmt()` - 90 edges
8. `sample()` - 89 edges
9. `label()` - 50 edges
10. `svgWrap()` - 47 edges

## Surprising Connections (you probably didn't know these)
- `Blitz()` --calls--> `pick()`  [EXTRACTED]
  components/StudyApp.js → lib/util.js
- `genFrom()` --calls--> `pick()`  [EXTRACTED]
  components/StudyApp.js → lib/util.js
- `newQ()` --calls--> `pick()`  [EXTRACTED]
  components/StudyApp.js → lib/util.js
- `Practice()` --calls--> `pick()`  [EXTRACTED]
  components/StudyApp.js → lib/util.js
- `chProgress()` --calls--> `barPct()`  [EXTRACTED]
  components/polity/PolityApp.js → lib/progress.js

## Import Cycles
- None detected.

## Communities (234 total, 124 thin omitted)

### Community 0 - "pick"
Cohesion: 0.06
Nodes (86): TRIP, trip(), ap(), si(), nz(), properFrac(), nz(), base() (+78 more)

### Community 1 - "construct.js"
Cohesion: 0.05
Nodes (47): ABCD, cc(), cnt(), combos(), drawSheet(), ELN, ELS, FIG_AREA (+39 more)

### Community 2 - "paperfold.js"
Cohesion: 0.08
Nodes (76): add(), area(), arrow(), calcs, centroid(), chord(), clip(), countQ() (+68 more)

### Community 3 - "linear.js"
Cohesion: 0.05
Nodes (51): arrText(), asEx(), ask(), ATTS, BC, CK, cyd(), ex1 (+43 more)

### Community 4 - "puzzle.js"
Cohesion: 0.06
Nodes (64): intro(), cap(), introList(), introListBn(), linIntro(), NUMW(), ORD, ORDB (+56 more)

### Community 5 - "completion.js"
Cohesion: 0.06
Nodes (69): applyT(), bbox(), contains(), crossOK(), DIRS, dotT(), drawDots(), drawEdges() (+61 more)

### Community 6 - "counting.js"
Cohesion: 0.08
Nodes (67): analyze(), apex2, apexFig(), apexNames, apexQ(), ask(), byRegions(), C2() (+59 more)

### Community 7 - "cubes.js"
Cohesion: 0.06
Nodes (46): adjQ(), C30, calcs, COLB, COLE, consistent(), deduce(), dirOf() (+38 more)

### Community 8 - "di.js"
Cohesion: 0.05
Nodes (61): axes(), barBody(), barChart(), barPoly(), BV, BY, calcs, ctxPie() (+53 more)

### Community 9 - "mirror.js"
Cohesion: 0.07
Nodes (66): demo, demo, g_oddrot, g_oddrot2, g_oddsym, isSym(), OQ(), symFig() (+58 more)

### Community 10 - "venn.js"
Cohesion: 0.05
Nodes (59): bc(), bnDesc(), calcs, canon(), CATS, cellBody(), circ(), CL (+51 more)

### Community 11 - "dotsit.js"
Cohesion: 0.07
Nodes (54): ABCD, analyse(), andJ(), BASE, BIT, BITS, bitsOf(), bnKinds() (+46 more)

### Community 12 - "mens3d.js"
Cohesion: 0.05
Nodes (44): A3, ang(), arcBy(), arcP(), balls(), BOX, BOXF, calcs (+36 more)

### Community 13 - "triangles.js"
Cohesion: 0.06
Nodes (45): bis(), bptFig(), calcs, centreFig(), circumc(), cm(), dartFig(), dg() (+37 more)

### Community 14 - "figseries.js"
Cohesion: 0.08
Nodes (54): g_pos, angFig, BASES, BGK, canon(), CO, COMP, CW() (+46 more)

### Community 15 - "quadri.js"
Cohesion: 0.06
Nodes (42): bis(), bisAt(), calcs, circumc(), cm(), dg(), dist(), excentreA() (+34 more)

### Community 16 - "scripts/regions.js"
Cohesion: 0.05
Nodes (33): C_ALIAS, CIDX, CONT, CONT_FIX, COUNTRIES, CSH, ctx, data (+25 more)

### Community 17 - "fmt"
Cohesion: 0.08
Nodes (28): calcs, FR, GOOD, lab(), lessons, mixed(), NM, NMm (+20 more)

### Community 18 - "PolityApp.js"
Cohesion: 0.10
Nodes (46): ABCD, Articles(), blank, cache, Cases(), CH, Chapter(), chProgress() (+38 more)

### Community 19 - "inputoutput.js"
Cohesion: 0.07
Nodes (45): arithQ(), EX(), finalOf(), givenQ(), head, illus(), KEYS, lcm() (+37 more)

### Community 20 - "wordseq.js"
Cohesion: 0.15
Nodes (20): arr(), box(), DIR, dirTxt(), FIG_CHAIN, firstlast(), LAB(), lessons (+12 more)

### Community 21 - "StudyApp.js"
Cohesion: 0.12
Nodes (44): ALL_TABS, Attack(), blank, Blitz(), Boss(), Calc(), CalcForm(), Cfg (+36 more)

### Community 22 - "gcd"
Cohesion: 0.09
Nodes (23): BN, calcs, coprime(), lcm(), lessons, mk(), NM, NMB (+15 more)

### Community 23 - "trig.js"
Cohesion: 0.08
Nodes (25): alt(), calcs, co(), DEF, F(), FIG_ASTC, FIG_COMP, FIG_RT (+17 more)

### Community 24 - "circular.js"
Cohesion: 0.07
Nodes (38): circBase(), circQ(), D(), e1, e10, e11, e12, e13 (+30 more)

### Community 25 - "alphabet.js"
Cohesion: 0.07
Nodes (31): C2, C3, calcs, CAT, cnt(), CONS, DCL, deficit() (+23 more)

### Community 26 - "analogy.js"
Cohesion: 0.07
Nodes (31): ALLR, ALLX, byCat(), calcs, CATS, DR, fitting(), inRange() (+23 more)

### Community 27 - "inequality.js"
Cohesion: 0.10
Nodes (36): ANS5, calcs, chainTxt(), chooseTargets(), closure(), codeC(), codeChain(), codedQ() (+28 more)

### Community 28 - "coding.js"
Cohesion: 0.07
Nodes (32): WORDS, buildSents(), calcs, CODEPOOL, condQ(), DCOND, diffStr(), domains() (+24 more)

### Community 29 - "clock.js"
Cohesion: 0.09
Nodes (36): angleFig(), arcCW(), between(), btw(), C1, calcs, CP(), DB (+28 more)

### Community 30 - "classify.js"
Cohesion: 0.07
Nodes (27): PAIRS, relText(), calcs, clean(), digits(), dprod(), dsum(), FAKEP (+19 more)

### Community 31 - "circles.js"
Cohesion: 0.07
Nodes (26): arcP(), calcs, dg(), FIG, FIG_ANG, FIG_CHORD, FIG_CYC, FIG_TAN (+18 more)

### Community 32 - "number.js"
Cohesion: 0.09
Nodes (26): altSums(), base(), calcs, check(), CYC, dig(), DRILL, dsum() (+18 more)

### Community 33 - "blood.js"
Cohesion: 0.07
Nodes (26): ansLine(), calcs, familyStatements(), FIG_CODE, FIG_FX, FN, FX, FXN (+18 more)

### Community 34 - "figclass.js"
Cohesion: 0.07
Nodes (34): cross(), CUR, FAM, fmtP(), g_group, g_group2, g_oddangle, g_oddcount (+26 more)

### Community 35 - "missingnum.js"
Cohesion: 0.08
Nodes (27): BX, C4, CC, exBox, exCC, exCirc, exGrid, exGsum (+19 more)

### Community 36 - "truth.js"
Cohesion: 0.11
Nodes (30): cap(), chain(), DAYS, DB, deduceQ(), ESS, ESS_Q, FIG_IF (+22 more)

### Community 37 - "app.js"
Cohesion: 0.11
Nodes (27): autoChapterRecords(), bigPart(), bPopHtml(), bSave(), bStyle(), buildInfoHtml(), chapterDistributionHtml(), clampPop() (+19 more)

### Community 38 - "ch/ds.js"
Cohesion: 0.07
Nodes (30): LB, letters(), W, AGE_W, ATTR, cat(), CODES, DATE_W (+22 more)

### Community 39 - "critical.js"
Cohesion: 0.08
Nodes (29): A2, ageOn(), ARG, argQ2(), argQ3(), CE, CE5, COA (+21 more)

### Community 40 - "figanalogy.js"
Cohesion: 0.10
Nodes (35): ANG(), AQ(), base1(), delObj(), g_add, g_combo, g_count, g_del (+27 more)

### Community 41 - "syllogism.js"
Cohesion: 0.08
Nodes (28): always(), art(), base(), comboText(), CON, DEF, FIG4, FIGEX (+20 more)

### Community 42 - "direction.js"
Cohesion: 0.08
Nodes (32): calcs, CARD, clampX(), clampY(), dbn(), den(), DIRS, dl() (+24 more)

### Community 43 - "statements.js"
Cohesion: 0.07
Nodes (37): ceQ(), A2, ADJ, AR, ARO, arQ(), ASM, bank2() (+29 more)

### Community 44 - "mens2d.js"
Cohesion: 0.08
Nodes (22): ang(), arcBy(), arcP(), calcs, circP(), F2, FIG_PATH, FIG_QUAD (+14 more)

### Community 45 - "mathops.js"
Cohesion: 0.09
Nodes (22): ap(), calcs, COND, DEF, derange(), ev(), evL(), lessons (+14 more)

### Community 46 - "text"
Cohesion: 0.29
Nodes (31): cfig(), gfig(), scene(), draw(), draw(), scene(), scene(), circFig() (+23 more)

### Community 47 - "StaticGK.js"
Cohesion: 0.17
Nodes (26): Cards(), CAT, Cat(), catFacts(), dstr(), examStats(), factCleared(), Home() (+18 more)

### Community 48 - "coord.js"
Cohesion: 0.09
Nodes (25): bp(), bq(), calcs, clip(), dot(), expr(), F(), FIG_DIST (+17 more)

### Community 49 - "label"
Cohesion: 0.20
Nodes (25): FIG_AZ, famFig(), matrixFig(), labelSvg(), regNum(), cubeFaces(), drawNet(), roseFig() (+17 more)

### Community 50 - "letterseries.js"
Cohesion: 0.10
Nodes (20): calcs, clusterQ(), colLine(), dif(), gapText(), lessons, minPeriod(), nearC() (+12 more)

### Community 51 - "heights.js"
Cohesion: 0.09
Nodes (20): bldgFig(), calcs, COT, ct(), dg(), dis(), FIG_BLDG, FIG_ELEV (+12 more)

### Community 52 - "perm.js"
Cohesion: 0.11
Nodes (21): C(), calcs, counts(), denom(), DISTINCT, fact(), formula(), lessons (+13 more)

### Community 53 - "poly.js"
Cohesion: 0.14
Nodes (21): calcs, distinct(), evFrac(), factStr(), fr(), fromRoots(), gen(), lessons (+13 more)

### Community 54 - "prob.js"
Cohesion: 0.09
Nodes (21): bag(), calcs, COL, counts(), DAYS, deckEn(), F(), FACE (+13 more)

### Community 55 - "pickOneQ"
Cohesion: 0.28
Nodes (26): bn(), chainStatements(), closure(), code2(), codedQ(), complementary(), diagramFor(), en() (+18 more)

### Community 56 - "fastcalc.js"
Cohesion: 0.08
Nodes (13): absF(), calcs, digits(), dr(), DRILL, FIG_BASE, FIG_CROSS, FR (+5 more)

### Community 57 - "roots.js"
Cohesion: 0.10
Nodes (17): calcs, cbCheck(), CBU, DRILL, factorise(), fs(), lessons, mkF() (+9 more)

### Community 58 - "package.json"
Cohesion: 0.10
Nodes (19): body, metadata, mono, dependencies, lucide-react@^1.88.0, next@16.4.6, react@19.3.1, react-dom@19.3.1 (+11 more)

### Community 59 - "algebra.js"
Cohesion: 0.11
Nodes (19): calcs, co(), fr(), frac(), gen(), lessons, M(), minusForm() (+11 more)

### Community 60 - "ranking.js"
Cohesion: 0.09
Nodes (19): ATTR, bo(), calcs, compareQ(), CTX, FIG_BETWEEN, FIG_OVER, FIG_TOTAL (+11 more)

### Community 61 - "sgk/index.js"
Cohesion: 0.10
Nodes (9): CATS, FACT, FACTS, fill(), makeQ(), makeQuiz(), shuffle(), TOPIC (+1 more)

### Community 62 - "util.js"
Cohesion: 0.11
Nodes (13): calcs, GRP, lessons, notes, types, calcs, deal(), lessons (+5 more)

### Community 63 - "quadeq.js"
Cohesion: 0.16
Nodes (18): abc(), calcs, D(), EQ(), fr(), gen(), kt(), lessons (+10 more)

### Community 64 - "kit.js"
Cohesion: 0.12
Nodes (19): draw(), piePts(), pol(), triFig(), ABCD, cells(), CORNERS, EJOTY (+11 more)

### Community 65 - "printMap"
Cohesion: 0.25
Nodes (11): clearRiverSel(), fit(), initInfoUI(), initMap(), packSoon(), printMap(), scopeBounds(), setBase() (+3 more)

### Community 66 - "indices.js"
Cohesion: 0.10
Nodes (12): calcs, factorise(), fr(), lcm(), lessons, mkF(), notes, RT (+4 more)

### Community 67 - "series.js"
Cohesion: 0.11
Nodes (12): B, calcs, FIG_DIFF, lessons, nextQ(), notes, opts(), PF (+4 more)

### Community 68 - "calendar.js"
Cohesion: 0.12
Nodes (16): calcs, D(), days(), dayWrong(), DB, DN, doy(), leap() (+8 more)

### Community 69 - "situation.js"
Cohesion: 0.10
Nodes (15): CIVIC, detailQ(), FIG_LADDER, LADDER, lessons, notes, OFFICER, PR (+7 more)

### Community 70 - "quizEnd"
Cohesion: 0.18
Nodes (20): barPct(), buildNav(), bumpDaily(), bumpGeoStreak(), confettiBurst(), dailyProg(), exactPct(), fmtPct() (+12 more)

### Community 71 - "isSyllabusItem"
Cohesion: 0.22
Nodes (21): chipsHtml(), detailHtml(), factsHtml(), fillList(), fold(), isItemCleared(), isSyllabusItem(), itemStatOf() (+13 more)

### Community 72 - "chapters/index.js"
Cohesion: 0.27
Nodes (7): MathPage(), metadata, App(), CFG, UNITS, CHAPTERS, SECTIONS

### Community 73 - "hcflcm.js"
Cohesion: 0.14
Nodes (16): BELL, calcs, coprimeSet(), DRILL, factLines(), factorise(), fr(), fs() (+8 more)

### Community 74 - "speed.js"
Cohesion: 0.12
Nodes (12): calcs, GEN, lcm(), lessons, M(), MS(), NM, notes (+4 more)

### Community 75 - "StaticGK"
Cohesion: 0.18
Nodes (12): metadata, PolityPage(), metadata, StaticGKPage(), PolityApp(), StaticGK(), BurgerButton(), DN_APPS (+4 more)

### Community 76 - "FoldAll"
Cohesion: 0.28
Nodes (16): FoldAll(), FoldHead(), useFolds(), chPassed(), Home(), Notes(), Plan(), bn() (+8 more)

### Community 77 - "races.js"
Cohesion: 0.12
Nodes (11): calcs, GAME, GEN, lcm(), LEN, lessons, NM, NMB (+3 more)

### Community 78 - "basic"
Cohesion: 0.20
Nodes (17): allPaths(), basic(), chainSteps(), evalHops(), exprOf(), hopsOf(), isAdj(), kids() (+9 more)

### Community 79 - "lineq.js"
Cohesion: 0.23
Nodes (15): calcs, E(), fr(), gen(), lcm(), lessons, lineOf(), M() (+7 more)

### Community 80 - "simplify.js"
Cohesion: 0.12
Nodes (9): calcs, DRILL, fr(), lcm(), lessons, mixed(), mkF(), notes (+1 more)

### Community 81 - "log.js"
Cohesion: 0.14
Nodes (7): calcs, fr(), lessons, mkF(), notes, types, VARY()

### Community 82 - "mixture.js"
Cohesion: 0.15
Nodes (11): calcs, coprime(), GOODS, lcm(), lessons, LIQ, mk(), notes (+3 more)

### Community 83 - "partnership.js"
Cohesion: 0.18
Nodes (11): BIZ, calcs, gA(), lessons, mkR(), NM, notes, profitFor() (+3 more)

### Community 84 - "trains.js"
Cohesion: 0.14
Nodes (9): calcs, lcm(), lessons, notes, OBJ, PLAT, PLATG, rat() (+1 more)

### Community 85 - "work.js"
Cohesion: 0.19
Nodes (12): calcs, fr(), lcm(), lcmA(), lcmLine(), lessons, mk(), notes (+4 more)

### Community 86 - "pos"
Cohesion: 0.18
Nodes (14): dictWhy(), wl(), nearC(), oppS(), rndCluster(), shiftAll(), vec(), S() (+6 more)

### Community 87 - "StudyIcons.js"
Cohesion: 0.17
Nodes (12): BADGE_ICONS, BadgeIcon(), hashIdx(), ICON_POOL, MATH_ICONS, POLITY_ICONS, RSN_ICONS, SGK_CAT_ICONS (+4 more)

### Community 88 - "chapters/ds.js"
Cohesion: 0.15
Nodes (9): calcs, lcm(), lessons, NM, notes, O, rat(), TRI (+1 more)

### Community 89 - "pipes.js"
Cohesion: 0.19
Nodes (11): calcs, CW(), fr(), lcm(), lcmA(), lessons, mk(), notes (+3 more)

### Community 90 - "ratio.js"
Cohesion: 0.17
Nodes (10): calcs, g3(), lessons, mkR(), NM, notes, PAIRS, R() (+2 more)

### Community 91 - "loadRemote"
Cohesion: 0.28
Nodes (8): drawExtent(), extHtml(), extIndex(), extList(), loadLocal(), loadMedia(), loadRemote(), showDetail()

### Community 92 - "start.js"
Cohesion: 0.12
Nodes (18): metadata, ReasoningPage(), CFG, ReasoningApp(), UNITS, ds(), ids(), lessons (+10 more)

### Community 93 - "shares.js"
Cohesion: 0.17
Nodes (9): BL, calcs, lessons, notes, PREM, SAME, types, XS (+1 more)

### Community 94 - "shuffle"
Cohesion: 0.14
Nodes (29): ds(), codeMap(), latin(), matrixLatin(), ceFindQ(), dmCountQ(), swQ(), netOppQ() (+21 more)

### Community 95 - "render"
Cohesion: 0.19
Nodes (22): addFlowTrack(), answer(), baseStyle(), clearSel(), colorOf(), drawFlowArrows(), drawNames(), focusOn() (+14 more)

### Community 96 - "buildQ"
Cohesion: 0.22
Nodes (24): area(), areasTxt(), bbox(), buildQ(), canon(), connected(), dims(), drawSet() (+16 more)

### Community 97 - "stats.js"
Cohesion: 0.15
Nodes (10): calcs, devLine(), L(), lessons, med(), notes, sgn(), srt() (+2 more)

### Community 98 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, lang, name, scope, short_name (+2 more)

### Community 99 - "sw.js"
Cohesion: 0.25
Nodes (7): CORE_GEO, imgFirst(), lat2y(), lon2x(), tileFirst(), tilesFor(), trimCache()

### Community 100 - "orderBuild"
Cohesion: 0.42
Nodes (9): ageBuild(), bo(), dateBuild(), dayBuild(), F(), ord(), orderBuild(), rankBuild() (+1 more)

### Community 102 - "perms"
Cohesion: 0.22
Nodes (14): buildPuzzle(), ex13, ex5, genFor(), names(), permInv(), perms(), pickAtt() (+6 more)

### Community 226 - "go"
Cohesion: 0.22
Nodes (14): addCountry(), buildMix(), buildRemote(), checkScope(), countryKeys(), finish(), go(), gsearch() (+6 more)

### Community 227 - "numbers.js"
Cohesion: 0.15
Nodes (9): calcs, fr(), KIND, lcm(), lessons, mk(), MULT, notes (+1 more)

### Community 228 - "classify"
Cohesion: 0.23
Nodes (12): cIndex(), classify(), countriesInLabel(), distKm(), inside(), isState(), lineTokens(), nameOf() (+4 more)

### Community 229 - "chain.js"
Cohesion: 0.18
Nodes (9): calcs, ITEMS, JOBS, lcm(), LEN, lessons, mk(), notes (+1 more)

### Community 230 - "interest.js"
Cohesion: 0.22
Nodes (7): calcs, ciP(), lessons, multP(), notes, RS, types

### Community 231 - "K"
Cohesion: 0.32
Nodes (8): edgesOf(), EK(), K(), latticeDots(), orients(), tiles(), triVerts(), UK()

### Community 232 - "unknownQ"
Cohesion: 0.38
Nodes (7): ex7, posTxt(), relBn(), relEn(), sideBn(), sideEn(), unknownQ()

### Community 233 - "pageCleared"
Cohesion: 0.67
Nodes (4): countOf(), groupingNames(), pageCleared(), pageTotal()

## Knowledge Gaps
- **124 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `pick()` connect `pick` to `construct.js`, `paperfold.js`, `linear.js`, `puzzle.js`, `completion.js`, `counting.js`, `cubes.js`, `di.js`, `mirror.js`, `venn.js`, `dotsit.js`, `mens3d.js`, `triangles.js`, `figseries.js`, `quadri.js`, `fmt`, `inputoutput.js`, `wordseq.js`, `StudyApp.js`, `gcd`, `trig.js`, `circular.js`, `alphabet.js`, `analogy.js`, `inequality.js`, `coding.js`, `clock.js`, `classify.js`, `circles.js`, `number.js`, `blood.js`, `figclass.js`, `missingnum.js`, `truth.js`, `ch/ds.js`, `critical.js`, `figanalogy.js`, `syllogism.js`, `direction.js`, `statements.js`, `mens2d.js`, `mathops.js`, `coord.js`, `label`, `letterseries.js`, `heights.js`, `perm.js`, `poly.js`, `prob.js`, `pickOneQ`, `fastcalc.js`, `roots.js`, `algebra.js`, `ranking.js`, `util.js`, `quadeq.js`, `kit.js`, `indices.js`, `series.js`, `calendar.js`, `situation.js`, `hcflcm.js`, `speed.js`, `races.js`, `basic`, `lineq.js`, `simplify.js`, `log.js`, `mixture.js`, `partnership.js`, `trains.js`, `work.js`, `chapters/ds.js`, `pipes.js`, `ratio.js`, `start.js`, `shares.js`, `shuffle`, `buildQ`, `stats.js`, `orderBuild`, `perms`, `numbers.js`, `chain.js`, `interest.js`, `unknownQ`?**
  _High betweenness centrality (0.242) - this node is a cross-community bridge._
- **Should `pick` be split into smaller, more focused modules?**
  _Cohesion score 0.06052093973442288 - nodes in this community are weakly interconnected._
- **Why does `ri()` connect `pick` to `construct.js`, `paperfold.js`, `linear.js`, `puzzle.js`, `completion.js`, `counting.js`, `cubes.js`, `di.js`, `mirror.js`, `venn.js`, `dotsit.js`, `mens3d.js`, `triangles.js`, `figseries.js`, `quadri.js`, `fmt`, `inputoutput.js`, `wordseq.js`, `gcd`, `trig.js`, `circular.js`, `alphabet.js`, `analogy.js`, `inequality.js`, `coding.js`, `clock.js`, `classify.js`, `circles.js`, `number.js`, `blood.js`, `figclass.js`, `missingnum.js`, `truth.js`, `ch/ds.js`, `critical.js`, `figanalogy.js`, `syllogism.js`, `direction.js`, `statements.js`, `mens2d.js`, `mathops.js`, `coord.js`, `label`, `letterseries.js`, `heights.js`, `perm.js`, `poly.js`, `prob.js`, `pickOneQ`, `fastcalc.js`, `roots.js`, `algebra.js`, `ranking.js`, `util.js`, `quadeq.js`, `kit.js`, `indices.js`, `series.js`, `calendar.js`, `hcflcm.js`, `speed.js`, `races.js`, `basic`, `lineq.js`, `simplify.js`, `log.js`, `mixture.js`, `partnership.js`, `trains.js`, `work.js`, `pos`, `chapters/ds.js`, `pipes.js`, `ratio.js`, `shares.js`, `shuffle`, `buildQ`, `stats.js`, `orderBuild`, `perms`, `numbers.js`, `chain.js`, `interest.js`, `unknownQ`?**
  _High betweenness centrality (0.151) - this node is a cross-community bridge._
- **Should `construct.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05061224489795919 - nodes in this community are weakly interconnected._
- **Why does `shuffle()` connect `shuffle` to `pick`, `construct.js`, `paperfold.js`, `linear.js`, `puzzle.js`, `completion.js`, `counting.js`, `cubes.js`, `di.js`, `mirror.js`, `venn.js`, `dotsit.js`, `triangles.js`, `figseries.js`, `quadri.js`, `fmt`, `inputoutput.js`, `wordseq.js`, `trig.js`, `alphabet.js`, `analogy.js`, `inequality.js`, `coding.js`, `classify.js`, `circles.js`, `number.js`, `blood.js`, `figclass.js`, `missingnum.js`, `truth.js`, `ch/ds.js`, `critical.js`, `figanalogy.js`, `syllogism.js`, `direction.js`, `statements.js`, `mathops.js`, `coord.js`, `label`, `letterseries.js`, `perm.js`, `poly.js`, `prob.js`, `pickOneQ`, `fastcalc.js`, `roots.js`, `ranking.js`, `util.js`, `kit.js`, `indices.js`, `series.js`, `calendar.js`, `situation.js`, `hcflcm.js`, `simplify.js`, `log.js`, `partnership.js`, `pos`, `chapters/ds.js`, `ratio.js`, `buildQ`, `stats.js`, `orderBuild`, `unknownQ`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `paperfold.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0810126582278481 - nodes in this community are weakly interconnected._
- **Should `linear.js` be split into smaller, more focused modules?**
  _Cohesion score 0.049094097019286964 - nodes in this community are weakly interconnected._