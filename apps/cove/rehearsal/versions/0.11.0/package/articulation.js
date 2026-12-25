(() => {
  "use strict";

  // The line supplies consonant contacts. When available, the host estimates
  // vowel shapes from the actual voiced sound of the playing buffer.
  const closed = () => ({ open: 0, round: 0, wide: 0 });
  const poses = {
    neutral: { open: 0.67, round: 0.08, wide: 0.12 },
    open: { open: 0.98, round: 0.03, wide: 0.15 },
    round: { open: 0.58, round: 0.91, wide: 0.01 },
    wide: { open: 0.52, round: 0.01, wide: 0.86 },
    narrow: { open: 0.36, round: 0.27, wide: 0.18 },
  };
  const vowels = new Map();
  for (const [shape, characters] of Object.entries({
    round:
      "我握哦喔窝国过果做作昨座左所错多说托落诺火或货活和波不步部补付服复务副无五午屋物路住注出除书舒数熟如图突组租库户护读度准去需许取举句据续语与余遇月约元原愿远全选学绝问文为位微回会汇对队退最谁规水税用拥同通空中钟重工公从总动送容松周走收首手受售后候够有友右又就九久六留流休求优漏都口否楼顾录途故处祝助输附初误覆婚",
    wide: "你妳您一以已意易议依衣移亿艺医第地低比批皮米期其七起气请清情轻青听停挺行形兴醒定明平名应并新信心薪紧进今金音因印仅零真机计记几及级己里力例提题给没每美费配备被内类这也些别接写页业谢先面见间件点前天年便线电边连变验演签填现亲习系理细汽替凭领店赔培添纪",
    open: "啊阿吗妈嘛马吧把八发法大答打达那哪拿他她它下加家价假查差啥卡话化花开还改来再在才带戴快排太该买卖看晚完换款转段办半版班满算断按案难单占站咱三赶当方房放帮忙长常场上张让趟想两样向讲像项相响量将好找早到要小少条聊交票调消告报抱考标稍安参章饭慢稿草表担敢察态商",
    narrow: "时是实事试十只直师日自资四思次此司制知值迟失士职支市式使始似字指之持吃池纸示词子治质室址",
  }))
    for (const character of characters) vowels.set(character, poses[shape]);

  const bilabial = new Set(
    "吧把八巴爸帮班半版办搬板包保报抱宝白百摆本被备北比笔必闭毕避边便遍表标别兵并病步补部不布播波拍排派盘旁跑配赔陪培批皮票片篇品平凭评普破朋碰吗妈嘛马码买卖慢满忙毛没每美门们梦面免明名米密目末么某冒模母民眉敏命麻默",
  );
  const dental = new Set("发法罚反饭返范方房放防费分份风服付负副复覆符附父福飞否封");
  const glide = new Set("好找早到要小少条聊交票调消告报抱考标稍笑稿草");
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function ease(t) {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  }

  function syllables(text, language) {
    const result = [];
    const digits =
      language === "zh"
        ? "零一二三四五六七八九"
        : "zero one two three four five six seven eight nine".split(" ");
    for (let word of text
      .normalize("NFKC")
      .toLowerCase()
      .match(/[a-z]+|\p{Script=Han}|[0-9]/gu) || []) {
      if (/\d/.test(word)) word = digits[Number(word)];
      if (!/^[a-z]/.test(word)) {
        result.push({
          vowel: vowels.get(word) || poses.neutral,
          seal: bilabial.has(word),
          bite: dental.has(word),
          glide: glide.has(word),
        });
        continue;
      }
      const groups = word.replace(/([aeiouy].*[^aeiouy])e$/, "$1").match(/[^aeiouy]*[aeiouy]+/g) || [word];
      for (const syllable of groups)
        result.push({
          vowel: /[ou]/.test(syllable)
            ? poses.round
            : /a/.test(syllable)
              ? poses.open
              : /[eiy]/.test(syllable)
                ? poses.wide
                : poses.neutral,
          seal: /^[bmp]/.test(syllable),
          bite: /^[fv]/.test(syllable),
        });
    }
    return result;
  }

  function create() {
    let script = null,
      index,
      onset,
      period,
      level,
      last,
      pose,
      cursor,
      mandarin,
      acoustic,
      reached;
    function start(text, language, now) {
      mandarin = language === "zh";
      acoustic = null;
      script = syllables(text, language);
      if (!script.length) script.push({ vowel: poses.neutral });
      index = -1;
      reached = 0;
      onset = -Infinity;
      period = language === "zh" ? 205 : 235;
      level = 0;
      last = now;
      pose = closed();
      cursor = null;
    }
    function stop() {
      script = null;
      acoustic = null;
      cursor = null;
      level = 0;
      pose = closed();
    }

    function sample(value, now, timing) {
      if (!script) return;
      const previous = level;
      level = Number.isFinite(value) ? clamp(value) : 0;
      const { progress, positionMs, durationMs } = timing || {};
      if (!level || cursor?.part !== timing?.index) acoustic = null;
      if (mandarin && level && timing?.viseme) acoustic = { at: now, shape: timing.viseme };
      const timed = Number.isFinite(positionMs) && Number.isFinite(durationMs) && durationMs > 0;
      if (Number.isFinite(progress) || timed) {
        const fraction = Number.isFinite(progress) ? progress : positionMs / durationMs;
        const next = clamp(fraction) * script.length;
        // Use the actual rate between consecutive audio samples. A silent
        // interval, skipped sample, or new passage must not advance the mouth.
        const dt = positionMs - cursor?.positionMs;
        const speed =
          cursor && cursor.part === timing.index && dt > 0 && dt <= 110 && level && previous
            ? Math.min(0.006, Math.max(0, (next - cursor.position) / dt))
            : 0;
        cursor = {
          part: timing.index,
          positionMs,
          position: Math.max(cursor?.position ?? 0, next),
          at: now,
          speed: Number.isFinite(progress) ? speed : script.length / durationMs,
        };
      }
      if (!level) {
        pose = closed();
        return;
      }
      if (!previous) last = now;
      if (cursor) return;
      // Change-only meters can skip entire sustained vowels. A new attack
      // resets the local beat, with a refractory interval for noisy syllables.
      const dt = now - onset;
      if (dt >= Math.max(120, period * 0.64) && (!previous || level >= previous * 1.6 + 0.03)) {
        if (dt >= 145 && dt <= 285) period += (dt - period) * 0.23;
        index = Math.min(script.length - 1, index + 1);
        onset = now;
      }
    }

    function frame(now) {
      if (!script || !level) return closed();
      let phase;
      if (cursor) {
        // A short lead offsets the time it takes the lips to reach the
        // target. Never predict beyond one 50 ms audio interval.
        const progress = cursor.position + Math.min(50, Math.max(0, now - cursor.at + 22)) * cursor.speed;
        reached = Math.max(reached, progress);
        index = Math.min(script.length - 1, Math.floor(reached));
        phase = clamp(reached - index);
      } else {
        if (index < script.length - 1 && now - onset >= period) {
          const steps = Math.floor((now - onset) / period);
          index = Math.min(script.length - 1, index + steps);
          onset += steps * period;
        }
        phase = clamp((now - onset) / period);
      }
      const { vowel, seal, bite, glide } = script[index];
      const next = script[index + 1];
      // The lips meet for b/p/m and graze the upper teeth for f/v. Prepare
      // the next vowel before the current one ends, especially after /ao/.
      const release = ease((phase - 0.085) / 0.24);
      const contact = seal ? release : bite ? 0.25 + 0.75 * release : 1;
      const advance = ease((phase - 0.66) / 0.34);
      // Even with steady voicing, narrow the aperture ahead of the
      // following consonant. Keep the articulation of a held final vowel.
      // Cross-fade through uncertain frames. The predicted vowels already
      // move the jaw, so avoid a second, regular dip on every syllable.
      const blend = acoustic ? 0.72 * (1 - ease((now - acoustic.at - 60) / 85)) : 0;
      const narrowing = next?.seal ? 1 : next?.bite ? 0.66 : 0.32 * (1 - blend);
      const closure = contact * (next ? 1 - advance * narrowing : 1);
      const toward = glide ? ease((phase - 0.4) / 0.6) * 0.8 : next ? advance * 0.47 : 0;
      const tail = glide ? poses.round : (next?.vowel ?? vowel);
      // A quiet /a/ still needs a jaw opening. Favor the measured vowel
      // over loudness when it is available, without animating silent gaps.
      const meter = Math.sqrt(level / (0.27 + 0.73 * level));
      const amplitude = meter + (1 - meter) * blend * 0.82;
      const elapsed = Math.max(0, now - last);
      last = now;
      for (const key of ["open", "round", "wide"]) {
        const base = vowel[key] + (tail[key] - vowel[key]) * toward;
        const shape = blend ? base + (acoustic.shape[key] - base) * blend : base;
        const goal = shape * amplitude * (key === "open" ? closure : 0.55 + 0.45 * closure);
        const tau = key !== "open" ? 33 + 16 * blend : goal < pose.open ? 23 + 9 * blend : 29 + 8 * blend;
        pose[key] += (goal - pose[key]) * (1 - Math.exp(-elapsed / tau));
      }
      if (closure < 0.04) pose.open = 0;
      return { ...pose };
    }
    return { start, sample, frame, stop };
  }

  globalThis.RehearsalArticulation = { create };
})();
