import type { TechProblem } from "../types";
import { file } from "./file";

export const textile: TechProblem = {
  slug: "textile-fabric-defects-loom",
  order: 21,
  level: "complex",
  industryId: "textile",
  industry: "Textile & Manufacturing",
  title: "Fabric defects are found at final inspection, after kilometres of cloth are already woven",
  headline: "A weaving mill in Surat discovers a recurring broken-pick defect during final inspection: 1,800 metres of fabric from one loom are downgraded to seconds, and the export order ships late.",
  summary: "Textile mills inspect fabric by eye at the end of the line, at a few metres per minute, with inspectors who tire after an hour. Defects such as broken ends, missing picks, holes and stains are caught late, and nobody links them back to the loom, shift or yarn lot that caused them. Catching defects on the loom and correlating them with machine data turns quality from sorting into prevention.",
  impact: [
    { value: "1,800 m", label: "of fabric downgraded from one undetected recurring defect" },
    { value: "60–70%", label: "typical accuracy of tired manual inspection" },
    { value: "45–65%", label: "price loss when fabric is sold as seconds" }
  ],
  steps: [
    { title: "Inspection is late", detail: "Defects are found after weaving, so a fault repeats for hours across many metres." },
    { title: "Manual inspection is inconsistent", detail: "Accuracy drops with fatigue, lighting and fabric pattern." },
    { title: "Defects are not traced to causes", detail: "Records say 'hole at 412 m' but not which loom setting, yarn lot or shift produced it." },
    { title: "Machine data sits unused", detail: "Looms report stops, speed and warp tension, but nobody joins it with quality data." },
    { title: "Maintenance is reactive", detail: "A worn reed or misaligned heald is fixed after it ruins fabric, not before." }
  ],
  constraints: [
    "Detection keeps up with fabric speed (several metres per minute per loom)",
    "Runs at the edge: the mill's internet is unreliable",
    "Every alert names loom, position in metres and a photo",
    "Maintenance actions are suggested to supervisors, not automated"
  ],
  technologies: ["Python", "NumPy", "Pandas", "FastAPI", "ONNX Runtime", "AWS IoT", "LangGraph", "Kubernetes"],
  solutions: {
    simple: {
      title: "Statistical defect detection on line-scan images with NumPy",
      summary: "Woven fabric is a repeating texture. Compare each new image strip against a rolling reference of defect-free strips from the same fabric; pixels far from the reference (in local mean and texture energy) mark a defect. Log each with loom and metre position.",
      stack: ["Python", "NumPy", "Pandas"],
      approach: [
        "A camera above the cloth captures grayscale strips; each strip is split into 32×32 blocks.",
        "Per block: mean brightness and texture energy (variance of a Laplacian filter).",
        "Reference statistics are rolling medians from the last 200 clean strips of the same fabric.",
        "Blocks with a robust z-score above 5 in either feature are defects; connected blocks form one defect.",
        "Log loom, metre position, size and a cropped image to a CSV for the supervisor."
      ],
      flow: ["Line-scan strip", "32×32 blocks", "Mean + texture energy", "Robust z vs rolling reference", "Defect log with metre position"],
      tradeoffs: ["Struggles with complex jacquard patterns", "Does not name the defect type"],
      run: ["pip install numpy pandas pillow", "python detect.py frames/ --loom L07"],
      files: [
        file("fabric-simple/detect.py", `
import sys
from collections import deque
from pathlib import Path
import numpy as np
import pandas as pd
from PIL import Image

BLOCK, Z = 32, 5.0
LAPLACIAN = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], dtype=float)


def block_features(img: np.ndarray) -> np.ndarray:
    h, w = (img.shape[0] // BLOCK) * BLOCK, (img.shape[1] // BLOCK) * BLOCK
    img = img[:h, :w].astype(float)
    lap = sum(LAPLACIAN[i, j] * np.roll(np.roll(img, i - 1, 0), j - 1, 1) for i in range(3) for j in range(3))
    blocks = lambda a: a.reshape(h // BLOCK, BLOCK, w // BLOCK, BLOCK).swapaxes(1, 2)
    return np.stack([blocks(img).mean(axis=(2, 3)), blocks(lap).var(axis=(2, 3))], axis=-1)  # (rows, cols, 2)


def detect(folder: str, loom: str, metres_per_frame: float = 0.05) -> pd.DataFrame:
    history: deque[np.ndarray] = deque(maxlen=200)
    found = []
    for n, path in enumerate(sorted(Path(folder).glob("*.png"))):
        feats = block_features(np.asarray(Image.open(path).convert("L")))
        if len(history) >= 50:
            ref = np.stack(history)
            median = np.median(ref, axis=0)
            mad = np.median(np.abs(ref - median), axis=0) + 1e-6
            z = np.abs(0.6745 * (feats - median) / mad).max(axis=-1)
            hits = np.argwhere(z > Z)
            if len(hits):
                found.append({"loom": loom, "metre": round(n * metres_per_frame, 2), "frame": path.name, "blocks": len(hits), "max_z": round(float(z.max()), 1)})
                continue  # defective strips do not update the reference
        history.append(feats)
    return pd.DataFrame(found)


if __name__ == "__main__":
    defects = detect(sys.argv[1], sys.argv[sys.argv.index("--loom") + 1])
    defects.to_csv("defects.csv", index=False)
    print(f"{len(defects)} defective strips")
`)
      ]
    },
    hard: {
      title: "An edge inference service with ONNX Runtime and shift-level root-cause reports in Pandas",
      summary: "A small classification model (trained offline on labelled defect images and exported to ONNX) runs on an edge box at each loom group, naming the defect type in milliseconds. A FastAPI service on the edge records defects; a nightly Pandas job joins defects with loom stops, yarn lots and shifts to show which causes produce which defects.",
      stack: ["ONNX Runtime", "FastAPI", "Pandas", "Python"],
      approach: [
        "The ONNX model classifies 224×224 crops around candidate defects (from the Simple tier) into broken end, missing pick, hole, stain, slub or false alarm.",
        "Inference runs on CPU at the edge; results are buffered locally when the network is down.",
        "Defect events carry loom, metre, type, confidence and a cropped image path.",
        "The nightly report: defects per 100 metres by loom, shift and yarn lot, with the top loom-stop codes in the hour before each defect.",
        "Supervisors get the top three looms to inspect at the start of each shift."
      ],
      flow: ["Candidate crops", "ONNX Runtime classifier (edge)", "FastAPI defect log", "Join with loom stops + yarn lots", "Shift report: looms to inspect"],
      tradeoffs: ["Needs a few thousand labelled defect images to train", "Edge boxes need maintenance and updates"],
      run: ["pip install onnxruntime fastapi uvicorn numpy pillow pandas", "uvicorn edge.api:app", "python reports/shift_report.py"],
      files: [
        file("fabric-hard/edge/classifier.py", `
import numpy as np
import onnxruntime as ort
from PIL import Image

LABELS = ["broken_end", "missing_pick", "hole", "stain", "slub", "false_alarm"]
session = ort.InferenceSession("models/defects.onnx", providers=["CPUExecutionProvider"])
INPUT = session.get_inputs()[0].name


def classify(crop: Image.Image) -> tuple[str, float]:
    x = np.asarray(crop.convert("L").resize((224, 224)), dtype=np.float32) / 255.0
    x = (x - 0.5) / 0.25
    logits = session.run(None, {INPUT: x[None, None, :, :]})[0][0]
    probs = np.exp(logits - logits.max())
    probs /= probs.sum()
    best = int(probs.argmax())
    return LABELS[best], float(probs[best])
`),
        file("fabric-hard/edge/api.py", `
import json
from datetime import datetime, timezone
from pathlib import Path
from fastapi import FastAPI, File, Form, UploadFile
from PIL import Image
from .classifier import classify

app = FastAPI(title="Loom defect edge service")
BUFFER = Path("buffer.jsonl")  # synced to the mill server when the network is up


@app.post("/candidates")
async def candidate(loom: str = Form(), metre: float = Form(), image: UploadFile = File()):
    crop = Image.open(image.file)
    label, confidence = classify(crop)
    if label == "false_alarm" and confidence > 0.8:
        return {"defect": False}
    path = Path("crops") / f"{loom}_{metre:.2f}.png"
    path.parent.mkdir(exist_ok=True)
    crop.save(path)
    event = {"loom": loom, "metre": metre, "type": label, "confidence": round(confidence, 3), "image": str(path), "at": datetime.now(timezone.utc).isoformat()}
    with BUFFER.open("a", encoding="utf8") as f:
        f.write(json.dumps(event) + "\\n")
    return {"defect": True, **event}
`),
        file("fabric-hard/reports/shift_report.py", `
import pandas as pd

defects = pd.read_json("synced/defects.jsonl", lines=True, convert_dates=["at"])
stops = pd.read_csv("synced/loom_stops.csv", parse_dates=["at"])       # loom, at, stop_code
production = pd.read_csv("synced/production.csv")                      # loom, shift, yarn_lot, metres

defects["shift"] = pd.cut(defects["at"].dt.hour, [-1, 5, 13, 21, 23], labels=["C", "A", "B", "C2"]).astype(str).str[0]
rate = (defects.groupby(["loom", "shift", "type"]).size().rename("defects").reset_index()
        .merge(production.groupby(["loom", "shift"])["metres"].sum().reset_index(), on=["loom", "shift"]))
rate["per_100m"] = (100 * rate["defects"] / rate["metres"]).round(2)

# Stop codes in the hour before each defect: likely causes.
joined = pd.merge_asof(defects.sort_values("at"), stops.sort_values("at"), on="at", by="loom", direction="backward", tolerance=pd.Timedelta("1h"))
causes = joined.dropna(subset=["stop_code"]).groupby(["type", "stop_code"]).size().sort_values(ascending=False).head(10)

print("Looms to inspect this shift:")
print(rate.groupby("loom")["per_100m"].sum().sort_values(ascending=False).head(3).to_string())
print("\\nDefect types and the loom stops that preceded them:")
print(causes.to_string())
`)
      ]
    },
    complex: {
      title: "Mill-wide quality on AWS IoT with a LangGraph maintenance agent, deployed to Kubernetes at the edge",
      summary: "Edge services on K3s (lightweight Kubernetes) at each shed publish defects and loom telemetry to AWS IoT Core; data lands in a time-series store. A LangGraph maintenance agent watches for patterns (rising defects on one loom after warp tension drift), explains the likely cause with evidence, drafts a work order and waits for the supervisor's approval. The same edge images update centrally with GitOps.",
      stack: ["AWS IoT", "Kubernetes", "LangGraph", "FastAPI", "Pandas"],
      approach: [
        "Edge K3s clusters run the camera, classifier and buffer services; updates roll out by GitOps, one shed at a time.",
        "MQTT topics per loom carry defects and telemetry to AWS IoT Core, with offline queueing on the device.",
        "IoT rules route data to Timestream (telemetry) and S3 (defect images and events).",
        "Every hour the agent checks each loom: defect trend, telemetry drift (tension, speed, stops) and yarn lot changes.",
        "When evidence lines up, it drafts a work order ('check reed at loom L07: missing picks up 3× since tension drift at 14:10') and interrupts for approval.",
        "Approved orders go to the maintenance system; outcomes feed back as labels for future diagnoses."
      ],
      flow: ["Edge K3s per shed", "MQTT → AWS IoT Core", "Timestream + S3", "LangGraph hourly check", "Evidence + draft work order", "Supervisor approves"],
      tradeoffs: ["Requires loom telemetry integration (PLC or retrofit sensors)", "Diagnoses are hypotheses until maintenance confirms"],
      run: ["kubectl --context shed-3 apply -k edge/overlays/shed-3", "python agent/maintenance.py"],
      files: [
        file("mill-platform/agent/maintenance.py", `
from typing import TypedDict
from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt
from pydantic import BaseModel
from .data import defect_trend, telemetry_drift, yarn_changes
from .cmms import create_work_order

llm = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)


class Diagnosis(BaseModel):
    act: bool
    likely_cause: str
    evidence: list[str]
    work_order: str | None = None


class State(TypedDict, total=False):
    loom: str
    evidence: dict
    diagnosis: Diagnosis
    approved: bool


def gather(state: State):
    loom = state["loom"]
    return {"evidence": {"defects": defect_trend(loom, hours=8), "telemetry": telemetry_drift(loom, hours=8), "yarn": yarn_changes(loom, hours=24)}}


def diagnose(state: State):
    prompt = ("You are a weaving maintenance engineer. From this evidence, decide whether a loom check is needed. "
              "Act only if a defect increase coincides with a telemetry drift or yarn change. Cite times and numbers.\\n" + str(state["evidence"]))
    return {"diagnosis": llm.with_structured_output(Diagnosis).invoke(prompt)}


def approve(state: State):
    answer = interrupt({"loom": state["loom"], "diagnosis": state["diagnosis"].model_dump()})
    return {"approved": bool(answer.get("approve"))}


def file_order(state: State):
    if state.get("approved"):
        create_work_order(state["loom"], state["diagnosis"].work_order, state["diagnosis"].evidence)
    return {}


graph = StateGraph(State)
graph.add_node("gather", gather)
graph.add_node("diagnose", diagnose)
graph.add_node("approve", approve)
graph.add_node("file_order", file_order)
graph.add_edge(START, "gather")
graph.add_edge("gather", "diagnose")
graph.add_conditional_edges("diagnose", lambda s: "approve" if s["diagnosis"].act else END, ["approve", END])
graph.add_edge("approve", "file_order")
graph.add_edge("file_order", END)
agent = graph.compile(checkpointer=InMemorySaver())
`),
        file("mill-platform/edge/publisher.py", `
import json
import time
from pathlib import Path
from awscrt import mqtt
from awsiot import mqtt_connection_builder

connection = mqtt_connection_builder.mtls_from_path(
    endpoint="xxxxxxxx-ats.iot.ap-south-1.amazonaws.com", cert_filepath="/certs/device.pem.crt",
    pri_key_filepath="/certs/private.pem.key", ca_filepath="/certs/AmazonRootCA1.pem", client_id="shed-3-edge")
connection.connect().result()
BUFFER, SENT = Path("/data/buffer.jsonl"), Path("/data/sent.offset")

while True:
    lines = BUFFER.read_text(encoding="utf8").splitlines() if BUFFER.exists() else []
    offset = int(SENT.read_text()) if SENT.exists() else 0
    for line in lines[offset:]:
        event = json.loads(line)
        connection.publish(topic=f"mill/shed-3/{event['loom']}/defects", payload=line, qos=mqtt.QoS.AT_LEAST_ONCE)
        offset += 1
        SENT.write_text(str(offset))
    time.sleep(2)
`),
        file("mill-platform/edge/base/deployment.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata: { name: defect-edge }
spec:
  replicas: 1
  selector: { matchLabels: { app: defect-edge } }
  template:
    metadata: { labels: { app: defect-edge } }
    spec:
      nodeSelector: { mill.example.com/camera: "true" }   # nodes wired to the loom cameras
      containers:
        - name: classifier
          image: registry.example.com/defect-edge:2.3.1
          ports: [{ containerPort: 8000 }]
          volumeMounts: [{ name: data, mountPath: /data }]
          resources: { requests: { cpu: "1", memory: 1Gi } }
        - name: publisher
          image: registry.example.com/iot-publisher:1.1.0
          volumeMounts: [{ name: data, mountPath: /data }, { name: certs, mountPath: /certs, readOnly: true }]
      volumes:
        - { name: data, hostPath: { path: /var/lib/defect-edge } }
        - { name: certs, secret: { secretName: iot-device-certs } }
`)
      ]
    }
  }
};
