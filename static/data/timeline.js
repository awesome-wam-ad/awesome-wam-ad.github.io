const MILESTONES = [
  {
    "year": 2016,
    "id": 155,
    "name": "Santana & Hotz",
    "kind": "WM",
    "note": "A recurrent model predicts the next road scene from camera frames and the driver’s actions."
  },
  {
    "year": 2017,
    "id": 229,
    "name": "CARLA",
    "kind": "Evaluation",
    "note": "This open simulator lets researchers test driving policies in virtual cities with configurable traffic and weather."
  },
  {
    "year": 2018,
    "id": 11,
    "name": "World Models",
    "kind": "Foundation",
    "note": "A controller learns to act using a compact representation of what it sees and how the scene changes."
  },
  {
    "year": 2019,
    "id": 52,
    "name": "Dreamer",
    "kind": "Foundation",
    "note": "An agent learns which actions to take by imagining their consequences in a learned model."
  },
  {
    "year": 2020,
    "id": 15,
    "name": "Perceive, Predict, and Plan",
    "kind": "Driving",
    "note": "Sadat and colleagues use forecasts of occupied road space to assign costs to candidate trajectories."
  },
  {
    "year": 2021,
    "id": 158,
    "name": "FIERY",
    "kind": "WM",
    "note": "The model uses surround cameras to forecast nearby road users’ movements in a bird’s-eye view."
  },
  {
    "year": 2021,
    "id": 160,
    "name": "World on Rails",
    "kind": "WM",
    "note": "A policy learns from recorded drives under the assumption that other vehicles follow their logged paths."
  },
  {
    "year": 2021,
    "id": 159,
    "name": "SimNet",
    "kind": "WM",
    "note": "A simulator trained on traffic logs lets other vehicles respond when the test vehicle changes course."
  },
  {
    "year": 2022,
    "id": 156,
    "name": "JEPA",
    "kind": "Foundation",
    "note": "LeCun proposes predicting features of unseen observations in a shared representation space."
  },
  {
    "year": 2022,
    "id": 83,
    "name": "MILE",
    "kind": "WM",
    "note": "Expert driving videos teach a model both how urban scenes evolve and how to steer, accelerate and brake."
  },
  {
    "year": 2023,
    "id": 53,
    "name": "DreamerV3",
    "kind": "Foundation",
    "note": "One learning algorithm uses imagined experience to train agents across many different control tasks."
  },
  {
    "year": 2023,
    "id": 10,
    "name": "TrafficBots",
    "kind": "WM",
    "note": "A model simulates how individual road users move and interact on a shared map."
  },
  {
    "year": 2023,
    "id": 132,
    "name": "UniSim",
    "kind": "WM",
    "note": "A neural simulator renders new camera views and LiDAR scans as a vehicle leaves its recorded path."
  },
  {
    "year": 2023,
    "id": 16,
    "name": "GAIA-1",
    "kind": "WM",
    "note": "Video, text and driving commands guide the generation of future road scenes."
  },
  {
    "year": 2023,
    "id": 85,
    "name": "DriveDreamer",
    "kind": "WM",
    "note": "A diffusion model generates driving video from road layouts and traffic conditions."
  },
  {
    "year": 2023,
    "id": 20,
    "name": "OccWorld",
    "kind": "WAM",
    "note": "The model predicts how 3D occupancy changes alongside the future motion of the vehicle itself."
  },
  {
    "year": 2024,
    "id": 17,
    "name": "Think2Drive",
    "kind": "WAM",
    "note": "An agent learns driving commands by testing them in a model trained on overhead scene masks."
  },
  {
    "year": 2024,
    "id": 105,
    "name": "Genie",
    "kind": "Foundation",
    "note": "A model trained on videos generates interactive environments that respond to a user’s actions."
  },
  {
    "year": 2024,
    "id": 86,
    "name": "Vista",
    "kind": "WM",
    "note": "A video model generates different driving futures from the same scene by varying the action input."
  },
  {
    "year": 2024,
    "id": 133,
    "name": "DriveArena",
    "kind": "WM",
    "note": "The simulator updates traffic around the vehicle’s planned path and renders new views for its cameras."
  },
  {
    "year": 2024,
    "id": 138,
    "name": "HUGSIM",
    "kind": "WM",
    "note": "A driving policy receives fresh camera views as it navigates a reconstruction of a real street."
  },
  {
    "year": 2024,
    "id": 26,
    "name": "DrivingGPT",
    "kind": "WAM",
    "note": "The model alternates visual and motion tokens to generate the next view and the vehicle’s next move."
  },
  {
    "year": 2025,
    "id": 87,
    "name": "GAIA-2",
    "kind": "WM",
    "note": "A controllable video generator produces synchronized views from several cameras on the same vehicle."
  },
  {
    "year": 2025,
    "id": 25,
    "name": "WoTE",
    "kind": "WAM",
    "note": "The planner scores each candidate trajectory against its own forecast of the surrounding scene."
  },
  {
    "year": 2025,
    "id": 18,
    "name": "Raw2Drive",
    "kind": "WAM",
    "note": "A camera-based driving policy learns from a second model with access to detailed simulator states."
  },
  {
    "year": 2025,
    "id": 139,
    "name": "ReSim",
    "kind": "WM",
    "note": "The simulator generates new video from a planned trajectory and feeds those frames back to the policy."
  },
  {
    "year": 2025,
    "id": 67,
    "name": "V-JEPA 2",
    "kind": "Foundation",
    "note": "A model learns visual features from video and predicts how actions will change them for planning."
  },
  {
    "year": 2025,
    "id": 88,
    "name": "Epona",
    "kind": "WAM",
    "note": "The model combines trajectory planning with a diffusion model that generates driving video one frame at a time."
  },
  {
    "year": 2025,
    "id": 123,
    "name": "Orbis",
    "kind": "WM",
    "note": "The study compares discrete and continuous video representations for long forecasts through turns and dense traffic."
  },
  {
    "year": 2025,
    "id": 187,
    "name": "ImagiDrive",
    "kind": "WAM",
    "note": "A vision-language planner uses imagined scenes to assess the consequences of proposed maneuvers."
  },
  {
    "year": 2025,
    "id": 47,
    "name": "DriveVLA-W0",
    "kind": "WAM",
    "note": "Predicting future images gives a vision-language driving policy an additional training signal beyond human actions."
  },
  {
    "year": 2025,
    "id": 134,
    "name": "OmniNWM",
    "kind": "WM",
    "note": "A navigation model generates surround-view video as the vehicle moves through a scene."
  },
  {
    "year": 2025,
    "id": 165,
    "name": "DriveLaW",
    "kind": "WAM",
    "note": "A trajectory planner uses intermediate features from a video generator to anticipate how the scene will change."
  },
  {
    "year": 2026,
    "id": 149,
    "name": "UniDrive-WM",
    "kind": "WM",
    "note": "The model combines camera observations with instructions to predict waypoints for the vehicle."
  },
  {
    "year": 2026,
    "id": 69,
    "name": "Drive-JEPA",
    "kind": "WAM",
    "note": "A video encoder learns to predict future features before it learns to plan driving trajectories."
  },
  {
    "year": 2026,
    "id": 162,
    "name": "Latent-WAM",
    "kind": "WAM",
    "note": "A policy learns to predict future states during training and drops the prediction branch when driving."
  },
  {
    "year": 2026,
    "id": 182,
    "name": "DreamerAD",
    "kind": "WAM",
    "note": "A driving agent improves its policy through reinforcement learning in an imagined environment."
  },
  {
    "year": 2026,
    "id": 130,
    "name": "OccSim",
    "kind": "WM",
    "note": "The simulator generates long stretches of road from predicted occupancy and adds moving traffic without requiring a prebuilt map."
  },
  {
    "year": 2026,
    "id": 173,
    "name": "DriveVA",
    "kind": "WAM",
    "note": "A single diffusion model refines the vehicle’s trajectory and the accompanying video together."
  },
  {
    "year": 2026,
    "id": 45,
    "name": "DriveWAM",
    "kind": "WAM",
    "note": "The model predicts a future video representation before decoding the actions needed to reach it."
  },
  {
    "year": 2026,
    "id": 157,
    "name": "Cosmos 3",
    "kind": "Foundation",
    "note": "NVIDIA brings video, images, text, sound and actions together in a family of models for physical AI."
  },
  {
    "year": 2026,
    "id": 141,
    "name": "OmniDreams",
    "kind": "WM",
    "note": "The study compares generated and reconstructed camera views while holding the initial scene and traffic fixed."
  },
  {
    "year": 2026,
    "id": 153,
    "name": "Discrete-WAM",
    "kind": "WAM",
    "note": "The model learns to represent visual observations, decisions and driving actions in a shared vocabulary of tokens."
  },
  {
    "year": 2026,
    "id": 144,
    "name": "World Engine",
    "kind": "WM",
    "note": "A simulator reconstructs failures from driving logs so a policy can practice difficult scenarios through reinforcement learning."
  },
  {
    "year": 2026,
    "id": 248,
    "name": "GAIA-4",
    "kind": "WM",
    "note": "Wayve’s simulator updates camera views as the driving policy steers or brakes."
  },
  {
    "year": 2026,
    "id": 24,
    "name": "SimWAM",
    "kind": "WAM",
    "note": "Video and action models train together, but the action model can plan on its own at deployment."
  },
  {
    "year": 2026,
    "id": 197,
    "name": "WA-JEPA",
    "kind": "WAM",
    "note": "The model generates future scene features and vehicle motion together in a shared representation."
  },
  {
    "year": 2026,
    "id": 183,
    "name": "GeoWAM",
    "kind": "WAM",
    "note": "A forecast of the scene’s geometry guides the planner before it commits to a trajectory."
  },
  {
    "year": 2026,
    "id": 161,
    "name": "MM-Future",
    "kind": "WAM",
    "note": "The planner scores each possible trajectory using the future scene generated alongside it."
  },
  {
    "year": 2026,
    "id": 174,
    "name": "OccWAM",
    "kind": "WAM",
    "note": "The model jointly refines vehicle motion and occupied space from the vehicle’s predicted future viewpoints."
  },
  {
    "year": 2026,
    "id": 151,
    "name": "Dream2Assist",
    "kind": "WM",
    "note": "The system infers the driver’s intent and assists with steering, throttle and braking while allowing the driver to override it."
  },
  {
    "year": 2026,
    "id": 148,
    "name": "Jev-AD",
    "kind": "WM",
    "note": "Traffic conditions and a passenger’s instructions guide a choice to change lanes, adjust speed or stay on course."
  },
  {
    "year": 2026,
    "id": 131,
    "name": "WorldOcc",
    "kind": "WM",
    "note": "A simulator represents occupied space in 3D and learns how other road users behave during closed-loop tests."
  },
  {
    "year": 2026,
    "id": 175,
    "name": "DriveMoT",
    "kind": "WAM",
    "note": "Separate video and action models exchange information as they refine a future scene and trajectory together."
  }
];
