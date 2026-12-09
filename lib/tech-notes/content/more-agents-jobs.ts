import { o, type ContentPack } from "../source";

/** Test & automation tools (user request 2026-12-09): CrewAI, Microsoft AutoGen, Browser-Use and Celery. */
const PY = "python";
const pack: ContentPack = {
  crewai: [
    o("Core concepts: agents, tasks, crews and tools", "Basics", 5, ["An Agent has a role, goal and backstory; a Task has a description and expected output; a Crew runs tasks with agents.", "Tools give agents abilities such as search or file access."], [["Explain CrewAI's building blocks.", "Agents (who), Tasks (what, with expected output), Tools (abilities) and a Crew with a Process (how they work together).", "basic"]],
      [["Which object runs the tasks?", ["Agent", "Task", "Crew", "Tool"], 2, "crew.kickoff() executes the tasks with the agents."]], { c: [["A two-agent crew", PY, `from crewai import Agent, Task, Crew, Process

researcher = Agent(role="Researcher", goal="Find facts about {topic}", backstory="A careful analyst.")
writer = Agent(role="Writer", goal="Write a short brief", backstory="A clear technical writer.")

research = Task(description="Research {topic}", expected_output="5 bullet facts", agent=researcher)
brief = Task(description="Write a brief from the facts", expected_output="A 150-word brief", agent=writer, context=[research])

crew = Crew(agents=[researcher, writer], tasks=[research, brief], process=Process.sequential)
print(crew.kickoff(inputs={"topic": "vector databases"}))`]] }),
    o("Designing agents: role, goal and backstory", "Basics", 4, ["Specific roles and goals give focused behaviour.", "Set llm, tools, allow_delegation, max_iter and verbose per agent."], [["Why do role and backstory matter?", "They become part of the prompt and shape how the agent approaches its task.", "basic"]]),
    o("Tasks: expected output and context", "Basics", 5, ["expected_output tells the agent what done looks like.", "context passes outputs of earlier tasks; async_execution runs tasks in parallel."], [["How does one task use another's result?", "List the earlier task in context.", "basic"]]),
    o("Processes: sequential and hierarchical", "Orchestration", 5, ["Sequential runs tasks in order; hierarchical adds a manager agent (manager_llm) that delegates and reviews.", "Choose sequential for predictable pipelines."], [["When use the hierarchical process?", "When tasks need dynamic assignment and review by a manager rather than a fixed order.", "mid"]],
      [["Hierarchical process requires…", ["a manager LLM or agent", "async tasks", "memory", "YAML config"], 0, "A manager coordinates the crew in hierarchical mode."]]),
    o("Tools: built-in and custom", "Orchestration", 4, ["crewai_tools offers search, scraping, file and RAG tools.", "Create custom tools by subclassing BaseTool or with the @tool decorator."], [["Write a custom tool?", "Subclass BaseTool with name, description, args_schema and _run, or decorate a function with @tool.", "mid"]]),
    o("Flows: event-driven orchestration", "Orchestration", 4, ["Flows connect steps with @start, @listen and @router and keep typed state.", "Combine deterministic code with crews."], [["Crew vs Flow?", "A crew is autonomous collaboration on tasks; a Flow is controlled, event-driven orchestration that can call crews.", "mid"]]),
    o("Project structure and YAML config", "Orchestration", 3, ["crewai create crew scaffolds agents.yaml, tasks.yaml and crew.py with @CrewBase.", "crewai run executes it."], [["Why YAML for agents and tasks?", "Prompts and settings live outside code and are easier to review and change.", "basic"]]),
    o("Structured output", "Production", 4, ["output_pydantic or output_json make a task return validated data.", "Downstream code reads typed results."], [["Get typed results from a task?", "Set output_pydantic=MyModel on the task.", "mid"]]),
    o("Memory and knowledge", "Production", 3, ["memory=True enables short-term, long-term and entity memory.", "Knowledge sources give agents documents to retrieve from."], [["What does crew memory add?", "Context across tasks and runs, so agents remember earlier results and entities.", "mid"]]),
    o("Guardrails, human input and limits", "Production", 4, ["Task guardrails validate outputs before they pass on; human_input=True asks for review.", "max_iter and max_rpm limit loops and cost."], [["Stop an agent looping forever?", "Set max_iter, rate limits and clear expected outputs; add guardrails.", "mid"]]),
    o("Testing, tracing and cost", "Production", 3, ["Trace crews with observability integrations; log token usage.", "Evaluate outputs on fixed inputs before changes."], [["Control cost of a crew?", "Fewer agents and iterations, cheaper models for simple roles, caching and token monitoring.", "mid"]]),
    o("CrewAI vs LangGraph vs AutoGen", "Interview prep", 5, ["CrewAI: role-based crews, fast to start; LangGraph: low-level graphs with persistence and control; AutoGen: conversational multi-agent teams.", "Pick by how much control you need."], [["When choose CrewAI?", "For role-based collaboration that's quick to build, when fine-grained state control isn't the main need.", "mid"]]),
  ],

  autogen: [
    o("AutoGen layers: Core, AgentChat and Extensions", "Basics", 5, ["Core is an event-driven actor runtime; AgentChat is the high-level API for agents and teams; Extensions add model clients, tools and executors.", "v0.4 was a full redesign from v0.2."], [["What does AgentChat provide?", "Ready agents (AssistantAgent, UserProxyAgent) and team patterns on top of the Core runtime.", "basic"]],
      [["Which layer is the event-driven actor runtime?", ["AgentChat", "Core", "Studio", "Extensions"], 1, "autogen-core provides the runtime."]]),
    o("Microsoft Agent Framework and AutoGen's future", "Basics", 4, ["Microsoft has announced Microsoft Agent Framework as the successor that brings AutoGen and Semantic Kernel together.", "Check its status before starting new production projects on AutoGen."], [["Should a new project start on AutoGen?", "Evaluate Microsoft Agent Framework first; AutoGen's ideas (agents, teams, tools) carry over.", "mid"]]),
    o("AssistantAgent and model clients", "Agents", 5, ["AssistantAgent(name, model_client, tools, system_message).", "Model clients such as OpenAIChatCompletionClient or Azure clients live in autogen-ext."], [["Create an assistant with a tool?", "Pass Python functions in tools=[...]; AutoGen builds schemas from signatures and docstrings.", "basic"]], [], { c: [["Assistant with a tool", PY, `import asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_ext.models.openai import OpenAIChatCompletionClient

async def get_weather(city: str) -> str:
    """Current weather for a city."""
    return f"{city}: 31°C, clear"

async def main():
    agent = AssistantAgent("assistant", model_client=OpenAIChatCompletionClient(model="gpt-4o"), tools=[get_weather])
    result = await agent.run(task="What's the weather in Pune?")
    print(result.messages[-1].content)

asyncio.run(main())`]] }),
    o("Teams: RoundRobinGroupChat", "Teams", 5, ["Agents take turns in a fixed order sharing one conversation.", "Good for writer–critic loops."], [["How does a writer–critic team stop?", "With a termination condition such as the critic saying APPROVE.", "basic"]]),
    o("SelectorGroupChat and Swarm", "Teams", 4, ["SelectorGroupChat uses a model to choose the next speaker.", "Swarm lets agents hand off to each other with handoff messages."], [["RoundRobin vs Selector?", "RoundRobin is a fixed order; Selector picks the next speaker from context.", "mid"]]),
    o("Termination conditions", "Teams", 5, ["TextMentionTermination, MaxMessageTermination, TokenUsageTermination, HandoffTermination.", "Combine with | and &."], [["Why are termination conditions required?", "Without them a team can talk forever and burn tokens.", "basic"]],
      [["Stop after 10 messages?", ["MaxMessageTermination(10)", "StopAfter(10)", "max_turns=10 only", "TimeoutTermination(10)"], 0, "MaxMessageTermination ends the run after N messages."]]),
    o("Human in the loop: UserProxyAgent", "Teams", 4, ["UserProxyAgent asks a human for input during a run.", "Or stop the team and resume after feedback."], [["Add human approval?", "Include a UserProxyAgent or end the run with a termination condition and resume with the human's reply.", "mid"]]),
    o("Code execution agents", "Agents", 4, ["CodeExecutorAgent runs code from messages with an executor.", "Use the Docker executor to sandbox code."], [["Why run generated code in Docker?", "Model-written code is untrusted; a container limits damage.", "mid"]]),
    o("Streaming and the Console UI", "Agents", 3, ["run_stream yields messages as they arrive; Console renders them.", "Use in apps for live progress."], [["Show progress of a team?", "Iterate team.run_stream(task=...) or wrap it with Console.", "basic"]]),
    o("Saving and loading state", "Production", 3, ["Agents and teams expose save_state and load_state.", "Persist conversations between sessions."], [["Resume a team conversation later?", "save_state to storage, then load_state into a new team.", "mid"]]),
    o("Magentic-One", "Production", 3, ["A generalist multi-agent system from Microsoft Research built on AutoGen.", "An orchestrator plans and directs web, file and coding agents."], [["What is Magentic-One's design?", "An orchestrator agent with a task ledger directing specialised agents (web surfer, file surfer, coder, terminal).", "senior"]]),
    o("AutoGen interview questions", "Interview prep", 5, ["Agents, teams, termination, tools, code execution safety, v0.2 vs v0.4.", "Compare with CrewAI and LangGraph."], [["Biggest risk with multi-agent chats?", "Loops and cost; set termination conditions, limits and evaluate outputs.", "mid"]]),
  ],

  "browser-use": [
    o("What Browser-Use does", "Basics", 5, ["An open-source Python library that lets an LLM agent use a real browser: read the page, click, type and navigate to finish a task.", "It turns the page into an element list the model can act on."], [["Browser agent vs scripted automation?", "Agents adapt to page changes from a goal in plain language; scripts are faster, cheaper and deterministic.", "basic"]],
      [["A Browser-Use agent is given…", ["a CSS selector list", "a natural-language task and an LLM", "a recorded macro", "a WebDriver URL only"], 1, "You describe the task; the LLM decides the actions."]]),
    o("Quickstart: Agent and run", "Basics", 5, ["Create Agent(task=..., llm=...) and await agent.run().", "The result holds history and the final answer."], [["Minimal Browser-Use program?", "Create an Agent with a task and a chat model, then await agent.run().", "basic"]], [], { c: [["Run an agent", PY, `import asyncio
from browser_use import Agent, ChatOpenAI

async def main():
    agent = Agent(task="Find the price of the cheapest 1TB SSD on the demo store", llm=ChatOpenAI(model="gpt-4.1-mini"))
    history = await agent.run(max_steps=25)
    print(history.final_result())

asyncio.run(main())`]] }),
    o("Choosing and configuring the LLM", "Basics", 4, ["Vision-capable models read screenshots as well as the DOM.", "Smaller models are cheaper but fail more on complex pages."], [["Cheaper runs without losing reliability?", "A fast model for simple steps, a stronger one for planning, fewer steps and clear tasks.", "mid"]]),
    o("Browser settings and profiles", "Configuration", 4, ["Headless or headed, window size, a persistent user-data profile to keep logins.", "Connect to an existing Chrome when needed."], [["Keep the agent logged in?", "Reuse a browser profile (user data directory) that already has the session.", "mid"]]),
    o("Custom tools and actions", "Configuration", 4, ["Register Python functions as actions the agent can call (e.g. save to database).", "Keep each action small and well described."], [["Why add custom actions?", "To give the agent safe, deterministic abilities outside the browser.", "mid"]]),
    o("Structured output", "Configuration", 3, ["Pass a Pydantic model as the output format to get typed results.", "Validate before using."], [["Get JSON out of a browsing task?", "Define a Pydantic output model and read the parsed final result.", "basic"]]),
    o("Sensitive data and secrets", "Safety", 5, ["Pass credentials through the sensitive-data mechanism so the model sees placeholders, not real values.", "Limit allowed domains."], [["Why not put the password in the task text?", "The model and logs would see it; use placeholders and allowed domains.", "mid"]]),
    o("Security risks of browser agents", "Safety", 5, ["Web pages can contain prompt injection that hijacks the agent.", "Use allow-listed domains, human confirmation for payments or sends, and isolated profiles."], [["Biggest risk of letting an agent browse freely?", "Prompt injection from page content leading to harmful actions or data leaks.", "senior"]]),
    o("Reliability: steps, retries and prompts", "Production", 4, ["Set max_steps, write concrete tasks with success criteria.", "Inspect history to see where it went wrong."], [["Agent wanders off task?", "Tighten the task, add constraints and success criteria, cap steps and restrict domains.", "mid"]]),
    o("Use cases: QA, forms and research", "Production", 4, ["Exploratory QA, form filling, data collection and back-office work on sites without APIs.", "Pair with scripted tests for critical paths."], [["Use Browser-Use for regression tests?", "Better for exploration; keep deterministic Playwright tests for regressions.", "mid"]]),
    o("Agents vs Playwright: cost and speed", "Interview prep", 5, ["Each agent step costs an LLM call and seconds; a script costs milliseconds.", "Use agents where pages change or flows vary."], [["When is a browser agent worth it?", "When a task is varied, low volume, or the site has no API and changes often.", "mid"]]),
  ],

  celery: [
    o("Celery architecture", "Basics", 5, ["Producers send task messages to a broker; workers consume and run them; a result backend stores results.", "Brokers: Redis or RabbitMQ."], [["Explain Celery's components.", "Client app (producer), broker (queue), workers (consumers), optional result backend, and beat for schedules.", "basic"]],
      [["Which component stores task results?", ["Broker", "Worker", "Result backend", "Beat"], 2, "The result backend (e.g. Redis, a database) keeps results."]]),
    o("Defining and calling tasks", "Basics", 5, ["@app.task (or @shared_task) defines a task.", "delay(...) is shorthand; apply_async(args, countdown, eta, queue) gives options."], [["delay vs apply_async?", "delay is a shortcut; apply_async accepts options like countdown, eta, queue and retry settings.", "basic"]], [], { c: [["Task with retries", PY, `from celery import Celery

app = Celery("shop", broker="redis://localhost:6379/0", backend="redis://localhost:6379/1")

@app.task(bind=True, autoretry_for=(ConnectionError,), retry_backoff=True, max_retries=5, acks_late=True)
def send_receipt(self, order_id: int):
    order = load_order(order_id)
    email_receipt(order)   # must be safe to run twice

send_receipt.delay(42)`]] }),
    o("Brokers: Redis vs RabbitMQ", "Basics", 4, ["RabbitMQ: a full message broker with strong delivery features; Redis: simple and fast, also used as cache.", "Choose by reliability needs and operations."], [["Why RabbitMQ over Redis?", "Richer routing and delivery guarantees for critical workloads.", "mid"]]),
    o("Results and AsyncResult", "Basics", 3, ["AsyncResult(id).get(timeout) waits for a result.", "Don't block web requests waiting on results."], [["Why avoid result.get() in a web view?", "It blocks the request; poll or notify instead.", "mid"]]),
    o("Retries and backoff", "Reliability", 5, ["self.retry(exc=..., countdown=...) or autoretry_for with retry_backoff.", "Set max_retries."], [["Retry a flaky API call?", "autoretry_for the transient exceptions with exponential backoff and a retry limit.", "mid"]]),
    o("Idempotency and acks_late", "Reliability", 5, ["With acks_late, a task is acknowledged after it finishes, so a crash re-delivers it.", "Tasks must be safe to run more than once."], [["Why must Celery tasks be idempotent?", "Retries and redeliveries can run them again; duplicates must not double-charge or double-send.", "senior"]],
      [["acks_late=True means the message is acknowledged…", ["before running", "after the task finishes", "never", "on retry"], 1, "Late ack: after execution, so crashes cause redelivery."]]),
    o("Canvas: chain, group and chord", "Workflows", 4, ["chain runs tasks in sequence; group in parallel; chord runs a callback after a group.", "Signatures (.s()) describe calls."], [["Run a callback after parallel tasks?", "A chord: group of tasks plus a callback signature.", "mid"]]),
    o("Periodic tasks with Celery beat", "Workflows", 4, ["beat_schedule defines intervals or crontab schedules.", "Run exactly one beat process."], [["Why only one beat instance?", "Several would send every scheduled task multiple times.", "mid"]]),
    o("Routing and queues", "Scaling", 4, ["task_routes send tasks to named queues; workers consume chosen queues (-Q).", "Separate slow and fast work."], [["Stop slow reports delaying emails?", "Route them to separate queues with their own workers.", "mid"]]),
    o("Concurrency, prefetch and pools", "Scaling", 4, ["prefork (processes), threads, gevent/eventlet for I/O.", "worker_prefetch_multiplier=1 helps long tasks spread fairly."], [["Long tasks stuck behind others on one worker?", "Lower prefetch (1) and use acks_late so tasks spread across workers.", "senior"]]),
    o("Time limits and expiry", "Reliability", 3, ["time_limit and soft_time_limit stop runaway tasks.", "expires drops tasks that waited too long."], [["Soft vs hard time limit?", "Soft raises an exception the task can handle; hard kills the process.", "mid"]]),
    o("Monitoring with Flower", "Scaling", 3, ["Flower shows workers, tasks, failures and rates.", "Export metrics for alerts."], [["What to monitor?", "Queue length, task failure rate, runtime and worker health.", "basic"]]),
    o("Celery with Django and FastAPI", "Integration", 4, ["Django: celery.py app with autodiscover_tasks; FastAPI: send tasks from endpoints.", "Pass ids, not ORM objects."], [["Why pass ids to tasks?", "Messages must be serialisable and data may change; load fresh data in the task.", "mid"]]),
    o("Testing Celery tasks", "Integration", 3, ["Call the task function directly in unit tests.", "task_always_eager runs tasks inline (use carefully)."], [["Unit-test a task?", "Call it as a normal function (or .apply()) with mocked I/O.", "basic"]]),
    o("Celery interview questions", "Interview prep", 5, ["Architecture, brokers, retries, idempotency, canvas, beat, scaling.", "Compare with RQ, Dramatiq and cloud queues."], [["How do you guarantee a task runs exactly once?", "You can't fully; aim for at-least-once delivery with idempotent tasks and deduplication keys.", "senior"]]),
  ],
};
export default pack;
