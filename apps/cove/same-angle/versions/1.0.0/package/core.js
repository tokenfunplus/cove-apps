const Angle = (() => {
  const rooms = {
    Kitchen: ["Wide view from the door", "Worktop by the sink", "Lower drawer, window side", "Floor by the fridge", "Splashback", "Window frame"],
    Entry: ["Wide view from outside", "Door frame", "Lock and handle", "Threshold", "Floor by the door", "Wall by the switch"],
    Bathroom: ["Wide view from the door", "Basin and tap", "Shower seal", "Floor by the bath", "Mirror", "Window ledge"]
  };
  const decisions = ["Already visible", "Changed", "Unclear", "Retake needed"];
  const migration = [[{sql:"CREATE TABLE spots (room TEXT NOT NULL, slot INTEGER NOT NULL, data TEXT NOT NULL, revision INTEGER NOT NULL, changed INTEGER NOT NULL, PRIMARY KEY(room,slot))"}]];
  const today = () => {
    const d = new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  };
  function validDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const d = new Date(date + "T00:00:00Z");
    return Number.isFinite(d.valueOf()) && d.toISOString().slice(0,10) === date;
  }
  function plan(room, records) {
    return rooms[room].map((name, slot) => {
      const found = records.find(r => r.slot === slot);
      const initial = {name, visits:[null,null], previous:[], note:"", decision:""};
      return { ...(found ? JSON.parse(found.data) : initial), room, slot, revision: found?.revision || 0 };
    });
  }
  function status(spot, missing = new Set()) {
    const [a,b] = spot.visits;
    if (a && missing.has(a.id)) return "First photo missing";
    if (b && missing.has(b.id)) return "Later photo missing";
    if (!a) return "First photo needed";
    if (!b) return "Later photo needed";
    if (a.id === b.id) return "Retake needed";
    if (!validDate(a.date) || !validDate(b.date) || a.date > b.date) return "Check dates";
    if (!spot.note.trim()) return "Add an observation";
    return decisions.includes(spot.decision) ? spot.decision : "Choose a decision";
  }
  const reviewed = result => decisions.slice(0,3).includes(result);
  function progress(spots, missing) {
    const states = spots.map(s => status(s,missing));
    return { count:states.filter(reviewed).length, total:states.length,
      unresolved:states.filter(s => s === "Unclear").length };
  }
  function describe(spot, missing) {
    const dates = spot.visits.map((v,i) => (i ? "Later" : "First") + " · " + (v?.date || "No photo"));
    return [spot.room + " · " + spot.name, ...dates, status(spot, missing), spot.note].join("\n");
  }
  function validate(spot, missing = new Set()) {
    if (!spot.name.trim()) return "Name this spot.";
    if (!spot.note.trim()) return "Write one observation about this spot.";
    const [a,b] = spot.visits;
    if (!a || missing.has(a.id)) return "Take or restore the first photo.";
    if (!validDate(a.date) || (b && (!validDate(b.date) || b.date < a.date))) return "Check the dates and visit order.";
    if (a.id === b?.id) return "Use a different photograph for the later visit.";
    if (b && !missing.has(b.id) && !decisions.includes(spot.decision)) return "Choose a decision for this pair.";
    if (spot.previous.length > 4) return "Four previous shots are saved for this spot. Export your room before starting another copy.";
    return "";
  }
  function pdf(frames) {
    const objects = ["", "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Count " + frames.length + " /Kids [" + frames.map((_,i)=>(3+3*i) + " 0 R").join(" ") + "] >>"];
    frames.forEach(({image,w,h}) => {
      const page = objects.length;
      const content = "q 595 0 0 842 0 0 cm /Photo Do Q";
      objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Photo " +
        (page + 2) + " 0 R >> >> /Contents " + (page+1) + " 0 R >>",
        "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream",
        "<< /Type /XObject /Subtype /Image /Width " + w + " /Height " + h +
        " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + image.length + " >>\nstream\n" + image + "\nendstream");
    });
    let body = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
    let xref = "xref\n0 " + objects.length + "\n0000000000 65535 f \n";
    for (let i=1;i<objects.length;i++) {
      xref += String(body.length).padStart(10,"0") + " 00000 n \n";
      body += i + " 0 obj\n" + objects[i] + "\nendobj\n";
    }
    return body + xref + "trailer\n<< /Size " + objects.length + " /Root 1 0 R >>\nstartxref\n" + body.length + "\n%%EOF\n";
  }
  return {rooms, decisions, migration, today, validDate, plan, status, reviewed, progress, describe, validate, pdf};
})();
if (typeof module !== "undefined") module.exports = Angle;
