import type { EnrichPack } from "./source";

/** Pydantic v2, Zod 4 and Conform: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  pydantic: {
    "BaseModel, validation and serialisation": {
      n: [
        ["Models", ["Subclass BaseModel and declare fields with type hints; defaults make fields optional.", "Creating a model validates and converts input: \"42\" becomes 42 for an int field (lax mode)."]],
        ["Validating", ["Model(**data) or Model.model_validate(data) for dicts; model_validate_json(text) parses and validates JSON in one fast step.", "Invalid data raises ValidationError with every problem: location, message and type."]],
        ["Serialising", ["model_dump() to a dict and model_dump_json() to JSON.", "Options: exclude, include, exclude_none, by_alias and mode=\"json\" for JSON-safe values."]],
      ],
      tip: ["Use model_validate_json for JSON strings instead of json.loads then validate.", "Field(...) adds constraints and descriptions that also appear in JSON Schema.", "Keep models free of business logic; they describe data."],
      q: [["What is the difference between lax and strict mode?", "Lax mode converts compatible input (\"5\" to 5); strict mode requires the exact type and rejects conversions. Enable strict per model or per field.", "mid"]],
    },
    "Serialisation control: aliases, computed fields, exclude": {
      n: [
        ["Aliases", ["Field(alias=\"userName\") reads that key from input.", "model_config = ConfigDict(alias_generator=to_camel) applies camelCase aliases to every field.", "Allow Python names too with populate_by_name (validate_by_name in newer versions), and dump with by_alias=True."]],
        ["Computed fields", ["@computed_field on a property includes a derived value when serialising (full_name from first and last)."]],
        ["Excluding", ["Field(exclude=True) never serialises a field, such as a password hash.", "model_dump(exclude={\"secret\"}) excludes per call."]],
        ["Custom serialisers", ["@field_serializer formats a field on output (dates as strings, decimals as text)."]],
      ],
      tip: ["Use alias generators instead of hand-writing many aliases.", "Exclude secrets in the model, not at every call site.", "Use SecretStr for secrets so they print as ********."],
      c: [["camelCase API, snake_case Python", "python", `from pydantic import BaseModel, ConfigDict, Field, computed_field
from pydantic.alias_generators import to_camel

class User(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)
    first_name: str
    last_name: str
    password_hash: str = Field(exclude=True)

    @computed_field
    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"

user = User.model_validate({"firstName": "Asha", "lastName": "Rao", "passwordHash": "x"})
user.model_dump(by_alias=True)   # {'firstName': 'Asha', 'lastName': 'Rao', 'fullName': 'Asha Rao'}`]],
      m: [["Which makes a property appear in model_dump output?", ["@validator", "@computed_field", "Field(alias=...)", "@classmethod"], 1, "Computed fields are included when the model is serialised."],
        ["How do you keep a field out of every serialisation?", ["Field(exclude=True)", "Field(alias=None)", "Optional type", "A leading underscore only"], 0, "exclude=True on the field removes it from dumps."]],
      q: [["How do you make an API accept camelCase but your code use snake_case?", "Set an alias generator (to_camel) in model_config, allow population by name, and dump with by_alias=True when responding.", "basic"]],
    },
    "Validators, settings and TypeAdapter": {
      n: [
        ["Validators", ["@field_validator(\"email\") checks or transforms one field; mode=\"before\" runs before type conversion.", "@model_validator(mode=\"after\") checks across fields (end date after start date).", "Raise ValueError with a clear message; Pydantic wraps it in a ValidationError."]],
        ["Annotated constraints", ["Annotated[int, Field(gt=0)] or AfterValidator(fn) make reusable validated types."]],
        ["Settings", ["pydantic-settings' BaseSettings reads environment variables and .env files into typed settings.", "Nested settings and prefixes (env_prefix=\"APP_\") keep config organised."]],
        ["TypeAdapter", ["Validates types that are not models: TypeAdapter(list[int]).validate_python(data).", "Also produces JSON Schema for any type."]],
      ],
      tip: ["Prefer Annotated reusable types over repeating validators.", "Load settings once and pass them around.", "Use model validators only for rules that involve several fields."],
      q: [["When would you use mode=\"before\" in a field validator?", "When raw input must be normalised before type checks, such as splitting a comma-separated string into a list or stripping spaces.", "mid"]],
    },
    "Nested models, unions and discriminators": {
      n: [
        ["Nested models", ["Fields can be other models or lists of them; validation goes all the way down with full error paths."]],
        ["Unions", ["int | str tries members in smart mode, picking the best match.", "Plain unions of models can match the wrong member and give confusing errors."]],
        ["Discriminated unions", ["Give each model a Literal tag field (type: Literal[\"card\"]) and declare Field(discriminator=\"type\").", "Pydantic picks the model by the tag directly: faster, clearer errors, correct JSON Schema."]],
      ],
      tip: ["Always use a discriminator for unions of models from APIs or LLM output.", "Keep tag values stable; they are part of the contract.", "Use RootModel when the top level is a list or union."],
      c: [["A discriminated union of payments", "python", `from typing import Annotated, Literal, Union
from pydantic import BaseModel, Field

class Card(BaseModel):
    type: Literal["card"]
    last4: str

class Upi(BaseModel):
    type: Literal["upi"]
    vpa: str

Payment = Annotated[Union[Card, Upi], Field(discriminator="type")]

class Order(BaseModel):
    id: int
    payment: Payment

Order.model_validate({"id": 1, "payment": {"type": "upi", "vpa": "asha@bank"}})`]],
      m: [["What does a discriminator do?", ["Sorts fields", "Picks the union member from a tag field", "Encrypts the model", "Makes fields optional"], 1, "Validation goes straight to the model named by the tag."],
        ["Which type is used for the tag field?", ["str", "Literal[\"card\"]", "Enum only", "Any"], 1, "A Literal per model gives each a unique tag value."]],
      q: [["Why are discriminated unions better for LLM structured output?", "The model's JSON Schema states exactly which fields go with each tag, and validation errors point to the chosen variant instead of listing failures for every member.", "senior"]],
    },
    "Performance and strict JSON parsing": {
      n: [
        ["The core", ["Pydantic v2's validation runs in Rust (pydantic-core), far faster than v1."]],
        ["Fast paths", ["model_validate_json parses and validates in one pass, faster than json.loads plus model_validate.", "TypeAdapter instances should be created once and reused, not per call."]],
        ["Strict parsing", ["strict=True (model or field) rejects type conversions, useful at trust boundaries.", "In JSON mode, some conversions remain (ISO strings to datetime), because JSON has no date type."]],
        ["Measuring", ["Profile before optimising; deep nesting and many validators cost the most."]],
      ],
      tip: ["Avoid validating the same data twice across layers.", "Use model_construct only for trusted, already-validated data; it skips validation.", "Prefer simple types and Annotated constraints over Python validators in hot paths."],
      c: [["Parse JSON directly and reuse adapters", "python", `from pydantic import BaseModel, ConfigDict, TypeAdapter

class Event(BaseModel):
    model_config = ConfigDict(strict=True)
    id: int
    name: str

event = Event.model_validate_json('{"id": 1, "name": "signup"}')   # one pass, Rust parser

EVENTS = TypeAdapter(list[Event])                                    # build once, reuse
events = EVENTS.validate_json(raw_bytes)`]],
      m: [["Which is fastest for validating a JSON string?", ["json.loads then model_validate", "model_validate_json", "eval then model_validate", "model_construct"], 1, "It parses and validates in Rust in one step."],
        ["What does model_construct do?", ["Validates strictly", "Builds a model without validation", "Serialises to JSON", "Creates JSON Schema"], 1, "Only use it for trusted data."]],
      q: [["Where in an app would you use strict mode?", "At trust boundaries where silent conversion would hide bugs, such as payments or external webhooks; lax mode is fine for forms and query strings that arrive as text.", "senior"]],
    },
  },

  zod: {
    "Schemas, parse and safeParse": {
      n: [
        ["Schemas", ["Build schemas from z.string(), z.number(), z.boolean(), z.object(), z.array() and more.", "Zod 4 has top-level formats: z.email(), z.url(), z.uuid(), z.iso.datetime()."]],
        ["Parsing", ["schema.parse(data) returns typed data or throws a ZodError.", "schema.safeParse(data) returns { success: true, data } or { success: false, error } without throwing.", "Async refinements need parseAsync or safeParseAsync."]],
        ["Types", ["type User = z.infer<typeof User> gives the output type; z.input gives the input type."]],
        ["Errors", ["error.issues lists every problem; z.flattenError and z.treeifyError shape them for forms; z.prettifyError for logs."]],
      ],
      tip: ["Use safeParse at boundaries where bad input is expected (requests, forms).", "Define a schema once and derive types from it, not the other way round.", "Customise messages with the error option: z.string().min(2, { error: \"Too short\" })."],
      q: [["parse or safeParse in an API handler?", "safeParse: invalid input is an expected case that should return 400 with details, not an exception to catch.", "basic"]],
    },
    "Objects: strict, passthrough, extend, pick": {
      n: [
        ["Unknown keys", ["z.object() strips unknown keys by default.", "z.strictObject() rejects unknown keys; z.looseObject() keeps them."]],
        ["Reshaping", ["extend({ … }) adds fields; pick({ id: true }) and omit({ password: true }) select fields.", "partial() makes fields optional (good for PATCH); required() does the opposite."]],
        ["Composition", ["Share base schemas and extend them for create and update variants.", "z.record(z.string(), z.number()) for dictionaries."]],
      ],
      tip: ["Use strictObject for config files and webhooks so typos are caught.", "Derive update schemas with partial() instead of copying fields.", "Prefer extend over merge; it is clearer and faster to type-check."],
      c: [["Create, update and public schemas from one base", "typescript", `import { z } from "zod";

const User = z.strictObject({
  id: z.uuid(),
  email: z.email(),
  name: z.string().min(2),
  passwordHash: z.string(),
});

export const CreateUser = User.omit({ id: true, passwordHash: true }).extend({ password: z.string().min(8) });
export const UpdateUser = CreateUser.partial();
export const PublicUser = User.pick({ id: true, name: true });`]],
      m: [["What does z.object() do with unknown keys by default?", ["Rejects them", "Strips them", "Keeps them", "Throws a TypeError"], 1, "Unknown keys are removed from the output."],
        ["Which helper makes every field optional?", ["pick", "partial", "strict", "extend"], 1, "partial() suits PATCH bodies."]],
      q: [["How do you reject a webhook payload with unexpected fields?", "Use z.strictObject (or .strict() in older code) so any unknown key fails validation with an unrecognized_keys issue.", "basic"]],
    },
    "Unions, discriminated unions and enums": {
      n: [
        ["Unions", ["z.union([a, b]) tries each option and returns the first that matches."]],
        ["Discriminated unions", ["z.discriminatedUnion(\"type\", [Click, View]) reads the tag and validates only the matching schema.", "Faster and with clearer errors than a plain union."]],
        ["Enums and literals", ["z.enum([\"draft\", \"published\"]) for string sets; .options lists them.", "z.literal(\"admin\") for one exact value; z.enum also accepts TypeScript enums in Zod 4."]],
      ],
      tip: ["Use a discriminated union whenever objects share a tag field.", "Export enum values for dropdowns from the schema itself.", "Narrow with the tag in TypeScript after parsing."],
      c: [["Events with a discriminator", "typescript", `const Click = z.object({ type: z.literal("click"), x: z.number(), y: z.number() });
const View = z.object({ type: z.literal("view"), path: z.string() });
export const Event = z.discriminatedUnion("type", [Click, View]);

const event = Event.parse(input);
if (event.type === "click") console.log(event.x);   // TypeScript knows x exists here

export const Status = z.enum(["draft", "published", "archived"]);
Status.options;   // ["draft", "published", "archived"]`]],
      m: [["Why prefer z.discriminatedUnion over z.union for tagged objects?", ["It allows more types", "It checks only the schema named by the tag, with clearer errors", "It is required for arrays", "It skips validation"], 1, "The tag selects the branch directly."],
        ["How do you list the values of z.enum([\"a\", \"b\"])?", ["schema.values()", "schema.options", "schema.keys", "Object.keys(schema)"], 1, ".options returns the array of values."]],
      q: [["How does TypeScript narrow a parsed discriminated union?", "The output type is a union of object types with distinct literal tags, so checking event.type narrows it to the matching variant.", "mid"]],
    },
    "Transforms, refinements and coercion": {
      n: [
        ["Refinements", ["refine(fn, { error }) adds a custom check; superRefine (or check) can add several issues with paths.", "Object-level refinements validate relations between fields (passwords match)."]],
        ["Transforms", ["transform(fn) changes the output (trim, parse, map), so input and output types differ.", "pipe(otherSchema) validates the transformed value with another schema."]],
        ["Coercion", ["z.coerce.number() converts input with Number(); useful for query strings and form fields.", "Coercion runs before validation; check results (NaN fails z.number())."]],
      ],
      tip: ["Coerce only at boundaries where everything arrives as text.", "Put field-level checks on fields and cross-field checks on the object with a path.", "Remember transforms change z.infer: use z.input for form default values."],
      q: [["How do you show a \"passwords do not match\" error under the confirm field?", "Refine the object and set path: [\"confirm\"] in the refinement options, so the issue is attached to that field.", "mid"]],
    },
    "JSON Schema and metadata": {
      n: [
        ["Conversion", ["Zod 4 has z.toJSONSchema(schema) built in, producing JSON Schema for OpenAPI, forms or LLM tools.", "z.fromJSONSchema can go the other way for some schemas."]],
        ["Metadata", ["schema.meta({ title, description, examples }) attaches metadata stored in a registry.", "describe(\"…\") is a shortcut for a description; it appears in generated JSON Schema."]],
        ["Uses", ["Tool and structured-output definitions for LLMs.", "Generating API documentation from the same schemas the code validates with."]],
      ],
      tip: ["Describe every field you send to an LLM; descriptions guide the model.", "Some features (transforms, custom refinements) cannot be expressed in JSON Schema.", "Keep the generated schema in tests to spot accidental API changes."],
      c: [["A schema with metadata as JSON Schema", "typescript", `const WeatherArgs = z.object({
  city: z.string().describe("City name, for example Pune"),
  unit: z.enum(["c", "f"]).default("c").describe("Temperature unit"),
}).meta({ title: "get_weather", description: "Current weather for a city" });

const jsonSchema = z.toJSONSchema(WeatherArgs);
// { type: "object", title: "get_weather", properties: { city: {...}, unit: {...} }, required: [...] }`]],
      m: [["Which Zod 4 function produces JSON Schema?", ["z.schema()", "z.toJSONSchema()", "schema.json()", "z.export()"], 1, "It is built into Zod 4; no extra package is needed."],
        ["Why add descriptions to fields used as LLM tool arguments?", ["They speed up parsing", "They appear in the JSON Schema and guide the model", "They are required by Zod", "They encrypt values"], 1, "Models read the schema's descriptions to fill arguments correctly."]],
      q: [["What cannot be represented when converting Zod to JSON Schema?", "Arbitrary code: custom refinements and transforms. They still run when Zod parses, but the JSON Schema only describes the structure and simple constraints.", "senior"]],
    },
    "Zod in forms, APIs and env": {
      n: [
        ["APIs", ["safeParse request bodies and query strings at the start of each handler; return 400 with flattened errors.", "Validate responses from external APIs too: they change without warning."]],
        ["Forms", ["Share one schema between client and server; libraries (Conform, React Hook Form, TanStack Form) use it for field errors.", "Coerce text inputs to numbers and dates in the schema."]],
        ["Environment variables", ["Parse process.env once at start-up and export the typed result; fail fast on missing values."]],
      ],
      tip: ["Keep schemas in a shared module importable from client and server.", "Never trust client-side validation alone.", "Use z.stringbool() for env flags like \"true\"/\"false\"."],
      c: [["Validated env and request body", "typescript", `export const env = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().int().default(3000),
  FEATURE_X: z.stringbool().default(false),
}).parse(process.env);

export async function POST(request: Request) {
  const parsed = CreateUser.safeParse(await request.json());
  if (!parsed.success) return Response.json({ errors: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  const user = await createUser(parsed.data);    // parsed.data is fully typed
  return Response.json(user, { status: 201 });
}`]],
      m: [["Why validate responses from third-party APIs?", ["To slow them down", "They can change shape without warning", "Zod requires it", "To cache them"], 1, "Validation turns a silent shape change into a clear error."],
        ["What does z.coerce.number() do with \"42\"?", ["Rejects it", "Converts it to 42", "Keeps it as a string", "Returns NaN always"], 1, "Coercion calls Number() before validating."]],
      q: [["How do you share validation between a form and its API?", "Define the schema in a shared module, use it in the form library for field errors, and safeParse the same schema on the server, which remains the final check.", "mid"]],
    },
  },

  conform: {
    "Progressive forms with Conform": {
      n: [
        ["The idea", ["Conform builds forms on native form submission: they work before JavaScript loads and get enhanced after.", "Validation runs on the server, and also on the client when JavaScript is present."]],
        ["Core API", ["useForm({ lastResult, onValidate, shouldValidate }) returns [form, fields].", "parseWithZod(formData, { schema }) validates on client and server (import from @conform-to/zod/v4 with Zod 4).", "submission.reply() sends errors and state back from the server action."]],
        ["Wiring", ["getFormProps(form) and getInputProps(fields.email, { type: \"email\" }) add ids, names and ARIA attributes."]],
      ],
      tip: ["Always return submission.reply() from the action so errors reach the form.", "Use the same schema on both sides.", "Let Conform manage ids so labels and errors stay linked."],
      q: [["What does progressive enhancement mean for a Conform form?", "The form posts and validates on the server without JavaScript; when JavaScript loads, the same form gains instant client validation without a different code path.", "basic"]],
    },
    "Validation timing and accessibility": {
      n: [
        ["When to validate", ["shouldValidate: \"onBlur\" checks a field when the user leaves it.", "shouldRevalidate: \"onInput\" updates errors on every keystroke once an error is shown, so users see it clear.", "Server validation still runs on submit."]],
        ["Accessible errors", ["getInputProps sets aria-invalid and aria-describedby pointing to the error element id.", "Render errors in an element with the field's errorId; focus moves to the first invalid field on submit."]],
        ["Messages", ["Write errors that say how to fix the problem, not just that it is wrong."]],
      ],
      tip: ["Do not validate on input before the first blur; it interrupts typing.", "Keep error text next to its field.", "Test the form with the keyboard and a screen reader."],
      c: [["Accessible field with timed validation", "tsx", `const [form, fields] = useForm({
  lastResult,
  shouldValidate: "onBlur",
  shouldRevalidate: "onInput",
  onValidate: ({ formData }) => parseWithZod(formData, { schema }),
});

<form {...getFormProps(form)} action={action}>
  <label htmlFor={fields.email.id}>Email</label>
  <input {...getInputProps(fields.email, { type: "email" })} />
  <p id={fields.email.errorId} role="alert">{fields.email.errors}</p>
  <button>Sign up</button>
</form>`]],
      m: [["What does shouldRevalidate: \"onInput\" give users?", ["Validation before typing", "Errors that update as they fix the field", "No server validation", "Faster submission"], 1, "After an error appears, it re-checks on each input so the message clears as soon as it is fixed."],
        ["Which attribute links an input to its error message?", ["aria-label", "aria-describedby", "role", "tabindex"], 1, "Screen readers read the described-by element with the input."]],
      q: [["Why validate on blur first instead of on input?", "Errors while someone is still typing are distracting and often wrong; validating on blur waits until they finish the field, then revalidating on input clears errors promptly.", "basic"]],
    },
    "Nested fields, lists and intent buttons": {
      n: [
        ["Nested objects", ["fields.address.getFieldset() returns the fields of a nested object (address.city, address.zip)."]],
        ["Lists", ["fields.items.getFieldList() returns a field per item with stable keys.", "Each item can itself be an object with getFieldset()."]],
        ["Intent buttons", ["form.insert.getButtonProps({ name: fields.items.name }) adds an item; form.remove and form.reorder work the same way.", "They are submit buttons with an intent, so they also work without JavaScript."]],
        ["Server errors", ["The server's submission.reply() keeps values and errors in place for every nested field."]],
      ],
      tip: ["Use each item's key, not its index, as the React key.", "Validate list length (min and max) in the schema.", "Show a list-level error as well as item errors."],
      c: [["A list of tasks", "tsx", `const tasks = fields.tasks.getFieldList();

<ul>
  {tasks.map((task, index) => (
    <li key={task.key}>
      <input {...getInputProps(task, { type: "text" })} />
      <button {...form.remove.getButtonProps({ name: fields.tasks.name, index })}>Remove</button>
      <p>{task.errors}</p>
    </li>
  ))}
</ul>
<button {...form.insert.getButtonProps({ name: fields.tasks.name })}>Add task</button>`]],
      q: [["How can add and remove buttons work without JavaScript?", "They are submit buttons carrying an intent; the server applies the intent to the submission and re-renders the form with the changed list.", "senior"]],
    },
    "Conform with React Router and Remix": {
      n: [
        ["The pattern", ["The route action reads request.formData(), runs parseWithZod and returns submission.reply() on errors.", "The component reads the action's result (useActionData or the action data prop) and passes it as lastResult."]],
        ["Success", ["Redirect after a successful submission so a refresh does not resubmit.", "submission.reply({ resetForm: true }) clears the form when staying on the page."]],
        ["Same idea elsewhere", ["In Next.js the action is a Server Action used with useActionState; the schema and Conform code stay the same."]],
      ],
      tip: ["Keep the schema next to the route.", "Return 400-style results for validation errors and redirect on success.", "Use fetchers for forms that should not navigate."],
      c: [["A React Router action with Conform", "tsx", `export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema });
  if (submission.status !== "success") return submission.reply();
  await createProject(submission.value);
  return redirect("/projects");
}

export default function NewProject({ actionData }: Route.ComponentProps) {
  const [form, fields] = useForm({ lastResult: actionData, onValidate: ({ formData }) => parseWithZod(formData, { schema }) });
  return <Form method="post" {...getFormProps(form)}>{/* fields */}</Form>;
}`]],
      m: [["What should an action return when validation fails?", ["A redirect", "submission.reply()", "null", "An exception"], 1, "reply() carries the errors and values back to the form."],
        ["Why redirect after a successful submit?", ["It is faster", "A refresh will not resubmit the form", "Conform requires it", "To clear cookies"], 1, "Post/redirect/get avoids duplicate submissions."]],
      q: [["What changes when moving a Conform form from React Router to Next.js?", "Only the wiring: the action becomes a Server Action used with useActionState and its result is passed as lastResult; the schema and field code stay the same.", "mid"]],
    },
    "File uploads and multi-step forms": {
      n: [
        ["File uploads", ["The form needs encType=\"multipart/form-data\"; validate files with z.instanceof(File) plus size and type checks.", "Check the file again on the server, including its real type, not just its name."]],
        ["Multi-step forms", ["Keep each step's values in hidden fields, a session or a draft record, and validate each step with its own schema.", "A final schema validates everything together before saving."]],
        ["Intents", ["Use intent buttons (next, back) to move between steps without losing values, with or without JavaScript."]],
      ],
      tip: ["Limit upload size on the server as well as in the schema.", "Store uploads outside the web root or in object storage.", "Show which step the user is on and allow going back without losing data."],
      c: [["Validating an uploaded file", "typescript", `const MAX = 5 * 1024 * 1024;

const schema = z.object({
  title: z.string().min(2),
  file: z.instanceof(File, { error: "Choose a file" })
    .refine((f) => f.size <= MAX, { error: "The file must be 5 MB or smaller" })
    .refine((f) => ["image/png", "image/jpeg"].includes(f.type), { error: "Use a PNG or JPEG image" }),
});

<form {...getFormProps(form)} encType="multipart/form-data" method="post">…</form>`]],
      m: [["Which form attribute is needed for file uploads?", ["method=\"get\"", "encType=\"multipart/form-data\"", "novalidate", "autocomplete=\"off\""], 1, "Files are only sent in multipart form data."],
        ["Is checking file.type on the client enough?", ["Yes", "No, re-check on the server; the browser value can be faked", "Only for images", "Only in production"], 1, "Client checks are for user experience; the server must verify."]],
      q: [["How do you keep values across steps of a multi-step form?", "Carry earlier answers in hidden inputs or a server-side draft, validate each step with its own schema and the whole object at the end.", "mid"]],
    },
  },
};
export default pack;
