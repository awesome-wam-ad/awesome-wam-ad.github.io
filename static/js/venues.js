'use strict';
// Group the edition cited by the survey, including proceedings papers with
// a public preprint URL. SSRN is a preprint service operated by Elsevier.
const venueGroups=[
  ['arXiv','Preprint',['arXiv']],
  ['IEEE','Journal',['IEEE RA-L','IEEE T-IV','IEEE TPAMI','IEEE TNNLS','IEEE OJ-ITS','IEEE/CAA JAS']],
  ['IEEE','Conference',['CVPR','ICCV','ICRA','IEEE IV','ITSC','IROS','WACV','CVPR Workshops','ICCV Workshops']],
  ['Elsevier','Journal',['Artificial Intelligence']],
  ['Elsevier','Preprint',['SSRN']],
  ['Other journals','Journal',['Nature','Front. Comput. Sci.','J. Harbin Inst. Technol.','Found. Trends Mach. Learn.','TMLR','Int. J. Robot. Res.']],
  ['Other conferences','Conference',['NeurIPS','NeurIPS Datasets and Benchmarks','ICLR','ECCV','ICML','CoRL','ICPR','AAAI','ACM MM','RSS']],
  ['Other sources','Book',['Cambridge University Press']],
  ['Other sources','Report',['OpenReview','NVIDIA White Paper']],
  ['Other sources','Web',['GitHub','Project page','Waymo Open Dataset','NVIDIA Newsroom','Waymo Research','Tesla demo','Wayve Research','WeRide','NIO','Tencent News','Momenta','Xiaomi Auto']]
];
const venueInfo=new Map(venueGroups.flatMap(([publisher,type,list])=>list.map(venue=>[venue,{publisher,type}])));
for(const paper of PAPERS)Object.assign(paper,venueInfo.get(paper.venue)||{publisher:'Other sources',type:'Other'});
const publicationTypes={Journal:'Journals',Conference:'Conferences & workshops',Preprint:'Preprints',Book:'Books',Report:'Reports & position papers',Web:'Web, code & data'};
const sourceKeys=['publisher','type','venue'];
const sourceLabel=p=>[...new Set([p.venue,['IEEE','Elsevier'].includes(p.publisher)&&!p.venue.includes(p.publisher)?p.publisher:'',p.type==='Web'?'Online resource':p.type])].filter(Boolean).join(' · ');
