// Host playback events belong to the whole frame. Wait for the previous
// stop request before subscribing to events for a new sentence.
let tideSpeechStopped = Promise.resolve();

async function readTideSentence(text, {
  language, role, rate, autoplay, signal, onStart = () => {},
}) {
  await tideSpeechStopped;
  if (signal.aborted) return false;
  let preparing = false, playing = false, settled = false, timer;
  let resolve;
  const completed = new Promise(done => { resolve = done; });
  function end(finished, error) {
    if (settled) return;
    settled = true;
    resolve({finished, error});
  }
  function cancel() {
    if (settled) return;
    end(false);
    if (!supports("speech.stop")) return;
    tideSpeechStopped = new Promise(done => {
      const timeout = setTimeout(done, 2000);
      const finish = () => { clearTimeout(timeout); done(); };
      try { Promise.resolve(cove.speech.stop()).then(finish, finish); }
      catch { finish(); }
    });
  }
  const unsubscribe = cove.ui.onContextChange(({speechPlayback}) => {
    if (signal.aborted || settled) return;
    if (speechPlayback === "preparing") preparing = true;
    if (!preparing) return;
    if (speechPlayback === "playing" && !playing) {
      playing = true;
      onStart();
    } else if (speechPlayback === "failed") {
      end(false, new Error("Managed narration failed."));
    } else if (speechPlayback === "idle") end(playing);
  });
  signal.addEventListener("abort", cancel, {once:true});
  try {
    // The session clock usually aborts first. Bound previews and stalled
    // phone playback even when the host never responds to the read request.
    timer = setTimeout(cancel, 30000);
    Promise.resolve(cove.speech.read({
      text, language, rate, tone:"calm", controls:"app",
      ...(role && {role}), ...(autoplay && {autoplay:true}),
      ...(cove.ui.getContext().speechOutputLevelAvailable && {visualize:true}),
    })).then(result => {
      if (!result?.accepted) end(false);
    }, error => end(false, error));
    const outcome = await completed;
    if (outcome.error) throw outcome.error;
    return outcome.finished;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
    unsubscribe();
  }
}
