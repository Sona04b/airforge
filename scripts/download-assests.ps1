$ErrorActionPreference = "Stop"
foreach ($id in "1CRN", "1BNA", "4HHB") {
  Invoke-WebRequest "https://files.rcsb.org/download/$id.pdb" -OutFile "public/models/molecules/$id.pdb"
}
Invoke-WebRequest "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task" -OutFile "public/models/hand/hand_landmarker.task"