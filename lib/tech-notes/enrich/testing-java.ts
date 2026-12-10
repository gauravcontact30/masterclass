import type { EnrichPack } from "./source";

/** Testing & QA, Java tools: Selenium, REST Assured and JUnit 5 (user request 2026-12-10). */
const pack: EnrichPack = {
  selenium: {
    "Selenium architecture and the WebDriver protocol": {
      n: [
        ["The layers", ["Test code → language binding (selenium-java) → W3C WebDriver HTTP/JSON commands → browser driver (chromedriver, geckodriver, msedgedriver, safaridriver) → browser.", "Each command (find element, click) is an HTTP request; the driver returns the result."]],
        ["Selenium Manager", ["Since 4.6, Selenium Manager downloads the right driver (and browser if needed) automatically; no manual driver path.", "Remote runs go through Selenium Grid or a cloud provider with RemoteWebDriver."]],
        ["The suite", ["WebDriver (automation API), Grid (distributed runs), IDE (record and playback browser extension).", "WebDriver BiDi adds two-way events on top of classic WebDriver."]],
      ],
      tip: ["Know that every command is a network round trip: fewer, smarter commands run faster.", "Let Selenium Manager handle drivers unless you need pinned versions.", "Explain the flow with a diagram in interviews."],
      c: [["What one command looks like on the wire", "text", `driver.findElement(By.id("q"))
  → POST /session/{sessionId}/element
    { "using": "css selector", "value": "#q" }
  ← { "value": { "element-6066-11e4-a52e-4f735466cecf": "a1b2c3" } }

element.click()
  → POST /session/{sessionId}/element/a1b2c3/click
  ← { "value": null }`]],
      m: [["What does Selenium Manager do?", ["Records tests", "Finds and downloads the matching browser driver automatically", "Runs tests in parallel", "Generates reports"], 1, "Since Selenium 4.6."]],
      q: [["What is the W3C WebDriver standard and why does it matter?", "A W3C specification for the HTTP protocol between clients and browser drivers; browser vendors implement it, so the same commands behave consistently across browsers and languages.", "mid"]],
    },
    "Setting up Selenium with Java and Maven": {
      n: [
        ["Dependencies", ["org.seleniumhq.selenium:selenium-java plus junit-jupiter (or testng) with test scope.", "Java 11+ required by Selenium 4."]],
        ["First test", ["WebDriver driver = new ChromeDriver(); driver.get(url); ... driver.quit() in a finally or @AfterEach.", "close() closes the current window; quit() ends the session and the driver process."]],
        ["Project layout", ["src/test/java with packages for pages, tests, utils; config via properties files or env vars.", "Run with mvn test (Surefire)."]],
      ],
      tip: ["Always quit() in teardown or drivers leak.", "Keep browser choice and base URL configurable.", "Pin the Selenium version in a Maven property."],
      m: [["What does driver.quit() do that close() doesn't?", ["Nothing", "Ends the whole session and the driver process", "Clears cookies only", "Closes one tab"], 1, "close() only closes the current window."],
        ["Which Java version does Selenium 4 need at minimum?", ["Java 8", "Java 11", "Java 17", "Java 21"], 1, "Selenium 4 requires Java 11+."]],
      q: [["How do you make the browser configurable without changing code?", "Read a system property or env var (e.g. -Dbrowser=firefox) in a driver factory that builds the right driver and options, defaulting to Chrome.", "mid"]],
    },
    "Locators: id, name, CSS, XPath and relative locators": {
      n: [
        ["Locator order of preference", ["id → name → data-test attributes via CSS → other CSS → XPath.", "Generated ids and long absolute XPaths break easily."]],
        ["CSS vs XPath", ["CSS: fast, readable (#id, .class, [data-test='x'], parent > child, :nth-child).", "XPath: can match text (//button[text()='Save'], contains()) and walk up to parents (..), ancestor axes."]],
        ["Relative locators (Selenium 4)", ["RelativeLocator.with(By.tagName(\"input\")).below(By.id(\"email\")), above, toLeftOf, toRightOf, near.", "Useful for forms without good attributes."]],
      ],
      tip: ["Ask developers for data-test attributes.", "Avoid index-based locators like (//div)[7].", "Test locators in DevTools ($$ and $x) before using them."],
      c: [["Locator examples", "java", `driver.findElement(By.id("email"));
driver.findElement(By.name("password"));
driver.findElement(By.cssSelector("[data-test='submit']"));
driver.findElement(By.cssSelector("form#login > button.primary"));
driver.findElement(By.xpath("//button[normalize-space()='Place order']"));
driver.findElement(By.xpath("//td[text()='Ada']/following-sibling::td/button"));

import static org.openqa.selenium.support.locators.RelativeLocator.with;
driver.findElement(with(By.tagName("input")).below(By.id("email")));`]],
      m: [["Which locator can select an element by its visible text?", ["CSS", "XPath", "id", "name"], 1, "CSS can't match text content."]],
      q: [["How would you click the Delete button in the table row for \"Ada\"?", "Use XPath from the cell to its row: //tr[td[normalize-space()='Ada']]//button[normalize-space()='Delete'], or find the row element first and call findElement on it.", "mid"]],
    },
    "Implicit, explicit and fluent waits": {
      n: [
        ["Implicit wait", ["driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5)) makes every findElement poll until found.", "Applies globally; doesn't wait for visibility or clickability."]],
        ["Explicit wait", ["new WebDriverWait(driver, Duration.ofSeconds(10)).until(ExpectedConditions.visibilityOfElementLocated(by)).", "Conditions: elementToBeClickable, textToBe, urlContains, invisibilityOf, numberOfElementsToBe, alertIsPresent."]],
        ["Fluent wait", ["FluentWait sets polling interval and ignored exceptions: .pollingEvery(Duration.ofMillis(250)).ignoring(NoSuchElementException.class).", "Custom conditions as lambdas."]],
      ],
      tip: ["Don't mix implicit and explicit waits: timeouts add up unpredictably.", "Wrap common waits in helper methods.", "Wait for the condition you need (clickable, text), not just presence."],
      m: [["Why avoid mixing implicit and explicit waits?", ["It's illegal", "Wait times can combine unpredictably", "Explicit waits stop working", "It disables Grid"], 1, "Selenium docs warn against it."]],
      q: [["Write a wait for a spinner to disappear before clicking Save.", "new WebDriverWait(driver, Duration.ofSeconds(10)).until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector(\".spinner\"))); then wait for elementToBeClickable(saveButton) and click.", "mid"]],
    },
    "Interactions: click, sendKeys, Select and Actions": {
      n: [
        ["Basics", ["click(), sendKeys(\"text\"), clear(), submit(); getText(), getAttribute/getDomAttribute, isDisplayed/isEnabled/isSelected.", "sendKeys(Keys.ENTER) and Keys.chord(Keys.CONTROL, \"a\")."]],
        ["Dropdowns", ["new Select(element).selectByVisibleText(\"India\"), selectByValue, selectByIndex; getFirstSelectedOption.", "Custom (non-<select>) dropdowns need clicks on the options."]],
        ["Actions", ["new Actions(driver).moveToElement(menu).click(item).perform() for hover menus.", "dragAndDrop(src, target), doubleClick, contextClick, keyDown/keyUp, scrollToElement (Selenium 4)."]],
      ],
      tip: ["Always call perform() at the end of Actions.", "Clear inputs before typing when they have defaults.", "Wait for clickability before clicking."],
      c: [["Dropdown, hover and drag", "java", `new Select(driver.findElement(By.id("country"))).selectByVisibleText("India");

Actions actions = new Actions(driver);
actions.moveToElement(driver.findElement(By.id("products-menu")))
       .click(driver.findElement(By.linkText("Laptops")))
       .perform();

actions.dragAndDrop(driver.findElement(By.id("card-1")), driver.findElement(By.id("done-column"))).perform();
driver.findElement(By.id("search")).sendKeys("selenium", Keys.ENTER);`]],
      m: [["Which class selects from a native <select>?", ["Actions", "Select", "Dropdown", "JavascriptExecutor"], 1, "org.openqa.selenium.support.ui.Select."],
        ["What happens if you build Actions but forget perform()?", ["It runs anyway", "Nothing is executed", "An exception", "Only the first action runs"], 1, "perform() sends the action sequence."]],
      q: [["Select doesn't work on a styled dropdown. Why and what do you do?", "It's not a native <select> but divs/lists; click the dropdown to open it, wait for the option list, then click the option element by text.", "mid"]],
    },
    "Alerts, frames and windows": {
      n: [
        ["Alerts", ["Alert a = wait.until(ExpectedConditions.alertIsPresent()); a.getText(); a.accept() / dismiss() / sendKeys().", "Only native JS alerts; HTML modals are normal elements."]],
        ["Frames", ["driver.switchTo().frame(\"name\" | index | element); elements inside are invisible until you switch.", "switchTo().parentFrame() or defaultContent() to go back; frameToBeAvailableAndSwitchToIt waits and switches."]],
        ["Windows and tabs", ["getWindowHandle() / getWindowHandles(); switchTo().window(handle).", "Selenium 4: driver.switchTo().newWindow(WindowType.TAB)."]],
      ],
      tip: ["Store the original handle before opening new windows.", "Switch back to default content after frame work.", "Close extra windows to keep tests clean."],
      c: [["Frames and a new tab", "java", `WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(By.cssSelector("iframe#payment")));
driver.findElement(By.name("cardnumber")).sendKeys("4242424242424242");
driver.switchTo().defaultContent();

String original = driver.getWindowHandle();
driver.findElement(By.linkText("Terms")).click();          // opens a new tab
wait.until(ExpectedConditions.numberOfWindowsToBe(2));
for (String h : driver.getWindowHandles()) if (!h.equals(original)) driver.switchTo().window(h);
// ... assertions on the terms page
driver.close();
driver.switchTo().window(original);`]],
      m: [["How do you return to the main page after working in an iframe?", ["driver.back()", "driver.switchTo().defaultContent()", "driver.refresh()", "driver.quit()"], 1, "defaultContent goes to the top document."]],
      q: [["How do you handle a link that opens a new tab?", "Save the current handle, click, wait for the window count to increase, switch to the handle that differs, do the checks, close it and switch back.", "basic"]],
    },
    "JavascriptExecutor and scrolling": {
      n: [
        ["Running JS", ["((JavascriptExecutor) driver).executeScript(\"return document.title\") returns values (strings, numbers, elements, lists).", "Pass elements as arguments: executeScript(\"arguments[0].scrollIntoView({block:'center'})\", el)."]],
        ["Scrolling", ["Selenium 4 Actions.scrollToElement(el) and scrollByAmount are native options; JS scrollIntoView still common.", "Infinite scroll: scroll, wait for more items, repeat until none load."]],
        ["When not to use it", ["JS clicks bypass visibility and overlay checks, hiding real bugs users would hit.", "Use for reading state, scrolling and test setup, not to force interactions."]],
      ],
      tip: ["Prefer native actions; fall back to JS with a comment explaining why.", "executeAsyncScript for async browser APIs.", "Return values instead of logging in the page."],
      c: [["Useful scripts", "java", `JavascriptExecutor js = (JavascriptExecutor) driver;
js.executeScript("arguments[0].scrollIntoView({block: 'center'});", element);
Long height = (Long) js.executeScript("return document.body.scrollHeight;");
String ready = (String) js.executeScript("return document.readyState;");

// Selenium 4 native scrolling
new Actions(driver).scrollToElement(footer).perform();`]],
      m: [["Why are JS clicks risky in tests?", ["They're slow", "They bypass checks that a real user could click the element", "They don't work in Chrome", "They close the browser"], 1, "Covered or hidden elements still get clicked."],
        ["How do you pass an element into executeScript?", ["By id string only", "As an argument, referenced as arguments[0]", "Through cookies", "You can't"], 1, "Elements serialize to DOM nodes."]],
      q: [["How do you test an infinite-scroll list loads more items?", "Count items, scroll to the last one (Actions.scrollToElement or JS), wait until the count increases, and repeat until a stop condition or no new items load.", "mid"]],
    },
    "Page Object Model and Page Factory": {
      n: [
        ["Page objects", ["A class per page/component with private locators and public methods named after user intent (login, search).", "Methods return the next page object for fluent flows."]],
        ["Page Factory", ["@FindBy(id = \"email\") WebElement email; PageFactory.initElements(driver, this) creates lazy proxies.", "Many teams prefer plain By locators to avoid stale proxies and hidden lookups."]],
        ["Layers", ["Tests → page objects → helpers (waits, driver factory); keep assertions in tests.", "Components (header, table) as reusable classes inside pages."]],
      ],
      tip: ["No assertions or test data inside page objects.", "Use composition for shared components.", "Keep locators private."],
      c: [["A page object with By locators", "java", `public class LoginPage {
  private final WebDriver driver;
  private final WebDriverWait wait;
  private final By email = By.id("email");
  private final By password = By.id("password");
  private final By submit = By.cssSelector("[data-test=sign-in]");

  public LoginPage(WebDriver driver) {
    this.driver = driver;
    this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
  }

  public DashboardPage loginAs(String user, String pass) {
    wait.until(ExpectedConditions.visibilityOfElementLocated(email)).sendKeys(user);
    driver.findElement(password).sendKeys(pass);
    driver.findElement(submit).click();
    return new DashboardPage(driver);
  }
}`]],
      m: [["Where should assertions usually live in POM?", ["Page objects", "Tests", "Locator files", "Driver factory"], 1, "Page objects act; tests verify."],
        ["What does PageFactory.initElements do?", ["Opens the page", "Initialises @FindBy fields as lazy element proxies", "Runs tests", "Creates the driver"], 1, "Elements are found on use."]],
      q: [["Why might a team drop Page Factory?", "Its lazy proxies can go stale after re-renders, @CacheLookup adds stale risks, lookups are hidden, and it's not actively evolved; plain By fields with explicit waits are simpler and clearer.", "senior"]],
    },
    "TestNG or JUnit 5 with Selenium": {
      n: [
        ["TestNG", ["@Test(groups, priority, dependsOnMethods, dataProvider), @BeforeMethod/@AfterMethod, testng.xml suites with parallel=\"methods\" thread-count.", "Soft assertions (SoftAssert) and listeners (ITestListener) for screenshots."]],
        ["JUnit 5", ["@Tag, @ParameterizedTest, @Nested, extensions (TestWatcher, ParameterResolver) and junit-platform.properties for parallel runs.", "Native support in Maven Surefire, Gradle and IDEs."]],
        ["Choosing", ["TestNG: suites in XML and dependencies are convenient for UI test teams.", "JUnit 5: modern, extension-based, standard in Java projects; both work well."]],
      ],
      tip: ["Use listeners/extensions to capture screenshots on failure.", "Avoid test dependencies; they make failures cascade.", "Choose one framework per project."],
      c: [["Parallel TestNG suite", "xml", `<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="Regression" parallel="methods" thread-count="4">
  <listeners>
    <listener class-name="com.acme.listeners.ScreenshotOnFailure"/>
  </listeners>
  <test name="Chrome">
    <parameter name="browser" value="chrome"/>
    <groups><run><include name="smoke"/></run></groups>
    <classes>
      <class name="com.acme.tests.LoginTests"/>
      <class name="com.acme.tests.CheckoutTests"/>
    </classes>
  </test>
</suite>`]],
      m: [["Which TestNG feature feeds many data rows to one test?", ["@Factory", "@DataProvider", "@Listeners", "groups"], 1, "Data providers return Object[][]."],
        ["In JUnit 5, what replaces TestNG groups?", ["@Nested", "@Tag", "@Order", "@DisplayName"], 1, "Tags filter runs."]],
      q: [["How do you take a screenshot automatically when a TestNG test fails?", "Implement ITestListener.onTestFailure, get the driver for that test (e.g. from a ThreadLocal), save TakesScreenshot output and attach it to the report; register the listener in testng.xml or @Listeners.", "mid"]],
    },
    "Data-driven testing": {
      n: [
        ["Sources", ["TestNG @DataProvider or JUnit @CsvSource/@CsvFileSource/@MethodSource.", "External: CSV, JSON (Jackson), Excel via Apache POI, or a database."]],
        ["Design", ["Each row = inputs + expected result + a readable name.", "Keep data outside code so testers can add cases."]],
        ["Pitfalls", ["Huge data sets make UI suites slow: push most combinations down to API or unit tests.", "Make rows independent; generate unique values where needed."]],
      ],
      tip: ["Name each case in reports.", "Validate data files in CI (schema).", "Use UI data-driven tests for a few representative cases."],
      c: [["TestNG DataProvider from CSV", "java", `@DataProvider(name = "logins", parallel = true)
public Object[][] logins() throws IOException {
  return Files.readAllLines(Path.of("src/test/resources/logins.csv")).stream()
      .skip(1)                                   // header
      .map(line -> line.split(","))
      .toArray(Object[][]::new);
}

@Test(dataProvider = "logins")
public void login(String email, String password, String expected) {
  new LoginPage(driver()).loginAs(email, password);
  assertEquals(new Banner(driver()).message(), expected);
}`]],
      m: [["Which library reads Excel files in Java?", ["Jackson", "Apache POI", "Gson", "Log4j"], 1, "POI handles .xls/.xlsx."],
        ["Why push many data combinations to API or unit tests?", ["UI can't read data", "UI tests are slow; lower levels test combinations cheaply", "Data providers are deprecated", "To avoid assertions"], 1, "Test pyramid thinking."]],
      q: [["How would you test a form's 30 validation rules?", "Cover the rules with unit or API tests using parameterized data; in UI, data-drive a few representative cases to verify messages display correctly.", "senior"]],
    },
    "ThreadLocal drivers and parallel safety": {
      n: [
        ["The problem", ["A static WebDriver shared by parallel tests means tests drive each other's browser.", "Shared mutable state (page objects, data) also leaks between threads."]],
        ["ThreadLocal pattern", ["private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>(); set in @BeforeMethod, get in tests, quit and remove() in @AfterMethod.", "Each thread gets its own browser."]],
        ["Beyond drivers", ["Unique test data per test (generated emails), independent accounts, no order dependencies.", "Grid or cloud capacity must match thread count."]],
      ],
      tip: ["Always call ThreadLocal.remove() to avoid leaks in thread pools.", "Pass the driver into page objects rather than using globals.", "Start with a few threads and increase gradually."],
      c: [["A thread-safe driver manager", "java", `public final class DriverManager {
  private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();

  public static WebDriver get() { return DRIVER.get(); }

  public static void start(String browser) {
    WebDriver d = switch (browser) {
      case "firefox" -> new FirefoxDriver();
      default -> new ChromeDriver(new ChromeOptions().addArguments("--headless=new"));
    };
    DRIVER.set(d);
  }

  public static void stop() {
    WebDriver d = DRIVER.get();
    if (d != null) d.quit();
    DRIVER.remove();
  }
}`]],
      m: [["Why call ThreadLocal.remove() after quitting the driver?", ["It's required by Selenium", "Pooled threads would otherwise keep a stale driver reference", "To speed up tests", "To clear cookies"], 1, "Thread pools reuse threads."],
        ["What breaks when parallel tests share a static driver?", ["Nothing", "Tests send commands to the same browser and interfere", "Only reports", "Only screenshots"], 1, "Each test needs its own session."]],
      q: [["Besides the driver, what else must be isolated for parallel UI tests?", "Test data and accounts, files (downloads), page object instances, any static state and external resources like shared carts; tests must not depend on execution order.", "senior"]],
    },
    "StaleElementReferenceException and flaky tests": {
      n: [
        ["Why it happens", ["You hold a reference to an element, then the DOM re-renders (React update, navigation, AJAX), so that node no longer exists.", "Common after filtering lists, saving forms or page refreshes."]],
        ["Fixes", ["Re-find the element right before using it; store By locators, not WebElements.", "Wait for the change to finish (stalenessOf(oldElement), then visibility of the new one); retry wrapper as last resort."]],
        ["Other flakiness sources", ["Timing, animations, shared data, environment instability, test order, third-party scripts.", "Collect screenshots, logs and timings to find patterns."]],
      ],
      tip: ["Keep element lookups close to their use.", "Use ExpectedConditions.refreshed for repeated checks.", "Track flaky tests and fix root causes rather than adding retries."],
      c: [["Waiting for a re-render", "java", `WebElement firstRow = driver.findElement(By.cssSelector("tbody tr"));
driver.findElement(By.id("sort-by-name")).click();

WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
wait.until(ExpectedConditions.stalenessOf(firstRow));            // old DOM replaced
String name = wait.until(ExpectedConditions.visibilityOfElementLocated(
    By.cssSelector("tbody tr:first-child td.name"))).getText();`]],
      m: [["What is the best fix for StaleElementReferenceException?", ["Thread.sleep", "Re-locate the element after the DOM changes", "Use XPath", "Catch and ignore it"], 1, "References die with re-renders."]],
      q: [["How do you systematically reduce flaky Selenium tests?", "Measure flaky rates, read failure artifacts, replace sleeps with condition waits, re-locate elements after updates, isolate data, stabilise environments, quarantine and fix the worst offenders first.", "senior"]],
    },
    "Selenium Grid 4 and parallel execution": {
      n: [
        ["Modes", ["Standalone: one process with everything (java -jar selenium-server.jar standalone).", "Hub and node: one hub routes sessions to nodes; distributed: router, distributor, session map, queue as separate services for scale."]],
        ["Using it", ["new RemoteWebDriver(new URL(\"http://grid:4444\"), new ChromeOptions()).", "The Grid UI at :4444 shows nodes, slots and sessions; docker-selenium images make nodes easy."]],
        ["Scaling", ["Each node offers slots per browser; queue waits when full.", "Kubernetes with KEDA autoscaling or cloud providers for large matrices."]],
      ],
      tip: ["Use the official docker-selenium images.", "Set session timeouts so stuck sessions free slots.", "Record video on nodes when debugging CI failures."],
      c: [["Grid with Docker Compose and a remote driver", "yaml", `services:
  selenium-hub:
    image: selenium/hub:4.27
    ports: ["4444:4444"]
  chrome:
    image: selenium/node-chrome:4.27
    shm_size: 2gb
    environment:
      - SE_EVENT_BUS_HOST=selenium-hub
      - SE_NODE_MAX_SESSIONS=4
    depends_on: [selenium-hub]
# Java: new RemoteWebDriver(new URL("http://localhost:4444"), new ChromeOptions());`]],
      m: [["Which class connects a test to a Grid?", ["ChromeDriver", "RemoteWebDriver", "GridDriver", "HubDriver"], 1, "It talks to the Grid URL."],
        ["What happens when all node slots are busy?", ["Tests fail immediately", "New session requests wait in the queue", "The hub crashes", "Sessions share browsers"], 1, "The session queue holds requests."]],
      q: [["When is Selenium Grid worth setting up?", "When you need many parallel sessions, several browsers/OS combinations, or a shared execution environment for CI; for a small suite on one browser, local headless runs are enough.", "mid"]],
    },
    "Browser options, headless and capabilities": {
      n: [
        ["Options classes", ["ChromeOptions, FirefoxOptions, EdgeOptions, SafariOptions extend capabilities.", "addArguments(\"--headless=new\", \"--window-size=1920,1080\"), setExperimentalOption(\"prefs\", map) for downloads."]],
        ["Capabilities", ["browserName, browserVersion, platformName, acceptInsecureCerts, pageLoadStrategy (normal, eager, none).", "Vendor capabilities (\"bstack:options\", \"sauce:options\") for clouds."]],
        ["Headless", ["--headless=new in modern Chrome behaves like headed Chrome.", "Set a window size: the default headless viewport is small."]],
      ],
      tip: ["Always set window size in headless mode.", "Use eager page load strategy for heavy pages if safe.", "Keep options in a driver factory."],
      c: [["Chrome options for CI", "java", `ChromeOptions options = new ChromeOptions();
options.addArguments("--headless=new", "--window-size=1920,1080", "--disable-gpu");
options.setAcceptInsecureCerts(true);
options.setPageLoadStrategy(PageLoadStrategy.EAGER);
options.setExperimentalOption("prefs", Map.of(
    "download.default_directory", System.getProperty("user.dir") + "/downloads"));
WebDriver driver = new ChromeDriver(options);`]],
      m: [["Why set --window-size in headless mode?", ["It's required", "The default headless viewport is small and can hide elements or trigger mobile layouts", "It speeds tests", "To enable downloads"], 1, "Responsive layouts change."],
        ["What does pageLoadStrategy eager wait for?", ["All images", "DOMContentLoaded", "Nothing", "Network idle"], 1, "It returns once the DOM is ready."]],
      q: [["Tests pass headed but fail headless. What do you check?", "Window size and responsive layout, timing differences, missing fonts, downloads and file dialogs, user-agent based behaviour; take screenshots in headless runs to compare.", "mid"]],
    },
    "Selenium with Jenkins and GitHub Actions": {
      n: [
        ["Running in CI", ["Headless browsers on the agent, or tests pointed at a Grid/cloud via RemoteWebDriver.", "Pass config via env vars (BASE_URL, BROWSER, GRID_URL)."]],
        ["Artifacts", ["Publish JUnit/TestNG XML (Surefire reports), Allure results, screenshots and logs.", "Keep artifacts for failed runs."]],
        ["Pipelines", ["Smoke on every PR, full regression nightly or before release.", "Parallelise with Maven Surefire forks or TestNG threads matched to Grid capacity."]],
      ],
      tip: ["Use the same browser versions locally and in CI (Docker).", "Fail the build on test failures but show the report.", "Retry only infrastructure errors, not assertions."],
      c: [["GitHub Actions job", "yaml", `jobs:
  ui-tests:
    runs-on: ubuntu-latest
    services:
      selenium:
        image: selenium/standalone-chrome:4.27
        ports: ["4444:4444"]
        options: --shm-size=2gb
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: 21, cache: maven }
      - run: mvn -B test -Dgroups=smoke -DgridUrl=http://localhost:4444 -DbaseUrl=\${{ vars.STAGING_URL }}
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: reports, path: target/surefire-reports }`]],
      m: [["What should CI keep after a failed UI run?", ["Nothing", "Reports, screenshots and logs as artifacts", "Only the console", "The browser binary"], 1, "Evidence speeds debugging."],
        ["How do you point CI tests at a Grid?", ["Hard-code localhost", "Pass the Grid URL by env var/system property to RemoteWebDriver", "Install Chrome manually", "Use Selenium IDE"], 1, "Configuration stays outside code."]],
      q: [["Tests pass locally but fail in CI. How do you investigate?", "Compare environments (browser versions, headless size, data, timezones, network), read screenshots and logs from CI artifacts, run the CI Docker image locally, and look for timing assumptions.", "senior"]],
    },
    "Selenium 4 features: BiDi and CDP": {
      n: [
        ["What's new in Selenium 4", ["W3C WebDriver by default, relative locators, new window/tab API, element screenshots, Actions scroll, Selenium Manager.", "Grid 4 rewritten with Docker and Kubernetes support."]],
        ["Chrome DevTools Protocol", ["((HasDevTools) driver).getDevTools() for Chromium: network interception, console logs, emulation (geolocation, network conditions).", "Chromium-only and tied to browser versions."]],
        ["WebDriver BiDi", ["A cross-browser, standard bidirectional protocol: console and JS error events, network interception, script evaluation.", "Selenium is moving features from CDP to BiDi."]],
      ],
      tip: ["Prefer BiDi APIs where available for cross-browser support.", "Pin browser versions when using CDP.", "Capture console errors to catch silent JS failures."],
      c: [["Listening to console errors (BiDi)", "java", `FirefoxOptions options = new FirefoxOptions();
options.setCapability("webSocketUrl", true);        // enable BiDi
WebDriver driver = new FirefoxDriver(options);

try (LogInspector logs = new LogInspector(driver)) {
  List<String> errors = new CopyOnWriteArrayList<>();
  logs.onJavaScriptException(e -> errors.add(e.getText()));
  driver.get("https://staging.example.com");
  assertTrue(errors.isEmpty(), "JS errors: " + errors);
}`]],
      m: [["Which protocol is cross-browser and standardised?", ["CDP", "WebDriver BiDi", "JSON Wire", "RDP"], 1, "CDP is Chromium-specific."],
        ["Which Selenium 4 API opens a new tab?", ["driver.newTab()", "driver.switchTo().newWindow(WindowType.TAB)", "Actions.openTab()", "js.open()"], 1, "Part of the new window API."]],
      q: [["How would you fail a test when the page logs a JavaScript error?", "Subscribe to console/JS exception events via BiDi (LogInspector) or CDP before navigating, collect errors during the test and assert the list is empty at the end.", "senior"]],
    },
    "Screenshots, logs and reporting": {
      n: [
        ["Screenshots", ["((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE / BYTES); element.getScreenshotAs for one element.", "Take them in failure hooks (TestWatcher, ITestListener)."]],
        ["Logs", ["Browser console via BiDi/CDP; test logs with SLF4J/Logback including step names and data.", "Network HAR files from proxies when debugging APIs."]],
        ["Reports", ["Allure: steps (@Step), attachments, history and trends; ExtentReports also common.", "A failure report should include the step, expected vs actual, screenshot, URL, browser, logs."]],
      ],
      tip: ["Attach the page URL and source on failure.", "Use @Step annotations so reports read like scenarios.", "Keep report history to spot flaky trends."],
      c: [["Allure attachment on failure (JUnit 5)", "java", `public class ScreenshotOnFailure implements TestWatcher {
  @Override
  public void testFailed(ExtensionContext ctx, Throwable cause) {
    WebDriver driver = DriverManager.get();
    if (driver == null) return;
    Allure.addAttachment("Screenshot", "image/png",
        new ByteArrayInputStream(((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES)), "png");
    Allure.addAttachment("URL", driver.getCurrentUrl());
    Allure.addAttachment("Page source", "text/html", driver.getPageSource(), "html");
  }
}
// @ExtendWith(ScreenshotOnFailure.class) on test classes`]],
      m: [["Which interface takes a screenshot?", ["WebElement", "TakesScreenshot", "Screenshotter", "Actions"], 1, "Cast the driver to TakesScreenshot."],
        ["What does Allure's @Step annotation give?", ["Retries", "Named steps in the report", "Parallel runs", "Locators"], 1, "Reports read as scenarios."]],
      q: [["What makes a test report useful for developers?", "Clear test and step names, expected vs actual, screenshot and URL at failure, relevant logs (console, network), environment details and a history showing whether it's new or flaky.", "mid"]],
    },
    "Cookies, sessions and login shortcuts": {
      n: [
        ["Cookie API", ["driver.manage().getCookies(), getCookieNamed(\"session\"), addCookie(new Cookie(name, value)), deleteAllCookies().", "You must be on the cookie's domain before addCookie."]],
        ["Login shortcuts", ["Log in once via API or UI, store the session cookie or token, inject it for other tests.", "Local storage tokens: set via JavaScript then refresh."]],
        ["Keep one real login test", ["Shortcuts skip the login UI, so keep dedicated tests for the login page itself."]],
      ],
      tip: ["Navigate to a lightweight page on the domain before adding cookies.", "Refresh after injecting a session.", "Don't share one session across parallel tests if the app limits sessions."],
      c: [["Injecting a session cookie", "java", `String token = ApiClient.login("ada@test.dev", "secret");   // REST call

driver.get(baseUrl + "/favicon.ico");                          // be on the domain first
driver.manage().addCookie(new Cookie.Builder("session", token)
    .path("/").isHttpOnly(true).isSecure(true).build());
driver.get(baseUrl + "/dashboard");
assertTrue(driver.findElement(By.cssSelector("[data-test=user-menu]")).isDisplayed());`]],
      m: [["What must you do before addCookie?", ["Clear cache", "Open a page on the cookie's domain", "Restart the browser", "Use JavaScript"], 1, "Cookies belong to the current domain."],
        ["Why keep a real UI login test when using shortcuts?", ["It's faster", "Shortcuts don't test the login page itself", "Cookies expire", "Grid needs it"], 1, "Coverage of the login flow stays."]],
      q: [["How do you speed up 200 tests that all need a logged-in user?", "Get a session via API once per test (or per worker), inject the cookie or token instead of using the UI login, and keep a few dedicated login UI tests.", "mid"]],
    },
    "File upload and download": {
      n: [
        ["Upload", ["driver.findElement(By.cssSelector(\"input[type=file]\")).sendKeys(absolutePath) — no OS dialog.", "On a Grid, setFileDetector(new LocalFileDetector()) uploads the file from the test machine to the node."]],
        ["Hidden inputs", ["Styled upload buttons hide the input; make it visible with JS or send keys to it directly if allowed."]],
        ["Download", ["Set the download directory in browser prefs; wait until the file appears and is complete (no .crdownload).", "Alternatively, read the link's href and download with an HTTP client to verify contents."]],
      ],
      tip: ["Use absolute paths for uploads.", "Clean the download folder per test.", "Verify file contents, not just existence."],
      c: [["Upload and wait for a download", "java", `// Upload (works on Grid with LocalFileDetector)
((RemoteWebDriver) driver).setFileDetector(new LocalFileDetector());
driver.findElement(By.cssSelector("input[type=file]"))
      .sendKeys(Path.of("src/test/resources/avatar.png").toAbsolutePath().toString());

// Download
driver.findElement(By.linkText("Export CSV")).click();
Path file = downloads.resolve("report.csv");
new FluentWait<>(file).withTimeout(Duration.ofSeconds(20)).pollingEvery(Duration.ofMillis(300))
    .until(f -> Files.exists(f) && !Files.exists(Path.of(f + ".crdownload")));
assertTrue(Files.readString(file).startsWith("id,name,total"));`]],
      m: [["How do you upload a file without the OS dialog?", ["Robot class", "sendKeys the absolute path to the file input", "JavaScript click", "AutoIt only"], 1, "WebDriver sets the input's value."],
        ["What uploads a local file to a remote Grid node?", ["LocalFileDetector", "FileUploader", "Selenium Manager", "Capabilities"], 0, "It transfers the file to the node."]],
      q: [["How do you verify a downloaded report in a remote/cloud browser where you can't read the disk?", "Read the download link URL and fetch it with an HTTP client using the session cookie, then check status, headers and contents; or use the provider's download API.", "senior"]],
    },
    "Selenium interview questions": {
      n: [
        ["Fundamentals", ["WebDriver architecture, locators and their order, waits (implicit, explicit, fluent), common exceptions (NoSuchElement, StaleElementReference, ElementClickIntercepted, Timeout).", "Frames, windows, alerts, Actions, JavascriptExecutor."]],
        ["Framework design", ["POM, driver factory with ThreadLocal, config management, data-driven tests, reporting, CI and Grid.", "Explain why each part exists."]],
        ["Practical", ["Write a small test live: open a page, search, assert results with explicit waits.", "Describe a flaky test you fixed and how."]],
      ],
      tip: ["Draw your framework layers.", "Know Selenium 4 changes.", "Be ready to compare with Playwright and Cypress."],
      c: [["A typical framework layout", "text", `src/test/java/com/acme/
  core/      DriverManager (ThreadLocal), DriverFactory, Config (env/system props)
  pages/     LoginPage, DashboardPage, components/HeaderBar
  tests/     LoginTests, CheckoutTests     (@Tag("smoke"), @Tag("regression"))
  data/      TestDataBuilder, ApiClient (seed data via REST)
  listeners/ ScreenshotOnFailure, RetryOnInfraError
src/test/resources/  config.properties, testdata/*.csv, junit-platform.properties
CI: mvn test -Dgroups=smoke -Dbrowser=chrome -DgridUrl=...  → Allure report`]],
      m: [["Which exception means another element would receive the click?", ["NoSuchElementException", "ElementClickInterceptedException", "TimeoutException", "InvalidSelectorException"], 1, "Often an overlay or spinner."],
        ["Which wait lets you set polling interval and ignored exceptions?", ["Implicit", "FluentWait", "Thread.sleep", "pageLoadTimeout"], 1, "WebDriverWait extends FluentWait."]],
      q: [["How do you handle ElementClickInterceptedException?", "Find what covers the element (spinner, cookie banner, sticky header) from the error and screenshot, wait for it to disappear or close it, scroll the element into view, then click; avoid forcing JS clicks.", "mid"]],
    },
  },
  "rest-assured": {
    "Given / When / Then syntax": {
      n: [
        ["The three parts", ["given(): request spec — base URI, headers, params, auth, body.", "when(): the HTTP call — get, post, put, patch, delete with a path.", "then(): response validation — status, headers, body matchers; extract() pulls values."]],
        ["Fluent and readable", ["Static imports from io.restassured.RestAssured.* and org.hamcrest.Matchers.* keep tests short.", "Chains read like scenarios that non-developers can follow."]],
        ["Logging", ["given().log().all() and then().log().ifValidationFails() for debugging."]],
      ],
      tip: ["Keep one behaviour per test.", "Set baseURI once in setup.", "Log only on failure in CI."],
      c: [["A complete test", "java", `import static io.restassured.RestAssured.*;
import static org.hamcrest.Matchers.*;

@Test
void getsAUser() {
  given()
      .baseUri("https://api.example.com")
      .header("Accept", "application/json")
      .pathParam("id", 42)
  .when()
      .get("/users/{id}")
  .then()
      .statusCode(200)
      .body("id", equalTo(42))
      .body("email", endsWith("@example.com"))
      .time(lessThan(2000L));
}`]],
      m: [["Which part sends the HTTP request?", ["given()", "when()", "then()", "extract()"], 1, "when() performs the call."]],
      q: [["How do you get a value out of a response for the next request?", "End the chain with .extract().path(\"id\") (or .extract().response()/jsonPath()) and use the value in the next given().", "basic"]],
    },
    "Setup with Maven and JUnit or TestNG": {
      n: [
        ["Dependencies", ["io.rest-assured:rest-assured (test scope) plus junit-jupiter or testng; json-schema-validator for schema checks; jackson-databind for POJOs.", "Hamcrest comes with REST Assured."]],
        ["Base configuration", ["RestAssured.baseURI, basePath, port in @BeforeAll; or a RequestSpecification.", "Read the environment URL from a property: -Dapi.url=..."]],
        ["Structure", ["Packages: specs, clients (endpoint wrappers), models (POJOs), tests, data builders.", "Run with mvn test; tag tests for smoke/regression."]],
      ],
      tip: ["Never hard-code environments in tests.", "Use a client layer so tests don't repeat paths.", "Keep secrets in environment variables."],
      c: [["pom.xml essentials", "xml", `<dependencies>
  <dependency>
    <groupId>io.rest-assured</groupId>
    <artifactId>rest-assured</artifactId>
    <version>5.5.0</version>
    <scope>test</scope>
  </dependency>
  <dependency>
    <groupId>io.rest-assured</groupId>
    <artifactId>json-schema-validator</artifactId>
    <version>5.5.0</version>
    <scope>test</scope>
  </dependency>
  <dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter</artifactId>
    <version>5.11.3</version>
    <scope>test</scope>
  </dependency>
</dependencies>`]],
      m: [["Which matcher library comes with REST Assured?", ["AssertJ", "Hamcrest", "Truth", "Mockito"], 1, "Matchers like equalTo, hasItems."],
        ["Where should the base URL come from?", ["Hard-coded in each test", "Configuration such as a system property or env var", "The response", "A POJO"], 1, "Tests run against many environments."]],
      q: [["How would you structure a REST Assured project for 200 endpoints?", "Shared specs for base URI/auth/logging, a client class per resource wrapping calls, POJOs for bodies, data builders, tests grouped by resource with tags, and config per environment.", "senior"]],
    },
    "Request specification: params, headers, cookies, body": {
      n: [
        ["Parameters", ["pathParam(\"id\", 42) fills /users/{id}; queryParam(\"page\", 2) adds ?page=2; formParam for form posts.", "params() sends query params for GET, form params for POST."]],
        ["Headers and cookies", ["header(\"X-Trace\", id), headers(map), contentType(ContentType.JSON), accept(ContentType.JSON).", "cookie(\"session\", value) and cookies(map)."]],
        ["Body", ["body(String), body(Map), body(POJO), body(File).", "Content type decides serialisation."]],
      ],
      tip: ["Use pathParam for ids instead of string concatenation.", "Set contentType for JSON bodies explicitly.", "Use maps or POJOs, not hand-written JSON strings."],
      c: [["Building a request", "java", `given()
    .contentType(ContentType.JSON)
    .accept(ContentType.JSON)
    .header("X-Request-Id", UUID.randomUUID().toString())
    .cookie("locale", "en-GB")
    .pathParam("orgId", "acme")
    .queryParam("dryRun", true)
    .body(Map.of("name", "Ada", "role", "admin"))
.when()
    .post("/orgs/{orgId}/members")
.then()
    .statusCode(201);`]],
      m: [["/users/{id} — which method fills {id}?", ["queryParam", "pathParam", "formParam", "header"], 1, "Path params replace placeholders."],
        ["What does queryParam(\"page\", 2) produce?", ["/page/2", "?page=2", "A header", "A form field"], 1, "Query string parameters."]],
      q: [["Why prefer a POJO or Map over a JSON string body?", "It avoids syntax mistakes and escaping, is type-checked, easy to vary per test via builders, and serialised consistently by Jackson/Gson.", "basic"]],
    },
    "POJOs, serialisation and deserialisation": {
      n: [
        ["Serialisation", ["body(new CreateUser(\"Ada\", \"admin\")) with contentType JSON; Jackson (or Gson) on the classpath converts it.", "Records (Java 16+) make concise request models."]],
        ["Deserialisation", ["User u = ... .extract().as(User.class); lists with as(new TypeRef<List<User>>() {}).", "@JsonIgnoreProperties(ignoreUnknown = true) so new fields don't break tests."]],
        ["Builders", ["Test data builders (or Lombok @Builder) create valid defaults and vary one field per test."]],
      ],
      tip: ["Ignore unknown fields in response models.", "Use separate request and response models.", "Assert on typed fields with AssertJ after deserialising."],
      c: [["Records in and out", "java", `public record CreateUser(String name, String role) {}

@JsonIgnoreProperties(ignoreUnknown = true)
public record User(long id, String name, String role, Instant createdAt) {}

User created = given().contentType(ContentType.JSON)
    .body(new CreateUser("Ada", "admin"))
  .when().post("/users")
  .then().statusCode(201)
  .extract().as(User.class);

assertThat(created.role()).isEqualTo("admin");

List<User> users = get("/users").then().extract().as(new TypeRef<List<User>>() {});`]],
      m: [["How do you deserialise a JSON array into List<User>?", ["as(List.class)", "as(new TypeRef<List<User>>() {})", "jsonPath().getUsers()", "body(List.class)"], 1, "TypeRef keeps the generic type."],
        ["Why add @JsonIgnoreProperties(ignoreUnknown = true)?", ["Speed", "New response fields won't fail deserialisation", "To hide fields", "It's required for records"], 1, "APIs add fields over time."]],
      q: [["Separate request and response models: why?", "Requests and responses differ (ids, timestamps, computed fields); separate models keep each accurate, avoid sending server-owned fields, and make contracts explicit.", "mid"]],
    },
    "Authentication: basic, bearer and OAuth 2.0": {
      n: [
        ["Basic", ["auth().basic(u, p) sends credentials after a 401 challenge; auth().preemptive().basic(u, p) sends them on the first request.", "Many APIs don't challenge, so preemptive is usually needed."]],
        ["Bearer tokens", ["header(\"Authorization\", \"Bearer \" + token) or auth().oauth2(token).", "Fetch the token once (client credentials or login endpoint) and cache it until expiry."]],
        ["Negative tests", ["Missing token → 401; wrong role → 403; expired token → 401 with a clear error.", "Tokens of user A must not access user B's resources."]],
      ],
      tip: ["Put auth in a shared RequestSpecification.", "Cache tokens per role per run.", "Test authorisation (403) as carefully as authentication."],
      c: [["Client credentials token and reuse", "java", `static String token;

@BeforeAll
static void getToken() {
  token = given()
      .formParam("grant_type", "client_credentials")
      .formParam("client_id", System.getenv("CLIENT_ID"))
      .formParam("client_secret", System.getenv("CLIENT_SECRET"))
    .when().post("https://auth.example.com/oauth/token")
    .then().statusCode(200)
    .extract().path("access_token");
}

@Test void listsInvoices() {
  given().auth().oauth2(token).when().get("/invoices").then().statusCode(200);
}

@Test void rejectsMissingToken() {
  when().get("/invoices").then().statusCode(401);
}`]],
      m: [["Why use preemptive basic auth?", ["It's more secure", "Many APIs don't send a 401 challenge, so credentials must go on the first request", "It's faster to type", "Required for OAuth"], 1, "Challenged auth waits for a 401 first."],
        ["Which status means authenticated but not allowed?", ["401", "403", "404", "400"], 1, "403 Forbidden."]],
      q: [["How do you test that users can't read other users' data?", "Create resources as user A, then request them with user B's token and expect 403/404; repeat for list endpoints to ensure filtering, and for updates and deletes.", "senior"]],
    },
    "Multipart uploads and files": {
      n: [
        ["Sending files", ["multiPart(\"file\", new File(path)) or multiPart(\"file\", \"name.png\", bytes, \"image/png\").", "Add text parts: multiPart(\"description\", \"Avatar\"); content type multipart/form-data is set automatically."]],
        ["Validating", ["Assert 201 and returned metadata (size, type, URL); download it and compare bytes or checksum.", "Negative cases: too large (413), wrong type (415/422), missing file (400)."]],
        ["Downloads", ["get(url).then().extract().asByteArray(); check Content-Type and Content-Disposition headers."]],
      ],
      tip: ["Keep small test files in resources.", "Compare checksums for downloaded files.", "Test size and type limits explicitly."],
      c: [["Upload then download and compare", "java", `File avatar = new File("src/test/resources/avatar.png");

String url = given()
    .multiPart("file", avatar, "image/png")
    .multiPart("description", "Profile picture")
  .when().post("/uploads")
  .then().statusCode(201)
      .body("contentType", equalTo("image/png"))
      .body("size", equalTo((int) avatar.length()))
  .extract().path("url");

byte[] downloaded = get(url).then().statusCode(200).extract().asByteArray();
assertArrayEquals(Files.readAllBytes(avatar.toPath()), downloaded);`]],
      m: [["Which content type does multiPart() use?", ["application/json", "multipart/form-data", "text/plain", "application/octet-stream"], 1, "Set automatically."],
        ["Which status usually means the file was too large?", ["400", "413", "415", "500"], 1, "413 Payload Too Large."]],
      q: [["Which negative cases would you test for a file upload endpoint?", "No file, empty file, file over the size limit, disallowed type (and a renamed extension with wrong content), malicious filenames, unauthenticated requests, and too many files.", "mid"]],
    },
    "Response validation with Hamcrest": {
      n: [
        ["Status, headers, time", ["statusCode(200), statusLine(containsString(\"OK\")), header(\"Content-Type\", containsString(\"json\")), time(lessThan(1500L)).", "contentType(ContentType.JSON)."]],
        ["Body with GPath", ["body(\"user.name\", equalTo(\"Ada\")), body(\"items.size()\", is(3)), body(\"items.id\", hasItems(1, 2)).", "Filters: body(\"items.findAll { it.price > 10 }.name\", hasItem(\"Pro\")), find, collect, sum()."]],
        ["Matchers", ["equalTo, is, not, nullValue, hasItem(s), hasSize, containsString, startsWith, greaterThan, everyItem, anyOf/allOf.", "Several body() checks in one then() all run; rootPath for nested objects."]],
      ],
      tip: ["Validate meaning, not just status codes.", "Use everyItem for list-wide rules.", "Keep response time checks loose; use load tests for performance."],
      c: [["GPath and matchers", "java", `get("/products?category=laptops")
.then()
    .statusCode(200)
    .contentType(ContentType.JSON)
    .body("items.size()", greaterThan(0))
    .body("items.category", everyItem(equalTo("laptops")))
    .body("items.find { it.sku == 'LAP-14' }.price", equalTo(999.0f))
    .body("items.findAll { it.stock == 0 }.size()", lessThanOrEqualTo(2))
    .body("meta.page", equalTo(1));`]],
      m: [["Which matcher checks a rule for every element of a list?", ["hasItem", "everyItem", "contains", "anyOf"], 1, "everyItem(matcher)."]],
      q: [["How do you assert that all returned orders belong to the requesting user?", "Use body(\"orders.userId\", everyItem(equalTo(userId))) (and check the list isn't empty so the rule isn't vacuously true).", "mid"]],
    },
    "Extracting values and JsonPath": {
      n: [
        ["Extract", [".extract().path(\"id\") for one value; .extract().response() for headers, status, time and body.", "response.jsonPath().getList(\"items.id\", Long.class), getMap, getObject(\"user\", User.class)."]],
        ["Standalone JsonPath", ["new JsonPath(jsonString).getString(\"a.b\") to parse saved JSON.", "Same GPath syntax as body()."]],
        ["Chaining", ["Use extracted ids, tokens and ETags in later calls; store them in test-scoped variables."]],
      ],
      tip: ["Extract typed values where possible.", "Don't extract and then assert manually when a body() matcher would do.", "Keep extracted state local to the test."],
      c: [["Extracting several things", "java", `Response res = given().body(newOrder).contentType(ContentType.JSON)
    .when().post("/orders")
    .then().statusCode(201).extract().response();

long id = res.jsonPath().getLong("id");
String location = res.header("Location");
List<String> skus = res.jsonPath().getList("items.sku", String.class);
long millis = res.time();

assertThat(location).endsWith("/orders/" + id);
assertThat(skus).containsExactly("TEE-M", "MUG");`]],
      m: [["Which call returns the full Response including headers?", ["extract().path()", "extract().response()", "then().body()", "log().all()"], 1, "Then read headers, status, time, body."],
        ["How do you read a list of ids as Longs?", ["jsonPath().getList(\"items.id\", Long.class)", "path(\"items.id[]\")", "as(Long[].class)", "getLongs()"], 0, "getList with a type."]],
      q: [["When should you extract values instead of using body() matchers?", "When values are needed later (ids, tokens) or for complex assertions easier with AssertJ on typed objects; simple checks are clearer as body() matchers.", "basic"]],
    },
    "JSON schema validation": {
      n: [
        ["How", ["body(matchesJsonSchemaInClasspath(\"schemas/user.json\")) with the json-schema-validator module.", "Schemas describe required fields, types, formats, enums and additionalProperties."]],
        ["Why", ["Catches contract breaks: renamed or missing fields, wrong types, null where not allowed.", "One check covers the whole shape; business rules still need specific assertions."]],
        ["Maintaining schemas", ["Generate from OpenAPI where possible; store versioned in resources.", "Decide whether to allow extra properties (forwards compatibility)."]],
      ],
      tip: ["List required fields explicitly.", "Use format (email, date-time) checks.", "Validate error responses against an error schema too."],
      c: [["Schema and test", "java", `// src/test/resources/schemas/user.json
// {
//   "$schema": "http://json-schema.org/draft-07/schema#",
//   "type": "object",
//   "required": ["id", "email", "role"],
//   "properties": {
//     "id":    { "type": "integer" },
//     "email": { "type": "string", "format": "email" },
//     "role":  { "enum": ["admin", "editor", "viewer"] }
//   }
// }
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

get("/users/42").then().statusCode(200)
    .body(matchesJsonSchemaInClasspath("schemas/user.json"));`]],
      m: [["What does schema validation catch?", ["Slow responses", "Missing fields and wrong types in the response contract", "Business rule errors", "Auth problems"], 1, "It validates shape."],
        ["Which module provides matchesJsonSchemaInClasspath?", ["rest-assured core", "json-schema-validator", "hamcrest", "jackson"], 1, "A separate dependency."]],
      q: [["Is schema validation enough for API tests?", "No: it checks structure, not correctness. Combine with assertions on values and business rules, negative cases, auth and state changes.", "mid"]],
    },
    "RequestSpecBuilder and ResponseSpecBuilder": {
      n: [
        ["Request specs", ["new RequestSpecBuilder().setBaseUri(url).setBasePath(\"/v1\").setContentType(ContentType.JSON).addHeader(...).addFilter(...).build().", "Use with given().spec(reqSpec) or set RestAssured.requestSpecification globally."]],
        ["Response specs", ["new ResponseSpecBuilder().expectStatusCode(200).expectContentType(ContentType.JSON).expectResponseTime(lessThan(3000L)).build().", "then().spec(okJson)."]],
        ["Composition", ["Different specs per role (admin, user) or API version; combine spec() with test-specific settings."]],
      ],
      tip: ["Keep specs in one class.", "Avoid global specs when tests need different auth; pass specs explicitly.", "Add logging filters in specs."],
      c: [["Shared specs", "java", `public final class Specs {
  public static RequestSpecification asUser(String token) {
    return new RequestSpecBuilder()
        .setBaseUri(System.getProperty("api.url", "https://staging.example.com"))
        .setBasePath("/api/v1")
        .setContentType(ContentType.JSON)
        .addHeader("Authorization", "Bearer " + token)
        .addFilter(new RequestLoggingFilter(LogDetail.METHOD))
        .build();
  }
  public static final ResponseSpecification OK_JSON = new ResponseSpecBuilder()
      .expectStatusCode(200).expectContentType(ContentType.JSON).build();
}

given().spec(Specs.asUser(token)).when().get("/projects").then().spec(Specs.OK_JSON);`]],
      m: [["How do you apply a request spec to one test?", ["given().spec(spec)", "when().spec(spec)", "RestAssured.reset()", "then().spec(spec)"], 0, "then().spec is for response specs."],
        ["What is a risk of a global RestAssured.requestSpecification?", ["None", "Every test silently shares it, e.g. the same auth", "It's slower", "It disables logging"], 1, "Explicit specs are clearer."]],
      q: [["How do you test the same endpoints as admin and as a normal user without duplication?", "Build a request spec per role (different tokens) and parameterize tests over the specs with expected outcomes per role.", "mid"]],
    },
    "Logging requests and responses": {
      n: [
        ["Per request", ["given().log().all() / headers() / body() / uri() / method().", "then().log().ifError() or log().ifValidationFails()."]],
        ["Global", ["RestAssured.enableLoggingOfRequestAndResponseIfValidationFails() logs only failures — ideal for CI.", "Filters: RequestLoggingFilter, ResponseLoggingFilter, ErrorLoggingFilter."]],
        ["Safety", ["Blacklist headers so tokens don't leak: config().logConfig(logConfig().blacklistHeader(\"Authorization\")).", "Logs should help reproduce: method, URL, status, key body parts."]],
      ],
      tip: ["Log on failure only in CI.", "Blacklist auth headers and cookies.", "Attach request/response to reports with AllureRestAssured."],
      c: [["Failure-only logging with hidden secrets", "java", `@BeforeAll
static void logging() {
  RestAssured.config = RestAssured.config()
      .logConfig(LogConfig.logConfig()
          .enableLoggingOfRequestAndResponseIfValidationFails()
          .blacklistHeader("Authorization", "Cookie"));
}`]],
      m: [["Which option logs only when an assertion fails?", ["log().all()", "log().ifValidationFails()", "log().headers()", "log().none()"], 1, "Keeps logs short."],
        ["How do you stop tokens appearing in logs?", ["Don't use logs", "Blacklist the Authorization header in LogConfig", "Use HTTP", "Use basic auth"], 1, "Blacklisted headers are masked."]],
      q: [["What should an API failure log include?", "Method, full URL with params, relevant headers (secrets masked), request body, status, response headers and body, and time, so someone can reproduce it.", "basic"]],
    },
    "Chaining requests and end-to-end API flows": {
      n: [
        ["CRUD flow", ["POST create → extract id → GET verifies → PUT/PATCH updates → GET verifies → DELETE → GET returns 404.", "Each step asserts status and relevant fields."]],
        ["Business flows", ["Sign up → verify email (test hook) → log in → create order → pay → check order status and inventory.", "Verify side effects through other endpoints."]],
        ["Data and cleanup", ["Create unique data per test; clean up in @AfterEach even when assertions fail.", "Avoid depending on data created by other tests."]],
      ],
      tip: ["Keep flows short; split long journeys into focused tests.", "Delete created data in teardown.", "Use unique names (UUID suffix) for parallel safety."],
      c: [["CRUD with cleanup", "java", `class ProjectCrudTest {
  Long id;

  @Test void crud() {
    id = given().spec(spec).body(Map.of("name", "P-" + UUID.randomUUID()))
        .post("/projects").then().statusCode(201).extract().jsonPath().getLong("id");

    given().spec(spec).get("/projects/{id}", id).then().statusCode(200).body("status", equalTo("active"));
    given().spec(spec).body(Map.of("status", "archived")).patch("/projects/{id}", id).then().statusCode(200);
    given().spec(spec).get("/projects/{id}", id).then().body("status", equalTo("archived"));
    given().spec(spec).delete("/projects/{id}", id).then().statusCode(204);
    given().spec(spec).get("/projects/{id}", id).then().statusCode(404);
    id = null;
  }

  @AfterEach void cleanup() { if (id != null) given().spec(spec).delete("/projects/{id}", id); }
}`]],
      m: [["What should GET return after a successful DELETE?", ["200", "404 (or 410)", "201", "500"], 1, "The resource is gone."],
        ["Why clean up in @AfterEach?", ["It's faster", "It runs even if assertions failed midway", "JUnit requires it", "To log"], 1, "Leftover data breaks later tests."]],
      q: [["How do you verify a side effect of an API call, e.g. stock decreasing after an order?", "Read the stock via its endpoint before, place the order, then read it again and assert it decreased by the ordered quantity; use unique products to avoid interference.", "mid"]],
    },
    "Filters and Allure reporting": {
      n: [
        ["Filters", ["Implement Filter.filter(reqSpec, resSpec, ctx): modify the request, call ctx.next(...), inspect the response.", "Uses: auth token refresh, correlation ids, custom logging, timing metrics."]],
        ["Allure", ["Add .filter(new AllureRestAssured()) (io.qameta.allure:allure-rest-assured) to attach each request and response to the report.", "Combine with @Step, @Epic/@Feature/@Story annotations."]],
        ["Global filters", ["RestAssured.filters(new AllureRestAssured(), new CorrelationIdFilter()) applies to every request."]],
      ],
      tip: ["Keep filters small and focused.", "Add a correlation id header to find requests in server logs.", "Mask secrets in report attachments."],
      c: [["A correlation-id filter", "java", `public class CorrelationIdFilter implements Filter {
  @Override
  public Response filter(FilterableRequestSpecification req,
                         FilterableResponseSpecification res, FilterContext ctx) {
    String id = UUID.randomUUID().toString();
    req.header("X-Correlation-Id", id);
    Response response = ctx.next(req, res);
    if (response.statusCode() >= 500) {
      System.err.println("Server error, correlation id " + id + " for " + req.getURI());
    }
    return response;
  }
}

RestAssured.filters(new AllureRestAssured(), new CorrelationIdFilter());`]],
      m: [["What must a filter call to continue the request?", ["ctx.send()", "ctx.next(req, res)", "req.execute()", "RestAssured.go()"], 1, "next passes to the next filter or sends."],
        ["What does AllureRestAssured add?", ["Retries", "Request/response attachments in Allure reports", "Schema validation", "Auth"], 1, "Each call appears in the report."]],
      q: [["How would you correlate a failed API test with server logs?", "Add a correlation-id filter that sends a unique header per request and logs or attaches it; search server logs and traces for that id.", "senior"]],
    },
    "API testing strategy": {
      n: [
        ["What to cover", ["Positive paths, validation (400/422), auth (401/403), not found (404), conflicts (409), rate limits (429).", "Contract (schema), business rules, state changes and side effects, pagination, sorting, filtering."]],
        ["Robustness", ["Idempotency of PUT/DELETE and idempotency keys on POST; concurrency (two updates at once).", "Boundary values: empty strings, max lengths, unicode, large numbers."]],
        ["Where it fits", ["API tests are faster and more stable than UI tests: put most functional coverage here.", "Contract tests (Pact) between services; performance tests separately (Gatling, k6, JMeter)."]],
      ],
      tip: ["Prioritise by risk: payments, auth, data loss.", "Use equivalence classes and boundaries for inputs.", "Test error responses' format, not just codes."],
      c: [["Negative cases for POST /users", "java", `@ParameterizedTest(name = "{0}")
@CsvSource(delimiter = '|', textBlock = """
  missing email      | {"name":"Ada"}                         | 422
  invalid email      | {"name":"Ada","email":"nope"}          | 422
  name too long      | {"name":"%s","email":"a@b.co"}         | 422
  duplicate email    | {"name":"Ada","email":"taken@b.co"}    | 409
  """)
void rejectsBadInput(String scenario, String body, int status) {
  given().spec(spec).body(body.formatted("x".repeat(300)))
    .post("/users")
    .then().statusCode(status)
    .body("error.code", notNullValue())
    .body("error.message", not(emptyString()));
}`]],
      m: [["Which status should a duplicate unique value usually return?", ["400", "409", "404", "500"], 1, "409 Conflict."]],
      q: [["Why put most functional coverage at the API level instead of UI?", "API tests are faster, more stable, easier to debug and can reach edge cases directly; UI tests then focus on a few critical user journeys.", "mid"]],
    },
    "REST Assured interview questions": {
      n: [
        ["Core API", ["given/when/then, specs, params vs path params, body as POJO, extract and JsonPath, Hamcrest matchers.", "Auth types, multipart, schema validation, logging and filters."]],
        ["HTTP knowledge", ["Methods and idempotency, status codes, headers (Content-Type, Accept, Authorization, ETag), REST vs GraphQL.", "PUT vs PATCH, 401 vs 403, 200 vs 201 vs 204."]],
        ["Framework design", ["Specs, clients, models, data builders, environments, reporting (Allure), CI.", "How you handle test data and cleanup."]],
      ],
      tip: ["Write a quick test from memory confidently.", "Explain your framework layers with reasons.", "Mention schema validation and negative tests."],
      c: [["Interview-ready example", "java", `@Test
void createsAndFetchesABook() {
  long id = given().spec(Specs.asUser(token))
      .body(new CreateBook("Clean Code", "Robert C. Martin"))
    .when().post("/books")
    .then().statusCode(201)
      .header("Location", containsString("/books/"))
      .body(matchesJsonSchemaInClasspath("schemas/book.json"))
    .extract().jsonPath().getLong("id");

  given().spec(Specs.asUser(token))
    .when().get("/books/{id}", id)
    .then().spec(Specs.OK_JSON)
      .body("title", equalTo("Clean Code"));
}`]],
      m: [["Which method is used to partially update a resource?", ["PUT", "PATCH", "POST", "GET"], 1, "PUT replaces the whole resource."],
        ["Which status fits a successful DELETE with no body?", ["200", "201", "204", "404"], 2, "204 No Content."]],
      q: [["How do you keep API tests independent of each other?", "Each test creates its own data (unique values via builders), uses its own auth, avoids relying on order or shared state, and cleans up in teardown.", "mid"]],
    },
  },
  junit5: {
    "JUnit 5 architecture: Platform, Jupiter, Vintage": {
      n: [
        ["The three modules", ["JUnit Platform: launches test engines and integrates with IDEs and build tools (Launcher API, console launcher).", "JUnit Jupiter: the programming model (annotations, assertions, extensions) and its engine.", "JUnit Vintage: an engine running JUnit 3 and 4 tests on the Platform."]],
        ["Other engines", ["The Platform runs other engines too (Cucumber, Spock, jqwik, Kotest), so tools see one test model."]],
        ["Dependencies", ["Use the junit-bom to align versions; junit-jupiter pulls api, params and engine.", "Add junit-vintage-engine only while migrating."]],
      ],
      tip: ["Import the BOM to avoid version mismatches.", "Remove Vintage once migration is done.", "Know that Surefire 3 and Gradle run the Platform natively."],
      c: [["Maven BOM and dependency", "xml", `<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.junit</groupId>
      <artifactId>junit-bom</artifactId>
      <version>5.11.3</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
<dependencies>
  <dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>`]],
      m: [["Which part runs old JUnit 4 tests?", ["Jupiter", "Vintage", "Platform", "Surefire"], 1, "The Vintage engine."]],
      q: [["Why does JUnit 5 separate the Platform from Jupiter?", "So tools integrate once with the Platform while any number of engines (Jupiter, Vintage, Cucumber, others) plug in, letting the programming model evolve independently.", "mid"]],
    },
    "Lifecycle annotations": {
      n: [
        ["The order", ["@BeforeAll (once, static) → for each test: @BeforeEach → @Test → @AfterEach → @AfterAll (once, static).", "Inherited lifecycle methods run superclass first for Before, subclass first for After."]],
        ["Non-static @BeforeAll", ["With @TestInstance(Lifecycle.PER_CLASS) @BeforeAll/@AfterAll can be instance methods.", "Also needed in @Nested classes for class-level setup."]],
        ["What goes where", ["Expensive shared resources (server, browser) in @BeforeAll; per-test state (fresh objects, data) in @BeforeEach.", "Cleanup that must always run in @AfterEach/@AfterAll."]],
      ],
      tip: ["Keep @BeforeEach small so tests stay readable.", "Avoid shared mutable state set in @BeforeAll.", "Name setup methods by what they do."],
      c: [["Lifecycle order", "java", `class LifecycleTest {
  @BeforeAll static void startServer() { System.out.println("1. start server"); }
  @BeforeEach void freshData()          { System.out.println("2. seed data"); }
  @Test void first()                    { System.out.println("3. test one"); }
  @Test void second()                   { System.out.println("3. test two"); }
  @AfterEach void clean()               { System.out.println("4. clean data"); }
  @AfterAll static void stopServer()    { System.out.println("5. stop server"); }
}`]],
      m: [["How many times does @BeforeEach run for a class with 3 tests?", ["1", "3", "0", "6"], 1, "Once before each test."]],
      q: [["Where do you start a costly shared resource like a database container?", "In a static @BeforeAll (or a Testcontainers extension with a static container), shared by all tests in the class, while resetting data in @BeforeEach.", "mid"]],
    },
    "Assertions": {
      n: [
        ["Core assertions", ["assertEquals(expected, actual, message), assertNotEquals, assertTrue/False, assertNull/NotNull, assertSame, assertArrayEquals, assertIterableEquals, assertLinesMatch.", "Message suppliers (() -> \"...\") are built only on failure."]],
        ["Exceptions and time", ["var e = assertThrows(IllegalArgumentException.class, () -> svc.call()); then check e.getMessage().", "assertDoesNotThrow; assertTimeout(Duration, executable) and assertTimeoutPreemptively (runs in another thread)."]],
        ["Grouping", ["assertAll(\"user\", () -> ..., () -> ...) runs every assertion and reports all failures together.", "AssertJ (assertThat(x).isEqualTo(...)) gives fluent, richer assertions; many teams use it alongside."]],
      ],
      tip: ["Expected comes first in assertEquals.", "Use assertAll for checks on several fields.", "Prefer AssertJ for collections and exceptions in larger projects."],
      m: [["What does assertAll do differently from separate assertions?", ["Runs faster", "Runs every assertion and reports all failures", "Stops at the first failure", "Skips failures"], 1, "Useful for checking several fields."],
        ["Which argument order does assertEquals expect?", ["actual, expected", "expected, actual", "message, actual", "any order"], 1, "Wrong order gives confusing messages."]],
      q: [["assertTimeout vs assertTimeoutPreemptively?", "assertTimeout runs the code in the same thread and fails after it finishes if too slow; preemptively runs it in another thread and aborts at the deadline, which can break ThreadLocal-based code (e.g. transactions).", "senior"]],
    },
    "Assumptions": {
      n: [
        ["What they do", ["assumeTrue(condition) / assumeFalse aborts the test as skipped (not failed) when the condition is false.", "assumingThat(condition, executable) runs part of a test only when true."]],
        ["Uses", ["Tests that need a specific OS, environment variable, external service or feature flag.", "Conditional annotations are often cleaner: @EnabledOnOs, @EnabledIfEnvironmentVariable, @EnabledIfSystemProperty, @DisabledOnJre."]],
        ["Assertion vs assumption", ["Assertion failure = the code is wrong (red).", "Assumption failure = the test doesn't apply here (skipped)."]],
      ],
      tip: ["Prefer conditional annotations when the condition is static.", "Don't hide real failures behind assumptions.", "Watch skipped counts in CI reports."],
      c: [["Assumptions and conditions", "java", `@Test
void runsOnlyAgainstStaging() {
  assumeTrue("staging".equals(System.getenv("ENV")), "Only on staging");
  // ...
}

@Test
@EnabledOnOs(OS.LINUX)
@EnabledIfEnvironmentVariable(named = "DOCKER_HOST", matches = ".+")
void usesDocker() { /* ... */ }

@Test
void partly() {
  assumingThat(System.getenv("CI") != null, () -> assertTrue(Files.exists(Path.of("/tmp/ci-marker"))));
  assertEquals(4, 2 + 2);       // always runs
}`]],
      m: [["What status does a failed assumption give?", ["Failed", "Skipped/aborted", "Passed", "Error"], 1, "The test doesn't apply."],
        ["Which annotation enables a test only on Linux?", ["@OnlyLinux", "@EnabledOnOs(OS.LINUX)", "@Tag(\"linux\")", "@Assume(LINUX)"], 1, "Conditional execution annotations."]],
      q: [["When is an assumption the wrong tool?", "When the condition indicates a real bug or a broken environment you should know about; skipping hides it. Use assertions there, and assumptions only when the test truly doesn't apply.", "mid"]],
    },
    "@DisplayName, @Nested, @Tag and @Disabled": {
      n: [
        ["Readable reports", ["@DisplayName(\"returns 0 for an empty cart\") on classes and methods; @DisplayNameGeneration(ReplaceUnderscores.class) for method names.", "@Nested inner (non-static) classes group scenarios: given an empty cart → when adding an item → ..."]],
        ["Tags", ["@Tag(\"smoke\"), @Tag(\"slow\"); run with Maven -Dgroups=smoke / -DexcludedGroups=slow or Gradle useJUnitPlatform { includeTags(\"smoke\") }.", "Tag expressions: smoke & !slow."]],
        ["Disabling", ["@Disabled(\"reason, ticket\") skips with a visible reason.", "Better: fix or quarantine with a tag and a deadline."]],
      ],
      tip: ["Always give @Disabled a reason and ticket.", "Create meta-annotations like @Smoke combining @Tag and @Test.", "Use @Nested to mirror behaviours, not code structure."],
      c: [["Nested scenarios and tags", "java", `@DisplayName("Shopping cart")
class CartTest {
  Cart cart;
  @BeforeEach void init() { cart = new Cart(); }

  @Nested @DisplayName("when empty")
  class WhenEmpty {
    @Test @Tag("smoke") @DisplayName("total is zero")
    void totalIsZero() { assertEquals(0, cart.total()); }

    @Nested @DisplayName("after adding a 10 € item")
    class AfterAdding {
      @BeforeEach void add() { cart.add(new Item("Mug", 10)); }
      @Test void totalIsTen() { assertEquals(10, cart.total()); }
    }
  }
}`]],
      m: [["How do you run only smoke-tagged tests with Maven?", ["mvn test -Dtags=smoke", "mvn test -Dgroups=smoke", "mvn smoke", "mvn test -Dsmoke"], 1, "Surefire maps groups to tags."],
        ["What must a @Nested class be?", ["static", "a non-static inner class", "abstract", "public final"], 1, "It can access the outer instance."]],
      q: [["How do you create a @Smoke annotation?", "Define an annotation with @Target(METHOD), @Retention(RUNTIME), @Tag(\"smoke\") and @Test; JUnit 5 supports composed meta-annotations, so @Smoke marks and tags a test.", "senior"]],
    },
    "Parameterized tests": {
      n: [
        ["Sources", ["@ValueSource(ints = {1, 2}), @EnumSource(Role.class), @CsvSource({\"1, 1, 2\"}), @CsvFileSource(resources = \"/cases.csv\", numLinesToSkip = 1).", "@MethodSource(\"cases\") returns Stream<Arguments>; @NullAndEmptySource for edge cases."]],
        ["Names and conversion", ["@ParameterizedTest(name = \"{0} + {1} = {2}\") for readable reports.", "Implicit conversion of strings to numbers, enums, dates; ArgumentsAggregator or ArgumentConverter for custom types."]],
        ["Text blocks", ["@CsvSource(textBlock = \"\"\" ... \"\"\") with a custom delimiter keeps tables readable."]],
      ],
      tip: ["Name each case.", "Use @MethodSource for objects.", "Include boundaries and nulls."],
      c: [["Several sources", "java", `@ParameterizedTest(name = "{0} is a valid discount code: {1}")
@CsvSource({ "SAVE10, true", "save10, true", "SAVE, false", "'', false" })
void validatesCodes(String code, boolean valid) {
  assertEquals(valid, Discounts.isValid(code));
}

@ParameterizedTest
@MethodSource("orders")
void computesTotals(Order order, BigDecimal expected) {
  assertEquals(expected, order.total());
}
static Stream<Arguments> orders() {
  return Stream.of(
      Arguments.of(new Order(List.of(new Line("A", 2, "5.00"))), new BigDecimal("10.00")),
      Arguments.of(new Order(List.of()), BigDecimal.ZERO));
}`]],
      m: [["Which source supplies complex objects?", ["@ValueSource", "@MethodSource", "@CsvSource", "@EnumSource"], 1, "A static method returns Arguments."]],
      q: [["How do you test null and empty strings in one parameterized test?", "Combine @NullAndEmptySource (or @NullSource and @EmptySource) with @ValueSource(strings = {\" \", \"\\t\"}) so null, empty and blank inputs all run.", "mid"]],
    },
    "Dynamic tests and @TestFactory": {
      n: [
        ["What they are", ["A @TestFactory method returns a Stream/Collection of DynamicTest (or DynamicContainer) created at runtime.", "DynamicTest.dynamicTest(name, executable)."]],
        ["When to use", ["Tests generated from data discovered at runtime: files in a folder, API spec endpoints, rows from a database.", "Parameterized tests usually cover fixed tables better."]],
        ["Limitations", ["@BeforeEach/@AfterEach run around the factory, not around each dynamic test.", "Each dynamic test should be independent."]],
      ],
      tip: ["Give dynamic tests descriptive names.", "Use DynamicContainer to group them.", "Prefer @ParameterizedTest when data is known."],
      c: [["One test per JSON fixture file", "java", `@TestFactory
Stream<DynamicTest> parsesEveryFixture() throws IOException {
  return Files.list(Path.of("src/test/resources/invoices"))
      .filter(p -> p.toString().endsWith(".json"))
      .map(p -> DynamicTest.dynamicTest("parses " + p.getFileName(), () -> {
        Invoice inv = InvoiceParser.parse(Files.readString(p));
        assertNotNull(inv.id());
        assertTrue(inv.total().signum() >= 0);
      }));
}`]],
      m: [["Do @BeforeEach methods run before each dynamic test?", ["Yes", "No, only around the @TestFactory method", "Only in parallel mode", "Only with containers"], 1, "A known limitation."],
        ["What does a @TestFactory return?", ["void", "DynamicTest instances (stream/collection)", "Arguments", "A boolean"], 1, "Created at runtime."]],
      q: [["Dynamic tests or parameterized tests?", "Parameterized for a known, fixed set of inputs declared in code or files; dynamic when the set of tests is discovered at runtime or has hierarchical structure.", "mid"]],
    },
    "Test ordering": {
      n: [
        ["Method order", ["@TestMethodOrder(MethodOrderer.OrderAnnotation.class) with @Order(n); also MethodName, DisplayName and Random.", "Default order is deterministic but intentionally not obvious."]],
        ["Class order", ["junit.jupiter.testclass.order.default or @TestClassOrder for class-level ordering."]],
        ["Why avoid it", ["Ordered tests usually share state; a failure cascades and tests can't run alone or in parallel.", "Acceptable for step-by-step integration scenarios where each step is genuinely dependent."]],
      ],
      tip: ["Use MethodOrderer.Random in CI occasionally to find hidden dependencies.", "If order matters, consider one test with clear steps.", "Never rely on default order."],
      c: [["Explicit ordering for a scenario", "java", `@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class AccountJourneyTest {
  String accountId;

  @Test @Order(1) void opensAccount()   { accountId = api.open("Ada"); assertNotNull(accountId); }
  @Test @Order(2) void depositsMoney()  { assertEquals(100, api.deposit(accountId, 100)); }
  @Test @Order(3) void closesAccount()  { assertTrue(api.close(accountId)); }
}`]],
      m: [["Which orderer shuffles tests to expose hidden dependencies?", ["OrderAnnotation", "MethodOrderer.Random", "DisplayName", "Alphanumeric"], 1, "Random order reveals coupling."],
        ["What is the main problem with order-dependent tests?", ["They run slower", "Failures cascade and tests can't run alone or in parallel", "JUnit forbids them", "They can't use assertions"], 1, "Independence is key."]],
      q: [["You inherit a suite that only passes in a certain order. What do you do?", "Run it in random order to find dependencies, then give each test its own setup data and cleanup, remove shared static state, and only keep explicit ordering where a scenario truly needs it.", "senior"]],
    },
    "Extension model": {
      n: [
        ["Extension points", ["Lifecycle callbacks: BeforeAllCallback, BeforeEachCallback, AfterEachCallback, AfterAllCallback, BeforeTestExecutionCallback.", "ParameterResolver (inject objects), TestExecutionExceptionHandler, TestWatcher (pass/fail hooks), ExecutionCondition (enable/disable), TestInstancePostProcessor."]],
        ["Registering", ["@ExtendWith(MyExtension.class) declaratively; @RegisterExtension on a field for configured instances; ServiceLoader for automatic global registration.", "Replaces JUnit 4 runners and rules; many extensions can combine."]],
        ["Common ones", ["MockitoExtension, SpringExtension (inside @SpringBootTest), Testcontainers, @TempDir is built-in."]],
      ],
      tip: ["Store state in ExtensionContext.Store, not static fields.", "Prefer composition of small extensions.", "Use @RegisterExtension when the extension needs configuration."],
      c: [["A timing extension", "java", `public class TimingExtension implements BeforeTestExecutionCallback, AfterTestExecutionCallback {
  private static final ExtensionContext.Namespace NS = ExtensionContext.Namespace.create(TimingExtension.class);

  @Override public void beforeTestExecution(ExtensionContext ctx) {
    ctx.getStore(NS).put("start", System.nanoTime());
  }
  @Override public void afterTestExecution(ExtensionContext ctx) {
    long start = ctx.getStore(NS).remove("start", long.class);
    System.out.printf("%s took %d ms%n", ctx.getDisplayName(), (System.nanoTime() - start) / 1_000_000);
  }
}

@ExtendWith(TimingExtension.class)
class SlowServiceTest { /* ... */ }`]],
      m: [["Which extension type injects objects into test method parameters?", ["TestWatcher", "ParameterResolver", "ExecutionCondition", "BeforeEachCallback"], 1, "It resolves parameters."],
        ["Where should an extension keep per-test state?", ["Static fields", "ExtensionContext.Store", "System properties", "A file"], 1, "The store is scoped and thread-safe."]],
      q: [["How would you write an extension that screenshots on UI test failure?", "Implement TestWatcher (testFailed) or AfterTestExecutionCallback checking ctx.getExecutionException(), get the driver (from the store or ThreadLocal), save the screenshot and attach it to the report; register with @ExtendWith.", "senior"]],
    },
    "Test instance lifecycle": {
      n: [
        ["PER_METHOD (default)", ["A new test class instance for every test method, so instance fields start fresh.", "Prevents state leaking between tests."]],
        ["PER_CLASS", ["@TestInstance(Lifecycle.PER_CLASS): one instance for all tests in the class.", "Allows non-static @BeforeAll/@AfterAll and @MethodSource methods; fields persist across tests."]],
        ["Setting it globally", ["junit.jupiter.testinstance.lifecycle.default=per_class in junit-platform.properties (use with care)."]],
      ],
      tip: ["Stick with PER_METHOD unless you need PER_CLASS features.", "With PER_CLASS, reset mutable fields in @BeforeEach.", "Kotlin users often prefer PER_CLASS (no static)."],
      c: [["PER_CLASS with non-static setup", "java", `@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class ReportServiceTest {
  private Database db;            // shared across tests
  private ReportService service;

  @BeforeAll void startDb() { db = Database.inMemory(); }      // not static
  @BeforeEach void fresh()  { db.truncateAll(); service = new ReportService(db); }
  @AfterAll void stopDb()   { db.close(); }

  @Test void emptyReport() { assertTrue(service.monthly().isEmpty()); }
}`]],
      m: [["What does PER_CLASS allow?", ["Parallel tests only", "Non-static @BeforeAll/@AfterAll", "Disabling tests", "Ordering"], 1, "One instance means instance methods work."],
        ["Why is PER_METHOD the default?", ["Speed", "Fresh fields per test prevent shared-state bugs", "Required by Maven", "It supports @Nested"], 1, "Isolation by default."]],
      q: [["What risk does PER_CLASS introduce?", "Instance fields persist between tests, so one test's changes can affect another unless you reset state in @BeforeEach.", "mid"]],
    },
    "Parallel execution": {
      n: [
        ["Enabling", ["junit-platform.properties: junit.jupiter.execution.parallel.enabled=true, mode.default=concurrent (methods), mode.classes.default=concurrent.", "Strategy: dynamic (by CPU cores) or fixed parallelism."]],
        ["Controlling", ["@Execution(ExecutionMode.SAME_THREAD) to keep a class serial.", "@ResourceLock(\"database\") or Resources.SYSTEM_PROPERTIES to serialise tests sharing a resource; @Isolated runs a class alone."]],
        ["Safety", ["Tests must not share mutable static state; UI tests need one driver per thread.", "Flaky parallel failures usually mean shared data."]],
      ],
      tip: ["Start with classes concurrent, methods same-thread.", "Use resource locks rather than disabling parallelism everywhere.", "Generate unique data per test."],
      c: [["junit-platform.properties", "text", `junit.jupiter.execution.parallel.enabled = true
junit.jupiter.execution.parallel.mode.default = same_thread
junit.jupiter.execution.parallel.mode.classes.default = concurrent
junit.jupiter.execution.parallel.config.strategy = fixed
junit.jupiter.execution.parallel.config.fixed.parallelism = 4

# In code:
# @ResourceLock("shared-test-user") on tests that use the same account
# @Execution(ExecutionMode.SAME_THREAD) on a class that must stay serial`]],
      m: [["Which annotation serialises tests that touch the same resource?", ["@Order", "@ResourceLock", "@Disabled", "@Tag"], 1, "Tests with the same lock don't run concurrently."],
        ["Which setting runs classes in parallel but methods inside a class serially?", ["mode.default=concurrent", "mode.classes.default=concurrent with mode.default=same_thread", "strategy=dynamic", "parallel.enabled=false"], 1, "A safe starting point."]],
      q: [["Parallel tests became flaky. How do you find the cause?", "Look for shared state: static fields, shared accounts or rows, files, system properties; rerun failing tests in isolation, add resource locks or unique data, and keep problem classes same-thread until fixed.", "senior"]],
    },
    "Mockito with JUnit 5": {
      n: [
        ["Setup", ["@ExtendWith(MockitoExtension.class); @Mock creates mocks; @InjectMocks builds the class under test with them; @Spy wraps a real object; @Captor for ArgumentCaptor.", "Strict stubs (default) fail on unused stubbings, keeping tests clean."]],
        ["Stubbing and verifying", ["when(repo.find(1L)).thenReturn(Optional.of(user)); thenThrow; doReturn(x).when(spy).method() for spies.", "verify(mailer).send(eq(\"ada@x\"), any()); verify(repo, never()).delete(any()); times(n)."]],
        ["Good practice", ["Mock collaborators you own at boundaries; don't mock value objects or the class under test.", "Prefer asserting results over verifying every call."]],
      ],
      tip: ["Use ArgumentCaptor to inspect complex arguments.", "Use BDDMockito (given/willReturn) for readable tests.", "Avoid mocking types you don't own; wrap them."],
      c: [["Service test with Mockito", "java", `@ExtendWith(MockitoExtension.class)
class SignupServiceTest {
  @Mock UserRepository repo;
  @Mock Mailer mailer;
  @InjectMocks SignupService service;
  @Captor ArgumentCaptor<User> saved;

  @Test
  void savesUserAndSendsWelcome() {
    when(repo.existsByEmail("ada@x.dev")).thenReturn(false);

    service.signup("ada@x.dev", "Ada");

    verify(repo).save(saved.capture());
    assertEquals("Ada", saved.getValue().name());
    verify(mailer).sendWelcome("ada@x.dev");
  }

  @Test
  void rejectsDuplicateEmail() {
    when(repo.existsByEmail("ada@x.dev")).thenReturn(true);
    assertThrows(DuplicateEmailException.class, () -> service.signup("ada@x.dev", "Ada"));
    verify(mailer, never()).sendWelcome(any());
  }
}`]],
      m: [["Which annotation creates the class under test with mocks injected?", ["@Mock", "@InjectMocks", "@Spy", "@Captor"], 1, "Constructor, setter or field injection."],
        ["How do you stub a method on a spy safely?", ["when(spy.m()).thenReturn(x)", "doReturn(x).when(spy).m()", "verify(spy).m()", "spy.m(x)"], 1, "when(...) would call the real method first."]],
      q: [["What does Mockito's strict stubbing catch?", "Stubbings that are never used (UnnecessaryStubbingException) and argument mismatches, which point to wrong or outdated test setup.", "mid"]],
    },
    "Migrating from JUnit 4": {
      n: [
        ["Mapping", ["org.junit.Test → org.junit.jupiter.api.Test; @Before/@After → @BeforeEach/@AfterEach; @BeforeClass/@AfterClass → @BeforeAll/@AfterAll; @Ignore → @Disabled; @Category → @Tag.", "Assertion message moves from first to last argument."]],
        ["Replacing runners and rules", ["@RunWith(MockitoJUnitRunner) → @ExtendWith(MockitoExtension); SpringRunner → SpringExtension (included in @SpringBootTest).", "@Rule TemporaryFolder → @TempDir; ExpectedException → assertThrows; Timeout → @Timeout."]],
        ["Strategy", ["Add Jupiter and Vintage engines, migrate class by class (OpenRewrite recipes automate much), then remove Vintage and JUnit 4."]],
      ],
      tip: ["Use OpenRewrite's JUnit 4 to 5 recipe.", "Migrate test utilities and base classes first.", "Check the message argument order in assertions."],
      c: [["Before and after", "java", `// JUnit 4
@RunWith(MockitoJUnitRunner.class)
public class PriceTest {
  @Rule public TemporaryFolder tmp = new TemporaryFolder();
  @Before public void setUp() { }
  @Test(expected = IllegalArgumentException.class)
  public void rejectsNegative() { new Price(-1); }
}

// JUnit 5
@ExtendWith(MockitoExtension.class)
class PriceTest {
  @TempDir Path tmp;
  @BeforeEach void setUp() { }
  @Test void rejectsNegative() {
    assertThrows(IllegalArgumentException.class, () -> new Price(-1));
  }
}`]],
      m: [["What replaces @Rule TemporaryFolder?", ["@TempDir", "@TempFolder", "@Rule", "@TempFile"], 0, "Built into Jupiter."],
        ["How do JUnit 4 and 5 tests run together during migration?", ["They can't", "Jupiter plus the Vintage engine on the Platform", "Two Maven modules only", "Surefire 2"], 1, "Vintage runs the old tests."]],
      q: [["How would you migrate 3,000 JUnit 4 tests safely?", "Add Jupiter and Vintage so both run, automate conversions with OpenRewrite, migrate base classes and rules to extensions, convert in batches with CI green, then remove Vintage and JUnit 4 dependencies.", "senior"]],
    },
    "Running with Maven Surefire and Gradle": {
      n: [
        ["Maven", ["Surefire 3.x detects JUnit Platform automatically; Failsafe runs *IT integration tests in the verify phase.", "Filter: -Dtest=CartTest#totals, -Dgroups=smoke, -DexcludedGroups=slow."]],
        ["Gradle", ["tasks.test { useJUnitPlatform { includeTags(\"smoke\") } }; --tests \"*CartTest\" filters.", "maxParallelForks for parallel JVMs; test reports in build/reports/tests."]],
        ["Reports", ["JUnit XML in target/surefire-reports or build/test-results for CI.", "Allure or the IDE for richer views."]],
      ],
      tip: ["Split unit and integration tests (Surefire vs Failsafe, or separate Gradle source sets).", "Pin plugin versions.", "Publish JUnit XML in CI."],
      c: [["Gradle Kotlin DSL", "kotlin", `dependencies {
    testImplementation(platform("org.junit:junit-bom:5.11.3"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test {
    useJUnitPlatform {
        excludeTags("slow")
    }
    maxParallelForks = (Runtime.getRuntime().availableProcessors() / 2).coerceAtLeast(1)
    testLogging { events("failed", "skipped") }
}

// ./gradlew test --tests "com.acme.CartTest"`]],
      m: [["Which Maven plugin runs integration tests in verify?", ["Surefire", "Failsafe", "Compiler", "Exec"], 1, "Failsafe handles *IT classes."],
        ["What does useJUnitPlatform() do in Gradle?", ["Downloads JUnit", "Runs tests on the JUnit Platform", "Enables parallelism", "Creates reports"], 1, "Required for JUnit 5."]],
      q: [["How do you run one test method from the command line?", "Maven: mvn test -Dtest=CartTest#totalIsZero; Gradle: ./gradlew test --tests \"com.acme.CartTest.totalIsZero\".", "basic"]],
    },
    "JUnit 5 interview questions": {
      n: [
        ["Fundamentals", ["Platform/Jupiter/Vintage, lifecycle annotations, instance lifecycle, assertions vs assumptions.", "@Nested, @Tag, @DisplayName, @Disabled, conditional execution."]],
        ["Advanced", ["Parameterized and dynamic tests, extensions (and how they replace runners/rules), parallel execution and resource locks.", "Mockito integration, @TempDir, @Timeout."]],
        ["Comparisons", ["JUnit 5 vs TestNG: TestNG has XML suites, dependencies and data providers built-in; JUnit 5 has a modern extension model and Platform engines.", "JUnit 4 vs 5 differences."]],
      ],
      tip: ["Write a parameterized test from memory.", "Explain an extension you wrote or used.", "Connect JUnit to your Selenium or API framework."],
      c: [["A compact showcase", "java", `@DisplayName("Password policy")
@ExtendWith(MockitoExtension.class)
class PasswordPolicyTest {
  @Mock BreachedPasswords breached;
  @InjectMocks PasswordPolicy policy;

  @ParameterizedTest(name = "\\"{0}\\" is rejected")
  @ValueSource(strings = { "short", "alllowercase123", "NoDigitsHere!" })
  void rejectsWeak(String pw) { assertFalse(policy.accepts(pw)); }

  @Test @Tag("smoke")
  void rejectsBreached() {
    when(breached.contains("Str0ng!Passw0rd")).thenReturn(true);
    assertAll(
        () -> assertFalse(policy.accepts("Str0ng!Passw0rd")),
        () -> verify(breached).contains("Str0ng!Passw0rd"));
  }
}`]],
      m: [["Which JUnit 5 feature replaced JUnit 4 rules and runners?", ["Tags", "The extension model", "Assumptions", "Dynamic tests"], 1, "@ExtendWith and friends."],
        ["Which framework has XML suite files built in?", ["JUnit 5", "TestNG", "Both", "Neither"], 1, "testng.xml."]],
      q: [["What's new in JUnit 5 compared with JUnit 4?", "Modular architecture (Platform/Jupiter/Vintage), Java 8+ lambdas in assertions, assertThrows/assertAll, @Nested, @DisplayName, tags, parameterized and dynamic tests built in, the extension model, and parallel execution.", "basic"]],
    },
  },
};

export default pack;
