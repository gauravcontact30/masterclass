import { o, type ContentPack } from "../source";

/**
 * Test & automation tools (user request 2026-12-09): Java (Selenium, REST Assured, Appium, JUnit 5, Playwright for
 * Java), Python (Pytest, Robot Framework) and React & Next.js testing with Cypress, Playwright, Vitest and React
 * Testing Library.
 */
const J = "java";
const pack: ContentPack = {
  selenium: [
    o("Selenium architecture and the WebDriver protocol", "Basics", 5, ["Your test calls the WebDriver API; the language binding sends W3C WebDriver commands to a browser driver (chromedriver, geckodriver), which controls the browser.", "Selenium 4 is fully W3C-compliant; Selenium Manager downloads the right driver automatically."], [["Explain Selenium WebDriver architecture.", "Client library → W3C WebDriver protocol over HTTP → browser driver → browser. Each command is a request; the driver returns the result.", "basic"]],
      [["What does Selenium Manager do?", ["Runs tests in parallel", "Downloads and configures browser drivers", "Records tests", "Generates reports"], 1, "Since 4.6 it resolves drivers (and browsers) automatically."]]),
    o("Setting up Selenium with Java and Maven", "Basics", 4, ["Add the selenium-java dependency plus a test framework (JUnit 5 or TestNG).", "new ChromeDriver() starts a session; driver.quit() ends it."], [["close() vs quit()?", "close() closes the current window; quit() ends the whole session and all windows.", "basic"]],
      [["Which ends the WebDriver session?", ["close()", "quit()", "stop()", "dispose()"], 1, "quit() closes all windows and the session."]], { c: [["First test", J, `WebDriver driver = new ChromeDriver();
try {
  driver.get("https://example.com");
  assertEquals("Example Domain", driver.getTitle());
} finally {
  driver.quit();
}`]] }),
    o("Locators: id, name, CSS, XPath and relative locators", "Locators & waits", 5, ["Prefer stable ids, names and data-test attributes; then CSS; XPath for text or complex traversal.", "Selenium 4 relative locators: above, below, toLeftOf, toRightOf, near."], [["CSS vs XPath?", "CSS is faster and simpler; XPath can match text and walk up to parents. Prefer CSS or dedicated test ids.", "basic"]],
      [["Which XPath finds a button by its text?", ["//button[@text='Save']", "//button[text()='Save']", "button:text(Save)", "//button#Save"], 1, "text() matches the element's text node."]]),
    o("Implicit, explicit and fluent waits", "Locators & waits", 5, ["Implicit wait applies to every findElement; explicit wait (WebDriverWait + ExpectedConditions) waits for a specific condition.", "Don't mix implicit and explicit waits: timeouts become unpredictable."], [["Why avoid Thread.sleep?", "It always waits the full time and still fails when the page is slower; explicit waits wait only as long as needed.", "basic"]],
      [["Which waits for a specific condition?", ["Implicit wait", "Explicit wait", "Page load timeout", "Thread.sleep"], 1, "WebDriverWait with ExpectedConditions waits for a condition."]], { c: [["Explicit wait", J, `WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
WebElement toast = wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-test=toast]")));`]] }),
    o("Interactions: click, sendKeys, Select and Actions", "Interactions", 4, ["Select handles <select> dropdowns by visible text, value or index.", "Actions builds hover, drag-and-drop, double and right clicks, key chords."], [["How do you hover over a menu?", "new Actions(driver).moveToElement(menu).perform().", "basic"]]),
    o("Alerts, frames and windows", "Interactions", 5, ["driver.switchTo().alert(), .frame(...), .window(handle).", "Switch back with defaultContent() after frames."], [["Element inside an iframe isn't found: why?", "WebDriver searches the current context; switch into the frame first.", "basic"]],
      [["How do you return from an iframe to the main page?", ["switchTo().parent()", "switchTo().defaultContent()", "switchTo().main()", "navigate().back()"], 1, "defaultContent() returns to the top-level document."]]),
    o("JavascriptExecutor and scrolling", "Interactions", 3, ["((JavascriptExecutor) driver).executeScript(...) runs JS in the page.", "Use for scrolling or reading values; avoid replacing real user actions."], [["When is a JS click acceptable?", "Rarely, e.g. a hidden element you can't reach; it bypasses real user behaviour so it can hide bugs.", "mid"]]),
    o("Page Object Model and Page Factory", "Framework design", 5, ["A page class holds locators and actions; tests call meaningful methods.", "Page Factory (@FindBy) initialises elements lazily; many teams now prefer plain By fields."], [["Why use POM?", "One place to update locators, readable tests and reuse of page actions.", "basic"]]),
    o("TestNG or JUnit 5 with Selenium", "Framework design", 4, ["TestNG offers groups, data providers, dependencies and XML suites; JUnit 5 offers extensions, tags and parameterised tests.", "Both support parallel runs."], [["How do you run tests in parallel in TestNG?", "Set parallel=\"methods\" or \"classes\" and thread-count in testng.xml, with a thread-safe driver (ThreadLocal).", "mid"]]),
    o("Data-driven testing", "Framework design", 4, ["Feed inputs from CSV, Excel (Apache POI), JSON or a data provider.", "Keep data separate from test logic."], [["How do you run one test with 50 data rows?", "A TestNG @DataProvider or JUnit @ParameterizedTest with a CSV or method source.", "mid"]]),
    o("ThreadLocal drivers and parallel safety", "Framework design", 4, ["Each parallel test needs its own WebDriver; ThreadLocal<WebDriver> keeps one per thread.", "Never share a static driver across parallel tests."], [["Why do parallel tests interfere?", "They share a static driver or state; use one driver per thread and isolated test data.", "senior"]]),
    o("StaleElementReferenceException and flaky tests", "Framework design", 5, ["Stale elements happen when the DOM re-renders after you found the element; find it again.", "Flakiness comes from timing, shared data and environment; fix causes, don't just add retries."], [["How do you fix StaleElementReferenceException?", "Re-locate the element after the page updates, or wait for the new element; don't cache elements across re-renders.", "mid"]],
      [["StaleElementReferenceException means…", ["Locator is wrong", "Element was removed or replaced in the DOM", "Browser crashed", "Timeout"], 1, "The referenced element no longer exists in the current DOM."]]),
    o("Selenium Grid 4 and parallel execution", "Grid & CI", 4, ["Grid routes sessions to nodes with the requested browser; standalone, hub-node or distributed modes.", "RemoteWebDriver points tests at the Grid URL."], [["When use Selenium Grid?", "To run many tests in parallel across browsers and machines.", "mid"]]),
    o("Browser options, headless and capabilities", "Grid & CI", 3, ["ChromeOptions/FirefoxOptions set arguments, headless mode and preferences.", "Capabilities describe the browser a Grid should provide."], [["Run Chrome headless?", "options.addArguments(\"--headless=new\").", "basic"]]),
    o("Selenium 4 features: BiDi and CDP", "Advanced", 4, ["WebDriver BiDi brings events: console logs, network interception.", "Chrome DevTools Protocol access for Chromium browsers; new window/tab API."], [["What's new in Selenium 4?", "W3C protocol, relative locators, new window API, Grid 4, CDP and BiDi support, Selenium Manager.", "mid"]]),
    o("Screenshots, logs and reporting", "Advanced", 3, ["TakesScreenshot on failure; attach to Allure or Extent reports.", "Capture browser console logs where supported."], [["What should a failure report contain?", "Screenshot, URL, step, error, logs and environment details.", "basic"]]),
    o("Cookies, sessions and login shortcuts", "Advanced", 3, ["driver.manage().addCookie() can set a session to skip UI login.", "Get tokens via API and inject them for speed."], [["Speed up tests that all need login?", "Log in once via API and set the session cookie instead of using the UI every time.", "mid"]]),
    o("File upload and download", "Advanced", 3, ["Upload: sendKeys the file path to <input type=file>.", "Download: set the browser's download directory in options and wait for the file."], [["Upload without the OS dialog?", "Send the absolute path to the file input with sendKeys.", "basic"]]),
    o("Selenium with Jenkins and GitHub Actions", "Grid & CI", 3, ["Run headless in CI, or against Grid/cloud browsers.", "Publish reports and screenshots as artifacts."], [["Tests pass locally, fail in CI?", "Check headless differences, screen size, timing, test data and environment URLs.", "mid"]]),
    o("Selenium interview questions", "Interview prep", 5, ["Architecture, waits, locators, POM, frames/windows, exceptions, Grid and framework design.", "Expect to write a small test and explain your framework."], [["Walk me through your automation framework.", "Layers (tests, pages, utilities, data, config), runner, reporting, parallel runs and CI; mention how you handle flakiness.", "mid"]]),
  ],

  "rest-assured": [
    o("Given / When / Then syntax", "Basics", 5, ["given() sets up the request, when() sends it, then() validates the response.", "Reads like a BDD scenario."], [["Explain REST Assured's structure.", "given (spec: headers, params, body) → when (method + path) → then (assertions on status, headers, body).", "basic"]],
      [["Which part sends the HTTP request?", ["given()", "when()", "then()", "and()"], 1, "when() holds the HTTP method call."]], { c: [["GET and validate", J, `given()
  .baseUri("https://api.example.com")
  .header("Accept", "application/json")
.when()
  .get("/users/42")
.then()
  .statusCode(200)
  .body("name", equalTo("Asha"));`]] }),
    o("Setup with Maven and JUnit or TestNG", "Basics", 3, ["Add io.rest-assured:rest-assured with test scope.", "Static imports: RestAssured.*, Matchers.*."], [["Which matchers library does REST Assured use?", "Hamcrest.", "basic"]]),
    o("Request specification: params, headers, cookies, body", "Requests", 5, ["queryParam, pathParam, formParam, header, cookie and body(...).", "contentType(ContentType.JSON) for JSON bodies."], [["pathParam vs queryParam?", "pathParam fills {placeholders} in the path; queryParam adds ?key=value.", "basic"]]),
    o("Response validation with Hamcrest", "Responses", 5, ["statusCode, header, body(path, matcher), time(lessThan(...)).", "GPath expressions navigate JSON: \"items[0].id\", \"items.size()\"."], [["Assert a list has three items?", "body(\"items.size()\", equalTo(3)) or hasSize(3).", "basic"]],
      [["Which validates response time?", ["time(lessThan(2000L))", "duration(2s)", "timeout(2000)", "speed()"], 0, "time() with a matcher checks the response time in ms."]]),
    o("Extracting values and JsonPath", "Responses", 4, ["extract().path(\"id\") or .jsonPath().getString(...).", "Use extracted ids in later requests."], [["Get the id from a create response?", "int id = ...then().extract().path(\"id\");", "basic"]]),
    o("POJOs, serialisation and deserialisation", "Requests", 4, ["Pass an object as body; Jackson or Gson serialises it.", "response.as(User.class) maps JSON back to a class."], [["Why use POJOs?", "Typed, reusable payloads and easier assertions than raw strings.", "mid"]]),
    o("Authentication: basic, bearer and OAuth 2.0", "Requests", 4, ["auth().preemptive().basic(user, pass); header(\"Authorization\", \"Bearer \" + token).", "Fetch tokens once and reuse them."], [["Preemptive vs challenged basic auth?", "Preemptive sends credentials up front; challenged waits for a 401 first.", "mid"]]),
    o("RequestSpecBuilder and ResponseSpecBuilder", "Framework design", 4, ["Build shared specs (base URI, headers, auth, logging) once.", "Assign to RestAssured.requestSpecification or pass to spec()."], [["Avoid repeating base URI and headers?", "A RequestSpecBuilder shared across tests.", "mid"]]),
    o("JSON schema validation", "Responses", 4, ["matchesJsonSchemaInClasspath(\"user.json\") validates the response contract.", "Catches missing or wrongly typed fields."], [["Why validate the schema?", "It checks the contract (fields and types), not just a few values.", "mid"]]),
    o("Logging requests and responses", "Framework design", 3, ["log().all(), log().ifValidationFails().", "Filters like RequestLoggingFilter for global logging."], [["Keep logs short but useful?", "log().ifValidationFails() for both request and response.", "basic"]]),
    o("Chaining requests and end-to-end API flows", "Framework design", 4, ["Create → read → update → delete, passing ids between steps.", "Clean up test data at the end."], [["Test a CRUD flow?", "POST and extract id, GET to verify, PUT/PATCH to change, DELETE, then GET expecting 404.", "mid"]]),
    o("Multipart uploads and files", "Requests", 3, ["multiPart(\"file\", new File(...)) sends multipart/form-data.", "Validate the uploaded resource afterwards."], [["Upload a file with REST Assured?", "given().multiPart(\"file\", file).when().post(\"/upload\").", "basic"]]),
    o("Filters and Allure reporting", "Framework design", 3, ["Filters intercept requests and responses (logging, auth, reporting).", "AllureRestAssured filter attaches HTTP details to reports."], [["What is a filter?", "A hook around each request/response for cross-cutting behaviour.", "mid"]]),
    o("API testing strategy", "Strategy", 5, ["Cover status codes, schema, business rules, negative cases, auth and performance smoke.", "Test idempotency, pagination and error formats."], [["Which negative cases for a POST /users?", "Missing fields, invalid types, duplicates, unauthorised, too-large payloads, and injection attempts.", "mid"]],
      [["Which status code fits 'created'?", ["200", "201", "204", "202"], 1, "201 Created for a successful resource creation."]]),
    o("REST Assured interview questions", "Interview prep", 5, ["Structure, specs, extraction, auth, schema validation, serialisation and framework design.", "Know HTTP methods and status codes well."], [["PUT vs PATCH?", "PUT replaces the resource; PATCH changes part of it.", "basic"]]),
  ],

  appium: [
    o("Appium 2 architecture", "Basics", 5, ["The Appium server speaks the W3C WebDriver protocol; drivers (UiAutomator2, Espresso, XCUITest) automate each platform.", "Drivers and plugins are installed separately with the appium CLI."], [["What changed in Appium 2?", "Drivers and plugins are separate, installable packages; the server is a slim core.", "mid"]],
      [["Which driver automates Android apps?", ["XCUITest", "UiAutomator2", "Mac2", "Safari"], 1, "UiAutomator2 (or Espresso) drives Android."]]),
    o("Setup: server, SDKs and Appium Inspector", "Basics", 4, ["npm i -g appium; appium driver install uiautomator2.", "Android SDK/emulator or Xcode/simulator; Appium Inspector to explore elements."], [["What is Appium Inspector for?", "Inspecting the app's element tree and trying locators interactively.", "basic"]]),
    o("Capabilities and options", "Basics", 5, ["platformName, appium:automationName, appium:deviceName, appium:app or appPackage/appActivity, bundleId.", "Java client: UiAutomator2Options and XCUITestOptions builders."], [["How do you launch an installed Android app?", "Set appPackage and appActivity (no app file needed).", "mid"]]),
    o("Locator strategies for mobile", "Locators", 5, ["Accessibility id is fastest and cross-platform; id/resource-id on Android.", "-android uiautomator, -ios predicate string and class chain; XPath is slowest."], [["Best locator for cross-platform tests?", "Accessibility id, set by developers on both platforms.", "basic"]],
      [["Which mobile locator is usually slowest?", ["accessibility id", "id", "XPath", "class chain"], 2, "XPath walks the whole UI tree."]]),
    o("Gestures with W3C actions", "Interactions", 4, ["Swipe, scroll and long press with W3C Actions (PointerInput) or mobile: commands.", "TouchAction is deprecated."], [["How do you swipe in Appium 2?", "W3C Actions with a finger pointer: move, down, move, up; or a driver mobile: gesture command.", "mid"]]),
    o("Native, hybrid and mobile web apps", "Interactions", 5, ["Hybrid apps have WEBVIEW contexts; switch with context().", "Mobile web runs in the device browser."], [["Test the web part of a hybrid app?", "List contexts, switch to the WEBVIEW context, then use web locators.", "mid"]]),
    o("Waits and synchronisation on mobile", "Interactions", 4, ["Use explicit waits for elements and app states.", "Animations and slow devices cause flakiness."], [["Reduce mobile flakiness?", "Explicit waits, disable animations on test devices, stable locators and clean app state.", "mid"]]),
    o("Real devices, emulators and device clouds", "Execution", 4, ["Emulators/simulators are fast and cheap; real devices catch hardware and OEM issues.", "Clouds like BrowserStack and Sauce Labs offer many devices."], [["When must you test on real devices?", "For performance, camera, sensors, OEM skins and release confidence.", "basic"]]),
    o("App state: install, reset and permissions", "Execution", 3, ["noReset and fullReset control app data between sessions.", "autoGrantPermissions on Android."], [["noReset vs fullReset?", "noReset keeps app data; fullReset uninstalls and reinstalls the app.", "mid"]]),
    o("Page objects for mobile", "Framework design", 4, ["Screen objects with platform-specific locators behind one interface.", "Keep tests platform-agnostic."], [["Share tests across Android and iOS?", "One screen interface with Android and iOS locator implementations.", "senior"]]),
    o("Parallel runs on many devices", "Execution", 3, ["One Appium session per device, with unique ports (systemPort, wdaLocalPort).", "Grid or a device cloud distributes sessions."], [["Why do parallel Android sessions fail to start?", "Port clashes; give each session a unique systemPort.", "senior"]]),
    o("Appium in CI", "Execution", 3, ["Start emulators headless, install drivers, run tests and collect videos.", "Device clouds simplify CI."], [["Which artifacts help debug mobile CI failures?", "Screenshots, video, device logs (logcat/syslog) and Appium server logs.", "mid"]]),
    o("Appium interview questions", "Interview prep", 5, ["Architecture, capabilities, locators, contexts, gestures, real vs emulator, parallel runs.", "Be ready to explain a flaky test you fixed."], [["How does Appium automate iOS?", "Through the XCUITest driver, which uses Apple's XCUITest framework via WebDriverAgent.", "mid"]]),
  ],

  junit5: [
    o("JUnit 5 architecture: Platform, Jupiter, Vintage", "Basics", 5, ["Platform launches tests; Jupiter is the new programming model; Vintage runs JUnit 3/4 tests.", "IDEs and build tools talk to the Platform."], [["What are the three parts of JUnit 5?", "JUnit Platform, JUnit Jupiter and JUnit Vintage.", "basic"]],
      [["Which module runs JUnit 4 tests on JUnit 5?", ["Jupiter", "Vintage", "Platform Suite", "Surefire"], 1, "Vintage provides the JUnit 3/4 engine."]]),
    o("Lifecycle annotations", "Basics", 5, ["@Test, @BeforeEach, @AfterEach, @BeforeAll, @AfterAll.", "@BeforeAll methods are static unless the class uses PER_CLASS lifecycle."], [["@BeforeEach vs @BeforeAll?", "BeforeEach runs before every test; BeforeAll once per class (static by default).", "basic"]],
      [["JUnit 4's @Before became…", ["@BeforeAll", "@BeforeEach", "@Setup", "@Init"], 1, "@Before → @BeforeEach; @BeforeClass → @BeforeAll."]]),
    o("Assertions", "Basics", 5, ["assertEquals, assertTrue, assertNull, assertThrows, assertAll, assertTimeout.", "assertAll reports every failed assertion in a group."], [["Test that code throws?", "var e = assertThrows(IllegalArgumentException.class, () -> parse(\"x\")); then check e.getMessage().", "basic"]], [], { c: [["assertThrows and assertAll", J, `@Test
void rejectsNegativeAmounts() {
  var e = assertThrows(IllegalArgumentException.class, () -> wallet.debit(-5));
  assertAll(
    () -> assertEquals("amount must be positive", e.getMessage()),
    () -> assertEquals(100, wallet.balance())
  );
}`]] }),
    o("Assumptions", "Basics", 3, ["assumeTrue aborts (skips) a test when a condition isn't met.", "Useful for environment-specific tests."], [["Assertion vs assumption?", "A failed assertion fails the test; a failed assumption skips it.", "mid"]]),
    o("@DisplayName, @Nested, @Tag and @Disabled", "Organising tests", 4, ["DisplayName gives readable names; Nested groups related tests in inner classes.", "Tags select subsets (e.g. smoke) in the build."], [["Run only smoke tests?", "Tag them @Tag(\"smoke\") and include the tag in Maven Surefire or Gradle config.", "mid"]]),
    o("Parameterized tests", "Organising tests", 5, ["@ParameterizedTest with @ValueSource, @CsvSource, @CsvFileSource, @MethodSource, @EnumSource.", "Needs junit-jupiter-params."], [["Feed objects into a parameterized test?", "@MethodSource returning a Stream<Arguments>.", "mid"]],
      [["Which source reads rows like \"1, 2, 3\"?", ["@ValueSource", "@CsvSource", "@EnumSource", "@NullSource"], 1, "@CsvSource parses comma-separated rows."]]),
    o("Dynamic tests and @TestFactory", "Organising tests", 3, ["A @TestFactory returns DynamicTest instances built at runtime.", "Good for tests generated from data."], [["When use dynamic tests?", "When the set of tests is only known at runtime.", "senior"]]),
    o("Extension model", "Advanced", 4, ["@ExtendWith registers extensions (MockitoExtension, SpringExtension).", "Extensions hook lifecycle callbacks, parameter resolution and exception handling."], [["What replaced JUnit 4 runners and rules?", "The extension model (@ExtendWith).", "mid"]]),
    o("Test instance lifecycle", "Advanced", 4, ["Default PER_METHOD creates a new instance per test.", "@TestInstance(PER_CLASS) shares one instance, allowing non-static @BeforeAll."], [["Why a new instance per test by default?", "Isolation: tests can't leak state through fields.", "mid"]]),
    o("Parallel execution", "Advanced", 3, ["Enable with junit.jupiter.execution.parallel.enabled=true in junit-platform.properties.", "Control with @Execution and resource locks."], [["Risk of parallel tests?", "Shared mutable state; isolate data or use @ResourceLock.", "senior"]]),
    o("Mockito with JUnit 5", "Advanced", 4, ["@ExtendWith(MockitoExtension.class), @Mock, @InjectMocks.", "when(...).thenReturn(...), verify(...)."], [["Mock vs spy?", "A mock is fully fake; a spy wraps a real object and stubs only some methods.", "mid"]]),
    o("Test ordering", "Organising tests", 3, ["@TestMethodOrder(OrderAnnotation.class) with @Order(n).", "Tests should normally be independent of order."], [["Should tests depend on order?", "No; ordering hides coupling. Use it only for rare integration flows.", "basic"]]),
    o("Migrating from JUnit 4", "Advanced", 4, ["Change imports to org.junit.jupiter.api; @Before → @BeforeEach; expected= → assertThrows.", "Run old tests with Vintage during migration."], [["What replaces @Test(expected = X.class)?", "assertThrows(X.class, ...).", "basic"]]),
    o("Running with Maven Surefire and Gradle", "Advanced", 3, ["Maven Surefire 3 and Gradle useJUnitPlatform() run JUnit 5.", "Filter by tags and classes."], [["Gradle setting for JUnit 5?", "test { useJUnitPlatform() }.", "basic"]]),
    o("JUnit 5 interview questions", "Interview prep", 5, ["Architecture, annotations, assertions, parameterized tests, extensions, Mockito.", "Explain how JUnit fits into your Selenium or API framework."], [["Difference between JUnit 5 and TestNG?", "Both are mature; TestNG has built-in suites, dependencies and data providers; JUnit 5 has a modern extension model and parameterized tests.", "mid"]]),
  ],

  playwright: [
    o("Playwright for Java: setup", "Playwright for Java", 4, ["Add com.microsoft.playwright:playwright to Maven or Gradle.", "Browsers download on first run (or via the CLI)."], [["Is Playwright only for JavaScript?", "No: official bindings exist for Java, Python and .NET too.", "basic"]],
      [["Which languages have official Playwright bindings?", ["Only JS/TS", "JS/TS, Python, Java, .NET", "Java and Go", "Python only"], 1, "Playwright supports TypeScript/JavaScript, Python, Java and .NET."]]),
    o("Playwright, Browser, BrowserContext and Page in Java", "Playwright for Java", 5, ["Playwright.create() → chromium().launch() → newContext() → newPage().", "Use try-with-resources to close Playwright."], [["Why a new BrowserContext per test?", "Contexts are isolated (cookies, storage) and cheap, like incognito windows.", "mid"]], [], { c: [["Java test", J, `try (Playwright pw = Playwright.create()) {
  Browser browser = pw.chromium().launch();
  Page page = browser.newContext().newPage();
  page.navigate("https://playwright.dev");
  page.getByRole(AriaRole.LINK, new Page.GetByRoleOptions().setName("Get started")).click();
  assertThat(page).hasURL(Pattern.compile(".*intro"));
}`]] }),
    o("Locators and assertThat in Java", "Playwright for Java", 5, ["page.getByRole, getByText, getByLabel, locator(css).", "PlaywrightAssertions.assertThat(locator).isVisible() auto-waits."], [["Why use assertThat from PlaywrightAssertions instead of assertEquals?", "Web-first assertions retry until the condition holds or times out, avoiding flaky checks.", "mid"]]),
    o("Playwright Java with JUnit 5", "Playwright for Java", 4, ["The @UsePlaywright annotation injects Page and other fixtures into JUnit 5 tests.", "Or manage Playwright and contexts in @BeforeAll/@BeforeEach."], [["How do you get a fresh page per test in JUnit?", "Create a new context and page in @BeforeEach and close the context in @AfterEach (or use @UsePlaywright).", "mid"]]),
    o("APIRequestContext in Java", "Playwright for Java", 3, ["playwright.request().newContext() sends HTTP requests for API tests or test setup.", "Share auth state between API and UI."], [["Why call APIs in a UI test?", "To create data or log in quickly before testing the UI.", "mid"]]),
    o("Selenium vs Playwright for Java teams", "Playwright for Java", 5, ["Playwright: auto-waiting, contexts, tracing, network control, faster; Selenium: W3C standard, huge ecosystem, real-browser grids.", "Migration usually happens test by test."], [["Why would a Java team move from Selenium to Playwright?", "Less flakiness from auto-waiting, built-in tracing and parallel contexts, and simpler setup.", "mid"]]),
    o("Testing a Next.js app with Playwright", "React & Next.js testing", 5, ["webServer in playwright.config starts next build/start (or dev) before tests.", "Test real routes, Server Components and Server Actions end to end."], [["How do you test Server Components?", "End to end (Playwright) against a running app; unit test the logic they call separately.", "mid"]]),
  ],
  cypress: [
    o("Cypress with React and Next.js", "React & Next.js testing", 4, ["E2E tests against next dev/start; component tests mount React components with cy.mount.", "cy.intercept stubs API routes."], [["Can Cypress component-test async Server Components?", "Not directly; test them end to end, and component-test Client Components.", "mid"]]),
  ],
  vitest: [
    o("Vitest with React and Next.js", "React & Next.js testing", 4, ["Use jsdom, @vitejs/plugin-react and React Testing Library.", "Mock next/navigation (useRouter, usePathname) with vi.mock."], [["Test a component that calls useRouter?", "vi.mock('next/navigation') and return a fake router with push spied.", "mid"]]),
  ],
  rtl: [
    o("Testing Next.js components with RTL", "React & Next.js testing", 4, ["Render Client Components with providers; mock next/navigation and next/image if needed.", "Async Server Components are better covered by E2E tests."], [["What should RTL tests cover in a Next.js app?", "Client Components' behaviour: rendering, user interactions, forms and states.", "mid"]]),
  ],

  pytest: [
    o("Test discovery and plain assert", "Basics", 5, ["Files test_*.py, functions test_*; plain assert with detailed failure output (assertion rewriting).", "No classes required."], [["Why does pytest use plain assert?", "It rewrites asserts to show the values on failure, so no assertEqual-style API is needed.", "basic"]],
      [["Which file name does pytest collect by default?", ["tests.py", "test_users.py", "users_spec.py", "check_users.py"], 1, "test_*.py or *_test.py files."]]),
    o("Fixtures and scopes", "Fixtures", 5, ["@pytest.fixture provides setup through function arguments.", "Scopes: function (default), class, module, package, session."], [["What is a fixture?", "A function that prepares a resource and is injected into tests by parameter name.", "basic"]],
      [["Default fixture scope?", ["session", "module", "function", "class"], 2, "A function-scoped fixture runs for each test."]], { c: [["Fixture with teardown", "python", `import pytest

@pytest.fixture
def db():
    conn = connect(":memory:")
    yield conn          # the test runs here
    conn.close()        # teardown

def test_insert(db):
    db.execute("insert into users values (1)")
    assert db.count("users") == 1`]] }),
    o("conftest.py and sharing fixtures", "Fixtures", 5, ["Fixtures in conftest.py are available to tests in that directory and below.", "No import needed."], [["Where do shared fixtures go?", "In conftest.py at the right directory level.", "basic"]]),
    o("yield fixtures and factories", "Fixtures", 4, ["Code after yield is teardown.", "Factory fixtures return a function to create many objects."], [["Create several users per test?", "A factory fixture returning make_user(**kwargs), cleaning up all created users after.", "mid"]]),
    o("Parametrize", "Writing tests", 5, ["@pytest.mark.parametrize(\"a,b,expected\", [...]) runs one test per row.", "ids= gives readable names."], [["Run one test with many inputs?", "@pytest.mark.parametrize with a list of tuples.", "basic"]]),
    o("Markers: skip, xfail and custom", "Writing tests", 4, ["skip, skipif, xfail; register custom markers in config.", "Select with -m \"smoke and not slow\"."], [["xfail vs skip?", "skip doesn't run the test; xfail runs it and expects it to fail.", "mid"]]),
    o("Testing exceptions with pytest.raises", "Writing tests", 4, ["with pytest.raises(ValueError, match=\"bad\"): ...", "Inspect excinfo.value."], [["Check an error message?", "pytest.raises(ValueError, match=\"regex\").", "basic"]]),
    o("Mocking: monkeypatch, unittest.mock and pytest-mock", "Writing tests", 5, ["monkeypatch sets attributes, env vars and dict items safely.", "mocker.patch (pytest-mock) wraps unittest.mock."], [["Patch where?", "Where the name is looked up (the module using it), not where it's defined.", "mid"]]),
    o("Built-in fixtures: tmp_path, capsys, caplog", "Fixtures", 4, ["tmp_path gives a temp directory; capsys captures output; caplog captures logs.", "request gives info about the requesting test."], [["Test what a function prints?", "Use capsys.readouterr().", "basic"]]),
    o("Plugins: xdist, cov and html", "Tooling", 4, ["pytest-xdist runs tests in parallel (-n auto); pytest-cov measures coverage.", "pytest-html makes reports."], [["Speed up a large suite?", "pytest -n auto with pytest-xdist, after making tests independent.", "mid"]]),
    o("Async tests", "Tooling", 3, ["pytest-asyncio or anyio run async def tests.", "Mark with @pytest.mark.asyncio (or configure auto mode)."], [["Test an async function?", "Install pytest-asyncio and write an async test marked asyncio.", "basic"]]),
    o("Configuration: pyproject and pytest.ini", "Tooling", 3, ["[tool.pytest.ini_options] sets testpaths, markers, addopts.", "Keep CI and local runs consistent."], [["Register a custom marker?", "Add it under markers in pytest config to avoid warnings.", "basic"]]),
    o("UI tests with pytest-playwright and Selenium", "Automation", 4, ["pytest-playwright gives a page fixture per test.", "Selenium tests use a driver fixture with teardown."], [["Why fixtures for browsers?", "They handle setup and teardown and can be scoped for speed.", "mid"]]),
    o("API testing with pytest", "Automation", 4, ["Use requests or httpx in tests; fixtures for base URLs and auth.", "Schema checks with Pydantic or jsonschema."], [["Structure an API test suite?", "Client fixture, auth fixture, parametrized cases, schema validation and cleanup.", "mid"]]),
    o("Debugging failures", "Tooling", 4, ["-x stop first failure, -k filter, --lf last failed, -vv verbose, --pdb drop into debugger.", "-s shows print output."], [["Rerun only tests that failed last time?", "pytest --lf.", "basic"]]),
    o("Pytest interview questions", "Interview prep", 5, ["Fixtures and scopes, conftest, parametrize, markers, mocking, plugins.", "Compare with unittest."], [["pytest vs unittest?", "pytest has plain asserts, fixtures, parametrize and plugins with less boilerplate; it can still run unittest tests.", "basic"]]),
  ],

  "robot-framework": [
    o("What Robot Framework is", "Basics", 5, ["An open-source, keyword-driven framework for acceptance testing and RPA, written in Python.", "Tests read like plain-language steps."], [["What is keyword-driven testing?", "Tests are sequences of reusable keywords with arguments, readable by non-programmers.", "basic"]],
      [["Robot Framework is implemented in…", ["Java", "Python", "Go", "Ruby"], 1, "It's a Python framework (also runnable with Jython historically)."]]),
    o("Test file sections", "Basics", 5, ["*** Settings ***, *** Variables ***, *** Test Cases ***, *** Keywords ***.", "Cells are separated by two or more spaces."], [["Name the main sections of a .robot file.", "Settings, Variables, Test Cases (or Tasks), Keywords, Comments.", "basic"]], [], { c: [["Login test", "text", `*** Settings ***
Library    SeleniumLibrary

*** Test Cases ***
Valid Login
    Open Browser    https://example.com/login    chrome
    Input Text      id:username    demo
    Input Password  id:password    secret
    Click Button    id:submit
    Page Should Contain    Welcome
    [Teardown]    Close Browser`]] }),
    o("Built-in libraries", "Libraries", 4, ["BuiltIn, Collections, String, OperatingSystem, DateTime, Process.", "BuiltIn is always available."], [["Which library is imported automatically?", "BuiltIn.", "basic"]]),
    o("SeleniumLibrary for web testing", "Libraries", 5, ["Keywords like Open Browser, Click Element, Input Text, Wait Until Element Is Visible.", "Locators: id:, css:, xpath:."], [["Wait for an element?", "Wait Until Element Is Visible    locator    timeout=10s.", "basic"]]),
    o("Browser library (Playwright-based)", "Libraries", 4, ["robotframework-browser drives Playwright with auto-waiting.", "Faster and less flaky than SeleniumLibrary in many cases."], [["SeleniumLibrary vs Browser library?", "Browser uses Playwright (auto-waits, contexts, tracing); SeleniumLibrary uses WebDriver.", "mid"]]),
    o("RequestsLibrary for API tests", "Libraries", 4, ["GET On Session, POST On Session, Create Session.", "Validate status and JSON."], [["Test an API in Robot?", "Use RequestsLibrary keywords and check status and response fields.", "basic"]]),
    o("User keywords and arguments", "Writing tests", 5, ["Define keywords in *** Keywords *** with [Arguments].", "Compose higher-level business keywords from lower-level ones."], [["Why create user keywords?", "Reuse, readability and one place to change steps.", "basic"]]),
    o("Variables and scopes", "Writing tests", 4, ["Scalar ${x}, list @{items}, dict &{user}.", "Set Test/Suite/Global Variable change scope."], [["Variable types in Robot?", "Scalar ${}, list @{}, dictionary &{}, environment %{}.", "basic"]]),
    o("Resource files and project structure", "Framework design", 4, ["Share keywords and variables via Resource files.", "Organise by pages/features."], [["Structure a Robot project?", "tests/, resources/ (keywords per page), libraries/ (Python), variables/, results/.", "mid"]]),
    o("Custom Python libraries", "Framework design", 4, ["A Python class or module's functions become keywords.", "Use for complex logic Robot syntax handles poorly."], [["When write a Python library?", "When logic (parsing, calculations, API clients) is clumsy in keywords.", "mid"]]),
    o("Tags, setup and teardown", "Writing tests", 4, ["[Tags] select runs with --include/--exclude.", "Suite and test setup/teardown keywords."], [["Run only smoke tests?", "robot --include smoke tests/.", "basic"]]),
    o("Data-driven tests with templates", "Writing tests", 4, ["[Template] runs one keyword with many argument rows.", "Good for validation matrices."], [["What is a test template?", "A keyword applied to each row of data in the test, making data-driven tests.", "mid"]]),
    o("Reports, logs and Pabot", "Execution", 4, ["output.xml, log.html and report.html are generated every run.", "Pabot runs suites in parallel."], [["Run Robot tests in parallel?", "Use Pabot.", "basic"]]),
    o("Robot Framework interview questions", "Interview prep", 5, ["Sections, variables, keywords, libraries, tags, templates, reports, parallel runs.", "Explain when keyword-driven tests help a team."], [["Advantage of Robot Framework?", "Readable tests for mixed-skill teams, a big library ecosystem and rich reports.", "basic"]]),
  ],
};
export default pack;
