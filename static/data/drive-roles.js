'use strict';

// Survey reference → [what the method represents, how actions enter the method].
// These labels describe the studies, independently of the scripted maneuver.
const driveRoles={
  // 2016–2020
  152:['Next road image','Driver inputs'],
  225:['Simulated sensor views','Policy under test'],
  11:['Visual state and memory','Learned controller'],
  52:['Imagined returns','Actor training'],
  15:['Shared occupancy grid','Path cost scoring'],
  // 2021
  155:['Future vehicle masks','Separate planner'],
  157:['Recorded traffic paths','Policy training'],
  156:['Traffic reactions','Policy under test'],
  // 2022
  153:['Hidden scene features','No driving policy'],
  81:['Latent scene dynamics','Imitation policy'],
  // 2023
  53:['Imagined rewards','Actor training'],
  10:['Individual driver motion','Simulated drivers'],
  130:['Camera and LiDAR views','Supplied viewpoint'],
  16:['Future driving video','Driving commands'],
  83:['Future traffic video','Separate planner'],
  20:['3D occupancy and motion','Ego motion prediction'],
  // 2024
  17:['Imagined traffic states','Policy training'],
  103:['Next video frame','User input'],
  84:['Video for each action','Supplied maneuver'],
  131:['Traffic and camera views','Policy under test'],
  136:['Reconstructed views','Policy under test'],
  26:['View and motion tokens','Next move prediction'],
  // 2025
  85:['Synchronized views','Separate planner'],
  25:['Path-specific scenes','Candidate ranking'],
  18:['Simulator state','Camera policy training'],
  137:['Video for a given path','Policy under test'],
  67:['Future visual features','Robot goal matching'],
  86:['Future video and path','Trajectory prediction'],
  121:['Long video forecasts','Separate planner'],
  184:['Imagined scenes','Plan revision'],
  47:['Future image targets','Policy training'],
  132:['Views and 3D occupancy','Motion scoring'],
  162:['Future video features','Trajectory planning'],
  // 2026
  146:['Waypoints and views','Waypoint planning'],
  69:['Future feature targets','Planner training'],
  159:['Future state targets','Policy training'],
  179:['Imagined rewards','Policy training'],
  128:['Road layout and traffic','Separate planner'],
  170:['Future video and path','Joint path refinement'],
  45:['Future scene features','Inferred actions'],
  154:['Video and actions','Action generation'],
  139:['Simulated camera views','Policy under test'],
  150:['Action tokens','Action refinement'],
  142:['Risky traffic scenarios','Policy training'],
  244:['Updated camera views','Policy under test'],
  24:['Video training targets','Direct path prediction'],
  193:['Scene features and paths','Joint path refinement'],
  180:['Future 3D geometry','Trajectory planning'],
  158:['Paired scenes and paths','Candidate ranking'],
  171:['Occupancy and poses','Joint pose refinement'],
  148:['Driver intent','Shared control'],
  145:['Traffic per maneuver','Maneuver selection'],
  129:['3D occupancy and traffic','Policy under test'],
  172:['Future video and path','Joint path refinement']
};
