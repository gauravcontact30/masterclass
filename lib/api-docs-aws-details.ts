import type { ApiDetail } from "./api-docs-details";

/*
 * Authored pages for the headline APIs of each AWS technology (lib/api-docs-aws.ts), written from the AWS
 * documentation and the AWS SDK for JavaScript v3 API reference (docs.aws.amazon.com). These are the five APIs a
 * visitor can read in full on the landing page; the rest of each technology is for members.
 */
type Draft = Omit<ApiDetail, "packageName" | "language" | "related"> & { language?: ApiDetail["language"]; related?: string[] };
export const AWS_DETAILS: Record<string, ApiDetail> = {};
const p = (name: string, type: string, description: string) => ({ name, type, description });
const lines = (...rows: string[]) => rows.join("\n");
function d(pkg: string, packageName: string, name: string, { language = "typescript", related = [], ...draft }: Draft) {
  AWS_DETAILS[`${pkg}:${name}`] = { packageName, language, related, ...draft };
}

/* ---------------------------------------------------------------- Amazon S3 */
const S3 = "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/s3/";
d("aws-s3", "@aws-sdk/client-s3", "S3Client", {
  description: "The S3 service client. Create it once per process and send commands through it; it signs requests, retries and resolves credentials from the default provider chain.",
  signature: "new S3Client(config?: S3ClientConfig)\nclient.send(command: Command): Promise<Output>",
  parameters: [p("region", "string", "AWS Region of the buckets, e.g. \"ap-south-1\"."), p("credentials", "AwsCredentialIdentity | Provider", "Omit to use the default chain (env, profile, role)."), p("endpoint", "string", "Custom endpoint, e.g. LocalStack or an S3-compatible store."), p("forcePathStyle", "boolean", "Use path-style URLs (needed by some S3-compatible stores)."), p("maxAttempts", "number", "Total attempts including retries (default 3).")],
  returns: "An S3Client whose send(command) returns a Promise of the command's output; destroy() closes its sockets.",
  notes: ["Reuse one client: creating a client per request wastes connections.", "Import only the commands you use; SDK v3 is modular and tree-shakable.", "Errors are thrown as typed exceptions such as NoSuchKey and NoSuchBucket."],
  useCases: ["Serving uploads from a web app", "Data lake storage", "Static asset hosting behind CloudFront"],
  code: lines('import { S3Client, ListBucketsCommand } from "@aws-sdk/client-s3";', "", 'const s3 = new S3Client({ region: "ap-south-1" });', "", "const { Buckets = [] } = await s3.send(new ListBucketsCommand({}));", "console.log(Buckets.map(b => b.Name));"),
  source: `${S3}S3Client/`, related: ["PutObjectCommand", "GetObjectCommand"],
});
d("aws-s3", "@aws-sdk/client-s3", "PutObjectCommand", {
  description: "Uploads an object (up to 5 GB in one request) with its content type, cache headers, metadata, encryption and storage class.",
  signature: "new PutObjectCommand(input: PutObjectCommandInput)\n// output: { ETag?, VersionId?, ServerSideEncryption?, ... }",
  parameters: [p("Bucket", "string", "Bucket name (required)."), p("Key", "string", "Object key, e.g. \"avatars/42.png\" (required)."), p("Body", "string | Uint8Array | Buffer | Readable | Blob", "The content."), p("ContentType", "string", "MIME type served back to browsers."), p("CacheControl", "string", "Caching header, e.g. \"public, max-age=31536000, immutable\"."), p("Metadata", "Record<string, string>", "User metadata stored as x-amz-meta-* headers."), p("StorageClass", "StorageClass", "STANDARD, INTELLIGENT_TIERING, GLACIER_IR, ...")],
  returns: "Promise<PutObjectCommandOutput>: ETag of the stored object and VersionId when versioning is on.",
  notes: ["Use Upload from @aws-sdk/lib-storage for large or streamed bodies: it switches to multipart automatically.", "S3 is strongly consistent: a read right after a successful PUT returns the new object."],
  useCases: ["Saving user uploads", "Writing reports or exports", "Publishing build artifacts"],
  code: lines('import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";', "", "const s3 = new S3Client({});", "await s3.send(new PutObjectCommand({", '  Bucket: "my-app-uploads",', '  Key: "reports/2026-12.json",', "  Body: JSON.stringify({ total: 4200 }),", '  ContentType: "application/json",', "}));"),
  source: `${S3}command/PutObjectCommand/`, related: ["Upload", "getSignedUrl"],
});
d("aws-s3", "@aws-sdk/client-s3", "GetObjectCommand", {
  description: "Reads an object, whole or by byte range, with conditional requests; the body is a stream you transform to a string, bytes or a web stream.",
  signature: "new GetObjectCommand(input: GetObjectCommandInput)\n// output.Body: { transformToString(), transformToByteArray(), transformToWebStream() }",
  parameters: [p("Bucket", "string", "Bucket name (required)."), p("Key", "string", "Object key (required)."), p("Range", "string", "Byte range, e.g. \"bytes=0-1023\"."), p("VersionId", "string", "A specific version."), p("IfNoneMatch", "string", "Return 304 when the ETag still matches.")],
  returns: "Promise<GetObjectCommandOutput>: Body stream plus ContentType, ContentLength, ETag and LastModified.",
  notes: ["A missing key throws NoSuchKey (or AccessDenied without s3:ListBucket permission).", "Consume or destroy the Body stream, or the socket stays open."],
  useCases: ["Reading configuration or JSON data", "Streaming files to a client", "Partial reads of large objects"],
  code: lines('import { S3Client, GetObjectCommand, NoSuchKey } from "@aws-sdk/client-s3";', "", "const s3 = new S3Client({});", "try {", '  const res = await s3.send(new GetObjectCommand({ Bucket: "my-app-uploads", Key: "reports/2026-12.json" }));', "  const report = JSON.parse(await res.Body!.transformToString());", "  console.log(report.total);", "} catch (e) {", '  if (e instanceof NoSuchKey) console.log("Not uploaded yet");', "  else throw e;", "}"),
  source: `${S3}command/GetObjectCommand/`, related: ["HeadObjectCommand", "getSignedUrl"],
});
d("aws-s3", "@aws-sdk/s3-request-presigner", "getSignedUrl", {
  description: "Creates a time-limited URL that lets a browser GET or PUT one object directly, without AWS credentials and without passing the file through your server.",
  signature: "getSignedUrl(client: S3Client, command: Command, options?: { expiresIn?: number; signableHeaders?: Set<string> }): Promise<string>",
  parameters: [p("client", "S3Client", "The client whose credentials sign the URL."), p("command", "GetObjectCommand | PutObjectCommand | ...", "The request the URL allows."), p("expiresIn", "number", "Seconds until it expires (default 900, maximum 604800 = 7 days).")],
  returns: "Promise<string>: the presigned HTTPS URL.",
  notes: ["The URL is only as powerful as the signer: it never grants more than the signing role can do.", "URLs signed with temporary credentials stop working when those credentials expire, even before expiresIn."],
  useCases: ["Direct browser uploads", "Private download links", "Sharing a file for a short time"],
  code: lines('import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";', 'import { getSignedUrl } from "@aws-sdk/s3-request-presigner";', "", "const s3 = new S3Client({});", "export async function uploadUrl(userId: string, type: string) {", '  const command = new PutObjectCommand({ Bucket: "my-app-uploads", Key: `avatars/${userId}`, ContentType: type });', "  return getSignedUrl(s3, command, { expiresIn: 300 });", "}", "// browser: await fetch(url, { method: \"PUT\", body: file, headers: { \"Content-Type\": file.type } })"),
  source: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html", related: ["createPresignedPost", "PutObjectCommand"],
});
d("aws-s3", "@aws-sdk/lib-storage", "Upload", {
  description: "Uploads streams and large files with automatic multipart upload, parallel parts and progress events.",
  signature: "new Upload({ client, params, queueSize?, partSize?, leavePartsOnError?, tags? })\nupload.on(\"httpUploadProgress\", cb)\nupload.done(): Promise<CompleteMultipartUploadCommandOutput>",
  parameters: [p("client", "S3Client", "The S3 client."), p("params", "PutObjectCommandInput", "Bucket, Key, Body (stream, Buffer, Blob) and headers."), p("queueSize", "number", "Parts uploaded in parallel (default 4)."), p("partSize", "number", "Bytes per part (minimum and default 5 MB)."), p("leavePartsOnError", "boolean", "Keep uploaded parts on failure (default false: they are aborted).")],
  returns: "An Upload; done() resolves with the completed upload's Location, ETag and Key.",
  notes: ["Add a lifecycle rule to abort incomplete multipart uploads, or orphaned parts are billed.", "abort() cancels an upload in progress."],
  useCases: ["Video and backup uploads", "Streaming generated files to S3", "Progress bars for large uploads"],
  code: lines('import { createReadStream } from "node:fs";', 'import { S3Client } from "@aws-sdk/client-s3";', 'import { Upload } from "@aws-sdk/lib-storage";', "", "const upload = new Upload({", "  client: new S3Client({}),", '  params: { Bucket: "my-backups", Key: "db/2026-12-02.sql.gz", Body: createReadStream("dump.sql.gz") },', "  queueSize: 4,", "});", 'upload.on("httpUploadProgress", p => console.log(`${p.loaded} / ${p.total ?? "?"} bytes`));', "await upload.done();"),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-lib-storage/", related: ["CreateMultipartUploadCommand", "PutObjectCommand"],
});

/* ---------------------------------------------------------------- Amazon EC2 */
const EC2 = "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/ec2/command/";
d("aws-ec2", "@aws-sdk/client-ec2", "RunInstancesCommand", {
  description: "Launches one or more instances from an AMI with an instance type, network placement, security groups, IAM role, user data and tags.",
  signature: "new RunInstancesCommand(input: RunInstancesCommandInput)\n// output: { Instances?: Instance[], ReservationId?, ... }",
  parameters: [p("ImageId", "string", "The AMI to launch (or set it in a LaunchTemplate)."), p("InstanceType", "_InstanceType", "e.g. \"t3.micro\", \"m7g.large\"."), p("MinCount / MaxCount", "number", "How many to launch (required)."), p("SubnetId / SecurityGroupIds", "string / string[]", "Network placement and firewall rules."), p("IamInstanceProfile", "{ Arn? | Name? }", "The role the instance's code runs as."), p("UserData", "string (base64)", "A script run on first boot."), p("MetadataOptions", "{ HttpTokens: \"required\" }", "Require IMDSv2."), p("TagSpecifications", "TagSpecification[]", "Tags applied at launch.")],
  returns: "Promise<RunInstancesCommandOutput>: the new Instances with their InstanceId and initial State (pending).",
  notes: ["Wait with waitUntilInstanceRunning before connecting.", "Give instances a role (instance profile), never long-lived access keys."],
  useCases: ["Self-hosted servers and build agents", "Batch workers", "Environments created on demand"],
  code: lines('import { EC2Client, RunInstancesCommand } from "@aws-sdk/client-ec2";', "", "const ec2 = new EC2Client({});", "const { Instances } = await ec2.send(new RunInstancesCommand({", '  ImageId: "ami-0123456789abcdef0",', '  InstanceType: "t3.micro",', "  MinCount: 1, MaxCount: 1,", '  MetadataOptions: { HttpTokens: "required" },', '  UserData: Buffer.from("#!/bin/bash\\ndnf install -y nginx && systemctl start nginx").toString("base64"),', '  TagSpecifications: [{ ResourceType: "instance", Tags: [{ Key: "Name", Value: "web-1" }] }],', "}));", "console.log(Instances?.[0].InstanceId);"),
  source: `${EC2}RunInstancesCommand/`, related: ["waitUntilInstanceRunning", "DescribeInstancesCommand"],
});
d("aws-ec2", "@aws-sdk/client-ec2", "DescribeInstancesCommand", {
  description: "Lists instances, filtered by IDs, tags, state or any other attribute, grouped by reservation.",
  signature: "new DescribeInstancesCommand(input: { InstanceIds?, Filters?: { Name, Values }[], MaxResults?, NextToken? })",
  parameters: [p("InstanceIds", "string[]", "Specific instances."), p("Filters", "Filter[]", "e.g. { Name: \"tag:env\", Values: [\"prod\"] } or { Name: \"instance-state-name\", Values: [\"running\"] }."), p("MaxResults / NextToken", "number / string", "Paging; or use paginateDescribeInstances.")],
  returns: "Promise<DescribeInstancesCommandOutput>: Reservations[].Instances[] with state, IPs, type and tags.",
  notes: ["Results are nested in reservations: flatMap them.", "Prefer filters over fetching everything and filtering in code."],
  useCases: ["Inventory scripts", "Finding instances by tag", "Health and cost reports"],
  code: lines('import { EC2Client, paginateDescribeInstances } from "@aws-sdk/client-ec2";', "", "const ec2 = new EC2Client({});", 'const pages = paginateDescribeInstances({ client: ec2 }, { Filters: [{ Name: "tag:env", Values: ["prod"] }, { Name: "instance-state-name", Values: ["running"] }] });', "for await (const page of pages)", "  for (const i of page.Reservations?.flatMap(r => r.Instances ?? []) ?? [])", "    console.log(i.InstanceId, i.InstanceType, i.PrivateIpAddress);"),
  source: `${EC2}DescribeInstancesCommand/`, related: ["paginateDescribeInstances", "CreateTagsCommand"],
});
d("aws-ec2", "@aws-sdk/client-ec2", "StopInstancesCommand", {
  description: "Stops EBS-backed instances (compute billing stops, volumes are kept); optionally hibernates them.",
  signature: "new StopInstancesCommand(input: { InstanceIds: string[]; Hibernate?: boolean; Force?: boolean })",
  parameters: [p("InstanceIds", "string[]", "Instances to stop (required)."), p("Hibernate", "boolean", "Save RAM to the root volume (must be enabled at launch)."), p("Force", "boolean", "Force stop without a graceful shutdown (last resort).")],
  returns: "Promise<StopInstancesCommandOutput>: StoppingInstances with PreviousState and CurrentState.",
  notes: ["A stopped instance keeps its volumes (still billed) and usually gets a new public IP on start, unless it has an Elastic IP.", "Use waitUntilInstanceStopped before changing the instance type."],
  useCases: ["Stopping dev servers at night", "Resizing an instance", "Cost automation"],
  code: lines('import { EC2Client, StopInstancesCommand, waitUntilInstanceStopped } from "@aws-sdk/client-ec2";', "", "const ec2 = new EC2Client({});", 'const InstanceIds = ["i-0abc123def4567890"];', "await ec2.send(new StopInstancesCommand({ InstanceIds }));", "await waitUntilInstanceStopped({ client: ec2, maxWaitTime: 300 }, { InstanceIds });"),
  source: `${EC2}StopInstancesCommand/`, related: ["StartInstancesCommand", "waitUntilInstanceStopped"],
});
d("aws-ec2", "@aws-sdk/client-ec2", "waitUntilInstanceRunning", {
  description: "Polls DescribeInstances until every instance is running (or fails), so scripts continue only when the server is up.",
  signature: "waitUntilInstanceRunning(params: { client: EC2Client; maxWaitTime: number; minDelay?: number; maxDelay?: number }, input: DescribeInstancesCommandInput): Promise<WaiterResult>",
  parameters: [p("client", "EC2Client", "The client used to poll."), p("maxWaitTime", "number", "Seconds before giving up (required)."), p("minDelay / maxDelay", "number", "Seconds between polls (back-off)."), p("input", "DescribeInstancesCommandInput", "Which instances to wait for.")],
  returns: "Promise<WaiterResult>: { state: \"SUCCESS\" }; it throws when the wait times out or an instance terminates.",
  notes: ["running means the hypervisor started it, not that your app is ready: also check status checks or a health endpoint."],
  useCases: ["Provisioning scripts", "CI jobs that start test machines"],
  code: lines('import { EC2Client, waitUntilInstanceRunning } from "@aws-sdk/client-ec2";', "", "const ec2 = new EC2Client({});", 'await waitUntilInstanceRunning({ client: ec2, maxWaitTime: 180 }, { InstanceIds: ["i-0abc123def4567890"] });', 'console.log("Instance is running");'),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/ec2/", related: ["RunInstancesCommand", "DescribeInstanceStatusCommand"],
});
d("aws-ec2", "@aws-sdk/client-ec2", "AuthorizeSecurityGroupIngressCommand", {
  description: "Adds inbound rules to a security group: protocol, port range and the source (CIDR range or another security group).",
  signature: "new AuthorizeSecurityGroupIngressCommand(input: { GroupId: string; IpPermissions: IpPermission[] })",
  parameters: [p("GroupId", "string", "The security group (required)."), p("IpPermissions", "IpPermission[]", "{ IpProtocol, FromPort, ToPort, IpRanges?: [{ CidrIp, Description }], UserIdGroupPairs?: [{ GroupId }] }.")],
  returns: "Promise<...Output>: Return (true on success) and the created SecurityGroupRules.",
  notes: ["Security groups are stateful: replies to allowed traffic are allowed automatically.", "Allow other security groups rather than wide CIDR ranges; never open 22 to 0.0.0.0/0 (use Session Manager)."],
  useCases: ["Opening HTTPS on a load balancer", "Letting an app reach its database"],
  code: lines('import { EC2Client, AuthorizeSecurityGroupIngressCommand } from "@aws-sdk/client-ec2";', "", "await new EC2Client({}).send(new AuthorizeSecurityGroupIngressCommand({", '  GroupId: "sg-0db0000000000000a",', "  IpPermissions: [{", '    IpProtocol: "tcp", FromPort: 5432, ToPort: 5432,', '    UserIdGroupPairs: [{ GroupId: "sg-0app000000000000b", Description: "app servers" }],', "  }],", "}));"),
  source: `${EC2}AuthorizeSecurityGroupIngressCommand/`, related: ["CreateSecurityGroupCommand", "RevokeSecurityGroupIngressCommand"],
});

/* ---------------------------------------------------------------- AWS Lambda */
const LAMBDA = "https://docs.aws.amazon.com/lambda/latest/dg/";
d("aws-lambda", "AWS Lambda (Node.js runtime)", "handler", {
  description: "The exported function Lambda calls for each event. In Node.js it is an async function of the event and a context object; its return value is the response.",
  signature: "export const handler = async (event: TEvent, context: Context): Promise<TResult> => { ... }",
  parameters: [p("event", "TEvent", "The trigger's payload: API Gateway request, SQS batch, S3 notification, ... (types in @types/aws-lambda)."), p("context", "Context", "awsRequestId, functionName, memoryLimitInMB and getRemainingTimeInMillis().")],
  returns: "Promise<TResult>: the response for synchronous callers (e.g. { statusCode, body } for API Gateway); thrown errors fail the invocation.",
  notes: ["Code outside the handler runs once per execution environment: create SDK clients there and reuse them.", "Keep it stateless: an environment can be reused or discarded at any time."],
  useCases: ["APIs behind API Gateway or a function URL", "Queue and stream processing", "Scheduled jobs"],
  code: lines('import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2, Context } from "aws-lambda";', 'import { DynamoDBClient } from "@aws-sdk/client-dynamodb";', "", "const db = new DynamoDBClient({}); // reused across invocations", "", "export const handler = async (event: APIGatewayProxyEventV2, context: Context): Promise<APIGatewayProxyResultV2> => {", '  const name = event.queryStringParameters?.name ?? "world";', "  return { statusCode: 200, body: JSON.stringify({ hello: name, requestId: context.awsRequestId }) };", "};"),
  source: `${LAMBDA}nodejs-handler.html`, related: ["Context", "APIGatewayProxyEventV2"],
});
d("aws-lambda", "@aws-sdk/client-lambda", "InvokeCommand", {
  description: "Calls a function synchronously (wait for its result), asynchronously (queue the event) or as a dry run.",
  signature: "new InvokeCommand(input: { FunctionName: string; InvocationType?: \"RequestResponse\" | \"Event\" | \"DryRun\"; Payload?: Uint8Array; Qualifier?: string; LogType?: \"Tail\" })",
  parameters: [p("FunctionName", "string", "Name, ARN or partial ARN (required)."), p("InvocationType", "\"RequestResponse\" | \"Event\" | \"DryRun\"", "Wait for the result (default), fire and forget, or only check permissions."), p("Payload", "Uint8Array", "The JSON event, encoded."), p("Qualifier", "string", "A version or alias, e.g. \"prod\"."), p("LogType", "\"Tail\"", "Return the last 4 KB of logs (synchronous only).")],
  returns: "Promise<InvokeCommandOutput>: StatusCode, Payload (Uint8Array), FunctionError when the function threw, ExecutedVersion.",
  notes: ["A function error still returns 200: check FunctionError.", "Event invocations are retried twice on error; configure a destination or DLQ for failures."],
  useCases: ["Service-to-service calls", "Triggering background work", "Testing deployed functions"],
  code: lines('import { LambdaClient, InvokeCommand } from "@aws-sdk/client-lambda";', "", "const lambda = new LambdaClient({});", "const res = await lambda.send(new InvokeCommand({", '  FunctionName: "resize-image",', '  Qualifier: "prod",', '  Payload: new TextEncoder().encode(JSON.stringify({ key: "photos/1.jpg" })),', "}));", "if (res.FunctionError) throw new Error(new TextDecoder().decode(res.Payload));", "console.log(JSON.parse(new TextDecoder().decode(res.Payload)));"),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/lambda/command/InvokeCommand/", related: ["InvokeWithResponseStreamCommand", "Destinations"],
});
d("aws-lambda", "@aws-sdk/client-lambda", "UpdateFunctionCodeCommand", {
  description: "Deploys new code to a function from a zip, an S3 object or a container image, optionally publishing a version.",
  signature: "new UpdateFunctionCodeCommand(input: { FunctionName: string; ZipFile?: Uint8Array; S3Bucket?: string; S3Key?: string; ImageUri?: string; Publish?: boolean; Architectures?: (\"x86_64\" | \"arm64\")[] })",
  parameters: [p("FunctionName", "string", "The function (required)."), p("ZipFile", "Uint8Array", "The zip archive (up to 50 MB direct)."), p("S3Bucket / S3Key", "string", "A zip in S3 (larger packages)."), p("ImageUri", "string", "An ECR image for container functions."), p("Publish", "boolean", "Publish a new immutable version.")],
  returns: "Promise<...Output>: the function configuration with Version, CodeSha256 and LastUpdateStatus (InProgress at first).",
  notes: ["Wait for LastUpdateStatus Successful (waitUntilFunctionUpdatedV2) before the next update.", "Point an alias at the published version to shift traffic safely."],
  useCases: ["Deploy scripts and CI", "Rolling back to a known build"],
  code: lines('import { readFile } from "node:fs/promises";', 'import { LambdaClient, UpdateFunctionCodeCommand, waitUntilFunctionUpdatedV2 } from "@aws-sdk/client-lambda";', "", "const lambda = new LambdaClient({});", "const out = await lambda.send(new UpdateFunctionCodeCommand({", '  FunctionName: "orders-api", ZipFile: await readFile("dist/function.zip"), Publish: true,', "}));", 'await waitUntilFunctionUpdatedV2({ client: lambda, maxWaitTime: 120 }, { FunctionName: "orders-api" });', 'console.log("Published version", out.Version);'),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/lambda/command/UpdateFunctionCodeCommand/", related: ["PublishVersionCommand", "CreateAliasCommand"],
});
d("aws-lambda", "@aws-sdk/client-lambda", "CreateEventSourceMappingCommand", {
  description: "Connects a function to a queue or stream (SQS, Kinesis, DynamoDB Streams, Kafka): Lambda polls it and invokes the function with batches.",
  signature: "new CreateEventSourceMappingCommand(input: { FunctionName: string; EventSourceArn: string; BatchSize?: number; MaximumBatchingWindowInSeconds?: number; FunctionResponseTypes?: [\"ReportBatchItemFailures\"]; FilterCriteria?: FilterCriteria; Enabled?: boolean })",
  parameters: [p("FunctionName", "string", "The function (required)."), p("EventSourceArn", "string", "The queue or stream ARN."), p("BatchSize", "number", "Records per invocation (SQS default 10)."), p("MaximumBatchingWindowInSeconds", "number", "Wait to fill a batch."), p("FunctionResponseTypes", "[\"ReportBatchItemFailures\"]", "Retry only the failed records."), p("FilterCriteria", "FilterCriteria", "Only invoke for matching records.")],
  returns: "Promise<...Output>: UUID and State (Creating, then Enabled).",
  notes: ["With ReportBatchItemFailures, return { batchItemFailures: [{ itemIdentifier }] } so one bad message does not retry the whole batch.", "The queue's visibility timeout should be at least 6 times the function timeout."],
  useCases: ["Order processing from SQS", "Change data capture with DynamoDB Streams"],
  code: lines('import { LambdaClient, CreateEventSourceMappingCommand } from "@aws-sdk/client-lambda";', "", "await new LambdaClient({}).send(new CreateEventSourceMappingCommand({", '  FunctionName: "process-orders",', '  EventSourceArn: "arn:aws:sqs:ap-south-1:123456789012:orders",', "  BatchSize: 10, MaximumBatchingWindowInSeconds: 5,", '  FunctionResponseTypes: ["ReportBatchItemFailures"],', "}));"),
  source: `${LAMBDA}invocation-eventsourcemapping.html`, related: ["Partial batch response", "SQSEvent"],
});
d("aws-lambda", "AWS SAM", "AWS::Serverless::Function", {
  description: "The SAM resource that declares a function with its code, runtime, memory, timeout, permissions and event triggers in a few lines of YAML.",
  signature: "Type: AWS::Serverless::Function\nProperties: { Handler, Runtime, CodeUri, MemorySize, Timeout, Architectures, Environment, Policies, Events }",
  parameters: [p("Handler / Runtime", "string", "e.g. app.handler and nodejs22.x."), p("CodeUri", "string", "Folder or S3 location of the code."), p("MemorySize / Timeout", "number", "MB (CPU scales with it) and seconds (max 900)."), p("Policies", "policy templates | ARNs", "Permissions, e.g. DynamoDBCrudPolicy."), p("Events", "map", "Triggers: Api, HttpApi, SQS, Schedule, S3, ...")],
  returns: "Expands (via the AWS::Serverless transform) into a Lambda function, its role and its trigger resources.",
  notes: ["Needs Transform: AWS::Serverless-2016-10-31 at the top of the template.", "sam build then sam deploy --guided for the first deployment."],
  useCases: ["Serverless APIs", "Event-driven microservices"],
  language: "yaml",
  code: lines("Transform: AWS::Serverless-2016-10-31", "Resources:", "  OrdersFunction:", "    Type: AWS::Serverless::Function", "    Properties:", "      Handler: app.handler", "      Runtime: nodejs22.x", "      CodeUri: src/", "      MemorySize: 512", "      Timeout: 10", "      Architectures: [arm64]", "      Policies:", "        - DynamoDBCrudPolicy: { TableName: !Ref OrdersTable }", "      Events:", "        GetOrder:", "          Type: HttpApi", "          Properties: { Path: /orders/{id}, Method: get }"),
  source: "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-resource-function.html", related: ["sam deploy", "AWS::Lambda::Function"],
});

/* ---------------------------------------------------------------- Amazon DynamoDB */
const DDB = "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-lib-dynamodb/";
d("aws-dynamodb", "@aws-sdk/lib-dynamodb", "DynamoDBDocumentClient", {
  description: "Wraps the DynamoDB client so you read and write plain JavaScript objects instead of typed attribute values ({ S: \"...\" }).",
  signature: "DynamoDBDocumentClient.from(client: DynamoDBClient, translateConfig?: { marshallOptions?: MarshallOptions; unmarshallOptions?: UnmarshallOptions })",
  parameters: [p("client", "DynamoDBClient", "The base client."), p("marshallOptions.removeUndefinedValues", "boolean", "Drop undefined properties instead of throwing."), p("marshallOptions.convertClassInstanceToMap", "boolean", "Store class instances as maps."), p("unmarshallOptions.wrapNumbers", "boolean", "Return numbers as NumberValue to keep precision.")],
  returns: "A DynamoDBDocumentClient that accepts the document commands (PutCommand, GetCommand, QueryCommand, ...).",
  notes: ["Use the document commands from @aws-sdk/lib-dynamodb with it, not the low-level ones from client-dynamodb."],
  useCases: ["Every application data access layer on DynamoDB"],
  code: lines('import { DynamoDBClient } from "@aws-sdk/client-dynamodb";', 'import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";', "", "export const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), {", "  marshallOptions: { removeUndefinedValues: true },", "});", "", 'const { Item } = await db.send(new GetCommand({ TableName: "App", Key: { pk: "USER#42", sk: "PROFILE" } }));'),
  source: DDB, related: ["PutCommand", "QueryCommand"],
});
d("aws-dynamodb", "@aws-sdk/lib-dynamodb", "PutCommand", {
  description: "Creates or replaces a whole item; a condition expression turns it into a safe create that never overwrites.",
  signature: "new PutCommand(input: { TableName: string; Item: Record<string, any>; ConditionExpression?: string; ExpressionAttributeNames?; ExpressionAttributeValues?; ReturnValues?: \"NONE\" | \"ALL_OLD\" })",
  parameters: [p("TableName", "string", "The table (required)."), p("Item", "Record<string, any>", "The item including its key attributes (required)."), p("ConditionExpression", "string", "e.g. \"attribute_not_exists(pk)\" to fail if it exists."), p("ReturnValues", "\"NONE\" | \"ALL_OLD\"", "Return the replaced item.")],
  returns: "Promise<PutCommandOutput>: Attributes when ReturnValues is ALL_OLD; ConditionalCheckFailedException when the condition fails.",
  notes: ["Put replaces the whole item: use UpdateCommand to change some attributes.", "Items are limited to 400 KB."],
  useCases: ["Creating users or orders", "Idempotent writes with a condition"],
  code: lines('import { DynamoDBClient, ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";', 'import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";', "", "const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));", "", "try {", "  await db.send(new PutCommand({", '    TableName: "App",', '    Item: { pk: "USER#42", sk: "PROFILE", name: "Asha", createdAt: Date.now() },', '    ConditionExpression: "attribute_not_exists(pk)",', "  }));", "} catch (e) {", '  if (e instanceof ConditionalCheckFailedException) console.log("Already registered");', "  else throw e;", "}"),
  source: DDB, related: ["UpdateCommand", "ConditionExpression"],
});
d("aws-dynamodb", "@aws-sdk/lib-dynamodb", "QueryCommand", {
  description: "Reads the items of one partition key, optionally narrowed and sorted by the sort key, from the table or an index. The efficient way to read DynamoDB.",
  signature: "new QueryCommand(input: { TableName: string; IndexName?: string; KeyConditionExpression: string; ExpressionAttributeValues; FilterExpression?; ScanIndexForward?: boolean; Limit?: number; ExclusiveStartKey?; ProjectionExpression? })",
  parameters: [p("KeyConditionExpression", "string", "Partition key equality plus an optional sort key condition, e.g. \"pk = :pk AND begins_with(sk, :order)\"."), p("IndexName", "string", "Query a global or local secondary index."), p("ScanIndexForward", "boolean", "false for descending sort-key order (newest first)."), p("Limit", "number", "Maximum items evaluated per page."), p("ExclusiveStartKey", "Record<string, any>", "LastEvaluatedKey of the previous page.")],
  returns: "Promise<QueryCommandOutput>: Items, Count and LastEvaluatedKey (present when there are more pages).",
  notes: ["FilterExpression runs after reading, so it does not reduce read capacity used.", "One page returns at most 1 MB: loop with paginateQuery."],
  useCases: ["A user's orders, newest first", "Access patterns of a single-table design"],
  code: lines('import { DynamoDBClient } from "@aws-sdk/client-dynamodb";', 'import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";', "", "const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));", "", "const { Items = [], LastEvaluatedKey } = await db.send(new QueryCommand({", '  TableName: "App",', '  KeyConditionExpression: "pk = :pk AND begins_with(sk, :prefix)",', '  ExpressionAttributeValues: { ":pk": "USER#42", ":prefix": "ORDER#" },', "  ScanIndexForward: false,", "  Limit: 20,", "}));"),
  source: DDB, related: ["paginateQuery", "KeyConditionExpression"],
});
d("aws-dynamodb", "@aws-sdk/lib-dynamodb", "UpdateCommand", {
  description: "Changes some attributes of an item (set, add, remove), atomically, with an optional condition, and can return the new values.",
  signature: "new UpdateCommand(input: { TableName; Key; UpdateExpression: string; ConditionExpression?; ExpressionAttributeNames?; ExpressionAttributeValues?; ReturnValues?: \"ALL_NEW\" | \"UPDATED_NEW\" | ... })",
  parameters: [p("Key", "Record<string, any>", "The item's primary key (required)."), p("UpdateExpression", "string", "SET, REMOVE, ADD and DELETE clauses, e.g. \"SET #s = :s ADD version :one\"."), p("ConditionExpression", "string", "Optimistic locking, e.g. \"version = :v\"."), p("ReturnValues", "\"ALL_NEW\" | \"UPDATED_NEW\" | ...", "What to return.")],
  returns: "Promise<UpdateCommandOutput>: Attributes per ReturnValues.",
  notes: ["Use ExpressionAttributeNames (#s) for reserved words such as status or name.", "ADD on a number is an atomic counter."],
  useCases: ["Status changes", "Counters", "Optimistic concurrency"],
  code: lines('import { DynamoDBClient } from "@aws-sdk/client-dynamodb";', 'import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";', "", "const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));", "", "const { Attributes } = await db.send(new UpdateCommand({", '  TableName: "App",', '  Key: { pk: "ORDER#981", sk: "META" },', '  UpdateExpression: "SET #s = :shipped ADD version :one",', '  ConditionExpression: "version = :v",', '  ExpressionAttributeNames: { "#s": "status" },', '  ExpressionAttributeValues: { ":shipped": "SHIPPED", ":one": 1, ":v": 3 },', '  ReturnValues: "ALL_NEW",', "}));"),
  source: DDB, related: ["UpdateExpression", "ConditionExpression"],
});
d("aws-dynamodb", "@aws-sdk/lib-dynamodb", "TransactWriteCommand", {
  description: "Writes up to 100 items across tables all or nothing, with condition checks, for invariants that span items.",
  signature: "new TransactWriteCommand(input: { TransactItems: ({ Put } | { Update } | { Delete } | { ConditionCheck })[]; ClientRequestToken?: string })",
  parameters: [p("TransactItems", "TransactWriteItem[]", "Up to 100 actions on distinct items."), p("ClientRequestToken", "string", "Makes retries idempotent for 10 minutes.")],
  returns: "Promise<TransactWriteCommandOutput>; TransactionCanceledException (with CancellationReasons) if any condition fails.",
  notes: ["Transactions cost twice the capacity of normal writes.", "You cannot target the same item twice in one transaction."],
  useCases: ["Transferring a balance", "Unique constraints (e.g. one account per email)"],
  code: lines('import { DynamoDBClient } from "@aws-sdk/client-dynamodb";', 'import { DynamoDBDocumentClient, TransactWriteCommand } from "@aws-sdk/lib-dynamodb";', "", "const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));", "", "await db.send(new TransactWriteCommand({", "  TransactItems: [", '    { Put: { TableName: "App", Item: { pk: "USER#42", sk: "PROFILE", email: "asha@example.com" }, ConditionExpression: "attribute_not_exists(pk)" } },', '    { Put: { TableName: "App", Item: { pk: "EMAIL#asha@example.com", sk: "EMAIL" }, ConditionExpression: "attribute_not_exists(pk)" } },', "  ],", "}));"),
  source: DDB, related: ["TransactGetCommand", "ConditionExpression"],
});

/* ---------------------------------------------------------------- RDS & Aurora */
d("aws-rds", "@aws-sdk/rds-signer", "Signer", {
  description: "Generates IAM database authentication tokens, so applications connect to RDS or Aurora with their IAM role instead of a stored password.",
  signature: "new Signer({ hostname: string; port: number; username: string; region?: string; credentials?: Provider })\nsigner.getAuthToken(): Promise<string>",
  parameters: [p("hostname", "string", "The DB instance or cluster endpoint."), p("port", "number", "e.g. 5432 or 3306."), p("username", "string", "A database user granted rds_iam (PostgreSQL) or created with AWSAuthenticationPlugin (MySQL)."), p("region", "string", "The database's Region.")],
  returns: "Promise<string>: a token used as the password; valid for 15 minutes.",
  notes: ["IAM auth requires SSL/TLS connections.", "The role needs rds-db:connect on the DB user's resource ARN."],
  useCases: ["Lambda or ECS apps connecting without secrets", "Short-lived credentials for tooling"],
  code: lines('import { Signer } from "@aws-sdk/rds-signer";', 'import pg from "pg";', "", 'const signer = new Signer({ hostname: process.env.DB_HOST!, port: 5432, username: "app_user" });', "const client = new pg.Client({", '  host: process.env.DB_HOST, port: 5432, user: "app_user", database: "shop",', "  password: await signer.getAuthToken(),", "  ssl: { rejectUnauthorized: true },", "});", "await client.connect();"),
  source: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html", related: ["IAM database authentication", "aws rds generate-db-auth-token"],
});
d("aws-rds", "@aws-sdk/client-rds-data", "ExecuteStatementCommand", {
  description: "Runs SQL against Aurora over HTTPS with the Data API: no connection pool or VPC networking needed, ideal from Lambda.",
  signature: "new ExecuteStatementCommand(input: { resourceArn: string; secretArn: string; sql: string; database?: string; parameters?: SqlParameter[]; transactionId?: string; formatRecordsAs?: \"JSON\" | \"NONE\" })",
  parameters: [p("resourceArn", "string", "The Aurora cluster ARN."), p("secretArn", "string", "A Secrets Manager secret with the DB credentials."), p("sql", "string", "The statement with :named parameters."), p("parameters", "SqlParameter[]", "[{ name, value: { stringValue | longValue | ... } }]."), p("formatRecordsAs", "\"JSON\"", "Return rows as a JSON string in formattedRecords.")],
  returns: "Promise<...Output>: records or formattedRecords, numberOfRecordsUpdated and generatedFields.",
  notes: ["Enable the Data API (HTTP endpoint) on the cluster first.", "Always pass values as parameters, never by string concatenation."],
  useCases: ["Serverless apps on Aurora Serverless v2", "Admin scripts without database drivers"],
  code: lines('import { RDSDataClient, ExecuteStatementCommand } from "@aws-sdk/client-rds-data";', "", "const data = new RDSDataClient({});", "const res = await data.send(new ExecuteStatementCommand({", "  resourceArn: process.env.CLUSTER_ARN!, secretArn: process.env.SECRET_ARN!, database: \"shop\",", '  sql: "SELECT id, total FROM orders WHERE customer_id = :id ORDER BY created_at DESC LIMIT 10",', '  parameters: [{ name: "id", value: { longValue: 42 } }],', '  formatRecordsAs: "JSON",', "}));", 'console.log(JSON.parse(res.formattedRecords ?? "[]"));'),
  source: "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/data-api.html", related: ["BeginTransactionCommand", "Aurora Serverless v2"],
});
d("aws-rds", "@aws-sdk/client-rds", "DescribeDBInstancesCommand", {
  description: "Lists DB instances with their endpoint, engine, status, class and storage, optionally one instance or a filtered set.",
  signature: "new DescribeDBInstancesCommand(input: { DBInstanceIdentifier?: string; Filters?: Filter[]; MaxRecords?: number; Marker?: string })",
  parameters: [p("DBInstanceIdentifier", "string", "One instance."), p("Filters", "Filter[]", "e.g. { Name: \"engine\", Values: [\"postgres\"] }."), p("MaxRecords / Marker", "number / string", "Paging.")],
  returns: "Promise<...Output>: DBInstances with Endpoint.Address, DBInstanceStatus, Engine, EngineVersion and MultiAZ.",
  notes: ["Status available means the instance accepts connections."],
  useCases: ["Discovering endpoints", "Inventory and compliance checks"],
  code: lines('import { RDSClient, DescribeDBInstancesCommand } from "@aws-sdk/client-rds";', "", 'const { DBInstances = [] } = await new RDSClient({}).send(new DescribeDBInstancesCommand({ DBInstanceIdentifier: "shop-prod" }));', "const db = DBInstances[0];", "console.log(db.DBInstanceStatus, db.Endpoint?.Address, db.MultiAZ);"),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/rds/command/DescribeDBInstancesCommand/", related: ["ModifyDBInstanceCommand"],
});
d("aws-rds", "@aws-sdk/client-rds", "CreateDBSnapshotCommand", {
  description: "Takes a manual snapshot of a DB instance; it is kept until you delete it, unlike automated backups.",
  signature: "new CreateDBSnapshotCommand(input: { DBSnapshotIdentifier: string; DBInstanceIdentifier: string; Tags?: Tag[] })",
  parameters: [p("DBSnapshotIdentifier", "string", "A unique snapshot name (required)."), p("DBInstanceIdentifier", "string", "The source instance (required)."), p("Tags", "Tag[]", "Tags for the snapshot.")],
  returns: "Promise<...Output>: DBSnapshot with Status (creating, then available).",
  notes: ["Restore creates a new instance (RestoreDBInstanceFromDBSnapshotCommand); it never overwrites one.", "For Aurora use CreateDBClusterSnapshotCommand."],
  useCases: ["Snapshot before a risky migration", "Copying data to another account or Region"],
  code: lines('import { RDSClient, CreateDBSnapshotCommand } from "@aws-sdk/client-rds";', "", "await new RDSClient({}).send(new CreateDBSnapshotCommand({", '  DBInstanceIdentifier: "shop-prod",', '  DBSnapshotIdentifier: `shop-prod-before-migration-${Date.now()}`,', "}));"),
  source: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_CreateSnapshot.html", related: ["RestoreDBInstanceFromDBSnapshotCommand", "Point-in-time recovery"],
});
d("aws-rds", "AWS CloudFormation", "AWS::RDS::DBCluster", {
  description: "Declares an Aurora cluster: engine, version, networking, encryption and, for Serverless v2, its capacity range.",
  signature: "Type: AWS::RDS::DBCluster\nProperties: { Engine, EngineVersion, DatabaseName, MasterUsername, ManageMasterUserPassword, ServerlessV2ScalingConfiguration, DBSubnetGroupName, VpcSecurityGroupIds, StorageEncrypted, BackupRetentionPeriod, DeletionProtection }",
  parameters: [p("Engine", "string", "aurora-postgresql or aurora-mysql."), p("ManageMasterUserPassword", "boolean", "Let RDS create and rotate the password in Secrets Manager."), p("ServerlessV2ScalingConfiguration", "{ MinCapacity, MaxCapacity }", "ACU range for Serverless v2 instances."), p("DeletionProtection", "boolean", "Block accidental deletion.")],
  returns: "A cluster; add AWS::RDS::DBInstance resources (DBInstanceClass db.serverless) to give it writers and readers.",
  notes: ["A cluster without DB instances cannot serve queries.", "Set DeletionPolicy: Snapshot on production clusters."],
  useCases: ["Production PostgreSQL on Aurora", "Spiky workloads on Serverless v2"],
  language: "yaml",
  code: lines("Resources:", "  ShopCluster:", "    Type: AWS::RDS::DBCluster", "    DeletionPolicy: Snapshot", "    Properties:", "      Engine: aurora-postgresql", "      DatabaseName: shop", "      MasterUsername: shop_admin", "      ManageMasterUserPassword: true", "      StorageEncrypted: true", "      DeletionProtection: true", "      ServerlessV2ScalingConfiguration: { MinCapacity: 0.5, MaxCapacity: 8 }", "      DBSubnetGroupName: !Ref DbSubnets", "  ShopWriter:", "    Type: AWS::RDS::DBInstance", "    Properties: { DBClusterIdentifier: !Ref ShopCluster, Engine: aurora-postgresql, DBInstanceClass: db.serverless }"),
  source: "https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-rds-dbcluster.html", related: ["Aurora Serverless v2", "AWS::RDS::DBInstance"],
});

/* ---------------------------------------------------------------- API Gateway */
const APIGW2 = "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/apigatewayv2/command/";
d("aws-apigateway", "@aws-sdk/client-apigatewayv2", "CreateApiCommand", {
  description: "Creates an HTTP or WebSocket API; with Target set, quick create also makes the Lambda integration, a default route and an auto-deployed stage.",
  signature: "new CreateApiCommand(input: { Name: string; ProtocolType: \"HTTP\" | \"WEBSOCKET\"; Target?: string; RouteSelectionExpression?: string; CorsConfiguration?: Cors; Description?: string })",
  parameters: [p("Name", "string", "API name (required)."), p("ProtocolType", "\"HTTP\" | \"WEBSOCKET\"", "HTTP APIs are cheaper and simpler than REST APIs (required)."), p("Target", "string", "Quick create: a Lambda ARN or HTTP URL."), p("RouteSelectionExpression", "string", "WebSocket: e.g. \"$request.body.action\"."), p("CorsConfiguration", "Cors", "AllowOrigins, AllowMethods, AllowHeaders, MaxAge.")],
  returns: "Promise<...Output>: ApiId and ApiEndpoint (https://{api-id}.execute-api.{region}.amazonaws.com).",
  notes: ["Grant API Gateway permission to invoke the function (AddPermissionCommand) unless quick create does it."],
  useCases: ["Serverless REST-style backends", "Real-time apps over WebSockets"],
  code: lines('import { ApiGatewayV2Client, CreateApiCommand } from "@aws-sdk/client-apigatewayv2";', "", "const { ApiId, ApiEndpoint } = await new ApiGatewayV2Client({}).send(new CreateApiCommand({", '  Name: "orders-api",', '  ProtocolType: "HTTP",', '  Target: "arn:aws:lambda:ap-south-1:123456789012:function:orders",', '  CorsConfiguration: { AllowOrigins: ["https://shop.example.com"], AllowMethods: ["GET", "POST"] },', "}));"),
  source: `${APIGW2}CreateApiCommand/`, related: ["CreateRouteCommand", "HTTP API"],
});
d("aws-apigateway", "@aws-sdk/client-apigatewayv2", "CreateRouteCommand", {
  description: "Adds a route (method and path, or a WebSocket route key) that sends matching requests to an integration, optionally behind an authorizer.",
  signature: "new CreateRouteCommand(input: { ApiId: string; RouteKey: string; Target?: string; AuthorizationType?: \"NONE\" | \"JWT\" | \"AWS_IAM\" | \"CUSTOM\"; AuthorizerId?: string; AuthorizationScopes?: string[] })",
  parameters: [p("ApiId", "string", "The API (required)."), p("RouteKey", "string", "\"GET /orders/{id}\", \"ANY /{proxy+}\", \"$default\" or a WebSocket key such as \"$connect\"."), p("Target", "string", "\"integrations/{integrationId}\"."), p("AuthorizationType", "string", "How callers are authorised."), p("AuthorizationScopes", "string[]", "Required JWT scopes.")],
  returns: "Promise<...Output>: RouteId and the route's settings.",
  notes: ["The most specific route wins; $default catches everything else."],
  useCases: ["Mapping endpoints to functions", "Protecting some routes with JWTs"],
  code: lines('import { ApiGatewayV2Client, CreateRouteCommand } from "@aws-sdk/client-apigatewayv2";', "", "await new ApiGatewayV2Client({}).send(new CreateRouteCommand({", '  ApiId: "a1b2c3d4e5",', '  RouteKey: "POST /orders",', '  Target: "integrations/abc123",', '  AuthorizationType: "JWT", AuthorizerId: "jwt-auth-1",', "}));"),
  source: `${APIGW2}CreateRouteCommand/`, related: ["CreateIntegrationCommand", "CreateAuthorizerCommand"],
});
d("aws-apigateway", "@aws-sdk/client-apigatewayv2", "CreateAuthorizerCommand", {
  description: "Creates a JWT authorizer (validates tokens from Cognito or any OIDC issuer) or a Lambda authorizer for an HTTP or WebSocket API.",
  signature: "new CreateAuthorizerCommand(input: { ApiId: string; Name: string; AuthorizerType: \"JWT\" | \"REQUEST\"; IdentitySource: string[]; JwtConfiguration?: { Audience?: string[]; Issuer?: string }; AuthorizerUri?: string })",
  parameters: [p("AuthorizerType", "\"JWT\" | \"REQUEST\"", "JWT validates tokens itself; REQUEST calls your Lambda."), p("IdentitySource", "string[]", "Where the token is, e.g. [\"$request.header.Authorization\"]."), p("JwtConfiguration", "{ Audience, Issuer }", "Accepted audiences (client IDs) and the issuer URL.")],
  returns: "Promise<...Output>: AuthorizerId to attach to routes.",
  notes: ["The claims are passed to the integration in requestContext.authorizer.jwt.claims."],
  useCases: ["Cognito-protected APIs", "Auth0 / Okta / any OIDC provider"],
  code: lines('import { ApiGatewayV2Client, CreateAuthorizerCommand } from "@aws-sdk/client-apigatewayv2";', "", "const { AuthorizerId } = await new ApiGatewayV2Client({}).send(new CreateAuthorizerCommand({", '  ApiId: "a1b2c3d4e5", Name: "cognito-jwt", AuthorizerType: "JWT",', '  IdentitySource: ["$request.header.Authorization"],', '  JwtConfiguration: { Audience: ["5abc...clientid"], Issuer: "https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_AbCdEf" },', "}));"),
  source: `${APIGW2}CreateAuthorizerCommand/`, related: ["JWT authorizer", "Lambda authorizer"],
});
d("aws-apigateway", "@aws-sdk/client-apigatewaymanagementapi", "PostToConnectionCommand", {
  description: "Sends a message from your backend to a connected WebSocket client by its connection ID.",
  signature: "new ApiGatewayManagementApiClient({ endpoint: \"https://{api-id}.execute-api.{region}.amazonaws.com/{stage}\" })\nnew PostToConnectionCommand({ ConnectionId: string; Data: Uint8Array | string })",
  parameters: [p("endpoint", "string", "The API's connection URL including the stage (client config)."), p("ConnectionId", "string", "From requestContext.connectionId in $connect."), p("Data", "Uint8Array | string", "The message.")],
  returns: "Promise<...Output>; GoneException (410) when the client has disconnected.",
  notes: ["Store connection IDs (e.g. in DynamoDB) on $connect and delete them on $disconnect or GoneException."],
  useCases: ["Chat and notifications", "Live dashboards"],
  code: lines('import { ApiGatewayManagementApiClient, PostToConnectionCommand, GoneException } from "@aws-sdk/client-apigatewaymanagementapi";', "", "const ws = new ApiGatewayManagementApiClient({ endpoint: process.env.WS_ENDPOINT });", "export async function notify(connectionId: string, payload: unknown) {", "  try { await ws.send(new PostToConnectionCommand({ ConnectionId: connectionId, Data: JSON.stringify(payload) })); }", "  catch (e) { if (!(e instanceof GoneException)) throw e; /* remove the stale connection */ }", "}"),
  source: "https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-how-to-call-websocket-api-connections.html", related: ["WebSocket API"],
});
d("aws-apigateway", "Amazon API Gateway", "Lambda proxy integration", {
  description: "API Gateway passes the whole HTTP request to Lambda as an event and turns the function's return value into the HTTP response.",
  signature: "event: APIGatewayProxyEventV2 { rawPath, routeKey, headers, queryStringParameters?, pathParameters?, body?, isBase64Encoded, requestContext }\nreturn { statusCode: number; headers?: Record<string, string>; body?: string; cookies?: string[] }",
  parameters: [p("event.pathParameters", "Record<string, string>", "Values of {id} placeholders."), p("event.body", "string", "Raw body; decode when isBase64Encoded."), p("event.requestContext", "object", "Request ID, HTTP method, source IP and authorizer claims.")],
  returns: "A result object; with payload format 2.0 a plain object or string is also accepted and returned as JSON with status 200.",
  notes: ["HTTP APIs use payload format 2.0 by default; REST APIs use 1.0 (event.httpMethod, event.path)."],
  useCases: ["Every Lambda-backed HTTP endpoint"],
  code: lines('import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";', "", "export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {", "  const id = event.pathParameters?.id;", '  if (!id) return { statusCode: 400, body: JSON.stringify({ error: "id required" }) };', '  return { statusCode: 200, headers: { "content-type": "application/json" }, body: JSON.stringify({ id, status: "SHIPPED" }) };', "};"),
  source: "https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html", related: ["Payload format version 2.0", "HTTP API"],
});

/* ---------------------------------------------------------------- SQS, SNS & EventBridge */
d("aws-messaging", "@aws-sdk/client-sqs", "SendMessageCommand", {
  description: "Puts a message on a queue, with optional delay, attributes and, for FIFO queues, a group ID and deduplication ID.",
  signature: "new SendMessageCommand(input: { QueueUrl: string; MessageBody: string; DelaySeconds?: number; MessageAttributes?; MessageGroupId?: string; MessageDeduplicationId?: string })",
  parameters: [p("QueueUrl", "string", "The queue URL (required)."), p("MessageBody", "string", "Up to 256 KB of text, usually JSON (required)."), p("DelaySeconds", "number", "0 to 900 seconds before the message becomes visible."), p("MessageGroupId", "string", "FIFO: messages with the same group are delivered in order."), p("MessageDeduplicationId", "string", "FIFO: duplicates within 5 minutes are dropped.")],
  returns: "Promise<...Output>: MessageId, MD5OfMessageBody and SequenceNumber (FIFO).",
  notes: ["Standard queues deliver at least once and may reorder: make consumers idempotent.", "Use SendMessageBatchCommand for up to 10 messages per call."],
  useCases: ["Background jobs", "Smoothing traffic spikes", "Decoupling services"],
  code: lines('import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";', "", "const sqs = new SQSClient({});", "await sqs.send(new SendMessageCommand({", "  QueueUrl: process.env.ORDERS_QUEUE_URL,", '  MessageBody: JSON.stringify({ orderId: "A-1093", action: "charge" }),', '  MessageAttributes: { type: { DataType: "String", StringValue: "order.created" } },', "}));"),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/sqs/command/SendMessageCommand/", related: ["ReceiveMessageCommand", "FIFO queue"],
});
d("aws-messaging", "@aws-sdk/client-sqs", "ReceiveMessageCommand", {
  description: "Fetches up to 10 messages; they become invisible for the visibility timeout and must be deleted after successful processing.",
  signature: "new ReceiveMessageCommand(input: { QueueUrl: string; MaxNumberOfMessages?: number; WaitTimeSeconds?: number; VisibilityTimeout?: number; MessageAttributeNames?: string[]; MessageSystemAttributeNames?: string[] })",
  parameters: [p("MaxNumberOfMessages", "number", "1 to 10 (default 1)."), p("WaitTimeSeconds", "number", "Long polling: wait up to 20 s for messages (fewer empty responses)."), p("VisibilityTimeout", "number", "Seconds the messages stay hidden from other consumers."), p("MessageAttributeNames", "string[]", "Attributes to return, [\"All\"] for every one.")],
  returns: "Promise<...Output>: Messages with MessageId, ReceiptHandle (needed to delete) and Body.",
  notes: ["Delete with the ReceiptHandle (DeleteMessageCommand) or the message reappears.", "With Lambda, use an event source mapping instead of polling yourself."],
  useCases: ["Workers on EC2 or ECS", "Batch processors"],
  code: lines('import { SQSClient, ReceiveMessageCommand, DeleteMessageCommand } from "@aws-sdk/client-sqs";', "", "const sqs = new SQSClient({}); const QueueUrl = process.env.ORDERS_QUEUE_URL;", "while (true) {", "  const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({ QueueUrl, MaxNumberOfMessages: 10, WaitTimeSeconds: 20 }));", "  for (const m of Messages) {", "    await handle(JSON.parse(m.Body!));", "    await sqs.send(new DeleteMessageCommand({ QueueUrl, ReceiptHandle: m.ReceiptHandle }));", "  }", "}"),
  source: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html", related: ["DeleteMessageCommand", "Visibility timeout"],
});
d("aws-messaging", "@aws-sdk/client-sns", "PublishCommand", {
  description: "Publishes a message to a topic (fanned out to every subscriber: SQS, Lambda, HTTPS, email, SMS) or directly to a phone number or endpoint.",
  signature: "new PublishCommand(input: { TopicArn?: string; TargetArn?: string; PhoneNumber?: string; Message: string; Subject?: string; MessageAttributes?; MessageStructure?: \"json\"; MessageGroupId?: string })",
  parameters: [p("TopicArn", "string", "The topic to publish to."), p("Message", "string", "The message (required)."), p("MessageAttributes", "Record<string, MessageAttributeValue>", "Used by subscription filter policies."), p("MessageStructure", "\"json\"", "Send a different message per protocol."), p("MessageGroupId", "string", "Required for FIFO topics.")],
  returns: "Promise<...Output>: MessageId (and SequenceNumber for FIFO topics).",
  notes: ["Subscribers with a filter policy only receive matching messages."],
  useCases: ["Fan-out to several queues", "Alerts and notifications"],
  code: lines('import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";', "", "await new SNSClient({}).send(new PublishCommand({", "  TopicArn: process.env.ORDER_EVENTS_TOPIC,", '  Message: JSON.stringify({ orderId: "A-1093", total: 499 }),', '  MessageAttributes: { event: { DataType: "String", StringValue: "order.paid" } },', "}));"),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/sns/command/PublishCommand/", related: ["SubscribeCommand", "Subscription filter policy"],
});
d("aws-messaging", "@aws-sdk/client-eventbridge", "PutEventsCommand", {
  description: "Sends custom events to an event bus; rules match them by pattern and route them to targets such as Lambda, SQS or Step Functions.",
  signature: "new PutEventsCommand(input: { Entries: { Source: string; DetailType: string; Detail: string; EventBusName?: string; Resources?: string[]; Time?: Date }[] })",
  parameters: [p("Entries", "PutEventsRequestEntry[]", "Up to 10 events, 256 KB in total."), p("Source", "string", "Who sent it, e.g. \"com.shop.orders\"."), p("DetailType", "string", "What happened, e.g. \"Order Placed\"."), p("Detail", "string", "JSON string of the event data."), p("EventBusName", "string", "Custom bus name or ARN (default bus if omitted).")],
  returns: "Promise<...Output>: FailedEntryCount and Entries (EventId or ErrorCode per entry).",
  notes: ["A partial failure is not thrown: check FailedEntryCount and retry the failed entries."],
  useCases: ["Event-driven architectures", "Integrating SaaS and AWS services"],
  code: lines('import { EventBridgeClient, PutEventsCommand } from "@aws-sdk/client-eventbridge";', "", "const res = await new EventBridgeClient({}).send(new PutEventsCommand({", '  Entries: [{ EventBusName: "shop", Source: "com.shop.orders", DetailType: "Order Placed", Detail: JSON.stringify({ orderId: "A-1093", total: 499 }) }],', "}));", 'if (res.FailedEntryCount) throw new Error("Some events were not accepted");'),
  source: "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-putevents.html", related: ["Event pattern", "PutRuleCommand"],
});
d("aws-messaging", "Amazon SQS", "Dead-letter queue", {
  description: "A second queue that receives messages a consumer failed to process maxReceiveCount times, so poison messages stop blocking the main queue.",
  signature: "RedrivePolicy: { deadLetterTargetArn: string; maxReceiveCount: number }",
  parameters: [p("deadLetterTargetArn", "string", "ARN of the DLQ (same type: standard or FIFO)."), p("maxReceiveCount", "number", "Receives before a message moves to the DLQ.")],
  returns: "Failed messages land in the DLQ; StartMessageMoveTask (redrive) sends them back after a fix.",
  notes: ["Alarm on the DLQ's ApproximateNumberOfMessagesVisible.", "Set the DLQ's retention longer than the source queue's."],
  useCases: ["Isolating bad messages", "Replaying failures after a bug fix"],
  language: "yaml",
  code: lines("Resources:", "  OrdersDLQ:", "    Type: AWS::SQS::Queue", "    Properties: { MessageRetentionPeriod: 1209600 }", "  OrdersQueue:", "    Type: AWS::SQS::Queue", "    Properties:", "      VisibilityTimeout: 60", "      RedrivePolicy:", "        deadLetterTargetArn: !GetAtt OrdersDLQ.Arn", "        maxReceiveCount: 5"),
  source: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html", related: ["Visibility timeout", "AWS::SQS::Queue"],
});

/* ---------------------------------------------------------------- IAM & STS */
d("aws-iam", "@aws-sdk/client-sts", "AssumeRoleCommand", {
  description: "Returns temporary credentials for another role, possibly in another account: the standard way to cross accounts or elevate briefly.",
  signature: "new AssumeRoleCommand(input: { RoleArn: string; RoleSessionName: string; DurationSeconds?: number; ExternalId?: string; Policy?: string; SerialNumber?: string; TokenCode?: string })",
  parameters: [p("RoleArn", "string", "The role to assume (required)."), p("RoleSessionName", "string", "Identifies the session in CloudTrail (required)."), p("DurationSeconds", "number", "900 up to the role's maximum session duration (default 3600)."), p("ExternalId", "string", "Required by third-party trust policies."), p("Policy", "string", "A session policy that can only reduce permissions.")],
  returns: "Promise<...Output>: Credentials { AccessKeyId, SecretAccessKey, SessionToken, Expiration } and AssumedRoleUser.",
  notes: ["The role's trust policy must allow your principal to call sts:AssumeRole.", "fromTemporaryCredentials in @aws-sdk/credential-providers refreshes them for you."],
  useCases: ["Cross-account deployments", "Third-party access with an external ID"],
  code: lines('import { STSClient, AssumeRoleCommand } from "@aws-sdk/client-sts";', 'import { S3Client } from "@aws-sdk/client-s3";', "", "const { Credentials } = await new STSClient({}).send(new AssumeRoleCommand({", '  RoleArn: "arn:aws:iam::210987654321:role/ReadReports", RoleSessionName: "nightly-report", DurationSeconds: 900,', "}));", "const s3 = new S3Client({ credentials: {", "  accessKeyId: Credentials!.AccessKeyId!, secretAccessKey: Credentials!.SecretAccessKey!, sessionToken: Credentials!.SessionToken!,", "} });"),
  source: "https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html", related: ["Trust policy", "fromTemporaryCredentials"],
});
d("aws-iam", "@aws-sdk/client-sts", "GetCallerIdentityCommand", {
  description: "Tells you which account and principal the current credentials belong to. It needs no permissions, so it is the first check when access fails.",
  signature: "new GetCallerIdentityCommand({})",
  parameters: [],
  returns: "Promise<...Output>: Account, Arn (user, role or assumed-role session) and UserId.",
  notes: ["The CLI equivalent is aws sts get-caller-identity."],
  useCases: ["Debugging AccessDenied", "Asserting the right account in deploy scripts"],
  code: lines('import { STSClient, GetCallerIdentityCommand } from "@aws-sdk/client-sts";', "", "const { Account, Arn } = await new STSClient({}).send(new GetCallerIdentityCommand({}));", 'if (Account !== process.env.EXPECTED_ACCOUNT) throw new Error(`Wrong account: ${Account} (${Arn})`);'),
  source: "https://docs.aws.amazon.com/STS/latest/APIReference/API_GetCallerIdentity.html", related: ["aws sts get-caller-identity"],
});
d("aws-iam", "@aws-sdk/credential-providers", "fromNodeProviderChain", {
  description: "The default credential chain for Node.js as an explicit provider: environment variables, SSO and shared config files, web identity, then container or instance metadata.",
  signature: "fromNodeProviderChain(init?: { profile?: string; clientConfig?: object; roleAssumer?; mfaCodeProvider? }): AwsCredentialIdentityProvider",
  parameters: [p("profile", "string", "A named profile from ~/.aws/config (else AWS_PROFILE or default)."), p("clientConfig", "object", "Config for the clients the chain uses (e.g. region).")],
  returns: "A memoised provider function that resolves AwsCredentialIdentity and refreshes temporary credentials.",
  notes: ["Clients already use this chain when credentials is omitted; pass it explicitly to choose a profile.", "Never commit long-lived access keys: use roles, SSO or OIDC federation."],
  useCases: ["Local development with SSO profiles", "Same code locally and on AWS"],
  code: lines('import { fromNodeProviderChain } from "@aws-sdk/credential-providers";', 'import { S3Client } from "@aws-sdk/client-s3";', "", 'const s3 = new S3Client({ region: "ap-south-1", credentials: fromNodeProviderChain({ profile: "dev" }) });'),
  source: "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-credential-providers/", related: ["fromIni", "AWS_PROFILE"],
});
d("aws-iam", "AWS IAM", "Policy document", {
  description: "The JSON that grants or denies actions on resources under conditions; attached to identities (identity-based) or resources (resource-based).",
  signature: "{ \"Version\": \"2012-10-17\", \"Statement\": [{ \"Sid\"?, \"Effect\": \"Allow\" | \"Deny\", \"Action\": string | string[], \"Resource\": string | string[], \"Condition\"?: { operator: { key: value } } }] }",
  parameters: [p("Effect", "\"Allow\" | \"Deny\"", "An explicit Deny always wins."), p("Action", "string | string[]", "e.g. \"s3:GetObject\", wildcards allowed."), p("Resource", "string | string[]", "ARNs the statement applies to."), p("Condition", "object", "e.g. StringEquals on aws:PrincipalTag or aws:SourceIp.")],
  returns: "Evaluated on every request: allowed only when some policy allows it and none denies it.",
  notes: ["Everything is denied by default.", "Start narrow (least privilege) and use IAM Access Analyzer to refine."],
  useCases: ["Role permissions", "Bucket and key policies"],
  language: "json",
  code: lines("{", '  "Version": "2012-10-17",', '  "Statement": [', "    {", '      "Sid": "ReadOwnUploads",', '      "Effect": "Allow",', '      "Action": ["s3:GetObject", "s3:PutObject"],', '      "Resource": "arn:aws:s3:::my-app-uploads/users/${aws:PrincipalTag/userId}/*"', "    }", "  ]", "}"),
  source: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements.html", related: ["Policy evaluation logic", "Least privilege"],
});
d("aws-iam", "AWS IAM", "Trust policy", {
  description: "The resource-based policy on a role that says who may assume it: an AWS service, another account, or a federated identity such as GitHub Actions.",
  signature: "{ \"Statement\": [{ \"Effect\": \"Allow\", \"Principal\": { \"Service\" | \"AWS\" | \"Federated\": ... }, \"Action\": \"sts:AssumeRole\" | \"sts:AssumeRoleWithWebIdentity\", \"Condition\"? }] }",
  parameters: [p("Principal", "object", "Service (lambda.amazonaws.com), AWS (account or role ARN) or Federated (an OIDC provider)."), p("Action", "string", "sts:AssumeRole, or sts:AssumeRoleWithWebIdentity for OIDC."), p("Condition", "object", "Narrow it, e.g. to one GitHub repository and branch.")],
  returns: "Decides who can obtain the role's temporary credentials; the role's permission policies decide what they can do.",
  notes: ["For GitHub OIDC always restrict token.actions.githubusercontent.com:sub to your repository."],
  useCases: ["Lambda execution roles", "Keyless CI/CD with GitHub Actions"],
  language: "json",
  code: lines("{", '  "Version": "2012-10-17",', '  "Statement": [{', '    "Effect": "Allow",', '    "Principal": { "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com" },', '    "Action": "sts:AssumeRoleWithWebIdentity",', '    "Condition": {', '      "StringEquals": { "token.actions.githubusercontent.com:aud": "sts.amazonaws.com" },', '      "StringLike": { "token.actions.githubusercontent.com:sub": "repo:my-org/shop:ref:refs/heads/main" }', "    }", "  }]", "}"),
  source: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html", related: ["AssumeRoleWithWebIdentityCommand", "Policy document"],
});

/* ---------------------------------------------------------------- CloudFront */
d("aws-cloudfront", "@aws-sdk/client-cloudfront", "CreateInvalidationCommand", {
  description: "Removes paths from every edge cache so the next request fetches fresh content from the origin.",
  signature: "new CreateInvalidationCommand(input: { DistributionId: string; InvalidationBatch: { CallerReference: string; Paths: { Quantity: number; Items: string[] } } })",
  parameters: [p("DistributionId", "string", "The distribution (required)."), p("CallerReference", "string", "Unique per request (e.g. a timestamp) for idempotency."), p("Paths", "{ Quantity, Items }", "Paths such as \"/index.html\" or \"/assets/*\".")],
  returns: "Promise<...Output>: Invalidation with Id and Status (InProgress, then Completed).",
  notes: ["The first 1,000 paths a month are free; a wildcard counts as one path.", "Prefer versioned file names (app.3f2a.js) to invalidations for assets."],
  useCases: ["Publishing a new site build", "Correcting a cached page"],
  code: lines('import { CloudFrontClient, CreateInvalidationCommand } from "@aws-sdk/client-cloudfront";', "", "await new CloudFrontClient({}).send(new CreateInvalidationCommand({", "  DistributionId: process.env.DISTRIBUTION_ID,", '  InvalidationBatch: { CallerReference: `deploy-${Date.now()}`, Paths: { Quantity: 2, Items: ["/index.html", "/blog/*"] } },', "}));"),
  source: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html", related: ["aws cloudfront create-invalidation", "Cache policy"],
});
d("aws-cloudfront", "@aws-sdk/cloudfront-signer", "getSignedUrl", {
  description: "Signs a CloudFront URL with your key pair so only holders of the link can fetch private content until it expires.",
  signature: "getSignedUrl({ url: string; keyPairId: string; privateKey: string; dateLessThan: string | Date; dateGreaterThan?: string | Date; ipAddress?: string; policy?: string }): string",
  parameters: [p("url", "string", "The full CloudFront URL."), p("keyPairId", "string", "The public key ID in a key group trusted by the cache behavior."), p("privateKey", "string", "The matching PEM private key (keep it in Secrets Manager)."), p("dateLessThan", "string | Date", "Expiry."), p("ipAddress", "string", "Optional CIDR restriction (custom policy).")],
  returns: "string: the signed URL.",
  notes: ["The cache behavior must have Restrict viewer access with a trusted key group.", "Use getSignedCookies to authorise many files at once (e.g. HLS video)."],
  useCases: ["Paid course videos", "Private downloads at CDN speed"],
  code: lines('import { getSignedUrl } from "@aws-sdk/cloudfront-signer";', "", "const url = getSignedUrl({", '  url: "https://d111111abcdef8.cloudfront.net/courses/react/lesson-1.mp4",', "  keyPairId: process.env.CF_KEY_ID!,", "  privateKey: process.env.CF_PRIVATE_KEY!,", "  dateLessThan: new Date(Date.now() + 60 * 60 * 1000),", "});"),
  source: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/PrivateContent.html", related: ["getSignedCookies", "Signed URLs and cookies"],
});
d("aws-cloudfront", "Amazon CloudFront", "Origin Access Control", {
  description: "Lets CloudFront, and only CloudFront, read a private S3 bucket: the bucket stays fully private while the CDN serves it.",
  signature: "AWS::CloudFront::OriginAccessControl { Name, OriginAccessControlOriginType: s3, SigningBehavior: always, SigningProtocol: sigv4 }\n+ bucket policy allowing cloudfront.amazonaws.com with Condition AWS:SourceArn = the distribution ARN",
  parameters: [p("OriginAccessControlOriginType", "\"s3\" | \"mediastore\" | \"lambda\" | ...", "The origin type."), p("SigningBehavior", "\"always\" | \"never\" | \"no-override\"", "Sign every origin request."), p("SigningProtocol", "\"sigv4\"", "The signing protocol.")],
  returns: "Origin requests are signed with SigV4; the bucket policy admits only your distribution.",
  notes: ["OAC replaces the legacy Origin Access Identity and supports SSE-KMS.", "Keep Block Public Access on for the bucket."],
  useCases: ["Static sites and SPAs on S3", "Private asset buckets"],
  language: "yaml",
  code: lines("SiteOAC:", "  Type: AWS::CloudFront::OriginAccessControl", "  Properties:", "    OriginAccessControlConfig:", "      Name: site-oac", "      OriginAccessControlOriginType: s3", "      SigningBehavior: always", "      SigningProtocol: sigv4", "SiteBucketPolicy:", "  Type: AWS::S3::BucketPolicy", "  Properties:", "    Bucket: !Ref SiteBucket", "    PolicyDocument:", "      Statement:", "        - Effect: Allow", "          Principal: { Service: cloudfront.amazonaws.com }", "          Action: s3:GetObject", "          Resource: !Sub ${SiteBucket.Arn}/*", "          Condition: { StringEquals: { AWS:SourceArn: !Sub arn:aws:cloudfront::${AWS::AccountId}:distribution/${SiteDistribution} } }"),
  source: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html", related: ["AWS::CloudFront::Distribution", "Block Public Access"],
});
d("aws-cloudfront", "Amazon CloudFront", "CloudFront Functions", {
  description: "Lightweight JavaScript that runs at every edge location on viewer requests and responses: rewrites, redirects, headers, simple auth, in under a millisecond.",
  signature: "function handler(event) { /* event.request | event.response */ return request | response; }\n// runtime: cloudfront-js-2.0",
  parameters: [p("event.request", "object", "uri, method, querystring, headers, cookies."), p("event.response", "object", "statusCode, headers, cookies (viewer-response functions)."), p("event.viewer.ip", "string", "The viewer's IP address.")],
  returns: "The (modified) request to continue to the cache or origin, or a response to answer directly.",
  notes: ["No network calls and a 10 KB size limit: use Lambda@Edge for heavier work.", "Use KeyValueStore for data such as redirect tables."],
  useCases: ["SPA routing (rewrite to /index.html)", "Security headers", "Redirects"],
  language: "javascript",
  code: lines("function handler(event) {", "  var request = event.request;", "  // Serve the single-page app for any path without a file extension.", '  if (!request.uri.includes(".")) request.uri = "/index.html";', "  return request;", "}"),
  source: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-functions.html", related: ["Lambda@Edge", "AWS::CloudFront::Function"],
});
d("aws-cloudfront", "@aws-sdk/client-cloudfront", "CreateCachePolicyCommand", {
  description: "Defines what makes up the cache key (headers, cookies, query strings) and how long objects stay cached.",
  signature: "new CreateCachePolicyCommand(input: { CachePolicyConfig: { Name; MinTTL; DefaultTTL?; MaxTTL?; ParametersInCacheKeyAndForwardedToOrigin: { EnableAcceptEncodingGzip; EnableAcceptEncodingBrotli?; HeadersConfig; CookiesConfig; QueryStringsConfig } } })",
  parameters: [p("MinTTL / DefaultTTL / MaxTTL", "number", "Seconds; Cache-Control from the origin is honoured within this range."), p("QueryStringsConfig", "{ QueryStringBehavior, QueryStrings? }", "none, whitelist, allExcept or all."), p("EnableAcceptEncodingGzip / Brotli", "boolean", "Cache compressed variants.")],
  returns: "Promise<...Output>: CachePolicy with Id to set on a cache behavior.",
  notes: ["Every value in the cache key splits the cache: keep it minimal.", "AWS managed policies (CachingOptimized, CachingDisabled) cover most cases."],
  useCases: ["APIs that vary by a query parameter", "Long-lived static assets"],
  code: lines('import { CloudFrontClient, CreateCachePolicyCommand } from "@aws-sdk/client-cloudfront";', "", "await new CloudFrontClient({}).send(new CreateCachePolicyCommand({ CachePolicyConfig: {", '  Name: "catalog-by-page", MinTTL: 0, DefaultTTL: 300, MaxTTL: 3600,', "  ParametersInCacheKeyAndForwardedToOrigin: {", "    EnableAcceptEncodingGzip: true, EnableAcceptEncodingBrotli: true,", '    HeadersConfig: { HeaderBehavior: "none" }, CookiesConfig: { CookieBehavior: "none" },', '    QueryStringsConfig: { QueryStringBehavior: "whitelist", QueryStrings: { Quantity: 1, Items: ["page"] } },', "  },", "} }));"),
  source: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/controlling-the-cache-key.html", related: ["Cache behavior", "Origin request policy"],
});

/* ---------------------------------------------------------------- Cognito */
const COG = "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/cognito-identity-provider/command/";
d("aws-cognito", "@aws-sdk/client-cognito-identity-provider", "InitiateAuthCommand", {
  description: "Starts sign-in for a user pool app client and returns tokens, or a challenge (MFA, new password) to answer with RespondToAuthChallengeCommand.",
  signature: "new InitiateAuthCommand(input: { AuthFlow: \"USER_PASSWORD_AUTH\" | \"USER_SRP_AUTH\" | \"REFRESH_TOKEN_AUTH\" | \"USER_AUTH\" | \"CUSTOM_AUTH\"; ClientId: string; AuthParameters: Record<string, string>; Session?: string })",
  parameters: [p("AuthFlow", "AuthFlowType", "How the user proves identity (enable it on the app client)."), p("ClientId", "string", "The app client ID."), p("AuthParameters", "Record<string, string>", "USERNAME, PASSWORD, REFRESH_TOKEN, SECRET_HASH (clients with a secret)...")],
  returns: "Promise<...Output>: AuthenticationResult { IdToken, AccessToken, RefreshToken, ExpiresIn } or ChallengeName with Session.",
  notes: ["Browser apps usually use SRP or managed login rather than sending passwords.", "NotAuthorizedException covers wrong passwords; do not reveal whether the user exists."],
  useCases: ["Custom sign-in screens", "Refreshing tokens on the server"],
  code: lines('import { CognitoIdentityProviderClient, InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";', "", "const cognito = new CognitoIdentityProviderClient({});", "const { AuthenticationResult, ChallengeName } = await cognito.send(new InitiateAuthCommand({", '  AuthFlow: "USER_PASSWORD_AUTH",', "  ClientId: process.env.COGNITO_CLIENT_ID!,", '  AuthParameters: { USERNAME: "asha@example.com", PASSWORD: password },', "}));", "if (ChallengeName) { /* e.g. SOFTWARE_TOKEN_MFA: ask for the code */ }"),
  source: `${COG}InitiateAuthCommand/`, related: ["RespondToAuthChallengeCommand", "Refresh token"],
});
d("aws-cognito", "@aws-sdk/client-cognito-identity-provider", "SignUpCommand", {
  description: "Registers a user in a user pool; Cognito then sends a confirmation code by email or SMS.",
  signature: "new SignUpCommand(input: { ClientId: string; Username: string; Password?: string; UserAttributes?: { Name: string; Value: string }[]; SecretHash?: string })",
  parameters: [p("Username", "string", "Username or email, depending on the pool's sign-in options."), p("Password", "string", "Must meet the pool's password policy."), p("UserAttributes", "AttributeType[]", "e.g. email, name, custom:plan.")],
  returns: "Promise<...Output>: UserConfirmed, UserSub (the stable user ID) and CodeDeliveryDetails.",
  notes: ["Confirm with ConfirmSignUpCommand and the code.", "Use UserSub, not the email, as your database key."],
  useCases: ["Custom registration forms"],
  code: lines('import { CognitoIdentityProviderClient, SignUpCommand } from "@aws-sdk/client-cognito-identity-provider";', "", "const { UserSub, CodeDeliveryDetails } = await new CognitoIdentityProviderClient({}).send(new SignUpCommand({", '  ClientId: process.env.COGNITO_CLIENT_ID!, Username: "asha@example.com", Password: password,', '  UserAttributes: [{ Name: "email", Value: "asha@example.com" }, { Name: "name", Value: "Asha" }],', "}));"),
  source: `${COG}SignUpCommand/`, related: ["ConfirmSignUpCommand"],
});
d("aws-cognito", "@aws-sdk/client-cognito-identity-provider", "AdminCreateUserCommand", {
  description: "Creates a user as an administrator (server side with IAM credentials), e.g. to invite users, with a temporary password.",
  signature: "new AdminCreateUserCommand(input: { UserPoolId: string; Username: string; UserAttributes?; TemporaryPassword?: string; MessageAction?: \"SUPPRESS\" | \"RESEND\"; DesiredDeliveryMediums?: (\"EMAIL\" | \"SMS\")[] })",
  parameters: [p("UserPoolId", "string", "The pool."), p("Username", "string", "The new user's username or email."), p("MessageAction", "\"SUPPRESS\" | \"RESEND\"", "SUPPRESS skips the invitation message (e.g. migrations)."), p("DesiredDeliveryMediums", "string[]", "Send the invitation by email and/or SMS.")],
  returns: "Promise<...Output>: User in FORCE_CHANGE_PASSWORD status.",
  notes: ["Admin APIs need IAM permissions: call them from your backend, never the browser."],
  useCases: ["Inviting team members", "Bulk imports"],
  code: lines('import { CognitoIdentityProviderClient, AdminCreateUserCommand } from "@aws-sdk/client-cognito-identity-provider";', "", "await new CognitoIdentityProviderClient({}).send(new AdminCreateUserCommand({", '  UserPoolId: process.env.USER_POOL_ID!, Username: "ravi@example.com",', '  UserAttributes: [{ Name: "email", Value: "ravi@example.com" }, { Name: "email_verified", Value: "true" }],', '  DesiredDeliveryMediums: ["EMAIL"],', "}));"),
  source: `${COG}AdminCreateUserCommand/`, related: ["AdminAddUserToGroupCommand", "Groups"],
});
d("aws-cognito", "aws-jwt-verify", "CognitoJwtVerifier", {
  description: "Verifies Cognito ID or access tokens on your server: signature against the pool's JWKS, expiry, issuer, client ID and token use.",
  signature: "CognitoJwtVerifier.create({ userPoolId: string; tokenUse: \"access\" | \"id\" | null; clientId: string | string[] | null; groups?: string | string[] })\nverifier.verify(token: string): Promise<CognitoJwtPayload>",
  parameters: [p("userPoolId", "string", "The pool that issued the token."), p("tokenUse", "\"access\" | \"id\" | null", "Which token type to accept."), p("clientId", "string | string[] | null", "Accepted app clients."), p("groups", "string | string[]", "Require membership of a group.")],
  returns: "Promise<CognitoJwtPayload>: the verified claims (sub, cognito:groups, scope, ...); throws if invalid.",
  notes: ["Create the verifier once: it caches the JWKS.", "aws-jwt-verify is published by AWS Labs."],
  useCases: ["Protecting Express or Next.js API routes", "Lambda authorizers"],
  code: lines('import { CognitoJwtVerifier } from "aws-jwt-verify";', "", "const verifier = CognitoJwtVerifier.create({", '  userPoolId: process.env.USER_POOL_ID!, tokenUse: "access", clientId: process.env.COGNITO_CLIENT_ID!,', "});", "", "export async function userFrom(authorization?: string) {", '  const token = authorization?.replace(/^Bearer /, "");', "  if (!token) return null;", "  try { return await verifier.verify(token); } catch { return null; }", "}"),
  source: "https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html", related: ["Access token", "JWT authorizer"],
});
d("aws-cognito", "Amazon Cognito", "Lambda triggers", {
  description: "Lambda functions Cognito calls at points of the user lifecycle: pre sign-up, post confirmation, pre token generation, custom messages and more.",
  signature: "export const handler = async (event: PreSignUpTriggerEvent | PostConfirmationTriggerEvent | PreTokenGenerationTriggerEvent | ...) => event",
  parameters: [p("event.triggerSource", "string", "Which trigger fired, e.g. PostConfirmation_ConfirmSignUp."), p("event.request", "object", "userAttributes and trigger-specific input."), p("event.response", "object", "What you set to change Cognito's behaviour.")],
  returns: "The event (with response fields set); throwing blocks the operation and shows the message.",
  notes: ["Triggers run synchronously within a 5-second limit: keep them fast."],
  useCases: ["Creating a profile row after sign-up", "Adding custom claims to tokens", "Allow-listing email domains"],
  code: lines('import type { PostConfirmationTriggerHandler } from "aws-lambda";', 'import { DynamoDBClient } from "@aws-sdk/client-dynamodb";', 'import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";', "", "const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));", "", "export const handler: PostConfirmationTriggerHandler = async event => {", '  const { sub, email } = event.request.userAttributes;', '  await db.send(new PutCommand({ TableName: "App", Item: { pk: `USER#${sub}`, sk: "PROFILE", email, plan: "free" } }));', "  return event;", "};"),
  source: "https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-working-with-lambda-triggers.html", related: ["User pool"],
});

/* ---------------------------------------------------------------- Bedrock */
const BR = "https://docs.aws.amazon.com/bedrock/latest/userguide/";
d("aws-bedrock", "@aws-sdk/client-bedrock-runtime", "ConverseCommand", {
  description: "Sends a conversation to any supported foundation model with one consistent request and response shape, including system prompts, tool use and guardrails.",
  signature: "new ConverseCommand(input: { modelId: string; messages: Message[]; system?: SystemContentBlock[]; inferenceConfig?: { maxTokens?; temperature?; topP?; stopSequences? }; toolConfig?: ToolConfiguration; guardrailConfig?: GuardrailConfiguration })",
  parameters: [p("modelId", "string", "A model ID, inference profile ID or ARN (enable model access first)."), p("messages", "Message[]", "[{ role: \"user\" | \"assistant\", content: [{ text } | { image } | { document } | ...] }]."), p("system", "SystemContentBlock[]", "System instructions, e.g. [{ text: \"...\" }]."), p("inferenceConfig", "InferenceConfiguration", "maxTokens, temperature, topP, stopSequences."), p("toolConfig", "ToolConfiguration", "Tools (JSON schemas) the model may call, and toolChoice.")],
  returns: "Promise<ConverseCommandOutput>: output.message, stopReason (end_turn, tool_use, max_tokens, ...), usage { inputTokens, outputTokens, totalTokens } and metrics.latencyMs.",
  notes: ["Switch models by changing modelId: the request shape stays the same.", "For tool use, run the tool and send a toolResult content block back in the next user message."],
  useCases: ["Chat assistants", "Summarisation and extraction", "Agents with tools"],
  code: lines('import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";', "", 'const bedrock = new BedrockRuntimeClient({ region: "us-east-1" });', "const res = await bedrock.send(new ConverseCommand({", "  modelId: process.env.BEDROCK_MODEL_ID, // a model or inference profile you have access to", '  system: [{ text: "You are a concise support assistant." }],', '  messages: [{ role: "user", content: [{ text: "How do I reset my password?" }] }],', "  inferenceConfig: { maxTokens: 400, temperature: 0.2 },", "}));", "console.log(res.output?.message?.content?.[0]?.text, res.usage);"),
  source: `${BR}conversation-inference.html`, related: ["ConverseStreamCommand", "toolConfig"],
});
d("aws-bedrock", "@aws-sdk/client-bedrock-runtime", "ConverseStreamCommand", {
  description: "The streaming form of Converse: text arrives as deltas while the model generates, for responsive chat interfaces.",
  signature: "new ConverseStreamCommand(input: ConverseCommandInput)\n// output.stream: AsyncIterable<{ messageStart? | contentBlockDelta? | contentBlockStop? | messageStop? | metadata? }>",
  parameters: [p("input", "same as ConverseCommand", "modelId, messages, system, inferenceConfig, toolConfig.")],
  returns: "Promise<...Output>: stream of events; contentBlockDelta.delta.text carries text, metadata carries usage at the end.",
  notes: ["Forward deltas to the browser with server-sent events or a ReadableStream."],
  useCases: ["Chat UIs that type as they think"],
  code: lines('import { BedrockRuntimeClient, ConverseStreamCommand } from "@aws-sdk/client-bedrock-runtime";', "", 'const bedrock = new BedrockRuntimeClient({ region: "us-east-1" });', "const { stream } = await bedrock.send(new ConverseStreamCommand({", "  modelId: process.env.BEDROCK_MODEL_ID,", '  messages: [{ role: "user", content: [{ text: "Explain S3 storage classes briefly." }] }],', "}));", "for await (const event of stream ?? []) {", "  if (event.contentBlockDelta?.delta?.text) process.stdout.write(event.contentBlockDelta.delta.text);", "  if (event.metadata) console.log(\"\\n\", event.metadata.usage);", "}"),
  source: `${BR}conversation-inference-call.html`, related: ["ConverseCommand"],
});
d("aws-bedrock", "@aws-sdk/client-bedrock-runtime", "InvokeModelCommand", {
  description: "Calls a model with its own native request body; use it for models or features not covered by Converse (e.g. embeddings, image generation).",
  signature: "new InvokeModelCommand(input: { modelId: string; body: string | Uint8Array; contentType?: string; accept?: string; guardrailIdentifier?: string; guardrailVersion?: string })",
  parameters: [p("modelId", "string", "The model."), p("body", "string | Uint8Array", "The model-specific JSON request."), p("contentType / accept", "string", "Usually application/json.")],
  returns: "Promise<...Output>: body (Uint8Array) holding the model-specific JSON response.",
  notes: ["Each provider's body format differs: check the model's parameters page."],
  useCases: ["Text embeddings for search", "Image generation models"],
  code: lines('import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";', "", 'const bedrock = new BedrockRuntimeClient({ region: "us-east-1" });', "const res = await bedrock.send(new InvokeModelCommand({", '  modelId: "amazon.titan-embed-text-v2:0",', '  contentType: "application/json",', '  body: JSON.stringify({ inputText: "waterproof hiking boots", dimensions: 512 }),', "}));", "const { embedding } = JSON.parse(new TextDecoder().decode(res.body));"),
  source: `${BR}inference-invoke.html`, related: ["ConverseCommand"],
});
d("aws-bedrock", "@aws-sdk/client-bedrock-agent-runtime", "RetrieveAndGenerateCommand", {
  description: "Retrieval-augmented generation in one call: searches a Bedrock knowledge base and answers with citations to the source documents.",
  signature: "new RetrieveAndGenerateCommand(input: { input: { text: string }; retrieveAndGenerateConfiguration: { type: \"KNOWLEDGE_BASE\"; knowledgeBaseConfiguration: { knowledgeBaseId: string; modelArn: string } }; sessionId?: string })",
  parameters: [p("input.text", "string", "The question."), p("knowledgeBaseId", "string", "The knowledge base to search."), p("modelArn", "string", "The model (or inference profile) that writes the answer."), p("sessionId", "string", "Continue a conversation.")],
  returns: "Promise<...Output>: output.text, citations (with retrieved references and source locations) and sessionId.",
  notes: ["Use RetrieveCommand when you want the chunks only and prompt the model yourself."],
  useCases: ["Answering from company documents", "Support bots grounded in docs"],
  code: lines('import { BedrockAgentRuntimeClient, RetrieveAndGenerateCommand } from "@aws-sdk/client-bedrock-agent-runtime";', "", "const res = await new BedrockAgentRuntimeClient({}).send(new RetrieveAndGenerateCommand({", '  input: { text: "What is our refund window?" },', "  retrieveAndGenerateConfiguration: {", '    type: "KNOWLEDGE_BASE",', "    knowledgeBaseConfiguration: { knowledgeBaseId: process.env.KB_ID!, modelArn: process.env.BEDROCK_MODEL_ARN! },", "  },", "}));", "console.log(res.output?.text, res.citations?.length);"),
  source: `${BR}kb-test-retrieve-generate.html`, related: ["RetrieveCommand", "Knowledge Bases"],
});
d("aws-bedrock", "@aws-sdk/client-bedrock-runtime", "ApplyGuardrailCommand", {
  description: "Checks any text against a Bedrock guardrail (denied topics, content filters, PII, grounding) without calling a model.",
  signature: "new ApplyGuardrailCommand(input: { guardrailIdentifier: string; guardrailVersion: string; source: \"INPUT\" | \"OUTPUT\"; content: { text: { text: string } }[] })",
  parameters: [p("guardrailIdentifier / guardrailVersion", "string", "The guardrail and version (e.g. \"1\" or \"DRAFT\")."), p("source", "\"INPUT\" | \"OUTPUT\"", "Whether the text is user input or model output."), p("content", "GuardrailContentBlock[]", "The text to check.")],
  returns: "Promise<...Output>: action (NONE or GUARDRAIL_INTERVENED), outputs (masked or blocked text) and assessments.",
  notes: ["Works with any model, including ones outside Bedrock."],
  useCases: ["Moderating user input", "Masking PII before logging"],
  code: lines('import { BedrockRuntimeClient, ApplyGuardrailCommand } from "@aws-sdk/client-bedrock-runtime";', "", "const res = await new BedrockRuntimeClient({}).send(new ApplyGuardrailCommand({", '  guardrailIdentifier: process.env.GUARDRAIL_ID!, guardrailVersion: "1", source: "INPUT",', '  content: [{ text: { text: userMessage } }],', "}));", 'if (res.action === "GUARDRAIL_INTERVENED") return res.outputs?.[0]?.text;'),
  source: `${BR}guardrails-use-independent-api.html`, related: ["Guardrails"],
});

/* ---------------------------------------------------------------- Step Functions */
const SFN = "https://docs.aws.amazon.com/step-functions/latest/dg/";
d("aws-stepfunctions", "@aws-sdk/client-sfn", "StartExecutionCommand", {
  description: "Starts a state machine run with a JSON input; Standard workflows run up to a year and record every step.",
  signature: "new StartExecutionCommand(input: { stateMachineArn: string; input?: string; name?: string; traceHeader?: string })",
  parameters: [p("stateMachineArn", "string", "The workflow (required)."), p("input", "string", "JSON input (up to 256 KB)."), p("name", "string", "Unique execution name: reusing it makes the start idempotent (Standard).")],
  returns: "Promise<...Output>: executionArn and startDate; follow it with DescribeExecutionCommand.",
  notes: ["Express workflows can be called synchronously with StartSyncExecutionCommand."],
  useCases: ["Order fulfilment", "Data pipelines", "Human approval flows"],
  code: lines('import { SFNClient, StartExecutionCommand } from "@aws-sdk/client-sfn";', "", "const { executionArn } = await new SFNClient({}).send(new StartExecutionCommand({", "  stateMachineArn: process.env.FULFIL_ORDER_SM,", '  name: "order-A-1093",', '  input: JSON.stringify({ orderId: "A-1093" }),', "}));"),
  source: "https://docs.aws.amazon.com/step-functions/latest/apireference/API_StartExecution.html", related: ["DescribeExecutionCommand", "Standard workflow"],
});
d("aws-stepfunctions", "@aws-sdk/client-sfn", "SendTaskSuccessCommand", {
  description: "Resumes a workflow paused on a .waitForTaskToken task, passing the result of external or human work.",
  signature: "new SendTaskSuccessCommand(input: { taskToken: string; output: string })",
  parameters: [p("taskToken", "string", "The token the task received ($$.Task.Token)."), p("output", "string", "JSON result for the state.")],
  returns: "Promise<{}>; TaskTimedOut, TaskDoesNotExist or InvalidToken when the token is no longer valid.",
  notes: ["Use SendTaskFailureCommand to fail the task, and SendTaskHeartbeatCommand for long work with a heartbeat timeout."],
  useCases: ["Manual approvals by email", "Waiting for a third-party callback"],
  code: lines('import { SFNClient, SendTaskSuccessCommand } from "@aws-sdk/client-sfn";', "", "// e.g. the handler behind an Approve link", "export async function approve(taskToken: string, approver: string) {", "  await new SFNClient({}).send(new SendTaskSuccessCommand({ taskToken, output: JSON.stringify({ approved: true, approver }) }));", "}"),
  source: `${SFN}connect-to-resource.html#connect-wait-token`, related: ["Wait for a callback (task token)", "SendTaskFailureCommand"],
});
d("aws-stepfunctions", "AWS Step Functions", "Amazon States Language", {
  description: "The JSON language of a state machine: StartAt names the first state, States maps each state to its type and the next step.",
  signature: "{ \"Comment\"?, \"QueryLanguage\"?: \"JSONata\" | \"JSONPath\", \"StartAt\": string, \"States\": { [name]: { \"Type\": \"Task\" | \"Choice\" | \"Parallel\" | \"Map\" | \"Wait\" | \"Pass\" | \"Succeed\" | \"Fail\", \"Next\"? | \"End\"?, ... } } }",
  parameters: [p("StartAt", "string", "The first state."), p("States", "object", "Every state by name."), p("QueryLanguage", "\"JSONata\" | \"JSONPath\"", "How states read and shape data (JSONata is the newer option).")],
  returns: "A definition you deploy with CreateStateMachineCommand, CloudFormation, SAM or the CDK.",
  notes: ["Task states call 200+ AWS services directly (\"arn:aws:states:::dynamodb:putItem\"), often with no Lambda."],
  useCases: ["Any multi-step workflow"],
  language: "json",
  code: lines("{", '  "StartAt": "ChargeCard",', '  "States": {', '    "ChargeCard": { "Type": "Task", "Resource": "arn:aws:states:::lambda:invoke", "Arguments": { "FunctionName": "charge", "Payload": "{% $states.input %}" }, "Next": "Paid?" },', '    "Paid?": { "Type": "Choice", "Choices": [{ "Condition": "{% $states.input.Payload.status = \'PAID\' %}", "Next": "Ship" }], "Default": "Failed" },', '    "Ship": { "Type": "Task", "Resource": "arn:aws:states:::sqs:sendMessage", "Arguments": { "QueueUrl": "https://sqs.ap-south-1.amazonaws.com/123456789012/ship", "MessageBody": "{% $states.input %}" }, "End": true },', '    "Failed": { "Type": "Fail", "Error": "PaymentFailed" }', "  },", '  "QueryLanguage": "JSONata"', "}"),
  source: `${SFN}concepts-amazon-states-language.html`, related: ["Task state", "Choice state", "JSONata"],
});
d("aws-stepfunctions", "AWS Step Functions", "Retry and Catch", {
  description: "Per-state error handling: Retry re-runs a failed state with back-off; Catch sends the error to a fallback state.",
  signature: "\"Retry\": [{ \"ErrorEquals\": string[], \"IntervalSeconds\"?, \"MaxAttempts\"?, \"BackoffRate\"?, \"MaxDelaySeconds\"?, \"JitterStrategy\"?: \"FULL\" | \"NONE\" }]\n\"Catch\": [{ \"ErrorEquals\": string[], \"Next\": string }]",
  parameters: [p("ErrorEquals", "string[]", "Errors to match, e.g. States.Timeout, Lambda.TooManyRequestsException or States.ALL."), p("IntervalSeconds / BackoffRate", "number", "First wait and multiplier."), p("MaxAttempts", "number", "Retries (default 3, 0 for none)."), p("JitterStrategy", "\"FULL\" | \"NONE\"", "Randomise waits to avoid thundering herds.")],
  returns: "Transient failures retry automatically; others route to your fallback.",
  notes: ["Retriers are evaluated in order; put States.ALL last."],
  useCases: ["Calling rate-limited APIs", "Compensating actions (sagas)"],
  language: "json",
  code: lines('"ChargeCard": {', '  "Type": "Task", "Resource": "arn:aws:states:::lambda:invoke", "Arguments": { "FunctionName": "charge" },', '  "Retry": [{ "ErrorEquals": ["Lambda.TooManyRequestsException", "States.Timeout"], "IntervalSeconds": 2, "BackoffRate": 2, "MaxAttempts": 4, "JitterStrategy": "FULL" }],', '  "Catch": [{ "ErrorEquals": ["States.ALL"], "Next": "RefundAndNotify" }],', '  "Next": "Ship"', "}"),
  source: `${SFN}concepts-error-handling.html`, related: ["Task state"],
});
d("aws-stepfunctions", "AWS Step Functions", "Distributed Map", {
  description: "Processes very large datasets (millions of S3 objects or CSV rows) by running a child workflow per item or batch with up to 10,000 in parallel.",
  signature: "{ \"Type\": \"Map\", \"ItemReader\": { \"Resource\": \"arn:aws:states:::s3:listObjectsV2\" | \"arn:aws:states:::s3:getObject\", ... }, \"ItemProcessor\": { \"ProcessorConfig\": { \"Mode\": \"DISTRIBUTED\", \"ExecutionType\": \"EXPRESS\" | \"STANDARD\" }, \"StartAt\", \"States\" }, \"MaxConcurrency\"?, \"ItemBatcher\"?, \"ToleratedFailurePercentage\"?, \"ResultWriter\"? }",
  parameters: [p("ItemReader", "object", "Where the items come from (S3 listing, CSV, JSON, manifest)."), p("ProcessorConfig.Mode", "\"DISTRIBUTED\"", "Run each item as a child execution."), p("MaxConcurrency", "number", "Parallel child executions."), p("ToleratedFailurePercentage", "number", "Fail the map only above this share of failures."), p("ResultWriter", "object", "Write results to S3 instead of the state output.")],
  returns: "A map run with its own progress, failures and results.",
  notes: ["Inline Map (the default mode) is limited to 40 concurrent iterations and the 256 KB state payload."],
  useCases: ["Processing every file in a bucket", "Large batch transformations"],
  language: "json",
  code: lines('"ProcessImages": {', '  "Type": "Map",', '  "ItemReader": { "Resource": "arn:aws:states:::s3:listObjectsV2", "Arguments": { "Bucket": "photos-raw", "Prefix": "2026/" } },', '  "ItemProcessor": {', '    "ProcessorConfig": { "Mode": "DISTRIBUTED", "ExecutionType": "EXPRESS" },', '    "StartAt": "Resize",', '    "States": { "Resize": { "Type": "Task", "Resource": "arn:aws:states:::lambda:invoke", "Arguments": { "FunctionName": "resize", "Payload": "{% $states.input %}" }, "End": true } }', "  },", '  "MaxConcurrency": 500, "ToleratedFailurePercentage": 1, "End": true', "}"),
  source: `${SFN}state-map-distributed.html`, related: ["Map state", "Express workflow"],
});

/* ---------------------------------------------------------------- CloudFormation */
const CFN = "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/";
d("aws-cloudformation", "AWS CloudFormation", "Template anatomy", {
  description: "A template is YAML or JSON with up to these sections; only Resources is required.",
  signature: "AWSTemplateFormatVersion: \"2010-09-09\"\nDescription, Metadata, Parameters, Rules, Mappings, Conditions, Transform, Resources (required), Outputs",
  parameters: [p("Parameters", "map", "Inputs at deploy time (Type, Default, AllowedValues, NoEcho)."), p("Mappings / Conditions", "map", "Lookup tables and booleans for per-environment differences."), p("Resources", "map", "Logical ID → { Type, Properties, DependsOn?, DeletionPolicy? }."), p("Outputs", "map", "Values to read after deploy, optionally Export-ed for other stacks.")],
  returns: "A stack: CloudFormation creates, updates and deletes the resources as one unit.",
  notes: ["Never edit stack resources by hand: it causes drift.", "Run cfn-lint before deploying."],
  useCases: ["Repeatable environments", "Reviewable infrastructure changes"],
  language: "yaml",
  code: lines('AWSTemplateFormatVersion: "2010-09-09"', "Description: Uploads bucket per environment", "Parameters:", "  Env: { Type: String, AllowedValues: [dev, prod] }", "Conditions:", "  IsProd: !Equals [!Ref Env, prod]", "Resources:", "  Uploads:", "    Type: AWS::S3::Bucket", "    DeletionPolicy: Retain", "    Properties:", "      BucketName: !Sub shop-uploads-${Env}-${AWS::AccountId}", "      VersioningConfiguration: { Status: !If [IsProd, Enabled, Suspended] }", "Outputs:", "  BucketName: { Value: !Ref Uploads, Export: { Name: !Sub ${Env}-uploads-bucket } }"),
  source: `${CFN}template-anatomy.html`, related: ["Parameters", "Outputs", "Fn::Sub"],
});
d("aws-cloudformation", "AWS CloudFormation", "Fn::Sub", {
  description: "Substitutes ${Variables} in a string: parameters, resource logical IDs (Ref), attributes (${Res.Attr}) and pseudo parameters.",
  signature: "!Sub 'text ${Var} ${Resource.Attribute} ${AWS::Region}'\n!Sub [ 'text ${Name}', { Name: value } ]",
  parameters: [p("String", "string", "The template string."), p("Variables map", "Record<string, value>", "Optional extra variables (second form).")],
  returns: "The resulting string.",
  notes: ["Write ${!Literal} to keep a literal ${...}.", "Clearer than nested Fn::Join for ARNs and URLs."],
  useCases: ["Building ARNs", "Naming resources per environment"],
  language: "yaml",
  code: lines("Policies:", "  - PolicyName: read-uploads", "    PolicyDocument:", "      Statement:", "        - Effect: Allow", "          Action: s3:GetObject", "          Resource: !Sub arn:${AWS::Partition}:s3:::${Uploads}/*", "Outputs:", "  ApiUrl:", "    Value: !Sub https://${HttpApi}.execute-api.${AWS::Region}.${AWS::URLSuffix}/"),
  source: "https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/intrinsic-function-reference-sub.html", related: ["Ref", "Fn::GetAtt", "Pseudo parameters"],
});
d("aws-cloudformation", "@aws-sdk/client-cloudformation", "CreateChangeSetCommand", {
  description: "Previews exactly what a deployment would add, modify or replace before anything changes; execute it when it looks right.",
  signature: "new CreateChangeSetCommand(input: { StackName: string; ChangeSetName: string; TemplateBody?: string; TemplateURL?: string; Parameters?: Parameter[]; Capabilities?: Capability[]; ChangeSetType?: \"CREATE\" | \"UPDATE\" | \"IMPORT\" })",
  parameters: [p("StackName / ChangeSetName", "string", "Target stack and a name for this change set."), p("TemplateBody / TemplateURL", "string", "The new template."), p("Capabilities", "Capability[]", "CAPABILITY_IAM, CAPABILITY_NAMED_IAM, CAPABILITY_AUTO_EXPAND (for transforms)."), p("ChangeSetType", "string", "CREATE for a new stack.")],
  returns: "Promise<...Output>: Id and StackId; DescribeChangeSetCommand lists the Changes with Replacement True/False.",
  notes: ["Watch for Replacement: True on stateful resources such as databases.", "aws cloudformation deploy --no-execute-changeset does this from the CLI."],
  useCases: ["Reviewed production deploys", "CI pipelines with approval"],
  code: lines('import { readFile } from "node:fs/promises";', 'import { CloudFormationClient, CreateChangeSetCommand } from "@aws-sdk/client-cloudformation";', "", "await new CloudFormationClient({}).send(new CreateChangeSetCommand({", '  StackName: "shop-prod", ChangeSetName: `pr-${process.env.PR_NUMBER}`,', '  TemplateBody: await readFile("template.yaml", "utf8"),', '  Parameters: [{ ParameterKey: "Env", ParameterValue: "prod" }],', '  Capabilities: ["CAPABILITY_IAM"],', "}));"),
  source: `${CFN}using-cfn-updating-stacks-changesets.html`, related: ["ExecuteChangeSetCommand", "Change set"],
});
d("aws-cloudformation", "AWS CLI", "aws cloudformation deploy", {
  description: "Creates or updates a stack from a template in one command, through a change set, and waits for it to finish.",
  signature: "aws cloudformation deploy --template-file <path> --stack-name <name> [--parameter-overrides K=V ...] [--capabilities CAPABILITY_IAM ...] [--tags K=V ...] [--no-execute-changeset] [--no-fail-on-empty-changeset]",
  parameters: [p("--template-file", "path", "Local template (run aws cloudformation package first if it references local code)."), p("--parameter-overrides", "K=V list", "Parameter values."), p("--capabilities", "list", "Acknowledge IAM or macro changes."), p("--no-fail-on-empty-changeset", "flag", "Succeed when nothing changed (useful in CI).")],
  returns: "Exit code 0 when the stack reaches CREATE_COMPLETE or UPDATE_COMPLETE.",
  notes: ["On failure, read the events: aws cloudformation describe-stack-events --stack-name <name>."],
  useCases: ["CI/CD deployments", "Local deploys of small stacks"],
  language: "bash",
  code: lines("aws cloudformation deploy \\", "  --template-file template.yaml \\", "  --stack-name shop-prod \\", "  --parameter-overrides Env=prod \\", "  --capabilities CAPABILITY_IAM \\", "  --tags team=shop \\", "  --no-fail-on-empty-changeset"),
  source: "https://docs.aws.amazon.com/cli/latest/reference/cloudformation/deploy/", related: ["aws cloudformation package", "Change set"],
});
d("aws-cloudformation", "AWS CloudFormation", "DeletionPolicy", {
  description: "Decides what happens to a resource's real data when it leaves the stack or the stack is deleted: delete it, keep it, or snapshot it.",
  signature: "DeletionPolicy: Delete | Retain | RetainExceptOnCreate | Snapshot",
  parameters: [p("Delete", "default", "Delete the resource."), p("Retain", "value", "Keep it, outside the stack."), p("RetainExceptOnCreate", "value", "Keep it, unless the stack's creation itself failed."), p("Snapshot", "value", "Snapshot before deletion (RDS, EBS, ElastiCache, ...).")],
  returns: "Protection against losing data by deleting or refactoring a stack.",
  notes: ["Pair with UpdateReplacePolicy, which covers replacements during updates.", "Retained resources must be cleaned up by hand."],
  useCases: ["Production databases and buckets"],
  language: "yaml",
  code: lines("OrdersTable:", "  Type: AWS::DynamoDB::Table", "  DeletionPolicy: Retain", "  UpdateReplacePolicy: Retain", "  Properties:", "    BillingMode: PAY_PER_REQUEST", "    AttributeDefinitions: [{ AttributeName: pk, AttributeType: S }]", "    KeySchema: [{ AttributeName: pk, KeyType: HASH }]"),
  source: "https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html", related: ["UpdateReplacePolicy"],
});

/* ---------------------------------------------------------------- CDK */
const CDK = "https://docs.aws.amazon.com/cdk/api/v2/docs/";
d("aws-cdk", "aws-cdk-lib", "Stack", {
  description: "The unit of deployment: a CloudFormation stack you fill with constructs, bound to an account and Region.",
  signature: "new Stack(scope?: Construct, id?: string, props?: StackProps)\n// StackProps: { env?: { account?, region? }, stackName?, description?, tags?, terminationProtection?, crossRegionReferences? }",
  parameters: [p("scope", "Construct", "Usually the App (or a Stage)."), p("id", "string", "Construct ID, also the default stack name."), p("props.env", "Environment", "Target account and Region; omit for environment-agnostic stacks."), p("props.terminationProtection", "boolean", "Block stack deletion.")],
  returns: "A Stack construct; cdk synth turns it into a template, cdk deploy deploys it.",
  notes: ["Subclass Stack and create resources in the constructor.", "Pass objects between stacks directly: the CDK creates exports and imports."],
  useCases: ["Separating stateful and stateless resources", "One stack per environment"],
  code: lines('import { App, Stack, type StackProps } from "aws-cdk-lib";', 'import type { Construct } from "constructs";', "", "class ShopStack extends Stack {", "  constructor(scope: Construct, id: string, props?: StackProps) {", "    super(scope, id, props);", "    // resources go here", "  }", "}", "", "const app = new App();", 'new ShopStack(app, "ShopProd", { env: { account: "123456789012", region: "ap-south-1" }, terminationProtection: true });'),
  source: `${CDK}aws-cdk-lib.Stack.html`, related: ["App", "Stage"],
});
d("aws-cdk", "aws-cdk-lib/aws-s3", "s3.Bucket", {
  description: "The L2 construct for an S3 bucket with secure defaults, simple props for versioning, encryption and lifecycle, and grant methods for permissions.",
  signature: "new s3.Bucket(scope: Construct, id: string, props?: BucketProps)\n// BucketProps: { versioned?, encryption?, blockPublicAccess?, enforceSSL?, lifecycleRules?, cors?, removalPolicy?, autoDeleteObjects?, eventBridgeEnabled? }",
  parameters: [p("versioned", "boolean", "Keep every version of objects."), p("encryption", "BucketEncryption", "S3_MANAGED (default), KMS, KMS_MANAGED, DSSE."), p("blockPublicAccess", "BlockPublicAccess", "BLOCK_ALL is the default."), p("enforceSSL", "boolean", "Deny non-HTTPS requests."), p("lifecycleRules", "LifecycleRule[]", "Expiration and transitions."), p("removalPolicy", "RemovalPolicy", "RETAIN by default; DESTROY for dev buckets (with autoDeleteObjects).")],
  returns: "A Bucket with bucketName, bucketArn and methods grantRead(), grantReadWrite(), addEventNotification(), ...",
  notes: ["Grant methods add least-privilege IAM statements for you.", "autoDeleteObjects adds a custom resource to empty the bucket on deletion."],
  useCases: ["Upload storage", "Static site origins"],
  code: lines('import { Duration, RemovalPolicy, aws_s3 as s3 } from "aws-cdk-lib";', "", 'const uploads = new s3.Bucket(this, "Uploads", {', "  versioned: true,", "  enforceSSL: true,", "  lifecycleRules: [{ noncurrentVersionExpiration: Duration.days(30), abortIncompleteMultipartUploadAfter: Duration.days(7) }],", "  removalPolicy: RemovalPolicy.RETAIN,", "});", "uploads.grantReadWrite(apiFunction);"),
  source: `${CDK}aws-cdk-lib.aws_s3.Bucket.html`, related: ["grantRead", "RemovalPolicy"],
});
d("aws-cdk", "aws-cdk-lib/aws-lambda-nodejs", "nodejs.NodejsFunction", {
  description: "A Lambda function from a TypeScript or JavaScript entry file, bundled with esbuild at synth time: no build step of your own.",
  signature: "new NodejsFunction(scope: Construct, id: string, props?: NodejsFunctionProps)\n// { entry?, handler?, runtime?, architecture?, memorySize?, timeout?, environment?, bundling?: { minify?, sourceMap?, externalModules? } }",
  parameters: [p("entry", "string", "Path to the file (defaults to <stack-file>.<id>.ts)."), p("handler", "string", "Exported function name (default handler)."), p("runtime", "Runtime", "e.g. Runtime.NODEJS_22_X."), p("memorySize / timeout", "number / Duration", "Resources and limit."), p("bundling", "BundlingOptions", "esbuild options: minify, sourceMap, externalModules.")],
  returns: "A Function construct with grant targets, addEnvironment() and metrics.",
  notes: ["The AWS SDK v3 is in the runtime; bundling it still pins your version."],
  useCases: ["TypeScript Lambda functions without a separate build"],
  code: lines('import { Duration, aws_lambda as lambda, aws_lambda_nodejs as nodejs } from "aws-cdk-lib";', "", 'const apiFunction = new nodejs.NodejsFunction(this, "OrdersApi", {', '  entry: "src/orders/api.ts",', "  runtime: lambda.Runtime.NODEJS_22_X,", "  architecture: lambda.Architecture.ARM_64,", "  memorySize: 512, timeout: Duration.seconds(10),", "  environment: { TABLE_NAME: table.tableName },", "  bundling: { minify: true, sourceMap: true },", "});", "table.grantReadWriteData(apiFunction);"),
  source: `${CDK}aws-cdk-lib.aws_lambda_nodejs.NodejsFunction.html`, related: ["lambda.Function", "grantRead"],
});
d("aws-cdk", "AWS CDK CLI", "cdk deploy", {
  description: "Synthesises and deploys stacks, shows security-relevant changes for approval, and can hot-swap code in development.",
  signature: "cdk deploy [STACKS..] [--all] [--require-approval never|any-change|broadening] [--hotswap] [--outputs-file file.json] [--parameters K=V] [--context K=V] [--profile name]",
  parameters: [p("STACKS / --all", "names", "Which stacks (wildcards allowed)."), p("--require-approval", "string", "When to ask before IAM or security group changes (default broadening)."), p("--hotswap", "flag", "Update Lambda code and similar directly, skipping CloudFormation (development only)."), p("--outputs-file", "path", "Write stack outputs to JSON.")],
  returns: "Deployed stacks and their outputs printed in the terminal.",
  notes: ["Run cdk bootstrap once per account and Region first.", "Run cdk diff to review changes before deploying."],
  useCases: ["Local and CI deployments"],
  language: "bash",
  code: lines("npx cdk bootstrap aws://123456789012/ap-south-1   # once", "npx cdk diff ShopProd", "npx cdk deploy ShopProd --require-approval broadening --outputs-file outputs.json", "npx cdk watch ShopDev                              # dev: redeploy on save"),
  source: "https://docs.aws.amazon.com/cdk/v2/guide/ref-cli-cmd-deploy.html", related: ["cdk diff", "cdk bootstrap"],
});
d("aws-cdk", "aws-cdk-lib/assertions", "Template.fromStack", {
  description: "Synthesises a stack in a unit test so you can assert on the generated CloudFormation: resources, properties and counts.",
  signature: "Template.fromStack(stack: Stack, templateParsingOptions?): Template\n// template.hasResourceProperties(type, props), resourceCountIs(type, n), hasOutput(id, props), findResources(type)",
  parameters: [p("stack", "Stack", "The stack under test.")],
  returns: "A Template with assertion methods; Match.objectLike, Match.anyValue and others for partial matching.",
  notes: ["Snapshot tests catch any change; fine-grained assertions document intent."],
  useCases: ["Guarding security settings", "Refactoring infrastructure safely"],
  code: lines('import { App, Stack, aws_s3 as s3, aws_lambda as lambda } from "aws-cdk-lib";', 'import { Template, Match } from "aws-cdk-lib/assertions";', "", "class ShopStack extends Stack {", "  constructor(app: App, id: string) {", "    super(app, id);", '    new s3.Bucket(this, "Uploads", { versioned: true });', '    new lambda.Function(this, "Api", { runtime: lambda.Runtime.NODEJS_22_X, handler: "index.handler", code: lambda.Code.fromInline("exports.handler = async () => ({})") });', "  }", "}", "", 'test("uploads bucket is versioned and blocks public access", () => {', '  const template = Template.fromStack(new ShopStack(new App(), "Test"));', '  template.hasResourceProperties("AWS::S3::Bucket", {', '    VersioningConfiguration: { Status: "Enabled" },', "    PublicAccessBlockConfiguration: Match.objectLike({ BlockPublicAcls: true }),", "  });", '  template.resourceCountIs("AWS::Lambda::Function", 1);', "});"),
  source: `${CDK}aws-cdk-lib.assertions.Template.html`, related: ["Stack"],
});

/* ---------------------------------------------------------------- CodePipeline, CodeBuild & CodeDeploy */
d("aws-cicd", "AWS CodeBuild", "buildspec.yml", {
  description: "The build specification CodeBuild runs: environment, ordered phases of commands, artifacts, reports and caches.",
  signature: "version: 0.2\nenv: { variables, parameter-store, secrets-manager }\nphases: { install: { runtime-versions, commands }, pre_build, build, post_build }\nartifacts: { files, base-directory, discard-paths }\nreports, cache: { paths }",
  parameters: [p("env", "map", "Plain variables and values pulled from Parameter Store or Secrets Manager."), p("phases", "map", "install → pre_build → build → post_build commands."), p("artifacts", "map", "Files passed to the next pipeline stage."), p("cache.paths", "string[]", "Directories cached between builds (e.g. node_modules).")],
  returns: "A build that succeeds only if every command exits 0.",
  notes: ["post_build runs even when build fails: guard with CODEBUILD_BUILD_SUCCEEDING.", "Never put secrets in variables: use secrets-manager."],
  useCases: ["Tests and builds on every commit", "Building and pushing container images"],
  language: "yaml",
  code: lines("version: 0.2", "env:", "  secrets-manager:", "    NPM_TOKEN: shop/ci:npm_token", "phases:", "  install:", "    runtime-versions: { nodejs: 22 }", "    commands: [npm ci]", "  build:", "    commands:", "      - npm test", "      - npm run build", "artifacts:", "  base-directory: dist", "  files: ['**/*']", "cache:", "  paths: ['/root/.npm/**/*']"),
  source: "https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html", related: ["StartBuildCommand", "CODEBUILD_RESOLVED_SOURCE_VERSION"],
});
d("aws-cicd", "AWS CodeDeploy", "appspec.yml", {
  description: "Tells CodeDeploy where to copy files and which scripts to run at each lifecycle hook (EC2/on-premises), or which task definition to shift traffic to (ECS).",
  signature: "version: 0.0\nos: linux\nfiles: [{ source, destination }]\nhooks: { BeforeInstall, AfterInstall, ApplicationStart, ValidateService: [{ location, timeout, runas }] }",
  parameters: [p("files", "list", "What to copy where on the instance."), p("hooks", "map", "Scripts per lifecycle event; ValidateService decides success."), p("timeout", "number", "Seconds per script (default 3600).")],
  returns: "A deployment that rolls back automatically if a hook fails (when rollback is enabled).",
  notes: ["For ECS blue/green, the appspec names the TaskDefinition, ContainerName and ContainerPort instead."],
  useCases: ["Deploying apps to EC2 fleets", "Blue/green ECS deployments"],
  language: "yaml",
  code: lines("version: 0.0", "os: linux", "files:", "  - source: /", "    destination: /opt/shop", "hooks:", "  BeforeInstall:", "    - location: scripts/stop.sh", "      timeout: 60", "  ApplicationStart:", "    - location: scripts/start.sh", "      timeout: 120", "      runas: shop", "  ValidateService:", "    - location: scripts/healthcheck.sh", "      timeout: 120"),
  source: "https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file.html", related: ["Lifecycle event hooks", "CreateDeploymentCommand"],
});
d("aws-cicd", "@aws-sdk/client-codepipeline", "StartPipelineExecutionCommand", {
  description: "Starts a pipeline run on demand, optionally with pipeline variables and specific source revisions.",
  signature: "new StartPipelineExecutionCommand(input: { name: string; variables?: { name: string; value: string }[]; sourceRevisions?: SourceRevisionOverride[]; clientRequestToken?: string })",
  parameters: [p("name", "string", "The pipeline (required)."), p("variables", "PipelineVariable[]", "Values for pipeline-level variables (V2 pipelines)."), p("sourceRevisions", "SourceRevisionOverride[]", "Run a specific commit or image."), p("clientRequestToken", "string", "Idempotency token.")],
  returns: "Promise<...Output>: pipelineExecutionId.",
  notes: ["V2 pipelines also support triggers on Git tags, branches and file paths."],
  useCases: ["Releasing a tagged version", "ChatOps deploy commands"],
  code: lines('import { CodePipelineClient, StartPipelineExecutionCommand } from "@aws-sdk/client-codepipeline";', "", "const { pipelineExecutionId } = await new CodePipelineClient({}).send(new StartPipelineExecutionCommand({", '  name: "shop-release",', '  variables: [{ name: "RELEASE_NOTES", value: "Checkout fixes" }],', "}));"),
  source: "https://docs.aws.amazon.com/codepipeline/latest/APIReference/API_StartPipelineExecution.html", related: ["GetPipelineStateCommand", "Pipeline variables"],
});
d("aws-cicd", "@aws-sdk/client-codepipeline", "PutApprovalResultCommand", {
  description: "Approves or rejects a manual approval action, letting a pipeline continue to production or stopping it.",
  signature: "new PutApprovalResultCommand(input: { pipelineName: string; stageName: string; actionName: string; result: { summary: string; status: \"Approved\" | \"Rejected\" }; token: string })",
  parameters: [p("pipelineName / stageName / actionName", "string", "Which approval action."), p("result", "{ summary, status }", "The decision and a comment."), p("token", "string", "From GetPipelineStateCommand for the waiting action.")],
  returns: "Promise<...Output>: approvedAt.",
  notes: ["Approvals time out after 7 days."],
  useCases: ["Approving from Slack or an internal tool"],
  code: lines('import { CodePipelineClient, GetPipelineStateCommand, PutApprovalResultCommand } from "@aws-sdk/client-codepipeline";', "", "const cp = new CodePipelineClient({});", 'const state = await cp.send(new GetPipelineStateCommand({ name: "shop-release" }));', 'const approval = state.stageStates?.find(s => s.stageName === "Approve")?.actionStates?.[0];', "await cp.send(new PutApprovalResultCommand({", '  pipelineName: "shop-release", stageName: "Approve", actionName: approval!.actionName!,', '  token: approval!.latestExecution!.token!, result: { status: "Approved", summary: "QA signed off" },', "}));"),
  source: "https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals.html", related: ["Manual approval"],
});
d("aws-cicd", "aws-actions/configure-aws-credentials", "configure-aws-credentials", {
  description: "The official GitHub Action that gets short-lived AWS credentials for a workflow through OIDC: no access keys stored in GitHub.",
  signature: "uses: aws-actions/configure-aws-credentials@v4\nwith: { role-to-assume, aws-region, role-session-name?, role-duration-seconds? }\n# job: permissions: { id-token: write, contents: read }",
  parameters: [p("role-to-assume", "string", "The IAM role ARN; its trust policy must allow your repository."), p("aws-region", "string", "Default Region for later steps."), p("role-session-name", "string", "Shown in CloudTrail."), p("permissions.id-token", "write", "Required so the job can request an OIDC token.")],
  returns: "AWS credentials in the environment for the rest of the job (the CLI, SDKs and CDK pick them up).",
  notes: ["Restrict the role's trust policy by sub claim to your repository and branch or environment."],
  useCases: ["Deploying to AWS from GitHub Actions"],
  language: "yaml",
  code: lines("name: deploy", "on: { push: { branches: [main] } }", "permissions: { id-token: write, contents: read }", "jobs:", "  deploy:", "    runs-on: ubuntu-latest", "    steps:", "      - uses: actions/checkout@v4", "      - uses: aws-actions/configure-aws-credentials@v4", "        with:", "          role-to-assume: arn:aws:iam::123456789012:role/github-deploy", "          aws-region: ap-south-1", "      - run: npx cdk deploy --all --require-approval never"),
  source: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html", related: ["Trust policy"],
});

/* ---------------------------------------------------------------- ECS, Fargate & ECR */
const ECS = "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/ecs/command/";
d("aws-ecs", "@aws-sdk/client-ecs", "RegisterTaskDefinitionCommand", {
  description: "Registers a new revision of a task definition: the containers, image, CPU and memory, ports, environment, secrets, logging and IAM roles of a task.",
  signature: "new RegisterTaskDefinitionCommand(input: { family: string; containerDefinitions: ContainerDefinition[]; requiresCompatibilities?: [\"FARGATE\"]; networkMode?: \"awsvpc\"; cpu?: string; memory?: string; executionRoleArn?: string; taskRoleArn?: string; runtimePlatform?: RuntimePlatform })",
  parameters: [p("family", "string", "Name; each registration adds a revision (family:N)."), p("containerDefinitions", "ContainerDefinition[]", "name, image, portMappings, essential, environment, secrets, logConfiguration, healthCheck."), p("cpu / memory", "string", "Fargate sizes, e.g. \"256\" / \"512\"."), p("executionRoleArn", "string", "Used by ECS to pull images and read secrets."), p("taskRoleArn", "string", "Used by your application code.")],
  returns: "Promise<...Output>: taskDefinition with taskDefinitionArn and revision.",
  notes: ["Fargate requires networkMode awsvpc.", "Pass secrets with secrets: [{ name, valueFrom }] (Secrets Manager or Parameter Store), not environment."],
  useCases: ["Deploying a new image version"],
  code: lines('import { ECSClient, RegisterTaskDefinitionCommand } from "@aws-sdk/client-ecs";', "", "const { taskDefinition } = await new ECSClient({}).send(new RegisterTaskDefinitionCommand({", '  family: "shop-api", requiresCompatibilities: ["FARGATE"], networkMode: "awsvpc", cpu: "512", memory: "1024",', '  executionRoleArn: "arn:aws:iam::123456789012:role/ecsTaskExecutionRole", taskRoleArn: "arn:aws:iam::123456789012:role/shop-api",', '  runtimePlatform: { cpuArchitecture: "ARM64", operatingSystemFamily: "LINUX" },', "  containerDefinitions: [{", '    name: "api", image: `123456789012.dkr.ecr.ap-south-1.amazonaws.com/shop-api:${process.env.GIT_SHA}`, essential: true,', "    portMappings: [{ containerPort: 3000 }],", '    secrets: [{ name: "DATABASE_URL", valueFrom: "arn:aws:secretsmanager:ap-south-1:123456789012:secret:shop/db" }],', '    logConfiguration: { logDriver: "awslogs", options: { "awslogs-group": "/ecs/shop-api", "awslogs-region": "ap-south-1", "awslogs-stream-prefix": "api" } },', "  }],", "}));"),
  source: `${ECS}RegisterTaskDefinitionCommand/`, related: ["UpdateServiceCommand", "Task role and execution role"],
});
d("aws-ecs", "@aws-sdk/client-ecs", "UpdateServiceCommand", {
  description: "Deploys a new task definition revision to a service (rolling update), changes its desired count, or forces a redeploy.",
  signature: "new UpdateServiceCommand(input: { cluster?: string; service: string; taskDefinition?: string; desiredCount?: number; forceNewDeployment?: boolean; deploymentConfiguration?: { deploymentCircuitBreaker?: { enable; rollback }, minimumHealthyPercent?, maximumPercent? } })",
  parameters: [p("service", "string", "The service (required)."), p("taskDefinition", "string", "family:revision to deploy."), p("desiredCount", "number", "Running tasks wanted."), p("forceNewDeployment", "boolean", "Replace tasks even without changes (e.g. to pull :latest)."), p("deploymentCircuitBreaker", "{ enable, rollback }", "Stop and roll back failing deployments.")],
  returns: "Promise<...Output>: service with its deployments; waitUntilServicesStable waits for completion.",
  notes: ["Enable the circuit breaker with rollback: a bad image otherwise keeps failing tasks forever."],
  useCases: ["CI/CD deploys to Fargate", "Scaling manually"],
  code: lines('import { ECSClient, UpdateServiceCommand, waitUntilServicesStable } from "@aws-sdk/client-ecs";', "", "const ecs = new ECSClient({});", "await ecs.send(new UpdateServiceCommand({", '  cluster: "shop", service: "shop-api", taskDefinition: "shop-api:42",', "  deploymentConfiguration: { deploymentCircuitBreaker: { enable: true, rollback: true } },", "}));", 'await waitUntilServicesStable({ client: ecs, maxWaitTime: 900 }, { cluster: "shop", services: ["shop-api"] });'),
  source: `${ECS}UpdateServiceCommand/`, related: ["RegisterTaskDefinitionCommand", "Deployment circuit breaker"],
});
d("aws-ecs", "@aws-sdk/client-ecs", "RunTaskCommand", {
  description: "Runs standalone tasks (not part of a service): migrations, batch jobs and one-off scripts on Fargate or EC2.",
  signature: "new RunTaskCommand(input: { cluster?; taskDefinition: string; launchType?: \"FARGATE\" | \"EC2\"; capacityProviderStrategy?; count?: number; networkConfiguration?: { awsvpcConfiguration: { subnets, securityGroups?, assignPublicIp? } }; overrides?: TaskOverride })",
  parameters: [p("taskDefinition", "string", "family or family:revision (required)."), p("launchType / capacityProviderStrategy", "string / list", "FARGATE, FARGATE_SPOT via providers, or EC2."), p("networkConfiguration", "NetworkConfiguration", "Subnets and security groups (awsvpc)."), p("overrides.containerOverrides", "list", "Change command or environment for this run.")],
  returns: "Promise<...Output>: tasks (with taskArn) and failures.",
  notes: ["Check failures: capacity problems do not throw.", "Wait with waitUntilTasksStopped and read the exit code from containers[].exitCode."],
  useCases: ["Database migrations before a deploy", "Nightly jobs (with EventBridge Scheduler)"],
  code: lines('import { ECSClient, RunTaskCommand } from "@aws-sdk/client-ecs";', "", "const { tasks, failures } = await new ECSClient({}).send(new RunTaskCommand({", '  cluster: "shop", taskDefinition: "shop-api", launchType: "FARGATE",', '  networkConfiguration: { awsvpcConfiguration: { subnets: ["subnet-0a1b2c3d"], securityGroups: ["sg-0app000000000000b"] } },', '  overrides: { containerOverrides: [{ name: "api", command: ["npm", "run", "migrate"] }] },', "}));", "if (failures?.length) throw new Error(JSON.stringify(failures));"),
  source: `${ECS}RunTaskCommand/`, related: ["Fargate", "DescribeTasksCommand"],
});
d("aws-ecs", "AWS CLI", "aws ecr get-login-password", {
  description: "Gets a 12-hour registry password so Docker can push to and pull from your private ECR repositories.",
  signature: "aws ecr get-login-password [--region <region>] | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com",
  parameters: [p("--region", "string", "Region of the registry."), p("--username AWS", "fixed", "The user name is always AWS.")],
  returns: "A password on stdout; docker login stores it for the registry.",
  notes: ["The token expires after 12 hours.", "In CI, the amazon-ecr-login GitHub Action does the same."],
  useCases: ["Pushing images from CI", "Pulling private images locally"],
  language: "bash",
  code: lines("REGISTRY=123456789012.dkr.ecr.ap-south-1.amazonaws.com", "aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin $REGISTRY", "docker build -t $REGISTRY/shop-api:$GIT_SHA .", "docker push $REGISTRY/shop-api:$GIT_SHA"),
  source: "https://docs.aws.amazon.com/AmazonECR/latest/userguide/registry_auth.html", related: ["GetAuthorizationTokenCommand"],
});
d("aws-ecs", "Amazon ECS", "Task role and execution role", {
  description: "Two different IAM roles of a task: the execution role is for ECS itself (pull the image, write logs, fetch secrets); the task role is for your application code.",
  signature: "taskDefinition.executionRoleArn → ECS agent (ecr:GetAuthorizationToken, logs:PutLogEvents, secretsmanager:GetSecretValue)\ntaskDefinition.taskRoleArn → your app's AWS SDK calls",
  parameters: [p("executionRoleArn", "string", "Start from the AmazonECSTaskExecutionRolePolicy managed policy."), p("taskRoleArn", "string", "Only what the app needs (e.g. read one bucket).")],
  returns: "Separation of duties: the app never gets permissions only ECS needs.",
  notes: ["Both roles trust ecs-tasks.amazonaws.com.", "A common mistake: giving the app's permissions to the execution role, where the code cannot use them."],
  useCases: ["Every ECS service"],
  language: "json",
  code: lines("{", '  "Version": "2012-10-17",', '  "Statement": [{ "Effect": "Allow", "Principal": { "Service": "ecs-tasks.amazonaws.com" }, "Action": "sts:AssumeRole" }]', "}"),
  source: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html", related: ["RegisterTaskDefinitionCommand", "Trust policy"],
});

/* ---------------------------------------------------------------- EKS */
d("aws-eks", "AWS CLI", "aws eks update-kubeconfig", {
  description: "Adds or updates a cluster entry in your kubeconfig so kubectl authenticates with your AWS identity.",
  signature: "aws eks update-kubeconfig --name <cluster> [--region <region>] [--alias <context>] [--role-arn <arn>] [--kubeconfig <path>]",
  parameters: [p("--name", "string", "The cluster."), p("--alias", "string", "A friendlier context name."), p("--role-arn", "string", "Assume this role for cluster access.")],
  returns: "A kubeconfig context using aws eks get-token for authentication.",
  notes: ["Your principal still needs an access entry (or aws-auth mapping) in the cluster."],
  useCases: ["Connecting kubectl to EKS", "CI jobs that run kubectl or Helm"],
  language: "bash",
  code: lines("aws eks update-kubeconfig --name shop-prod --region ap-south-1 --alias shop-prod", "kubectl get nodes"),
  source: "https://docs.aws.amazon.com/eks/latest/userguide/create-kubeconfig.html", related: ["Access entries", "aws eks get-token"],
});
d("aws-eks", "eksctl", "eksctl create cluster", {
  description: "Creates an EKS cluster with its VPC, node groups and add-ons from flags or a ClusterConfig file, using CloudFormation underneath.",
  signature: "eksctl create cluster -f cluster.yaml\n# ClusterConfig: apiVersion eksctl.io/v1alpha5, metadata { name, region, version }, managedNodeGroups [...], addons [...], iam { podIdentityAssociations }",
  parameters: [p("-f", "path", "A ClusterConfig file (recommended over flags)."), p("managedNodeGroups", "list", "instanceTypes, minSize, maxSize, desiredCapacity, spot."), p("addons", "list", "e.g. vpc-cni, coredns, eks-pod-identity-agent.")],
  returns: "A ready cluster and a kubeconfig context.",
  notes: ["eksctl is the official CLI for EKS, maintained with AWS.", "Prefer EKS Auto Mode or Karpenter for node management at scale."],
  useCases: ["Creating clusters quickly", "Reproducible cluster config in Git"],
  language: "yaml",
  code: lines("apiVersion: eksctl.io/v1alpha5", "kind: ClusterConfig", "metadata: { name: shop-prod, region: ap-south-1 }", "managedNodeGroups:", "  - name: general", "    instanceTypes: [m7g.large]", "    minSize: 2", "    maxSize: 6", "    desiredCapacity: 3", "addons:", "  - name: eks-pod-identity-agent", "  - name: vpc-cni"),
  source: "https://docs.aws.amazon.com/eks/latest/userguide/getting-started-eksctl.html", related: ["Managed node groups", "Add-ons"],
});
d("aws-eks", "@aws-sdk/client-eks", "CreatePodIdentityAssociationCommand", {
  description: "Gives the pods of one Kubernetes service account an IAM role (EKS Pod Identity), so they call AWS with temporary credentials.",
  signature: "new CreatePodIdentityAssociationCommand(input: { clusterName: string; namespace: string; serviceAccount: string; roleArn: string; tags? })",
  parameters: [p("clusterName", "string", "The cluster."), p("namespace / serviceAccount", "string", "Which pods get the role."), p("roleArn", "string", "Role whose trust policy allows pods.eks.amazonaws.com (sts:AssumeRole and sts:TagSession).")],
  returns: "Promise<...Output>: association with associationId.",
  notes: ["Install the eks-pod-identity-agent add-on first.", "Simpler than IRSA: no OIDC provider per cluster and roles reusable across clusters."],
  useCases: ["Pods reading S3 or DynamoDB", "Controllers that manage AWS resources"],
  code: lines('import { EKSClient, CreatePodIdentityAssociationCommand } from "@aws-sdk/client-eks";', "", "await new EKSClient({}).send(new CreatePodIdentityAssociationCommand({", '  clusterName: "shop-prod", namespace: "shop", serviceAccount: "orders-api",', '  roleArn: "arn:aws:iam::123456789012:role/orders-api-pods",', "}));"),
  source: "https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html", related: ["EKS Pod Identity", "IAM roles for service accounts"],
});
d("aws-eks", "@aws-sdk/client-eks", "CreateAccessEntryCommand", {
  description: "Grants an IAM principal access to the cluster's Kubernetes API through EKS access entries, with an access policy or Kubernetes groups.",
  signature: "new CreateAccessEntryCommand(input: { clusterName: string; principalArn: string; type?: \"STANDARD\" | ...; kubernetesGroups?: string[]; username?: string })\nnew AssociateAccessPolicyCommand(input: { clusterName; principalArn; policyArn; accessScope: { type: \"cluster\" | \"namespace\"; namespaces?: string[] } })",
  parameters: [p("principalArn", "string", "IAM role or user."), p("kubernetesGroups", "string[]", "Groups for your own RBAC bindings."), p("policyArn", "string", "e.g. arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy."), p("accessScope", "AccessScope", "Whole cluster or some namespaces.")],
  returns: "Promise<...Output>: accessEntry (and associatedAccessPolicy).",
  notes: ["Access entries replace editing the aws-auth ConfigMap; set the cluster's authentication mode to API."],
  useCases: ["Giving a team read-only access", "CI roles that deploy to one namespace"],
  code: lines('import { EKSClient, CreateAccessEntryCommand, AssociateAccessPolicyCommand } from "@aws-sdk/client-eks";', "", "const eks = new EKSClient({}); const principalArn = \"arn:aws:iam::123456789012:role/shop-ci\";", 'await eks.send(new CreateAccessEntryCommand({ clusterName: "shop-prod", principalArn }));', "await eks.send(new AssociateAccessPolicyCommand({", '  clusterName: "shop-prod", principalArn,', '  policyArn: "arn:aws:eks::aws:cluster-access-policy/AmazonEKSEditPolicy",', '  accessScope: { type: "namespace", namespaces: ["shop"] },', "}));"),
  source: "https://docs.aws.amazon.com/eks/latest/userguide/access-entries.html", related: ["Access entries"],
});
d("aws-eks", "@aws-sdk/client-eks", "CreateNodegroupCommand", {
  description: "Creates a managed node group: EC2 instances that EKS launches, updates and drains for you.",
  signature: "new CreateNodegroupCommand(input: { clusterName; nodegroupName; subnets: string[]; nodeRole: string; scalingConfig?: { minSize; maxSize; desiredSize }; instanceTypes?: string[]; capacityType?: \"ON_DEMAND\" | \"SPOT\"; amiType?; labels?; taints?; updateConfig? })",
  parameters: [p("nodeRole", "string", "IAM role for the nodes (worker node policies)."), p("scalingConfig", "NodegroupScalingConfig", "min, max and desired nodes."), p("instanceTypes", "string[]", "Several types improve Spot availability."), p("capacityType", "\"ON_DEMAND\" | \"SPOT\"", "Pricing model."), p("taints / labels", "list / map", "Steer workloads to these nodes.")],
  returns: "Promise<...Output>: nodegroup with status CREATING, then ACTIVE.",
  notes: ["Something must still scale nodes with demand: Cluster Autoscaler, Karpenter or EKS Auto Mode."],
  useCases: ["General-purpose and Spot capacity", "GPU node groups"],
  code: lines('import { EKSClient, CreateNodegroupCommand } from "@aws-sdk/client-eks";', "", "await new EKSClient({}).send(new CreateNodegroupCommand({", '  clusterName: "shop-prod", nodegroupName: "spot-workers",', '  subnets: ["subnet-0a1b2c3d", "subnet-0e5f6a7b"], nodeRole: "arn:aws:iam::123456789012:role/eks-nodes",', '  capacityType: "SPOT", instanceTypes: ["m7g.large", "m6g.large", "c7g.large"],', "  scalingConfig: { minSize: 0, maxSize: 10, desiredSize: 2 },", '  labels: { workload: "batch" },', "}));"),
  source: "https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html", related: ["Managed node groups", "Karpenter"],
});

/* ---------------------------------------------------------------- CloudWatch */
const CW = "https://docs.aws.amazon.com/AmazonCloudWatch/latest/";
d("aws-cloudwatch", "@aws-sdk/client-cloudwatch", "PutMetricDataCommand", {
  description: "Publishes custom metric data points (business or application metrics) with dimensions, units and optional high resolution.",
  signature: "new PutMetricDataCommand(input: { Namespace: string; MetricData: { MetricName: string; Dimensions?: { Name; Value }[]; Value?: number; Values?: number[]; Counts?: number[]; Unit?: StandardUnit; Timestamp?: Date; StorageResolution?: 1 | 60 }[] })",
  parameters: [p("Namespace", "string", "Your container for metrics, e.g. \"Shop\" (not AWS/...)."), p("MetricName", "string", "e.g. OrdersPlaced."), p("Dimensions", "Dimension[]", "Up to 30 name/value pairs; every combination is a separate metric."), p("Unit", "StandardUnit", "Count, Milliseconds, Bytes, ..."), p("StorageResolution", "1 | 60", "1 for high-resolution (per-second) metrics.")],
  returns: "Promise<{}>.",
  notes: ["Each unique dimension combination is billed as a custom metric: avoid user IDs as dimensions.", "From Lambda or containers, Embedded Metric Format in logs is cheaper and needs no API call."],
  useCases: ["Business KPIs on dashboards", "Alarms on application signals"],
  code: lines('import { CloudWatchClient, PutMetricDataCommand } from "@aws-sdk/client-cloudwatch";', "", "await new CloudWatchClient({}).send(new PutMetricDataCommand({", '  Namespace: "Shop",', '  MetricData: [{ MetricName: "OrdersPlaced", Dimensions: [{ Name: "Channel", Value: "web" }], Value: 1, Unit: "Count" }],', "}));"),
  source: `${CW}monitoring/publishingMetrics.html`, related: ["Embedded Metric Format", "PutMetricAlarmCommand"],
});
d("aws-cloudwatch", "@aws-sdk/client-cloudwatch", "PutMetricAlarmCommand", {
  description: "Creates or updates an alarm that watches a metric and notifies (SNS) or acts (Auto Scaling, EC2) when it breaches a threshold.",
  signature: "new PutMetricAlarmCommand(input: { AlarmName; MetricName?; Namespace?; Dimensions?; Statistic?; ExtendedStatistic?; Period?; EvaluationPeriods: number; DatapointsToAlarm?; Threshold?; ComparisonOperator: ComparisonOperator; TreatMissingData?; AlarmActions?: string[]; OKActions?: string[] })",
  parameters: [p("Statistic / ExtendedStatistic", "string", "Average, Sum, Maximum, or a percentile such as p99."), p("Period", "number", "Seconds per data point (60 or more for standard metrics)."), p("EvaluationPeriods / DatapointsToAlarm", "number", "\"M out of N\" breaching points before alarming."), p("ComparisonOperator", "string", "GreaterThanThreshold, LessThanThreshold, ..."), p("TreatMissingData", "string", "notBreaching, breaching, ignore or missing."), p("AlarmActions", "string[]", "SNS topic ARNs or scaling policy ARNs.")],
  returns: "Promise<{}>.",
  notes: ["Use M-out-of-N to avoid alerts on single spikes.", "Combine alarms with composite alarms to reduce noise."],
  useCases: ["Paging on error rates", "Latency SLO alerts"],
  code: lines('import { CloudWatchClient, PutMetricAlarmCommand } from "@aws-sdk/client-cloudwatch";', "", "await new CloudWatchClient({}).send(new PutMetricAlarmCommand({", '  AlarmName: "orders-api-errors",', '  Namespace: "AWS/Lambda", MetricName: "Errors", Dimensions: [{ Name: "FunctionName", Value: "orders-api" }],', '  Statistic: "Sum", Period: 60, EvaluationPeriods: 5, DatapointsToAlarm: 3,', '  Threshold: 5, ComparisonOperator: "GreaterThanThreshold", TreatMissingData: "notBreaching",', "  AlarmActions: [process.env.ONCALL_TOPIC_ARN!],", "}));"),
  source: `${CW}monitoring/AlarmThatSendsEmail.html`, related: ["Composite alarm", "Alarm"],
});
d("aws-cloudwatch", "@aws-sdk/client-cloudwatch-logs", "StartQueryCommand", {
  description: "Runs a CloudWatch Logs Insights query over one or more log groups; poll GetQueryResultsCommand for the rows.",
  signature: "new StartQueryCommand(input: { logGroupNames?: string[]; logGroupIdentifiers?: string[]; startTime: number; endTime: number; queryString: string; limit?: number })",
  parameters: [p("logGroupNames", "string[]", "Log groups to search."), p("startTime / endTime", "number", "Epoch seconds."), p("queryString", "string", "Logs Insights query: fields, filter, stats, sort, limit, parse."), p("limit", "number", "Maximum rows (up to 10,000).")],
  returns: "Promise<...Output>: queryId; GetQueryResultsCommand returns status (Running, Complete, ...) and results.",
  notes: ["You pay per GB scanned: narrow the time range and log groups."],
  useCases: ["Incident investigation", "Error and latency reports"],
  code: lines('import { CloudWatchLogsClient, StartQueryCommand, GetQueryResultsCommand } from "@aws-sdk/client-cloudwatch-logs";', "", "const logs = new CloudWatchLogsClient({}); const now = Math.floor(Date.now() / 1000);", "const { queryId } = await logs.send(new StartQueryCommand({", '  logGroupNames: ["/aws/lambda/orders-api"], startTime: now - 3600, endTime: now,', '  queryString: "filter @message like /ERROR/ | stats count(*) as errors by bin(5m) | sort errors desc",', "}));", "let res; do { await new Promise(r => setTimeout(r, 1000)); res = await logs.send(new GetQueryResultsCommand({ queryId })); }", 'while (res.status === "Running" || res.status === "Scheduled");', "console.log(res.results);"),
  source: `${CW}logs/AnalyzingLogData.html`, related: ["Logs Insights query syntax", "aws logs start-query"],
});
d("aws-cloudwatch", "Amazon CloudWatch", "Embedded Metric Format", {
  description: "Write a specially shaped JSON log line and CloudWatch extracts metrics from it automatically: custom metrics without API calls, with the log as context.",
  signature: "{ \"_aws\": { \"Timestamp\": number, \"CloudWatchMetrics\": [{ \"Namespace\": string, \"Dimensions\": string[][], \"Metrics\": [{ \"Name\": string, \"Unit\"?: string }] }] }, \"<Dimension>\": \"value\", \"<Metric>\": number }",
  parameters: [p("_aws.CloudWatchMetrics", "array", "Which properties are metrics and dimensions."), p("Dimensions", "string[][]", "Dimension sets (property names)."), p("top-level properties", "values", "The metric values and dimension values.")],
  returns: "Metrics in the namespace, plus the full log line searchable in Logs Insights.",
  notes: ["Works from Lambda, ECS and EKS via the CloudWatch agent or Lambda's log pipeline.", "Powertools for AWS Lambda provides a Metrics utility that writes EMF."],
  useCases: ["Per-request business metrics from Lambda", "High-cardinality context in logs"],
  code: lines("console.log(JSON.stringify({", "  _aws: {", "    Timestamp: Date.now(),", '    CloudWatchMetrics: [{ Namespace: "Shop", Dimensions: [["Channel"]], Metrics: [{ Name: "CheckoutLatency", Unit: "Milliseconds" }] }],', "  },", '  Channel: "web",', "  CheckoutLatency: 182,", '  orderId: "A-1093", // extra context, not a dimension', "}));"),
  source: `${CW}monitoring/CloudWatch_Embedded_Metric_Format_Specification.html`, related: ["PutMetricDataCommand", "Metric"],
});
d("aws-cloudwatch", "AWS CLI", "aws logs tail", {
  description: "Prints a log group's events in the terminal, optionally following new ones live and filtering, like tail -f for CloudWatch Logs.",
  signature: "aws logs tail <log-group> [--follow] [--since 10m|1h|2026-12-02T10:00] [--filter-pattern <pattern>] [--format short|detailed|json] [--log-stream-names ...]",
  parameters: [p("--follow", "flag", "Keep streaming new events."), p("--since", "duration or time", "Start point (default 10m)."), p("--filter-pattern", "string", "CloudWatch Logs filter pattern, e.g. ERROR or { $.level = \"error\" }."), p("--format", "string", "short hides stream names and timestamps detail.")],
  returns: "Log events on stdout.",
  notes: ["Lambda functions log to /aws/lambda/<function-name> by default."],
  useCases: ["Watching a deployment", "Debugging a function live"],
  language: "bash",
  code: lines("aws logs tail /aws/lambda/orders-api --follow --since 15m --format short", "aws logs tail /ecs/shop-api --since 1h --filter-pattern ERROR"),
  source: "https://docs.aws.amazon.com/cli/latest/reference/logs/tail.html", related: ["StartQueryCommand", "FilterLogEventsCommand"],
});

/* ---------------------------------------------------------------- Systems Manager */
const SSM = "https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/ssm/command/";
d("aws-ssm", "@aws-sdk/client-ssm", "GetParameterCommand", {
  description: "Reads one configuration value or secret from Parameter Store, decrypting SecureString values with KMS.",
  signature: "new GetParameterCommand(input: { Name: string; WithDecryption?: boolean })",
  parameters: [p("Name", "string", "e.g. \"/shop/prod/stripe-key\", optionally with :version or :label."), p("WithDecryption", "boolean", "Decrypt SecureString values (needs kms:Decrypt).")],
  returns: "Promise<...Output>: Parameter { Name, Type, Value, Version, LastModifiedDate, ARN }; ParameterNotFound when missing.",
  notes: ["Cache values in memory: every call counts against the throughput limit.", "Lambda can use the Parameters and Secrets extension for cached reads."],
  useCases: ["Feature flags and configuration", "Secrets for small apps"],
  code: lines('import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";', "", "const ssm = new SSMClient({});", "let cached: string | undefined;", "export async function stripeKey() {", '  cached ??= (await ssm.send(new GetParameterCommand({ Name: "/shop/prod/stripe-key", WithDecryption: true }))).Parameter?.Value;', "  return cached!;", "}"),
  source: `${SSM}GetParameterCommand/`, related: ["GetParametersByPathCommand", "SecureString"],
});
d("aws-ssm", "@aws-sdk/client-ssm", "GetParametersByPathCommand", {
  description: "Reads every parameter under a path (one environment's whole configuration) in pages of up to 10.",
  signature: "new GetParametersByPathCommand(input: { Path: string; Recursive?: boolean; WithDecryption?: boolean; ParameterFilters?: ParameterStringFilter[]; MaxResults?: number; NextToken?: string })",
  parameters: [p("Path", "string", "e.g. \"/shop/prod/\"."), p("Recursive", "boolean", "Include sub-paths."), p("WithDecryption", "boolean", "Decrypt SecureString values."), p("MaxResults / NextToken", "number / string", "Paging (max 10); or use paginateGetParametersByPath.")],
  returns: "Promise<...Output>: Parameters and NextToken.",
  notes: ["Organise names as /app/env/key so IAM policies can grant one environment's path."],
  useCases: ["Loading all config at startup"],
  code: lines('import { SSMClient, paginateGetParametersByPath } from "@aws-sdk/client-ssm";', "", "const config: Record<string, string> = {};", 'for await (const page of paginateGetParametersByPath({ client: new SSMClient({}) }, { Path: "/shop/prod/", Recursive: true, WithDecryption: true }))', '  for (const p of page.Parameters ?? []) config[p.Name!.replace("/shop/prod/", "")] = p.Value!;'),
  source: `${SSM}GetParametersByPathCommand/`, related: ["Parameter hierarchies", "paginateGetParametersByPath"],
});
d("aws-ssm", "@aws-sdk/client-ssm", "PutParameterCommand", {
  description: "Creates or updates a parameter: plain String, StringList or encrypted SecureString, with a tier and tags.",
  signature: "new PutParameterCommand(input: { Name: string; Value: string; Type?: \"String\" | \"StringList\" | \"SecureString\"; Overwrite?: boolean; KeyId?: string; Tier?: \"Standard\" | \"Advanced\" | \"Intelligent-Tiering\"; Tags?: Tag[]; Description?: string })",
  parameters: [p("Name / Value", "string", "The parameter and its value (4 KB Standard, 8 KB Advanced)."), p("Type", "ParameterType", "SecureString encrypts with KMS."), p("Overwrite", "boolean", "Required to update an existing parameter (cannot be combined with Tags)."), p("KeyId", "string", "A customer managed KMS key for SecureString.")],
  returns: "Promise<...Output>: Version and Tier.",
  notes: ["Every update creates a new version; you can read old versions with Name:version."],
  useCases: ["Rotating configuration from scripts", "Bootstrapping environments"],
  code: lines('import { SSMClient, PutParameterCommand } from "@aws-sdk/client-ssm";', "", "await new SSMClient({}).send(new PutParameterCommand({", '  Name: "/shop/prod/feature/new-checkout", Value: "on", Type: "String", Overwrite: true,', "}));"),
  source: `${SSM}PutParameterCommand/`, related: ["GetParameterCommand", "Parameter tiers"],
});
d("aws-ssm", "AWS CLI", "aws ssm start-session", {
  description: "Opens a shell (or a port forward) to an instance through Session Manager: no SSH keys, no open inbound ports, every session logged.",
  signature: "aws ssm start-session --target <instance-id> [--document-name AWS-StartPortForwardingSession | AWS-StartPortForwardingSessionToRemoteHost] [--parameters '{\"portNumber\":[\"5432\"],\"localPortNumber\":[\"15432\"],\"host\":[\"...\"]}']",
  parameters: [p("--target", "string", "Managed instance ID (SSM Agent running, instance role with AmazonSSMManagedInstanceCore)."), p("--document-name", "string", "Port forwarding documents instead of a shell."), p("--parameters", "JSON", "portNumber, localPortNumber, host (remote host).")],
  returns: "An interactive session; needs the Session Manager plugin installed locally.",
  notes: ["Replace bastion hosts and port 22 with Session Manager.", "Log sessions to S3 or CloudWatch Logs for audit."],
  useCases: ["Shell access to private instances", "Reaching a private RDS database from your laptop"],
  language: "bash",
  code: lines("aws ssm start-session --target i-0abc123def4567890", "", "# Forward local 15432 to a private RDS endpoint through the instance", "aws ssm start-session --target i-0abc123def4567890 \\", "  --document-name AWS-StartPortForwardingSessionToRemoteHost \\", "  --parameters '{\"host\":[\"shop-prod.abc123.ap-south-1.rds.amazonaws.com\"],\"portNumber\":[\"5432\"],\"localPortNumber\":[\"15432\"]}'"),
  source: "https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-sessions-start.html", related: ["Session Manager", "Port forwarding"],
});
d("aws-ssm", "@aws-sdk/client-ssm", "SendCommandCommand", {
  description: "Runs a command document (e.g. a shell script) on many managed instances at once, selected by ID or tag, with rate and error controls.",
  signature: "new SendCommandCommand(input: { DocumentName: string; InstanceIds?: string[]; Targets?: Target[]; Parameters?: Record<string, string[]>; TimeoutSeconds?: number; MaxConcurrency?: string; MaxErrors?: string; CloudWatchOutputConfig?; OutputS3BucketName? })",
  parameters: [p("DocumentName", "string", "e.g. AWS-RunShellScript or AWS-RunPowerShellScript."), p("Targets", "Target[]", "e.g. [{ Key: \"tag:role\", Values: [\"web\"] }]."), p("Parameters", "Record<string, string[]>", "Document inputs, e.g. { commands: [...] }."), p("MaxConcurrency / MaxErrors", "string", "e.g. \"10%\" and \"1\" to roll out safely.")],
  returns: "Promise<...Output>: Command with CommandId; GetCommandInvocationCommand returns per-instance status and output.",
  notes: ["Send output to CloudWatch Logs: the API returns only the first 24,000 characters."],
  useCases: ["Fleet-wide hotfixes", "Collecting diagnostics"],
  code: lines('import { SSMClient, SendCommandCommand } from "@aws-sdk/client-ssm";', "", "const { Command } = await new SSMClient({}).send(new SendCommandCommand({", '  DocumentName: "AWS-RunShellScript",', '  Targets: [{ Key: "tag:role", Values: ["web"] }],', '  Parameters: { commands: ["sudo systemctl restart nginx", "curl -fsS localhost/health"] },', '  MaxConcurrency: "25%", MaxErrors: "1",', "  CloudWatchOutputConfig: { CloudWatchOutputEnabled: true },", "}));"),
  source: `${SSM}SendCommandCommand/`, related: ["GetCommandInvocationCommand", "Run Command"],
});
