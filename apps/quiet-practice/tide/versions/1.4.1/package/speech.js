async function readTideQueue(lines, {language, role, rate, autoplay, signal, onPassage}) {
  if (signal.aborted) return false;
  let settle, subscribed = false, preparing = false, index = 0, receipt;
  const completed = new Promise(resolve => { settle = resolve; });
  const cancel = () => settle({finished:false});
  const unsubscribe = cove.ui.onContextChange(context => {
    if (!subscribed || signal.aborted) return;
    if (context.speechPlayback === "preparing") preparing = true;
    if (!preparing) return;
    if (context.speechPlayback === "playing" && (!index || (context.speechVoice && context.speechVoice !== receipt))) {
      receipt = context.speechVoice;
      if (index < lines.length) onPassage(index++);
    } else if (context.speechPlayback === "failed") {
      settle({error: context.speechError || "Managed narration failed."});
    } else if (context.speechPlayback === "idle") {
      settle({finished: index > 0});
    }
  });
  subscribed = true;
  signal.addEventListener("abort", cancel, {once:true});
  try {
    const [text, ...continuation] = lines;
    const result = await cove.speech.read({text, continuation, language, rate, tone:"calm", controls:"app",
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
