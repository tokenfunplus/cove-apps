// Match on a normalized copy only. Preserve the original spelling, tabs, line
// breaks and Unicode in every part of a notice that is kept.
const normalized = (text) => text.normalize('NFKC').replace(/[\u200b-\u200f\u2060\ufeff]/g, '');
const restriction =
  /(?:私人|私密|私有|个人|内部|隐藏|保密)(?:信息|内容|备注|说明|笔记|消息)|仅(?:限)?(?:自己|本人|内部|个人|私下)|不要(?:转发|外传|分享|发群)|请勿(?:转发|外传|分享)|不(?:可|能|要)公开|勿外传|禁止转发|不要分享|别发群|保密[:：]|\b(?:(?:internal|private|confidential)[ -]+(?:note|memo|message|details?|info(?:rmation)?)s?\b|(?:private|secret|internal)\s*:|confidential\b|internal (?:use only|notes?)\b|for (?:me|my eyes) only\b|keep (?:this )?(?:private|to yourself)\b|(?:do not|don['’]t|never) (?:forward|share|post)\b)/i;
const credentials =
  /门禁(?:码|密码|口令)|(?:进门|开门|入户|取件|提取|入场|解锁|保险箱|动态|安全|房门|大门|核销|邀请)码|密码|口令|暗号|验证码|密钥|令牌|\b(?:pass(?:word|phrase|code)s?|pwd|access[ -]?tokens?|api[ _-]?keys?|one[ -]?time codes?|(?:door|gate|alarm|access|entry|verification|security|locker|unlock|building|pickup|intercom|buzzer)[ -]?(?:codes?|pin))\b|\b(?:door|gate|access|entry)\s*[:=]\s*\d{3,}|\b(?:code|pin|otp|token)(?: number)?\s*(?:is\b|[=:]|#|\d{3,})/i;
// A packing list often says “bring student ID”. Only treat a document name
// as sensitive when it looks like an actual identifier, not a reminder.
const identity =
  /(?:证件|身份证|护照|学生证|学号|银行卡|信用卡|手机号?|电话|联系方式|微信号?|保险号?|账号)(?:号码?|码)?\s*(?:为|是|[:=#])?\s*[a-z0-9][a-z0-9_-]{2,}|\b(?:passport|national id|student id|id|ssn|phone|mobile|whatsapp|wechat|credit card|account)(?:[ -]?(?:no\.?|number))?\s*(?:is\s+|[:=#]\s*)?(?:[a-z]{0,4}\d[\da-z-]{2,}|[a-z]+[\d_-][a-z\d_-]{2,})/i;
const contact =
  /(?<![\w.+-])[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?<!\d)(?:\d{10,}|\d{3}-\d{2}-\d{4}|\d{3}[ -]\d{4}[ -]\d{4}|\(?\d{3}\)?[. -]\d{3}[. -]\d{4}|\+\d(?:[ ().-]?\d){8,})(?!\d)/i;

function sensitive(value) {
  const text = normalized(value);
  return restriction.test(text) || credentials.test(text) || identity.test(text) || contact.test(text);
}

export function privateFields(fields) {
  return Object.keys(fields).filter((key) => typeof fields[key] === 'string' && sensitive(fields[key]));
}

export function cleanNotice(text) {
  let removed = false;
  let skipValue = false;
  const result = String(text ?? '')
    .split(/(\r\n?|\n)/)
    .map((line) => {
      if (!line.trim()) return line;
      if (skipValue) {
        skipValue = false;
        return '';
      }
      if (!sensitive(line)) return line;
      removed = true;
      // A private label can introduce a whole list or a multiline value.
      // Do not let a comma in that list make the next item public again.
      const parts = line.split(/([,，;；。！？!?]|\.(?=\s|$))/);
      for (let i = 0; i < parts.length; i += 2) {
        if (!sensitive(parts[i])) continue;
        skipValue =
          /[:：=]\s*$/.test(line) ||
          /^(?:private note|private|password|私人备注|密码|门禁码)$/i.test(parts.at(-1).trim());
        const prefix = parts
          .slice(0, i)
          .join('')
          .replace(/[,，;；]\s*$/, '')
          .trimEnd();
        return sensitive(prefix) ? '' : prefix;
      }
      // If the sensitive value spans delimiters, drop the whole line.
      return '';
    })
    .join('');
  return { text: removed ? result.trim() : result, removed };
}
