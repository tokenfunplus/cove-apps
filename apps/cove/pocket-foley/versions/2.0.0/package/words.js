const Words=Object.fromEntries(`
joinCat|Clock stopped. Tap a mint-ringed cat for cover, or take the direct route.|已停表。点绿圈猫借掩护，或点路牌直走。|時間停止中。緑の輪の猫を押して隠れるか、看板で直行。|시간 정지. 초록 고양이를 눌러 숨거나 표지판으로 직행하세요.
joinWalk|Slip in beside the other cat…|悄悄靠近同伴…|隣の猫に近づくよ…|옆 고양이에게 다가가요…
joinWait|Keep copying until the ring fills.|学它的动作，等绿圈走满。|緑の輪が満ちるまでまねよう。|초록 원이 찰 때까지 따라 해요.
joined|In the crowd! Tap {place} for 4 s of cover.|混进去了！点「{place}」出发，有 4 秒掩护。|紛れたよ！「{place}」を押そう。4秒間は安全。|섞였어요! {place} 표지판을 누르면 4초간 안전해요.
lostCat|The cat moved! Keep acting or move on.|它走了！可以继续装路人，或换个地方。|行っちゃった。そのまままねても移動してもいいよ。|고양이가 떠났어요! 계속 연기하거나 이동해요.
crowdHelp|After a pickup, tap a cat with a mint ring (C for the nearest). Copy it until your ring fills for 4 seconds of cover. You can do this once per leg. Choose someone close and out of the light.|每次拿到东西后，可以点一只脚下有绿圈的猫（C 选最近的）。靠近它，模仿到绿圈走满，移动后有 4 秒掩护。每段路限一次，尽量选近处又没被照到的。|品物を取ったら緑の輪の猫をタップ（Cで最寄り）。そばで輪が満ちるまでまねると、移動後4秒間隠れられる。区間ごとに1回。近くの光が当たらない猫を選ぼう。|물건을 챙긴 뒤 초록 원이 있는 고양이를 누르세요(C는 가장 가까운 고양이). 원이 찰 때까지 따라 하면 이동 후 4초간 안전해요. 구간마다 한 번씩, 빛이 닿지 않는 가까운 고양이를 골라요.
quietBadge|A perfect heist with no bells and no slip-ups earns a black paw.|全程不响铃、柜台零失手并逃脱，就能获得黑猫爪章。|ベルなし、カウンターで失敗なしで脱出すると黒い肉球の印！|경보와 실수 없이 탈출하면 검은 발바닥 도장을 받아요.
copyCat|Copy me|跟我学|まねして|날 따라 해
match1|Burger|吃汉堡|バーガー|햄버거
match3|Dance|跳舞|ダンス|춤추기
match4|Sip|喝一口|飲む|마시기
match6|Ticket|举票|伝票|식권 들기
onGuard|Bell heard!|听到铃了！|ベルの音！|경보 소리!
hushed|All quiet|静悄悄|しずかに|쉿
watchingYou|Copy the cat on the left.|选一个动作，模仿左边的猫。|左の猫のまねをしよう。|왼쪽 고양이를 따라 하세요.
awayNow|He looked away! Tap Reach.|他转头了！点「伸爪」。|よそ見だ！「手を出す」を押そう。|고개를 돌렸어요! ‘손 뻗기’를 눌러요.
reaching|Watch the cat. Copy its next move.|盯住左边的猫，等它换动作就跟着做。|左の猫が動きを変えたらまねしてね。|왼쪽 고양이가 동작을 바꾸면 따라 하세요.
lookBack|He’s turning! Copy the new pose!|警卫要回头！快学左边的新动作！|振り向くよ！新しい動きをまねて！|돌아봐요! 새 동작을 따라 하세요!
finishLift|Got it! Copy the new pose to hide it.|拿满了！快学左边的动作藏好！|取れた！左の猫のまねで隠そう！|다 챙겼어요! 왼쪽을 따라 해 숨기세요!
lateHand|Spotted! Copy the cat to try again.|被发现了！模仿左边的猫再试。|見つかった！左の猫をまねて再挑戦。|들켰어요! 왼쪽을 따라 다시 해 봐요.
seenHand|Wait! Copy the left cat before reaching.|先模仿左边的猫，等他转头再伸爪。|まず左の猫のまね。よそ見を待とう。|왼쪽부터 따라 하고 한눈팔 때 손을 뻗어요.
wrongAct|Different pose! Look at the left cat.|动作不一样！再看左边的猫。|動きが違うよ。左の猫を見て。|동작이 달라요! 왼쪽을 봐요.
reach|Reach|伸爪|手を出す|손 뻗기
spaceKey|Space|空格|空白|공백
pawOut|Reaching…|伸爪中…|取ってるよ|꺼내는 중
shortLook|The bell put him on alert. Take it in stages.|响铃惊动了他，可以分几次拿。|ベルで警戒中。何度かに分けて取ろう。|경보로 경계 중이에요. 나눠서 챙겨요.
softLook|No bell. He’ll look away longer.|没响铃，他会转头久一些。|ベルなし。よそ見が長くなるよ。|경보가 없어 더 오래 한눈팔아요.
clockHelp|No rush. Watch for his next turn.|别急，等他转头再伸爪。|焦らず、よそ見を待とう。|천천히, 고개를 돌릴 때까지 기다려요.
keepLoot|Copying in time keeps your progress.|及时模仿就能保住进度。|まねできれば取った分はそのまま。|제때 따라 하면 챙긴 만큼 지켜요.
watchHelp|At the counter, copy the cat on the left (1–3). Tap Reach (Space) once when the guard turns away. As he turns back, copy the new pose to stash what you took, even at 100%. Repeat as needed. A bell on the way makes him turn back sooner.|靠近宝物后，先学左边的猫（数字 1–3）。警卫转头就点一下「伸爪」（空格）。他回头时，赶紧模仿左边的新动作把东西藏好，拿满 100% 也要藏。可以分几次拿。路上响过铃，他就会更快回头。|宝の前では左の猫をまねよう（1〜3）。警備がよそ見したら「手を出す」（スペース）を一度押す。振り向いたら新しい動きをまねて隠そう。100%でも最後に隠すのを忘れずに。何回に分けてもOK。ベルを鳴らすと早く振り向くよ。|보물 앞에서 왼쪽 고양이를 따라 하세요(1~3). 경비가 한눈팔 때 ‘손 뻗기’(스페이스)를 한 번 눌러요. 돌아보면 새 동작을 따라 해 숨겨요. 100%일 때도 숨겨야 해요. 여러 번 나눠도 돼요. 경보를 울리면 더 빨리 돌아봐요.
quietRoute|Clock stopped. Stay quiet for a longer opening.|已停表。路上不响铃，偷东西的机会更久。|時間停止中。ベルなしなら隙が長くなるよ。|시간 정지. 경보를 안 쓰면 더 오래 챙길 수 있어요.
prepGrab|Get close. Then copy the cat.|靠近宝物，准备模仿旁边的猫。|近づいたら隣の猫のまねをしよう。|다가가서 옆 고양이를 따라 해요.
blindside|Silent paws!|神不知，猫不觉！|忍び足の達人！|소리 없는 발걸음!
turns|Opening(s)|出手机会|よそ見|한눈판 횟수
stumbles|Slip-ups|失手|失敗|실수
title|Undercover Cats|混进去了！|まぎれネコ！|숨어라 고양이!
tag|MIDNIGHT DINER|午夜餐厅|深夜食堂|심야 식당
s0|Jukebox|点唱机|ジューク|주크박스
s1|Till|收银台|レジ|계산대
s2|Grill|烤炉|グリル|그릴
s3|Pie shop|馅饼铺|パイ屋|파이 가게
s4|Soda bar|汽水吧|ソーダ|소다 바
s5|Exit|后门|裏口|뒷문
easy|Easy|轻松|やさしい|쉬움
mid|Regular|标准|ふつう|보통
hard|Expert|高手|むずかしい|어려움
freeTicket|Safe pickup|取票安全|安全な受取|안전 구간
training|You’re safe until you get the ticket. Stop for 1.4 s.|放心走，取票时警卫不会抓你。停 1.4 秒自动拿票。|伝票を取るまでは安全。1.4秒立ち止まろう。|식권을 받을 때까지 안전해요. 도착 후 1.4초간 멈추세요.
betweenStops|Clock paused|已停表|時間停止|시간 정지
planNext|Clock paused. Move when ready. Ring the bell if spotted.|已停表，想好再走。被看见时点「拉警报」。|時間停止中。動くと再開。見つかったらベルを鳴らそう。|시간이 멈췄어요. 움직이면 재개해요. 들키면 경보를 누르세요.
react|Slow motion · Ring bell!|慢动作 · 快拉警报！|スロー中・ベルを押そう！|슬로 모션 · 경보!
dodgeNow|Slow motion · Move out!|慢动作 · 快离开红光！|スロー中・光から出よう！|슬로 모션 · 빛을 피하세요!
bellReady|Use now|现在就按|今押そう|지금 누르세요
welcomeHelp|In Easy mode you can take the ticket safely. Time stops after each pickup. Move to resume. If a guard spots you, time slows so you can ring the bell or leave the beam.|轻松模式下，取餐票前不会被抓。拿到餐票和宝物后都会停表，移动后继续。被警卫盯上时会进入慢动作，趁机拉警报或撤出红光。|やさしいモードでは伝票を取るまで安全。伝票や宝物を取ると時間が止まり、動くと再開。警備に見つかるとスローになるので、ベルを押すか光から出よう。|쉬움에서는 식권을 받을 때까지 안전해요. 식권이나 보물을 챙기면 시간이 멈추고 움직이면 다시 시작해요. 들키면 시간이 느려져요. 경보를 누르거나 빛을 피하세요.
outOfTime|Time ran out. Tap the yellow sign for a direct path.|时间到了。点黄色路牌可以直接走向目标。|時間切れ。黄色い看板を押すと目標に向かうよ。|시간 초과예요. 노란 표지판을 누르면 바로 이동해요.
pressBell|A guard saw you. Tap Ring bell as soon as the red warning appears.|警卫盯上了你。看到红色提醒时点「拉警报」，不用停下。|警備に見つかった。赤い警告が出たら、歩きながらベルを押そう。|경비에게 들켰어요. 빨간 경고가 보이면 가면서 경보를 누르세요.
cats|cats|只猫|匹|마리
start|Pick a side|选一方开演|役を選ぶ|역할 선택
trackHint|Tracked. Compare both times before accusing.|已跟踪，回看两处时间再指认。|追跡中。両方の時刻を比べてから指名しよう。|추적 중입니다. 두 시점을 비교해 보세요.
cross|Tap either event to rewind. Follow one cat across both.|点两个事件倒带，跟踪同一只猫。|事件をタップして巻き戻し、同じ猫を追おう。|두 사건을 눌러 되감고 한 마리를 추적하세요.
stay|Already spotted. Move out of the beam or ring the bell.|已被盯上，先走出红光或拉警报。|見つかっています。光から出るかベルを鳴らそう。|들켰어요. 빛을 피하거나 경보를 울리세요.
rush|Running too long makes you stand out. Stop and act normal.|跑太久会惹人注意，停下装路人。|走り続けると目立ちます。止まってまねよう。|계속 달리면 눈에 띄어요. 멈춰서 흉내 내세요.
reason|The guard saw you. Act normal before the beam reaches you.|警卫盯上了你。下次在红光照过来前装路人。|警備に見つかった。次は光が来る前にまねよう。|경비에게 들켰어요. 빛이 닿기 전에 흉내 내세요.
protected|Cover ready|伪装就绪|変装完了|위장 완료
order|Follow the yellow sign|跟随黄色招牌|黄色の看板へ|노란 간판으로
num|Film|影片|フィルム|필름
tease|One cat is after the golden can.|一只猫盯上了金罐头。|金の缶詰を狙うのはどの猫？|한 마리가 황금 캔을 노린다.
sneak|Sneak in|当潜伏者|潜入する|잠입하기
hunt|Play detective|当侦探|探偵になる|탐정 되기
sneakTag|Ticket → gold can → back door|拿餐票 → 偷金罐头 → 溜出后门|伝票を取り、缶詰を盗んで脱出！|식권을 얻고 캔을 훔쳐 탈출하세요!
huntTag|Find the cat at both crime scenes.|找出两次失窃时都在场的猫。|2つの現場にいた猫を探そう。|두 현장에 모두 있던 고양이를 찾으세요.
reels|Case files|放映档案|事件簿|사건 기록
prefs|Settings|设置|設定|설정
help|How to play|玩法|遊び方|게임 방법
home|Lobby|回大厅|ロビー|로비
record|Case|案件|事件|사건
you|YOU|你|あなた|나
thief|THIEF|潜伏者|犯人|범인
copying|IN ACT|模仿中|演技中|연기 중
marked|TAILING|跟踪中|追跡中|추적 중
alarm|Ring bell|拉警报|ベル|경보
hide|Act normal|装路人|まねる|흉내 내기
move|Stop acting|结束模仿|解除|연기 끝
danger|Suspicion|嫌疑|疑惑|의심
watched|In sight!|被看见了！|見られてる！|들켰어요!
sprint|Slow down!|别跑太久！|走りすぎ！|천천히!
safe|Guards distracted|警卫分心|よそ見中|경비가 한눈파는 중
cover|In disguise|伪装有效|変装中|위장 중
step0|Get ticket|拿餐票|伝票を取る|식권 얻기
step1|Steal gold can|偷金罐头|缶詰を盗む|황금 캔 훔치기
step2|Escape|溜出后门|脱出する|탈출하기
got0|Ticket taken|餐票被拿走|伝票が消えた|식권 분실
got1|Can missing|金罐头失窃|缶が消えた|캔 분실
got2|Back door opened|后门打开了|裏口が開いた|뒷문 열림
focus|Find me|定位自己|自分の位置|내 위치
pause|Pause|暂停|一時停止|일시 정지
resume|Resume|继续|続ける|계속
paused|Intermission|幕间休息|休憩|잠시 쉬기
again|New round|再来一局|次の事件|새 판
startHint|Stop for 1.4 s to take it automatically. Avoid red beams.|到站停 1.4 秒自动拿票，避开红光。|着いたら止まると自動で取れるよ。赤い光に注意。|도착 후 멈추면 자동으로 받아요. 빨간 빛을 피하세요.
walkHint|Use a sign, the floor or the arrow keys to move. At the loot, copy a regular and wait for an opening.|点路牌、地面或用方向键移动。靠近宝物后学路人，找机会伸爪。|看板、床、矢印キーで移動。宝の前ではまねをして隙を狙おう。|표지판, 바닥, 방향키로 이동하세요. 보물 앞에서는 손님을 따라 하며 틈을 노려요.
blendHint|Stay still to lower suspicion. Move to stop acting.|保持不动降低嫌疑。移动即可结束模仿。|じっとして疑惑を下げよう。動くと解除。|가만히 있으면 의심이 줄어요. 움직이면 연기를 멈춥니다.
workHint|Stay still until the ring fills.|别动，等进度圈走满。|輪が満ちるまで動かずに。|원이 찰 때까지 멈추세요.
huntHint|Tap a timestamp to inspect a counter or compare both photos.|点上方的事发时间跳到柜台，或点「对照现场」看两张照片。|事件の時刻を押して現場へ。「写真を比べる」で両方を確認。|사건 시각을 눌러 현장으로 가거나 두 사진을 비교하세요.
inspect|Who was at both?|谁在两处都出现了？|両方にいたのは？|두 곳에 모두 간 고양이는?
choose|Tap a cat to follow|点猫进行跟踪|猫をタップして追跡|고양이를 눌러 추적
guess|Accuse|指认|指名|지목
lives|guesses left|次指认机会|回残り|번 남음
nope|Wrong cat. Check the two poses before accusing again.|认错了！换一只猫，对照两张照片里的动作。|別の猫だよ。2枚の写真の動きを見比べてね。|다른 고양이예요! 두 사진의 동작을 다시 비교하세요.
play|Play|播放|再生|재생
back|Rewind 3 s|倒退 3 秒|3秒戻す|3초 뒤로
replay|Replay|重播|リプレイ|다시 보기
reveal|Watch replay|看本局回放|リプレイを見る|동선 다시 보기
filmOnly|Replay only|录像回放 · 仅观看|録画・見るだけ|녹화 재생 전용
filmDone|Finished|已完成|達成|완료
notDone|Missed|未完成|未達成|미완료
retryRoute|Retry route|原路线重试|同じ道で再挑戦|같은 경로 재도전
missedGoal|Missed goal|没完成的目标|未達成の目標|놓친 목표
goHere|Tap to walk|点我出发|タップで移動|눌러서 이동
waitHere|Stay still|停住别动|そのまま|멈추세요
inTransit|On the way|正在前往|移動中|이동 중
hereFirst|Tap the yellow sign. Stop there for {time} to collect automatically.|点黄色路牌走过去，原地停 {time} 就会自动拿到。|黄色い看板を押し、到着後に {time} 止まると自動で取れるよ。|노란 표지판을 누르고 도착해서 {time} 멈추면 자동으로 얻어요.
tryDoor|Tap the yellow sign and stay at the exit for {time}.|点黄色路牌，在出口停 {time} 就能逃走。|黄色い看板を押して出口で {time} 待とう。|노란 표지판을 누르고 출구에서 {time} 멈추세요.
getBag|Stand still at the bag during a tunnel blackout.|进隧道时，在行李箱旁停住调包。|トンネルに入ったら鞄のそばで立ち止まろう。|터널에 들어가면 가방 옆에서 멈추세요.
tryDance|At the compass, Act normal for 1 s to meet your contact.|在舞池罗盘上点「装路人」一秒，和同伴接头。|羅針盤の上で1秒まねて合図しよう。|나침반에서 1초 동안 흉내를 내면 접선해요.
tryMail|At the envelope, Act normal for 1 s to collect the card.|在信封路牌旁点「装路人」一秒取件。|封筒のそばで1秒まねて受け取ろう。|봉투 옆에서 1초 동안 흉내 내고 엽서를 받으세요.
nowAt|Next|下一步|次は|다음
waitTime|Stop for {time}|停住 {time}|{time} 待つ|{time} 멈추기
goDance|Signal contact|跳舞接头|合図する|접선하기
getMail|Collect card|取明信片|カードを取る|엽서 받기
caught|Busted!|露馅了！|捕まった！|들켰다!
timeout|Closing time!|打烊了！|閉店時間！|영업 종료!
escaped|Clean getaway!|成功溜走！|脱出成功！|탈출 성공!
found|Case closed!|破案啦！|事件解決！|사건 해결!
lost|The thief got away!|小偷溜走了！|逃げられた！|범인을 놓쳤어요!
pass|Challenge a friend|交给朋友猜|友達に挑戦|친구에게 도전
hand|Pass the screen|把屏幕交给朋友|画面を交代|화면을 넘겨주세요
handNote|No trail is shown. Compare the two photos. Which cat copied both poses at the right counters? You have three guesses.|轨迹已隐藏。对照照片，哪只猫在两个柜台都做了对应的动作？你有三次指认机会。|足跡は非表示。両方の写真で見本と同じ動きをしたのはどの猫？指名は3回。|동선은 숨겼어요. 두 사진에서 모두 예시와 같은 행동을 한 고양이는 누구일까요? 지목은 세 번입니다.
share|Review in Chat|在 Chat 里选择|チャットで確認|채팅에서 검토
sendNote|Choose a case in Cove’s review. Nothing is sent automatically.|在 Cove 中勾选要分享的案件，不会自动发送。|Coveで事件を選択。自動送信はしません。|Cove에서 사건을 고르세요. 자동으로 보내지 않습니다.
local|Play on this screen|本机挑战|この画面で遊ぶ|이 화면에서 플레이
settings|Projection booth|放映室|映写室|영사실
sound|Sound effects|拟音音量|効果音|효과음
mute|Mute|静音|消音|음소거
unmute|Sound on|开启声音|音を出す|소리 켜기
less|Reduce motion|减少动态|動きを抑える|동작 줄이기
done|Done|完成|完了|완료
close|Close|关闭|閉じる|닫기
continue|Resume saved game|继续上次游戏|続きから|이어서 하기
wins|Escapes|成功潜伏|脱出|탈출
solved|Solved|成功破案|解決|해결
played|Games|总局数|プレイ|게임
teach1|Tap a yellow sign to walk there. Use the floor or arrow keys for a detour. Stand still for the ticket. Steal the gold can, then sneak out the back door.|点黄色任务走过去，也可以点地面或用方向键绕路。到站停住拿票，偷到金罐头后从后门溜走。|黄色の看板を押すと移動。床や矢印キーで迂回もできる。止まって伝票を取り、缶詰を盗んで裏口へ。|노란 표지판을 눌러 이동해요. 바닥이나 방향키로 돌아가도 돼요. 멈춰서 식권을 얻고 캔을 훔쳐 뒷문으로 나가세요.
teach2|Red beams and running raise suspicion. At 100 you’re caught. Act normal (Space) before you’re spotted. Wait for the mint ring to fill for a brief disguise. Ring the bell (F) twice per game to distract the guards.|红光和长跑会增加嫌疑，满 100 就被抓。被照到前按「装路人」（空格）停下，等薄荷色圈走满可短暂伪装。已经被盯上就走开，或拉警报（F）引开警卫，每局两次。|赤い光や走りすぎで疑惑が増え、100で逮捕。光が来る前に「まねる」（空白）で止まり、緑の輪が満ちると一時変装。ベル（F）で警備をそらせるのは2回まで。|빨간 빛과 긴 달리기로 의심이 100이 되면 잡힙니다. 들키기 전에 흉내 내기(스페이스)로 멈추고 민트색 원이 찰 때까지 기다리세요. 경보(F)로 경비를 두 번 유인할 수 있어요.
teach3|Compare the two moments. Look for a cat in each yellow frame copying the pose shown beside it. Tap a cat to mark it in both photos. The letters remember cats you inspected. Watch the film or tap a time to follow it. Only Accuse uses a guess.|两张照片各有一个动作示范。先找第一张黄框里动作相同的猫，点它，蓝圈会在两张照片里跟着它。再看它在第二张黄框里的动作是否也吻合。字母标记你查过的猫。点时间可回看录像，只有「指认」会扣次数。|各写真の黄枠で見本と同じ動きの猫を探そう。選ぶと両方の写真で青い輪がつく。調べた猫には文字が残るよ。時刻を押して映像を戻せる。「指名」だけで回数が減るよ。|각 사진의 노란 틀에서 예시 동작을 찾으세요. 고양이를 누르면 두 사진 모두 파란 원으로 표시되고 확인한 고양이에는 글자가 남아요. 시간을 눌러 영상을 보세요. 지목할 때만 횟수가 줄어요.
fail|Could not save. Keep this window open and try again.|保存失败，请保留窗口重试。|保存失敗。閉じずに再試行してください。|저장 실패. 창을 닫지 말고 다시 시도하세요.
old|This card belongs to a different edition. Your previous data is still stored.|此卡片属于其他版本，旧数据仍保留。|別の版のカードです。以前のデータは保持されています。|다른 버전의 카드입니다. 이전 데이터는 보관됩니다.
error|Could not open review. Play this case here instead.|无法打开分享预览，请在本机挑战。|共有を開けません。この画面で遊べます。|검토를 열 수 없어요. 여기서 플레이하세요.
practice|Practice case|练习案件|練習事件|연습 사건
yours|Your run|你的潜伏|自分の潜入|내 잠입
saved|Saved|已保存|保存済み|저장됨
zoom|Zoom|缩放|ズーム|확대
speed|Speed|速度|速度|속도
panic0|Alarm!|警报响了！|警報！|경보!
panic1|Plates down!|盘子摔了！|皿が落ちた！|접시가 깨졌다!
panic2|Dance break!|全场尬舞！|ダンス！|댄스 타임!
panic3|Soda spill!|汽水喷了！|ソーダ噴出！|탄산 폭발!
youAre|THAT’S YOU!|这就是你！|あなたの猫！|내 고양이!
ready|Act to start|行动才计时|行動で開始|행동하면 시작
take0|Tap the yellow {place} sign to get a ticket.|点黄色的「{place}」去拿餐票。|黄色の「{place}」を押して伝票を取りに行こう。|노란 {place} 간판을 눌러 식권을 받으세요.
take1|Tap {place}. Copy a regular to steal the can.|点「{place}」，混进顾客里偷金罐头。|「{place}」へ。客をまねて缶詰を盗もう。|{place}에서 손님을 따라 하며 황금 캔을 훔쳐요.
take2|Gold can secured! Tap {place} and wait 0.9 s to escape.|金罐头到手！点「{place}」，停 0.9 秒溜走。|缶詰ゲット！「{place}」を押して逃げよう。|캔 획득! {place} 간판을 눌러 탈출하세요.
walking|On the way to {place}. Stay still when you arrive.|正前往「{place}」。到了停住就好。|「{place}」へ移動中。着いたら止まって待とう。|{place} 이동 중. 도착하면 멈추세요. 자동으로 진행돼요.
watchOut|Act normal before a beam hits you.|红光照过来前，先点「装路人」。|赤い光が来る前に「まねる」を押そう。|빛이 닿기 전에 ‘흉내 내기’를 누르세요.
collect0|Taking the ticket…|正在拿餐票…|伝票を取っています…|식권 받는 중…
collect1|Slipping up to the counter…|正在靠近柜台…|カウンターに接近中…|카운터로 접근 중…
collect2|Opening the door…|正在开后门…|裏口を開けています…|뒷문 여는 중…
protect|Lower suspicion|降低嫌疑|疑惑を下げる|의심 낮추기
distract|Distract guards|引开警卫|警備をそらす|경비 유인
escapeLight|Leave the red beam! At 100 suspicion you’re caught.|快走出红光！嫌疑到 100 就会被抓。|赤い光から出よう！疑惑が100になると捕まるよ。|빨간 빛을 피하세요! 의심이 100이면 잡혀요.
early|Wait for the mint ring to fill, then tap {place}.|等薄荷色的圈走满，再点「{place}」出发。|緑の輪が満ちたら「{place}」を押そう。|민트색 원이 차면 {place} 간판을 누르세요.
covered|Ready! Tap {place}. You stay hidden for 1.6 s after moving.|伪装就绪！点「{place}」继续，移动后可挡视线 1.6 秒。|変装完了！「{place}」を押そう。移動後1.6秒は安全。|위장 완료! {place} 간판을 누르세요. 이동 후 1.6초 동안 숨을 수 있어요.
goTo|Go to {place}|前往{place}|{place}へ|{place} 이동
pickHint|At {place}, look for this action — {act}. Tap a cat to track it.|看「{place}」边谁在{act}。点猫跟踪，不消耗指认次数。|「{place}」で「{act}」猫を探し、タップして追跡しよう。|{place} 근처에서 ‘{act}’ 행동을 찾고 고양이를 눌러 추적하세요.
compare|Now check {place} above. Was the same cat there — {act}?|再点上方「{place}」，看看它当时是否在那里{act}。|上の「{place}」で、この猫は「{act}」かな？|위의 {place}도 확인하세요. 같은 고양이가 ‘{act}’ 행동을 했나요?
deduce|Check both poses in Compare photos. Only Accuse spends a guess.|点「对照现场」核对两个动作。只有点「指认」才扣次数。|「写真を比べる」で動きを確認。「指名」だけで回数が減るよ。|사진 비교로 두 행동을 확인하세요. 지목할 때만 기회가 줄어요.
won0|Ticket secured!|餐票到手！|伝票ゲット！|식권 획득!
won1|Got the can!|罐头到手！|缶詰ゲット！|황금 캔 획득!
won2|Out the door!|溜走了！|脱出成功！|탈출 성공!
callBell|Ring the bell now or leave the red beam!|快点「拉警报」引开警卫，或走出红光！|すぐに「ベル」を押すか赤い光から出よう！|지금 경보를 울리거나 빨간 빛을 피하세요!
act0|Dancing|跳舞|踊る|춤추기
act1|Holding a receipt|举餐票|伝票を持つ|식권 들기
act2|Carrying a tray|端托盘|トレーを運ぶ|쟁반 들기
act3|Eating a burger|吃汉堡|バーガーを食べる|버거 먹기
act4|Drinking from a cup|端杯子喝饮料|カップで飲む|컵으로 마시기
contact|Compare photos|对照现场|写真を比べる|사진 비교
fullFilm|Watch film|看录像|映像を見る|영상 보기
contactHint|Tap a cat doing action 1. Does it also do action 2 inside the other yellow frame? Checking is free.|点①里{first}的猫，看它在②的黄框里有没有{second}。换猫不扣次数。|①で「{first}」猫を選んで、②の黄枠でも「{second}」か確かめよう。指名するまでは何度でも試せるよ。|①에서 ‘{first}’ 동작을 하는 고양이를 눌러 보세요. ② 노란 틀에서도 ‘{second}’ 동작을 하나요?
paired|Blue rings track cat {id}. Accuse only if both poses match inside the frames. Checking another cat is free.|蓝圈跟着你选的 {id}。两张黄框里的动作都吻合再指认，换猫不扣次数。|青い輪は {id}。両方の黄枠で動きも一致したら指名しよう。別の猫も調べられるよ。|파란 원은 {id}예요. 두 노란 틀에서 모두 행동이 맞으면 지목하세요. 다른 고양이를 눌러도 기회는 줄지 않아요.
offCamera|Off camera|画面外|枠外|화면 밖
outOfGuesses|Already ruled out. Tap a different cat.|这只已经排除，点另一只猫继续查。|この猫は違ったよ。別の猫を選ぼう。|이미 제외했어요. 다른 고양이를 고르세요.
portrait|Tap a cat in either photo or use the arrow keys. Space replays the last second in both frames.|点任一照片里的猫或按方向键切换。空格同步慢放案发前一秒。|写真の猫を選ぼう。矢印で切り替え、スペースで直前の1秒を同時再生。|사진 속 고양이를 누르거나 방향키로 바꾸세요. 스페이스로 사건 직전 1초를 동시에 재생하세요.
proof|One cat, two scenes|同一只猫，两处现场|2つの現場に同じ猫|두 현장의 같은 고양이
sync|Slow replay|同步慢放|同時スロー|동시 슬로 모션
instant|At the thefts|案发瞬间|事件の瞬間|사건 순간
reviewAct|Check the actions in the last second. The film stops at both thefts.|看案发前一秒的动作。慢放会停在两次失窃的瞬间。|直前の1秒に注目。両方とも事件の瞬間で止まるよ。|사건이 일어나기 직전 1초를 보세요. 두 사건의 순간에 자동으로 멈춰요.
trip0|Diner|午夜餐厅|食堂|식당
trip1|Night Express|午夜特快|夜行列車|야간 특급
trip2|Ocean Star|星光邮轮|星の客船|별빛 여객선
1tag|NIGHT EXPRESS|午夜特快|夜行列車|야간 특급
2tag|OCEAN STAR|星光邮轮|星の客船|별빛 여객선
1sneakTag|Switch the case in a tunnel.|趁列车进隧道，调包行李箱。|トンネルで鞄をすり替えよう。|터널에서 가방을 바꿔치기하세요.
2sneakTag|Meet your contact. Lift the pearl.|舞池接头，偷走珍珠。|仲間と合流して真珠を盗もう。|무도장에서 접선하고 진주를 훔치세요.
1huntTag|Check two photos and a witness.|两张照片，一条目击证词。|写真2枚と目撃情報が鍵。|사진 두 장과 목격담을 비교하세요.
2huntTag|Spot the decoys on deck.|听水手的证词，识破替身。|船員の証言で影武者を見破れ。|선원의 증언으로 가짜를 가려내세요.
1s5|Platform|站台|ホーム|승강장
2s5|Lifeboat|救生艇|救命艇|구명정
1step1|Swap bag|换箱子|鞄を交換|가방 교체
2step1|Lift pearl|偷珍珠|真珠を盗む|진주 훔치기
1step2|Get off|下车|降りる|내리기
2step2|Cast off|坐艇逃走|出航|출항
1got1|Bag switched|箱子被调包|鞄を交換|가방 바뀜
2got1|Pearl gone|珍珠失窃|真珠が消えた|진주 분실
1got2|Train left|离开列车|下車|하차
2got2|Boat launched|救生艇下水|救命艇が出た|구명정 출발
1take1|Tap {place}. The lock opens only in a tunnel.|点「{place}」靠近箱子。只有进隧道才能开锁。|「{place}」へ。鍵はトンネル内だけ開くよ。|{place}로 이동하세요. 터널 안에서만 잠금이 풀려요.
2take1|Contact made! Tap {place} to lift the pearl.|接头成功！点「{place}」偷珍珠。|合図成功！「{place}」で真珠を盗もう。|접선 성공! {place}에서 진주를 훔치세요.
1take2|Case secured! Tap {place} to get off.|箱子到手！点「{place}」下车。|鞄を手に入れた！「{place}」で降りよう。|가방 획득! {place}에서 내리세요.
2take2|Pearl secured! Tap {place} to escape.|珍珠到手！点「{place}」溜走。|真珠ゲット！「{place}」へ逃げよう。|진주 획득! {place}로 탈출하세요.
1collect1|Picking the lock…|正在开锁…|解錠中…|잠금 푸는 중…
2collect1|Approaching the pearl…|正在靠近珍珠…|真珠に接近中…|진주로 접근 중…
1collect2|Getting off…|正在下车…|下車中…|내리는 중…
2collect2|Lowering the boat…|正在放下救生艇…|救命艇を下ろしているよ…|구명정 내리는 중…
1won1|Bag switched!|调包成功！|交換成功！|교체 성공!
2won1|Pearl secured!|珍珠到手！|真珠ゲット！|진주 획득!
1handNote|Find the cat at both counters. Check the witness if several match. Three guesses.|对照两个柜台的动作。若有替身，再看目击证词。只有三次指认。|両方の現場を確認。候補が複数なら証言も見よう。指名は3回。|두 현장을 비교하세요. 후보가 여러 명이면 증언도 확인하세요. 지목은 세 번입니다.
2handNote|Compare the two poses on deck. Check the witness if several match. Three guesses.|对照甲板上的两个动作。若有替身，再看目击证词。只有三次指认。|甲板の両方の動作を確認。候補が複数なら証言も見よう。指名は3回。|갑판에서 두 행동을 비교하세요. 후보가 여러 명이면 증언도 확인하세요.
1teach1|Take a ticket. During a tunnel blackout the guards lose sight of you and the bag unlocks. Stay still there to swap it. If you wait in disguise, stop acting when the tunnel starts. Get off at the platform.|先拿餐票。列车进隧道时警卫看不见你，箱锁也会打开。在目标位置停住换箱。若装路人等隧道，记得进隧道后结束模仿。最后去站台下车。|伝票を取ろう。トンネルでは警備の目が消え、鍵が開く。まねるのをやめて立ち止まり、鞄を交換してホームへ。|식권을 얻으세요. 터널에서는 경비의 시야가 사라지고 가방이 열립니다. 위장을 풀고 멈춰 가방을 교체한 뒤 승강장으로 가세요.
2teach1|Take a ticket. Go to the compass on the dance floor and Act normal for a second to signal your contact. Then take the pearl and escape in a lifeboat.|拿到餐票后去舞池中央的罗盘，点「装路人」跳舞一秒，向同伴发暗号。接头后再偷珍珠，坐救生艇逃走。|伝票を取って中央の羅針盤へ。「まねる」で1秒踊り、仲間に合図しよう。真珠を盗んで救命艇へ。|식권을 얻고 무도장 중앙의 나침반에서 흉내 내기로 1초간 춤춰 신호를 보내세요. 진주를 훔쳐 구명정으로 탈출하세요.
tunnel|Tunnel|隧道中|トンネル|터널
nextTunnel|Tunnel in|进隧道还有|進入まで|터널까지
waitBag|Locked. Wait here in disguise for the tunnel.|箱锁还没开。可先装路人，等进隧道再动手。|鍵が開くまで、ここでまねて待とう。|잠겨 있어요. 터널에 들어갈 때까지 흉내 내기로 기다리세요.
darkBag|Inside the tunnel! Stop acting to switch bags.|进隧道了！点「结束模仿」调包。|トンネルだ！まねるのをやめて鞄を交換。|터널이에요! 위장을 풀고 가방을 바꾸세요.
relay|Dance floor|中央舞池|ダンス場|무도장
signal|Signal|接头|合図|접선
meet|Tap Dance floor to meet your contact. Act normal there for 1 s.|点「中央舞池」去接头。到了点「装路人」跳舞一秒。|ダンス場へ。そこで「まねる」で1秒踊ろう。|무도장에 가서 흉내 내기로 1초간 춤추세요.
nowSignal|Tap Act normal now to signal your contact.|现在点「装路人」向同伴发暗号。|今「まねる」を押して合図しよう。|지금 흉내 내기를 눌러 신호를 보내세요.
signaling|Dancing… hold still for the signal.|正在跳舞，等一秒发出暗号。|踊りながら合図中…|춤추며 신호를 보내는 중…
met|Signal received!|接头成功！|合図成功！|접선 성공!
witness|Witness|目击证词|証言|목격담
witnessGuide|Several cats match both photos. Tap one, then check Witness for its direction and tray.|好几只猫两处都在场。点一只，再看「目击证词」核对方向和托盘。|両方にいた猫は何匹もいるよ。1匹選んで「証言」で方向とトレーを確認。|여러 마리가 두 사진에 모두 등장해요. 한 마리를 눌러 목격담에서 방향과 쟁반을 확인하세요.
witnessCheck|Tracking {id}. Match both photos, then check its direction and tray in Witness.|跟踪 {id}。核对两张照片，再看「目击证词」，确认方向和托盘。|{id} を追跡中。2枚の写真と「証言」で方向とトレーを確認。|{id} 추적 중. 사진 두 장과 목격담에서 방향과 쟁반을 확인하세요.
left0|Walked left with empty paws|空手向左走|手ぶらで左へ|빈손으로 왼쪽
left1|Walked left carrying a tray|端着托盘向左走|トレーを持って左へ|쟁반 들고 왼쪽
right0|Walked right with empty paws|空手向右走|手ぶらで右へ|빈손으로 오른쪽
right1|Walked right carrying a tray|端着托盘向右走|トレーを持って右へ|쟁반 들고 오른쪽
watchClue|At the whistle, the thief crossed the center stripe. Compare with both photos.|哨声响起时，目标穿过中央标线。对照两张照片，三条线索都吻合再指认。|合図で犯人が中央線を横切った。両方の写真とも比べよう。|호루라기가 울릴 때 중앙선을 지나갔어요. 두 사진과 비교하세요.
hintRoute|Only the thief fits all three clues. Several cats visit both counters. Tap Witness to check how your suspect crossed the center line. Look at the direction and whether it carried a tray. Use Compare photos to check the two actions again.|多只猫在两次案发时都在场。点「目击证词」回看过道，确认它穿过中央线的方向、有没有端托盘。再点「对照现场」核对动作，只有一只猫符合全部线索。|2つの現場にいた猫は何匹もいるよ。「証言」で中央線を横切る方向とトレーを確認。写真と証言が全部合うのは1匹だけ。|두 현장에 모두 있었던 고양이가 여러 마리예요. 목격담에서 중앙선을 건넌 방향과 쟁반을 확인하세요. 세 단서가 맞는 고양이는 한 마리예요.
stamp|New stamp|新印章|新スタンプ|새 도장
passport|Casebook|集章册|スタンプ帳|도장 수첩
stampGuide|Earn a stamp in each role at all three locations. One bell or less earns a star for stealth. A first-guess solve earns a detective star.|三个地点各有两枚身份印章。潜伏时最多用一次警报，或侦探第一次指认就破案，可拿金星。|各地で両方の役に挑戦。潜入ではベル1回以内、探偵では一発正解で星がつくよ。|각 장소에서 두 역할의 도장을 모으세요. 경보 한 번 이하로 탈출하거나 첫 지목에 성공하면 별을 받아요.
2witnessGuide|Several cats fit both photos. Tap one, then check Witness for its direction and ticket.|好几只猫两处都在场。点一只，再看「目击证词」核对方向和餐票。|両方にいた猫は何匹もいるよ。1匹選んで「証言」で方向と伝票を確認。|여러 마리가 두 사진에 모두 등장해요. 한 마리를 눌러 목격담에서 방향과 식권을 확인하세요.
2witnessCheck|Tracking {id}. Match both photos, then check its direction and ticket in Witness.|跟踪 {id}。核对两张照片，再看「目击证词」，确认方向和餐票。|{id} を追跡中。2枚の写真と「証言」で方向と伝票を確認。|{id} 추적 중. 사진 두 장과 목격담에서 방향과 식권을 확인하세요.
2hintRoute|Several cats visited both counters. In Witness, check which way the cat crossed the center line and whether it held a ticket. Only one fits the photos and the statement.|多只猫在两次案发时都在场。点「目击证词」回看过道，确认它穿过中央线的方向、有没有拿餐票。只有一只猫符合全部线索。|2つの現場にいた猫は何匹もいるよ。「証言」で中央線を横切る方向と伝票を確認。写真と証言が全部合うのは1匹だけ。|두 현장에 모두 있었던 고양이가 여러 마리예요. 목격담에서 중앙선을 건넌 방향과 식권을 확인하세요. 세 단서가 맞는 고양이는 한 마리예요.
left2|Walked left with a ticket|拿着餐票向左走|伝票を持って左へ|식권 들고 왼쪽
right2|Walked right with a ticket|拿着餐票向右走|伝票を持って右へ|식권 들고 오른쪽
strike|Cross off|划掉|候補から外す|제외
uncross|Restore|撤销划除|候補に戻す|복구
cleared|You crossed off {id}. No guess spent. Restore it or check another cat.|你划掉了 {id}，不扣次数。可以撤销，或点别的猫继续查。|{id} を候補から外したよ。回数は減らないよ。戻すか、他の猫を調べよう。|{id} 제외. 지목 횟수는 그대로예요. 복구하거나 다른 고양이를 확인하세요.
teach5|Cross off a cat to put a pencil mark on its photos. It’s your own note. You can undo it without spending a guess.|排除一只猫后点「划掉」，照片上会留下铅笔记号。这是你自己的判断，可以撤销，不扣指认次数。|「候補から外す」で写真に鉛筆の印がつくよ。自分用のメモだからいつでも戻せて、指名回数は減らないよ。|제외하면 사진에 연필 표시가 생겨요. 개인 메모라 언제든 복구할 수 있고 지목 횟수는 줄지 않아요.
shift|Ten cases|十案夜班|十件の夜勤|야간 사건 10건
shiftHow|Play detective to fill a ten-case punch card. First try earns 3 points, then 2, then 1. Miss all three for 0. Looking and taking notes are free. Only fresh cases count.|每办一宗新案就在夜班卡上盖一格。首次指认命中得 3 分，第二次得 2 分，第三次得 1 分，三次都错得 0 分。观察、划掉不扣分。重玩旧案不计分。|探偵で新しい事件を10件捜査。最初の指名で正解なら3点、次は2点、最後なら1点。すべて外すと0点。確認やメモは自由。再捜査は対象外。|새 사건 10건에 도전하세요. 첫 지목이 맞으면 3점, 두 번째는 2점, 세 번째는 1점, 모두 틀리면 0점이에요. 관찰과 메모는 자유예요. 재도전은 점수에 포함되지 않아요.
best|Best|最高分|最高点|최고점
nextCase|Next case|下一案|次の事件|다음 사건
practiceDiner|Practice at the diner|餐厅基础练习|食堂で練習|식당에서 연습
shiftEnd|Shift complete|夜班结案|夜勤終了|야간 근무 완료
perfect|Perfect shift!|十案全对，一次命中！|全件一発正解！|전 사건 첫 지목 성공!
startShift|New shift|新一轮夜班|新しい夜勤|새 야간 근무
round|Case|第|事件|사건
shift0|Photo pair|双照入门|2枚の写真|사진 두 장
shift1|Aisle crossing|过道追踪|通路の目撃者|통로 추적
shift2|Quick swap|掉包时刻|早業の交換|바꿔치기
shift3|Copycat|模仿秀|ものまね|따라쟁이
shift4|Which side?|左右开弓|左右の謎|왼쪽 오른쪽
shift5|Three orders|连上三道菜|3つの注文|주문 세 건
shift6|Curtain call|三拍谢幕|カーテンコール|커튼콜
shift7|Double turn|托盘转向|トレーの向き|쟁반 돌리기
shift8|Grand finale|压轴大戏|大トリ|피날레
flash1|Burger|汉堡|バーガー|버거
flash2|Tray|托盘|トレー|쟁반
flash3|Dance|跳舞|踊る|춤
flash4|Cup|杯子|カップ|컵
flash6|Ticket|餐票|伝票|식권
flash7|Jump|跳起|ジャンプ|점프
flash8|Duck|蹲下|しゃがむ|숙이기
flash-1|Tray ←|盘在左|左に皿|왼쪽 접시
flash-2|Tray →|盘在右|右に皿|오른쪽 접시
beatsHint|Match both photos, then open Witness. Check each pose in order.|选一只两张照片都符合的猫，再点「目击证词」按顺序核对每一拍。|両方の写真に合う猫を選び、「証言」で動きを順に確認しよう。|두 사진에 모두 맞는 고양이를 고른 뒤 목격담에서 동작 순서를 확인하세요.
beatTip|Tap the numbered tabs to freeze each beat. Match the pictures in order.|点上方数字定格那一拍。蓝圈猫的动作顺序要和小图完全一致。|上の番号でその瞬間を止めよう。青い輪の猫と見本の順番を比べてね。|번호를 눌러 각 순간을 멈추세요. 파란 원 속 고양이와 그림 순서를 비교하세요.
beatNone|Tap a cat. Compare each numbered pose and both photos.|点一只猫，按数字定格看动作，再对照两张现场照片。|猫を選び、番号順の動きと写真2枚を比べよう。|고양이를 눌러 번호 순서의 동작과 두 사진을 비교하세요.
beatHelp|The numbered witness tabs show what the thief did in order. Tap a number or press 1, 2 or 3 to freeze that beat. Check each pose and both photos. Left and right refer to the sides of the screen.|证词里的小图按先后排列。点数字或按键盘 1、2、3 定格，看同一只猫的动作是否逐一吻合，再对照两张照片。左右以你看到的画面为准。|証言の見本は時間順。番号を押すか、1・2・3キーで止めて、同じ猫の動きと両方の写真を比べよう。左右は画面基準だよ。|목격담 그림은 시간순이에요. 번호를 누르거나 키보드 1, 2, 3으로 장면을 멈춰 각 동작과 두 사진을 대조하세요. 좌우는 화면 기준이에요.
beatWrong|Check both photos and every beat before accusing again.|认错了！再对照两张照片和每一拍动作。|写真と各動きを再確認しよう。|두 사진과 각 동작을 다시 확인하세요.
beatHand|Compare both photos and the witness poses in order. Three accusations.|核对两张现场照片和目击者记住的动作顺序。只有三次指认。|2枚の写真と証言の動作順を確認しよう。指名は3回。|사진 두 장과 목격자의 동작 순서를 확인하세요. 지목은 세 번이에요.
beatTitle|Witness sequence|目击动作顺序|証言の動作順|목격 동작 순서
beatSolved|What the thief did|真凶的动作顺序|犯人の動作順|범인의 동작 순서
nextCard|Up next|下一关|次回|다음
errand|Special delivery|秘密加单|特別配達|특별 배달
collectCards|Souvenir cards|纪念明信片|記念カード|기념 엽서
errandNote|One extra stop and just one bell. After the ticket, tap the envelope sign and Act normal there for 1 s. Finish the heist to keep the postcard.|多跑一站，全程只有一次警报。拿到餐票后点信封路牌，到站后「装路人」一秒取件。带着它完成原任务，才能收藏明信片。|ベルは1回。伝票を取ったら封筒の場所へ。1秒まねて受け取り、元の任務を完了するとカードが手に入るよ。|경보는 한 번뿐이에요. 식권을 얻고 봉투 표지판으로 가서 1초간 흉내를 내세요. 원래 임무까지 마치면 엽서를 모을 수 있어요.
takeOrder|Accept the detour|接下加单|引き受ける|수락
post|Postcard|取明信片|カード|엽서
pickMail|Tap {place} for your extra stop.|加单地点是「{place}」，点信封路牌过去。|封筒の「{place}」へ寄ろう。|추가 경유지 {place}에 가세요.
collectMail|Tap Act normal here for 1 s to pick up the postcard.|现在点「装路人」一秒，偷偷取走明信片。|ここで1秒「まねる」を押して受け取ろう。|여기서 1초간 흉내 내기를 눌러 엽서를 받으세요.
inPocket|Taking the postcard… stay still.|正在取件，先别动。|受け取り中…動かないで。|엽서를 받는 중… 멈춰 있으세요.
kept|Postcard saved|明信片已收藏|カードを獲得|엽서 획득
pickedMail|Postcard in pocket!|取件成功！|カードを入手！|엽서 챙김!
bestTime|Best time|最快送达|ベストタイム|최단 시간
emptyCard|Uncollected|待收藏|未獲得|미수집
tipPins|Mark a few cats, then tap their letters in Witness to compare the same beat.|多标几只猫。去「目击证词」点字母，就能在同一拍换猫比较。|何匹か印をつけて「証言」の文字を押すと、同時刻の猫を比べられるよ。|여러 마리를 표시하고 목격담의 알파벳을 눌러 같은 순간을 비교하세요.
checkPose|Tap a number to freeze a beat. Switch letters to compare cats.|点数字定格动作，点下方字母换猫比较。|番号で止めて、文字で猫を切り替えよう。|번호로 멈추고 알파벳을 눌러 고양이를 비교하세요.
missPhoto|{id} doesn’t match photo {n}. Check the yellow frame and the pose.|{id} 和照片 {n} 对不上。核对黄框里的位置和动作。|{id} は写真 {n} と違うよ。黄枠の位置と動きを見よう。|{id}와 사진 {n}이 달라요. 노란 틀 안의 위치와 동작을 확인하세요.
missBeat|{id} missed beat {n}. Look for {act}.|{id} 在第 {n} 拍不符。那一拍应该是「{act}」。|{id} は {n} 番目が違うよ。正しい動作は「{act}」。|{id}의 {n}번째 동작이 달라요. ‘{act}’ 동작을 찾으세요.
`.trim().split('\n').map(s=>{const [key,...values]=s.split('|');return [key,values]}))
