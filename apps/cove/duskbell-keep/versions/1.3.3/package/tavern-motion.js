import { SPEAKERS } from "./tavern-dialogue.js";

const resting = {pose:"idle", lean:0, lift:0, stretch:1};

export function tavernMotion(kind, time, speech, reduced) {
  if (reduced) return resting;
  const index = SPEAKERS.indexOf(kind);
  if (speech?.speaker === kind) {
    const phrase = speech.elapsed % 1.14;
    const gesture = phrase < .5;
    const nod = Math.sin(phrase * Math.PI / .5) * Number(gesture);
    return {pose:gesture ? "talk" : "idle", lean:nod*.8, lift:nod*.8, stretch:1};
  }
  const period = 7.6 + index*.62;
  const drink = (time + index*2.19 + 3.4) % period;
  if (drink < 1.28) {
    const reach = Math.min(1,drink/.22,(1.28-drink)/.25);
    return {
      pose:reach > .5 ? "drink" : "idle",
      lean:reach*.8, lift:reach*.9, stretch:1+reach*.015,
    };
  }
  const breathe = Math.sin(time*(2.1+index*.11)+index*1.5);
  return {pose:"idle", lean:breathe*.25, lift:0, stretch:1+breathe*.012};
}
