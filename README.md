# Awesome WAM-AD

[**From Prediction to Action**](https://awesome-wam-ad.github.io/) · A Survey of World Models and World Action Models for Autonomous Driving

<p align="center">
  Yong Wang<sup>1</sup>, Yangyue Ren<sup>2</sup>, Weixin Shen<sup>2</sup>, Shuo Pei<sup>2</sup>, Zian Wang<sup>1</sup>, Guoshun Cai<sup>1</sup>,<br>
  Xintao Yan<sup>1</sup>, Chen Sun<sup>1*</sup>, Lei He<sup>3</sup>, Yanan Zhao<sup>2</sup>, Huachun Tan<sup>2</sup>, Dezong Zhao<sup>4</sup>, and Hongwen He<sup>2</sup>
</p>

<p align="center"><sup>*</sup> Corresponding author · Chen Sun</p>

[![The University of Hong Kong (1), Beijing Institute of Technology (2), Tsinghua University (3) and University of Glasgow (4)](static/images/universities.png)](https://awesome-wam-ad.github.io/#overview)

[![A city street with a projected driving path and a LiDAR-style reconstruction](static/images/social.png)](https://awesome-wam-ad.github.io/)

## Paper map

[**Open the interactive map**](https://awesome-wam-ad.github.io/#map) · [**Start in 2016**](https://awesome-wam-ad.github.io/#map?through=2016) · [**Compare drives**](https://awesome-wam-ad.github.io/#compare?left=155&right=25) · [Browse by publication year](https://awesome-wam-ad.github.io/#map?view=years) · [Survey figures](#selected-survey-figures)

[![Six research routes connect 24 topics. Each stop shows its share of the 288 references. Open the interactive paper map.](static/images/paper-map.svg)](https://awesome-wam-ad.github.io/#map)

The drive starts when the Paper map comes into view and visits one featured paper per year. Its playback controls affect only the map. With reduced motion enabled, press **Play drive** to start. Each of the 54 milestones has a three-step explanation and a limitation. Use the paper selector to switch methods within a year. Select a step to pause the scene there, or **Replay scene** to watch just that paper. Shared links open paused.

[![WoTE compares following the van and passing it. A method card shows three steps, a limitation and a reported NAVSIM result.](static/images/drive-preview.png)](https://awesome-wam-ad.github.io/#map?through=2025)

Try **Same cut-in** to hold the road and the merging vehicle’s motion fixed. Watch [FIERY forecast occupied space](https://awesome-wam-ad.github.io/#map?through=2021&scenario=cut-in), [WoTE evaluate alternatives](https://awesome-wam-ad.github.io/#map?through=2025&scenario=cut-in) and [DriveMoT pair a scene with a trajectory](https://awesome-wam-ad.github.io/#map?through=2026&scenario=cut-in). Amber identifies the vehicle of interest, predicted occupancy or an alternative maneuver. Cyan shows the illustrated route or paired future. The overhead view appears on wider screens.

**Compare drives** opens two synchronized views. Pick two of the 54 milestones from different years. Changing the scenario pauses both views at the same instant and keeps the papers, camera, speed and overlays. **Copy link** saves the pair, scenario, moment, camera and overlay setting.

Try the same pair in four scenes. FIERY forecasts occupied space and leaves the maneuver to a separate planner. WoTE evaluates a forecast for each candidate path.

| FIERY (2021) and WoTE (2025) | What to watch |
| --- | --- |
| [Vehicle cut-in](https://awesome-wam-ad.github.io/#compare?left=155&right=25&ms=4840) | The red sedan merges from the right. Compare following it with moving into the open lane. |
| [Sudden braking](https://awesome-wam-ad.github.io/#compare?left=155&right=25&scenario=braking&ms=4840) | Watch the brake lights and the gap each driver leaves behind the stopped car. |
| [Pedestrian crossing](https://awesome-wam-ad.github.io/#compare?left=155&right=25&scenario=pedestrian&ms=4840) | Follow the pedestrian across the marked crossing and compare when the drivers slow down. |
| [Unprotected left turn](https://awesome-wam-ad.github.io/#compare?left=155&right=25&scenario=left-turn&ms=5280) | Both drivers yield to the same oncoming car. One waits at the line and the other waits inside the junction. |

Switch to **Overhead** to trace the paths from above, as in [Think2Drive and DriveMoT at the junction](https://awesome-wam-ad.github.io/#compare?left=17&right=172&scenario=left-turn&ms=9020&view=overhead). Each scene uses two scripted responses to illustrate how predictions can inform a decision. Multiple papers can share a response. The clips cannot establish how a particular model would drive.

The [Three.js](https://threejs.org/) scenes use scripted traffic and maneuvers. No research model runs in the browser. **Study finding** opens the original experimental context and source for a featured paper. **Compare methods and scores** connects six approaches to their role in decision-making and shows the ten nuScenes open-loop results from Figure 7. A lower trajectory error alone cannot establish safer driving. Browsers without WebGL 2 retain the map, study cards and synchronized overhead views.

Each stop counts papers through the selected year. Arcs group links between stops, while rings mark links within a stop. The green badges show annual additions. Try the [2023 map](https://awesome-wam-ad.github.io/#map?through=2023) or open the [complete map as an SVG](static/images/paper-map.svg).

<details>
<summary>Jump to any of the 24 topics</summary>

Each link opens the matching references on the map. Counts include earlier foundational work.

| Research area | Topics |
| --- | --- |
| [World models (84)](https://awesome-wam-ad.github.io/#map?category=World+models) | [Generation (45)](https://awesome-wam-ad.github.io/#map?category=World+models&topic=Generation) · [Simulation (25)](https://awesome-wam-ad.github.io/#map?category=World+models&topic=Simulation) · [Driving policies (14)](https://awesome-wam-ad.github.io/#map?category=World+models&topic=Driving+policies) |
| [World action models (66)](https://awesome-wam-ad.github.io/#map?category=World+action+models) | [Assisted policy learning (19)](https://awesome-wam-ad.github.io/#map?category=World+action+models&topic=Assisted+policy+learning) · [Cascaded prediction and planning (27)](https://awesome-wam-ad.github.io/#map?category=World+action+models&topic=Cascaded+prediction+and+planning) · [Joint world–action generation (20)](https://awesome-wam-ad.github.io/#map?category=World+action+models&topic=Joint+world%E2%80%93action+generation) |
| [Evaluation (41)](https://awesome-wam-ad.github.io/#map?category=Evaluation) | [Datasets (15)](https://awesome-wam-ad.github.io/#map?category=Evaluation&topic=Datasets) · [Simulators (3)](https://awesome-wam-ad.github.io/#map?category=Evaluation&topic=Simulators) · [Metrics (3)](https://awesome-wam-ad.github.io/#map?category=Evaluation&topic=Metrics) · [Generation and response (13)](https://awesome-wam-ad.github.io/#map?category=Evaluation&topic=Generation+and+response) · [Planning benchmarks (7)](https://awesome-wam-ad.github.io/#map?category=Evaluation&topic=Planning+benchmarks) |
| [Foundations (43)](https://awesome-wam-ad.github.io/#map?category=Foundations) | [Representations and prediction (24)](https://awesome-wam-ad.github.io/#map?category=Foundations&topic=Representations+and+prediction) · [Model-based RL (13)](https://awesome-wam-ad.github.io/#map?category=Foundations&topic=Model-based+RL) · [Driving architectures (5)](https://awesome-wam-ad.github.io/#map?category=Foundations&topic=Driving+architectures) · [Robot learning (1)](https://awesome-wam-ad.github.io/#map?category=Foundations&topic=Robot+learning) |
| [Surveys (22)](https://awesome-wam-ad.github.io/#map?category=Surveys) | [Autonomous driving (8)](https://awesome-wam-ad.github.io/#map?category=Surveys&topic=Autonomous+driving) · [Driving world models (8)](https://awesome-wam-ad.github.io/#map?category=Surveys&topic=Driving+world+models) · [Embodied intelligence (6)](https://awesome-wam-ad.github.io/#map?category=Surveys&topic=Embodied+intelligence) |
| [Open challenges (32)](https://awesome-wam-ad.github.io/#map?category=Open+challenges) | [Language and vehicle control (10)](https://awesome-wam-ad.github.io/#map?category=Open+challenges&topic=Language+and+vehicle+control) · [Unstructured environments (6)](https://awesome-wam-ad.github.io/#map?category=Open+challenges&topic=Unstructured+environments) · [Vehicle dynamics (5)](https://awesome-wam-ad.github.io/#map?category=Open+challenges&topic=Vehicle+dynamics) · [Traffic interaction (5)](https://awesome-wam-ad.github.io/#map?category=Open+challenges&topic=Traffic+interaction) · [Imitation and reinforcement learning (3)](https://awesome-wam-ad.github.io/#map?category=Open+challenges&topic=Imitation+and+reinforcement+learning) · [Independent evaluation (3)](https://awesome-wam-ad.github.io/#map?category=Open+challenges&topic=Independent+evaluation) |

</details>

## Explore the survey

- On the [paper map](https://awesome-wam-ad.github.io/#map), select a stop to see its papers. Hover over a title or focus it with the keyboard to trace connections across stops.
- [Timeline](https://awesome-wam-ad.github.io/#timeline) follows 54 milestones from 2016 to 2026. Each milestone links to a paper record. Dates follow first public releases, so a date can precede the publication year in the library. The selection includes the 52 entries in Figure 5, plus CARLA in 2017 and P3 in 2020.
- [Graph playback](https://awesome-wam-ad.github.io/#evolution?through=2016) shows the survey literature accumulating year by year. Press Play, step through the dates, or drag the slider to a year of interest. Selecting a topic highlights its papers. Choose a paper to inspect its connections.
- [Taxonomy](https://awesome-wam-ad.github.io/#taxonomy) explains when a forecast influences the driving decision. It covers world model-assisted learning, cascaded prediction and planning, and joint world–action generation.
- The [benchmark charts](https://awesome-wam-ad.github.io/#benchmarks) present 60 results from Figure 7 across six protocols as of 19 December 2026. Hollow markers indicate entries for which Figure 7 marks public code or weights. Choose a protocol, select a model to inspect its source or download the full score table.
- [Paper graph](https://awesome-wam-ad.github.io/#graph) connects references by shared research interests. Search for a paper to explore its neighbors or switch to the full graph to see how research topics overlap.
- [Paper Explorer](https://awesome-wam-ad.github.io/#papers) indexes 288 references, including supporting methods, datasets, industry sources and earlier foundational work. Filter by source, publication type or individual venue. CSV export includes all matches across pages.

Press `/` to search the map by title, author, model or reference number. Try `DriveJEPA` or `#69` and press Enter to open the first result. **Locate on map** shows the paper in context, as in this [Drive-JEPA example](https://awesome-wam-ad.github.io/#map-69).

The map, Paper Explorer and graph share filters. The graph shows every matching paper across all result pages and keeps a link only if both papers match. A paper can appear on its own when all its neighbors fall outside the selection. The search box in the graph locates an individual paper within the current results.

Source groups follow the edition cited in the survey. An [IEEE conference paper](https://awesome-wam-ad.github.io/#papers?publisher=IEEE&type=Conference) can link to an open arXiv copy. The [Elsevier group](https://awesome-wam-ad.github.io/#map?publisher=Elsevier) includes one journal article and one SSRN preprint. Choose **Journals** to see journal articles only. Conferences include workshops.

For example, open [world action models published in 2025](https://awesome-wam-ad.github.io/#graph?category=World+action+models&year=2025) or compare the [three dataset papers from 2023](https://awesome-wam-ad.github.io/#graph?category=Evaluation&topic=Datasets&year=2023). Use **View graph** in the library to open the entire selection. You can share the link for a selection made with the dropdowns or category buttons. Free-text searches stay in the current tab.

## Selected survey figures

Select a figure to open the full image or [browse all six figures](https://awesome-wam-ad.github.io/#figures).

[![A vision–language–action policy outputs a trajectory, a world model forecasts a scene, and a joint world action model predicts both.](static/images/fig-2-1.webp)](https://awesome-wam-ad.github.io/static/images/fig-2-1.webp)

**Figure 1. Prediction and action.** A joint world action model uses a shared representation to predict both the vehicle’s trajectory and the scene it will encounter.

[![Driving models grouped by generation, simulation and policy learning above a separate timeline of general world models.](static/images/fig-3-2.webp)](https://awesome-wam-ad.github.io/static/images/fig-3-2.webp)

**Figure 5. Milestones from 2016 to 2026.** The two timelines use different time scales. The [interactive timeline](https://awesome-wam-ad.github.io/#timeline) links each milestone to its paper.

[![Nine architectures grouped into assisted policy learning, cascaded prediction and planning, and joint world–action generation.](static/images/fig-4-1.webp)](https://awesome-wam-ad.github.io/static/images/fig-4-1.webp)

**Figure 6. Nine world action model designs.** The [three families](https://awesome-wam-ad.github.io/#taxonomy) differ in how predictions guide policy training, inform a planner or emerge alongside actions.

## How to read the data

Playback starts with four earlier references and two papers from 2016. Each new paper appears in its milestone year if it has one, otherwise in the publication year of the cited edition. The graph adds a link as soon as both papers are present. Rings in the graph indicate new papers. The topic panel shows the four topics with the most additions that year, with cumulative totals and annual changes. Counts reflect coverage in this survey.

For example, compare the [2023 graph](https://awesome-wam-ad.github.io/#evolution?through=2023) with the [2026 graph](https://awesome-wam-ad.github.io/#evolution?through=2026), or [follow world action models from 2023](https://awesome-wam-ad.github.io/#evolution?through=2023&category=World+action+models). Use **Play graph** to advance the graph, timeline and Paper Explorer together. The CSV export follows the Explorer. Exit graph playback to restore the previous publication-year filter. Search and source filters still apply across views.

The three classes describe how a model uses prediction. The reference index assigns one primary browsing topic to each entry. A method can serve several purposes in practice. The survey covers 2016–2026 and specifies 30 December 2026 as its cutoff. It also applies the classification to public reports from 14 companies in Table VIII, leaving inference modes unclassified when the evidence is insufficient.

The [paper graph](static/data/graph.js) uses 102 focus labels drawn from titles and the survey discussion. Each of the 605 connections links two references with at least one shared label. The selection gives more weight to specific shared interests and considers primary topic, category, title similarity and comparisons in the survey. Each reference has three to six direct neighbors to keep the graph readable. The links suggest related reading. They do not establish citation history, influence or relative quality.

The data in [benchmarks.js](static/data/benchmarks.js) comes from the survey’s Figure 7, Table IV and accompanying discussion. It preserves score precision, variants, nonstandard settings and score direction. The charts summarize published or publicly reported results. No new simulations were run for the website. A missing model in a panel simply means it is outside that displayed set. Compare results within the same evaluation protocol and check training data, planners and post-training before interpreting gaps.

The [reference data](static/data/papers.js) follows the survey’s numbering. DOI links refer to the cited edition where available.

---

Website maintained by **Zian Wang** · [@PeterWANGHK](https://github.com/PeterWANGHK) · [peterwang.dase@connect.hku.hk](mailto:peterwang.dase@connect.hku.hk)
