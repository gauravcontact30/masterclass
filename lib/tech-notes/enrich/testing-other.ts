import type { EnrichPack } from "./source";

/** Testing & QA: Appium, Pytest and Robot Framework (user request 2026-12-10). */
const pack: EnrichPack = {
  appium: {
    "Appium 2 architecture": {
      n: [
        ["Client → server → driver", ["Your test (Java, Python, JS client) sends W3C WebDriver commands over HTTP to the Appium server.", "The server hands each session to a driver: UiAutomator2 or Espresso for Android, XCUITest for iOS, plus others (Mac2, Windows, Flutter, Chromium)."]],
        ["What changed in Appium 2", ["Drivers and plugins are installed separately (appium driver install uiautomator2), versioned independently of the server.", "W3C protocol only: capabilities need the appium: prefix; the default base path is / (not /wd/hub)."]],
        ["Plugins", ["Extend the server: images (find by image), execute-driver, relaxed-caps, gestures.", "appium plugin install <name> and --use-plugins=... at start."]],
      ],
      tip: ["Pin driver versions in CI with appium driver install uiautomator2@x.", "Remove /wd/hub from old client URLs.", "Run appium driver doctor uiautomator2 to check the setup."],
      c: [["Server setup commands", "bash", `npm install -g appium
appium driver install uiautomator2
appium driver install xcuitest
appium driver list --installed
appium driver doctor uiautomator2       # checks SDK, env vars, tools
appium --use-plugins=images --port 4723`]],
      m: [["How are drivers installed in Appium 2?", ["Bundled with the server", "Separately with appium driver install", "Through Maven", "Automatically by the client"], 1, "Server and drivers version independently."]],
      q: [["Explain how a tap reaches an Android app through Appium.", "The client sends a W3C click command to the Appium server, which routes it to the UiAutomator2 driver; the driver forwards it to its server app on the device, which uses Android's UiAutomator framework to tap the element.", "mid"]],
    },
    "Setup: server, SDKs and Appium Inspector": {
      n: [
        ["Android", ["Install JDK and Android SDK (platform-tools, build-tools, emulator); set ANDROID_HOME and JAVA_HOME.", "Create an emulator in Android Studio's device manager; adb devices lists connected devices."]],
        ["iOS", ["macOS with Xcode and command line tools; the XCUITest driver builds WebDriverAgent on the device.", "Real devices need signing (team id, provisioning)."]],
        ["Appium Inspector", ["A desktop/web app connecting to a running session: shows the element tree, attributes and suggested locators, and records actions.", "Use it to find accessibility ids and test locator expressions."]],
      ],
      tip: ["Run appium driver doctor before debugging tests.", "Keep emulator images consistent with CI.", "Ask developers to add accessibility ids while you inspect."],
      c: [["Environment checks", "bash", `export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

emulator -list-avds
emulator -avd Pixel_7_API_34 -no-snapshot &
adb wait-for-device && adb devices
adb shell dumpsys window | grep -E "mCurrentFocus"   # current package/activity`]],
      m: [["What is Appium Inspector used for?", ["Running CI", "Exploring the app's element tree and testing locators", "Installing drivers", "Building apps"], 1, "It shows attributes and suggests locators."],
        ["Which env var must point to the Android SDK?", ["SDK_HOME", "ANDROID_HOME", "APPIUM_HOME", "JAVA_HOME"], 1, "Drivers find adb and tools through it."]],
      q: [["How do you find an Android app's package and activity?", "Open the app and run adb shell dumpsys window | grep mCurrentFocus (or check the manifest / aapt dump badging on the APK); use them as appPackage and appActivity.", "basic"]],
    },
    "Capabilities and options": {
      n: [
        ["Core capabilities", ["platformName (Android/iOS), appium:automationName (UiAutomator2/XCUITest), appium:deviceName, appium:platformVersion, appium:udid for a specific device.", "appium:app (path or URL to .apk/.ipa/.app) installs the app; or appium:appPackage + appium:appActivity / appium:bundleId for installed apps."]],
        ["Useful extras", ["appium:noReset, appium:fullReset, appium:autoGrantPermissions, appium:newCommandTimeout, appium:language/locale.", "Driver-specific ones: systemPort (Android), wdaLocalPort (iOS)."]],
        ["Typed options", ["Java client: UiAutomator2Options().setApp(...).setDeviceName(...); XCUITestOptions for iOS.", "Python: UiAutomator2Options().load_capabilities({...})."]],
      ],
      tip: ["Use typed options classes to avoid typos.", "Keep capabilities per device in config files.", "Set newCommandTimeout so debugging sessions don't time out instantly."],
      c: [["Java options for Android", "java", `UiAutomator2Options options = new UiAutomator2Options()
    .setDeviceName("Pixel 7")
    .setPlatformVersion("14")
    .setApp(Path.of("apps/shop-debug.apk").toAbsolutePath().toString())
    .setAutoGrantPermissions(true)
    .setNoReset(false)
    .setNewCommandTimeout(Duration.ofSeconds(120));

AndroidDriver driver = new AndroidDriver(new URL("http://127.0.0.1:4723"), options);`]],
      m: [["Which prefix do non-standard capabilities need in Appium 2?", ["mobile:", "appium:", "w3c:", "none"], 1, "W3C requires vendor prefixes."],
        ["Which capability identifies an iOS app already installed?", ["appium:appPackage", "appium:bundleId", "appium:activity", "appium:udid"], 1, "bundleId for iOS."]],
      q: [["How do you run the same test on several devices with different capabilities?", "Keep device capability sets in config (JSON/YAML) and build options from them at runtime, parameterising the suite by device; use unique udid and ports per device for parallel runs.", "mid"]],
    },
    "Locator strategies for mobile": {
      n: [
        ["Best options", ["AppiumBy.accessibilityId(\"login\"): content-desc on Android, accessibilityIdentifier on iOS — fast and cross-platform.", "Android id (resource-id) via By.id(\"com.shop:id/login\")."]],
        ["Native query languages", ["Android: AppiumBy.androidUIAutomator(\"new UiSelector().text(\\\"Login\\\")\"), including UiScrollable to scroll to elements.", "iOS: AppiumBy.iOSNsPredicateString(\"label == 'Login'\") and iOSClassChain."]],
        ["XPath", ["Works everywhere but is slow (the driver dumps the whole tree) and brittle; use as a last resort."]],
      ],
      tip: ["Ask developers to set accessibility ids (also helps screen readers).", "Avoid XPath on large screens.", "Keep locators per platform in screen objects."],
      c: [["Locator examples", "java", `driver.findElement(AppiumBy.accessibilityId("login-button"));
driver.findElement(By.id("com.shop:id/email"));

// Android: scroll until an element is visible
driver.findElement(AppiumBy.androidUIAutomator(
    "new UiScrollable(new UiSelector().scrollable(true))" +
    ".scrollIntoView(new UiSelector().text(\\"Settings\\"))"));

// iOS predicate and class chain
driver.findElement(AppiumBy.iOSNsPredicateString("type == 'XCUIElementTypeButton' AND label == 'Pay'"));
driver.findElement(AppiumBy.iOSClassChain("**/XCUIElementTypeCell[\`label CONTAINS 'Order'\`]"));`]],
      m: [["Why is XPath slow in Appium?", ["It's not supported", "The driver must fetch and search the whole UI hierarchy", "It needs plugins", "It uses images"], 1, "Native strategies query directly."]],
      q: [["How do you scroll to an element that isn't on screen on Android?", "Use UiScrollable via androidUIAutomator (scrollIntoView with a UiSelector), or W3C swipe actions/mobile: scrollGesture in a loop until the element is found.", "mid"]],
    },
    "Gestures with W3C actions": {
      n: [
        ["W3C Actions", ["PointerInput(TOUCH, \"finger\") with a Sequence: move to start, pointer down, pause, move to end, pointer up; driver.perform(List.of(seq)).", "Multi-finger gestures (pinch) use two sequences."]],
        ["mobile: commands", ["Driver-level gestures: mobile: swipeGesture, scrollGesture, longClickGesture, dragGesture, pinchOpenGesture (UiAutomator2); mobile: swipe, scroll, touchAndHold (XCUITest).", "Simpler and often more reliable than raw actions."]],
        ["Deprecated", ["TouchAction and MultiTouchAction were removed in newer clients; migrate to W3C actions or mobile: commands."]],
      ],
      tip: ["Wrap gestures in helper methods (swipeUp, longPress).", "Use relative coordinates from element or screen size.", "Prefer mobile: commands where available."],
      c: [["Swipe up with W3C actions and a mobile: command", "java", `Dimension size = driver.manage().window().getSize();
int x = size.width / 2, startY = (int) (size.height * 0.8), endY = (int) (size.height * 0.2);

PointerInput finger = new PointerInput(PointerInput.Kind.TOUCH, "finger");
Sequence swipe = new Sequence(finger, 1)
    .addAction(finger.createPointerMove(Duration.ZERO, PointerInput.Origin.viewport(), x, startY))
    .addAction(finger.createPointerDown(PointerInput.MouseButton.LEFT.asArg()))
    .addAction(finger.createPointerMove(Duration.ofMillis(400), PointerInput.Origin.viewport(), x, endY))
    .addAction(finger.createPointerUp(PointerInput.MouseButton.LEFT.asArg()));
driver.perform(List.of(swipe));

// Android alternative
driver.executeScript("mobile: longClickGesture", Map.of(
    "elementId", ((RemoteWebElement) item).getId(), "duration", 1500));`]],
      m: [["What replaced TouchAction in Appium 2 clients?", ["Selenium Actions only", "W3C Actions (PointerInput) and mobile: gesture commands", "JavaScript", "Nothing"], 1, "TouchAction is deprecated/removed."],
        ["How is a pinch performed with W3C actions?", ["One sequence", "Two finger sequences performed together", "A key press", "mobile: tap"], 1, "Multi-touch uses several pointers."]],
      q: [["Why base swipe coordinates on screen size?", "Devices have different resolutions; percentages of the window size make the same gesture work across phones and tablets.", "basic"]],
    },
    "Native, hybrid and mobile web apps": {
      n: [
        ["Three kinds", ["Native: built with platform UI toolkits; test with UiAutomator2/XCUITest locators.", "Hybrid: native shell with WebViews; switch to the WEBVIEW context to use web locators.", "Mobile web: a site in Chrome/Safari on the device; set browserName instead of app."]],
        ["Contexts", ["driver.getContextHandles() lists NATIVE_APP and WEBVIEW_*; driver.context(name) switches.", "Android WebViews must be debuggable (setWebContentsDebuggingEnabled) and need a matching chromedriver (Appium can auto-download)."]],
        ["Mobile web", ["Capabilities: platformName Android, browserName Chrome; then normal WebDriver commands.", "Use for responsive and mobile browser-specific checks."]],
      ],
      tip: ["Switch back to NATIVE_APP for native dialogs.", "Enable chromedriver autodownload on Android (--allow-insecure chromedriver_autodownload).", "Wait for the WEBVIEW context to appear before switching."],
      c: [["Switching to a WebView", "java", `WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
wait.until(d -> ((SupportsContextSwitching) d).getContextHandles().size() > 1);

Set<String> contexts = driver.getContextHandles();       // [NATIVE_APP, WEBVIEW_com.shop]
String web = contexts.stream().filter(c -> c.startsWith("WEBVIEW")).findFirst().orElseThrow();
driver.context(web);
driver.findElement(By.cssSelector("#promo-code")).sendKeys("SAVE10");

driver.context("NATIVE_APP");                             // back to native UI
driver.findElement(AppiumBy.accessibilityId("apply")).click();`]],
      m: [["How do you use CSS selectors inside a hybrid app?", ["You can't", "Switch to the WEBVIEW context first", "Use XPath only", "Use mobile: commands"], 1, "Web locators work in the web context."],
        ["What must an Android WebView enable to be automated?", ["Hardware acceleration", "Web contents debugging", "JavaScript off", "Dark mode"], 1, "setWebContentsDebuggingEnabled(true) in debug builds."]],
      q: [["Mobile web vs hybrid app testing: what changes?", "Mobile web uses browserName and runs entirely in the web context; hybrid uses the app and needs context switching between native and WebView parts.", "mid"]],
    },
    "Waits and synchronisation on mobile": {
      n: [
        ["Explicit waits", ["WebDriverWait with ExpectedConditions (visibility, clickability) works with Appium drivers.", "Custom conditions for app states: spinner gone, list populated, keyboard hidden."]],
        ["Driver settings", ["UiAutomator2 waitForIdleTimeout controls how long it waits for the app to be idle; animations can slow everything.", "Disable animations on test devices (developer options or adb settings)."]],
        ["Flakiness causes", ["Slow devices, network, animations, system dialogs (permissions, updates), keyboard covering elements.", "Handle permissions with capabilities or explicit steps."]],
      ],
      tip: ["Disable animations on emulators in CI.", "Avoid implicit waits with explicit ones.", "Hide the keyboard before tapping elements below it."],
      c: [["Disable animations and wait for a list", "bash", `adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0

# Java:
# new WebDriverWait(driver, Duration.ofSeconds(20)).until(
#     ExpectedConditions.numberOfElementsToBeMoreThan(AppiumBy.accessibilityId("order-row"), 0));`]],
      m: [["Which setting change reduces flakiness most on emulators?", ["Higher resolution", "Disabling animations", "More RAM only", "Dark mode"], 1, "Animations cause timing issues."],
        ["Can WebDriverWait be used with Appium?", ["No", "Yes, with standard or custom conditions", "Only on iOS", "Only for web contexts"], 1, "Appium drivers are WebDrivers."]],
      q: [["A tap fails because the keyboard covers the button. What do you do?", "Hide the keyboard (driver.hideKeyboard() or pressing Done/back), or scroll the element into view, then wait for it to be clickable and tap.", "basic"]],
    },
    "Real devices, emulators and device clouds": {
      n: [
        ["Emulators and simulators", ["Fast to start, scriptable, free; ideal for most functional tests and CI.", "Miss real hardware behaviour: camera, sensors, performance, OEM skins, battery and network."]],
        ["Real devices", ["Needed for performance, hardware features, push notifications, OEM-specific bugs and final release checks.", "In-house labs need maintenance (cables, updates, reboots)."]],
        ["Device clouds", ["BrowserStack, Sauce Labs, AWS Device Farm, LambdaTest: many real devices with video, logs and parallel runs.", "Pick the device matrix from your user analytics."]],
      ],
      tip: ["Run most tests on emulators, a smaller set on real devices.", "Use cloud videos and logs for failures.", "Update the device matrix every quarter."],
      c: [["Connecting to a device cloud (Java)", "java", `UiAutomator2Options options = new UiAutomator2Options()
    .setPlatformVersion("14")
    .setDeviceName("Samsung Galaxy S23")
    .setApp("bs://<uploaded-app-id>");
options.setCapability("bstack:options", Map.of(
    "projectName", "Shop app", "buildName", System.getenv("BUILD_ID"),
    "video", true, "networkLogs", true));

AndroidDriver driver = new AndroidDriver(
    new URL("https://" + user + ":" + key + "@hub.browserstack.com/wd/hub"), options);`]],
      m: [["Which test needs a real device?", ["Login form validation", "Camera-based barcode scanning performance", "Text of a label", "Navigation flow"], 1, "Hardware behaviour isn't emulated well."],
        ["How should you choose devices for a cloud matrix?", ["Newest only", "From your real user analytics", "Randomly", "Cheapest"], 1, "Cover what users actually use."]],
      q: [["How would you split mobile tests between emulators and real devices?", "Run the full functional suite on emulators/simulators on every build, and a smaller smoke/critical set plus hardware-dependent tests on real devices (cloud or lab) before release.", "mid"]],
    },
    "App state: install, reset and permissions": {
      n: [
        ["Reset strategies", ["Default: app data reset between sessions where applicable.", "noReset: true keeps app data (fast, preserves login); fullReset: true uninstalls and reinstalls (clean, slow)."]],
        ["Managing the app in tests", ["driver.installApp, removeApp, activateApp(bundle/package), terminateApp, isAppInstalled.", "Android: mobile: clearApp to wipe data; deep links (mobile: deepLink) to jump to screens."]],
        ["Permissions", ["Android: appium:autoGrantPermissions true, or adb pm grant.", "iOS: appium:autoAcceptAlerts or handle alerts explicitly; mobile: setPermission on simulators."]],
      ],
      tip: ["Use deep links to skip navigation to the screen under test.", "Use fullReset only when you must test first-run flows.", "Keep at least one test that walks through permission dialogs."],
      c: [["Resetting and deep linking", "java", `// Clean data without reinstalling (Android)
driver.executeScript("mobile: clearApp", Map.of("appId", "com.shop"));
driver.activateApp("com.shop");

// Jump straight to a product screen
driver.executeScript("mobile: deepLink", Map.of(
    "url", "shop://product/42", "package", "com.shop"));

// Restart the app
driver.terminateApp("com.shop");
driver.activateApp("com.shop");`]],
      m: [["What does fullReset do?", ["Keeps data", "Uninstalls and reinstalls the app", "Restarts the device", "Clears logs"], 1, "Clean but slow."],
        ["How do you skip runtime permission dialogs on Android?", ["noReset", "autoGrantPermissions", "fullReset", "autoWebview"], 1, "Grants permissions on install."]],
      q: [["How can deep links speed up mobile tests?", "They open a specific screen directly with the needed parameters, skipping slow and flaky navigation; keep a few tests that navigate normally.", "mid"]],
    },
    "Parallel runs on many devices": {
      n: [
        ["One session per device", ["Each test thread needs its own driver bound to a device via appium:udid.", "Ports must be unique: appium:systemPort (UiAutomator2, e.g. 8200+), chromedriverPort, and appium:wdaLocalPort (XCUITest)."]],
        ["Servers", ["One Appium server can handle several sessions; some teams run one server per device for isolation.", "Selenium Grid 4 can route to Appium nodes; clouds handle this for you."]],
        ["Test design", ["Independent tests with unique data; ThreadLocal drivers like in Selenium.", "Balance long tests across devices."]],
      ],
      tip: ["Allocate ports from a device config file.", "Restart flaky devices between runs.", "Record which device a failure happened on."],
      c: [["Per-device options", "java", `record Device(String udid, int systemPort) {}

static AndroidDriver start(Device d) throws MalformedURLException {
  UiAutomator2Options o = new UiAutomator2Options()
      .setUdid(d.udid())
      .setSystemPort(d.systemPort())
      .setApp(APK);
  return new AndroidDriver(new URL("http://127.0.0.1:4723"), o);
}

// devices: emulator-5554 → 8201, emulator-5556 → 8202, ...
// a ThreadLocal<AndroidDriver> holds each thread's session`]],
      m: [["Why do parallel Android sessions need different systemPort values?", ["Licensing", "Each UiAutomator2 server on the host needs its own port", "For screenshots", "They don't"], 1, "Port clashes stop sessions starting."],
        ["Which capability pins a session to a specific device?", ["deviceName", "udid", "platformVersion", "app"], 1, "udid identifies the device."]],
      q: [["How do you run the same suite on 5 Android emulators in parallel?", "Start 5 emulators, map each to a udid and unique systemPort/chromedriverPort, use a ThreadLocal driver per test thread with 5 threads, and keep tests independent with their own data.", "senior"]],
    },
    "Appium in CI": {
      n: [
        ["Android in CI", ["Linux runners with KVM: start an emulator headless (-no-window -no-audio), wait for boot (sys.boot_completed), install Appium and drivers, run tests.", "reactivecircus/android-emulator-runner GitHub Action simplifies it."]],
        ["iOS in CI", ["macOS runners with Xcode and simulators; build WebDriverAgent once and reuse (prebuilt WDA) to save time."]],
        ["Artifacts", ["Appium server logs, device logcat/syslog, screenshots, screen recordings (startRecordingScreen), JUnit/Allure reports."]],
      ],
      tip: ["Cache the Android SDK and AVD images.", "Use device clouds when CI hardware is limited.", "Always upload Appium logs on failure."],
      c: [["GitHub Actions Android job", "yaml", `jobs:
  android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Enable KVM
        run: |
          echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666"' | sudo tee /etc/udev/rules.d/99-kvm.rules
          sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
      - run: npm install -g appium && appium driver install uiautomator2
      - uses: reactivecircus/android-emulator-runner@v2
        with:
          api-level: 34
          disable-animations: true
          script: |
            appium --log appium.log &
            ./gradlew test -Dplatform=android
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: appium-logs, path: appium.log }`]],
      m: [["Which artifact best explains a session that failed to start?", ["The JUnit report", "The Appium server log", "The APK", "A screenshot"], 1, "Server logs show capability and driver errors."],
        ["What speeds up iOS CI runs?", ["Using XPath", "Prebuilding and reusing WebDriverAgent", "Disabling simulators", "fullReset"], 1, "WDA builds are slow."]],
      q: [["How do you record video of a failing mobile test?", "Call driver.startRecordingScreen() at the start, and in the failure hook stopRecordingScreen() returns base64 video to save as an artifact (clouds record automatically).", "mid"]],
    },
    "Page objects for mobile": {
      n: [
        ["Screen objects", ["One class per screen with actions (login, addToCart) and locators.", "A base interface per screen with Android and iOS implementations, or one class with platform-specific locators."]],
        ["Annotations", ["java-client's @AndroidFindBy and @iOSXCUITFindBy on the same field with AppiumFieldDecorator pick the right locator per platform.", "Accessibility ids shared across platforms reduce duplication."]],
        ["Platform-agnostic tests", ["Tests call screen methods only; a factory creates the right implementation from the platform setting."]],
      ],
      tip: ["Push for identical accessibility ids on both apps.", "Keep gestures in a shared helper.", "Don't put assertions in screen objects."],
      c: [["Cross-platform screen object", "java", `public class LoginScreen {
  @AndroidFindBy(accessibility = "email") @iOSXCUITFindBy(accessibility = "email")
  private WebElement email;

  @AndroidFindBy(accessibility = "password") @iOSXCUITFindBy(accessibility = "password")
  private WebElement password;

  @AndroidFindBy(id = "com.shop:id/login") @iOSXCUITFindBy(iOSNsPredicate = "label == 'Log in'")
  private WebElement submit;

  public LoginScreen(AppiumDriver driver) {
    PageFactory.initElements(new AppiumFieldDecorator(driver, Duration.ofSeconds(10)), this);
  }

  public HomeScreen loginAs(String user, String pass) {
    email.sendKeys(user); password.sendKeys(pass); submit.click();
    return new HomeScreen(driver);
  }
}`]],
      m: [["Which decorator makes @AndroidFindBy/@iOSXCUITFindBy work?", ["PageFactory alone", "AppiumFieldDecorator", "LocatorFactory", "MobileBy"], 1, "It resolves platform-specific annotations."],
        ["What makes one locator work on both platforms?", ["XPath", "Shared accessibility ids", "CSS", "Coordinates"], 1, "Accessibility id maps to both."]],
      q: [["How do you share tests between Android and iOS apps that differ slightly?", "Keep tests platform-agnostic, use screen interfaces with platform implementations (or dual annotations), shared accessibility ids, and handle real flow differences inside screen methods.", "senior"]],
    },
    "Appium interview questions": {
      n: [
        ["Architecture", ["Client, server, drivers and plugins in Appium 2; W3C protocol; UiAutomator2/Espresso/XCUITest.", "How iOS automation uses WebDriverAgent."]],
        ["Practical topics", ["Capabilities, locators (accessibility id first), gestures with W3C actions, contexts for hybrid apps, waits, app reset strategies.", "Parallel runs (udid, ports), emulators vs real devices, clouds, CI."]],
        ["Experience", ["A flaky mobile test you fixed: cause (animations, keyboard, slow device) and fix.", "Framework design: screen objects, config, reporting."]],
      ],
      tip: ["Know UiAutomator2 vs Espresso trade-offs.", "Explain how you'd test push notifications or deep links.", "Mention accessibility ids as a team practice."],
      c: [["Minimal cross-platform test", "java", `@Test
void logsIn() {
  LoginScreen login = Screens.login(driver());           // Android or iOS implementation
  HomeScreen home = login.loginAs("ada@test.dev", "secret");
  new WebDriverWait(driver(), Duration.ofSeconds(15))
      .until(d -> home.isDisplayed());
  assertEquals("Hi, Ada", home.greeting());
}`]],
      m: [["Which component runs on iOS devices to execute XCUITest commands?", ["UiAutomator2 server", "WebDriverAgent", "chromedriver", "Espresso server"], 1, "WDA is built and installed by the XCUITest driver."],
        ["Espresso driver vs UiAutomator2: Espresso…", ["Works on iOS", "Runs inside the app process, giving faster, more synchronised tests", "Can't test native apps", "Needs no APK"], 1, "But it needs the app's source/build info."]],
      q: [["How would you test a push notification end to end with Appium?", "Trigger the push from the backend (or a provider test API), open the notification shade (Android: driver.openNotifications(); iOS: swipe down from the top in the springboard context), assert the notification text, tap it and verify the app opens the right screen.", "senior"]],
    },
  },
  pytest: {
    "Test discovery and plain assert": {
      n: [
        ["Discovery", ["Files test_*.py or *_test.py; functions test_*; classes Test* (no __init__) with test_* methods.", "testpaths in config limits where pytest looks."]],
        ["Assertion rewriting", ["Plain assert x == y shows both values and a diff on failure; no assertEqual methods needed.", "Works for dicts, lists, strings with detailed diffs."]],
        ["Running", ["pytest, pytest path/to/test_file.py::test_name, -k \"expr\", -q / -v.", "Exit codes: 0 passed, 1 failures, 5 no tests collected."]],
      ],
      tip: ["Keep tests small and named by behaviour.", "Use approx for floats: assert x == pytest.approx(0.3).", "Don't put asserts with side effects."],
      c: [["Plain asserts and approx", "python", `# test_cart.py
import pytest
from shop.cart import Cart

def test_empty_cart_total_is_zero():
    assert Cart().total() == 0

def test_total_with_tax():
    cart = Cart(tax_rate=0.2)
    cart.add("mug", price=10.0, qty=3)
    assert cart.total() == pytest.approx(36.0)

class TestDiscounts:
    def test_code_is_case_insensitive(self):
        assert Cart().apply_code("save10") == Cart().apply_code("SAVE10")`]],
      m: [["How do you compare floats safely in pytest?", ["assert a == b", "assert a == pytest.approx(b)", "assertAlmostEqual", "round both"], 1, "approx handles tolerance."]],
      q: [["How do you run a single test function?", "pytest tests/test_cart.py::test_total_with_tax (or ::TestClass::test_method), or filter by name with -k.", "basic"]],
    },
    "Fixtures and scopes": {
      n: [
        ["Fixtures", ["@pytest.fixture functions provide setup; tests request them by naming parameters.", "Fixtures can use other fixtures, forming a dependency graph."]],
        ["Scopes", ["function (default, fresh each test), class, module, package, session (once per run).", "Broader scopes save time but share state; keep them read-only or reset."]],
        ["autouse and params", ["autouse=True applies a fixture to all tests in scope (e.g. freezing time).", "params=[...] runs dependent tests once per value (request.param)."]],
      ],
      tip: ["Use session scope for expensive resources (DB engine, browser).", "Use function scope for mutable data.", "Avoid autouse unless truly global."],
      m: [["A module-scoped fixture returns a list that one test appends to. What happens?", ["Each test gets a new list", "Later tests in the module see the modified list", "pytest raises an error", "The fixture is re-run"], 1, "Broader scopes share the same object."]],
      q: [["How do you share one database container across all tests but give each test clean data?", "Create the container/engine in a session-scoped fixture and use a function-scoped fixture that opens a transaction (or truncates tables) per test and rolls back afterwards.", "senior"]],
    },
    "conftest.py and sharing fixtures": {
      n: [
        ["What conftest.py does", ["Fixtures and hooks in a conftest.py are available to all tests in that directory and below, without imports.", "Multiple conftest files can exist at different levels; closer ones override."]],
        ["Hooks", ["pytest_addoption (custom CLI flags), pytest_configure, pytest_collection_modifyitems, pytest_runtest_makereport (e.g. screenshots on failure)."]],
        ["Organisation", ["Root conftest for global fixtures; per-folder conftest for API/UI specifics.", "Large fixture sets can live in plugin modules loaded via pytest_plugins."]],
      ],
      tip: ["Don't import from conftest; pytest loads it.", "Keep conftest files focused; split big ones.", "Use --fixtures to list available fixtures."],
      c: [["A custom option and a shared fixture", "python", `# conftest.py (project root)
import pytest
import httpx

def pytest_addoption(parser):
    parser.addoption("--base-url", default="http://localhost:8000")

@pytest.fixture(scope="session")
def base_url(request):
    return request.config.getoption("--base-url")

@pytest.fixture
def client(base_url):
    with httpx.Client(base_url=base_url, timeout=10) as c:
        yield c

# run: pytest --base-url https://staging.example.com`]],
      m: [["How do tests access fixtures in conftest.py?", ["import conftest", "By naming them as parameters, no import", "Through globals", "With @use"], 1, "pytest injects them."],
        ["Which hook adds a command-line option?", ["pytest_configure", "pytest_addoption", "pytest_sessionstart", "pytest_runtest_call"], 1, "parser.addoption(...)."]],
      q: [["How do you take a screenshot automatically when a UI test fails in pytest?", "Implement pytest_runtest_makereport as a hookwrapper in conftest.py, check report.when == \"call\" and report.failed, get the page/driver fixture from item.funcargs, and save or attach a screenshot.", "senior"]],
    },
    "yield fixtures and factories": {
      n: [
        ["yield fixtures", ["Code before yield is setup, the yielded value goes to the test, code after yield is teardown (runs even if the test fails).", "Use them for connections, temp resources and created data."]],
        ["Factory fixtures", ["Return a function that creates objects; track them for cleanup.", "Tests create as many as they need with custom fields."]],
        ["Alternatives", ["request.addfinalizer(fn) for teardown; factory_boy for model factories."]],
      ],
      tip: ["Clean up in reverse order of creation.", "Give factories sensible defaults.", "Keep teardown robust (ignore already-deleted)."],
      c: [["A user factory with cleanup", "python", `import itertools, pytest

@pytest.fixture
def make_user(api):
    created = []
    counter = itertools.count()

    def _make(role="viewer", **overrides):
        data = {"email": f"user{next(counter)}-{id(created)}@test.dev", "role": role, **overrides}
        user = api.post("/users", json=data).json()
        created.append(user["id"])
        return user

    yield _make
    for uid in reversed(created):
        api.delete(f"/users/{uid}")

def test_admin_can_delete_viewer(make_user, api_as):
    admin, viewer = make_user(role="admin"), make_user()
    assert api_as(admin).delete(f"/users/{viewer['id']}").status_code == 204`]],
      m: [["When does the code after yield in a fixture run?", ["Never", "After the test, even if it failed", "Only if the test passed", "Before the test"], 1, "It's teardown."],
        ["Why use a factory fixture?", ["Faster imports", "Tests can create several customised objects", "To skip tests", "To parametrize"], 1, "One fixture value isn't enough."]],
      q: [["yield fixture vs request.addfinalizer?", "Both register teardown; yield is simpler and keeps setup and teardown together, while addfinalizer lets you register several cleanups conditionally during setup.", "mid"]],
    },
    "Built-in fixtures: tmp_path, capsys, caplog": {
      n: [
        ["Files", ["tmp_path gives a unique pathlib.Path per test; tmp_path_factory for session-scoped temp dirs.", "No cleanup code needed."]],
        ["Output and logs", ["capsys.readouterr() returns captured stdout/stderr; capfd for file-descriptor level.", "caplog captures log records: caplog.set_level(logging.INFO), caplog.text, caplog.records."]],
        ["Others", ["monkeypatch (patching), request (test context), recwarn / pytest.warns (warnings), pytestconfig, cache."]],
      ],
      tip: ["Use tmp_path instead of writing to the repo.", "Assert on log messages for important warnings.", "Use pytest.warns for deprecation tests."],
      c: [["Testing files, prints and logs", "python", `import logging

def test_export_writes_csv(tmp_path):
    out = tmp_path / "report.csv"
    export_report(out)
    assert out.read_text().splitlines()[0] == "id,name,total"

def test_cli_prints_summary(capsys):
    main(["--summary"])
    out, err = capsys.readouterr()
    assert "3 orders" in out and err == ""

def test_warns_on_missing_config(caplog):
    caplog.set_level(logging.WARNING)
    load_config("missing.toml")
    assert "using defaults" in caplog.text`]],
      m: [["Which fixture captures printed output?", ["caplog", "capsys", "tmp_path", "recwarn"], 1, "capsys.readouterr()."],
        ["What does tmp_path provide?", ["A string path in /tmp", "A unique pathlib.Path directory per test", "A file handle", "A mock filesystem"], 1, "Real temporary directory."]],
      q: [["How do you test that a function logs an error?", "Use caplog: set the level, call the function, then assert on caplog.records (level and message) or caplog.text.", "basic"]],
    },
    "Parametrize": {
      n: [
        ["Basics", ["@pytest.mark.parametrize(\"a,b,expected\", [(1, 2, 3), (2, 2, 4)]) creates one test per tuple.", "ids=[...] or pytest.param(..., id=\"negative\") for readable names."]],
        ["Advanced", ["Stack decorators for a cartesian product; pytest.param(..., marks=pytest.mark.xfail) for known failures.", "indirect=True passes values to fixtures instead of the test."]],
        ["Fixture parametrization", ["@pytest.fixture(params=[\"sqlite\", \"postgres\"]) runs every dependent test per backend."]],
      ],
      tip: ["Name cases with ids.", "Keep rows small; complex setups belong in fixtures.", "Include edge cases explicitly."],
      c: [["Parametrize with ids and marks", "python", `import pytest

@pytest.mark.parametrize(
    "email, valid",
    [
        pytest.param("ada@example.com", True, id="simple"),
        pytest.param("ADA@EXAMPLE.COM", True, id="uppercase"),
        pytest.param("ada@", False, id="no-domain"),
        pytest.param("", False, id="empty"),
        pytest.param("a" * 300 + "@x.com", False, id="too-long"),
        pytest.param("ada+tag@example.com", True, id="plus", marks=pytest.mark.xfail(reason="BUG-123")),
    ],
)
def test_email_validation(email, valid):
    assert is_valid_email(email) is valid`]],
      m: [["What do two stacked parametrize decorators produce?", ["Only the first set", "Every combination (cartesian product)", "An error", "Zipped pairs"], 1, "Useful for matrices."],
        ["What does indirect=True do?", ["Skips tests", "Passes values to a fixture of the same name", "Randomises order", "Runs in parallel"], 1, "The fixture receives request.param."]],
      q: [["How do you mark one parametrized case as expected to fail?", "Wrap it in pytest.param(..., marks=pytest.mark.xfail(reason=\"...\")) so only that case is xfail.", "mid"]],
    },
    "Markers: skip, xfail and custom": {
      n: [
        ["Built-in markers", ["@pytest.mark.skip(reason=...), skipif(condition, reason=...), xfail(reason=..., strict=True).", "pytest.skip() inside a test for runtime conditions; importorskip for optional dependencies."]],
        ["Custom markers", ["@pytest.mark.smoke, @pytest.mark.slow; register them in config (markers = ...) and use --strict-markers to catch typos.", "Select with -m \"smoke and not slow\"."]],
        ["xfail semantics", ["xfail: expected failure; if it passes it's XPASS (fails the run when strict=True).", "Use for known bugs with a ticket, not as a permanent state."]],
      ],
      tip: ["Always give skip/xfail a reason.", "Use strict xfail so fixed bugs are noticed.", "Register every custom marker."],
      c: [["Markers in practice", "python", `import sys, pytest

@pytest.mark.smoke
def test_homepage_loads(client):
    assert client.get("/").status_code == 200

@pytest.mark.skipif(sys.platform == "win32", reason="uses fork")
def test_worker_pool(): ...

@pytest.mark.xfail(reason="BUG-482 rounding", strict=True)
def test_rounding_half_even():
    assert round_money(2.675) == 2.68

# pyproject.toml
# [tool.pytest.ini_options]
# markers = ["smoke: fast critical checks", "slow: takes > 5 s"]
# addopts = "--strict-markers"`]],
      m: [["What does strict=True on xfail do?", ["Skips the test", "Fails the run if the test unexpectedly passes", "Retries it", "Hides it"], 1, "XPASS becomes a failure."],
        ["How do you run smoke tests that aren't slow?", ["-k smoke", "-m \"smoke and not slow\"", "--smoke", "-x smoke"], 1, "Marker expressions."]],
      q: [["Why use --strict-markers?", "Unregistered markers then cause errors, so a typo like @pytest.mark.smok doesn't silently exclude a test from smoke runs.", "mid"]],
    },
    "Testing exceptions with pytest.raises": {
      n: [
        ["Usage", ["with pytest.raises(ValueError): call() fails the test if no ValueError (or subclass) is raised.", "match=\"regex\" checks the message (re.search)."]],
        ["Inspecting", ["with pytest.raises(MyError) as excinfo: ...; then excinfo.value.code, excinfo.type, str(excinfo.value).", "Exception groups: pytest.RaisesGroup (newer) or excinfo.group_contains."]],
        ["Good practice", ["Keep only the raising call inside the block.", "Use re.escape when matching messages with special characters."]],
      ],
      tip: ["Match messages to make sure the right error was raised.", "Don't catch Exception broadly.", "Test error attributes, not only messages."],
      c: [["Checking type, message and attributes", "python", `import re, pytest

def test_rejects_negative_quantity():
    with pytest.raises(ValueError, match=r"quantity must be > 0"):
        Cart().add("mug", price=10, qty=-1)

def test_payment_error_has_code():
    with pytest.raises(PaymentError) as excinfo:
        charge(card="4000000000000002", amount=10)
    assert excinfo.value.code == "card_declined"

def test_message_with_brackets():
    with pytest.raises(KeyError, match=re.escape("[sku]")):
        lookup({}, "[sku]")`]],
      m: [["What does match= use to check the message?", ["Equality", "re.search with a regex", "startswith", "contains (no regex)"], 1, "Escape special characters."],
        ["How do you read the raised exception object?", ["pytest.last_error", "excinfo.value from 'as excinfo'", "sys.exc_info only", "You can't"], 1, "ExceptionInfo wraps it."]],
      q: [["Why keep only the raising line inside pytest.raises?", "Setup code inside the block could raise the same exception type and make the test pass for the wrong reason.", "mid"]],
    },
    "Mocking: monkeypatch, unittest.mock and pytest-mock": {
      n: [
        ["monkeypatch", ["monkeypatch.setattr(module, \"name\", fake), setenv/delenv, setitem, chdir; undone automatically after the test.", "Great for env vars and simple replacements."]],
        ["unittest.mock and pytest-mock", ["mocker.patch(\"app.services.mailer.send\") replaces an object and returns a MagicMock; assert_called_once_with.", "mocker.spy(obj, \"method\") wraps real behaviour; autospec=True keeps signatures."]],
        ["Patch where it's used", ["Patch the name in the module that looks it up (app.orders.send_email), not where it's defined, when the module did from x import y."]],
      ],
      tip: ["Use autospec to catch wrong call signatures.", "Mock boundaries (HTTP, time, email), not your own logic.", "Prefer respx/responses for HTTP mocking."],
      c: [["monkeypatch and mocker", "python", `def test_uses_api_key_from_env(monkeypatch):
    monkeypatch.setenv("PAYMENTS_KEY", "test_123")
    assert build_client().api_key == "test_123"

def test_order_sends_confirmation(mocker):
    send = mocker.patch("shop.orders.send_email", autospec=True)   # where it's looked up
    place_order(user_id=1, sku="MUG")
    send.assert_called_once_with("ada@x.dev", subject="Order confirmed", order_id=mocker.ANY)

def test_retries_once_on_timeout(mocker):
    fetch = mocker.patch("shop.rates.fetch_rate", side_effect=[TimeoutError, 1.1])
    assert get_rate("EUR") == 1.1
    assert fetch.call_count == 2`]],
      m: [["Where should you patch send_email if orders.py does `from mail import send_email`?", ["mail.send_email", "orders.send_email", "builtins.send_email", "Either works"], 1, "orders has its own reference."],
        ["What does autospec=True add?", ["Speed", "The mock enforces the real function's signature", "Logging", "Async support only"], 1, "Wrong calls raise TypeError."]],
      q: [["What does side_effect allow that return_value doesn't?", "Raising exceptions, returning different values on successive calls (iterable), or running a function to compute the result from arguments.", "mid"]],
    },
    "Plugins: xdist, cov and html": {
      n: [
        ["pytest-xdist", ["pytest -n auto runs tests across CPU cores; --dist loadscope groups by module/class, loadgroup by xdist_group marker.", "Tests must be independent; session fixtures run once per worker."]],
        ["pytest-cov", ["pytest --cov=src --cov-report=term-missing --cov-report=xml; --cov-fail-under=80.", "Branch coverage: --cov-branch."]],
        ["Reporting and others", ["pytest-html for HTML reports; Allure (allure-pytest); pytest-rerunfailures for retries; pytest-timeout; pytest-randomly to shuffle order.", "Install only what you use."]],
      ],
      tip: ["Use worker_id to give each xdist worker its own database.", "Fail CI under a coverage threshold.", "Shuffle order occasionally to find hidden dependencies."],
      c: [["Per-worker database with xdist", "python", `# conftest.py
import pytest

@pytest.fixture(scope="session")
def db_url(worker_id):
    # "master" when not running under xdist, otherwise "gw0", "gw1", ...
    name = "test" if worker_id == "master" else f"test_{worker_id}"
    create_database(name)
    yield f"postgresql://localhost/{name}"
    drop_database(name)

# run: pytest -n auto --cov=shop --cov-branch --cov-report=xml --cov-fail-under=85`]],
      m: [["How do you run tests on all CPU cores?", ["pytest --parallel", "pytest -n auto (pytest-xdist)", "pytest -j", "pytest --cores"], 1, "xdist distributes tests."],
        ["What is worker_id under xdist?", ["The test name", "gw0, gw1, ... per worker (master without xdist)", "The PID", "A random UUID"], 1, "Use it to isolate resources."]],
      q: [["Tests pass serially but fail with -n auto. Why?", "Shared state: same database rows, files or ports used by several workers, or order dependencies; isolate resources per worker (worker_id) and make tests independent.", "senior"]],
    },
    "Async tests": {
      n: [
        ["pytest-asyncio", ["@pytest.mark.asyncio on async def tests, or asyncio_mode = \"auto\" in config to treat all async tests that way.", "Async fixtures with @pytest_asyncio.fixture (strict mode) or plain @pytest.fixture in auto mode."]],
        ["anyio", ["The anyio plugin (@pytest.mark.anyio) runs tests on asyncio or trio; common with FastAPI/httpx.", "anyio_backend fixture selects the backend."]],
        ["Testing async apps", ["httpx.AsyncClient(transport=ASGITransport(app=app), base_url=\"http://test\") calls FastAPI apps in-process.", "Mock async functions with AsyncMock (mocker.AsyncMock)."]],
      ],
      tip: ["Pick one plugin (pytest-asyncio or anyio) per project.", "Set loop scope deliberately for session async fixtures.", "Use AsyncMock for awaited dependencies."],
      c: [["Async FastAPI test", "python", `import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app

@pytest.fixture
async def client():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c

@pytest.mark.anyio
async def test_create_item(client, mocker):
    mocker.patch("app.routes.notify", new_callable=mocker.AsyncMock)
    res = await client.post("/items", json={"name": "Mug"})
    assert res.status_code == 201
    assert res.json()["name"] == "Mug"`]],
      m: [["Which mock type supports await?", ["MagicMock", "AsyncMock", "Mock", "PropertyMock"], 1, "Awaiting returns its return_value."],
        ["What does asyncio_mode = \"auto\" do?", ["Runs tests in parallel", "Treats async tests and fixtures as asyncio without markers", "Disables asyncio", "Enables trio"], 1, "Less boilerplate."]],
      q: [["How do you test a FastAPI endpoint without starting a server?", "Use httpx.AsyncClient with ASGITransport(app=app) (or FastAPI's TestClient for sync tests) to call the app in-process, overriding dependencies as needed.", "mid"]],
    },
    "Configuration: pyproject and pytest.ini": {
      n: [
        ["Where", ["[tool.pytest.ini_options] in pyproject.toml, pytest.ini, tox.ini or setup.cfg; the first found from the rootdir wins.", "pytest 9 also supports a native [tool.pytest] TOML table."]],
        ["Common settings", ["testpaths, addopts (\"-ra --strict-markers\"), markers, python_files, filterwarnings (\"error\" to fail on warnings), xfail_strict, log_cli.", "minversion and required_plugins to enforce the environment."]],
        ["Consistency", ["Same config for local and CI; CI adds flags like --junitxml=report.xml."]],
      ],
      tip: ["Turn warnings into errors to catch deprecations early.", "Use -ra to summarise skips and xfails.", "Keep addopts short; put heavy plugins behind CI flags."],
      c: [["pyproject.toml", "toml", `[tool.pytest.ini_options]
minversion = "8.0"
testpaths = ["tests"]
addopts = "-ra --strict-markers --strict-config"
xfail_strict = true
markers = [
  "smoke: fast critical checks",
  "slow: takes more than 5 seconds",
  "integration: needs external services",
]
filterwarnings = ["error", "ignore::DeprecationWarning:third_party_pkg.*"]
asyncio_mode = "auto"`]],
      m: [["What does filterwarnings = [\"error\"] do?", ["Hides warnings", "Turns warnings into test failures", "Logs warnings", "Nothing"], 1, "Catches deprecations early."],
        ["Where can pytest config live?", ["Only pytest.ini", "pyproject.toml, pytest.ini, tox.ini or setup.cfg", "Only setup.py", "Environment variables only"], 1, "Several files are supported."]],
      q: [["What does -ra add to the output?", "A short summary of all non-passing outcomes (skipped, xfailed, xpassed, errors, failures) with reasons at the end of the run.", "basic"]],
    },
    "Debugging failures": {
      n: [
        ["Selecting", ["-x stop at first failure, --maxfail=3, -k \"cart and not slow\", --lf (last failed), --ff (failed first), --sw (stepwise).", "-vv for full diffs, -l to show locals in tracebacks, --tb=short/long."]],
        ["Interactive", ["--pdb drops into the debugger on failure; breakpoint() inside code; --trace starts debugging at each test.", "-s disables output capture to see prints."]],
        ["Durations and logs", ["--durations=10 shows slowest tests; --log-cli-level=DEBUG streams logs live.", "pytest --setup-show shows fixture setup and teardown order."]],
      ],
      tip: ["Use --lf after fixing to rerun only failures.", "Use --setup-show to debug fixture problems.", "Remove breakpoints before committing."],
      c: [["Handy commands", "bash", `pytest -x -vv tests/test_cart.py          # stop at first failure, full diff
pytest --lf                                # rerun only last failures
pytest -k "checkout and not slow" -s       # filter, show prints
pytest --pdb                               # debugger on failure
pytest --durations=10                      # slowest tests
pytest --setup-show tests/test_api.py      # fixture order`]],
      m: [["Which flag reruns only the tests that failed last time?", ["-x", "--lf", "--ff", "-k last"], 1, "--ff runs failures first then the rest."],
        ["How do you see print() output from tests?", ["-v", "-s", "--tb=long", "-q"], 1, "Disables capturing."]],
      q: [["How do you find out why a fixture runs in the wrong order?", "Run with --setup-show to see when each fixture is set up and torn down, then check scopes and dependencies between fixtures.", "mid"]],
    },
    "UI tests with pytest-playwright and Selenium": {
      n: [
        ["pytest-playwright", ["Fixtures: page, context, browser; CLI flags --browser firefox, --headed, --base-url, --tracing retain-on-failure.", "expect(page.get_by_role(...)).to_be_visible() for auto-retrying assertions."]],
        ["Selenium with pytest", ["A driver fixture creates the WebDriver and quits it after yield; scope per test for isolation.", "Combine with page objects and a failure screenshot hook."]],
        ["Shared patterns", ["Base URL and browser from CLI options; auth state reused via storage state or cookies.", "Parallel with xdist (one browser per worker)."]],
      ],
      tip: ["Use --tracing retain-on-failure in CI.", "Give each test a fresh context.", "Keep UI tests few and focused on journeys."],
      c: [["pytest-playwright and a Selenium fixture", "python", `# Playwright
import re
from playwright.sync_api import Page, expect

def test_search(page: Page):
    page.goto("/")
    page.get_by_role("searchbox", name="Search").fill("python")
    page.keyboard.press("Enter")
    expect(page).to_have_url(re.compile(r"q=python"))
    expect(page.get_by_test_id("result")).not_to_have_count(0)

# Selenium
import pytest
from selenium import webdriver

@pytest.fixture
def driver():
    opts = webdriver.ChromeOptions()
    opts.add_argument("--headless=new")
    d = webdriver.Chrome(options=opts)
    yield d
    d.quit()

# run: pytest --base-url https://staging.example.com --browser chromium --tracing retain-on-failure`]],
      m: [["Which pytest-playwright fixture gives a fresh tab per test?", ["browser", "page", "playwright", "session"], 1, "page comes from a fresh context."],
        ["Why quit the Selenium driver after yield?", ["To save logs", "So the browser closes even if the test fails", "It's faster", "For screenshots"], 1, "Teardown always runs."]],
      q: [["How do you keep traces only for failing Playwright tests in pytest?", "Run with --tracing retain-on-failure (and --video/--screenshot options similarly); pytest-playwright saves artifacts in test-results only for failures.", "mid"]],
    },
    "API testing with pytest": {
      n: [
        ["Clients and fixtures", ["requests.Session or httpx.Client in a session fixture with base_url and auth headers.", "Factory fixtures create test data via the API and delete it afterwards."]],
        ["Assertions", ["Status, headers, JSON values; schema checks with Pydantic models (Model.model_validate(res.json())) or jsonschema.", "Negative cases via parametrize."]],
        ["Mocking external HTTP", ["respx (httpx) or responses (requests) mock third-party APIs in unit tests.", "Contract tests or staging for the real thing."]],
      ],
      tip: ["Validate responses with Pydantic models.", "Parametrize error cases.", "Log request/response on failure."],
      c: [["API tests with Pydantic validation", "python", `import pytest, httpx
from pydantic import BaseModel, EmailStr

class User(BaseModel):
    id: int
    email: EmailStr
    role: str

@pytest.fixture(scope="session")
def api(base_url, token):
    with httpx.Client(base_url=base_url, headers={"Authorization": f"Bearer {token}"}) as c:
        yield c

def test_get_user(api, make_user):
    created = make_user(role="editor")
    res = api.get(f"/users/{created['id']}")
    assert res.status_code == 200
    user = User.model_validate(res.json())        # schema check
    assert user.role == "editor"

@pytest.mark.parametrize("payload, status", [({}, 422), ({"email": "bad"}, 422)])
def test_create_user_validation(api, payload, status):
    assert api.post("/users", json=payload).status_code == status`]],
      m: [["Which library mocks httpx requests?", ["responses", "respx", "requests-mock", "vcr only"], 1, "responses targets requests."],
        ["How can Pydantic help in API tests?", ["It sends requests", "Validating response shape and types", "Parallel runs", "Reporting"], 1, "model_validate raises on mismatch."]],
      q: [["How do you organise a pytest API suite for many resources?", "Shared fixtures in conftest (client, auth, base URL), a module per resource, factory fixtures for data, Pydantic models for responses, markers for smoke/integration, and parametrized negative tests.", "mid"]],
    },
    "Pytest interview questions": {
      n: [
        ["Core", ["Discovery, plain assert and rewriting, fixtures and scopes, conftest, yield teardown, factories.", "parametrize, markers, raises, monkeypatch and mocker."]],
        ["Ecosystem", ["xdist, cov, html/Allure, asyncio/anyio, playwright, randomly, timeout, rerunfailures.", "Hooks for custom behaviour."]],
        ["pytest vs unittest", ["pytest: less boilerplate, fixtures, rich plugins, plain asserts; runs unittest tests too.", "unittest: standard library, class-based, setUp/tearDown."]],
      ],
      tip: ["Explain fixture scopes with an example.", "Show a hook you wrote.", "Talk about speeding up a slow suite."],
      c: [["Fixtures, parametrize and mocking together", "python", `import pytest

@pytest.fixture
def cart():
    return Cart(tax_rate=0.1)

@pytest.mark.parametrize("qty, expected", [(1, 11.0), (3, 33.0)], ids=["one", "three"])
def test_total(cart, qty, expected):
    cart.add("mug", price=10, qty=qty)
    assert cart.total() == pytest.approx(expected)

def test_checkout_charges_card(cart, mocker):
    charge = mocker.patch("shop.checkout.payments.charge", return_value={"ok": True})
    cart.add("mug", price=10)
    checkout(cart, card="tok_visa")
    charge.assert_called_once_with("tok_visa", 11.0)`]],
      m: [["Which fixture scope is created once for the whole run?", ["module", "session", "package", "class"], 1, "Session scope."],
        ["Can pytest run unittest-style tests?", ["No", "Yes", "Only with a plugin", "Only on Linux"], 1, "It collects unittest.TestCase classes."]],
      q: [["How would you speed up a slow pytest suite?", "Measure with --durations, widen scopes for expensive read-only fixtures, mock slow externals in unit tests, run in parallel with xdist, split slow tests behind a marker, and avoid sleeps.", "senior"]],
    },
  },
  "robot-framework": {
    "What Robot Framework is": {
      n: [
        ["The idea", ["A generic, open-source automation framework written in Python for acceptance testing, ATDD/BDD and RPA.", "Tests are tables of keywords with arguments, readable by non-programmers."]],
        ["Keyword-driven", ["Low-level keywords come from libraries (SeleniumLibrary, Browser, RequestsLibrary); you compose them into higher-level business keywords.", "Gherkin-style Given/When/Then prefixes are supported."]],
        ["Ecosystem", ["Libraries for web, API, databases, SSH, mobile (AppiumLibrary), desktop; custom libraries in Python.", "Built-in HTML log and report."]],
      ],
      tip: ["Write tests in business language.", "Keep technical details inside keywords.", "Use the RobotCode VS Code extension for editing."],
      c: [["A first test", "robotframework", `*** Settings ***
Library    Browser

*** Test Cases ***
User Can Search Products
    New Page    https://shop.example.com
    Fill Text    id=search    laptop
    Keyboard Key    press    Enter
    Get Text    h1    ==    Results for "laptop"`]],
      m: [["What is Robot Framework written in?", ["Java", "Python", "JavaScript", "Ruby"], 1, "Libraries are usually Python."]],
      q: [["Who benefits from keyword-driven tests?", "Mixed teams: testers and business people can read and write high-level tests, while engineers implement keywords and libraries.", "basic"]],
    },
    "Test file sections": {
      n: [
        ["The sections", ["*** Settings ***: libraries, resources, suite/test setup and teardown, documentation, default tags.", "*** Variables ***: suite variables.", "*** Test Cases *** (or *** Tasks *** for RPA) and *** Keywords ***: user keywords.", "*** Comments *** for notes."]],
        ["Syntax", ["Cells are separated by two or more spaces (or a pipe format); four spaces is conventional.", "Settings inside tests use brackets: [Documentation], [Tags], [Setup], [Teardown], [Template], [Timeout]."]],
        ["Files", [".robot files; a folder of files forms a suite tree; __init__.robot sets folder-level settings."]],
      ],
      tip: ["Use four spaces consistently.", "Document suites and keywords.", "Use Robotidy to format files."],
      m: [["How are cells separated in .robot files?", ["One space", "Two or more spaces (or pipes)", "Tabs only", "Commas"], 1, "One space is part of the value."],
        ["Which file configures a whole folder suite?", ["suite.robot", "__init__.robot", "settings.robot", "conftest.robot"], 1, "Folder-level settings."]],
      q: [["What goes in *** Settings *** vs [Setup] in a test?", "*** Settings *** holds suite-wide configuration (libraries, resources, Suite Setup, Test Setup defaults); [Setup] inside a test overrides the setup for that test only.", "mid"]],
    },
    "Built-in libraries": {
      n: [
        ["BuiltIn (always loaded)", ["Log, Should Be Equal, Should Contain, Run Keyword If/IF blocks, Set Variable, Sleep, Wait Until Keyword Succeeds, Evaluate, FOR loops.", "Catenate, Convert To Integer, Fail, Pass Execution."]],
        ["Standard libraries", ["Collections (lists, dicts), String, OperatingSystem (files), DateTime, Process (run commands), XML, Dialogs, Screenshot, Telnet.", "Import with Library    Collections."]],
        ["Control structures", ["Native IF / ELSE IF / ELSE, FOR, WHILE, TRY / EXCEPT, BREAK/CONTINUE, RETURN (RF 5+)."]],
      ],
      tip: ["Prefer native IF/FOR over old Run Keyword If.", "Use Wait Until Keyword Succeeds instead of Sleep.", "Evaluate is powerful; keep expressions simple."],
      c: [["Built-ins and control flow", "robotframework", `*** Settings ***
Library    Collections
Library    String

*** Test Cases ***
Totals Are Computed
    @{prices}=    Create List    10    20    30
    \${total}=    Set Variable    \${0}
    FOR    \${p}    IN    @{prices}
        \${total}=    Evaluate    \${total} + int(\${p})
    END
    Should Be Equal As Integers    \${total}    60
    IF    \${total} > 50
        Log    Big order
    ELSE
        Log    Small order
    END
    \${upper}=    Convert To Upper Case    shop
    Should Be Equal    \${upper}    SHOP`]],
      m: [["Which library is available without importing?", ["Collections", "BuiltIn", "String", "OperatingSystem"], 1, "BuiltIn is always loaded."],
        ["Which keyword retries another keyword until it passes?", ["Repeat Keyword", "Wait Until Keyword Succeeds", "Run Keyword And Ignore Error", "Sleep"], 1, "With timeout and retry interval."]],
      q: [["Why avoid Sleep in Robot tests?", "Fixed sleeps waste time when the app is fast and fail when it's slow; use library waits (Wait Until Element Is Visible) or Wait Until Keyword Succeeds.", "basic"]],
    },
    "SeleniumLibrary for web testing": {
      n: [
        ["Basics", ["Open Browser    url    chrome, Go To, Input Text, Click Button/Element, Select From List By Label, Close All Browsers.", "Locators: id:x, name:x, css:..., xpath:..., link:Text; default strategy matches id or name."]],
        ["Waiting", ["Wait Until Element Is Visible / Enabled / Contains, Wait Until Page Contains; Set Selenium Timeout and Set Selenium Implicit Wait.", "Element Should Be Visible, Element Text Should Be for assertions."]],
        ["Options", ["Open Browser    ${URL}    headlesschrome or options=add_argument(\"--headless=new\").", "Capture Page Screenshot automatically on failure (run_on_failure)."]],
      ],
      tip: ["Wrap SeleniumLibrary calls in page-level keywords.", "Set a reasonable global timeout.", "Close browsers in Suite Teardown."],
      c: [["Login with SeleniumLibrary", "robotframework", `*** Settings ***
Library           SeleniumLibrary    timeout=10s
Suite Setup       Open Browser    \${URL}    headlesschrome
Suite Teardown    Close All Browsers

*** Variables ***
\${URL}    https://shop.example.com/login

*** Test Cases ***
Valid Login
    Input Text    id:email       ada@test.dev
    Input Password    id:password    secret
    Click Button    css:[data-test=sign-in]
    Wait Until Element Is Visible    css:[data-test=user-menu]
    Element Text Should Be    css:[data-test=greeting]    Hi, Ada`]],
      m: [["Which keyword waits for an element to appear?", ["Sleep", "Wait Until Element Is Visible", "Element Should Be Visible", "Get WebElement"], 1, "Should keywords assert immediately."],
        ["How do you write a CSS locator?", ["css=.btn", "css:.btn", "#.btn", "selector(.btn)"], 1, "strategy:value (css= also works)."]],
      q: [["How do you get a screenshot on every failure with SeleniumLibrary?", "It runs Capture Page Screenshot on failure by default (run_on_failure); you can set a different keyword when importing the library, and screenshots are embedded in log.html.", "basic"]],
    },
    "Browser library (Playwright-based)": {
      n: [
        ["What it is", ["robotframework-browser drives Playwright (via a Node process): Chromium, Firefox, WebKit.", "Install: pip install robotframework-browser then rfbrowser init."]],
        ["Model", ["New Browser → New Context → New Page; contexts isolate sessions like Playwright.", "Auto-waiting for elements; assertion operators built into getters: Get Text    h1    ==    Welcome."]],
        ["Extras", ["Network: Wait For Response, Promise To; storage state save/load for login reuse; tracing and video.", "Selectors: css, xpath, text=, id=, and chained with >>."]],
      ],
      tip: ["Use getters with assertion operators instead of separate Should keywords.", "Reuse login with storage state.", "Enable tracing for CI failures."],
      c: [["Browser library test", "robotframework", `*** Settings ***
Library    Browser
Suite Setup    New Browser    chromium    headless=True

*** Test Cases ***
Add Item To Cart
    New Context    viewport={'width': 1280, 'height': 800}
    New Page    https://shop.example.com
    Click    text=Laptops
    Click    css=[data-test=product] >> nth=0
    Click    "Add to cart"
    Get Text    css=[data-test=cart-count]    ==    1
    Get Url    contains    /products/`]],
      m: [["What powers the Browser library?", ["Selenium", "Playwright", "Puppeteer", "Cypress"], 1, "It runs Playwright through Node."],
        ["How do you assert text with the Browser library?", ["Get Text then Should Be Equal only", "Get Text    selector    ==    expected", "Assert Text", "Verify Text"], 1, "Assertion operators retry."]],
      q: [["SeleniumLibrary or Browser library for a new project?", "Browser library for most new web projects: auto-waiting, contexts, network control, tracing and speed; SeleniumLibrary when you need Selenium Grid/cloud infrastructure or existing suites rely on it.", "mid"]],
    },
    "RequestsLibrary for API tests": {
      n: [
        ["Sessions", ["Create Session    api    ${BASE}    headers=${headers}; then GET On Session, POST On Session, PUT/PATCH/DELETE On Session.", "Sessionless keywords: GET, POST with full URLs."]],
        ["Status and body", ["expected_status=201 (or any) on the request; response.json() via ${resp.json()}.", "Dictionary Should Contain Key, Should Be Equal As Strings for values."]],
        ["Data", ["json=${body} for JSON bodies created with Create Dictionary; params=${query}.", "Use variables files for environments and tokens."]],
      ],
      tip: ["Assert expected_status on every call.", "Keep auth in session headers.", "Combine API setup with UI tests."],
      c: [["Create and fetch a user", "robotframework", `*** Settings ***
Library    RequestsLibrary
Library    Collections
Suite Setup    Create Session    api    \${BASE_URL}    headers=\${HEADERS}

*** Variables ***
\${BASE_URL}    https://api.example.com
&{HEADERS}     Authorization=Bearer \${TOKEN}    Content-Type=application/json

*** Test Cases ***
Create And Read User
    &{body}=    Create Dictionary    name=Ada    role=editor
    \${created}=    POST On Session    api    /users    json=\${body}    expected_status=201
    \${id}=    Set Variable    \${created.json()}[id]
    \${got}=    GET On Session    api    /users/\${id}    expected_status=200
    Should Be Equal    \${got.json()}[role]    editor`]],
      m: [["How do you assert the status code with RequestsLibrary?", ["Status Should Be only", "expected_status argument on the request keyword", "Should Be 200", "It's automatic"], 1, "Mismatches fail the keyword."],
        ["How do you send a JSON body?", ["data=", "json=${dict}", "body=json", "payload="], 1, "json= serialises the dictionary."]],
      q: [["How do you test that an API returns 404 without the keyword failing?", "Pass expected_status=404 (or expected_status=any and then check ${resp.status_code}) to the request keyword.", "basic"]],
    },
    "User keywords and arguments": {
      n: [
        ["Defining keywords", ["In *** Keywords ***, a name followed by steps; [Arguments]    ${user}    ${password}=secret for defaults; [Return] or RETURN for values.", "Embedded arguments: Keyword names like Add \"${count}\" Items To Cart."]],
        ["Layers", ["Low-level (library calls) → page/action keywords → business keywords (Login As Admin, Place Order).", "Tests use business keywords only."]],
        ["Documentation", ["[Documentation] for each keyword; libdoc generates keyword docs."]],
      ],
      tip: ["Name keywords as actions in business terms.", "Keep keywords short and reusable.", "Generate libdoc for your resource files."],
      c: [["Business keywords with arguments", "robotframework", `*** Keywords ***
Login As
    [Arguments]    \${email}    \${password}=secret
    [Documentation]    Logs in through the UI and waits for the dashboard.
    Fill Text    id=email       \${email}
    Fill Secret    id=password    $password
    Click    "Sign in"
    Get Url    contains    /dashboard

Add "\${count}" Items Of "\${sku}" To Cart
    FOR    \${i}    IN RANGE    \${count}
        Click    css=[data-sku="\${sku}"] >> text=Add
    END

Cart Total Should Be
    [Arguments]    \${expected}
    Get Text    css=[data-test=total]    ==    \${expected}

*** Test Cases ***
Editor Buys Mugs
    Login As    editor@test.dev
    Add "3" Items Of "MUG" To Cart
    Cart Total Should Be    €30.00`]],
      m: [["How do you give an argument a default value?", ["${x}:=1", "${x}=1 in [Arguments]", "default ${x} 1", "You can't"], 1, "Defaults follow = in [Arguments]."],
        ["What are embedded arguments?", ["Hidden variables", "Arguments written inside the keyword name", "Environment variables", "Library imports"], 1, "e.g. Add \"${count}\" Items."]],
      q: [["How do you keep Robot tests readable as they grow?", "Write tests with business-level user keywords, keep technical steps in lower layers and resource files, document keywords, and avoid long tests with raw library calls.", "mid"]],
    },
    "Variables and scopes": {
      n: [
        ["Types", ["Scalar ${name}, list @{items} (expanded) and dict &{user} (expanded as named args).", "Access items: ${items}[0], ${user}[email] or ${user.email}."]],
        ["Sources", ["*** Variables *** section, variable files (Python/YAML) with --variablefile, command line --variable ENV:staging, resource files.", "Built-ins: ${CURDIR}, ${OUTPUT_DIR}, ${TEST_NAME}, ${EMPTY}, ${SPACE}."]],
        ["Scopes", ["Local by default; Set Test Variable, Set Suite Variable, Set Global Variable widen scope.", "VAR syntax (RF 7) creates variables with scope=TEST/SUITE/GLOBAL."]],
      ],
      tip: ["Keep environment values in variable files.", "Avoid global variables for test data.", "Use ${EMPTY} for empty strings explicitly."],
      c: [["Variables in use", "robotframework", `*** Variables ***
\${BASE_URL}     https://staging.example.com
@{BROWSERS}     chromium    firefox
&{ADMIN}        email=admin@test.dev    role=admin

*** Test Cases ***
Variables Demo
    Log    \${ADMIN}[email]
    FOR    \${b}    IN    @{BROWSERS}
        Log    Running on \${b}
    END
    VAR    \${order_id}    A-1001    scope=SUITE
    Should Be Equal    \${order_id}    A-1001

# robot --variable BASE_URL:https://prod.example.com --variablefile env/staging.yaml tests/`]],
      m: [["Which syntax holds a dictionary?", ["${x}", "@{x}", "&{x}", "%{x}"], 2, "%{x} is an environment variable."],
        ["How do you override a variable from the command line?", ["--set", "--variable NAME:value", "-D NAME=value", "--env"], 1, "Command-line variables have high priority."]],
      q: [["What is %{HOME} in Robot Framework?", "An environment variable reference; %{NAME} reads OS environment variables, optionally with a default: %{NAME=default}.", "basic"]],
    },
    "Tags, setup and teardown": {
      n: [
        ["Tags", ["[Tags]    smoke    checkout in tests; Test Tags in settings for all tests in a file (Force Tags in older versions).", "Run with --include smoke, --exclude slow, combine with AND/OR/NOT; tags appear in reports with statistics."]],
        ["Setup and teardown", ["Suite Setup / Suite Teardown once per suite; Test Setup / Test Teardown defaults per test; [Setup]/[Teardown] override.", "Teardown runs even if the test fails; multiple keywords via Run Keywords."]],
        ["Special tags", ["robot:skip, robot:exclude, robot:continue-on-failure, robot:recursive-stop-on-failure.", "--skiponfailure tag marks failing tests as skipped (for known issues)."]],
      ],
      tip: ["Tag by type (smoke) and by feature (checkout).", "Clean up data in teardowns.", "Use tag statistics to report coverage per feature."],
      c: [["Tags and teardown", "robotframework", `*** Settings ***
Library           Browser
Suite Setup       New Browser    chromium    headless=True
Test Setup        New Page    \${URL}
Test Teardown     Run Keywords    Take Screenshot    AND    Delete Test Data
Test Tags         web

*** Test Cases ***
Guest Checkout
    [Tags]    smoke    checkout
    Checkout As Guest

Bulk Import
    [Tags]    slow    admin
    Import 10000 Products

# robot --include smoke --exclude slow tests/`]],
      m: [["Does Test Teardown run when the test fails?", ["No", "Yes", "Only with a flag", "Only for smoke tests"], 1, "Cleanup always runs."],
        ["How do you run tests tagged smoke but not slow?", ["--tags smoke", "--include smoke --exclude slow", "-m smoke", "--only smoke"], 1, "Include/exclude options."]],
      q: [["Suite Setup vs Test Setup?", "Suite Setup runs once before all tests in the suite (e.g. open browser, seed data); Test Setup runs before each test (e.g. new page, login), and can be overridden per test with [Setup].", "basic"]],
    },
    "Data-driven tests with templates": {
      n: [
        ["Test templates", ["[Template]    Login Should Fail With turns each row of the test into a call to that keyword with the row's arguments.", "Test Template in settings applies one template to every test in the file."]],
        ["Readable tables", ["One test per scenario with named rows, or one test with many rows (all rows run; failures are reported together).", "FOR loops inside templated tests for generated data."]],
        ["External data", ["DataDriver library reads CSV/Excel to generate tests.", "Good for validation matrices maintained by testers."]],
      ],
      tip: ["Name each templated test after its scenario.", "Keep the template keyword focused.", "Move large data to CSV with DataDriver."],
      c: [["Invalid login matrix", "robotframework", `*** Settings ***
Test Template    Login Should Fail With

*** Test Cases ***              EMAIL               PASSWORD    MESSAGE
Wrong Password                  ada@test.dev        nope        Invalid email or password
Unknown User                    ghost@test.dev      secret      Invalid email or password
Empty Email                     \${EMPTY}            secret      Email is required
Empty Password                  ada@test.dev        \${EMPTY}    Password is required

*** Keywords ***
Login Should Fail With
    [Arguments]    \${email}    \${password}    \${message}
    Login As    \${email}    \${password}
    Get Text    css=[role=alert]    ==    \${message}`]],
      m: [["What does [Template] do?", ["Formats the report", "Runs a keyword with each row's arguments", "Creates variables", "Imports a library"], 1, "Data-driven style."],
        ["Which library generates tests from CSV/Excel?", ["Collections", "DataDriver", "OperatingSystem", "XML"], 1, "robotframework-datadriver."]],
      q: [["When is a test template better than separate tests?", "When many cases differ only in data and expected result (validation rules, calculations); templates keep them in one readable table.", "basic"]],
    },
    "Resource files and project structure": {
      n: [
        ["Resource files", [".resource files contain *** Keywords *** and *** Variables *** (no test cases); import with Resource    ../resources/login.resource.", "Libraries imported in a resource are available to importers."]],
        ["Structure", ["tests/ (suites by feature), resources/ (pages, api, common), libraries/ (Python), variables/ (env files), results/.", "__init__.robot per folder for shared setup and tags."]],
        ["Conventions", ["One resource per page or domain area; a common.resource importing shared libraries.", "Lint with Robocop, format with Robotidy."]],
      ],
      tip: ["Use ${CURDIR} for relative imports.", "Avoid circular resource imports.", "Run Robocop in CI."],
      c: [["Project layout", "text", `project/
  tests/
    checkout/  __init__.robot   guest_checkout.robot   saved_card.robot
    api/       users.robot
  resources/
    common.resource          # Library Browser, RequestsLibrary, shared keywords
    pages/login.resource     # Login As, Logout
    pages/cart.resource
    api/users.resource
  libraries/  TestData.py   # custom Python keywords
  variables/  staging.yaml   prod.yaml
  results/
# robot --variablefile variables/staging.yaml --outputdir results tests/`]],
      m: [["Can resource files contain test cases?", ["Yes", "No, only keywords, variables and settings", "Only one", "Only templates"], 1, "Tests live in suite files."],
        ["Which tool lints Robot Framework code?", ["Robocop", "Pylint", "ESLint", "Black"], 0, "Robotidy formats."]],
      q: [["How would you structure resources for a large Robot project?", "Page/domain-level resource files with business keywords, a common resource importing libraries, Python libraries for complex logic, variable files per environment, and suites grouped by feature with __init__ files.", "mid"]],
    },
    "Custom Python libraries": {
      n: [
        ["Writing one", ["A Python module or class: each public method becomes a keyword (snake_case → Title Case).", "Use @keyword(\"Custom Name\") from robot.api.deco and @library for scope and options."]],
        ["Scope and state", ["ROBOT_LIBRARY_SCOPE = \"GLOBAL\" | \"SUITE\" | \"TEST\" controls instance lifetime.", "Log from Python with robot.api.logger; raise AssertionError to fail."]],
        ["When", ["Complex logic, calculations, data generation, protocols without a library, calling internal SDKs.", "Keeps .robot files readable."]],
      ],
      tip: ["Raise clear AssertionErrors with messages.", "Type-hint arguments: Robot converts them.", "Document keywords with docstrings for libdoc."],
      c: [["A test data library", "python", `# libraries/TestData.py
from robot.api.deco import keyword, library
from robot.api import logger
import uuid

@library(scope="SUITE")
class TestData:
    def __init__(self):
        self.created = []

    @keyword("Unique Email")
    def unique_email(self, prefix: str = "user") -> str:
        email = f"{prefix}-{uuid.uuid4().hex[:8]}@test.dev"
        logger.info(f"Generated {email}")
        return email

    def total_should_be(self, prices: list, expected: float):
        total = sum(float(p) for p in prices)
        if abs(total - expected) > 0.001:
            raise AssertionError(f"Total {total} != {expected}")

# *** Settings ***
# Library    ../libraries/TestData.py`]],
      m: [["How does a Python method become a keyword?", ["Must be decorated always", "Public methods are keywords automatically (or via @keyword)", "Through XML", "It can't"], 1, "Names convert to Title Case."],
        ["How should a library keyword fail?", ["Return False", "Raise an exception, typically AssertionError", "Print FAIL", "Exit the process"], 1, "Exceptions fail the keyword."]],
      q: [["What does ROBOT_LIBRARY_SCOPE control?", "How long a library instance lives: GLOBAL (one for the whole run), SUITE (one per suite) or TEST (new per test), which matters for stored state.", "mid"]],
    },
    "Reports, logs and Pabot": {
      n: [
        ["Outputs", ["output.xml (machine-readable), log.html (detailed keyword-level log with screenshots), report.html (summary and tag statistics).", "--outputdir, --loglevel DEBUG/TRACE, --xunit for JUnit XML."]],
        ["Rebot", ["rebot combines or re-processes outputs: merge reruns (--merge), filter tags, create new reports.", "robot --rerunfailed output.xml reruns only failed tests."]],
        ["Pabot", ["pabot --processes 4 tests/ runs suites (or tests with --testlevelsplit) in parallel processes.", "PabotLib provides locks and shared value sets for resources."]],
      ],
      tip: ["Publish log.html as a CI artifact.", "Rerun failures then merge with rebot to spot flaky tests.", "Make suites independent before using Pabot."],
      c: [["Parallel run, rerun and merge", "bash", `pabot --processes 4 --outputdir results tests/
robot --rerunfailed results/output.xml --output rerun.xml --outputdir results tests/
rebot --merge --outputdir results --output final.xml results/output.xml results/rerun.xml
robot --xunit junit.xml --loglevel DEBUG tests/     # JUnit XML for CI`]],
      m: [["Which file contains keyword-level details and screenshots?", ["report.html", "log.html", "output.xml", "junit.xml"], 1, "The report is the summary."],
        ["What does Pabot do?", ["Formats code", "Runs suites in parallel processes", "Generates libdoc", "Records tests"], 1, "Parallel executor for Robot."]],
      q: [["How do you identify flaky Robot tests in CI?", "Run, then rerun failures with --rerunfailed, merge with rebot --merge; tests that failed then passed are flaky candidates to fix.", "mid"]],
    },
    "Robot Framework interview questions": {
      n: [
        ["Core", ["Keyword-driven approach, file sections, variable types and scopes, user keywords, resource files, libraries.", "Setup/teardown, tags, templates, control structures (IF, FOR, TRY)."]],
        ["Libraries and tools", ["SeleniumLibrary vs Browser library, RequestsLibrary, AppiumLibrary, DatabaseLibrary; custom Python libraries.", "Pabot, rebot, Robocop, Robotidy, RobotCode, libdoc."]],
        ["Design", ["Layered keywords, readable tests, environment variable files, CI with reports.", "Where Robot shines (mixed teams, acceptance tests, RPA) and where code frameworks fit better."]],
      ],
      tip: ["Show a well-layered keyword design.", "Know Robot 7 syntax (VAR, native control structures).", "Explain how you parallelise and report."],
      c: [["A suite that shows good practice", "robotframework", `*** Settings ***
Documentation     Checkout journeys for guests and members.
Resource          ../resources/common.resource
Resource          ../resources/pages/cart.resource
Suite Setup       Open Shop
Suite Teardown    Close Shop
Test Tags         checkout

*** Test Cases ***
Member Pays With Saved Card
    [Tags]    smoke
    Given Member "ada@test.dev" Is Logged In
    When They Buy 2 Mugs
    Then Order Confirmation Shows Total    €20.00

Guest Must Enter Address
    Given A Guest Has A Mug In The Cart
    When They Continue Without An Address
    Then Error Should Say    Address is required`]],
      m: [["Which prefixes does Robot ignore at the start of keyword names for BDD style?", ["Step, Do", "Given, When, Then, And, But", "Test, Check", "None"], 1, "BDD prefixes are stripped when matching keywords."],
        ["Which tool runs Robot suites in parallel?", ["Rebot", "Pabot", "Libdoc", "Robocop"], 1, "Pabot."]],
      q: [["When would you not choose Robot Framework?", "When the team is all developers wanting tests in their language and IDE with full code review, very complex logic in tests, or when a framework like Playwright/pytest fits the stack better.", "senior"]],
    },
  },
};

export default pack;
