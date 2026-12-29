'use strict';

// Additional stops keyed by the survey reference that opens from each card.
// Scene keys choose teaching examples, never measurements or recorded rollouts.
const driveExtras={
  // 2021
  157:{
    scene:'replay',steps:['Recorded paths','Action values','Driving policy'],
    method:'The policy learns from alternative moves while other cars follow their recorded paths.',
    limit:'A driver on a fixed path cannot slow down in response to a new merge.'
  },
  156:{
    scene:'merge',steps:['Traffic logs','Learned motion','Driver response'],
    method:'SimNet learns how traffic changes so nearby cars can respond when the test vehicle moves.',
    limit:'A reaction learned from past drives may miss how a driver handles an unusual merge.'
  },
  // 2022
  153:{
    scene:'forecast',steps:['Visible scene','Encoder','Hidden features'],
    method:'JEPA predicts features of unseen observations from the visible context.',
    limit:'This general architecture leaves the choice of steering and braking policy open.'
  },
  // 2023
  53:{
    scene:'imagine',steps:['State estimate','Imagined reward','Policy update'],
    method:'An actor learns from imagined rewards, then chooses actions from its current state estimate.',
    limit:'This general agent needs a driving task and a reward that captures the cost of mistakes.'
  },
  10:{
    scene:'merge',steps:['Map and goals','Driver styles','Traffic motion'],
    method:'Each road user has a destination and a driving style that shape how a merge unfolds.',
    limit:'Different goals or styles can produce different reactions to the same gap.'
  },
  130:{
    scene:'change',steps:['Recorded drive','New viewpoint','Camera + LiDAR'],
    method:'A neural renderer produces new sensor views as the car leaves its recorded lane.',
    limit:'Parts of the road hidden in the original drive are harder to reconstruct.'
  },
  83:{
    scene:'generate',steps:['Traffic layout','Diffusion','Future video'],
    method:'A diffusion model learns road and traffic constraints before generating future frames.',
    limit:'A plausible video alone cannot tell the planner which maneuver to choose.'
  },
  20:{
    scene:'occupancy',steps:['3D grid','Scene tokens','Space + motion'],
    method:'A transformer predicts which cells will be occupied and how the car itself will move.',
    limit:'Grid size limits how precisely the model can represent a narrow gap.'
  },
  // 2024
  103:{
    scene:'forecast',steps:['Video tokens','Latent action','Next frame'],
    method:'Genie learns actions from unlabeled videos and lets a user influence the next frame.',
    limit:'Its learned actions have no built-in mapping to steering angle or brake pressure.'
  },
  84:{
    scene:'branches',steps:['Initial scene','Action input','Future video'],
    method:'Varying the driving command generates different video futures from the same starting view.',
    limit:'Showing the view after a lane change leaves the decision to take that gap open.'
  },
  131:{
    scene:'merge',steps:['Planned path','Traffic update','Camera views'],
    method:'A traffic simulator updates nearby cars, then a generator renders what the policy sees next.',
    limit:'A rendering error can affect the next decision and accumulate over repeated steps.'
  },
  136:{
    scene:'change',steps:['3D street','Camera feedback','Policy action'],
    method:'The simulator renders a reconstructed street again after each action by the driving policy.',
    limit:'A lane change can reveal surfaces that the original cameras barely saw.'
  },
  26:{
    scene:'joint',steps:['View + motion','Shared sequence','View + move'],
    method:'One transformer alternates visual and motion tokens to predict the scene and the next move.',
    limit:'An early motion error can affect later views and the moves predicted from them.'
  },
  // 2025
  85:{
    scene:'weather',steps:['Road + weather','Diffusion','Linked views'],
    method:'The generator changes environmental conditions across synchronized vehicle cameras.',
    limit:'Matching camera views alone cannot establish how a nearby driver will react.'
  },
  18:{
    scene:'latent',steps:['Simulator state','Aligned models','Camera policy'],
    method:'A model with simulator state guides a second model that learns to drive from camera views.',
    limit:'Training needs access to detailed simulator state that cameras may only partially reveal.'
  },
  137:{
    scene:'brake',steps:['Proposed path','Future frames','Policy feedback'],
    method:'A proposed path steers video generation, and the new frames feed back into the policy.',
    limit:'If the video misses a closing gap, the policy receives misleading feedback.'
  },
  67:{
    scene:'imagine',steps:['Video features','Action forecast','Goal matching'],
    method:'The action model predicts how visual features change under candidate actions.',
    limit:'The planning demonstration uses robots. This road scene illustrates the idea by analogy.'
  },
  86:{
    scene:'joint',steps:['Scene history','Diffusion','Video + path'],
    method:'Epona tracks scene history, uses diffusion to draw the next frame and predicts a path.',
    limit:'Using each new frame to forecast the next allows visual errors to build up.'
  },
  121:{
    scene:'forecast',steps:['Driving video','Video encoding','Long forecast'],
    method:'Orbis compares discrete and continuous ways to represent video over long driving forecasts.',
    limit:'Longer visual forecasts still leave the planner to decide when to change lanes.'
  },
  184:{
    scene:'imagine',steps:['Proposed paths','Imagined scenes','Revised plan'],
    method:'A vision-language planner checks the scenes its proposed paths would produce.',
    limit:'If the imagined driver always yields, an aggressive maneuver can look easier than it is.'
  },
  47:{
    scene:'brake',steps:['Driving video','Image targets','Action policy'],
    method:'Predicting future images gives the policy an extra learning signal alongside driver actions.',
    limit:'Training on future frames alone does not compare braking options at decision time.'
  },
  132:{
    scene:'occupancy',steps:['Trajectory','Panoramic scene','3D reward'],
    method:'The model generates surround views and uses predicted occupied space to score motion.',
    limit:'An obstacle missing from the generated volume can also disappear from the reward.'
  },
  162:{
    scene:'change',steps:['Camera views','Video features','Planned path'],
    method:'The planner reads intermediate features as a video generator builds a future scene.',
    limit:'The planner needs the video model to compute those features at decision time.'
  },
  // 2026
  146:{
    scene:'change',steps:['View + request','Waypoints','Future images'],
    method:'Camera views and instructions guide a path that the model uses to generate future views.',
    limit:'A controller must still translate waypoints into steering and acceleration.'
  },
  69:{
    scene:'latent',steps:['Video features','Future targets','Path learning'],
    method:'A video encoder forecasts features in training. Human and simulated paths guide the planner.',
    limit:'The deployed planner does not explicitly forecast a separate future for each action.'
  },
  159:{
    scene:'brake',steps:['View + motion','State targets','Driving policy'],
    method:'Future states guide training. The car can plan after the prediction branch is removed.',
    limit:'At decision time the policy cannot use that branch to compare two braking plans.'
  },
  179:{
    scene:'imagine',steps:['Video features','Reward model','Policy update'],
    method:'The agent tries maneuvers in a compact model and learns from the rewards it predicts.',
    limit:'A reward model that overlooks a near miss can reinforce the wrong maneuver.'
  },
  128:{
    scene:'occupancy',steps:['3D occupancy','Road layout','Moving traffic'],
    method:'OccSim generates a road layout without a prebuilt map, then adds vehicles and their motion.',
    limit:'A plausible layout cannot by itself establish whether drivers react realistically.'
  },
  170:{
    scene:'joint',steps:['View + text','Joint denoising','Video + path'],
    method:'One diffusion transformer refines the future video and the vehicle path together.',
    limit:'A consistent video and path can still assume that the other driver will yield.'
  },
  45:{
    scene:'change',steps:['Scene history','Future features','Action sequence'],
    method:'An inverse model infers which actions could bring about a predicted future scene.',
    limit:'If the forecast assumes an impossible gap, the inferred actions may be infeasible.'
  },
  154:{
    scene:'generate',steps:['Mixed inputs','Shared model','Video + action'],
    method:'Cosmos 3 brings video and action generation into a general model for physical tasks.',
    limit:'A driving deployment still needs vehicle-specific controls and evaluation.'
  },
  139:{
    scene:'weather',steps:['Driving action','Video synthesis','Sensor feedback'],
    method:'The generator updates camera views as the policy acts, including under unusual weather.',
    limit:'Visual realism alone cannot establish whether a policy would react the same way on a road.'
  },
  150:{
    scene:'change',steps:['Scene tokens','Decision token','Action editing'],
    method:'A high-level decision guides parallel edits to the tokens that describe future actions.',
    limit:'A mistaken initial decision can steer the edits toward the wrong maneuver.'
  },
  142:{
    scene:'merge',steps:['Recorded drive','Risk variations','Policy training'],
    method:'The simulator varies difficult encounters from driving logs so a policy can practice them.',
    limit:'A policy can only practice the variations that the simulator can reproduce.'
  },
  244:{
    scene:'brake',steps:['Policy action','Updated views','Next decision'],
    method:'The camera views change with steering and braking, giving the policy fresh visual feedback.',
    limit:'A change in viewpoint is insufficient evidence that other drivers respond to braking.'
  },
  24:{
    scene:'brake',steps:['Video targets','Action training','Direct path'],
    method:'Video and action experts train together. The action expert can plan without future frames.',
    limit:'The deployed path alone does not show how traffic would respond to harder braking.'
  },
  193:{
    scene:'joint',steps:['Video features','Joint predictor','Features + path'],
    method:'One predictor refines future scene features and vehicle trajectories together.',
    limit:'Any detail lost in the feature representation can also be missing from the plan.'
  },
  180:{
    scene:'occupancy',steps:['Camera views','3D forecast','Planned path'],
    method:'A forecast of how the scene moves in 3D gives the planner a basis for judging clearance.',
    limit:'A depth error can make the available gap appear wider than it is.'
  },
  158:{
    scene:'branches',steps:['Path proposals','Paired futures','Plan ranking'],
    method:'Each trajectory develops alongside its own predicted scene, then a scorer ranks the pairs.',
    limit:'The scorer cannot select a useful maneuver if none of the candidate pairs includes it.'
  },
  171:{
    scene:'occupancy',steps:['Shared 3D scene','Predicted poses','Local update'],
    method:'The model refines occupied space and vehicle motion from predicted future viewpoints.',
    limit:'A small error in the first predicted pose can shift the apparent position of an obstacle.'
  },
  148:{
    scene:'change',steps:['Driver inputs','Inferred goal','Shared control'],
    method:'The model infers the driver’s goal and assists with steering, acceleration and braking.',
    limit:'The driver can override the steering assistance if the model misreads the intended move.'
  },
  145:{
    scene:'branches',steps:['Passenger goal','Traffic outlook','Maneuver choice'],
    method:'A language model predicts how nearby vehicles would move for each possible maneuver.',
    limit:'A lane or speed decision still needs a controller to carry it out.'
  },
  129:{
    scene:'occupancy',steps:['Recorded grid','Actor policies','Updated grid'],
    method:'WorldOcc updates occupied space from recorded scenes and separately learns traffic behavior.',
    limit:'The simulator still relies on recorded scene geometry as traffic behavior changes.'
  }
};
