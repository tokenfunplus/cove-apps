# Interactive direction

## Separate the user action and the performance

Use the real application's state and progress as the source of truth. Keep a small independent visual track for decoration. In order of priority, resolve the user's action and real work, the truthful functional pose, character acting, then visitors. The faster path always works with the visual layer completely missing.

| Event | Required response | Optional acting |
| --- | --- | --- |
| Choose input | Open the picker in the gesture and start valid work promptly | Glance toward the incoming object |
| Edit limits or change view | Keep the setting, selection, focus and result accurate | Pause a pen in midair |
| Real work lasts longer than the main shot | Remain usable. Show actual stages or per-item progress. Use an indeterminate state when the amount is unknown. | One effort beat, then quiet work |
| Result ready before impact | Enable review and saving immediately | Cut to a compatible pose or continue clear of controls |
| User saves mid-animation | Request the real save immediately. Announce success only on confirmation. | A surprised glance after confirmation |
| Cancel, failure or denied permission | Preserve usable results and give a literal next step | Interrupt any celebration |
| Change batch, hide, close or navigate | Invalidate stale cues, release resources and silence optional audio | Return to the current truthful pose on resume |

Bind actions before fetching decorative media. A visible prop may sit above a real semantic button with a stable hit area. Keep scenery, captions and effects out of hit testing. Put interactive guest targets behind essential controls, keep them keyboard accessible, and remove targets on exit. A subtle tail flick or lever wiggle can hint at an optional click.

## Vary with restraint

Choose from eligible events first. A large load, an unusually good result and a return visit should have different reactions. Select at most one foreground gag at a time, allow silence as an outcome and avoid immediate repeats. Let idle timers count only while the relevant view is visible. Reset on exit. If someone is inspecting details, do not move the object they are studying. Test rare branches by forcing an event in a test harness.

Keep speech cues, sound effects and optional music independent. Respect mute, reduced motion, backgrounding, blocked autoplay and the user's previous choice. A denied media play request must not throw through the action handler. Keep joke captions in a reserved high-contrast area away from numbers, fingers and the action. Let users opt out. Render steady state changes with reduced motion.

## Optional player

[pose-player.js](../assets/pose-player.js) is a small standalone browser helper for preloaded, ordered poses. It also works through CommonJS for tests. Use it only when it fits the project. Reuse an existing animation system when available.

```js
const actor = createClayPlayer({
  fps: 12,
  draw: (pose) => drawPreparedPose(pose)
})
function showAction(sequence) {
  actor.play(sequence) // Each pose has a positive integer hold.
}
function presentCurrentState() {
  actor.stop()
  drawPreparedPose(restFor(currentState()))
}
```

A second play replaces the first. Stop the player on state changes that invalidate the performance. When the page becomes hidden or reduced motion is requested, stop and draw a state-appropriate still. Dispose of timers and event listeners on unmount. Guard separate image loads, jobs and audio with their own generation checks. An old callback may never overwrite a newer result. Keep gesture-bound APIs such as file dialogs in the original event handler.
