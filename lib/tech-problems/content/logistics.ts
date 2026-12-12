import type { TechProblem } from "../types";
import { file } from "./file";

export const logistics: TechProblem = {
  slug: "logistics-last-mile-delivery",
  order: 27,
  level: "hard",
  industryId: "logistics",
  industry: "Logistics & Delivery",
  title: "Last-mile delivery wastes fuel on bad routes and fails when customers are not home",
  headline: "A courier hub sends 60 riders out with 40 parcels each, routes planned by the riders themselves. One in eight deliveries fails because the customer is out, each failed attempt costs another trip, and riders finish at 9 pm.",
  summary: "The last mile is the most expensive part of delivery: many small drops, tight time windows, traffic and customers who are not at home. Hubs often assign parcels by area and let riders choose the order. Failed attempts mean a second trip and an unhappy customer. Better routing and proactive communication cut distance, failures and overtime together.",
  impact: [
    { value: "41–53%", label: "of total shipping cost is the last mile" },
    { value: "8–15%", label: "first-attempt delivery failures in many cities" },
    { value: "20–30%", label: "distance saved by optimised routes vs manual" }
  ],
  steps: [
    { title: "Routes are planned by hand", detail: "Riders sequence stops from memory; it works for 10 stops, not for 40 with time windows." },
    { title: "Time windows are ignored", detail: "Offices close at 6 pm; residences are empty at noon; the route does not know." },
    { title: "Failures are discovered at the door", detail: "The rider learns the customer is away only after riding there." },
    { title: "Exceptions are handled by phone", detail: "Reschedules and address fixes go through calls to the hub, one at a time." }
  ],
  constraints: [
    "Respect vehicle capacity and each stop's time window",
    "Plan 2,000+ stops for 60 riders in under a minute",
    "Customers can reschedule or redirect before the rider leaves",
    "Riders can always override; the plan adapts"
  ],
  technologies: ["Python", "Pandas", "NumPy", "OR-Tools", "FastAPI", "smolagents", "Next.js"],
  solutions: {
    simple: {
      title: "Area clustering and nearest-neighbour routes, plus a failure analysis, with Pandas and NumPy",
      summary: "Split the day's parcels among riders by clustering delivery coordinates, order each rider's stops with a nearest-neighbour heuristic improved by 2-opt, and analyse past failures by hour and address type to choose better delivery times.",
      stack: ["Python", "Pandas", "NumPy"],
      approach: [
        "K-means on latitude/longitude (NumPy) into as many clusters as riders, capped at capacity.",
        "Within each cluster: nearest-neighbour from the hub, then 2-opt swaps until no improvement.",
        "Haversine distances for a quick estimate.",
        "Failure analysis: first-attempt success by hour of day × address type (office, residence, shop).",
        "Report: distance per rider before and after, and the best hours to visit each address type."
      ],
      flow: ["Parcels with coordinates", "K-means per rider", "Nearest neighbour + 2-opt", "Route sheets", "Failure-by-hour analysis"],
      tradeoffs: ["Straight-line distance, not road distance", "No time windows yet"],
      run: ["pip install numpy pandas", "python plan_day.py parcels.csv 60"],
      files: [
        file("delivery-simple/plan_day.py", `
import sys
import numpy as np
import pandas as pd

HUB = np.array([12.9716, 77.5946])


def haversine(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    a, b = np.radians(a), np.radians(b)
    d = b - a
    h = np.sin(d[..., 0] / 2) ** 2 + np.cos(a[..., 0]) * np.cos(b[..., 0]) * np.sin(d[..., 1] / 2) ** 2
    return 6371 * 2 * np.arcsin(np.sqrt(h))


def kmeans(points: np.ndarray, k: int, iters: int = 30, seed: int = 7) -> np.ndarray:
    rng = np.random.default_rng(seed)
    centres = points[rng.choice(len(points), k, replace=False)]
    for _ in range(iters):
        labels = haversine(points[:, None, :], centres[None, :, :]).argmin(axis=1)
        centres = np.array([points[labels == j].mean(axis=0) if (labels == j).any() else centres[j] for j in range(k)])
    return labels


def route(points: np.ndarray) -> list[int]:
    left, order, here = set(range(len(points))), [], HUB
    while left:  # nearest neighbour
        nxt = min(left, key=lambda i: haversine(here, points[i]))
        order.append(nxt); left.remove(nxt); here = points[nxt]
    path = [HUB] + [points[i] for i in order]
    improved = True
    while improved:  # 2-opt
        improved = False
        for i in range(1, len(order) - 1):
            for j in range(i + 1, len(order)):
                a, b, c = path[i - 1], path[i], path[j]
                d = path[j + 1] if j + 1 < len(path) else HUB
                if haversine(a, c) + haversine(b, d) < haversine(a, b) + haversine(c, d) - 1e-6:
                    order[i - 1:j] = order[i - 1:j][::-1]
                    path = [HUB] + [points[k] for k in order]
                    improved = True
    return order


if __name__ == "__main__":
    parcels = pd.read_csv(sys.argv[1])  # parcel_id, lat, lon, address_type
    riders = int(sys.argv[2])
    pts = parcels[["lat", "lon"]].to_numpy()
    parcels["rider"] = kmeans(pts, riders)
    sheets = []
    for rider, group in parcels.groupby("rider"):
        order = route(group[["lat", "lon"]].to_numpy())
        sheets.append(group.iloc[order].assign(stop=range(1, len(order) + 1)))
    pd.concat(sheets).to_csv("route_sheets.csv", index=False)
    print(f"Planned {len(parcels)} parcels for {riders} riders -> route_sheets.csv")
`)
      ]
    },
    hard: {
      title: "Vehicle routing with time windows and capacity using Google OR-Tools, served by FastAPI",
      summary: "The routing problem with capacities and time windows is solved properly with OR-Tools: a road-distance matrix, each stop's window (from the customer's preference and address type), rider shifts and bag capacity. FastAPI accepts the day's stops and returns routes with arrival times in under a minute using guided local search with a time limit.",
      stack: ["OR-Tools", "FastAPI", "Pydantic", "NumPy"],
      approach: [
        "Travel-time matrix from a routing engine (OSRM or a maps API), cached per hub.",
        "Time dimension: service time per stop, windows per stop, rider shift as the vehicle's window.",
        "Capacity dimension: parcel volume against each rider's bag.",
        "Allow dropping a stop with a large penalty, so the solver returns a plan even when not everything fits.",
        "First solution by path-cheapest-arc, improved by guided local search for a fixed time budget."
      ],
      flow: ["Stops + windows + volumes", "Travel-time matrix", "OR-Tools VRPTW", "Routes + ETAs", "Rider app"],
      tradeoffs: ["Matrix size grows as stops²: split very large hubs into zones", "Solutions are near-optimal within the time limit"],
      run: ["pip install ortools fastapi uvicorn numpy", "uvicorn vrp:app"],
      files: [
        file("delivery-hard/vrp.py", `
from fastapi import FastAPI, HTTPException
from ortools.constraint_solver import pywrapcp, routing_enums_pb2
from pydantic import BaseModel

app = FastAPI(title="Route planner")


class Stop(BaseModel):
    id: str
    window_start_min: int   # minutes from shift start
    window_end_min: int
    volume: int
    service_min: int = 3


class Problem(BaseModel):
    travel_min: list[list[int]]   # index 0 is the hub
    stops: list[Stop]
    riders: int
    bag_volume: int
    shift_min: int = 600
    time_limit_s: int = 30


@app.post("/plan")
def plan(p: Problem) -> dict:
    n = len(p.stops) + 1
    manager = pywrapcp.RoutingIndexManager(n, p.riders, 0)
    routing = pywrapcp.RoutingModel(manager)
    service = [0] + [s.service_min for s in p.stops]

    def time_cb(i: int, j: int) -> int:
        a, b = manager.IndexToNode(i), manager.IndexToNode(j)
        return p.travel_min[a][b] + service[a]

    transit = routing.RegisterTransitCallback(time_cb)
    routing.SetArcCostEvaluatorOfAllVehicles(transit)
    routing.AddDimension(transit, 60, p.shift_min, False, "Time")  # up to 60 min waiting allowed
    time = routing.GetDimensionOrDie("Time")
    for node, stop in enumerate(p.stops, start=1):
        time.CumulVar(manager.NodeToIndex(node)).SetRange(stop.window_start_min, stop.window_end_min)
        routing.AddDisjunction([manager.NodeToIndex(node)], 100_000)  # may drop, at a high cost

    volumes = [0] + [s.volume for s in p.stops]
    demand = routing.RegisterUnaryTransitCallback(lambda i: volumes[manager.IndexToNode(i)])
    routing.AddDimensionWithVehicleCapacity(demand, 0, [p.bag_volume] * p.riders, True, "Volume")

    params = pywrapcp.DefaultRoutingSearchParameters()
    params.first_solution_strategy = routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    params.local_search_metaheuristic = routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
    params.time_limit.seconds = p.time_limit_s
    solution = routing.SolveWithParameters(params)
    if not solution:
        raise HTTPException(422, "No feasible plan")

    routes, served = [], set()
    for rider in range(p.riders):
        index, stops = routing.Start(rider), []
        while not routing.IsEnd(index):
            node = manager.IndexToNode(index)
            if node:
                stops.append({"stop": p.stops[node - 1].id, "eta_min": solution.Min(time.CumulVar(index))})
                served.add(node)
            index = solution.Value(routing.NextVar(index))
        routes.append({"rider": rider, "stops": stops})
    dropped = [p.stops[i - 1].id for i in range(1, n) if i not in served]
    return {"routes": routes, "dropped": dropped}
`)
      ]
    },
    complex: {
      title: "Proactive delivery: an exceptions agent with smolagents and live re-planning",
      summary: "Before riders leave, customers get a message with an ETA window and can reschedule, redirect to a neighbour or pickup point, or add instructions. A smolagents agent handles these replies and rider exceptions ('gate locked', 'wrong address'), calling tools to update the order, re-plan the affected rider's route with the Hard tier solver, and notify the customer. The hub dashboard in Next.js shows live progress and every agent action.",
      stack: ["smolagents", "OR-Tools", "FastAPI", "Next.js"],
      approach: [
        "At 8 am, each customer receives the ETA window with options: confirm, reschedule, redirect to a pickup point, add instructions.",
        "Free-text replies and rider exception notes go to the agent.",
        "Tools: get_order, reschedule, redirect_to_pickup_point, add_instructions, replan_rider, notify_customer.",
        "The agent may change delivery details but never cancel or refund; those go to a human queue.",
        "Re-planning runs only for the affected rider, with their current position as the start."
      ],
      flow: ["ETA message at 8 am", "Customer reply / rider exception", "smolagents agent + tools", "Order update", "Re-plan one rider", "Customer + rider notified"],
      tradeoffs: ["Messaging costs per customer", "Agent actions need clear limits and logs"],
      run: ["pip install smolagents[litellm] fastapi uvicorn", "uvicorn exceptions:app"],
      files: [
        file("delivery-complex/exceptions.py", `
from fastapi import FastAPI
from pydantic import BaseModel
from smolagents import LiteLLMModel, ToolCallingAgent, tool
import ops  # thin client for the orders, routing (Hard tier) and messaging services


@tool
def get_order(order_id: str) -> dict:
    """Get an order's address, time window, status and assigned rider.

    Args:
        order_id: The order id from the message.
    """
    return ops.order(order_id)


@tool
def reschedule(order_id: str, date: str, window: str) -> str:
    """Move a delivery to another date and window.

    Args:
        order_id: The order to move.
        date: New date, YYYY-MM-DD.
        window: One of 'morning', 'afternoon', 'evening'.
    """
    return ops.reschedule(order_id, date, window)


@tool
def redirect_to_pickup_point(order_id: str, pickup_point_id: str) -> str:
    """Send the parcel to a pickup point near the customer instead of the door.

    Args:
        order_id: The order to redirect.
        pickup_point_id: A pickup point id from the order's nearby list.
    """
    return ops.redirect(order_id, pickup_point_id)


@tool
def replan_rider(rider_id: str) -> str:
    """Re-plan the remaining stops of one rider from their current position.

    Args:
        rider_id: The rider whose route changed.
    """
    return ops.replan(rider_id)


@tool
def notify_customer(order_id: str, message: str) -> str:
    """Send a short message to the customer of an order.

    Args:
        order_id: The order whose customer to message.
        message: The text, under 300 characters.
    """
    return ops.notify(order_id, message)


agent = ToolCallingAgent(
    tools=[get_order, reschedule, redirect_to_pickup_point, replan_rider, notify_customer],
    model=LiteLLMModel(model_id="anthropic/claude-sonnet-5-5", temperature=0),
    max_steps=6,
)

RULES = ("You handle delivery exceptions. Read the order first. You may reschedule, redirect or add instructions, "
         "then re-plan the rider if today's route changed, and always tell the customer what happened. "
         "Never cancel, refund or change the address to a new city: reply that a human will help.")

app = FastAPI(title="Delivery exceptions")


class Incoming(BaseModel):
    order_id: str
    sender: str  # "customer" or "rider"
    text: str


@app.post("/exceptions")
def handle(m: Incoming) -> dict:
    result = agent.run(f"{RULES}\\nOrder {m.order_id}. Message from the {m.sender}: {m.text}")
    ops.log_action(m.order_id, m.sender, m.text, str(result))
    return {"result": str(result)}
`)
      ]
    }
  }
};
