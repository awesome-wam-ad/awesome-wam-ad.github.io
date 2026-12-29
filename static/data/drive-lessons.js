'use strict';

// Reference IDs keep the lesson, the source and the animation together when
// a venue or topic filter substitutes a different milestone for the year.
const driveLessons={
  ...driveExtras,
  152:{
    scene:'forecast',steps:['Road frames','Steering + speed','Next view'],
    method:'A recurrent model takes the driver’s controls and predicts how the road will look.',
    limit:'Steering is supplied. The model cannot choose a maneuver.',
    finding:'Predicted bends tended to straighten.',
    evidence:'In longer forecasts the model tended to straighten curved lanes. The amber outlines illustrate forecast positions on a bend. The paper predicted images, not vehicle boxes.',
    source:'https://arxiv.org/pdf/1608.01230#page=6',citation:'Learning a Driving Simulator · p. 6'
  },
  225:{
    scene:'weather',steps:['Virtual city','Policy action','Sensor update'],
    method:'CARLA advances traffic after a policy acts and renders the next sensor readings.',
    limit:'The simulator tests a policy. Success depends on the driver and the test conditions.',
    finding:'Dynamic navigation · 83% → 38% in a new town',
    evidence:'The imitation policy completed 83% of dynamic navigation episodes in training conditions, 82% in new weather and 38% in a new town. The fog here illustrates a change in visibility.',
    source:'https://arxiv.org/pdf/1711.03938#page=7',citation:'CARLA · Table 1'
  },
  11:{
    scene:'latent',steps:['Visual encoder','Memory','Controller'],
    method:'A compact controller uses image features and recurrent memory to steer through a bend.',
    limit:'The racing experiment did not test urban traffic. This street is an analogy.',
    finding:'CarRacing-v0 · 632 → 906 mean reward',
    evidence:'Over 100 trials the vision-only controller averaged 632 ± 251. The full controller with memory averaged 906 ± 21. This reward belongs to the racing task.',
    source:'https://arxiv.org/pdf/1803.10122#page=6',citation:'World Models · Table 1'
  },
  52:{
    scene:'imagine',steps:['Latent state','Imagine returns','Train actor'],
    method:'Dreamer trains an actor and a value model on imagined outcomes. At execution the actor chooses.',
    limit:'Errors in imagined transitions can bias learning. This is a general control example.',
    finding:'Short rewards can miss later costs.',
    evidence:'The paper tested continuous control. Predicting value beyond the imagined horizon helped account for later consequences. The two routes illustrate training alternatives, not an online planner.',
    source:'https://arxiv.org/pdf/1912.01603#page=7',citation:'Dreamer · Experiments'
  },
  15:{
    scene:'cost',steps:['Scene features','Occupancy','Path costs'],
    method:'P3 scores possible paths against one forecast of which road cells will be occupied.',
    limit:'A missed road user can make a risky path look cheap.',
    finding:'Hidden actors · 18.5% → 9.8% collisions',
    evidence:'In closed-loop simulations with initially hidden actors, the trajectory baseline M₂ had an 18.5% collision rate and the semantic occupancy model M₅ had 9.8%. The street example illustrates the cost calculation.',
    source:'https://www.ecva.net/papers/eccv_2020/papers_ECCV/papers/123680409.pdf#page=13',citation:'Perceive, Predict, and Plan · Table 3'
  },
  155:{
    scene:'occupancy',steps:['Camera views','Overhead grid','Future masks'],
    method:'FIERY combines surround views to forecast where each nearby vehicle could move.',
    limit:'It predicts traffic. A separate planner must decide whether to yield.',
    finding:'nuScenes · 40.3% → 50.2% short-range VPQ',
    evidence:'At two seconds, short-range video panoptic quality was 40.3% without temporal context and 50.2% for FIERY. This evaluates instance prediction, not driving safety.',
    source:'https://arxiv.org/pdf/2104.10490#page=7',citation:'FIERY · Table 2'
  },
  81:{
    scene:'brake',steps:['Expert video','Latent dynamics','Imitate driver'],
    method:'MILE learns scene dynamics and a driving policy together from recorded expert behavior.',
    limit:'The policy has less guidance in states absent from the expert recordings.',
    finding:'CARLA Town05 · 46.5 vs 61.1 Driving Score',
    evidence:'On the unseen town and weather test, LAV scored 46.5, MILE 61.1 and the privileged expert 88.4. The score combines route progress with penalties for infractions.',
    source:'https://arxiv.org/pdf/2210.07729#page=7',citation:'MILE · Table 1'
  },
  16:{
    scene:'generate',steps:['Video + prompt','Future tokens','Video decoder'],
    method:'GAIA-1 takes text and driving commands, predicts visual tokens and renders video by diffusion.',
    limit:'A plausible video alone cannot tell the driver which maneuver is safer.',
    finding:'The original generator ran below real time.',
    evidence:'The report describes changing the scene through text and action inputs. Generating the visual tokens sequentially limited speed. The illustrated steering and mist are scripted inputs.',
    source:'https://arxiv.org/pdf/2309.17080',citation:'GAIA-1 · Technical report'
  },
  17:{
    scene:'merge',steps:['Simulator masks','Imagine drives','Learn policy'],
    method:'Think2Drive learns a policy by trying actions in a model of the simulator’s overhead scene.',
    limit:'Privileged scene masks bypass the errors a camera system can make.',
    finding:'CARLA v2 · 98.6% route completion',
    evidence:'On the paper’s CARLA Leaderboard v2 routes, Think2Drive completed 98.6% of the route on average and earned a Driving Score of 56.8. Infractions penalize the score even when progress is high.',
    source:'https://arxiv.org/pdf/2402.16720#page=11',citation:'Think2Drive · Table 3'
  },
  25:{
    scene:'branches',steps:['Propose paths','Forecast each','Rank paths'],
    method:'WoTE predicts a different overhead scene for each proposed path before scoring it online.',
    limit:'The best maneuver can be missed if it never enters the candidate set.',
    finding:'NAVSIM · 83.2 → 85.6 PDMS with forecasts',
    evidence:'In the 20-epoch ablation, prediction alone scored 81.0 PDMS. Trajectory scoring raised this to 83.2, and adding future states gave 85.6. These are variants in one experiment.',
    source:'https://arxiv.org/pdf/2504.01941#page=7',citation:'WoTE · Table 3'
  },
  172:{
    scene:'joint',steps:['Front view','Joint denoising','Video + path'],
    method:'Video and action experts exchange features while refining a future scene and path together.',
    limit:'A front camera has limited coverage of vehicles approaching from the side or rear.',
    finding:'navhard · 39.9 → 41.0 two-stage EPDMS',
    evidence:'At three steps, Base scored 39.9, Depth 40.5 and DINO 41.0. The extra visual teacher is used in training. The 43.9 entry used 1,000 more hours of video and belongs to a different setting.',
    source:'https://arxiv.org/pdf/2612.12541#page=10',citation:'DriveMoT · Table 5'
  }
};
