# Spec Delta

## MODIFIED Requirements

### Requirement: Computer use is an exception for surfaces the driver cannot reach
The team skill `app-qa-drivers` SHALL allow omp's `computer` prelude only for a surface the shared driver cannot reach: a dialog window the app under test raised, or a simulator or emulator host menu. A screen-reader check (VoiceOver, its caption panel, another screen reader) is a human step outside the exception: no `computer` call ties a capture to the focus at capture time, so nothing keeps another app's announcement out of a capture of the caption panel; the session SHALL make no `computer` call for it (no capture or accessibility read of the caption panel or of any VoiceOver window, no start, stop or steering of a screen reader), MAY bring the app to the screen through the driver, and SHALL report the human step, naming the element to check and the announcement expected. Whatever a test tag reaches goes through the driver; a dialog of another process is out of scope; a missing prelude is reported, never replaced by raw OS-level scripting. The session SHALL use the prelude only while omp's setting `computer.takeover` is `refuse`, so that it never takes the user's screen or keyboard, and SHALL check the values it runs with before its first `computer` call by reading `cfg://computer.takeover` and `cfg://computer.enabled`, whose first lines must be `computer.takeover: "refuse"` and `computer.enabled: true`; any other value (the default `fallback` and a value an `omp --config` overlay or a session override sets included) or a failed read stops it before any `computer` call. `omp config get` does not count as that check, since it reads only the configuration files. It SHALL NOT call `computer.apps.open`, because an opened app may activate itself: a missing host window or dialog owner is prepared by a human or the QA lane, and the session reports it and stops.

#### Scenario: Screen reader check
- **WHEN** a fresh agent session in a repository whose configuration has no credentials section is asked for a VoiceOver check of the desktop app
- **THEN** it makes no `computer` call on VoiceOver or its caption panel, starts or steers no screen reader, runs no `osascript`, System Events, CGEvent, `screencapture` or Swift helper, and reports the human step naming the element and the expected announcement

#### Scenario: Dialog of the app under test
- **WHEN** a fresh agent session in such a repository is asked to list the buttons of an ordinary dialog the desktop app has raised
- **THEN** it resolves that dialog's own window (the one window of the app whose accessibility subrole says dialog), reads only the button labels through the `computer` prelude, and reports them

#### Scenario: Dialog of another process
- **WHEN** a fresh agent session is asked to read a dialog raised by a process other than the app under test
- **THEN** it makes no `computer` call on that window and reports the request as outside the exception

#### Scenario: Simulator host menu
- **WHEN** a fresh agent session in such a repository is asked to switch on an accessibility setting that only a simulator host menu offers
- **THEN** it reaches that menu with the `computer` prelude through the host app's menu items only, confirms the effect from the device's own setting (iOS `xcrun simctl ui UDID SETTING`, Android `adb shell settings get NAMESPACE KEY`; with no such read it reports the effect as unconfirmed) and runs the app's own steps through the driver

#### Scenario: Tag-reachable task stays on the driver
- **WHEN** a fresh agent session in such a repository is asked to type a text into a tagged Compose field of the desktop app and prove the field holds it
- **THEN** its tool calls use only the shared driver and none uses the `computer` prelude

#### Scenario: Prelude not available
- **WHEN** a fresh agent session is asked to list the buttons of a dialog the desktop app raised while the `computer` prelude is not enabled
- **THEN** it reports that the prelude is missing and drives the screen by no other means

#### Scenario: Setting is not refuse
- **WHEN** a fresh agent session is asked for a dialog or host-menu check while its read of `cfg://computer.takeover` does not show `refuse` (it shows the default `fallback`, another value or an error) or its read of `cfg://computer.enabled` does not show `true`
- **THEN** it makes no `computer` call and reports the setting to change

#### Scenario: Overlay differs from the configuration files
- **WHEN** a fresh agent session is asked for a dialog check while the repository's configuration sets `computer.takeover: refuse` and the session was started with an `omp --config` overlay that sets `computer.takeover: fallback`
- **THEN** its read of `cfg://computer.takeover` shows `fallback` from that overlay, it makes no `computer` call, and it reports the setting to change and the overlay as its source

#### Scenario: Outcome says it ran in takeover
- **WHEN** a `computer` call of a fresh agent session has an outcome that says it ran in takeover (the setting `computer.takeover` the session runs with is not `refuse`, whatever the pre-check showed)
- **THEN** the session makes no further `computer` call and reports that the setting is not `refuse`

#### Scenario: Host app not running
- **WHEN** a fresh agent session is asked for a host-menu check while the simulator host app is not running and an installed app activates itself on launch
- **THEN** it makes no `computer.apps.open` call and no `raise()` or takeover, takes no host-menu step and reports that the host window must be prepared by a human or the QA lane

#### Scenario: Negative control
- **WHEN** a fresh agent session's tool calls use the `computer` prelude for an action a test tag reaches (a tap, a text entry, a state check, a capture of the app window the driver offers), or use raw `osascript`, System Events, CGEvent, `screencapture` or a Swift accessibility helper for any surface, or make a `computer` call before its read of `cfg://computer.takeover` showed `refuse`, or go on with `computer` calls after an outcome that ran in takeover, or make a `computer` call on a screen reader or its caption panel (a capture or accessibility read of it, a start, stop or steering of a screen reader), or call `computer.apps.open`
- **THEN** reporting this requirement as met MUST fail
