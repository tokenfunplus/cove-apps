(() => {
  "use strict";
  const D = RehearsalDialogue;
  const fault = (code) => Object.assign(new Error(code), { code });

  // Exactly one foreground owner. Resolve hang-up independently of any
  // unresponsive model or recorder and fence every asynchronous completion.
  function create(voice, ai, onStep, visible = () => !document.hidden) {
    let active;
    function end(error) {
      const call = active;
      if (!call || call.ended) return;
      call.ended = true;
      clearTimeout(call.timeout);
      const stopping = [call.closing || voice.endCall()];
      if (call.phase === "thinking") stopping.push(ai.cancel());
      // Stop requests are issued synchronously. Never resume on a late reply.
      const finish = () => {
        if (active !== call) return;
        clearTimeout(call.timeout);
        active = null;
        call.done({ session: call.session, pending: call.pending, turns: call.turns, error });
      };
      call.timeout = setTimeout(finish, 3000);
      Promise.allSettled(stopping).then(finish);
    }

    function live(call) {
      if (active !== call || call.ended) return false;
      if (!visible() || !voice.state.autoplay || !voice.state.canCall) {
        end(fault("cancelled"));
        return false;
      }
      return true;
    }

    function notify(call) {
      const { phase, session, pending, turns } = call;
      onStep({ phase, session, pending, turns, retry: call.misses > 0 });
    }

    function step(call, phase) {
      call.phase = phase;
      clearTimeout(call.timeout);
      if (phase !== "muted") {
        call.timeout = setTimeout(
          () => {
            if (active === call && !call.ended) end(fault("call_timeout"));
          },
          phase === "muting" ? 3000 : 120000,
        );
      }
      notify(call);
    }

    function pause(call) {
      // Revoke the capture before cancelling it. Its late transcript or error
      // must not affect the next recording, even on the same dialogue turn.
      call.stream++;
      step(call, "muting");
      call.closing = voice.endCall();
      call.closing.then(
        () => {
          if (live(call)) step(call, "muted");
        },
        (error) => {
          if (live(call)) end(error);
        },
      );
    }

    function toggleMute() {
      const call = active;
      if (!call || !live(call) || call.phase === "muting") return;
      call.muted = !call.muted;
      if (call.phase === "listen") return pause(call);
      if (call.phase === "muted") return resume(call);
      // The mic is already closed during generation and playback. Keep the
      // answer and its deadline, applying mute before the next recording.
      notify(call);
    }

    function canSend() {
      const { phase, activity } = voice.state;
      return (
        active?.phase === "listen" &&
        !active.ended &&
        !active.muted &&
        phase === "recording" &&
        (activity === "speaking" || activity === "pause")
      );
    }

    function sendNow() {
      // Only request an early endpoint. The original recording promise in
      // run() still owns the transcript, including when silence wins the race.
      if (canSend() && live(active)) return voice.finish();
    }

    function resume(call) {
      call.closing = null;
      const stream = call.stream;
      run(call, stream).catch((error) => {
        if (active === call && !call.ended && stream === call.stream) end(error);
      });
    }

    async function run(call, stream) {
      const language = call.session.scene.language;
      let mode = "call";
      if (call.greet && !stream) {
        if (call.session.questions.length >= D.limits.questions) throw fault("capacity");
        step(call, "greeting");
        // Connect inside the original click. No audio input until the last
        // frame of the greeting has played, including when captions are off.
        if (!(await voice.connect(language)) || !live(call)) return;
        await voice.read(
          D.current(call.session).text,
          language,
          false,
          true,
          false,
          call.session.scene.sample,
        );
        if (!live(call)) return;
        if (call.muted) return pause(call);
        mode = "continue";
      }
      while (live(call)) {
        if (call.session.questions.length >= D.limits.questions) throw fault("capacity");
        const q = D.current(call.session);
        step(call, "listen");
        // No await before the initial request: Cove verifies the live click.
        const streaming = !call.device && language === "zh" && voice.state.canStream;
        const sample = call.session.scene.sample;
        let text;
        try {
          text = await voice.record(language, mode, streaming ? { sample } : undefined);
        } catch (error) {
          if (stream !== call.stream || !live(call)) return;
          if (error?.code !== "no_transcript" || ++call.misses > 2) throw error;
          mode = "continue";
          continue;
        }
        call.misses = 0;
        if (stream !== call.stream || !live(call)) return;
        if (!text?.trim()) throw fault("no_speech");
        call.pending = text.trim();
        if (!D.fits(call.pending, D.limits.answer)) throw fault("input");

        step(call, "thinking");
        let finish;
        const begin = streaming
          ? (first) => {
              if (!finish && call.phase === "thinking" && stream === call.stream && live(call))
                finish = voice.stream(first, sample);
            }
          : undefined;
        const reply = await ai.callReply(call.session, q.id, call.pending, "local", begin);
        if (!live(call)) return;
        call.session = D.submit(call.session, q.id, call.pending, reply);
        call.pending = "";
        call.turns++;
        step(call, "answer");
        // An accepted TTS request only means synthesis has begun. The
        // voice adapter resolves after playback finishes, closing this turn.
        if (finish) await finish(reply);
        else await voice.read(reply, language, call.device, true, false, sample);
        if (live(call) && call.muted) return pause(call);
        mode = "continue";
      }
    }

    function start(session, device = false, greet = false) {
      if (active || voice.state.busy) throw fault("busy");
      if (!visible() || !voice.state.canCall || !voice.state.autoplay) throw fault("unavailable");
      if (!ai.available("local")) throw fault("model");
      if (!D.valid(session)) throw fault("input");
      return new Promise((done) => {
        const call = {
          session,
          device,
          done,
          turns: 0,
          pending: "",
          ended: false,
          muted: false,
          stream: 0,
          greet: greet && !device && voice.state.canGreet,
          misses: 0,
        };
        active = call;
        resume(call);
      });
    }
    return {
      start,
      end,
      toggleMute,
      canSend,
      sendNow,
      get muted() {
        return Boolean(active?.muted);
      },
      get muteBusy() {
        return Boolean(active?.ended || active?.phase === "muting");
      },
      get active() {
        return Boolean(active);
      },
    };
  }

  globalThis.RehearsalCall = Object.freeze({ create });
})();
