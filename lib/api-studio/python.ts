import "server-only";
import type { StudioTech } from "./types";

/* API Studio content: FastAPI, Pydantic 2, pandas 3 and NumPy 2. */
export const STUDIO: StudioTech[] = [
  {
    id: "fastapi",
    apis: [
      {
        name: "@app.get", kind: "decorator", importLine: "from fastapi import FastAPI",
        summary: "Connects a function to GET requests on a path. Path and query parameters come from the function's typed arguments, validated and documented automatically.",
        syntaxLang: "py",
        syntax: `@app.get(
    path: str,
    *,
    response_model: Any = Default(None),
    status_code: int | None = None,
    tags: list[str | Enum] | None = None,
    dependencies: Sequence[Depends] | None = None,
    summary: str | None = None,
    description: str | None = None,
    responses: dict[int | str, dict[str, Any]] | None = None,
    deprecated: bool | None = None,
    response_model_exclude_none: bool = False,
    response_class: type[Response] = Default(JSONResponse),
    include_in_schema: bool = True,
    name: str | None = None,
)
def handler(path_param: T, query_param: T = default, ...) -> ResponseType: ...`,
        params: [
          { name: "path", type: "str", required: true, description: "The URL path; {name} segments become path parameters of the same name." },
          { name: "response_model", type: "type | None", required: false, default: "the return annotation", description: "Validates and filters the response (e.g. hides password fields) and documents it." },
          { name: "status_code", type: "int | None", required: false, default: "200", description: "The success status code." },
          { name: "tags / summary / description", type: "list[str] / str", required: false, description: "Grouping and text in the OpenAPI docs at /docs." },
          { name: "dependencies", type: "Sequence[Depends]", required: false, description: "Dependencies run for their side effects (auth checks) without passing a value." },
          { name: "responses", type: "dict[int, dict]", required: false, description: "Extra documented responses such as 404." },
        ],
        returns: { type: "Callable (decorator)", description: "Registers the function and returns it unchanged. The response is the return value serialised to JSON (or the response_class)." },
        throws: ["422 Unprocessable Entity automatically when parameters fail validation."],
        examples: {
          simple: {
            title: "Path and query parameters", summary: "Types become validation and docs.", run: "fastapi dev main.py", output: "GET /items/5?q=pen → {\"item_id\": 5, \"q\": \"pen\"}",
            files: [{ path: "main.py", lang: "py", code: `from fastapi import FastAPI

app = FastAPI()


@app.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None) -> dict:
    return {"item_id": item_id, "q": q}` }],
          },
          hard: {
            title: "Response model, validation and 404", summary: "Annotated constraints, a filtered response and a documented error.",
            run: "fastapi dev main.py", output: "GET /users/2 → {\"id\": 2, \"name\": \"Ravi\"}   (email hidden)\nGET /users/9 → 404 {\"detail\": \"User not found\"}",
            files: [{ path: "main.py", lang: "py", code: `from typing import Annotated

from fastapi import FastAPI, HTTPException, Path, Query
from pydantic import BaseModel

app = FastAPI()


class UserOut(BaseModel):
    id: int
    name: str


USERS = {1: {"id": 1, "name": "Asha", "email": "a@x.in"}, 2: {"id": 2, "name": "Ravi", "email": "r@x.in"}}


@app.get("/users/{user_id}", response_model=UserOut, tags=["users"], responses={404: {"description": "Not found"}})
def get_user(user_id: Annotated[int, Path(ge=1)]):
    user = USERS.get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user  # email is filtered out by response_model


@app.get("/users", response_model=list[UserOut])
def list_users(limit: Annotated[int, Query(ge=1, le=100)] = 10, name: str | None = None):
    rows = [u for u in USERS.values() if not name or name.lower() in u["name"].lower()]
    return rows[:limit]` }],
          },
          complex: {
            title: "A structured app with routers, async DB and pagination", summary: "APIRouter per feature, a lifespan-managed database pool and a reusable paginated response.",
            run: "fastapi run app/main.py", output: "GET /v1/products?page=2&size=20 → {\"items\": [...20], \"page\": 2, \"total\": 143}",
            files: [
              { path: "app/schemas.py", lang: "py", code: `from pydantic import BaseModel


class Product(BaseModel):
    id: int
    name: str
    price: float


class Page[T](BaseModel):
    items: list[T]
    page: int
    size: int
    total: int` },
              { path: "app/routers/products.py", lang: "py", code: `from typing import Annotated

from fastapi import APIRouter, Query, Request

from app.schemas import Page, Product

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=Page[Product], summary="List products")
async def list_products(
    request: Request,
    page: Annotated[int, Query(ge=1)] = 1,
    size: Annotated[int, Query(ge=1, le=100)] = 20,
):
    pool = request.app.state.pool
    async with pool.acquire() as conn:
        total = await conn.fetchval("select count(*) from products")
        rows = await conn.fetch("select id, name, price from products order by id limit $1 offset $2", size, (page - 1) * size)
    return Page[Product](items=[dict(r) for r in rows], page=page, size=size, total=total)` },
              { path: "app/main.py", lang: "py", code: `from contextlib import asynccontextmanager

import asyncpg
from fastapi import FastAPI

from app.routers import products


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.pool = await asyncpg.create_pool("postgresql://shop@localhost/shop")
    yield
    await app.state.pool.close()


app = FastAPI(title="Shop API", version="1.0.0", lifespan=lifespan)
app.include_router(products.router, prefix="/v1")` },
            ],
          },
        },
      },
      {
        name: "Depends", kind: "function", importLine: "from fastapi import Depends",
        summary: "Declares a dependency: FastAPI calls it for each request (caching it per request) and passes its result in. Used for DB sessions, auth, settings and shared parameters.",
        syntaxLang: "py",
        syntax: `Depends(
    dependency: Callable[..., Any] | None = None,
    *,
    use_cache: bool = True,
    scope: Literal["function", "request"] | None = None,
) -> Any

# usual form
def endpoint(value: Annotated[T, Depends(get_value)]): ...`,
        params: [
          { name: "dependency", type: "Callable | None", required: false, default: "the annotated type", description: "A function, async function, generator (yield for setup/teardown) or class. Its own parameters can depend on others." },
          { name: "use_cache", type: "bool", required: false, default: "True", description: "Reuse the result if the same dependency appears twice in one request." },
          { name: "scope", type: "\"function\" | \"request\" | None", required: false, default: "None", description: "For yield dependencies: run the code after yield when the endpoint returns (\"function\") or after the response is sent (\"request\")." },
        ],
        returns: { type: "Any", description: "A marker; at request time the parameter receives the dependency's return (or yielded) value." },
        notes: ["Raise HTTPException inside a dependency to stop the request (e.g. 401)."],
        examples: {
          simple: {
            title: "Shared pagination parameters", summary: "One dependency, reused by many endpoints.", run: "fastapi dev main.py", output: "GET /items?skip=5 → {\"skip\": 5, \"limit\": 10}",
            files: [{ path: "main.py", lang: "py", code: `from typing import Annotated

from fastapi import Depends, FastAPI

app = FastAPI()


def paging(skip: int = 0, limit: int = 10) -> dict:
    return {"skip": skip, "limit": min(limit, 100)}


Paging = Annotated[dict, Depends(paging)]


@app.get("/items")
def items(page: Paging):
    return page` }],
          },
          hard: {
            title: "DB session with yield and an auth chain", summary: "A session opened and closed per request; current_user depends on the token and the session.",
            run: "fastapi dev main.py", output: "GET /me (no token) → 401 · GET /me (Bearer ok) → {\"name\": \"Asha\"}",
            files: [{ path: "main.py", lang: "py", code: `from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from db import SessionLocal, User

app = FastAPI()
oauth2 = OAuth2PasswordBearer(tokenUrl="token")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def current_user(token: Annotated[str, Depends(oauth2)], db: Annotated[Session, Depends(get_db)]) -> User:
    user = db.query(User).filter(User.token == token).first()
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token", headers={"WWW-Authenticate": "Bearer"})
    return user


@app.get("/me")
def me(user: Annotated[User, Depends(current_user)]):
    return {"name": user.name}` }],
          },
          complex: {
            title: "Role-based access with dependency classes and test overrides", summary: "A callable class checks roles; tests swap the real auth for a fake with dependency_overrides.",
            run: "pytest -q", output: "3 passed in 0.21s",
            files: [
              { path: "app/auth.py", lang: "py", code: `from typing import Annotated

from fastapi import Depends, Header, HTTPException
from pydantic import BaseModel


class User(BaseModel):
    name: str
    roles: set[str]


def current_user(authorization: Annotated[str, Header()]) -> User:
    # verify a JWT here
    raise HTTPException(401, "Not signed in")


class Require:
    """Depends(Require("admin")) lets only users with that role through."""

    def __init__(self, *roles: str):
        self.roles = set(roles)

    def __call__(self, user: Annotated[User, Depends(current_user)]) -> User:
        if not self.roles & user.roles:
            raise HTTPException(403, f"Needs one of: {', '.join(sorted(self.roles))}")
        return user` },
              { path: "app/main.py", lang: "py", code: `from typing import Annotated

from fastapi import Depends, FastAPI

from app.auth import Require, User

app = FastAPI()


@app.delete("/courses/{course_id}", status_code=204)
def delete_course(course_id: int, admin: Annotated[User, Depends(Require("admin"))]):
    ...


@app.get("/reports")
def reports(user: Annotated[User, Depends(Require("admin", "teacher"))]):
    return {"viewer": user.name}` },
              { path: "tests/test_access.py", lang: "py", code: `from fastapi.testclient import TestClient

from app.auth import User, current_user
from app.main import app

client = TestClient(app)


def as_user(*roles: str):
    app.dependency_overrides[current_user] = lambda: User(name="Test", roles=set(roles))


def test_teacher_sees_reports():
    as_user("teacher")
    assert client.get("/reports").json() == {"viewer": "Test"}


def test_student_cannot_delete():
    as_user("student")
    assert client.delete("/courses/1").status_code == 403


def test_admin_can_delete():
    as_user("admin")
    assert client.delete("/courses/1").status_code == 204` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "pydantic",
    apis: [
      {
        name: "BaseModel", kind: "class", importLine: "from pydantic import BaseModel, ConfigDict, Field",
        summary: "The base class for validated data: declare fields with type hints, and input is parsed, coerced and checked when the model is created.",
        syntaxLang: "py",
        syntax: `class Model(BaseModel):
    model_config = ConfigDict(strict=False, extra="ignore", frozen=False, str_strip_whitespace=False, ...)
    field: type = default | Field(...)

# class methods
Model.model_validate(obj: Any, *, strict: bool | None = None, from_attributes: bool | None = None, context: Any = None) -> Self
Model.model_validate_json(json_data: str | bytes, *, strict: bool | None = None, context: Any = None) -> Self
Model.model_json_schema(mode: Literal["validation", "serialization"] = "validation") -> dict[str, Any]

# instance methods
model.model_dump(*, mode: Literal["json", "python"] = "python", include=None, exclude=None, by_alias=False,
                 exclude_unset=False, exclude_defaults=False, exclude_none=False) -> dict[str, Any]
model.model_dump_json(*, indent: int | None = None, ...) -> str
model.model_copy(*, update: Mapping[str, Any] | None = None, deep: bool = False) -> Self`,
        params: [
          { name: "fields", type: "annotated class attributes", required: true, description: "Each annotation is a field; a default makes it optional. Field(...) adds limits (gt, max_length), aliases and descriptions." },
          { name: "model_config", type: "ConfigDict", required: false, description: "Model-wide behaviour: extra (\"ignore\" | \"forbid\" | \"allow\"), strict, frozen, from_attributes, alias_generator, ..." },
          { name: "model_validate(obj)", type: "Any", required: false, description: "Builds a model from a dict or object (from_attributes=True for ORM rows)." },
          { name: "model_dump(...)", type: "options", required: false, description: "Exports to a dict; mode=\"json\" makes it JSON-safe (dates to strings)." },
        ],
        returns: { type: "Self (an instance)", description: "A validated instance with typed attributes. Invalid input raises ValidationError listing every error." },
        throws: ["pydantic.ValidationError with .errors() for every failing field."],
        examples: {
          simple: {
            title: "Parse and coerce input", summary: "Strings become numbers and dates where the type says so.", run: "python user.py", output: "id=7 name='Asha' joined=datetime.date(2026, 1, 15) tags=[]",
            files: [{ path: "user.py", lang: "py", code: `from datetime import date

from pydantic import BaseModel


class User(BaseModel):
    id: int
    name: str
    joined: date
    tags: list[str] = []


user = User.model_validate({"id": "7", "name": "Asha", "joined": "2026-01-15"})
print(user)` }],
          },
          hard: {
            title: "Constraints, aliases and nested models", summary: "Field limits, camelCase JSON in and out, and readable errors.",
            run: "python order.py", output: "{\"orderId\":\"A-1\",\"items\":[{\"sku\":\"PEN\",\"qty\":2,\"price\":15.0}],\"total\":30.0}\n2 validation errors: items.0.qty (greater than 0), email (value is not a valid email address)",
            files: [{ path: "order.py", lang: "py", code: `from pydantic import BaseModel, ConfigDict, EmailStr, Field, ValidationError, computed_field
from pydantic.alias_generators import to_camel


class Item(BaseModel):
    sku: str = Field(min_length=2, max_length=20)
    qty: int = Field(gt=0, le=50)
    price: float = Field(ge=0)


class Order(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="forbid")

    order_id: str
    items: list[Item]
    email: EmailStr | None = None

    @computed_field
    @property
    def total(self) -> float:
        return sum(i.qty * i.price for i in self.items)


order = Order.model_validate_json('{"orderId": "A-1", "items": [{"sku": "PEN", "qty": 2, "price": 15}]}')
print(order.model_dump_json(by_alias=True, exclude_none=True))

try:
    Order.model_validate({"orderId": "A-2", "items": [{"sku": "PEN", "qty": 0, "price": 1}], "email": "nope"})
except ValidationError as error:
    print(error.error_count(), "validation errors:", [".".join(map(str, e["loc"])) for e in error.errors()])` }],
          },
          complex: {
            title: "Typed settings, discriminated unions and ORM conversion", summary: "App settings from env, a payment union picked by a 'method' tag, and models built from database rows.",
            run: "python main.py", output: "env=prod db=postgresql://... \nUpiPayment(method='upi', amount=499.0, vpa='asha@okbank')\nUserOut(id=1, name='Asha')",
            files: [
              { path: "settings.py", lang: "py", code: `from pydantic import Field, PostgresDsn
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="APP_")

    env: str = "dev"
    database_url: PostgresDsn
    max_upload_mb: int = Field(default=10, gt=0)


settings = Settings()` },
              { path: "payments.py", lang: "py", code: `from typing import Annotated, Literal

from pydantic import BaseModel, Field, TypeAdapter


class UpiPayment(BaseModel):
    method: Literal["upi"]
    amount: float = Field(gt=0)
    vpa: str = Field(pattern=r"^[\\w.-]+@[\\w]+$")


class CardPayment(BaseModel):
    method: Literal["card"]
    amount: float = Field(gt=0)
    last4: str = Field(min_length=4, max_length=4)


Payment = Annotated[UpiPayment | CardPayment, Field(discriminator="method")]
parse_payment = TypeAdapter(Payment).validate_python` },
              { path: "main.py", lang: "py", code: `from pydantic import BaseModel, ConfigDict

from payments import parse_payment
from settings import settings


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str


class Row:  # e.g. a SQLAlchemy object
    def __init__(self):
        self.id, self.name, self.password_hash = 1, "Asha", "x"


print(f"env={settings.env} db={settings.database_url}")
print(repr(parse_payment({"method": "upi", "amount": "499", "vpa": "asha@okbank"})))
print(repr(UserOut.model_validate(Row())))` },
            ],
          },
        },
      },
      {
        name: "field_validator", kind: "decorator", importLine: "from pydantic import field_validator",
        summary: "Adds your own check or conversion to one or more fields, before or after Pydantic's own validation.",
        syntaxLang: "py",
        syntax: `@field_validator(
    field: str,
    /,
    *fields: str,
    mode: Literal["before", "after", "wrap", "plain"] = "after",
    check_fields: bool | None = None,
    json_schema_input_type: Any = PydanticUndefined,
)
@classmethod
def check(cls, value: Any, info: ValidationInfo) -> Any: ...`,
        params: [
          { name: "field, *fields", type: "str", required: true, description: "The field names it applies to; \"*\" means every field." },
          { name: "mode", type: "\"after\" | \"before\" | \"wrap\" | \"plain\"", required: false, default: "\"after\"", description: "after: value already has the right type. before: raw input. wrap: runs around the inner validator via a handler. plain: replaces it." },
          { name: "check_fields", type: "bool | None", required: false, default: "None", description: "Whether to check that the fields exist (turn off in base classes)." },
          { name: "info (argument)", type: "ValidationInfo", required: false, description: "info.data holds fields validated so far; info.field_name, info.context." },
        ],
        returns: { type: "Any", description: "The (possibly converted) value to store. Raise ValueError or AssertionError to report a validation error." },
        examples: {
          simple: {
            title: "Clean a name", summary: "An after-validator that trims and title-cases.", run: "python clean.py", output: "Asha Verma",
            files: [{ path: "clean.py", lang: "py", code: `from pydantic import BaseModel, field_validator


class Student(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def tidy(cls, value: str) -> str:
        value = " ".join(value.split())
        if not value:
            raise ValueError("name is empty")
        return value.title()


print(Student(name="  asha   VERMA ").name)` }],
          },
          hard: {
            title: "Before-mode parsing and cross-field checks", summary: "Accept '10,000' as a number; compare with a field validated earlier.", run: "python loan.py", output: "amount=10000 emi=1200\nValue error, EMI cannot exceed the amount",
            files: [{ path: "loan.py", lang: "py", code: `from pydantic import BaseModel, ValidationError, ValidationInfo, field_validator


class Loan(BaseModel):
    amount: int
    emi: int

    @field_validator("amount", "emi", mode="before")
    @classmethod
    def strip_commas(cls, value):
        return int(value.replace(",", "")) if isinstance(value, str) else value

    @field_validator("emi")
    @classmethod
    def emi_below_amount(cls, emi: int, info: ValidationInfo) -> int:
        if "amount" in info.data and emi > info.data["amount"]:
            raise ValueError("EMI cannot exceed the amount")
        return emi


print(Loan(amount="10,000", emi="1,200"))
try:
    Loan(amount=1000, emi=5000)
except ValidationError as error:
    print(error.errors()[0]["msg"])` }],
          },
          complex: {
            title: "Reusable validators with Annotated and context", summary: "An Indian phone type built once, a wrap validator that logs failures, and per-request context (allowed cities).",
            run: "python main.py", output: "phone=+919876543210 city='Pune'\ncity: Value error, we do not deliver to Shimla yet",
            files: [
              { path: "types_in.py", lang: "py", code: `import re
from typing import Annotated

from pydantic import AfterValidator, BeforeValidator


def to_e164(value: str) -> str:
    digits = re.sub(r"\\D", "", value)
    digits = digits[-10:]
    if not re.fullmatch(r"[6-9]\\d{9}", digits):
        raise ValueError("not a valid Indian mobile number")
    return f"+91{digits}"


IndianPhone = Annotated[str, BeforeValidator(str), AfterValidator(to_e164)]` },
              { path: "models.py", lang: "py", code: `import logging

from pydantic import BaseModel, ValidationInfo, ValidatorFunctionWrapHandler, field_validator

from types_in import IndianPhone

log = logging.getLogger("validation")


class Delivery(BaseModel):
    phone: IndianPhone
    city: str

    @field_validator("city", mode="wrap")
    @classmethod
    def known_city(cls, value, handler: ValidatorFunctionWrapHandler, info: ValidationInfo) -> str:
        city = handler(value).strip().title()
        allowed = (info.context or {}).get("cities", set())
        if allowed and city not in allowed:
            log.warning("rejected city %s", city)
            raise ValueError(f"we do not deliver to {city} yet")
        return city` },
              { path: "main.py", lang: "py", code: `from pydantic import ValidationError

from models import Delivery

context = {"cities": {"Pune", "Mumbai", "Delhi"}}
print(Delivery.model_validate({"phone": "098765 43210", "city": "pune"}, context=context))

try:
    Delivery.model_validate({"phone": "9876543210", "city": "Shimla"}, context=context)
except ValidationError as error:
    e = error.errors()[0]
    print(f"{e['loc'][0]}: {e['msg']}")` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "pandas",
    apis: [
      {
        name: "df.groupby", kind: "method", importLine: "import pandas as pd",
        summary: "Splits rows into groups by one or more keys, applies a summary or transformation to each group, and combines the results.",
        syntaxLang: "py",
        syntax: `DataFrame.groupby(
    by: Hashable | Sequence[Hashable] | Mapping | Callable | Series | Grouper | None = None,
    level: IndexLabel | None = None,
    as_index: bool = True,
    sort: bool = True,
    group_keys: bool = True,
    observed: bool = True,
    dropna: bool = True,
) -> DataFrameGroupBy

# then
.agg(func=None, *args, **named_aggregations)  .sum() .mean() .size() .count()
.transform(func) .filter(func) .apply(func) .rolling(...) .head(n)`,
        params: [
          { name: "by", type: "column name(s) | mapping | function | Series | Grouper", required: false, description: "What to group on: columns, an index level, a function of the index, or pd.Grouper(key=\"date\", freq=\"ME\") for time buckets." },
          { name: "as_index", type: "bool", required: false, default: "True", description: "False keeps the keys as regular columns (handy for further merges and charts)." },
          { name: "sort", type: "bool", required: false, default: "True", description: "Sort the group keys. False is faster and keeps first-seen order." },
          { name: "observed", type: "bool", required: false, default: "True", description: "For categorical keys, show only categories that occur." },
          { name: "dropna", type: "bool", required: false, default: "True", description: "False keeps NaN keys as their own group." },
        ],
        returns: { type: "DataFrameGroupBy", description: "A lazy grouped object; aggregation returns a DataFrame/Series indexed by the keys, transform returns one value per original row." },
        notes: ["pandas 3 removed the axis argument from groupby; transpose first if you need column groups.", "Copy-on-Write is the default in pandas 3."],
        examples: {
          simple: {
            title: "Total sales per city", summary: "Group by one column and sum another.", run: "python sales.py", output: "city\nDelhi     700\nMumbai    500\nPune      300\nName: sales, dtype: int64",
            files: [{ path: "sales.py", lang: "py", code: `import pandas as pd

df = pd.DataFrame({
    "city": ["Pune", "Delhi", "Mumbai", "Delhi"],
    "sales": [300, 400, 500, 300],
})

print(df.groupby("city")["sales"].sum())` }],
          },
          hard: {
            title: "Named aggregations and group-wise share", summary: "Several statistics in one call, then each row's share of its group with transform.",
            run: "python report.py", output: "  region  orders  revenue  avg_order\n0  North       3     1500      500.0\n1  South       2      900      450.0\nshare column added: [0.2, 0.33, 0.47, 0.44, 0.56]",
            files: [{ path: "report.py", lang: "py", code: `import pandas as pd

orders = pd.DataFrame({
    "region": ["North", "North", "North", "South", "South"],
    "rep": ["Asha", "Ravi", "Asha", "Meera", "Kabir"],
    "amount": [300, 500, 700, 400, 500],
})

summary = (
    orders.groupby("region", as_index=False)
    .agg(orders=("amount", "size"), revenue=("amount", "sum"), avg_order=("amount", "mean"))
)
print(summary)

orders["share"] = (orders["amount"] / orders.groupby("region")["amount"].transform("sum")).round(2)
print("share column added:", orders["share"].tolist())` }],
          },
          complex: {
            title: "Monthly cohort retention report", summary: "Load events, bucket users by signup month, count active users per month offset and pivot to a retention table.",
            run: "python -m cohorts.run events.csv", output: "cohort    m0     m1    m2\n2026-07  1.00  0.62  0.48\n2026-08  1.00  0.58  0.44\n2026-09  1.00  0.65   NaN",
            files: [
              { path: "cohorts/load.py", lang: "py", code: `import pandas as pd


def load_events(path: str) -> pd.DataFrame:
    events = pd.read_csv(path, parse_dates=["ts"], dtype={"user_id": "str"})
    events["month"] = events["ts"].dt.to_period("M")
    first = events.groupby("user_id")["month"].transform("min")
    return events.assign(cohort=first, offset=(events["month"] - first).apply(lambda d: d.n))` },
              { path: "cohorts/retention.py", lang: "py", code: `import pandas as pd


def retention(events: pd.DataFrame) -> pd.DataFrame:
    active = events.groupby(["cohort", "offset"])["user_id"].nunique().unstack("offset")
    rate = active.div(active[0], axis=0).round(2)
    rate.columns = [f"m{c}" for c in rate.columns]
    return rate` },
              { path: "cohorts/run.py", lang: "py", code: `import sys

from .load import load_events
from .retention import retention

table = retention(load_events(sys.argv[1]))
print(table.to_string())
table.to_csv("retention.csv")` },
            ],
          },
        },
      },
      {
        name: "pd.merge", kind: "function", importLine: "import pandas as pd",
        summary: "Joins two DataFrames on shared columns or indexes, like a SQL join, with checks on the relationship and an indicator of where each row came from.",
        syntaxLang: "py",
        syntax: `pd.merge(
    left: DataFrame | Series,
    right: DataFrame | Series,
    how: Literal["inner", "left", "right", "outer", "cross"] = "inner",
    on: IndexLabel | None = None,
    left_on: IndexLabel | None = None,
    right_on: IndexLabel | None = None,
    left_index: bool = False,
    right_index: bool = False,
    sort: bool = False,
    suffixes: tuple[str | None, str | None] = ("_x", "_y"),
    indicator: str | bool = False,
    validate: Literal["one_to_one", "one_to_many", "many_to_one", "many_to_many"] | None = None,
) -> DataFrame`,
        params: [
          { name: "left, right", type: "DataFrame | named Series", required: true, description: "The two tables." },
          { name: "how", type: "\"inner\" | \"left\" | \"right\" | \"outer\" | \"cross\"", required: false, default: "\"inner\"", description: "Which keys to keep: both, left's, right's, all, or every combination." },
          { name: "on / left_on / right_on", type: "column label(s)", required: false, description: "The key columns; left_on/right_on when the names differ." },
          { name: "suffixes", type: "tuple[str, str]", required: false, default: "(\"_x\", \"_y\")", description: "Added to overlapping non-key column names." },
          { name: "indicator", type: "bool | str", required: false, default: "False", description: "Adds a _merge column: left_only, right_only or both." },
          { name: "validate", type: "\"one_to_one\" | ...", required: false, default: "None", description: "Raises if the keys break the expected relationship (catches accidental duplicates)." },
        ],
        returns: { type: "DataFrame", description: "A new table with the joined rows." },
        throws: ["MergeError when validate fails.", "ValueError when key dtypes cannot be compared."],
        examples: {
          simple: {
            title: "Join orders to customers", summary: "An inner join on a shared id.", run: "python join.py", output: "  order  cust_id  amount   name\n0   A-1        1     499   Asha\n1   A-2        2     250   Ravi",
            files: [{ path: "join.py", lang: "py", code: `import pandas as pd

orders = pd.DataFrame({"order": ["A-1", "A-2"], "cust_id": [1, 2], "amount": [499, 250]})
customers = pd.DataFrame({"cust_id": [1, 2, 3], "name": ["Asha", "Ravi", "Meera"]})

print(pd.merge(orders, customers, on="cust_id"))` }],
          },
          hard: {
            title: "Left join with validation and an audit column", summary: "Find orders with no customer and stop if the customer table has duplicates.", run: "python audit.py", output: "orphans: ['A-3']\nMergeError: Merge keys are not unique in right dataset; not a many-to-one merge",
            files: [{ path: "audit.py", lang: "py", code: `import pandas as pd
from pandas.errors import MergeError

orders = pd.DataFrame({"order": ["A-1", "A-2", "A-3"], "customer": [1, 2, 9]})
customers = pd.DataFrame({"id": [1, 2], "name": ["Asha", "Ravi"]})

joined = pd.merge(orders, customers, how="left", left_on="customer", right_on="id",
                  indicator="source", validate="many_to_one")
print("orphans:", joined.loc[joined["source"] == "left_only", "order"].tolist())

dupes = pd.concat([customers, customers.head(1)])
try:
    pd.merge(orders, dupes, left_on="customer", right_on="id", validate="many_to_one")
except MergeError as error:
    print("MergeError:", error)` }],
          },
          complex: {
            title: "Price history: as-of join and multi-table pipeline", summary: "Attach the price valid at each sale time (merge_asof), then the product details, then summarise revenue by category.",
            run: "python pipeline.py", output: "category     revenue\nbooks          1797.0\nelectronics   29997.0",
            files: [
              { path: "data.py", lang: "py", code: `import pandas as pd

sales = pd.DataFrame({
    "ts": pd.to_datetime(["2026-11-01 10:00", "2026-11-05 12:00", "2026-11-20 09:00", "2026-11-21 18:00"]),
    "sku": ["BOOK-1", "BOOK-1", "PHONE-7", "BOOK-1"],
    "qty": [1, 1, 3, 1],
})
prices = pd.DataFrame({
    "valid_from": pd.to_datetime(["2026-10-01", "2026-11-04", "2026-10-15"]),
    "sku": ["BOOK-1", "BOOK-1", "PHONE-7"],
    "price": [599.0, 599.0, 9999.0],
})
products = pd.DataFrame({"sku": ["BOOK-1", "PHONE-7"], "category": ["books", "electronics"]})` },
              { path: "pipeline.py", lang: "py", code: `import pandas as pd

from data import prices, products, sales

priced = pd.merge_asof(
    sales.sort_values("ts"), prices.sort_values("valid_from"),
    left_on="ts", right_on="valid_from", by="sku", direction="backward",
)
full = pd.merge(priced, products, on="sku", how="left", validate="many_to_one")
full["revenue"] = full["qty"] * full["price"]

print(full.groupby("category")[["revenue"]].sum())` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "numpy",
    apis: [
      {
        name: "np.where", kind: "function", importLine: "import numpy as np",
        summary: "Picks values element by element from two choices using a condition; with only the condition, returns the indices where it is true.",
        syntaxLang: "py",
        syntax: `np.where(condition: ArrayLike, x: ArrayLike, y: ArrayLike, /) -> ndarray
np.where(condition: ArrayLike, /) -> tuple[ndarray, ...]   # same as np.nonzero(condition)`,
        params: [
          { name: "condition", type: "array_like of bool", required: true, description: "Where True, take from x; where False, from y." },
          { name: "x, y", type: "array_like", required: false, description: "The two choices; all three are broadcast to one shape. Give both or neither." },
        ],
        returns: { type: "ndarray | tuple[ndarray, ...]", description: "With x and y: an array of the broadcast shape. With only condition: one index array per dimension." },
        examples: {
          simple: {
            title: "Clip negatives to zero", summary: "One vectorised line instead of a loop.", run: "python clip.py", output: "[0 3 0 7]",
            files: [{ path: "clip.py", lang: "py", code: `import numpy as np

a = np.array([-2, 3, -1, 7])
print(np.where(a > 0, a, 0))` }],
          },
          hard: {
            title: "Grades from marks and positions of failures", summary: "Nested where for bands, the index form to find who failed, and broadcasting a scalar.", run: "python grades.py", output: "['A' 'B' 'C' 'F' 'A']\nfailed at index: [3]",
            files: [{ path: "grades.py", lang: "py", code: `import numpy as np

marks = np.array([91, 74, 58, 31, 88])

grades = np.where(marks >= 85, "A", np.where(marks >= 70, "B", np.where(marks >= 40, "C", "F")))
print(grades)

(failed,) = np.where(marks < 40)
print("failed at index:", failed)

# np.select is clearer for many bands
print(np.select([marks >= 85, marks >= 70, marks >= 40], ["A", "B", "C"], default="F"))` }],
          },
          complex: {
            title: "Image thresholding and masking", summary: "Turn an RGB image into a mask, replace the background, and count masked pixels, fully vectorised.",
            run: "python mask.py photo.png", output: "foreground pixels: 48213 (18.4%) → saved masked.png",
            files: [
              { path: "imageio_util.py", lang: "py", code: `import numpy as np
from PIL import Image


def load(path: str) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255.0


def save(path: str, rgb: np.ndarray) -> None:
    Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(path)` },
              { path: "mask.py", lang: "py", code: `import sys

import numpy as np

from imageio_util import load, save

img = load(sys.argv[1])                       # (H, W, 3)
luma = img @ np.array([0.299, 0.587, 0.114])  # (H, W)
mask = luma > np.percentile(luma, 80)         # brightest 20%

background = np.full_like(img, [0.95, 0.94, 0.92])
out = np.where(mask[..., None], img, background)  # (H, W, 1) broadcasts to (H, W, 3)

count = int(mask.sum())
print(f"foreground pixels: {count} ({count / mask.size:.1%}) → saved masked.png")
save("masked.png", out)` },
            ],
          },
        },
      },
      {
        name: "np.random.default_rng", kind: "function", importLine: "import numpy as np",
        summary: "Creates the recommended random number Generator (PCG64). Seed it for reproducible results; spawn independent streams for parallel work.",
        syntaxLang: "py",
        syntax: `np.random.default_rng(seed: int | ArrayLike[int] | SeedSequence | BitGenerator | Generator | None = None) -> Generator

# Generator methods
rng.integers(low, high=None, size=None, dtype=np.int64, endpoint=False) -> int | ndarray
rng.random(size=None, dtype=np.float64, out=None) -> float | ndarray
rng.normal(loc=0.0, scale=1.0, size=None) -> float | ndarray
rng.choice(a, size=None, replace=True, p=None, axis=0, shuffle=True)
rng.permutation(x, axis=0) -> ndarray;  rng.shuffle(x, axis=0) -> None
rng.spawn(n_children: int) -> list[Generator]`,
        params: [
          { name: "seed", type: "int | SeedSequence | None", required: false, default: "None (fresh OS entropy)", description: "The same seed gives the same sequence on every run and machine." },
        ],
        returns: { type: "numpy.random.Generator", description: "A generator with methods for integers, floats and many distributions; not shared global state, so pass it around explicitly." },
        notes: ["Prefer it over the legacy np.random.seed / np.random.rand functions."],
        examples: {
          simple: {
            title: "Reproducible dice rolls", summary: "Same seed, same numbers.", run: "python dice.py", output: "Ten integers from 1 to 6, the same ten on every run with seed 42.",
            files: [{ path: "dice.py", lang: "py", code: `import numpy as np

rng = np.random.default_rng(42)
print(rng.integers(1, 7, size=10))  # 1..6` }],
          },
          hard: {
            title: "Train/test split and bootstrap confidence interval", summary: "A shuffled split and a 95% CI of the mean from 10,000 resamples.", run: "python stats.py", output: "train 800 · test 200\nmean ≈ 50, with a 95% CI roughly ±0.6 around it",
            files: [{ path: "stats.py", lang: "py", code: `import numpy as np

rng = np.random.default_rng(7)
scores = rng.normal(loc=50, scale=10, size=1000)

idx = rng.permutation(len(scores))
train, test = scores[idx[:800]], scores[idx[800:]]
print(f"train {train.size} · test {test.size}")

samples = rng.choice(scores, size=(10_000, scores.size), replace=True)
means = samples.mean(axis=1)
low, high = np.percentile(means, [2.5, 97.5])
print(f"mean {scores.mean():.1f}, 95% CI [{low:.1f}, {high:.1f}]")` }],
          },
          complex: {
            title: "Parallel Monte Carlo with independent streams", summary: "Estimate π across processes; each worker gets its own spawned generator so results are reproducible and never overlap.",
            run: "python montecarlo.py", output: "π ≈ 3.141… from 8,000,000 points (8 workers, seed 2026): the same digits on every run",
            files: [
              { path: "worker.py", lang: "py", code: `import numpy as np


def hits(rng: np.random.Generator, n: int) -> int:
    points = rng.random((n, 2))
    return int(((points ** 2).sum(axis=1) <= 1.0).sum())` },
              { path: "montecarlo.py", lang: "py", code: `from concurrent.futures import ProcessPoolExecutor

import numpy as np

from worker import hits

SEED, WORKERS, PER_WORKER = 2026, 8, 1_000_000

if __name__ == "__main__":
    streams = np.random.default_rng(SEED).spawn(WORKERS)
    with ProcessPoolExecutor(WORKERS) as pool:
        inside = sum(pool.map(hits, streams, [PER_WORKER] * WORKERS))
    total = WORKERS * PER_WORKER
    print(f"π ≈ {4 * inside / total:.5f} from {total:,} points ({WORKERS} workers, seed {SEED})")` },
            ],
          },
        },
      },
    ],
  },
];
