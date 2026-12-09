import type { ApiPackage } from "./api-docs";

/*
 * Test & automation tools in API Docs (user request 2026-12-09): Java (Playwright for Java, Selenium, REST Assured,
 * Appium, JUnit 5), Python (Pytest, Robot Framework, Celery), agentic AI (CrewAI, Microsoft AutoGen, Browser-Use) and
 * AI-powered test automation (Applitools, Mabl, Testim). React & Next.js testing (Cypress, Playwright, Vitest, React
 * Testing Library) was already in the catalog. Names follow each tool's official documentation; the authored pages
 * for each technology's five headline APIs are in ./api-docs-qa-details.ts and its field guide in
 * ./api-field-guides-qa.ts. Kept out of api-docs-catalog.json and merged in lib/api-docs.ts.
 *
 * Row format: "Name|KIND" (stable), "Name|KIND|p" (preview) or "Name|KIND|d" (deprecated); kinds follow API_TYPES.
 */
export type QaPackage = ApiPackage & { category: "testing" | "aitesting" | "agentic" | "backend" };
const rows = (text: string) => text.trim().split("\n").map(line => line.trim()).filter(Boolean).map(line => {
  const [name, kind, status = "s"] = line.split("|").map(part => part.trim());
  return { name, kind, status };
});
const pkg = (id: string, name: string, category: QaPackage["category"], icon: string, accent: string, docs: string, description: string, topics: string[], list: string): QaPackage =>
  ({ id, name, category, icon, accent, docs, description, topics, entries: rows(list) });

export const QA_PACKAGES: QaPackage[] = [
  pkg("playwright-java", "Playwright for Java", "testing", "🎭", "#2EAD33", "https://playwright.dev/java/docs/intro", "browser automation and end-to-end testing from Java",
    ["Launching browsers", "Locators", "Assertions", "Network and API", "Debugging", "JUnit integration"], `
    Playwright|I
    Playwright.create|MTH
    BrowserType.launch|MTH
    Browser.newContext|MTH
    BrowserContext|I
    BrowserContext.storageState|MTH
    Page|I
    Page.navigate|MTH
    Page.getByRole|MTH
    Page.getByText|MTH
    Page.getByLabel|MTH
    Page.getByTestId|MTH
    Page.locator|MTH
    Page.route|MTH
    Page.waitForResponse|MTH
    Page.screenshot|MTH
    Locator|I
    Locator.click|MTH
    Locator.fill|MTH
    PlaywrightAssertions.assertThat|F
    LocatorAssertions|I
    PageAssertions|I
    APIRequestContext|I
    Tracing|I
    UsePlaywright|@
    codegen|CLI
    show-trace|CLI`),

  pkg("selenium", "Selenium (Java)", "testing", "🧪", "#43B02A", "https://www.selenium.dev/documentation/", "W3C WebDriver browser automation with the Java bindings",
    ["Drivers and sessions", "Locators", "Waits", "Interactions", "Windows and frames", "Grid"], `
    WebDriver|I
    ChromeDriver|C
    FirefoxDriver|C
    EdgeDriver|C
    RemoteWebDriver|C
    ChromeOptions|C
    WebDriver.get|MTH
    WebDriver.findElement|MTH
    WebDriver.findElements|MTH
    WebDriver.switchTo|MTH
    WebDriver.quit|MTH
    WebElement|I
    WebElement.click|MTH
    WebElement.sendKeys|MTH
    By|C
    By.id|MTH
    By.cssSelector|MTH
    By.xpath|MTH
    RelativeLocator.with|MTH
    WebDriverWait|C
    ExpectedConditions|C
    FluentWait|C
    Actions|C
    Select|C
    JavascriptExecutor|I
    TakesScreenshot|I
    Alert|I
    PageFactory|C
    FindBy|@
    Selenium Manager|TL
    Selenium Grid|SVC
    NoSuchElementException|ERR
    StaleElementReferenceException|ERR
    TimeoutException|ERR`),

  pkg("rest-assured", "REST Assured", "testing", "🔗", "#2D6A5E", "https://rest-assured.io/", "a Java DSL for testing REST APIs",
    ["Requests", "Validation", "Extraction", "Specifications", "Authentication", "Schemas and logging"], `
    RestAssured|C
    RestAssured.baseURI|P
    given|F
    RequestSpecification|I
    RequestSpecification.queryParam|MTH
    RequestSpecification.pathParam|MTH
    RequestSpecification.header|MTH
    RequestSpecification.body|MTH
    RequestSpecification.contentType|MTH
    RequestSpecification.auth|MTH
    RequestSpecification.multiPart|MTH
    RequestSpecification.spec|MTH
    Response|I
    ValidatableResponse|I
    ValidatableResponse.statusCode|MTH
    ValidatableResponse.body|MTH
    ValidatableResponse.time|MTH
    ValidatableResponse.extract|MTH
    JsonPath|C
    RequestSpecBuilder|C
    ResponseSpecBuilder|C
    ContentType|E
    Filter|I
    RequestLoggingFilter|C
    ResponseLoggingFilter|C
    matchesJsonSchemaInClasspath|F
    equalTo|MAT
    hasItem|MAT
    hasSize|MAT`),

  pkg("appium", "Appium", "testing", "📱", "#662D91", "https://appium.io/docs/en/latest/", "mobile app automation for Android and iOS over WebDriver",
    ["Server and drivers", "Capabilities", "Locators", "Gestures", "Contexts", "App management"], `
    appium|CLI
    appium driver install|CLI
    appium plugin install|CLI
    Appium Inspector|TL
    UiAutomator2 driver|PRV
    XCUITest driver|PRV
    Espresso driver|PRV
    AndroidDriver|C
    IOSDriver|C
    UiAutomator2Options|C
    XCUITestOptions|C
    appium:automationName|OPT
    appium:app|OPT
    appium:noReset|OPT
    appium:udid|OPT
    AppiumBy|C
    AppiumBy.accessibilityId|MTH
    AppiumBy.androidUIAutomator|MTH
    AppiumBy.iOSNsPredicateString|MTH
    AppiumBy.iOSClassChain|MTH
    PointerInput|C
    Sequence|C
    getContextHandles|MTH
    context|MTH
    installApp|MTH
    activateApp|MTH
    terminateApp|MTH
    runAppInBackground|MTH`),

  pkg("junit5", "JUnit 5", "testing", "☕", "#25A162", "https://junit.org/junit5/docs/current/user-guide/", "the Java testing framework: Platform, Jupiter and Vintage",
    ["Lifecycle", "Assertions", "Organising tests", "Parameterized tests", "Extensions", "Running tests"], `
    @Test|@
    @BeforeEach|@
    @AfterEach|@
    @BeforeAll|@
    @AfterAll|@
    @DisplayName|@
    @Nested|@
    @Tag|@
    @Disabled|@
    @Timeout|@
    @RepeatedTest|@
    @TempDir|@
    @TestInstance|@
    @ParameterizedTest|@
    @ValueSource|@
    @CsvSource|@
    @MethodSource|@
    @EnumSource|@
    @TestFactory|@
    @ExtendWith|@
    assertEquals|F
    assertTrue|F
    assertThrows|F
    assertAll|F
    assertTimeout|F
    assumeTrue|F
    DynamicTest|C
    ParameterResolver|I
    BeforeEachCallback|I`),

  pkg("pytest", "Pytest", "testing", "🐍", "#0A9EDC", "https://docs.pytest.org/en/stable/", "Python testing with plain asserts, fixtures and plugins",
    ["Writing tests", "Fixtures", "Parametrize", "Markers", "Mocking", "Running and plugins"], `
    pytest.fixture|@
    pytest.mark.parametrize|@
    pytest.mark.skip|@
    pytest.mark.skipif|@
    pytest.mark.xfail|@
    pytest.raises|F
    pytest.approx|F
    pytest.param|F
    pytest.fail|F
    monkeypatch|F
    tmp_path|F
    capsys|F
    caplog|F
    request|F
    conftest.py|M
    pytest-xdist|M
    pytest-cov|M
    pytest-asyncio|M
    pytest-mock|M
    addopts|OPT
    testpaths|OPT
    markers|OPT
    pytest -k|CLI
    pytest -m|CLI
    pytest -x|CLI
    pytest --lf|CLI
    pytest -n auto|CLI`),

  pkg("robot-framework", "Robot Framework", "testing", "🤖", "#00C0B5", "https://robotframework.org/", "keyword-driven acceptance testing and RPA in Python",
    ["Test data syntax", "BuiltIn keywords", "Web testing", "API testing", "Variables", "Running and reports"], `
    *** Settings ***|CON
    *** Variables ***|CON
    *** Test Cases ***|CON
    *** Keywords ***|CON
    [Template]|CON
    [Tags]|CON
    BuiltIn|M
    Collections|M
    String|M
    OperatingSystem|M
    SeleniumLibrary|M
    Browser|M
    RequestsLibrary|M
    Log|F
    Should Be Equal|F
    Should Contain|F
    Set Variable|F
    Set Suite Variable|F
    Wait Until Keyword Succeeds|F
    Run Keyword If|F|d
    Open Browser|F
    Input Text|F
    Click Element|F
    Wait Until Element Is Visible|F
    Page Should Contain|F
    Create Session|F
    GET On Session|F
    POST On Session|F
    robot|CLI
    rebot|CLI
    pabot|CLI`),

  pkg("celery", "Celery", "backend", "🌿", "#37814A", "https://docs.celeryq.dev/en/stable/", "a distributed task queue for Python",
    ["Tasks", "Calling tasks", "Retries", "Workflows", "Periodic tasks", "Workers and routing"], `
    Celery|C
    app.task|@
    shared_task|@
    Task.delay|MTH
    Task.apply_async|MTH
    Task.retry|MTH
    AsyncResult|C
    AsyncResult.get|MTH
    chain|F
    group|F
    chord|F
    signature|F
    crontab|F
    autoretry_for|OPT
    retry_backoff|OPT
    acks_late|OPT
    time_limit|OPT
    soft_time_limit|OPT
    broker_url|OPT
    result_backend|OPT
    beat_schedule|OPT
    task_routes|OPT
    worker_prefetch_multiplier|OPT
    celery worker|CLI
    celery beat|CLI
    celery inspect|CLI
    MaxRetriesExceededError|ERR
    SoftTimeLimitExceeded|ERR`),

  pkg("crewai", "CrewAI", "agentic", "👥", "#EB6658", "https://docs.crewai.com/", "role-based multi-agent crews and event-driven flows",
    ["Agents", "Tasks", "Crews and processes", "Tools", "Flows", "CLI"], `
    Agent|C
    Task|C
    Crew|C
    Process|E
    Crew.kickoff|MTH
    Crew.kickoff_async|MTH
    Crew.kickoff_for_each|MTH
    CrewOutput|C
    TaskOutput|C
    LLM|C
    BaseTool|C
    tool|@
    Flow|C
    start|@
    listen|@
    router|@
    CrewBase|@
    SerperDevTool|C
    ScrapeWebsiteTool|C
    FileReadTool|C
    StringKnowledgeSource|C
    crewai create crew|CLI
    crewai create flow|CLI
    crewai install|CLI
    crewai run|CLI
    crewai test|CLI
    crewai train|CLI`),

  pkg("autogen", "Microsoft AutoGen", "agentic", "🧠", "#1F5FAE", "https://microsoft.github.io/autogen/stable/", "multi-agent applications: AgentChat, Core and Extensions",
    ["Agents", "Teams", "Termination", "Model clients", "Tools and code execution", "Core runtime"], `
    AssistantAgent|C
    UserProxyAgent|C
    CodeExecutorAgent|C
    SocietyOfMindAgent|C
    BaseChatAgent|C
    RoundRobinGroupChat|C
    SelectorGroupChat|C
    Swarm|C
    MagenticOneGroupChat|C
    TextMentionTermination|C
    MaxMessageTermination|C
    TokenUsageTermination|C
    HandoffTermination|C
    TimeoutTermination|C
    Handoff|C
    TaskResult|C
    run|MTH
    run_stream|MTH
    save_state|MTH
    load_state|MTH
    Console|F
    OpenAIChatCompletionClient|C
    AzureOpenAIChatCompletionClient|C
    FunctionTool|C
    DockerCommandLineCodeExecutor|C
    LocalCommandLineCodeExecutor|C
    SingleThreadedAgentRuntime|C
    RoutedAgent|C
    message_handler|@
    autogenstudio ui|CLI`),

  pkg("browser-use", "Browser-Use", "agentic", "🌐", "#3B3A8C", "https://docs.browser-use.com/", "AI agents that control a web browser from a plain-language task",
    ["Agent", "LLMs", "Browser", "Tools and actions", "Output", "Safety"], `
    Agent|C
    Agent.run|MTH
    AgentHistoryList|C
    AgentHistoryList.final_result|MTH
    ActionResult|C
    Tools|C
    BrowserSession|C
    BrowserProfile|C
    ChatOpenAI|C
    ChatAnthropic|C
    ChatGoogle|C
    task|OPT
    llm|OPT
    max_steps|OPT
    use_vision|OPT
    sensitive_data|OPT
    allowed_domains|OPT
    output_model_schema|OPT
    headless|OPT
    user_data_dir|OPT`),

  pkg("applitools", "Applitools", "aitesting", "👁️", "#0F6E9E", "https://applitools.com/docs/", "Visual AI testing with the Eyes SDKs",
    ["Eyes lifecycle", "Check settings", "Match levels", "Runners and grid", "Batches and results", "Configuration"], `
    Eyes|C
    Eyes.open|MTH
    Eyes.check|MTH
    Eyes.close|MTH
    Eyes.closeAsync|MTH
    Eyes.abortAsync|MTH
    Target|C
    Target.window|MTH
    Target.region|MTH
    CheckSettings.fully|MTH
    CheckSettings.ignore|MTH
    CheckSettings.layout|MTH
    MatchLevel|E
    ClassicRunner|C
    VisualGridRunner|C
    Configuration|C
    BatchInfo|C
    RectangleSize|C
    BrowserType|E
    DeviceName|E
    TestResultsSummary|C
    DiffsFoundException|ERR
    APPLITOOLS_API_KEY|ENV
    Ultrafast Grid|SVC`),

  pkg("mabl", "Mabl", "aitesting", "🟢", "#2F7A4F", "https://help.mabl.com/", "low-code, AI-assisted test automation in the cloud",
    ["Authoring", "Reuse and data", "Running tests", "CI/CD", "Insights", "CLI"], `
    mabl Trainer|TL
    Applications|CON
    Environments|CON
    Plans|CON
    Flows|CON
    Variables|CON
    Data tables|CON
    Auto-heal|CON
    JavaScript snippets|CON
    API tests|CON
    Accessibility checks|CON
    Visual change detection|CON
    Branches|CON
    Deployment events|SVC
    mabl Link|SVC
    mabl CLI|TL
    mabl auth activate-key|CLI
    mabl tests run|CLI
    mabl tests run-cloud|CLI
    mabl deployments create|CLI
    mabl environments list|CLI
    mabl applications list|CLI
    mabl branches create|CLI`),

  pkg("testim", "Testim", "aitesting", "🧩", "#8A2F6A", "https://help.testim.io/", "AI-assisted UI test automation with Smart Locators",
    ["Authoring", "Smart Locators", "Reuse", "Running from the CLI", "CI/CD", "Debugging"], `
    Testim Editor|TL
    Smart Locators|CON
    Groups|CON
    Parameters|CON
    Custom actions|CON
    Custom validations|CON
    Test configurations|CON
    Test plans|CON
    Labels|CON
    Branches|CON
    Root cause analysis|CON
    Testim Grid|SVC
    testim|CLI
    --token|OPT
    --project|OPT
    --grid|OPT
    --suite|OPT
    --label|OPT
    --test-id|OPT
    --parallel|OPT
    --base-url|OPT
    --branch|OPT
    --report-file|OPT
    --params-file|OPT`),
];

/** Where each new package is listed in API_CATEGORIES (lib/api-docs.ts). */
export const QA_PLACEMENT = {
  testing: ["playwright-java", "selenium", "rest-assured", "appium", "junit5", "pytest", "robot-framework"],
  aitesting: ["applitools", "mabl", "testim"],
  agentic: ["crewai", "autogen", "browser-use"],
  backend: ["celery"],
};
