/*
 * Three key points for each AWS service card in the landing page's "AI & agentic pulse" pool
 * (scripts/build-landing-daily.ts → content/landing/daily-pool.json). The AWS catalogue has no authored points of its
 * own, and the platform-wide fallbacks (lib/pro-learn/essentials) were the same three lines on every service, so each
 * service has its own here: what it is for, how it works, and the decision or limit people most often get wrong.
 * Kept to stable, decision-level facts rather than quotas or prices that change.
 */
export const AWS_SERVICE_POINTS: Record<string, [string, string, string]> = {
  "Amazon S3": [
    "Objects live in buckets under keys; there are no real folders, only key prefixes that consoles display as folders.",
    "New buckets block public access and encrypt objects by default; share files with presigned URLs or through CloudFront instead.",
    "Storage classes and lifecycle rules move rarely read objects to cheaper tiers such as Glacier automatically.",
  ],
  "Amazon QuickSight": [
    "Builds dashboards from sources such as Athena, Redshift, RDS and S3, either queried live or imported into its in-memory SPICE engine.",
    "Dashboards can be embedded in your own app, with row-level security so each customer sees only their rows.",
    "Natural-language questions about the data are answered through its Amazon Q features.",
  ],
  "Amazon Pinpoint": [
    "Sends email, SMS, push and in-app messages to audience segments built from your users' attributes and events.",
    "Journeys chain messages with waits and branches, such as an onboarding series that reacts to what a user does.",
    "AWS is winding down Pinpoint's engagement features; new projects use AWS End User Messaging or Amazon Connect for these jobs.",
  ],
  "Application Auto Scaling": [
    "Scales services other than EC2, such as ECS tasks, DynamoDB capacity, Aurora replicas and Lambda provisioned concurrency.",
    "Target tracking keeps a metric, for example 60% CPU, near its target by adding or removing capacity.",
    "Scheduled actions change minimum and maximum capacity ahead of known peaks, such as business hours.",
  ],
  "Amazon Cognito": [
    "User pools handle sign-up, sign-in, MFA and social or SAML login, and issue JSON Web Tokens to your app.",
    "Identity pools are separate: they exchange a signed-in identity for temporary AWS credentials to call AWS directly.",
    "The hosted login pages or your own UI both use the same OAuth 2.0 and OpenID Connect flows.",
  ],
  "Amazon CodeCatalyst": [
    "A unified space for a team's source repositories, issues, CI/CD workflows and dev environments.",
    "Workflows are defined in YAML beside the code and can deploy into linked AWS accounts.",
    "Blueprints scaffold a whole project, with code, workflow and infrastructure, from a template.",
  ],
  "Data Automation for Amazon Bedrock": [
    "Turns unstructured documents, images, audio and video into structured output with one API.",
    "Blueprints define the fields to extract, such as the total and due date on every invoice.",
    "Useful for intelligent document processing and as a preparation step for RAG pipelines.",
  ],
  "AWS AppConfig": [
    "Deploys feature flags and runtime configuration without redeploying the application.",
    "Rollouts can be gradual, and validators plus CloudWatch alarms can roll a bad change back automatically.",
    "Applications fetch configuration through the AppConfig Agent or the data API, which cache it locally.",
  ],
  "Amazon SageMaker Runtime": [
    "The data-plane API that sends inputs to a deployed SageMaker endpoint and returns the model's predictions.",
    "InvokeEndpoint answers in real time; the asynchronous variant queues large or slow requests and writes results to S3.",
    "Streaming responses let an LLM endpoint return tokens as they are generated.",
  ],
  "Amazon MSK Connect": [
    "Runs Kafka Connect connectors as a managed service next to an Amazon MSK cluster.",
    "Source connectors pull data into Kafka topics, and sink connectors push topics out to stores such as S3 or OpenSearch.",
    "Workers scale automatically, and custom connector plugins are uploaded as files from S3.",
  ],
  "Amazon OpenSearch Service": [
    "Managed OpenSearch for full-text search, log analytics and dashboards.",
    "Its k-NN vector search stores embeddings, so it can serve as the vector store behind RAG.",
    "The Serverless option scales capacity automatically, with no clusters or instances to size.",
  ],
  "Amazon Pinpoint SMS Voice V2": [
    "The API behind AWS End User Messaging SMS: it sends text and voice messages and manages origination numbers.",
    "Country rules apply: many countries need a registered sender ID, toll-free number or 10DLC campaign before sending.",
    "Opt-out lists are managed for you, so recipients who reply STOP are not messaged again.",
  ],
  "AWS CodeStar Notifications": [
    "Sends events from developer tools, such as a failed pipeline or a new pull request, to chat or SNS.",
    "A notification rule picks the resource, the event types and the target that should hear about them.",
    "Commonly delivers to Slack or Microsoft Teams through Amazon Q Developer in chat applications.",
  ],
  "AWS Lake Formation": [
    "Centralises permissions for a data lake in S3 that is catalogued in the AWS Glue Data Catalog.",
    "Grants can reach table, column and row level, and are enforced by Athena, Redshift Spectrum, EMR and Glue.",
    "Tag-based access control scales permissions across many tables without granting each one by hand.",
  ],
  QBusiness: [
    "The API for Amazon Q Business, a generative-AI assistant that answers from a company's own content.",
    "Connectors index sources such as S3, SharePoint, Confluence and Salesforce into one searchable index.",
    "Answers respect each user's existing document permissions and cite their sources.",
  ],
  AmazonMQ: [
    "Managed ActiveMQ and RabbitMQ brokers, using standard protocols such as AMQP, MQTT, STOMP and JMS.",
    "Best for moving existing applications that already talk to these brokers, without rewriting their messaging code.",
    "New cloud-native designs usually choose SQS and SNS instead, which need no brokers to size or patch.",
  ],
  "Amazon ECR Public": [
    "A public container registry: anyone can pull images, while only you can push them.",
    "Images are listed in the Amazon ECR Public Gallery for others to discover.",
    "Pulling from inside AWS avoids the strict anonymous rate limits of some other public registries.",
  ],
  "Amazon Bedrock Runtime": [
    "Calls foundation models such as Claude, Llama, Mistral and Amazon Nova through one API.",
    "The Converse API gives one request shape for chat, tool use and images across models.",
    "Streaming returns tokens as they are generated, and Guardrails can filter both prompts and answers.",
  ],
  "AWS Step Functions": [
    "Coordinates services as a state machine with steps, branches, parallel paths, retries and error catches.",
    "Standard workflows can run for up to a year with exactly-once steps; Express workflows suit short, high-volume events.",
    "Direct service integrations call DynamoDB, SQS, Bedrock and hundreds more without writing glue Lambdas.",
  ],
  "AWS App Mesh": [
    "A service mesh that runs Envoy sidecar proxies beside each microservice on ECS, EKS or EC2.",
    "Handles traffic routing, retries, mutual TLS and metrics between services without changing their code.",
    "AWS is retiring App Mesh; new designs use Amazon ECS Service Connect or VPC Lattice instead.",
  ],
  "Amazon Translate": [
    "Neural machine translation between many languages, in real time or as batch jobs over documents in S3.",
    "Custom terminology keeps brand and product names translated exactly the way you choose.",
    "Can detect the source language automatically when it is not given.",
  ],
  "AWS IAM": [
    "Policies are JSON documents that allow or deny actions on resources; everything is denied unless a policy allows it.",
    "Roles give temporary credentials to services, users and other accounts, which is safer than long-lived access keys.",
    "Grant least privilege, and use IAM Access Analyzer to find what was shared too widely.",
  ],
  "AWS CodeArtifact": [
    "A private package repository for npm, PyPI, Maven, NuGet and other formats.",
    "Upstream connections cache packages from public registries, so builds keep working when a public registry is down.",
    "Package managers sign in with a short-lived token rather than stored passwords.",
  ],
  "Nova Act Service": [
    "Builds AI agents that carry out multi-step tasks in a web browser, such as filling forms or checking out.",
    "Workflows break a job into small, reliable steps that can be tested and repeated.",
    "Aimed at automating web workflows where no API exists.",
  ],
  "Amazon EventBridge Scheduler": [
    "Runs one-off or recurring schedules (cron, rate or a single date) that invoke more than 200 AWS targets.",
    "Handles time zones and daylight saving, and scales to millions of schedules.",
    "Has retries and dead-letter queues, so a failed invocation is not lost.",
  ],
  "AWS Fargate": [
    "Serverless compute for ECS and EKS: you set CPU and memory per task and never manage instances.",
    "Each task runs in its own isolated environment, with no shared host to patch.",
    "Fargate Spot runs interruptible tasks at a large discount for fault-tolerant work.",
  ],
  "AWS Config": [
    "Records how each resource's configuration changes over time, giving an inventory and a history.",
    "Rules check resources against policies, for example that every S3 bucket is encrypted, and flag violations.",
    "Conformance packs bundle rules for standards, and remediation can fix issues automatically.",
  ],
  "Amazon DevOps Guru": [
    "Uses machine learning on CloudWatch metrics, logs and events to spot unusual operational behaviour.",
    "Groups related anomalies into one insight, with a likely cause and recommended fixes.",
    "Includes proactive insights for RDS and Aurora, such as warnings about slow queries.",
  ],
  "Amazon Aurora": [
    "A MySQL- and PostgreSQL-compatible database whose storage is replicated six ways across three Availability Zones.",
    "Up to 15 read replicas share the same storage, so they lag only milliseconds behind the writer.",
    "Aurora Serverless v2 scales capacity in small steps with load, and Global Database replicates across regions.",
  ],
  "Amazon Fraud Detector": [
    "Built fraud models, such as for new-account and online-payment fraud, from your own labelled historical events.",
    "Detectors combine model scores with rules to return outcomes like approve, review or block.",
    "It is closed to new customers; AWS points new fraud projects to SageMaker models instead.",
  ],
  "AWS CloudTrail": [
    "Records API calls made in an account: who did what, when, and from where.",
    "Trails deliver events to S3 and CloudWatch Logs for long-term storage and alerting.",
    "CloudTrail Lake lets you query activity with SQL for audits and investigations.",
  ],
  "AWS App Runner": [
    "Runs a web app or API from a container image or a source repository, with HTTPS, load balancing and scaling built in.",
    "Scales on concurrent requests and can bring capacity down when traffic is idle.",
    "A VPC connector reaches private resources such as RDS databases.",
  ],
  "AWS Organizations": [
    "Groups many AWS accounts into organisational units, with consolidated billing for all of them.",
    "Service control policies set the maximum permissions any account in a unit can use.",
    "A multi-account setup separates environments, teams and workloads, limiting the damage of any one mistake.",
  ],
  "Amazon Macie 2": [
    "Uses machine learning and pattern matching to find sensitive data, such as personal and financial details, in S3.",
    "Also reports bucket risks, such as public access or missing encryption.",
    "Findings flow to Security Hub and EventBridge for alerting and automated fixes.",
  ],
  "Agents for Amazon Bedrock": [
    "Agents call APIs through action groups and look things up in knowledge bases to complete multi-step tasks.",
    "The original Bedrock Agents is now closed to new customers.",
    "New agent projects use Amazon Bedrock AgentCore, which runs agents built with any framework.",
  ],
  AWSAppSync: [
    "Managed GraphQL APIs that resolve fields from DynamoDB, Lambda, HTTP endpoints, OpenSearch and more.",
    "Subscriptions push real-time updates to clients over WebSockets.",
    "Supports API keys, IAM, Cognito and OpenID Connect authorisation on one API.",
  ],
  "Amazon SageMaker Feature Store Runtime": [
    "Reads and writes individual feature records in the online store for low-latency inference.",
    "The offline store in S3 keeps the history of features for training.",
    "Using the same features for training and inference avoids training-serving skew.",
  ],
  "Amazon GuardDuty": [
    "Detects threats by analysing CloudTrail events, VPC flow logs and DNS logs, with no agents to install.",
    "Optional protection plans cover S3, EKS, Lambda, RDS logins and malware scanning.",
    "Findings come with a severity and can trigger automated responses through EventBridge.",
  ],
  "AWS CodeConnections": [
    "Links AWS services to repositories on GitHub, GitLab and Bitbucket.",
    "Lets CodePipeline and other services react to pushes without storing personal access tokens.",
    "Formerly named AWS CodeStar Connections; a connection must be approved by the repository's owner.",
  ],
  Amplify: [
    "Hosts full-stack web apps such as Next.js, with Git-based CI/CD and a preview deployment per branch.",
    "Gen 2 defines the backend (auth, data, storage and functions) in TypeScript, deployed with the app.",
    "Client libraries connect web and mobile apps to that backend.",
  ],
  "AWS CodePipeline": [
    "Models a release as stages, such as source, build, test and deploy, that run in order.",
    "Triggers on a push to a connected repository and passes artifacts from one stage to the next.",
    "Manual approval actions can pause a release until someone signs it off.",
  ],
  "AWS CodeDeploy": [
    "Automates deployments to EC2 or on-premises servers, Lambda functions and ECS services.",
    "Supports in-place and blue/green deployments, and canary or linear traffic shifting for Lambda and ECS.",
    "Rolls back automatically when CloudWatch alarms fire during a deployment.",
  ],
  "Amazon EFS": [
    "An NFS file system that many Linux instances, containers and Lambda functions can mount at the same time.",
    "Grows and shrinks automatically, so there is no volume size to choose.",
    "Lifecycle management moves rarely used files to cheaper Infrequent Access and Archive classes.",
  ],
  "Amazon EMR": [
    "Runs Spark, Hive, Presto and other big-data frameworks on managed clusters.",
    "Runs on EC2 clusters, on EKS, or serverless with EMR Serverless.",
    "Spot Instances and S3 as storage keep large, batch-style jobs cheap.",
  ],
  "API Gateway HTTP & WebSocket APIs": [
    "HTTP APIs are lower cost and lower latency than REST APIs, for proxying to Lambda or HTTP backends.",
    "WebSocket APIs keep two-way connections open for chat, live dashboards and notifications.",
    "JWT authorisers validate tokens from Cognito or any OpenID Connect provider before your code runs.",
  ],
};
