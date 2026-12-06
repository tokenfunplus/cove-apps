function tideSpeechGap(synthesisTime = 0) {
  return Math.max(4000, 4000 + Math.random() * 2000 - synthesisTime);
}

function waitForTideSpeech(until, signal) {
  const delay = until - performance.now();
  if (signal.aborted || delay <= 0) return Promise.resolve();
  return new Promise(resolve => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, delay);
    signal.addEventListener("abort", finish, {once:true});
  });
}

async function readTideSentence(text, {language, role, rate, autoplay, signal, onStart}) {
  if (signal.aborted) return false;
  let settle, preparing = false, playing = false;
  const completed = new Promise(resolve => { settle = resolve; });
  const cancel = () => settle({finished:false});
  const unsubscribe = cove.ui.onContextChange(context => {
    if (signal.aborted) return;
    if (context.speechPlayback === "preparing") preparing = true;
    if (!preparing) return;
    if (context.speechPlayback === "playing" && !playing) {
      playing = true;
      onStart();
    } else if (context.speechPlayback === "failed") {
      settle({error: context.speechError || "Managed narration failed."});
    } else if (context.speechPlayback === "idle") {
      settle({finished: playing});
    }
  });
  signal.addEventListener("abort", cancel, {once:true});
  try {
    const result = await cove.speech.read({text, language, rate, tone:"calm", controls:"app",
      ...(role && {role}), ...(autoplay && {autoplay:true}),
      ...(cove.ui.getContext().speechOutputLevelAvailable && {visualize:true}),
    });
    if (!result.accepted || signal.aborted) return false;
    const outcome = await completed;
    if (outcome.error) throw new Error(outcome.error);
    return outcome.finished;
  } finally {
    signal.removeEventListener("abort", cancel);
    unsubscribe();
  }
}
