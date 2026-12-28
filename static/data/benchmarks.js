const BENCHMARKS = {
  "asOf": "2026-12-19",
  "classes": {
    "A": "Training-time prediction",
    "B": "Cascade",
    "C": "Joint generation"
  },
  "classNames": {
    "A": "World model-assisted policy learning",
    "B": "Cascaded prediction and planning",
    "C": "Joint world–action generation"
  },
  "source": "Figure 7, Section IV-D and Tables IV, VI and VII of From Prediction to Action.",
  "summary": "Six protocols with ten reported results each. The papers used different training data, planners and evaluation settings. Compare scores within a protocol. Missing entries fall outside the displayed results.",
  "flags": {
    "†": "Modified setting, such as reinforcement learning, safety post-training, extra data, a different base planner or refinement.",
    "‡": "Score reported only on a closed-source project page."
  },
  "protocols": [
    {
      "id": "navsim-v1",
      "name": "NAVSIM v1 navtest",
      "ref": 35,
      "metric": "PDMS",
      "domain": [
        90,
        96.3
      ],
      "human": 94.8,
      "scope": "The evaluator tracks one proposed trajectory while other road users replay their logged paths.",
      "takeaway": "DriveZero and Xiaomi WM2.0 tie at 95.3. Both use modified settings. The human reference on this split is 94.8.",
      "lowerBetter": false,
      "results": [
        {
          "model": "DriveZero",
          "ref": 200,
          "score": 95.3,
          "display": "95.3",
          "flag": "†",
          "note": "DriveZero-Scale uses distillation from a reinforcement learning teacher.",
          "class": "A"
        },
        {
          "model": "Xiaomi WM2.0",
          "ref": 255,
          "score": 95.3,
          "display": "95.3",
          "flag": "†",
          "note": "",
          "class": "C"
        },
        {
          "model": "MM-Future",
          "ref": 158,
          "score": 94.0,
          "display": "94.0",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "World4Scorer",
          "ref": 182,
          "score": 94.0,
          "display": "94.0",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "AR-WAM+RL",
          "ref": 187,
          "score": 94.0,
          "display": "94.0",
          "flag": "†",
          "note": "Variant with reinforcement learning.",
          "class": "B"
        },
        {
          "model": "PlanWAM",
          "ref": 167,
          "score": 93.8,
          "display": "93.8",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "Drive-JEPA",
          "ref": 69,
          "score": 93.7,
          "display": "93.7",
          "flag": "",
          "note": "",
          "class": "A",
          "publicMarker": true
        },
        {
          "model": "DA-WAM",
          "ref": 165,
          "score": 93.7,
          "display": "93.7",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "CodeWAM",
          "ref": 185,
          "score": 93.6,
          "display": "93.6",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "InteractVLA",
          "ref": 161,
          "score": 93.2,
          "display": "93.2",
          "flag": "†",
          "note": "Training includes imagined interactions and a GRPO stage.",
          "class": "A"
        }
      ]
    },
    {
      "id": "navsim-v2",
      "name": "NAVSIM v2 navtest",
      "ref": 233,
      "metric": "EPDMS",
      "domain": [
        90,
        94.4
      ],
      "scope": "NAVSIM v2 adds penalties for traffic lights, driving direction, lane keeping and comfort. Traffic responses are limited.",
      "takeaway": "WorldGPT reports 93.57 on its project page. The next entry, NegWAM at 93.3, uses safety post-training.",
      "human": null,
      "lowerBetter": false,
      "results": [
        {
          "model": "WorldGPT",
          "ref": 199,
          "score": 93.57,
          "display": "93.57",
          "flag": "‡",
          "note": "The score comes from the project page only.",
          "class": "C"
        },
        {
          "model": "NegWAM",
          "ref": 195,
          "score": 93.3,
          "display": "93.3",
          "flag": "†",
          "note": "Safety post-training focuses on failures.",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "AR-WAM+RL",
          "ref": 187,
          "score": 92.2,
          "display": "92.2",
          "flag": "†",
          "note": "Variant with reinforcement learning.",
          "class": "B"
        },
        {
          "model": "CodeWAM",
          "ref": 185,
          "score": 92.1,
          "display": "92.1",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "EponaX",
          "ref": 175,
          "score": 91.8,
          "display": "91.8",
          "flag": "†",
          "note": "",
          "class": "A"
        },
        {
          "model": "DriveRSI",
          "ref": 202,
          "score": 91.8,
          "display": "91.8",
          "flag": "†",
          "note": "The joint model adds a loop for proposing, imagining and scoring plans.",
          "class": "C"
        },
        {
          "model": "InteractVLA",
          "ref": 161,
          "score": 91.7,
          "display": "91.7",
          "flag": "†",
          "note": "Training includes imagined interactions and a GRPO stage.",
          "class": "A"
        },
        {
          "model": "WA-JEPA",
          "ref": 193,
          "score": 91.7,
          "display": "91.7",
          "flag": "",
          "note": "",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "ActWorld-JEPA",
          "ref": 68,
          "score": 91.6,
          "display": "91.6",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "EvoAD",
          "ref": 201,
          "score": 91.5,
          "display": "91.5",
          "flag": "†",
          "note": "",
          "class": "B"
        }
      ]
    },
    {
      "id": "navhard",
      "name": "NAVSIM v2 navhard",
      "ref": 233,
      "metric": "Two-stage EPDMS",
      "domain": [
        30,
        52
      ],
      "scope": "The second stage uses precomputed scenes away from the logged path. These scores exclude test-time reranking.",
      "takeaway": "Figure 7 reports 48.3 for EponaX†. DriveMoT-DINO scores 41.0 by default and 43.9 with 1,000 extra hours of unlabeled video.",
      "human": null,
      "lowerBetter": false,
      "results": [
        {
          "model": "EponaX",
          "ref": 175,
          "score": 48.3,
          "display": "48.3",
          "flag": "†",
          "note": "Modified setting, as marked in Figure 7(c).",
          "class": "A"
        },
        {
          "model": "DriveMoT-DINO",
          "ref": 172,
          "score": 43.9,
          "display": "43.9",
          "flag": "†",
          "note": "1,000 additional hours of unlabeled video.",
          "class": "C"
        },
        {
          "model": "InteractVLA",
          "ref": 161,
          "score": 41.2,
          "display": "41.2",
          "flag": "†",
          "note": "Training includes imagined interactions and a GRPO stage.",
          "class": "A"
        },
        {
          "model": "DriveMoT-DINO",
          "ref": 172,
          "score": 41.0,
          "display": "41.0",
          "flag": "",
          "note": "Default DINO variant.",
          "class": "C"
        },
        {
          "model": "DriveMoT-Depth",
          "ref": 172,
          "score": 40.5,
          "display": "40.5",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "NegWAM",
          "ref": 195,
          "score": 40.4,
          "display": "40.4",
          "flag": "†",
          "note": "Safety post-training focuses on failures.",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "DriveMoT-Base",
          "ref": 172,
          "score": 39.9,
          "display": "39.9",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "ReWAM",
          "ref": 194,
          "score": 39.3,
          "display": "39.3",
          "flag": "",
          "note": "",
          "class": "A"
        },
        {
          "model": "PhysWAM",
          "ref": 173,
          "score": 38.1,
          "display": "38.1",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "SimWAM",
          "ref": 24,
          "score": 37.6,
          "display": "37.6",
          "flag": "",
          "note": "",
          "class": "A",
          "publicMarker": true
        }
      ]
    },
    {
      "id": "bench2drive",
      "name": "Bench2Drive",
      "ref": 234,
      "metric": "Driving Score",
      "domain": [
        78,
        99
      ],
      "scope": "CARLA runs the perception and control loop. The Driving Score combines route completion with penalties for infractions.",
      "takeaway": "Cascades occupy six of the ten places. MOVER scores 96.52 versus 96.34 for its base planner, a difference within the variation across random seeds.",
      "human": null,
      "lowerBetter": false,
      "results": [
        {
          "model": "MOVER",
          "ref": 164,
          "score": 96.52,
          "display": "96.52",
          "flag": "†",
          "note": "The 0.18-point difference from the base planner falls within variation across random seeds.",
          "class": "B"
        },
        {
          "model": "AgentMoT",
          "ref": 198,
          "score": 94.48,
          "display": "94.48",
          "flag": "",
          "note": "",
          "class": "B"
        },
        {
          "model": "TrajWAM",
          "ref": 160,
          "score": 91.53,
          "display": "91.53",
          "flag": "",
          "note": "",
          "class": "A"
        },
        {
          "model": "InteractVLA",
          "ref": 161,
          "score": 91.13,
          "display": "91.13",
          "flag": "†",
          "note": "Training includes imagined interactions and a GRPO stage.",
          "class": "A"
        },
        {
          "model": "OccWAM",
          "ref": 171,
          "score": 90.45,
          "display": "90.45",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "ResWorld",
          "ref": 163,
          "score": 88.73,
          "display": "88.73",
          "flag": "†",
          "note": "",
          "class": "B"
        },
        {
          "model": "DynVLA",
          "ref": 250,
          "score": 88.34,
          "display": "88.34",
          "flag": "",
          "note": "",
          "class": "B"
        },
        {
          "model": "SafeDriveVLA",
          "ref": 181,
          "score": 88.16,
          "display": "88.16",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "AgentWorld",
          "ref": 269,
          "score": 81.17,
          "display": "81.17",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "LVDrive",
          "ref": 166,
          "score": 80.71,
          "display": "80.71",
          "flag": "",
          "note": "",
          "class": "B"
        }
      ]
    },
    {
      "id": "hugsim",
      "name": "HUGSIM",
      "ref": 136,
      "metric": "HD-Score",
      "domain": [
        30,
        56.5
      ],
      "scope": "The simulator renders new camera views as the vehicle moves. Route completion multiplies the mean score across driving steps.",
      "takeaway": "Joint generation accounts for nine of ten entries. LaDrive+ leads at 54.3 with extra training clips.",
      "human": null,
      "lowerBetter": false,
      "results": [
        {
          "model": "LaDrive+",
          "ref": 203,
          "score": 54.3,
          "display": "54.3",
          "flag": "†",
          "note": "This variant uses additional training clips.",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "WorldGPT",
          "ref": 199,
          "score": 50.6,
          "display": "50.6",
          "flag": "‡",
          "note": "The score comes from the project page only.",
          "class": "C"
        },
        {
          "model": "DriveMoT-DINO",
          "ref": 172,
          "score": 50.2,
          "display": "50.2",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "DriveMoT-Depth",
          "ref": 172,
          "score": 49.3,
          "display": "49.3",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "DriveVA",
          "ref": 170,
          "score": 48.8,
          "display": "48.8",
          "flag": "",
          "note": "",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "LaDrive",
          "ref": 203,
          "score": 48.5,
          "display": "48.5",
          "flag": "",
          "note": "",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "DriveMoT-Base",
          "ref": 172,
          "score": 48.3,
          "display": "48.3",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "DriveZero",
          "ref": 200,
          "score": 46.6,
          "display": "46.6",
          "flag": "†",
          "note": "",
          "class": "A"
        },
        {
          "model": "WA-JEPA",
          "ref": 193,
          "score": 44.62,
          "display": "44.62",
          "flag": "",
          "note": "",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "DriveRSI",
          "ref": 202,
          "score": 38.8,
          "display": "38.8",
          "flag": "†",
          "note": "The joint model adds a loop for proposing, imagining and scoring plans.",
          "class": "C"
        }
      ]
    },
    {
      "id": "nuscenes",
      "name": "nuScenes open-loop",
      "ref": 208,
      "metric": "L2 error (m)",
      "domain": [
        0.8,
        1.5
      ],
      "scope": "This metric measures displacement from a logged trajectory. It cannot show how a planner recovers after leaving that path.",
      "takeaway": "DriveVA reports the lowest error at 0.84 m. The two DriveMoT variants tied at 0.90 m use different supervision.",
      "human": null,
      "lowerBetter": true,
      "results": [
        {
          "model": "DriveVA",
          "ref": 170,
          "score": 0.84,
          "display": "0.84",
          "flag": "",
          "note": "",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "DriveMoT-Depth",
          "ref": 172,
          "score": 0.9,
          "display": "0.90",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "DriveMoT-DINO",
          "ref": 172,
          "score": 0.9,
          "display": "0.90",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "DriveMoT-Base",
          "ref": 172,
          "score": 0.92,
          "display": "0.92",
          "flag": "",
          "note": "",
          "class": "C"
        },
        {
          "model": "DriveWAM",
          "ref": 45,
          "score": 0.96,
          "display": "0.96",
          "flag": "",
          "note": "",
          "class": "B",
          "publicMarker": true
        },
        {
          "model": "SimWAM",
          "ref": 24,
          "score": 0.96,
          "display": "0.96",
          "flag": "",
          "note": "",
          "class": "A",
          "publicMarker": true
        },
        {
          "model": "Epona",
          "ref": 86,
          "score": 1.25,
          "display": "1.25",
          "flag": "",
          "note": "",
          "class": "A",
          "publicMarker": true
        },
        {
          "model": "GeoWAM",
          "ref": 180,
          "score": 1.26,
          "display": "1.26",
          "flag": "",
          "note": "",
          "class": "B"
        },
        {
          "model": "OccWorld",
          "ref": 20,
          "score": 1.4,
          "display": "1.40",
          "flag": "",
          "note": "",
          "class": "C",
          "publicMarker": true
        },
        {
          "model": "DriveVLA-W0",
          "ref": 47,
          "score": 1.43,
          "display": "1.43",
          "flag": "",
          "note": "",
          "class": "A",
          "publicMarker": true
        }
      ]
    }
  ],
  "methods": [
    {
      "model": "DriveWorld",
      "ref": 49,
      "date": "2024-05",
      "input": "RGB views",
      "backbone": "ResNet-101",
      "prediction": "Scene states",
      "use": "Encoder transfer",
      "output": "Trajectory",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "N/A",
      "class": "A"
    },
    {
      "model": "VaVAM",
      "ref": 82,
      "date": "2025-02",
      "input": "Video, route",
      "backbone": "VaViM",
      "prediction": "Video tokens",
      "use": "Feature transfer",
      "output": "Trajectory",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "A"
    },
    {
      "model": "Drive-JEPA",
      "ref": 69,
      "date": "2026-01",
      "input": "RGB views",
      "backbone": "V-JEPA ViT",
      "prediction": "Video features",
      "use": "Encoder transfer",
      "output": "Trajectory",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "A"
    },
    {
      "model": "Latent-WAM",
      "ref": 159,
      "date": "2026-03",
      "input": "RGB, ego",
      "backbone": "DINOv2 ViT-B",
      "prediction": "Latent states",
      "use": "Auxiliary loss",
      "output": "Trajectory",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "A"
    },
    {
      "model": "SimWAM",
      "ref": 24,
      "date": "2026-08",
      "input": "RGB, ego, route",
      "backbone": "Video DiT",
      "prediction": "Video latents",
      "use": "Auxiliary loss",
      "output": "Trajectory",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "A"
    },
    {
      "model": "TrajWAM",
      "ref": 160,
      "date": "2026-11",
      "input": "RGB, ego, route",
      "backbone": "Qwen2.5-VL",
      "prediction": "BEV features",
      "use": "Auxiliary loss",
      "output": "Waypoints",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "Eval",
      "class": "A"
    },
    {
      "model": "DreamerV3",
      "ref": 53,
      "date": "2023-01",
      "input": "Observations",
      "backbone": "RSSM",
      "prediction": "State, reward",
      "use": "Imagined returns",
      "output": "Task action",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "A"
    },
    {
      "model": "Think2Drive",
      "ref": 17,
      "date": "2024-02",
      "input": "BEV masks",
      "backbone": "RSSM",
      "prediction": "State, reward",
      "use": "Imagined returns",
      "output": "30 commands",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "N/A",
      "class": "A"
    },
    {
      "model": "Raw2Drive",
      "ref": 18,
      "date": "2025-05",
      "input": "RGB views",
      "backbone": "Dual RSSMs",
      "prediction": "Latent states",
      "use": "Latent alignment",
      "output": "39 commands",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "Eval",
      "class": "A"
    },
    {
      "model": "InteractVLA",
      "ref": 161,
      "date": "2026-12",
      "input": "RGB, route",
      "backbone": "Dual Transformer",
      "prediction": "Transition tokens",
      "use": "Imagined returns",
      "output": "Trajectory",
      "atInference": false,
      "jointDecoding": false,
      "linkType": "N/A",
      "class": "A"
    },
    {
      "model": "DriveLaW",
      "ref": 162,
      "date": "2025-12",
      "input": "RGB, ego",
      "backbone": "Video DiT",
      "prediction": "Video features",
      "use": "Latent guidance",
      "output": "Trajectory",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "B"
    },
    {
      "model": "ResWorld",
      "ref": 163,
      "date": "2026-02",
      "input": "RGB views",
      "backbone": "ResNet-50",
      "prediction": "BEV residuals",
      "use": "Path refinement",
      "output": "Refined plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "B"
    },
    {
      "model": "DriveWAM",
      "ref": 45,
      "date": "2026-05",
      "input": "Video, ego, text",
      "backbone": "Video DiT",
      "prediction": "Video latents",
      "use": "Inverse dynamics",
      "output": "Action chunk",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "B"
    },
    {
      "model": "MOVER",
      "ref": 164,
      "date": "2026-11",
      "input": "BEV history",
      "backbone": "Residual WM",
      "prediction": "Future BEV",
      "use": "Event routing",
      "output": "Refined plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "N/A",
      "class": "B"
    },
    {
      "model": "WoTE",
      "ref": 25,
      "date": "2025-04",
      "input": "RGB, LiDAR",
      "backbone": "ResNet-34",
      "prediction": "Future BEV",
      "use": "Plan scoring",
      "output": "Selected plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "B"
    },
    {
      "model": "DA-WAM",
      "ref": 165,
      "date": "2026-08",
      "input": "RGB, plans",
      "backbone": "V-JEPA 2.1",
      "prediction": "Future features",
      "use": "Score alignment",
      "output": "Selected plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "B"
    },
    {
      "model": "ActWorld-JEPA",
      "ref": 68,
      "date": "2026-11",
      "input": "RGB, plans",
      "backbone": "ViT-L",
      "prediction": "Latent rollouts",
      "use": "Plan reranking",
      "output": "Selected plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "B"
    },
    {
      "model": "LVDrive",
      "ref": 166,
      "date": "2026-05",
      "input": "RGB, route",
      "backbone": "VLM",
      "prediction": "Visual features",
      "use": "Path refinement",
      "output": "Refined plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "N/A",
      "class": "B"
    },
    {
      "model": "PlanWAM",
      "ref": 167,
      "date": "2026-10",
      "input": "RGB, ego, route",
      "backbone": "DINOv2 ViT-S",
      "prediction": "Scene features",
      "use": "Propose and rank",
      "output": "Selected plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "N/A",
      "class": "B"
    },
    {
      "model": "ManeuverFlow",
      "ref": 168,
      "date": "2026-10",
      "input": "RGB, LiDAR",
      "backbone": "TransFuser",
      "prediction": "Future BEV",
      "use": "Rescoring",
      "output": "Refined plan",
      "atInference": true,
      "jointDecoding": false,
      "linkType": "Code",
      "class": "B"
    },
    {
      "model": "OccWorld",
      "ref": 20,
      "date": "2023-11",
      "input": "3D occupancy",
      "backbone": "AR Transformer",
      "prediction": "3D occupancy",
      "use": "Token prediction",
      "output": "Trajectory",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "Code",
      "class": "C"
    },
    {
      "model": "DrivingGPT",
      "ref": 26,
      "date": "2024-12",
      "input": "RGB, motion",
      "backbone": "AR Transformer",
      "prediction": "Visual tokens",
      "use": "Interleaving",
      "output": "Motion tokens",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "N/A",
      "class": "C"
    },
    {
      "model": "Uni-World VLA",
      "ref": 169,
      "date": "2026-03",
      "input": "RGB, ego, route",
      "backbone": "Show-o",
      "prediction": "Visual tokens",
      "use": "Interleaving",
      "output": "Trajectory",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "Code",
      "class": "C"
    },
    {
      "model": "DriveVA",
      "ref": 170,
      "date": "2026-04",
      "input": "RGB, ego, text",
      "backbone": "Unified DiT",
      "prediction": "Video latents",
      "use": "Joint denoising",
      "output": "Trajectory",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "Code",
      "class": "C"
    },
    {
      "model": "OccWAM",
      "ref": 171,
      "date": "2026-10",
      "input": "Scene history",
      "backbone": "Three experts",
      "prediction": "3D occupancy",
      "use": "Joint refinement",
      "output": "Pose changes",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "N/A",
      "class": "C"
    },
    {
      "model": "DriveMoT",
      "ref": 172,
      "date": "2026-12",
      "input": "RGB, ego, text",
      "backbone": "Paired DiTs",
      "prediction": "Video latents",
      "use": "Expert interaction",
      "output": "Ego poses",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "N/A",
      "class": "C"
    },
    {
      "model": "MM-Future",
      "ref": 158,
      "date": "2026-09",
      "input": "RGB, ego, route",
      "backbone": "MM-DiT",
      "prediction": "Scene tokens",
      "use": "Pair scoring",
      "output": "Selected plan",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "N/A",
      "class": "C"
    },
    {
      "model": "PhysWAM",
      "ref": 173,
      "date": "2026-09",
      "input": "RGB, ego, route",
      "backbone": "Cosmos",
      "prediction": "Video, depth",
      "use": "Plan consensus",
      "output": "Selected plan",
      "atInference": true,
      "jointDecoding": true,
      "linkType": "N/A",
      "class": "C"
    }
  ],
  "methodNotes": "Table IV lists 27 driving methods and one general-control reference, DreamerV3. Dates indicate the first arXiv submission. Code means a public implementation, Eval means evaluation code, and N/A means the authors could not verify either by the review date."
};
