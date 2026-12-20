import { guides } from "./expedition-text.js";
import { tavernScene, SEATS, ROOM } from "./tavern-art.js";
import { anotherTopic, readTavernDialogue, tavernPrompt } from "./tavern-dialogue.js";
import { tavernConversation } from "./tavern-conversation.js";
import { chirpScore } from "./tavern-chirp.js";
import { languages } from "./languages.js";

const el = (id) => document.getElementById(id);

export function createTavern({ t, language, wave, memory, canListen, audio, motion }) {
  const paint = tavernScene(el("tavern-canvas"));
  const bubble = el("tavern-bubble"),
    bubbleName = el("tavern-speaker"),
    bubbleLine = el("tavern-line");
  const transcript = el("tavern-transcript"),
    status = el("tavern-status"),
    more = el("tavern-more"),
    stop = el("tavern-stop");
  let open = false,
    frame = 0,
    previousTopic,
    topic,
    speaking = null;

  function setStatus(key) {
    status.textContent = key ? t(key) : "";
  }

  const talk = tavernConversation({
    async generate(previous) {
      const code = language(),
        subject = code === "zh-CN" ? topic[2] : topic[1];
      return readTavernDialogue(
        await window.cove.ai.generateLocal(
          tavernPrompt({
            topic: subject + " · Last watch · " + memory(),
            locale: code,
            language: languages[code] + " (" + code + ")",
            wave: wave(),
            previous,
          }),
        ),
      );
    },
    cancel: () => window.cove?.ai.cancel(),
    onChange({ running, error, waiting, spoken }) {
      more.hidden = running;
      stop.hidden = !running;
      more.textContent = t(spoken ? "tavernContinue" : "tavernListen");
      setStatus(error ?? (waiting ? "tavernWaiting" : null));
    },
  });

  function showTurn(turn, part) {
    bubble.hidden = false;
    bubble.dataset.speaker = turn.speaker;
    bubbleName.textContent = guides[language()].PEOPLE[turn.speaker][0] + " · " + t(turn.speaker + "Name");
    bubbleLine.textContent = part;
    bubbleLine.scrollTop = bubbleLine.scrollHeight;
    const seat = SEATS[turn.speaker];
    bubble.style.setProperty("--bubble-x", (seat.x / ROOM.width) * 100 + "%");
    bubble.style.setProperty("--bubble-y", (seat.bubbleY / ROOM.height) * 100 + "%");
  }

  function recordTurn(turn) {
    const item = document.createElement("li"),
      name = document.createElement("strong");
    name.textContent = guides[language()].PEOPLE[turn.speaker][0] + " · " + t(turn.speaker + "Name");
    item.append(name, document.createTextNode(" " + turn.line));
    transcript.append(item);
    if (transcript.children.length > 20) transcript.firstElementChild.remove();
    transcript.scrollTop = transcript.scrollHeight;
  }

  function tickSpeech(now) {
    if (!speaking) {
      const turn = talk.take();
      if (!turn) return;
      const score = chirpScore(turn.line);
      speaking = { turn, score, at: now, cursor: 0, position: -1 };
      audio.speak(score, turn.speaker);
    }
    const { turn, score } = speaking;
    const elapsed = (now - speaking.at) / 1000;
    while (speaking.cursor < score.reveal.length && score.reveal[speaking.cursor].at <= elapsed) {
      speaking.cursor++;
    }
    const position = motion.matches ? turn.line.length : (score.reveal[speaking.cursor - 1]?.end ?? 0);
    if (position !== speaking.position) {
      speaking.position = position;
      showTurn(turn, turn.line.slice(0, position));
    }
    const hold = Math.max(0.85, Array.from(turn.line).length * 0.013);
    if (elapsed < Math.max(2.2, score.duration + hold)) return;
    recordTurn(turn);
    talk.finish();
    speaking = null;
  }

  function frameVisit(now) {
    if (!open) return;
    tickSpeech(now);
    const elapsed = speaking ? (now - speaking.at) / 1000 : 0;
    const speech =
      speaking && elapsed < speaking.score.duration ? { speaker: speaking.turn.speaker, elapsed } : null;
    paint(now / 1000, speech, motion.matches);
    frame = requestAnimationFrame(frameVisit);
  }

  function listen() {
    if (!open) return false;
    if (!canListen()) {
      setStatus("tavernBusy");
      return false;
    }
    const sdk = window.cove;
    if (!sdk?.supports("ai.generateLocal") || typeof sdk.ai.generateLocal !== "function") {
      setStatus("tavernHostRequired");
      return false;
    }
    audio.unlock();
    talk.start();
    return true;
  }

  function stopTalking() {
    talk.stop();
    audio.stopSpeech();
    speaking = null;
  }

  more.addEventListener("click", () => {
    if (listen()) stop.focus({ preventScroll: true });
  });
  stop.addEventListener("click", () => {
    stopTalking();
    more.focus({ preventScroll: true });
  });

  return {
    open() {
      if (open) return;
      open = true;
      topic = anotherTopic(previousTopic);
      previousTopic = topic[0];
      el("tavern-topic").textContent = t(topic[0]);
      transcript.replaceChildren();
      bubble.hidden = true;
      talk.reset();
      frame = requestAnimationFrame(frameVisit);
      listen();
    },
    close() {
      if (!open) return;
      open = false;
      cancelAnimationFrame(frame);
      stopTalking();
    },
    replaySound() {
      if (!speaking) return;
      const { score, turn, at } = speaking;
      audio.speak(score, turn.speaker, Math.max(0, (performance.now() - at) / 1000));
    },
  };
}
