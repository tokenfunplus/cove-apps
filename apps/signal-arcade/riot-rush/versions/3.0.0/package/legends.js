// Shared definitions for the workshop, the campaign and the battle simulation.
const Legends=(()=>{
  const stories=[
    ["The midnight broadcast cuts out. A distress call comes from the pier.","Octoflux stole the studio key. Stop him before his boat leaves."],
    ["The key reveals a second signal hidden in the fairground music.","Bass Queen is turning the rides into amplifiers. Break her rhythm."],
    ["An evacuation convoy is stranded above the bay.","Caldera has wired the bridge with lasers. Clear a lane for the buses."],
    ["The convoy radio points to a transmitter buried in the volcano.","Blaze guards its cooling valve. Shut it down before the island erupts."],
    ["The stolen transmitters roll off a factory line by the dozen.","Dealer is shipping the last batch tonight. Cut the belt and stop the train."],
    ["A lightning storm powers the only remaining relay.","Overdrive draws power from every strike. Turn the storm against him."],
    ["The last signal takes you to the roof of the city tower.","Ronin has locked the emergency channel. Defeat him and put the city back on air."]
  ];
  // Each origin has a title, a two-line memory, a call and a response.
  const origins=[
    ["Keeper of the deep", "I dove the night shift at Lantern Pier.", "In black water, three knocks meant someone was alive.", "Tonight those knocks came through my headphones.", "Keep tapping, kid. I'll find you."],
    ["Courier of the storm", "I carried letters over the rooftops in every storm.", "Only one ever came back. It was addressed to Dad.", "I just heard the sender on the emergency band.", "This one's going straight to his hands."],
    ["Queen of the frozen ring", "I took the title on a rink of cracked ice.", "One little fan stayed to drum on the glass.", "Three beats. I'd know that rhythm anywhere.", "Tonight it's my turn to cheer you on."],
    ["Warden of the red moon", "My master left me a bell and one promise.", "Ring it for anyone lost after sundown.", "At midnight, a child answered from the bay.", "Follow the bell. I'll cut a path home."],
    ["The severed wire", "I wired the relays beneath Crash Works.", "They told me every call would reach a rescuer.", "Then I found a thousand calls on a closed loop.", "I built this cage. I'll cut it open."],
    ["The last pillar", "I poured the first pillar of the Skyway.", "Bus nine was the first to cross it.", "Now the steel is buckling. I hear its horn.", "Drive on, Nine. I'll hold it up."]
  ];
  // Radio call, three exchanges, phase change, defeat and closing report.
  const chapters=[
    ["Tap, tap, TAP! Dad, can you hear me? I'm on the pier!", "Eight arms, one studio key. Pick a hand before my boat sails!", "The one that jingled when that kid tapped the mic.", "Clever. Now dodge the other seven!", "Quit knocking! You're throwing off my aim!", "My boat! Wait! I paid for a round trip!", "Three soft taps\u2026 then Dad's whistle from the fair!"],
    ["Ferris wheel won't stop! My boy's up there!", "Every seat's an amp, honey. One more spin and I drown out the bay.", "Then who's whistling right through your bass line?", "Back row, hands up! Let's rattle those teeth!", "Three beats? Who taught the crowd that riff?!", "They're still singing\u2026 I pulled the plug.", "Got my boy! That whistle's from bus nine on the bridge!"],
    ["Bus nine here. Red beams just sliced my mirror off!", "Hear that horn? Every honk pulls my laser net one lane tighter.", "That's why the driver whistles. You missed a spot by the rail.", "Fine. I'll stand in the gap myself.", "Who let that bus onto the shoulder?!", "Nine got through\u2026 How many more are there?", "All clear! Kiddo, I'm okay. Three taps from Ash Island!"],
    ["Tap, tap, TAP! We're trapped under the cooling pipes!", "That transmitter feeds on heat. I welded the valve shut myself.", "Hear the pipes sing? Your weld's about to pop.", "Let's hear which cracks first. My weld or your ribs!", "Steam? Who turned that wheel?!", "Cold water\u2026 Haven't felt that in years.", "We're out! The spare parts all say Crash Works."],
    ["I'm in the last boxcar! They're sealing the doors!", "One stolen transmitter, a hundred copies. Care to bet on the train?", "I'll bet on the kid in the boxcar. He's found the brake.", "Double or nothing. I've got a second engine on the back.", "Hey! Those crates are worth more than you!", "Both engines\u2026 and one lousy brake.", "Train stopped! Last drop on the list is Tempest Mile."],
    ["Third pole just blew! The relay's still drawing power!", "Each strike adds a minute to the blackout. Forecast says all night.", "Check the forecast again. You're standing in a puddle.", "Ground fault detected. Disabling safety limits.", "Reverse current! Disconnect my feet!", "Backup power\u2026 enough for three taps.", "Lights are back! One dark window atop Signal Tower."],
    ["Dad, I made it upstairs. The ON AIR light's out.", "I locked the emergency channel. Once, I called for help. No one came.", "Was that you tapping back at the pier? Three soft knocks.", "I said no one came. I never said I stopped listening.", "That whistle\u2026 I know that whistle.", "Leave the mic on. I'd like to answer this time.", "Tap, tap, TAP! We're live! Dad, the whole city's here!"]
  ];
  const retorts=[
    "Hear the surf? That's my left hook coming in.",
    "Blink twice. I'll be back by the second one.",
    "See your breath? That's my cue to pounce.",
    "One breath. One draw. A crescent of red.",
    "Found the seam. One little snip\u2026",
    "Everybody behind me. Mind the cracks!"
  ];
  const dispatch=[
    "Follow the smell of noodles. My stall's still open!",
    "I can hold the vault for twelve seconds. Six cases. Go!",
    "Heavy boots in the alley. Hear that armor clank?"
  ];
  const clues=[
    "I can hear a key rattling inside that boat!",
    "Wait for the gap between the drums. There!",
    "Can't use the horn. I'll whistle instead.",
    "We found the valve. Give us a little more time!",
    "There's a red handle under the last seat\u2026",
    "We can reroute the current through the drains!",
    "Someone on the roof just tapped back."
  ];
  const answers=[
    "Let them hear you. Three knocks still mean you're alive.",
    "Tell me who it was for. I still make deliveries.",
    "Tap on the glass. I'll be on the other side.",
    "You were lost, too. The bell rings for you tonight.",
    "I found your call in the loop. Let me set it free.",
    "I can hold the bridge. You have to cross it."
  ];
  origins.push(["The lost frequency","I fixed old radios above the pier.","One night a dead speaker started to hum.","Beneath the static, a voice counted to three.","I know that tune. Turn it up!"]);
  retorts.push("Even silence has a frequency.");
  answers.push("I'll keep a channel open for the quiet ones.");
  const secretStory=[
    "A second signal rises beneath the old organ.",
    "Mute has trapped the last voices in his cathedral."
  ];
  const secretLines=[
    "We can hear you, but we cannot answer!",
    "I locked the dial. This city needs sleep.",
    "Then why are the speakers still breathing?",
    "That is the sound of your last broadcast.",
    "No! The pipes are singing!",
    "I only wanted one quiet night.",
    "At dawn the choir answers, one street at a time."
  ];
  function secretEncounter(hero,partner=hero){
    return [[null,secretLines[1]],[hero,secretLines[2]],[null,secretLines[3]],[partner,retorts[partner]]];
  }
  function encounter(level,hero,partner=hero){
    const lines=chapters[level],answer=level===chapters.length-1?answers[partner]:retorts[partner];
    return [[null,lines[1]],[hero,lines[2]],[null,lines[3]],[partner,answer]];
  }
  const routes=[
    ["Night market","Stop at a traveling shop after wave two."],
    ["Secret vault","Smash six cases in twelve seconds for a prize."],
    ["Elite patrol","Fight armored rivals for gold and extra XP."]
  ];
  const arts=[
    ["Riptide rush","Rapid punches, then a rushing shoulder check.",["jab","cross","drive"]],
    ["Sky breaker","Launch, chase in the air and slam down.",["upper","cross","dive","slam"]],
    ["Cyclone","Two spinning sweeps pull the crowd into a blast.",["spin","cross","spin","drive","launch"]],
    ["Meteor fist","Charge through the crowd and release a shockwave.",["drive","jab","cross","upper","dive","slam"]]
  ];
  const elements=[
    ["Ember","Burn targets over time.",6,"Burn spreads to nearby enemies."],
    ["Storm","Lightning arcs to a second enemy.",7,"Arc through three more targets."],
    ["Frost","Chill enemies, then freeze them.",5,"Freeze on the first hit."],
    ["Drain","Restore health on contact.",8,"Steal twice as much health."],
    ["Precision","Every third contact is critical.",9,"Every other contact is critical."]
  ];
  const schools=[
    ["Impact","Smash","Shockwave on the last combo hit.","Dash hits shatter guards.","Finishers send out two bolts."],
    ["Tempo","Flurry","Cancel a combo into a fast dash.","Shorter weapon cooldown.","Afterimages repeat the last strike."],
    ["Resolve","Ward","Finish a combo to regain health.","Perfect dodges grant a shield.","Finishers stun the entire crowd."]
  ];
  const offers=[
    ["Street feast","Restore 65 health per fighter.",75,2],
    ["Spare heart","Add a shared life.",180,6],
    ["Power cell","Fill both Rush meters.",95,3],
    ["Strike oil","Gain 15% damage this run.",160,5],
    ["Quick rig","Recover weapons faster this run.",150,7],
    ["Body armor","Gain 25 max HP this run.",125,6]
  ];
  const trophies=[
    ["First signal","Defeat a boss."],["Freestyle","Complete all four combos."],
    ["City hero","Defeat Ronin."],["Treasure hunter","Clear a vault."],
    ["Headliner","Beat the daily challenge."],["All stars","Earn all seven medals."],
    ["Duo act","Perform a joint Rush."],["Veteran","Defeat 100 rivals."],
    ["Rescuer","Revive a fallen ally."],["Champion","Defeat ten elites."]
  ];
  const looks=[["Original",-1,0],["Jade fire",1,115],["Solar flare",2,207],["Midnight",4,276],["Prism",-2,62]];
  const names=["Breaker","Flash step","Whiteout","Moon cut","Twin blades","Pile driver","Sound check"];
  const signatures=[
    "Hurl enemies into each other.","Strike the most distant rival.","Freeze nearby enemies.",
    "Deflect nearby shots.","Cut twice with blade echoes.","Launch foes and smash crates."
  ];
  signatures.push("Send a sonic echo through the crowd.");
  function dates(d=new Date()){
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  }
  function daily(day=dates()){
    const seed=(day*48271)%2147483647;
    return {day,hero:seed%7,stage:Math.floor(seed/17)%7,weapon:Math.floor(seed/11)%4,element:Math.floor(seed/29)%5};
  }
  function history(raw,ids,valid){
    const flags=(list,count)=>Array.from({length:count},(_,i)=>list?.[i]===true);
    const badges=flags(raw?.badges,trophies.length);
    const challenges=ids.map(i=>valid(raw?.challenges?.[i],3));
    const scores=ids.map(i=>Array.from({length:20},(_,j)=>valid(raw?.scores?.[i]?.[j],999999999)));
    return {challenges,scores,secretOpen:raw?.secretOpen===true||raw?.badges?.[3]===true,
      secretClear:raw?.secretClear===true,mastery:ids.map(i=>valid(raw?.mastery?.[i],999999)),
      relic:ids.map(i=>challenges[i]>=2&&raw?.relic?.[i]===true),
      badges,seen:flags(raw?.seen,17),used:flags(raw?.used,ids.length),styles:flags(raw?.styles,4),
      kills:valid(raw?.kills,999999),elites:valid(raw?.elites,999999),
      day:valid(raw?.day,99999999),dailyBest:valid(raw?.dailyBest,99999999),paid:valid(raw?.paid,99999999),
      paths:ids.map(i=>valid(raw?.paths?.[i],2)),mods:ids.map(i=>valid(raw?.mods?.[i],4,i%5)),
      colors:ids.map(i=>{const n=valid(raw?.colors?.[i],4);return (n===4?challenges[i]>=3:badges[looks[n][1]])?n:0})};
  }
  return {secretEncounter,secretStory,secretLines,origins,chapters,retorts,dispatch,clues,encounter,stories,routes,arts,elements,schools,offers,trophies,looks,names,signatures,daily,history};
})();
