# Awesome WAM-AD

[**From Prediction to Action**](https://awesome-wam-ad.github.io/) · A Survey of World Models and World Action Models for Autonomous Driving

Yong Wang, Yangyue Ren, Weixin Shen, Shuo Pei, Zian Wang, Guoshun Cai, Xintao Yan, Chen Sun, Lei He, Huachun Tan, Dezong Zhao and Hongwen He

The University of Hong Kong · Beijing Institute of Technology · Tsinghua University · University of Glasgow

[![An autonomous vehicle in an illustrated point-cloud city](static/images/social.png)](https://awesome-wam-ad.github.io/)

## Explore the survey

- [Taxonomy](https://awesome-wam-ad.github.io/#taxonomy) explains when a forecast influences the driving decision. It covers world model-assisted learning, cascaded prediction and planning, and joint world–action generation.
- [Benchmarks](https://awesome-wam-ad.github.io/#benchmarks) presents 60 reported results from 37 methods across six protocols as of 19 December 2026. Choose a protocol, select a model to inspect its source or download the full score table.
- [Paper Explorer](https://awesome-wam-ad.github.io/#papers) indexes 292 references, including supporting methods, datasets, industry sources and earlier foundational work. Filter by category, topic, venue, year or resource. CSV export includes all matches across pages.
- [BibTeX](survey.bib) cites the survey manuscript.

## How to read the data

The three classes describe how a model uses prediction. The reference index assigns one primary browsing topic to each entry. A method can serve several purposes in practice. The research focus spans 2016–2026, with earlier citations for context.

The data in [benchmarks.js](static/data/benchmarks.js) comes from the survey’s Figure 4-2, Table IV and accompanying discussion. It preserves score precision, variants, nonstandard settings and score direction. The charts summarize published or publicly reported results. No new simulations were run for the website. A missing model in a panel simply means it is outside that displayed set. Compare results within the same evaluation protocol and check training data, planners and post-training before interpreting gaps.

The overview uses the original [Bench2Drive paper](https://proceedings.neurips.cc/paper_files/paper/2024/hash/017761f94a1cd66d01c041aff85492c4-Abstract-Datasets_and_Benchmarks_Track.html). The [maintainers’ updated evaluation](https://github.com/Thinklab-SJTU/Bench2DriveZoo) gives revised Driving Scores for both models.

The [reference data](static/data/papers.js) follows the survey’s numbering. DOI links refer to the cited edition where available. Identifiers beginning with `10.48550/arXiv` are for preprints. Version-specific arXiv URLs preserve the title of the cited version where it changed. In particular, [113] uses the author list and title from [AD-L-JEPA v1](https://arxiv.org/abs/2501.04969v1). Public repositories may contain documentation or evaluation scripts only. Links and availability can change.

## Maintain the site

Open `index.html` directly or serve this directory with `python -m http.server 8000`. No build step, third-party scripts or API credentials are needed. GitHub Pages serves the root of the `main` branch.

Keep numbered records in ascending order and preserve IDs when updating links. Reference IDs connect entries to the taxonomy, benchmark panels and model details. Check the six protocol tabs, source dialogs, filters and downloads after editing. Update both the citation in `index.html` and `survey.bib` when publication details are available.

## Credits

The site adapts [Eliahu Horwitz’s Academic Project Page Template](https://github.com/eliahuhorwitz/Academic-project-page-template), derived from [Nerfies](https://nerfies.github.io/). The design, navigation, taxonomy, charts and library were customized for this survey. Website design and template adaptations are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The cover is an AI-generated illustration. The visualizations use the survey’s data. Additional design references include [World Models Across the Embodied Loop](https://lzrbit.github.io/wm-eai/) and the [VLA survey](https://vla-survey.github.io/).

Institutional marks identify the authors’ affiliations. Sources include [HKU](https://www.hku.hk/), [BIT](https://www.bit.edu.cn/), [Tsinghua University](https://www.tsinghua.edu.cn/en/) via the [WM-EAI logo asset](https://lzrbit.github.io/wm-eai/assets/img/logos/tsinghua.svg), and the [University of Glasgow brand toolkit](https://www.gla.ac.uk/myglasgow/staff/brandtoolkit/logo/downloads/). Institutional marks and third-party materials belong to their respective owners. Inter is bundled under the [SIL Open Font License](static/fonts/OFL.txt).

