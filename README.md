# Awesome WAM-AD

[**From Prediction to Action**](https://awesome-wam-ad.github.io/) · A Survey of World Models and World Action Models for Autonomous Driving

Yong Wang, Yangyue Ren, Weixin Shen, Shuo Pei, Zian Wang, Guoshun Cai, Xintao Yan, Chen Sun, Lei He, Huachun Tan, Dezong Zhao and Hongwen He

The University of Hong Kong · Beijing Institute of Technology · Tsinghua University · University of Glasgow

[![A city street with a projected driving path and a LiDAR-style reconstruction](static/images/social.png)](https://awesome-wam-ad.github.io/)

## Explore the survey

- The [figure gallery](https://awesome-wam-ad.github.io/#figures) presents six diagrams from the survey. Select a figure to enlarge it, then use the arrow keys to move between diagrams.
- [Timeline](https://awesome-wam-ad.github.io/#timeline) follows 54 milestones from 2016 to 2026. Each milestone links to a paper record. Dates follow first public releases, so a date can precede the publication year in the library. The selection includes the 52 entries in Figure 3-2, plus CARLA in 2017 and P3 in 2020.
- [Graph playback](https://awesome-wam-ad.github.io/#evolution?through=2016) shows the survey literature accumulating year by year. Press Play, step through the dates, or drag the slider to a year of interest. Selecting a topic highlights its papers. Choose a paper to inspect its connections.
- [Taxonomy](https://awesome-wam-ad.github.io/#taxonomy) explains when a forecast influences the driving decision. It covers world model-assisted learning, cascaded prediction and planning, and joint world–action generation.
- The [benchmark charts](https://awesome-wam-ad.github.io/#benchmarks) present 60 reported results from 37 methods across six protocols as of 19 December 2026. Choose a protocol, select a model to inspect its source or download the full score table.
- [Paper graph](https://awesome-wam-ad.github.io/#graph) connects references by shared research interests. Search for a paper to explore its neighbors or switch to the full graph to see how research topics overlap.
- [Paper Explorer](https://awesome-wam-ad.github.io/#papers) indexes 292 references, including supporting methods, datasets, industry sources and earlier foundational work. Choose a bar in the publication year chart or filter by category, topic, venue or resource. CSV export includes all matches across pages.

The Paper Explorer and graph share category, topic and publication year filters. The graph also follows the library’s search, venue and resource filters. It shows every matching paper across all result pages and keeps a link only if both papers match. A paper can appear on its own when all its neighbors fall outside the selection. The search box in the graph locates an individual paper within the current results.

For example, open [world action models published in 2025](https://awesome-wam-ad.github.io/#graph?category=World+action+models&year=2025) or compare the [four dataset papers from 2023](https://awesome-wam-ad.github.io/#graph?category=Evaluation&topic=Datasets&year=2023). Use **View graph** in the library to open the entire selection. You can share the link for a selection made with the dropdowns or category buttons. Free-text searches stay in the current tab.

## How to read the data

Playback starts with six earlier references and two papers from 2016. Each new paper appears in its milestone year if it has one, otherwise in the publication year of the cited edition. A link appears as soon as both papers are present. Rings indicate new papers. The topic panel shows the four topics with the most additions that year, with cumulative totals and annual changes. Counts reflect coverage in this survey.

For example, compare the [2023 graph](https://awesome-wam-ad.github.io/#evolution?through=2023) with the [2026 graph](https://awesome-wam-ad.github.io/#evolution?through=2026), or [follow world action models from 2023](https://awesome-wam-ad.github.io/#evolution?through=2023&category=World+action+models). The table, graph and CSV export share the same cumulative selection. Exit playback to restore the previous publication-year filter. Shared playback links open paused.

The three classes describe how a model uses prediction. The reference index assigns one primary browsing topic to each entry. A method can serve several purposes in practice. The research focus spans 2016–2026, with earlier citations for context.

The [paper graph](static/data/graph.js) uses 102 focus labels drawn from titles and the survey discussion. Each of the 617 connections links two references with at least one shared label. The selection gives more weight to specific shared interests and considers primary topic, category, title similarity and comparisons in the survey. Each reference has three to six direct neighbors to keep the graph readable. The links suggest related reading. They do not establish citation history, influence or relative quality.

The data in [benchmarks.js](static/data/benchmarks.js) comes from the survey’s Figure 4-2, Table IV and accompanying discussion. It preserves score precision, variants, nonstandard settings and score direction. The charts summarize published or publicly reported results. No new simulations were run for the website. A missing model in a panel simply means it is outside that displayed set. Compare results within the same evaluation protocol and check training data, planners and post-training before interpreting gaps.

The overview uses the original [Bench2Drive paper](https://proceedings.neurips.cc/paper_files/paper/2024/hash/017761f94a1cd66d01c041aff85492c4-Abstract-Datasets_and_Benchmarks_Track.html). The [maintainers’ updated evaluation](https://github.com/Thinklab-SJTU/Bench2DriveZoo) gives revised Driving Scores for both models.

The [reference data](static/data/papers.js) follows the survey’s numbering. DOI links refer to the cited edition where available. Identifiers beginning with `10.48550/arXiv` are for preprints. Version-specific arXiv URLs preserve the title of the cited version where it changed. In particular, [113] uses the author list and title from [AD-L-JEPA v1](https://arxiv.org/abs/2501.04969v1). Public repositories may contain documentation or evaluation scripts only. Links and availability can change.

## Maintain the site

Open `index.html` directly or serve this directory with `python -m http.server 8000`. No build step, third-party scripts or API credentials are needed. GitHub Pages serves the root of the `main` branch.

Keep numbered records in ascending order and preserve IDs when updating links. Reference IDs connect entries to the [timeline](static/data/timeline.js), graph, taxonomy and benchmark panels. In the graph data, tags use reference IDs, each edge lists two IDs and a weight, and the layout stores one pair of coordinates per entry in reference order. Check the graph, year selectors, source dialogs, filters and downloads after editing.

The [figure list](static/data/figures.js) refers to individual images. Keep the manuscript PDF outside the public repository.

## Credits

The site adapts [Eliahu Horwitz’s Academic Project Page Template](https://github.com/eliahuhorwitz/Academic-project-page-template), derived from [Nerfies](https://nerfies.github.io/). The design, navigation, taxonomy, charts and library were customized for this survey. Website design and template adaptations are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The [cover illustration](static/images/world-model.webp) was generated with AI to show how a driving system might represent a city street, track other road users and project a future path. It is a conceptual illustration. The benchmark charts use the survey’s data. Additional design references include [World Models Across the Embodied Loop](https://lzrbit.github.io/wm-eai/), the [VLA survey](https://vla-survey.github.io/) and [Connected Papers](https://www.connectedpapers.com/).

Institutional marks identify the authors’ affiliations. Sources include [HKU](https://www.hku.hk/), [BIT](https://www.bit.edu.cn/), [Tsinghua University](https://www.tsinghua.edu.cn/en/) via the [WM-EAI logo asset](https://lzrbit.github.io/wm-eai/assets/img/logos/tsinghua.svg), and the [University of Glasgow brand toolkit](https://www.gla.ac.uk/myglasgow/staff/brandtoolkit/logo/downloads/). Institutional marks and third-party materials belong to their respective owners. Inter is bundled under the [SIL Open Font License](static/fonts/OFL.txt).

