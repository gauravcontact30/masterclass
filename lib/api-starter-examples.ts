/**
 * Short worked examples for the free API cards that have no signature or parameter list of their own (user request
 * 2026-12-10: "if contents are very less in each different card ... provide short code example and what can be adjust
 * inside that card"). Each holds a one-line summary (used only when the API has no stored one), a short, realistic
 * snippet in the API's own language, and what a reader would typically change. Keyed `${packageId}:${name}`.
 *
 * Server-only by use: lib/server/api-previews.ts reads it for the free APIs, so it stays out of the client bundle.
 */
export type ApiStarter = { summary: string; file: string; code: string; adjust: string[] };

const s = (summary: string, file: string, code: string, adjust: string[]): ApiStarter => ({ summary, file, code: code.trim(), adjust });

export const API_STARTERS: Record<string, ApiStarter> = {
  // ---------- AI tools ----------
  "aitools:useAssistant": s("React hook (AI SDK 4) that streams an OpenAI Assistants thread into your UI: its messages, the input box and the run status.", "chat.tsx", `
"use client";
import { useAssistant } from "@ai-sdk/react";

export function Chat() {
  const { status, messages, input, handleInputChange, submitMessage } =
    useAssistant({ api: "/api/assistant" });
  return (
    <form onSubmit={submitMessage}>
      {messages.map(m => <p key={m.id}>{m.role}: {m.content}</p>)}
      <input value={input} onChange={handleInputChange} disabled={status !== "awaiting_message"} />
    </form>
  );
}`, ["`api`: the route that creates the run on your server.", "`threadId`: resume an existing conversation instead of starting a new one.", "Removed in AI SDK 5: new code should use `useChat` with a route of its own."]),
  "aitools:PromptTemplate": s("A reusable prompt with named placeholders that LangChain fills in before the text reaches the model.", "prompt.ts", `
import { PromptTemplate } from "@langchain/core/prompts";

const prompt = PromptTemplate.fromTemplate(
  "Summarise {topic} for a {audience} in {words} words."
);
const text = await prompt.format({ topic: "vector search", audience: "PM", words: 50 });

// Or pipe it straight into a model
const chain = prompt.pipe(model);`, ["The `{placeholders}`: every one must be supplied to `format()` or `invoke()`.", "`prompt.partial({ audience: \"PM\" })` pre-fills values you reuse.", "Use `ChatPromptTemplate` instead when you need system and user roles."]),
  "aitools:createReactAgent": s("LangGraph's prebuilt agent: the model reasons, calls your tools and loops until it can answer.", "agent.ts", `
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { ChatOpenAI } from "@langchain/openai";
import { MemorySaver } from "@langchain/langgraph";

const agent = createReactAgent({
  llm: new ChatOpenAI({ model: "gpt-4o-mini" }),
  tools: [searchTool, calculatorTool],
  checkpointSaver: new MemorySaver(),
});
const result = await agent.invoke(
  { messages: [{ role: "user", content: "Weather in Pune?" }] },
  { configurable: { thread_id: "user-42" } },
);`, ["`tools`: what the agent is allowed to call; their descriptions steer when it calls them.", "`prompt`: a system prompt that sets its role and rules.", "`checkpointSaver` with a `thread_id` gives it memory across turns."]),
  "aitools:Qdrant": s("An open-source vector database: store embeddings with a JSON payload, then search by similarity with filters.", "search.ts", `
import { QdrantClient } from "@qdrant/js-client-rest";

const qdrant = new QdrantClient({ url: "http://localhost:6333" });
await qdrant.createCollection("docs", { vectors: { size: 1536, distance: "Cosine" } });
await qdrant.upsert("docs", {
  points: [{ id: 1, vector: embedding, payload: { title: "Intro", lang: "en" } }],
});
const hits = await qdrant.search("docs", {
  vector: queryEmbedding, limit: 5,
  filter: { must: [{ key: "lang", match: { value: "en" } }] },
});`, ["`size` must equal your embedding model's dimension.", "`distance`: Cosine, Dot or Euclid, to match how the model was trained.", "`filter` on payload fields narrows results before ranking."]),
  "aitools:LanguageModelV2": s("The AI SDK 5 provider interface every model implements, so `generateText` and `streamText` work with any provider.", "model.ts", `
import type { LanguageModelV2 } from "@ai-sdk/provider";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";

const model: LanguageModelV2 = process.env.USE_CLAUDE
  ? anthropic("claude-sonnet-4-5")
  : openai("gpt-4o-mini");

const { text } = await generateText({ model, prompt: "One line on RAG." });`, ["Swap providers by changing only the model line.", "`wrapLanguageModel({ model, middleware })` adds logging, caching or guardrails.", "A custom provider implements `doGenerate` and `doStream`."]),

  // ---------- Data, APIs, auth ----------
  "numpy:np.ctypeslib.c_intp": s("The ctypes integer type that matches NumPy's `intp` (pointer-sized), for passing shapes and strides to C.", "shapes.py", `
import ctypes
import numpy as np

c_intp = np.ctypeslib.c_intp            # same size as a C pointer
assert ctypes.sizeof(c_intp) == np.dtype(np.intp).itemsize

arr = np.zeros((3, 4))
dims = (c_intp * arr.ndim)(*arr.shape)   # npy_intp* for a C function
lib.process(arr.ctypes.data_as(ctypes.c_void_p), dims, arr.ndim)`, ["Use it wherever the C signature says `npy_intp` or `Py_ssize_t`.", "Pair it with `np.ctypeslib.ndpointer` in `argtypes` to type-check arrays.", "Never hard-code `c_long`: its size differs on Windows."]),
  "pandas:Copy-on-Write": s("Every derived DataFrame or Series behaves as a copy, so changing one never silently changes another.", "cow.py", `
import pandas as pd
pd.options.mode.copy_on_write = True    # the default from pandas 3.0

df = pd.DataFrame({"a": [1, 2, 3]})
col = df["a"]
col.iloc[0] = 100          # copies on write: df is unchanged

df.loc[df["a"] > 1, "a"] = 0   # modify the parent in one step instead`, ["Turn it on now to find code that relied on views.", "Replace chained assignment `df[\"a\"][0] = x` with `df.loc[0, \"a\"] = x`.", "Drop defensive `.copy()` calls: they are no longer needed."]),
  "graphql:N+1 problem": s("Resolving a list then one query per item; batching with DataLoader turns N+1 queries into 2.", "loaders.js", `
import DataLoader from "dataloader";

// Create per request, so the cache never leaks between users
export const makeLoaders = () => ({
  author: new DataLoader(async (ids) => {
    const rows = await db.author.findMany({ where: { id: { in: ids } } });
    return ids.map(id => rows.find(r => r.id === id) ?? null);
  }),
});

const resolvers = { Book: { author: (book, _, ctx) => ctx.loaders.author.load(book.authorId) } };`, ["Return results in the same order as the keys.", "`{ cache: false }` when data must be fresh on every load.", "`maxBatchSize` caps the `IN (...)` list for large pages."]),
  "graphql:ApolloProvider": s("Puts an Apollo Client in React context so `useQuery` and `useMutation` work anywhere below it.", "app.tsx", `
import { ApolloClient, InMemoryCache, ApolloProvider } from "@apollo/client";

const client = new ApolloClient({
  uri: "/graphql",
  cache: new InMemoryCache(),
});

export function App() {
  return <ApolloProvider client={client}><Books /></ApolloProvider>;
}`, ["`uri`, or a `link` chain for auth headers and retries.", "`InMemoryCache({ typePolicies })` for pagination and custom ids.", "Wrap as high as possible: hooks outside it throw."]),
  "conform:progressive enhancement": s("Forms submit and validate on the server even before JavaScript loads; Conform adds client validation on top.", "form.tsx", `
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod";

const [lastResult, action] = useActionState(signup, undefined);
const [form, fields] = useForm({
  lastResult,                                   // server errors, shown without JS
  onValidate: ({ formData }) => parseWithZod(formData, { schema }),
  shouldValidate: "onBlur",
});
// <form id={form.id} onSubmit={form.onSubmit} action={action} noValidate>`, ["`shouldValidate`: onSubmit, onBlur or onInput.", "Reuse the same Zod `schema` on the server action.", "`shouldRevalidate` controls re-checking after the first error."]),
  "clerk:User": s("The signed-in user's profile on the server: names, email addresses, metadata and sign-in details.", "page.tsx", `
import { currentUser } from "@clerk/nextjs/server";

export default async function Page() {
  const user = await currentUser();
  if (!user) return <p>Please sign in.</p>;
  return (
    <p>Hi {user.firstName} ({user.primaryEmailAddress?.emailAddress})
      · plan: {String(user.publicMetadata.plan ?? "free")}</p>
  );
}`, ["`publicMetadata` for roles and plans the client may read.", "`privateMetadata` for server-only values.", "Use `auth()` instead when you only need the user id: it makes no API call."]),
  "clerk:authMiddleware": s("Clerk v4 middleware that protected every route but the public ones; replaced by `clerkMiddleware` in Core 2.", "middleware.ts", `
// Clerk v4 (deprecated)
import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: ["/", "/pricing", "/api/webhooks(.*)"],
});

export const config = { matcher: ["/((?!.+\\\\.[\\\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"] };`, ["`publicRoutes`: pages anyone can open.", "`afterAuth` for custom redirects, e.g. onboarding.", "Migrating: `clerkMiddleware()` with `createRouteMatcher` and `auth.protect()`."]),

  // ---------- Testing (JS) ----------
  "cypress:exist": s("Asserts that an element is in the DOM (or, with `not.exist`, that it is gone), retrying until the timeout.", "toast.cy.js", `
cy.get("[data-cy=save]").click();
cy.get("[data-cy=toast]").should("exist").and("contain", "Saved");
cy.get("[data-cy=spinner]").should("not.exist");

// Existence is not visibility
cy.get("[data-cy=menu]").should("exist").and("not.be.visible");`, ["`not.exist` waits for removal: useful after closing dialogs.", "Add `{ timeout: 10000 }` to `cy.get` for slow pages.", "Use `be.visible` when the user must actually see it."]),
  "cypress:afterEach": s("A hook that runs after every test in its block, for cleanup Cypress itself does not do.", "cart.cy.js", `
describe("cart", () => {
  beforeEach(() => cy.task("db:seed"));
  afterEach(() => {
    cy.clearLocalStorage();
    cy.task("db:reset");
  });

  it("adds an item", () => {
    cy.visit("/shop");
    cy.contains("Add to cart").click();
  });
});`, ["Prefer cleaning in `beforeEach`: afterEach is skipped if you stop mid-run.", "Put hooks in `cypress/support/e2e.js` to apply to every spec.", "Use `cy.task` for database work: it runs in Node."]),

  // ---------- Concepts ----------
  "aws:Cold Start": s("The extra delay when Lambda creates a new execution environment and runs your init code before the first request.", "handler.mjs", `
// Init: runs once per environment (the cold start)
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
const client = new DynamoDBClient({});
const config = await loadConfig();      // top-level await, done once

export const handler = async (event) => {
  // Runs on every invocation, reusing client and config
  return { statusCode: 200, body: JSON.stringify(await getItems(client)) };
};`, ["Keep the bundle small and imports narrow.", "Provisioned concurrency or SnapStart for latency-critical paths.", "More memory also means more CPU during init."]),
  "git:Working tree": s("The files you edit on disk: Git compares them with the index (staged) and the last commit (HEAD).", "terminal.sh", `
git status                 # working tree vs index vs HEAD
git diff                   # unstaged changes
git diff --staged          # what the next commit holds
git restore app.js         # discard working-tree changes
git stash push -m "wip"    # set changes aside, clean tree`, ["`git restore --staged` unstages without losing edits.", "`git worktree add ../hotfix main` gives a second working tree.", "`.gitignore` keeps build output out of `status`."]),
  "postgresql:MVCC": s("Each transaction sees a consistent snapshot: writers create new row versions instead of blocking readers.", "mvcc.sql", `
-- Session A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM accounts WHERE id = 1;   -- 100

-- Session B: UPDATE accounts SET balance = 50 WHERE id = 1; COMMIT;

SELECT balance FROM accounts WHERE id = 1;   -- still 100 (A's snapshot)
COMMIT;

VACUUM (VERBOSE) accounts;                   -- reclaim dead row versions`, ["Isolation level: READ COMMITTED (default), REPEATABLE READ, SERIALIZABLE.", "Autovacuum settings per table for write-heavy tables.", "Avoid long-open transactions: they stop VACUUM cleaning up."]),
  "linux:Daemons": s("Background services started at boot and managed by systemd: no terminal, logs in the journal.", "terminal.sh", `
systemctl status nginx
sudo systemctl enable --now nginx     # start now and at every boot
sudo systemctl restart nginx
journalctl -u nginx -f --since "10 min ago"`, ["`Restart=on-failure` in the unit file for self-healing.", "`User=` to run as an unprivileged account.", "`systemctl edit nginx` adds overrides without touching the original."]),
  "linux:File permissions": s("Read, write and execute bits for the owner, the group and everyone else decide who can use each file.", "terminal.sh", `
ls -l deploy.sh             # -rw-r--r--  owner | group | others
chmod u+x deploy.sh         # let the owner execute it
chmod 640 secrets.env       # rw- r-- ---
sudo chown app:app /srv/app -R
umask 027                   # default for new files: no access for others`, ["Numeric modes: read 4, write 2, execute 1.", "`chmod g+s` on a folder keeps new files in its group.", "Execute on a directory means \"may enter it\"."]),
  "go:time.Now": s("Returns the current local time, with a monotonic clock reading for measuring elapsed time safely.", "main.go", `
start := time.Now()
doWork()
fmt.Println("took", time.Since(start))

deadline := time.Now().Add(30 * time.Second)
fmt.Println(time.Now().UTC().Format(time.RFC3339))
if time.Now().After(deadline) { return errTimeout }`, ["`.UTC()` before storing or comparing across machines.", "Layouts use the reference date `2006-01-02 15:04:05`.", "Inject a clock function in code you want to test."]),
  "supabase:Storage buckets": s("Folders for files in Supabase Storage, public or private, protected by Row Level Security policies.", "upload.ts", `
const path = \`\${userId}/avatar.png\`;
const { error } = await supabase.storage
  .from("avatars")
  .upload(path, file, { upsert: true, contentType: "image/png" });

// Private bucket: a link that expires in an hour
const { data } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);`, ["Public buckets: `getPublicUrl`; private: `createSignedUrl`.", "Prefix paths with the user id so RLS policies can match them.", "`cacheControl` on upload for CDN caching."]),
  "nestjs:applyIsOptionalDecorator": s("Marks one property of a DTO as optional for class-validator, as `PartialType` does for every field.", "update-user.dto.ts", `
import { applyIsOptionalDecorator } from "@nestjs/mapped-types";
import { IsString } from "class-validator";

export class UpdateUserDto {
  @IsString()
  nickname?: string;
}

// Validation now skips nickname when it is missing
applyIsOptionalDecorator(UpdateUserDto, "nickname");`, ["Mostly used inside custom mapped types.", "For whole DTOs, `PartialType(CreateUserDto)` is simpler.", "Import from `@nestjs/swagger` instead to keep OpenAPI docs in step."]),
  "n8n:Workflows": s("A chain of nodes started by a trigger; each node receives the previous node's items and passes its own on.", "code-node.js", `
// Code node, "Run once for all items"
return $input.all()
  .filter(item => item.json.email)
  .map(item => ({
    json: {
      email: item.json.email.toLowerCase(),
      source: "signup-form",
      receivedAt: $now.toISO(),
    },
  }));`, ["Trigger: Webhook, Schedule or an app event.", "Error Workflow setting to alert on failures.", "Pin data on a node to test later steps without re-running the trigger."]),

  // ---------- AWS: S3, EC2 ----------
  "aws-s3:aws s3 cp": s("Copies files to, from or between S3 buckets, one file or a whole folder.", "terminal.sh", `
aws s3 cp report.pdf s3://my-bucket/reports/
aws s3 cp s3://my-bucket/reports/ ./reports --recursive
aws s3 cp dist/ s3://my-site/ --recursive \\
  --exclude "*.map" --cache-control "max-age=3600"`, ["`--recursive` with `--exclude` / `--include` filters.", "`--storage-class STANDARD_IA` for rarely read files.", "`--dryrun` shows what would be copied."]),
  "aws-s3:AWS::S3::Bucket": s("The CloudFormation resource that creates an S3 bucket with its versioning, encryption and access settings.", "template.yaml", `
Resources:
  UploadsBucket:
    Type: AWS::S3::Bucket
    DeletionPolicy: Retain
    Properties:
      VersioningConfiguration: { Status: Enabled }
      PublicAccessBlockConfiguration:
        BlockPublicAcls: true
        BlockPublicPolicy: true
        IgnorePublicAcls: true
        RestrictPublicBuckets: true`, ["`DeletionPolicy: Retain` keeps data if the stack is deleted.", "`LifecycleConfiguration` to expire or archive old objects.", "Leave `BucketName` out so names never collide."]),
  "aws-s3:Storage classes": s("Price tiers for S3 objects, trading storage cost against retrieval cost and speed.", "terminal.sh", `
# Upload straight into a cheaper class
aws s3 cp backup.tar s3://my-bucket/ --storage-class STANDARD_IA

# Or move objects automatically as they age (lifecycle.json)
aws s3api put-bucket-lifecycle-configuration --bucket my-bucket \\
  --lifecycle-configuration file://lifecycle.json`, ["STANDARD_IA / ONEZONE_IA for monthly access.", "GLACIER_IR, GLACIER, DEEP_ARCHIVE for archives.", "INTELLIGENT_TIERING when access patterns are unknown."]),
  "aws-ec2:aws ec2 run-instances": s("Launches one or more EC2 instances from an AMI.", "terminal.sh", `
aws ec2 run-instances \\
  --image-id resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \\
  --instance-type t3.micro \\
  --subnet-id subnet-0123456789abcdef0 \\
  --security-group-ids sg-0123456789abcdef0 \\
  --iam-instance-profile Name=web-profile \\
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=web}]'`, ["`--count` to launch several.", "`--user-data file://init.sh` runs a script on first boot.", "`resolve:ssm:` always picks the latest AMI."]),
  "aws-ec2:AWS::EC2::Instance": s("The CloudFormation resource for a single EC2 instance.", "template.yaml", `
WebServer:
  Type: AWS::EC2::Instance
  Properties:
    ImageId: "{{resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64}}"
    InstanceType: t3.micro
    SubnetId: !Ref PublicSubnet
    SecurityGroupIds: [!Ref WebSG]
    IamInstanceProfile: !Ref WebProfile
    Tags: [{ Key: Name, Value: web }]`, ["`UserData` with `Fn::Base64` for boot scripts.", "Changing `ImageId` replaces the instance.", "For fleets, use a Launch Template and Auto Scaling group."]),
  "aws-ec2:Instance types": s("Families of CPU, memory and network sizes: t (burstable), m (general), c (compute), r (memory), g (GPU).", "terminal.sh", `
aws ec2 describe-instance-types \\
  --instance-types t3.micro m7g.large c7i.xlarge \\
  --query "InstanceTypes[].[InstanceType,VCpuInfo.DefaultVCpus,MemoryInfo.SizeInMiB]" \\
  --output table`, ["A `g` in the name (m7g) means ARM Graviton: cheaper per vCPU.", "t-series runs on CPU credits: watch `CPUCreditBalance`.", "Right-size with Compute Optimizer recommendations."]),
  "aws-ec2:Elastic Load Balancing": s("Spreads traffic across healthy targets: ALB for HTTP, NLB for TCP/UDP, GWLB for appliances.", "terminal.sh", `
aws elbv2 create-load-balancer --name web-alb --type application \\
  --subnets subnet-aaa subnet-bbb --security-groups sg-123

aws elbv2 create-target-group --name web-tg --protocol HTTP --port 80 \\
  --vpc-id vpc-123 --health-check-path /health`, ["Health check path and thresholds decide when targets leave.", "Listener rules route by path or host.", "Deregistration delay lets in-flight requests finish."]),

  // ---------- AWS: Lambda ----------
  "aws-lambda:Context": s("The second handler argument: request id, function name, memory and how much time is left.", "handler.ts", `
import type { Context, APIGatewayProxyEventV2 } from "aws-lambda";

export const handler = async (event: APIGatewayProxyEventV2, context: Context) => {
  console.log(context.awsRequestId, context.functionName);
  if (context.getRemainingTimeInMillis() < 5000) {
    return { statusCode: 503, body: "Try again" };
  }
  return { statusCode: 200, body: "ok" };
};`, ["`getRemainingTimeInMillis()` to stop work before the timeout.", "Log `awsRequestId` to trace one request.", "`callbackWaitsForEmptyEventLoop = false` for kept-open DB pools."]),
  "aws-lambda:APIGatewayProxyEventV2": s("The type of the event an HTTP API (payload 2.0) or a function URL sends to Lambda.", "handler.ts", `
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";

export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
  const id = event.pathParameters?.id;
  const raw = event.isBase64Encoded ? Buffer.from(event.body ?? "", "base64").toString() : event.body;
  const body = raw ? JSON.parse(raw) : {};
  return { statusCode: 200, body: JSON.stringify({ id, method: event.requestContext.http.method, body }) };
};`, ["`queryStringParameters` and `cookies` are on the event too.", "Check `isBase64Encoded` before parsing the body.", "REST APIs send the v1 shape: `APIGatewayProxyEvent`."]),
  "aws-lambda:aws lambda invoke": s("Calls a Lambda function from the command line and saves its response to a file.", "terminal.sh", `
aws lambda invoke --function-name orders \\
  --cli-binary-format raw-in-base64-out \\
  --payload '{"orderId": 981}' \\
  response.json && cat response.json

aws lambda invoke --function-name orders --invocation-type Event out.json  # async`, ["`--invocation-type Event` for fire-and-forget.", "`--log-type Tail` returns the last 4 KB of logs.", "`--qualifier` to call a version or alias."]),
  "aws-lambda:AWS_LAMBDA_FUNCTION_NAME": s("A reserved variable Lambda sets to the function's name, so code knows where it is running.", "handler.mjs", `
export const handler = async () => {
  const name = process.env.AWS_LAMBDA_FUNCTION_NAME;
  const version = process.env.AWS_LAMBDA_FUNCTION_VERSION;
  const isLambda = Boolean(name);           // false in local tests
  console.log(\`\${name}@\${version} in \${process.env.AWS_REGION}\`);
};`, ["Reserved: you cannot set or override it.", "Related: `AWS_LAMBDA_FUNCTION_MEMORY_SIZE`, `AWS_REGION`.", "Use it to tag metrics and logs."]),
  "aws-lambda:Runtimes": s("The language environment Lambda runs your code in (nodejs22.x, python3.13, java21...) or your own image.", "terminal.sh", `
aws lambda get-function-configuration --function-name orders \\
  --query "[Runtime,Architectures]"

aws lambda update-function-configuration --function-name orders \\
  --runtime nodejs22.x`, ["Move before a runtime's deprecation date.", "`--architectures arm64` for Graviton: often ~20% cheaper.", "`provided.al2023` for Go, Rust or custom runtimes."]),

  // ---------- AWS: DynamoDB ----------
  "aws-dynamodb:paginateQuery": s("Walks every page of a DynamoDB query with `for await`, following `LastEvaluatedKey` for you.", "orders.ts", `
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, paginateQuery } from "@aws-sdk/lib-dynamodb";

const doc = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const pages = paginateQuery({ client: doc, pageSize: 100 }, {
  TableName: "Orders",
  KeyConditionExpression: "pk = :pk",
  ExpressionAttributeValues: { ":pk": "USER#42" },
});
for await (const page of pages) for (const item of page.Items ?? []) console.log(item);`, ["`pageSize` sets `Limit` per request.", "`startingToken` resumes from a saved key.", "Break out early to stop reading (and paying for) pages."]),
  "aws-dynamodb:KeyConditionExpression": s("Picks the items a Query reads: an exact partition key, plus an optional condition on the sort key.", "orders.ts", `
import { QueryCommand } from "@aws-sdk/lib-dynamodb";

const { Items } = await doc.send(new QueryCommand({
  TableName: "Orders",
  KeyConditionExpression: "pk = :pk AND begins_with(sk, :year)",
  ExpressionAttributeValues: { ":pk": "USER#42", ":year": "ORDER#2026" },
  ScanIndexForward: false,      // newest first
}));`, ["Sort-key operators: =, <, >, BETWEEN, begins_with.", "`ScanIndexForward: false` reverses order.", "`FilterExpression` runs after the read: it does not cut cost."]),
  "aws-dynamodb:ExpressionAttributeNames": s("Placeholders (`#name`) for attribute names that are reserved words or contain special characters.", "users.ts", `
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";

await doc.send(new UpdateCommand({
  TableName: "Users",
  Key: { pk: "USER#42" },
  UpdateExpression: "SET #status = :s, #name = :n",
  ExpressionAttributeNames: { "#status": "status", "#name": "name" },
  ExpressionAttributeValues: { ":s": "active", ":n": "Asha" },
}));`, ["Needed for reserved words like `status`, `name`, `date`.", "Also for nested names with dots: `#a.#b`.", "Every `#placeholder` defined must be used, or the call fails."]),
  "aws-dynamodb:aws dynamodb put-item": s("Writes one item from the command line, replacing any item with the same key.", "terminal.sh", `
aws dynamodb put-item --table-name Users \\
  --item '{"pk": {"S": "USER#42"}, "name": {"S": "Asha"}, "age": {"N": "29"}}' \\
  --condition-expression "attribute_not_exists(pk)" \\
  --return-consumed-capacity TOTAL`, ["`--condition-expression` stops overwrites.", "Values use type tags: S, N, BOOL, L, M.", "`--return-values ALL_OLD` shows what was replaced."]),
  "aws-dynamodb:AWS::DynamoDB::Table": s("The CloudFormation resource for a DynamoDB table: keys, billing mode, indexes and backups.", "template.yaml", `
OrdersTable:
  Type: AWS::DynamoDB::Table
  Properties:
    BillingMode: PAY_PER_REQUEST
    AttributeDefinitions:
      - { AttributeName: pk, AttributeType: S }
      - { AttributeName: sk, AttributeType: S }
    KeySchema:
      - { AttributeName: pk, KeyType: HASH }
      - { AttributeName: sk, KeyType: RANGE }
    PointInTimeRecoverySpecification: { PointInTimeRecoveryEnabled: true }`, ["Define only key attributes in `AttributeDefinitions`.", "`GlobalSecondaryIndexes` for other access patterns.", "`TimeToLiveSpecification` to expire items automatically."]),
  "aws-dynamodb:Partition key": s("The attribute DynamoDB hashes to place an item; high-cardinality keys spread load evenly.", "orders.ts", `
import { PutCommand } from "@aws-sdk/lib-dynamodb";

// pk spreads users across partitions; sk sorts each user's orders
await doc.send(new PutCommand({
  TableName: "Orders",
  Item: { pk: "USER#42", sk: "ORDER#2026-12-10#981", total: 499 },
}));`, ["Avoid hot keys like a single `status` or date value.", "Prefix types (`USER#`, `ORDER#`) for single-table designs.", "Add a random suffix to shard very hot keys."]),
  "aws-dynamodb:DAX": s("An in-memory cache in front of DynamoDB that serves repeated reads in microseconds.", "terminal.sh", `
aws dax create-cluster --cluster-name users-cache \\
  --node-type dax.t3.small --replication-factor 3 \\
  --iam-role-arn arn:aws:iam::123456789012:role/DAXServiceRole \\
  --subnet-group-name dax-subnets

# The app then reads through the DAX client using the cluster endpoint`, ["Item cache TTL in the parameter group (default 5 minutes).", "Serves eventually consistent reads only.", "Worth it for read-heavy, repeated keys; not for write-heavy tables."]),

  // ---------- AWS: RDS, API Gateway, messaging, IAM ----------
  "aws-rds:aws rds describe-db-instances": s("Lists RDS databases with their engine, status, endpoint and settings.", "terminal.sh", `
aws rds describe-db-instances \\
  --query "DBInstances[].[DBInstanceIdentifier,Engine,DBInstanceStatus,Endpoint.Address]" \\
  --output table

aws rds describe-db-instances --db-instance-identifier prod-db`, ["`--db-instance-identifier` for one database.", "`--filters Name=engine,Values=postgres` to narrow the list.", "`--query` picks only the fields you need."]),
  "aws-rds:Multi-AZ deployment": s("A standby copy in another Availability Zone that RDS fails over to automatically.", "terminal.sh", `
aws rds modify-db-instance --db-instance-identifier prod-db \\
  --multi-az --apply-immediately

# Rehearse a failover
aws rds reboot-db-instance --db-instance-identifier prod-db --force-failover`, ["Standby is not readable: use read replicas for read scaling.", "Connect via the endpoint name, never an IP.", "Multi-AZ DB clusters add two readable standbys."]),
  "aws-apigateway:aws apigatewayv2 create-api": s("Creates an HTTP or WebSocket API; with `--target` it is a one-step proxy to a Lambda.", "terminal.sh", `
aws apigatewayv2 create-api --name orders-api --protocol-type HTTP \\
  --target arn:aws:lambda:ap-south-1:123456789012:function:orders \\
  --cors-configuration AllowOrigins=https://example.com,AllowMethods=GET,POST`, ["`--protocol-type WEBSOCKET` with `--route-selection-expression`.", "The Lambda needs `lambda add-permission` for API Gateway.", "Add a JWT authorizer for auth."]),
  "aws-apigateway:AWS::ApiGatewayV2::Api": s("The CloudFormation resource for an HTTP or WebSocket API in API Gateway v2.", "template.yaml", `
HttpApi:
  Type: AWS::ApiGatewayV2::Api
  Properties:
    Name: orders-api
    ProtocolType: HTTP
    CorsConfiguration:
      AllowOrigins: ["https://example.com"]
      AllowMethods: [GET, POST]
      AllowHeaders: [authorization, content-type]`, ["Add `Route`, `Integration` and `Stage` resources to serve traffic.", "`$default` stage with `AutoDeploy: true`.", "`DisableExecuteApiEndpoint` when only a custom domain is allowed."]),
  "aws-messaging:aws sqs send-message": s("Puts one message on an SQS queue from the command line.", "terminal.sh", `
aws sqs send-message \\
  --queue-url https://sqs.ap-south-1.amazonaws.com/123456789012/orders \\
  --message-body '{"orderId": 981}' \\
  --delay-seconds 10 \\
  --message-attributes 'type={DataType=String,StringValue=created}'`, ["FIFO queues need `--message-group-id`.", "`--delay-seconds` up to 900.", "`send-message-batch` for up to 10 at once."]),
  "aws-messaging:AWS::SQS::Queue": s("The CloudFormation resource for an SQS queue, usually paired with a dead-letter queue.", "template.yaml", `
OrdersQueue:
  Type: AWS::SQS::Queue
  Properties:
    VisibilityTimeout: 60
    MessageRetentionPeriod: 345600
    RedrivePolicy:
      deadLetterTargetArn: !GetAtt OrdersDLQ.Arn
      maxReceiveCount: 5
OrdersDLQ:
  Type: AWS::SQS::Queue`, ["Visibility timeout at least 6x the consumer's timeout.", "`maxReceiveCount` before a message moves to the DLQ.", "`FifoQueue: true` (name ends in .fifo) for ordering."]),
  "aws-iam:aws iam create-role": s("Creates an IAM role with a trust policy that says who may assume it.", "terminal.sh", `
aws iam create-role --role-name lambda-orders \\
  --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}'

aws iam attach-role-policy --role-name lambda-orders \\
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole`, ["`Principal`: the service or account allowed to assume it.", "`--max-session-duration` for long jobs.", "`--permissions-boundary` to cap what it can ever do."]),
  "aws-iam:AWS::IAM::Role": s("The CloudFormation resource for an IAM role: who may assume it and what it may do.", "template.yaml", `
OrdersFnRole:
  Type: AWS::IAM::Role
  Properties:
    AssumeRolePolicyDocument:
      Version: "2012-10-17"
      Statement:
        - Effect: Allow
          Principal: { Service: lambda.amazonaws.com }
          Action: sts:AssumeRole
    ManagedPolicyArns:
      - arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole`, ["`Policies` for inline, least-privilege statements.", "Leave out `RoleName` to avoid replacement conflicts.", "Scope `Resource` to exact ARNs, not `*`."]),
  "aws-iam:IAM Access Analyzer": s("Finds resources shared outside your account and checks policies for mistakes before you deploy them.", "terminal.sh", `
aws accessanalyzer create-analyzer --analyzer-name account-analyzer --type ACCOUNT

aws accessanalyzer list-findings \\
  --analyzer-arn arn:aws:access-analyzer:ap-south-1:123456789012:analyzer/account-analyzer \\
  --filter '{"status": {"eq": ["ACTIVE"]}}'

aws accessanalyzer validate-policy --policy-type IDENTITY_POLICY --policy-document file://policy.json`, ["`--type ORGANIZATION` to cover every account.", "Archive rules for expected sharing.", "`validate-policy` in CI catches errors before deploy."]),
  "aws-iam:AWS_ACCESS_KEY_ID": s("The environment variable every AWS SDK and the CLI read for an access key, ahead of config files.", "terminal.sh", `
export AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
export AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
export AWS_SESSION_TOKEN=...          # only for temporary credentials
export AWS_REGION=ap-south-1

aws sts get-caller-identity           # who these keys belong to`, ["Prefer roles or `aws sso login` over long-lived keys.", "Env vars override `~/.aws/credentials` profiles.", "Never commit them: use your CI's secret store."]),

  // ---------- AWS: CloudFront, Cognito, Bedrock ----------
  "aws-cloudfront:aws cloudfront create-invalidation": s("Removes cached copies from CloudFront edges so the next request fetches the new file.", "terminal.sh", `
aws cloudfront create-invalidation \\
  --distribution-id E1ABCDEF2GHIJK \\
  --paths "/index.html" "/assets/*"`, ["Wildcards count as one path toward the free monthly quota.", "Prefer versioned file names: no invalidation needed.", "`get-invalidation` shows when it has finished."]),
  "aws-cloudfront:AWS::CloudFront::Distribution": s("The CloudFormation resource for a CloudFront CDN: origins, cache behaviour and TLS.", "template.yaml", `
CDN:
  Type: AWS::CloudFront::Distribution
  Properties:
    DistributionConfig:
      Enabled: true
      DefaultRootObject: index.html
      Origins:
        - Id: site
          DomainName: !GetAtt SiteBucket.RegionalDomainName
          S3OriginConfig: { OriginAccessIdentity: "" }
          OriginAccessControlId: !GetAtt SiteOAC.Id
      DefaultCacheBehavior:
        TargetOriginId: site
        ViewerProtocolPolicy: redirect-to-https
        CachePolicyId: 658327ea-f89d-4fab-a63d-7e88639e58f6   # CachingOptimized`, ["`Aliases` plus `ViewerCertificate` for your own domain.", "`CacheBehaviors` for per-path rules like `/api/*`.", "`PriceClass` to limit edge regions and cost."]),
  "aws-cognito:aws cognito-idp admin-create-user": s("Creates a user in a Cognito user pool as an administrator, optionally emailing a temporary password.", "terminal.sh", `
aws cognito-idp admin-create-user \\
  --user-pool-id ap-south-1_AbCdEf123 \\
  --username asha@example.com \\
  --user-attributes Name=email,Value=asha@example.com Name=email_verified,Value=true \\
  --desired-delivery-mediums EMAIL`, ["`--message-action SUPPRESS` to skip the invite email.", "`--temporary-password` to set one yourself.", "`admin-add-user-to-group` right after for roles."]),
  "aws-cognito:AWS::Cognito::UserPool": s("The CloudFormation resource for a Cognito user directory: sign-in, password rules and MFA.", "template.yaml", `
UserPool:
  Type: AWS::Cognito::UserPool
  Properties:
    UserPoolName: app-users
    UsernameAttributes: [email]
    AutoVerifiedAttributes: [email]
    MfaConfiguration: OPTIONAL
    EnabledMfas: [SOFTWARE_TOKEN_MFA]
    Policies:
      PasswordPolicy: { MinimumLength: 12, RequireNumbers: true, RequireSymbols: true }`, ["`LambdaConfig` for triggers like pre-sign-up.", "`AccountRecoverySetting` for verified email first.", "Add a `UserPoolClient` for each app."]),
  "aws-bedrock:aws bedrock list-foundation-models": s("Lists the foundation models Bedrock offers in a region, with what each supports.", "terminal.sh", `
aws bedrock list-foundation-models --by-provider anthropic \\
  --query "modelSummaries[].[modelId,inferenceTypesSupported[0]]" --output table

aws bedrock list-foundation-models --by-output-modality IMAGE`, ["`--region`: availability differs by region.", "`--by-inference-type ON_DEMAND` for pay-per-token models.", "Request model access in the console before first use."]),
  "aws-bedrock:AWS::Bedrock::Agent": s("The CloudFormation resource for a Bedrock agent: its model, instructions and tools.", "template.yaml", `
SupportAgent:
  Type: AWS::Bedrock::Agent
  Properties:
    AgentName: support-agent
    FoundationModel: anthropic.claude-3-5-sonnet-20240620-v1:0
    Instruction: "Answer billing questions using the order tools. Be concise and cite the order id."
    AgentResourceRoleArn: !GetAtt AgentRole.Arn
    IdleSessionTTLInSeconds: 600
    AutoPrepare: true`, ["`ActionGroups` connect Lambda tools or an OpenAPI schema.", "`KnowledgeBases` for retrieval over your documents.", "`GuardrailConfiguration` to filter content."]),
  "aws-bedrock:Converse API": s("One request shape for every Bedrock chat model: messages in, a message out, with tool use and streaming.", "converse.py", `
import boto3

client = boto3.client("bedrock-runtime", region_name="us-east-1")
response = client.converse(
    modelId="anthropic.claude-3-5-sonnet-20240620-v1:0",
    system=[{"text": "You are a concise AWS tutor."}],
    messages=[{"role": "user", "content": [{"text": "Explain DynamoDB in one line."}]}],
    inferenceConfig={"maxTokens": 200, "temperature": 0.3},
)
print(response["output"]["message"]["content"][0]["text"])`, ["Change `modelId` only to switch models.", "`converse_stream` for token-by-token output.", "`usage` in the response reports tokens for cost tracking."]),
  "aws-bedrock:toolConfig": s("The Converse API option that lists the tools a model may call, each with a JSON schema for its input.", "tools.py", `
tool_config = {"tools": [{"toolSpec": {
    "name": "get_order",
    "description": "Look up an order by its id",
    "inputSchema": {"json": {
        "type": "object",
        "properties": {"order_id": {"type": "string"}},
        "required": ["order_id"],
    }},
}}]}
response = client.converse(modelId=model_id, messages=messages, toolConfig=tool_config)
if response["stopReason"] == "tool_use":
    ...  # run the tool, then send a toolResult message back`, ["`toolChoice`: auto, any, or one named tool.", "Clear `description`s decide when the model calls a tool.", "Reply with a `toolResult` that has the same `toolUseId`."]),

  // ---------- AWS: Step Functions, CloudFormation, CDK, CI/CD ----------
  "aws-stepfunctions:aws stepfunctions start-execution": s("Starts a run of a state machine with a JSON input.", "terminal.sh", `
aws stepfunctions start-execution \\
  --state-machine-arn arn:aws:states:ap-south-1:123456789012:stateMachine:orders \\
  --name order-981 \\
  --input '{"orderId": 981}'`, ["`--name` must be unique: it makes retries idempotent.", "Express workflows: `start-sync-execution` returns the result.", "`describe-execution` to check its status."]),
  "aws-stepfunctions:AWS::StepFunctions::StateMachine": s("The CloudFormation resource for a Step Functions workflow and its states.", "template.yaml", `
OrderFlow:
  Type: AWS::StepFunctions::StateMachine
  Properties:
    RoleArn: !GetAtt FlowRole.Arn
    Definition:
      StartAt: Charge
      States:
        Charge:
          Type: Task
          Resource: arn:aws:states:::lambda:invoke
          Parameters: { FunctionName: !Ref ChargeFn, "Payload.$": "$" }
          Retry: [{ ErrorEquals: ["States.TaskFailed"], MaxAttempts: 3, BackoffRate: 2 }]
          End: true`, ["`StateMachineType: EXPRESS` for high-volume, short runs.", "`Retry` and `Catch` on each Task.", "`DefinitionSubstitutions` to inject ARNs."]),
  "aws-cloudformation:waitUntilStackCreateComplete": s("Polls CloudFormation until a stack finishes creating, and throws if it fails or times out.", "deploy.ts", `
import { CloudFormationClient, CreateStackCommand, waitUntilStackCreateComplete } from "@aws-sdk/client-cloudformation";

const cfn = new CloudFormationClient({});
await cfn.send(new CreateStackCommand({ StackName: "app", TemplateBody: template, Capabilities: ["CAPABILITY_IAM"] }));
await waitUntilStackCreateComplete(
  { client: cfn, maxWaitTime: 900 },
  { StackName: "app" },
);`, ["`maxWaitTime` in seconds.", "`minDelay` / `maxDelay` tune polling.", "Siblings: `waitUntilStackUpdateComplete`, `waitUntilStackDeleteComplete`."]),
  "aws-cloudformation:cfn-lint": s("Checks CloudFormation templates against the resource specs and best-practice rules before you deploy.", "terminal.sh", `
pip install cfn-lint
cfn-lint template.yaml
cfn-lint "templates/**/*.yaml" --regions ap-south-1 us-east-1 --ignore-checks W3002`, ["`--regions` validates resource availability per region.", "`--ignore-checks` or `Metadata.cfn-lint` to silence a rule.", "Run it in pre-commit and CI."]),
  "aws-cloudformation:AWS::CloudFormation::Stack": s("Nests one stack inside another, so large templates split into reusable parts.", "template.yaml", `
NetworkStack:
  Type: AWS::CloudFormation::Stack
  Properties:
    TemplateURL: https://my-bucket.s3.amazonaws.com/network.yaml
    Parameters:
      VpcCidr: 10.0.0.0/16
    TimeoutInMinutes: 30

# Use its outputs: !GetAtt NetworkStack.Outputs.VpcId`, ["`Parameters` pass values in.", "`!GetAtt Stack.Outputs.Name` reads values out.", "`aws cloudformation package` uploads local templates."]),
  "aws-cdk:RemovalPolicy": s("Says what happens to a resource when it leaves the stack: keep it, delete it, or snapshot it.", "stack.ts", `
import { RemovalPolicy } from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";

new s3.Bucket(this, "Uploads", {
  removalPolicy: RemovalPolicy.RETAIN,     // keep data
});
new s3.Bucket(this, "Scratch", {
  removalPolicy: RemovalPolicy.DESTROY,
  autoDeleteObjects: true,                 // empty it first
});`, ["RETAIN for production data.", "SNAPSHOT for RDS and EBS volumes.", "DESTROY only for dev stacks."]),
  "aws-cdk:grantRead": s("Gives another construct (a Lambda, a role) least-privilege read access to a resource in one line.", "stack.ts", `
const bucket = new s3.Bucket(this, "Reports");
const fn = new lambda.Function(this, "Reader", {
  runtime: lambda.Runtime.NODEJS_22_X,
  handler: "index.handler",
  code: lambda.Code.fromAsset("lambda"),
});
bucket.grantRead(fn);                    // s3:GetObject*, s3:List*
bucket.grantRead(fn, "reports/2026/*");  // only one prefix`, ["The second argument narrows access to a key pattern.", "`grantReadWrite`, `grantPut`, `grantDelete` for more.", "KMS-encrypted buckets get decrypt rights too."]),
  "aws-cdk:Construct levels (L1, L2, L3)": s("L1 maps 1:1 to CloudFormation, L2 adds defaults and helpers, L3 patterns wire many resources together.", "stack.ts", `
// L1: raw CloudFormation, every property by hand
new s3.CfnBucket(this, "L1", { versioningConfiguration: { status: "Enabled" } });

// L2: sensible defaults and methods like grantRead
const bucket = new s3.Bucket(this, "L2", { versioned: true });

// L3: a pattern, here ALB + Fargate service + roles
new ecsPatterns.ApplicationLoadBalancedFargateService(this, "Web", {
  taskImageOptions: { image: ecs.ContainerImage.fromRegistry("nginx") },
});`, ["Start with L2; drop to L1 for missing properties.", "`node.defaultChild` reaches the L1 under an L2.", "Write your own L3 for patterns your team repeats."]),
  "aws-cicd:aws codepipeline start-pipeline-execution": s("Starts a pipeline run by hand, using the latest source revision.", "terminal.sh", `
aws codepipeline start-pipeline-execution --name web-pipeline

aws codepipeline get-pipeline-state --name web-pipeline \\
  --query "stageStates[].[stageName,latestExecution.status]" --output table`, ["`--variables` for V2 pipeline variables.", "`--source-revisions` to build a specific commit.", "`stop-pipeline-execution` to cancel."]),
  "aws-cicd:CODEBUILD_RESOLVED_SOURCE_VERSION": s("The commit ID CodeBuild is building, ideal for tagging images and artifacts.", "buildspec.yml", `
version: 0.2
phases:
  build:
    commands:
      - IMAGE_TAG=$(echo $CODEBUILD_RESOLVED_SOURCE_VERSION | cut -c 1-7)
      - docker build -t $REPO_URI:$IMAGE_TAG .
      - docker push $REPO_URI:$IMAGE_TAG
      - printf '[{"name":"web","imageUri":"%s"}]' $REPO_URI:$IMAGE_TAG > imagedefinitions.json
artifacts:
  files: [imagedefinitions.json]`, ["Short SHAs (7 chars) keep tags readable.", "`CODEBUILD_BUILD_NUMBER` for an incrementing number.", "`CODEBUILD_WEBHOOK_HEAD_REF` for the branch name."]),
  "aws-cicd:AWS::CodePipeline::Pipeline": s("The CloudFormation resource for a pipeline: its stages, actions and artifact bucket.", "template.yaml", `
Pipeline:
  Type: AWS::CodePipeline::Pipeline
  Properties:
    PipelineType: V2
    RoleArn: !GetAtt PipelineRole.Arn
    ArtifactStore: { Type: S3, Location: !Ref ArtifactBucket }
    Stages:
      - Name: Source
        Actions:
          - Name: GitHub
            ActionTypeId: { Category: Source, Owner: AWS, Provider: CodeStarSourceConnection, Version: "1" }
            Configuration: { ConnectionArn: !Ref ConnectionArn, FullRepositoryId: org/app, BranchName: main }
            OutputArtifacts: [{ Name: Src }]
      - Name: Build
        Actions:
          - Name: Build
            ActionTypeId: { Category: Build, Owner: AWS, Provider: CodeBuild, Version: "1" }
            Configuration: { ProjectName: !Ref BuildProject }
            InputArtifacts: [{ Name: Src }]`, ["Add a Manual approval action before production.", "`Triggers` (V2) filter by branch or file path.", "`RunOrder` runs actions in a stage in parallel or in sequence."]),

  // ---------- AWS: containers, monitoring, SSM ----------
  "aws-ecs:waitUntilServicesStable": s("Waits until an ECS service has finished a deployment: desired tasks running and healthy.", "deploy.ts", `
import { ECSClient, UpdateServiceCommand, waitUntilServicesStable } from "@aws-sdk/client-ecs";

const ecs = new ECSClient({});
await ecs.send(new UpdateServiceCommand({ cluster: "prod", service: "web", forceNewDeployment: true }));
await waitUntilServicesStable(
  { client: ecs, maxWaitTime: 600 },
  { cluster: "prod", services: ["web"] },
);`, ["`maxWaitTime` in seconds.", "Up to 10 services in one call.", "Pair it with the deployment circuit breaker for rollback."]),
  "aws-ecs:AWS::ECS::Cluster": s("The CloudFormation resource for an ECS cluster and how its tasks get capacity.", "template.yaml", `
Cluster:
  Type: AWS::ECS::Cluster
  Properties:
    ClusterName: prod
    CapacityProviders: [FARGATE, FARGATE_SPOT]
    DefaultCapacityProviderStrategy:
      - { CapacityProvider: FARGATE, Weight: 1, Base: 1 }
      - { CapacityProvider: FARGATE_SPOT, Weight: 3 }
    ClusterSettings: [{ Name: containerInsights, Value: enabled }]`, ["`Base` guarantees on-demand tasks; `Weight` splits the rest.", "FARGATE_SPOT cuts cost for interruptible work.", "Container Insights adds per-task metrics."]),
  "aws-eks:AWS::EKS::Cluster": s("The CloudFormation resource for an EKS Kubernetes control plane.", "template.yaml", `
EksCluster:
  Type: AWS::EKS::Cluster
  Properties:
    Name: prod
    Version: "1.31"
    RoleArn: !GetAtt EksClusterRole.Arn
    AccessConfig: { AuthenticationMode: API }
    ResourcesVpcConfig:
      SubnetIds: [!Ref PrivateSubnetA, !Ref PrivateSubnetB]
      EndpointPublicAccess: false
      EndpointPrivateAccess: true`, ["`Version`: upgrade one minor version at a time.", "`AccessConfig` with access entries instead of aws-auth.", "Add node groups or Karpenter for compute."]),
  "aws-eks:Managed node groups": s("EC2 worker nodes that EKS creates, updates and drains for you.", "terminal.sh", `
eksctl create nodegroup --cluster prod --name general \\
  --node-type m6i.large --nodes 3 --nodes-min 2 --nodes-max 6 --managed

# Rolling update to the latest AMI, draining pods node by node
aws eks update-nodegroup-version --cluster-name prod --nodegroup-name general`, ["`--node-type` and min / max sizes.", "`--spot` with several instance types for savings.", "Labels and taints to place workloads."]),
  "aws-eks:Karpenter": s("A Kubernetes autoscaler that launches right-sized EC2 nodes for pending pods within seconds.", "nodepool.yaml", `
apiVersion: karpenter.sh/v1
kind: NodePool
metadata: { name: default }
spec:
  template:
    spec:
      requirements:
        - { key: karpenter.sh/capacity-type, operator: In, values: ["spot", "on-demand"] }
        - { key: kubernetes.io/arch, operator: In, values: ["amd64", "arm64"] }
      nodeClassRef: { group: karpenter.k8s.aws, kind: EC2NodeClass, name: default }
  limits: { cpu: "200" }
  disruption: { consolidationPolicy: WhenEmptyOrUnderutilized, consolidateAfter: 1m }`, ["`requirements` widen or narrow instance choice.", "`limits` cap total capacity and cost.", "`disruption` controls consolidation and node expiry."]),
  "aws-cloudwatch:AWS::CloudWatch::Alarm": s("The CloudFormation resource for an alarm that watches a metric and acts when it crosses a threshold.", "template.yaml", `
HighErrors:
  Type: AWS::CloudWatch::Alarm
  Properties:
    Namespace: AWS/Lambda
    MetricName: Errors
    Dimensions: [{ Name: FunctionName, Value: !Ref OrdersFn }]
    Statistic: Sum
    Period: 60
    EvaluationPeriods: 5
    DatapointsToAlarm: 3
    Threshold: 5
    ComparisonOperator: GreaterThanOrEqualToThreshold
    TreatMissingData: notBreaching
    AlarmActions: [!Ref AlertsTopic]`, ["`DatapointsToAlarm` (M of N) reduces flapping.", "`TreatMissingData` for sparse metrics.", "`OKActions` to notify on recovery."]),
  "aws-cloudwatch:Logs Insights query syntax": s("A pipe-based query language for searching and aggregating CloudWatch log groups.", "errors.query", `
fields @timestamp, @message, @requestId
| filter @message like /ERROR/
| stats count(*) as errors by bin(5m)
| sort errors desc
| limit 20`, ["`parse` to pull fields out of plain-text logs.", "`stats ... by` with `bin()` for time series.", "A narrower time range scans less data and costs less."]),
  "aws-cloudwatch:CloudWatch agent": s("An agent on EC2 or on-premises servers that ships memory, disk and log files to CloudWatch.", "agent.json", `
{
  "metrics": {
    "metrics_collected": {
      "mem": { "measurement": ["mem_used_percent"] },
      "disk": { "measurement": ["used_percent"], "resources": ["/"] }
    }
  },
  "logs": { "logs_collected": { "files": { "collect_list": [
    { "file_path": "/var/log/app/*.log", "log_group_name": "app", "log_stream_name": "{instance_id}" }
  ] } } }
}`, ["Store the config in Parameter Store to share across instances.", "`metrics_collection_interval` sets the resolution.", "Memory and disk are only visible through the agent."]),
  "aws-ssm:paginateGetParametersByPath": s("Reads every parameter under a path prefix, page by page, often to load an app's config at start-up.", "config.ts", `
import { SSMClient, paginateGetParametersByPath } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({});
const config: Record<string, string> = {};
for await (const page of paginateGetParametersByPath(
  { client: ssm },
  { Path: "/app/prod/", Recursive: true, WithDecryption: true },
)) {
  for (const p of page.Parameters ?? []) config[p.Name!.split("/").pop()!] = p.Value!;
}`, ["`Recursive: true` includes nested paths.", "`WithDecryption` for SecureString values.", "Cache the result: each page is an API call."]),
  "aws-ssm:AWS::SSM::Parameter": s("The CloudFormation resource for a Parameter Store value.", "template.yaml", `
ApiUrlParam:
  Type: AWS::SSM::Parameter
  Properties:
    Name: /app/prod/api-url
    Type: String
    Value: https://api.example.com
    Description: Public API base URL
    Tier: Standard`, ["CloudFormation cannot create SecureString: use the CLI or Secrets Manager.", "Hierarchical `Name`s group config per environment.", "`Tier: Advanced` for values over 4 KB."]),
  "aws-ssm:Parameter Store": s("Central, versioned storage for config and secrets, read by path from code and pipelines.", "terminal.sh", `
aws ssm put-parameter --name /app/prod/db-password \\
  --type SecureString --value 's3cr3t' --overwrite

aws ssm get-parameter --name /app/prod/db-password \\
  --with-decryption --query Parameter.Value --output text

aws ssm get-parameters-by-path --path /app/prod/ --recursive`, ["`SecureString` encrypts with KMS.", "Paths like `/app/<env>/` keep environments apart.", "`get-parameter-history` shows earlier versions."]),
  "aws-ssm:SSM Agent": s("The agent on EC2 that lets Systems Manager run commands and open shell sessions without SSH.", "terminal.sh", `
sudo systemctl status amazon-ssm-agent

# A shell with no open port 22 and no key pair
aws ssm start-session --target i-0123456789abcdef0

aws ssm send-command --instance-ids i-0123456789abcdef0 \\
  --document-name AWS-RunShellScript --parameters 'commands=["uptime"]'`, ["The instance role needs `AmazonSSMManagedInstanceCore`.", "Private subnets need VPC endpoints for SSM.", "Session logs can go to S3 or CloudWatch."]),

  // ---------- Java testing ----------
  "playwright-java:UsePlaywright": s("A JUnit 5 annotation that injects a ready Playwright, Browser and Page into each test.", "HomePageTest.java", `
import com.microsoft.playwright.Page;
import com.microsoft.playwright.junit.UsePlaywright;
import org.junit.jupiter.api.Test;
import java.util.regex.Pattern;
import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@UsePlaywright
class HomePageTest {
  @Test
  void showsTitle(Page page) {
    page.navigate("https://playwright.dev");
    assertThat(page).hasTitle(Pattern.compile("Playwright"));
  }
}`, ["`@UsePlaywright(MyOptions.class)` for browser, headless and baseURL.", "Inject `BrowserContext` or `APIRequestContext` too.", "A fresh context per test keeps tests isolated."]),
  "playwright-java:codegen": s("Records your clicks in a browser and writes them out as Java test code.", "terminal.sh", `
mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI \\
  -D exec.args="codegen --target java -o src/test/java/Recorded.java https://example.com"`, ["`--target java-junit` for a JUnit test class.", "`--viewport-size 1280,720` or `--device \"iPhone 13\"`.", "`--save-storage auth.json` to reuse a login."]),
  "selenium:FindBy": s("A Page Factory annotation that declares how to find an element; Selenium looks it up lazily on use.", "LoginPage.java", `
public class LoginPage {
  @FindBy(id = "username") private WebElement username;
  @FindBy(css = "button[type=submit]") private WebElement submit;

  public LoginPage(WebDriver driver) {
    PageFactory.initElements(driver, this);
  }

  public void login(String user) {
    username.sendKeys(user);
    submit.click();
  }
}`, ["Locators: id, css, xpath, name, linkText.", "`@FindBys` / `@FindAll` combine locators.", "`AjaxElementLocatorFactory` adds a wait for slow pages."]),
  "selenium:Selenium Manager": s("Built into Selenium 4.6+: finds or downloads the right browser driver (and browser) automatically.", "FirstTest.java", `
// No driver download and no System.setProperty needed
ChromeOptions options = new ChromeOptions();
options.setBrowserVersion("stable");     // or "beta", "126"

WebDriver driver = new ChromeDriver(options);
driver.get("https://example.com");
System.out.println(driver.getTitle());
driver.quit();`, ["`setBrowserVersion` pins a version for repeatable runs.", "`SE_CACHE_PATH` moves its download cache.", "Offline CI: pre-install drivers on the PATH."]),
  "selenium:Selenium Grid": s("Runs WebDriver sessions on remote machines and browsers in parallel.", "GridTest.java", `
// Start a grid: java -jar selenium-server-4.27.0.jar standalone
WebDriver driver = new RemoteWebDriver(
    new URL("http://localhost:4444"),
    new ChromeOptions());
driver.get("https://example.com");
driver.quit();`, ["`hub` and `node` roles to scale across machines.", "`--max-sessions` per node.", "The official Docker images run a grid in minutes."]),
  "selenium:NoSuchElementException": s("Thrown by `findElement` when nothing matches the locator, often because the page has not finished loading.", "CheckoutTest.java", `
// Optional element: findElements returns an empty list instead of throwing
if (!driver.findElements(By.id("promo-banner")).isEmpty()) {
  driver.findElement(By.id("close-promo")).click();
}

// Element that appears later: wait instead of catching
new WebDriverWait(driver, Duration.ofSeconds(10))
    .until(ExpectedConditions.elementToBeClickable(By.id("checkout")))
    .click();`, ["Explicit waits beat `Thread.sleep`.", "Check frames: `switchTo().frame()` first.", "Prefer stable locators like `data-test` attributes."]),
  "rest-assured:RestAssured.baseURI": s("The default host every request uses, so tests can call relative paths.", "UsersTest.java", `
@BeforeAll
static void setup() {
  RestAssured.baseURI = "https://api.example.com";
  RestAssured.basePath = "/v1";
  RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();
}

@Test
void listsUsers() {
  given().when().get("/users").then().statusCode(200);
}`, ["`basePath` and `port` alongside it.", "Read it from a system property per environment.", "`RestAssured.reset()` in teardown restores defaults."]),
  "rest-assured:RequestSpecification": s("A reusable bundle of request settings (base URI, headers, auth) shared across tests.", "ApiSpecs.java", `
RequestSpecification spec = new RequestSpecBuilder()
    .setBaseUri("https://api.example.com")
    .setContentType(ContentType.JSON)
    .addHeader("Authorization", "Bearer " + token)
    .build();

given().spec(spec)
    .body(Map.of("name", "Asha"))
.when().post("/users")
.then().statusCode(201);`, ["`ResponseSpecBuilder` for shared assertions.", "`addFilter` for logging or Allure reports.", "`RestAssured.requestSpecification = spec` sets it globally."]),
  "rest-assured:ContentType": s("An enum of common media types for request bodies and response checks.", "UsersTest.java", `
given()
    .contentType(ContentType.JSON)
    .accept(ContentType.JSON)
    .body("{\\"name\\":\\"Asha\\"}")
.when()
    .post("/users")
.then()
    .contentType(ContentType.JSON)
    .statusCode(201);`, ["JSON, XML, URLENC, MULTIPART, TEXT, BINARY.", "`ContentType.JSON.withCharset(\"UTF-8\")` for strict servers.", "`multiPart()` sets MULTIPART for you."]),
  "rest-assured:equalTo": s("A Hamcrest matcher that checks a response field equals an expected value.", "UsersTest.java", `
get("/users/42").then()
    .statusCode(200)
    .body("name", equalTo("Asha"))
    .body("roles.size()", equalTo(2))
    .body("address.city", equalTo("Pune"));`, ["Paths use GPath: `items[0].id`, `items.size()`.", "`hasItem`, `containsString`, `greaterThan` for looser checks.", "`equalToIgnoringCase` for text."]),

  // ---------- Mobile, Java & Python testing ----------
  "appium:appium": s("The Appium server: it receives WebDriver commands and drives real devices and emulators through drivers.", "terminal.sh", `
npm i -g appium
appium driver install uiautomator2      # Android
appium driver install xcuitest          # iOS (macOS only)
appium --address 127.0.0.1 --port 4723 --log-level info`, ["`appium driver list --installed` shows drivers.", "`--relaxed-security` enables extra commands (use with care).", "`appium plugin install` adds plugins like images."]),
  "appium:Appium Inspector": s("A desktop app to inspect an app's screen, find locators and try commands against a live session.", "capabilities.json", `
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "Pixel_7_API_34",
  "appium:app": "/path/to/app-debug.apk",
  "appium:noReset": true
}`, ["Paste these capabilities to start a session.", "Prefer accessibility id over XPath locators.", "Its recorder turns taps into client code."]),
  "appium:UiAutomator2 driver": s("The standard Appium driver for automating Android apps with Google's UiAutomator2 framework.", "test_login.py", `
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy

options = UiAutomator2Options()
options.app = "/path/to/app-debug.apk"
options.no_reset = True
driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
driver.quit()`, ["`app`, or `app_package` + `app_activity` for an installed app.", "`no_reset` keeps app data between sessions.", "`AppiumBy.ANDROID_UIAUTOMATOR` for UiSelector locators."]),
  "appium:appium:automationName": s("The capability that tells Appium which driver to use for the session.", "session.js", `
import { remote } from "webdriverio";

const driver = await remote({
  hostname: "127.0.0.1", port: 4723,
  capabilities: {
    platformName: "iOS",
    "appium:automationName": "XCUITest",   // UiAutomator2 or Espresso on Android
    "appium:deviceName": "iPhone 15",
    "appium:bundleId": "com.example.app",
  },
});`, ["XCUITest for iOS, UiAutomator2 or Espresso for Android.", "The driver must be installed on the server.", "Appium 2 requires the `appium:` prefix."]),
  "junit5:DynamicTest": s("A test created at runtime by a `@TestFactory`, one per data item.", "SquareTest.java", `
@TestFactory
Stream<DynamicTest> squares() {
  return Stream.of(1, 2, 3, 10).map(n ->
      DynamicTest.dynamicTest("square of " + n,
          () -> assertEquals(n * n, calculator.square(n))));
}`, ["Return a Stream, Collection or Iterable.", "`DynamicContainer` groups tests into a tree.", "Note: `@BeforeEach` runs once per factory, not per dynamic test."]),
  "junit5:ParameterResolver": s("An extension that supplies objects to test constructors and methods as parameters.", "ClockResolver.java", `
class ClockResolver implements ParameterResolver {
  @Override
  public boolean supportsParameter(ParameterContext p, ExtensionContext e) {
    return p.getParameter().getType() == Clock.class;
  }
  @Override
  public Object resolveParameter(ParameterContext p, ExtensionContext e) {
    return Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC);
  }
}

@ExtendWith(ClockResolver.class)
class BillingTest { @Test void bills(Clock clock) { /* fixed time */ } }`, ["Match on type or annotation in `supportsParameter`.", "Store state in `e.getStore(...)` to share it.", "Built-ins already resolve TestInfo and TempDir."]),
  "pytest:conftest.py": s("A file whose fixtures and hooks apply automatically to every test in its folder and below.", "tests/conftest.py", `
import pytest
from myapp import create_app

@pytest.fixture(scope="session")
def app():
    return create_app(testing=True)

@pytest.fixture
def client(app):
    return app.test_client()

# Any test in tests/ can now take \`client\` as an argument`, ["`scope`: function, class, module, session.", "`autouse=True` applies a fixture without asking.", "Nested conftest files override parent ones."]),
  "pytest:addopts": s("The ini option that adds command-line flags to every pytest run.", "pytest.ini", `
[pytest]
addopts = -ra -q --strict-markers --maxfail=1
testpaths = tests
markers =
    slow: long-running tests`, ["`-ra` summarises skips and failures.", "`--strict-markers` catches marker typos.", "The same keys work in pyproject.toml under [tool.pytest.ini_options]."]),
  "pytest:pytest -k": s("Runs only the tests whose names match a keyword expression.", "terminal.sh", `
pytest -k "login"                       # names containing login
pytest -k "login and not slow"
pytest -k "TestCart and (add or remove)" -v`, ["Combine with `and`, `or`, `not`, parentheses.", "Matching is case-insensitive.", "Use `-m` for markers instead of names."]),
  "robot-framework:BuiltIn": s("The always-available library of core keywords: assertions, variables, logging and control flow.", "orders.robot", `
*** Test Cases ***
Totals Add Up
    \${total}=    Evaluate    19 + 23
    Should Be Equal As Integers    \${total}    42
    Log    Total is \${total}
    IF    \${total} > 40    Log    Large order
    Set Suite Variable    \${TOTAL}    \${total}`, ["`Should ...` keywords for assertions.", "Native IF / FOR replace `Run Keyword If`.", "`Set Test / Suite / Global Variable` for scope."]),
  "robot-framework:robot": s("The command that runs Robot Framework suites and writes log, report and output files.", "terminal.sh", `
robot tests/
robot --include smoke --variable ENV:staging --outputdir results tests/
robot --rerunfailed results/output.xml --output rerun.xml tests/`, ["`--include` / `--exclude` by tag.", "`--variable NAME:value` to change config.", "`rebot` merges results from reruns."]),
  "celery:autoretry_for": s("A task option listing exceptions that should trigger an automatic retry.", "tasks.py", `
import requests

@app.task(
    autoretry_for=(requests.RequestException,),
    retry_backoff=True,       # 1s, 2s, 4s, ...
    retry_backoff_max=600,
    retry_jitter=True,
    max_retries=5,
)
def fetch_rates(url):
    return requests.get(url, timeout=10).json()`, ["`retry_backoff` for exponential delays.", "`retry_jitter` avoids retry storms.", "Only retry idempotent work."]),
  "celery:celery worker": s("Starts a worker process that takes tasks from the broker and runs them.", "terminal.sh", `
celery -A proj worker --loglevel=INFO --concurrency=4 -Q default,emails
celery -A proj worker --pool=solo --loglevel=DEBUG    # Windows or debugging
celery -A proj inspect active                         # what is running now`, ["`--concurrency` processes per worker.", "`-Q` to dedicate workers to queues.", "`--max-tasks-per-child` to limit memory growth."]),
  "celery:MaxRetriesExceededError": s("Raised when a task calls `retry()` after using up `max_retries`.", "tasks.py", `
from celery.exceptions import MaxRetriesExceededError

@app.task(bind=True, max_retries=3)
def send_email(self, to):
    try:
        mailer.send(to)
    except SMTPException:
        try:
            raise self.retry(countdown=30)
        except MaxRetriesExceededError:
            alert_ops(f"email to {to} failed after 3 retries")`, ["`retry(exc=err)` re-raises `err` instead once retries run out.", "`max_retries=None` retries forever (careful).", "Log the final failure or send it to a dead-letter queue."]),

  // ---------- Agent frameworks ----------
  "crewai:Process": s("Chooses how a Crew runs its tasks: sequential (one after another) or hierarchical (a manager agent delegates).", "crew.py", `
from crewai import Crew, Process

crew = Crew(
    agents=[researcher, writer],
    tasks=[research_task, write_task],
    process=Process.sequential,     # each task's output feeds the next
    verbose=True,
)
result = crew.kickoff(inputs={"topic": "AI agents in healthcare"})
print(result.raw)`, ["`Process.hierarchical` needs `manager_llm` or `manager_agent`.", "In sequential mode, task order is the list order.", "`task.context=[...]` passes specific earlier outputs."]),
  "crewai:tool": s("A decorator that turns a plain Python function into a tool CrewAI agents can call.", "tools.py", `
from crewai import Agent
from crewai.tools import tool

@tool("Order lookup")
def order_lookup(order_id: str) -> str:
    """Return the status of an order by its id."""
    return db.get_status(order_id)

support = Agent(
    role="Support agent", goal="Answer order questions accurately",
    backstory="Knows the order system well.", tools=[order_lookup],
)`, ["The docstring is what the agent reads: make it specific.", "Type hints define the tool's input schema.", "Subclass `BaseTool` for state or async work."]),
  "crewai:crewai create crew": s("Scaffolds a new CrewAI project with YAML-configured agents and tasks.", "terminal.sh", `
pip install crewai
crewai create crew research_crew    # agents.yaml, tasks.yaml, crew.py, main.py
cd research_crew
crewai install
crewai run`, ["Edit `config/agents.yaml` for roles and goals.", "`config/tasks.yaml` for descriptions and expected output.", "`crewai create flow` for event-driven Flows instead."]),
  "autogen:run": s("Runs an AgentChat agent or team on a task and returns every message plus why it stopped.", "main.py", `
import asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_ext.models.openai import OpenAIChatCompletionClient

async def main():
    model = OpenAIChatCompletionClient(model="gpt-4o-mini")
    agent = AssistantAgent("assistant", model_client=model, tools=[get_weather])
    result = await agent.run(task="What's the weather in Pune?")
    print(result.messages[-1].content, result.stop_reason)

asyncio.run(main())`, ["`run_stream` yields messages as they arrive.", "`cancellation_token` to stop a long run.", "Teams stop on their `termination_condition`."]),
  "autogen:Console": s("Prints a streamed AgentChat run to the terminal, message by message, and returns the final result.", "team.py", `
from autogen_agentchat.ui import Console
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_agentchat.conditions import MaxMessageTermination

team = RoundRobinGroupChat([planner, critic], termination_condition=MaxMessageTermination(6))
result = await Console(team.run_stream(task="Plan a 3-day trip to Jaipur."))`, ["`output_stats=True` shows token usage.", "Works with any `run_stream`, agent or team.", "Swap for your own UI loop in production."]),
  "autogen:message_handler": s("Marks a RoutedAgent method as the handler for one message type in AutoGen Core.", "greeter.py", `
from dataclasses import dataclass
from autogen_core import MessageContext, RoutedAgent, message_handler

@dataclass
class Greeting:
    text: str

class Greeter(RoutedAgent):
    def __init__(self) -> None:
        super().__init__("Replies to greetings")

    @message_handler
    async def on_greeting(self, message: Greeting, ctx: MessageContext) -> None:
        print(f"{self.id} got: {message.text}")`, ["The message type comes from the type hint.", "`@event` / `@rpc` for publish-only or request-reply.", "`match=` lambdas route the same type to different handlers."]),
  "autogen:autogenstudio ui": s("Starts AutoGen Studio, a web UI to build, test and share agent teams without code.", "terminal.sh", `
pip install -U autogenstudio
autogenstudio ui --port 8081 --appdir ./studio-data`, ["`--appdir` keeps its database and files.", "`--host 0.0.0.0` to open it on your network.", "Export a team as JSON and load it in Python."]),

  // ---------- Visual and low-code testing ----------
  "applitools:DiffsFoundException": s("Thrown when Eyes closes a test whose screenshots differ from the approved baseline.", "CheckoutTest.java", `
eyes.open(driver, "Shop", "Checkout page");
eyes.check("Checkout", Target.window().fully());
try {
  eyes.close(true);          // true: throw if the checkpoint differs
} catch (DiffsFoundException e) {
  System.out.println("Review visual changes in the Eyes dashboard: " + e.getMessage());
} finally {
  eyes.abortIfNotClosed();
}`, ["`close(false)` returns results without throwing.", "Approve intended changes as the new baseline.", "Match levels (Strict, Layout, Content) reduce noise."]),
  "applitools:APPLITOOLS_API_KEY": s("The environment variable the Eyes SDKs read for your account's API key.", "terminal.sh", `
export APPLITOOLS_API_KEY="<key from the Eyes dashboard>"
npx cypress run         # the Eyes SDK reads the key from the environment`, ["Store it as a CI secret, never in code.", "`APPLITOOLS_BATCH_ID` groups parallel runs into one batch.", "`APPLITOOLS_SERVER_URL` for a dedicated cloud."]),
  "applitools:Ultrafast Grid": s("Renders one captured page on many browsers and devices in the Applitools cloud, in parallel.", "eyes.js", `
const runner = new VisualGridRunner({ testConcurrency: 5 });
const eyes = new Eyes(runner);

const config = new Configuration();
config.addBrowser(1280, 800, BrowserType.CHROME);
config.addBrowser(1280, 800, BrowserType.SAFARI);
config.addDeviceEmulation(DeviceName.iPhone_X);
eyes.setConfiguration(config);`, ["Add browsers and viewports without new test code.", "`testConcurrency` sets parallel renders.", "`runner.getAllTestResults()` collects every result."]),
  "mabl:Deployment events": s("Tell mabl a deployment happened so it runs the plans for that environment and reports the result.", "terminal.sh", `
npm i -g @mablhq/mabl-cli
mabl auth activate-key "$MABL_API_KEY"
mabl deployments create \\
  --environment-id "$MABL_ENV_ID" \\
  --application-id "$MABL_APP_ID" \\
  --await-completion`, ["`--await-completion` makes CI wait and fail on test failures.", "`--labels` to run only tagged plans.", "Official CI integrations do the same step for you."]),
  "testim:Testim Editor": s("The browser extension where you record, edit and debug Testim tests visually, adding custom JavaScript steps when needed.", "custom-step.js", `
// "Add custom action" step in the Testim Editor: runs in the page
const rows = document.querySelectorAll("table#orders tbody tr");
if (rows.length === 0) {
  throw new Error("No orders listed");
}
exportsTest.orderCount = rows.length;   // pass the value to later steps`, ["Smart locators: tune the confidence level on fragile steps.", "Shared groups make reusable steps like Login.", "Parameters drive data-driven runs."]),
  "testim:Testim Grid": s("Testim's cloud of browsers for running recorded tests in parallel from CI.", "terminal.sh", `
npm i -g @testim/testim-cli
testim --token "$TESTIM_TOKEN" --project "$TESTIM_PROJECT" \\
  --grid "Testim-Grid" --label smoke --parallel 4`, ["`--grid` picks the grid by name.", "`--label` or `--suite` selects which tests run.", "`--parallel` sets how many tests run at once."]),
};

/** The starter for an API, if one has been written. */
export const apiStarter = (packageId: string, name: string): ApiStarter | undefined => API_STARTERS[`${packageId}:${name}`];
