(()=>{
const langs=['en','zh','ja','ko'];
const copy=`arm|Crank|曲柄|クランク|크랭크
pogo|Pogo|弹跳脚|ばね脚|점프발
boat|Screw|桨船|船外機|프로펠러
engine|Jet|喷筒|ジェット|로켓
fanBit|Lift|升力扇|ファン|팬
blimp|Balloon|气球|気球|풍선
pull|Pull in|吸取|回収|끌기
newLot|↻ New lot|换一批|引き直す|다시 뽑기
outlaw|Crash lab|撞车工坊|大破工房|충돌 공방
wreckers|Wild rides|荒唐赛|珍レース|괴짜 대회
pod|Escape pod|逃生舱|脱出艇|탈출선
launchPod|Eject|弹射|脱出|탈출
jumpOut|Bail out|跳车|飛び降りる|뛰어내리기
walking|Gas to run, C to pull salvage close, B to rebuild.|踩油门跑，C 吸回散件，按 B 拼车才能冲线。|走ってCで回収、Bで車を組もう。|달리며 C로 부품을 당기고 B로 조립하세요.
gathered|Salvage|已拾取|回収|수집
nowFix|Drive over the loose parts. Press B to rebuild, E to jump.|C 吸取散件，B 装上捡来的零件，E 跳跃。|部品に触れて回収。Bで組み直し、Eでジャンプ。|흩어진 부품을 주워 B로 조립하고 E로 점프하세요.
afterFix|Back in business! Aim for the floating parcel.|又能开啦！别漏掉半空的包裹。|復活！宙の小包を狙おう。|다시 출발! 공중의 소포를 노리세요.
fix|Rebuild|拼车|修理|조립
repair|Roadside workshop|路边修车铺|路上工房|길가 정비소
auction|Eight lots, one car|八件破烂造辆车|廃品八つで一台|고물 여덟 개로 한 대
pickParts|Tap or drag parts|点按或拖入零件|タップかドラッグで取付|누르거나 끌어서 장착
finds|Recovered parts|捡回的零件|拾った部品|주운 부품
fitNote|Drag wheels and tools · Arrow keys to fine-tune|拖轮子和配件 · 方向键微调|車輪と道具をドラッグ・矢印で調整|바퀴와 장치를 끌고 방향키로 조절
needBody|Pick a body first.|先挑个车身。|車体を選ぼう。|차체를 먼저 고르세요.
needWheels|Fit at least one wheel.|至少装一只轮子。|車輪を一つ以上付けよう。|바퀴를 하나 이상 다세요.
emptyBag|Drive over loose parts to pick them up.|开过散件就能捡起来。|部品に触れて拾おう。|부품 위를 지나가면 수집해요.
fitFirst|Fit a find or move a wheel. The clock is stopped.|装上捡来的配件，或挪一只轮子。计时已暂停。|拾った道具を付けるか車輪を動かそう。時間は停止中。|주운 부품을 달거나 바퀴를 옮기세요. 시간은 멈춰요.
repairNote|Changes last for this race only. E springs, F fires.|这次改装只管本局。装弹簧按 E，装动力按 F。|この走行だけの変更。ばねはE、噴射はF。|이번 주행에만 적용돼요. E는 스프링, F는 발사.
podNote|V launches the whole pod on supported routes. Mount it high for clearance or low for balance.|有 V 的赛道可整舱弹射。装高了不易蹭地，装低了重心更稳。|対応コースでVで脱出。高く付けると段差に強く、低いと安定。|지원 코스에서 V로 탈출해요. 높이면 턱에 강하고 낮추면 안정적이에요.
noPod|Remove pod|拆掉逃生舱|艇を外す|탈출선 분리
dock|Mount pod|挂上母车|搭載|탑재
dockX|Mount X|挂点左右|取付横|좌우 위치
dockY|Mount Y|挂点高低|取付縦|높이
capacity|Motor|动力|動力|동력
soft|Springs|悬挂|ばね|서스펜션
backRoad|Drive on|接着开|走行再開|계속 달리기
wire|Link|连杆|リンク|연결
dragMode|Move|移动零件|移動|이동
wire0|Draw rod|画硬杆|棒を引く|막대
wire1|Bungee|弹力绳|ゴム紐|고무줄
wire2|Drive belt|传动带|ベルト|벨트
wire3|Piston · F|活塞 · F|ピストン · F|피스톤 · F
wireHelp|Drag across two bodies. Enter links a section to its parent.|从一个车身划到另一个，或在画布按回车连接上级。|車体間をドラッグ。Enterで親と接続。|두 차체 사이를 드래그하세요. Enter로 상위 부품과 연결.
wireError|Pick two different sections. Up to six links.|要连两个不同车身，最多六条。|別の車体を選択。最大6本。|서로 다른 차체를 고르세요. 최대 여섯 개.
solid|Collide|碰撞|衝突|충돌
split|Twin drive|分动|別駆動|분리 구동
splitHelp|With twin drive on, G powers attached motors and cranks separately.|打开分动后，按 G 单独驱动副车和曲柄。|別駆動ではGで連結車とクランクを回す。|분리 구동 중 G로 연결 차체와 크랭크를 따로 작동해요.
solidHelp|Collision keeps hulls apart. Leave space to swing.|打开碰撞后车身会互相推挤，给摆臂留点空。|衝突を有効にすると車体が押し合う。隙間を空けよう。|충돌을 켜면 차체끼리 밀어내니 회전할 공간을 남기세요.
twin|Mirror branch|镜像整组|左右複製|그룹 대칭
aux|Aux|副动力|副動力|보조
ramFire|Drive|驱动|作動|작동
joint7|Ram|伸缩臂|伸縮|유압
joint8|Shear pin|易断销|破断ピン|절단 핀
howJoint7|Hold F to extend. Release to pull back.|按住 F 伸长，松手缩回。|F長押しで伸ばし、離すと縮む。|F로 늘리고 놓으면 줄어요.
howJoint8|A sharp jolt breaks this pin. J cuts it first.|撞击时先断，按 J 优先拔掉。|衝撃で切れ、Jで優先的に外せる。|충격에 끊어져요. J로 먼저 분리해요.
driveType7|Roof wheels|双面轮|両面車輪|양면 바퀴
part12|Magnet|强力磁铁|磁石|자석
part13|Plunger|吸盘钩|吸盤|흡착 고리
does12|Pulls spare parts in from much farther away.|自动吸引更远的散件。|遠くの部品を引き寄せる。|멀리 있는 부품을 당겨요.
does13|Hold F to grapple a high target ahead. Release to swing free.|按 F 吸住前方高处目标，松开荡出去。|Fで前方の高い的をつかみ、離して飛ぼう。|F로 앞쪽 높은 과녁을 잡고 놓아서 날아가세요.
grapple|Latch|钩住|吸着|걸기
podHelp|Crash lab opens the mail run. Build an escape pod, then V launches it where shown. No pod? Bail out and run. Pass over wreckage to collect it, B rebuilds on the spot. Z rewinds two seconds. G controls split motors.|撞车工坊里先造逃生舱，看到 V 就能弹射。新赛道没装舱也可跳车。经过残骸自动捡零件，B 原地拼车，Z 倒回约两秒，G 操作分动电机。|大破工房で脱出艇を作り、Vで発射。新コースは徒歩でも脱出可能。残骸を拾いBで組み直す。Zで約2秒戻る。Gは別駆動。|충돌 공방에서 탈출선을 만들고 V로 발사해요. 새 코스에서는 걸어서도 탈출해요. 부품을 주워 B로 조립, Z로 약 2초 되감기, G로 분리 구동.
rewind|↶ 2 s · Z|倒带 2 秒 · Z|2秒戻す · Z|2초 되감기 · Z
takeWheel|Your turn again. Press gas to resume.|重新接管，踩油门继续。|アクセルで再開。|가속으로 다시 출발하세요.
gazette|THE MOLE GAZETTE|鼹鼠晚报|モグラ夕刊|두더지 석간
newsFix|One owner. Three previous vehicles.|一手车主，三手车身。|オーナー一人、車体三台。|차주는 한 명, 차체는 세 대.
newsPod|Car missing. Driver goes solo.|车子失踪，司机坚持单飞。|車は行方不明。運転手は単独飛行。|차는 실종, 운전자는 단독 비행.
news0|All four corners have gone their separate ways.|四个角各奔前程。|四隅、別々の人生へ。|네 모서리, 각자의 길로.
news1|Wheel overtakes driver. Again.|轮子再次领先车手。|またも車輪が運転手を追い越す。|바퀴가 또 운전자를 추월.
news2|Local engineer invents portable pothole.|本地工程师发明便携式车祸。|持ち運べる落とし穴、誕生。|휴대용 구덩이 발명.
fried|Extra crispy!|烤得太脆！|焼きすぎ！|너무 바삭해!
plan11|Mail rocket|邮筒救生艇|ポスト艇|우편 탈출선
plan12|Butter express|黄油飞船|バター号|버터호
plan13|Sock spinner|袜子滚筒|靴下号|양말 회전차
plan14|Lava swing|熔岩秋千|溶岩ブランコ|용암 그네
plan15|Flip sandwich|双面三明治|逆さサンド|양면 샌드위치
plan16|Lucky dip|八件套|福袋|복주머니
track22|Return to sender|只能带一半|差出人に返送|반쪽 우편차
track23|Toast for two|烤面包机弹射|トースター発射|토스터 발사
track24|Spin cycle|洗衣机大逃亡|脱水大脱出|세탁기 탈출
track25|Lava courier|火山快递|溶岩配達|화산 배달
track26|Upside down|倒着才是正面|逆さま通勤|거꾸로 도로
track27|Scrap auction|废品拍卖会|廃品競り市|고물 경매
about22|Hit the mail slot or eject with V. Collect parts and rebuild with B.|撞进邮槽，或按 V 先弹射。捡回零件，按 B 拼车。|郵便口に突入、またはVで脱出。部品を集めBで修理。|우편 투입구로 돌진하거나 V로 탈출해요. 부품을 주워 B로 조립.
goal22|Finish, rebuild with salvage, then take all three parcels by escape pod.|冲线得星，装上捡来的零件再得一星。用逃生舱出逃、重拼并收齐三件包裹拿满星。|完走、路上修理、脱出艇で小包3個と修理。|완주, 길에서 조립, 탈출선으로 소포 세 개와 조립.
hint22|Mount a pod or pick up a body and wheels on foot. Jump for the last parcel.|先装逃生舱，或徒步捡车身和轮子。最后一个包裹要跳。|脱出艇か、徒歩で車体と車輪を回収。最後の小包はジャンプ。|탈출선을 달거나 차체와 바퀴를 주워요. 마지막 소포는 점프로.
about23|The toaster launches your car. Drop ballast before the slot.|烤面包机会把车弹出去。入槽前能丢掉压舱物。|トースターで発射。先に重りを外そう。|토스터에서 튀어 올라요. 먼저 짐을 줄이세요.
goal23|Land and finish. Two slices earn silver. Get all three in under 7 s.|落地并冲线。接两片面包得两星，7 秒内收齐三片拿满星。|着地して完走。パン2枚、7秒未満で3枚。|착지 후 완주, 빵 두 장, 7초 안에 세 장.
hint23|A heavy trailer limits height. Release with J or launch a light pod.|重拖车会压低弹射高度。试试 J 脱钩，或弹出轻舱。|重い連結車はJで切り離すか軽い艇で飛ぼう。|무거운 트레일러는 J로 떼거나 가벼운 탈출선을 써요.
about24|The drums spin in opposite directions. Jump for odd socks.|两个滚筒反向转。跳起来捞袜子。|逆回転するドラム。跳んで靴下を集めよう。|반대로 도는 통에서 뛰어 양말을 모아요.
goal24|Finish, catch two socks, then all three with a spin.|冲线，接两只袜子，旋转中收齐三只。|完走、靴下2枚、回転と3枚。|완주, 양말 두 개, 회전하며 세 개.
hint24|Try a spring before the drum or steer into the spin with A or D.|进滚筒前试试弹簧，或用 A、D 顺着转向。|手前でばねを使い、AかDで回転。|통 앞에서 스프링을 쓰거나 A와 D로 회전하세요.
about25|Outrun the lava. Hold F near high targets to swing across.|熔岩在追。靠近高处目标时按住 F 荡过断桥。|溶岩を振り切れ。高い的の前でFを長押し。|용암을 피해 높은 과녁 앞에서 F로 건너세요.
goal25|Cross both gaps. Hit two targets, then all three in under 8 s.|越过两道裂谷，击中两枚目标，8 秒内集齐三枚。|谷を二つ越え、的2個、8秒未満で3個。|협곡 두 개, 과녁 두 개, 8초 안에 세 개.
hint25|Fit a plunger. Let go of F as you approach the anchor.|装吸盘钩，接近锚点时松开 F。|吸盤を付け、的に近づいたらFを離す。|흡착 고리를 달고 목표에 다가가면 F를 놓아요.
about26|Gravity flips in the blue tunnel. Put wheels on the roof.|蓝色通道里重力反转。试试给车顶也装轮子。|青い区間は重力反転。屋根にも車輪を。|파란 구간에서 중력이 바뀌어요. 지붕에도 바퀴를 달아 보세요.
goal26|Finish, grip the ceiling, then collect all three nuts.|冲线，贴顶行驶，再集齐三颗螺帽。|完走、天井走行、ナット3個。|완주, 천장 주행, 너트 세 개.
hint26|Fit two high wheels or flip in mid-air. Spring after gravity returns.|高处装两只轮，或在空中翻转。重力恢复后用弹簧。|屋根に車輪か空中反転。重力が戻ったらばね。|지붕 바퀴나 공중회전 후 중력이 돌아오면 점프하세요.
about27|Build from eight lots. Reroll before fitting the first part.|只用八件废品。动手前可换一批。|廃品八つで組む。作る前なら引き直せる。|고물 여덟 개로 조립. 조립 전에 다시 뽑을 수 있어요.
goal27|Drive your scrap build home. Two nuts, then three in under 9 s.|拼车冲线，收两颗螺帽，9 秒内收齐三颗。|完走、ナット2個、9秒未満で3個。|완주, 너트 두 개, 9초 안에 세 개.
hint27|Pick a body and two wheels. Keep the spring for the highest nut.|挑个车身装两轮。把弹簧留给最高的螺帽。|車体と車輪2個を選び、高いナットにはばね。|차체와 바퀴 두 개를 골라 높은 너트에서 점프하세요.
extraDrag|Slide the blue pivot.|拖蓝环调支点。|青い輪で支点移動。|파란 고리로 축 설정.
badges|Odd honours|奇葩勋章|変な勲章|별난 훈장
badge0|Finish on a spare|独轮逃生后完赛|一輪で脱出し完走|외바퀴로 탈출 후 완주
badge1|Drop two stages and reach the moon|分离两级后登月|二段分離して月へ|두 단 분리해 달로
badge2|Land all three ducks|三只鸭子全上岸|3羽を岸へ|오리 세 마리 구출
badge3|Keep the elephant 94% calm|大象平稳度达 94%|ゾウを安定度94％で運ぶ|코끼리 안정도 94%
badge4|Finish with five carriages|带五节车厢完赛|5両で完走|5칸 연결 완주
badge5|Topple 17 tins|罐头雪崩，撞倒 17 罐|17缶を倒す|깡통 17개 넘어뜨리기
badge6|Collect three rockets and escape|捡齐三枚火箭逃生|全3個で脱出|로켓 3개로 탈출
badge7|Finish with a crank or winch|带曲柄或绞盘完赛|クランクか巻上機で完走|크랭크나 윈치로 완주
wild|Mad lab|怪机械|発明室|발명실
usual|Classics|经典车|定番|기본
mine|My own car|用我的车|自分の車|내 차
plan5|Moon mug|登月杯|月マグ|달 머그
plan6|Banana boat|香蕉渡轮|バナナ船|바나나 배
plan7|Jumbo cab|象背专车|ゾウ便|코끼리차
plan8|Tea express|茶点专列|お茶列車|찻잔 열차
plan9|Tin buster|罐头粉碎机|缶くずし|깡통차
plan10|Steam flea|蒸汽跳蚤|蒸気ノミ|증기 벼룩
gear|Gear|挡位|ギア|기어
angle|Nozzle|喷口角度|噴射角|분사각
freewheel|N|空挡|中立|중립
joint4|Crank|曲柄|正転|정회전
joint5|Reverse|反转|逆転|역회전
joint6|Winch|绞盘|巻上|윈치
howJoint4|Gas spins the arm. Pivot sets its reach. Gear sets its speed.|油门带动曲柄，支点调力臂，挡位调转速。|アクセルで回転。支点で長さ、ギアで速さを調整。|가속으로 회전. 축으로 길이, 기어로 속도 조절.
howJoint5|The crank turns backwards. Try a second arm on the other side.|反向驱动。试试在另一侧加一条机械臂。|逆回転。反対側にも腕を付けよう。|반대로 돌아요. 반대편에 팔을 더해 보세요.
howJoint6|Hold F to wind the line. J lets it fly.|按住 F 卷绳，按 J 抛出最后一节。|F 長押しで巻き上げ、J で最後の車両を放つ。|F로 감고 J로 마지막 칸을 던져요.
tool6|Float ring|浮筒|浮き輪|튜브
tool7|Water screw|螺旋桨|スクリュー|프로펠러
tool8|Long-burn jet|长燃喷气筒|長燃焼ジェット|장거리 로켓
tool9|Flywheel|平衡飞轮|安定輪|균형추
driveType6|Ball tyre|大球轮|球体輪|공바퀴
live|Test bench|试验台|試験台|실험대
stress|Load|负荷|負荷|부하
stopTest|Stop|停机|停止|정지
liveHelp|Try a six-second floor test in Build lab. Switch the jets on or pull a pin. Changing a setting restarts the test. Negative gears reverse, zero rolls freely.|在自由拼装里点试验台，先在平地跑六秒。可点火、拔销，改参数会重新试跑。负挡反转，空挡随动。|工房の試験台では平地で6秒間走行。点火や切離も可能。設定変更で再試験。負のギアは逆転、0は空転。|조립실에서 평지로 6초간 시험해요. 점화와 분리가 가능해요. 설정 변경 시 재시작해요. 음수는 역회전, 0은 중립.
rescueHelp|X flips you upright. If V appears you can eject and still win full stars.|X 弹起翻正。看到 V 可弹射逃生，也能拿满星。|Xで起き上がる。Vで脱出しても星3つを狙える。|X로 일어나세요. V로 탈출해도 별 세 개를 받을 수 있어요.
kick|Kick up|弹起|起こす|일어나기
ejectWheel|Ride a wheel|骑轮逃生|一輪脱出|바퀴 탈출
rescueTime|Still alive!|还能救！|まだ行ける！|아직 돼요!
rolling|One wheel will do!|剩个轮子也算车！|一輪でも立派な車！|바퀴 하나면 충분해!
riding|Keep driving! E jumps. Steer with A and D.|继续踩油门！E 跳跃，A / D 空中转向。|そのまま走ろう！E でジャンプ、A / D で操縦。|계속 가속! E로 점프, A / D로 조종.
stages|Stages|级数|段数|단수
reelIn|Winch|卷绳|巻く|감기
track16|Cheese moon|登陆奶酪月球|チーズの月|치즈 달
track17|Channel ducks|横渡鸭子海峡|アヒル海峡|오리 해협
track18|Elephant taxi|大象打车|ゾウのタクシー|코끼리 택시
track19|World’s longest tea|世界最长茶点列车|お茶の長い旅|긴 찻잔 열차
track20|Last wheel standing|只剩一个轮子|最後の一輪|마지막 바퀴
track21|Outrun the crusher|逃出碎车厂|粉砕機から逃げろ|분쇄기 탈출
about16|Hold F for liftoff. J drops one spent stage at a time.|按住 F 升空，每级燃尽时按 J 分离。|F 長押しで離陸。燃え尽きたら J で一段ずつ分離。|F로 발사. 연료가 다하면 J로 한 단씩 분리.
about17|Fit floats and a propeller. E hops for the high duck.|装浮筒和螺旋桨，按 E 跃出水面接鸭子。|浮き輪とスクリューを装備。E で高いアヒルへ。|튜브와 프로펠러를 달고 E로 높이 뜬 오리를 잡아요.
about18|Share the weight. C steadies your passenger twice.|多轴分担重量。按 C 稳住大象，共两次。|重さを分散しよう。C で2回ゾウを支えられる。|무게를 나누고 C로 두 번 코끼리를 잡아 주세요.
about19|Keep as many carriages attached as you can.|试试能带几节车厢完好过线。|車両をなるべく多くつないでゴール。|최대한 많은 칸을 연결해 도착하세요.
about20|Crash at the cone. Keep driving on one wheel and jump with E.|撞上路锥别松油门！骑独轮按 E 跳起来撞罐头。|コーンで大破！一輪で走り続けて E でジャンプ。|콘과 충돌해도 외바퀴로 계속 달려요. E로 점프!
about21|Grab rockets for a boost. The crusher gets faster.|捡火箭提速。身后的碎车机会越来越快。|ロケットで加速。粉砕機はどんどん速くなる。|로켓을 주워 가속하세요. 분쇄기가 빨라져요.
goal16|Cross 100 m, 145 m, then 220 m with two stages detached.|飞上 100 米得星，145 米再加一星。分离两级并超过 220 米拿满星。|100 m、145 m、2段切り離して220 m で星。|100m, 145m, 두 단 분리하고 220m까지.
goal17|Cross the channel. Bring all three ducks. Do both in under 8.25s.|到岸得星，接齐三只再得一星。全部带回且用时少于 8.25 秒拿满星。|対岸へ。3羽集める。両方を8.25秒未満で。|건너기, 세 마리 모으기, 모두 데리고 8.25초 미만.
goal18|Finish with your fare. Keep 65% calm. For gold, 94% and under 7.2s.|送到得星，平稳度 65% 加星，保持 94% 且少于 7.2 秒拿满星。|到着、安定度65％、94％かつ7.2秒未満。|도착, 안정도 65%, 94% 이상으로 7.2초 미만.
goal19|Bring one car, three cars or at least five in under 8.7s.|带一节得星，三节两星。带至少五节且少于 8.7 秒拿满星。|1両、3両、5両以上で8.7秒未満。|한 칸, 세 칸, 다섯 칸 이상으로 8.7초 미만.
goal20|Finish, topple 13 tins, then topple 17 and grab the high medal.|冲线得星，撞倒 13 罐再得一星。撞倒 17 罐并摘到高处的金章拿满星。|完走、13缶倒す、17缶と空中のメダル。|완주, 13개 쓰러뜨리기, 17개와 공중 메달.
goal21|Escape, collect two rockets, then collect all three in under 7s.|逃脱得星，捡两枚火箭再得一星。捡齐三枚并在 7 秒内冲线拿满星。|脱出、ロケット2個、全3個で7秒未満。|탈출, 로켓 두 개, 세 개 모두 모아 7초 미만.
launchTip|Hold F to burn. When fuel hits zero, tap J. Repeat!|按住 F 点火，燃料归零时点一下 J，逐级分离。|F で点火。燃料が切れたら J。繰り返そう！|F로 점화. 연료가 바닥나면 J. 반복하세요!
dropNow|Empty tank! Tap J to drop it. Keep F held.|这级空了！点 J 抛掉它，继续按住 F。|燃料切れ！J で切り離し、F は押したまま。|연료 소진! J로 분리하고 F를 계속 눌러요.
orbitLost|Houston, we have a mug.|杯子申请返航。|マグ、帰還します。|머그가 귀환합니다.
peanuts|The passenger wants a refund.|乘客要求退票。|乗客が返金を希望。|손님이 환불을 원해요.
empty|Where’s the train?|车厢呢？|客車はどこ？|객차는 어디에?
squash|Now it’s a pancake.|压成薄饼了。|ぺしゃんこ。|납작해졌어요.
hint16|Stack lift fans on bare planks. Drop the empty ones with J before the next burn.|试试把升力风扇装在无轮木板上，燃尽后按 J 扔掉空级。|車輪なしの板に上昇ファンを積み、燃え切ったら J で切り離そう。|바퀴 없는 판에 팬을 달고 다 쓰면 J로 분리하세요.
hint17|A bath as an outrigger adds lift. Put a water screw on the rear section.|浴缸能增加浮力。试试在后面一节装螺旋桨。|浴槽で浮力を増やし後部にスクリューを付けよう。|욕조로 부력을 더하고 뒤에 프로펠러를 달아 보세요.
hint18|Spread the load over two more axles and brace before landing.|两侧加车轴分担载荷，在落地前按 C 扶稳。|両側に車軸を追加。着地前に C で支えよう。|양쪽에 축을 더하고 착지 직전 C로 고정하세요.
hint19|The last carriage must stay attached. Try hinges and a lower gear.|至少带一节到终点。试试铰链和低挡。|一両は残して。蝶番と低いギアを試そう。|한 칸은 남겨야 해요. 경첩과 낮은 기어를 써 보세요.
hint20|Move the pivot closer to the wheel. Jump just before the hanging cans.|把支点移近轮心。到悬空罐头前按 E 跳跃。|支点を車輪側へ。空中の缶の手前でジャンプ。|축을 바퀴 쪽으로 옮기고 공중 깡통 앞에서 점프하세요.
hint21|Try a short burst before the gap. A spring can reach the high rocket.|断口前短按喷气，弹簧能帮你够到高处的火箭。|谷の手前で短く噴射。高いロケットにはばねを。|틈 직전에 짧게 분사. 높은 로켓은 스프링으로 잡아요.
braceIt|Brace|扶稳|支える|받치기
crumb|Feed|撒粮|餌やり|모이
construct|Build lab|自由拼装|連結工房|조립실
vault|Garage|收藏车库|車庫|차고
5|Bath|浴缸|浴槽|욕조
6|Teapot|茶壶|ポット|주전자
7|Plank|木板|板|판자
plan0|Jet sled|喷气雪橇|噴射そり|로켓 썰매
plan1|Bath train|浴缸花车|お風呂列車|욕조 열차
plan2|Tea crawler|茶壶履带车|ポット戦車|주전자 궤도차
plan3|Banana legs|香蕉百足虫|バナナ百足|바나나 지네
plan4|Tea sling|甩壶弹弓|ポット投げ|주전자 새총
rigHint|Tap + to add. Drag a body or use arrows.|点加号添车身，拖动或按方向键挪位置。|＋で車体を追加。ドラッグか矢印で移動。|＋로 차체 추가. 끌거나 방향키로 옮겨요.
addBit|Pick a stunt design above or add objects to this car.|点上面的特技方案试一套，或给这辆车加物件。|上の見本か追加する物を選ぼう。|위 도안을 고르거나 차에 물건을 더하세요.
joint0|Brace|硬杆|固定|고정
joint1|Hinge|铰链|蝶番|경첩
joint2|Spring|弹簧|ばね|용수철
joint3|Rope|绳索|縄|밧줄
howJoint0|Braced bodies move together. J drops the last link.|硬杆让两节一起俯仰。按 J 拔掉最后一根销。|固定で一体化。J で最後の接続を外す。|고정하면 함께 기울어요. J로 끝 연결 해제.
howJoint1|Swing over humps. Move the hinge with Pivot.|铰链能随坡转动，调支点改变两端力臂。|段差で回転。支点の位置で動きが変わる。|턱에서 꺾여요. 회전축 위치를 바꿔 보세요.
howJoint2|Store a bounce. Pull the pin with J to launch it.|弹簧能蓄力，按 J 拔销弹出去。|反動をため、J で飛ばす。|탄력을 모으고 J로 날려요.
howJoint3|A slack rope only pulls when taut. J cuts it.|绳子绷紧才会拉车。按 J 断绳。|縄が張ると引っ張る。J で切る。|팽팽해져야 당겨져요. J로 잘라요.
release|Unpin|拔销|切離|분리
connect|Link to|连接到|接続先|연결 대상
mainCar|Main body|主车|本体|본체
baseWheel|Drive|底盘|足回り|구동
driveType0|Bare|无轮|車輪なし|없음
driveType1|One wheel|独轮|一輪|외바퀴
driveType2|Two wheels|双轮|二輪|두 바퀴
driveType3|Tracks|履带|無限軌道|궤도
driveType4|Claws|机械脚|機械の足|기계 발
driveType5|Wobble|偏心轮|偏心輪|편심륜
extra|Fitting|附加件|部品|장치
none|None|无|なし|없음
size|Size|尺寸|大きさ|크기
pivot|Pivot|支点|支点|회전축
clone|Duplicate|复制|複製|복제
track11|Ten buses|飞越十辆巴士|バス10台越え|버스 10대 넘기
track12|Wedding wobble|婚礼保卫战|ケーキ配達|웨딩 케이크
track13|Vanishing bridge|逃出断桥|崩れる橋|무너지는 다리
track14|Pigeon taxi|鸽子顺风车|鳩タクシー|비둘기 택시
track15|Wheel toss|车轮投掷赛|車輪投げ|바퀴 던지기
about11|Clear ten buses. Hold F to fire fitted jets.|主车飞过十辆巴士。装好喷口，按住 F 点火。|本体でバス10台を越えよう。噴射は F 長押し。|본체로 버스 10대를 넘어요. F로 장착한 로켓을 켜요.
about12|Deliver three tiers. Tap C to brace twice before a dip.|送达三层蛋糕。颠簸前点 C 扶稳，只有两次。|三段ケーキを運ぶ。段差の前に C で２回まで支えよう。|3단 케이크를 배달해요. 턱 앞에서 C로 두 번까지 받쳐요.
about13|Outrun the collapse. Red planks fall next.|跑赢塌桥的速度。变红的桥板马上就掉。|赤い板が落ちる前に走り抜けよう。|빨간 판자가 떨어지기 전에 달리세요.
about14|Keep five pigeons aboard. Tap C to feed them twice.|尽量留住五只鸽子。点 C 撒粮，两次机会。|鳩５羽を運ぼう。C で２回まで餌やり。|비둘기 다섯 마리를 옮겨요. C로 두 번까지 모이를 줘요.
about15|Hit the cheese wall. How far can a wheel fly?|撞碎奶酪墙，比比哪只轮子飞得远。|チーズの壁に激突。車輪を遠くに飛ばそう。|치즈 벽을 들이받아 바퀴를 날려요.
goal11|One star to land. Another at 85 m. Keep all links to earn the third at 115 m.|落地得星，飞过 85 米再加一星。飞过 115 米且没断开连接拿满星。|着地、85 m、連結を保って115 m で各１つ星。|착지, 85 m, 연결을 유지하며 115 m에 별 하나씩.
goal12|Deliver, keep over 48% stability and beat 6.6 s.|完赛、稳定度至少 49%、6.6 秒内各一星。|完走、安定度49%以上、6.6秒以内で各１つ星。|완주, 안정도 49% 이상, 6.6초 이내 각각 별 하나.
goal13|Finish, beat 7 s, then bring at least one carriage with all links intact in 5.9 s.|完赛、7 秒内各一星。带至少一节且全程不断开，5.9 秒内冲线拿满星。|完走、7秒以内、1両以上を全車連結で5.9秒以内。|완주, 7초 이내, 1칸 이상을 모두 연결한 채 5.9초 이내.
goal14|Bring one home. Bring four for two stars. All five in 8.2 s for three.|送回一只得一星，四只得两星，8.2 秒内送回五只拿满星。|１羽で星１つ、４羽で２つ、8.2秒以内に全羽で３つ。|한 마리면 별 하나, 네 마리면 둘, 8.2초 이내에 다섯 마리면 셋.
goal15|A star for impact, one for 35 m, one for 57 m. Only the main wheels count.|撞墙得星，主车车轮飞到 35 米、57 米各加一星。|激突、主車輪が35 m、57 m で星を獲得。|충돌, 본체 바퀴 35 m, 57 m에 별 하나씩.
hint11|Add thrust in the lab or try the jet sled. Level out before landing.|试试喷气雪橇，或在改装铺加推进器。落地前调平。|噴射そりかロケットを試して水平に着地しよう。|로켓 썰매나 추진기를 써서 수평으로 착지해요.
hint12|Ease off before crests. A gyro can help with sudden pitch.|坡顶前收油。陀螺仪能减少突然点头。|坂の手前で減速。ジャイロで傾きを抑えよう。|언덕 전에 가속을 멈춰요. 자이로로 기울기를 줄여요.
hint13|Lighten up before the red boards. Unpin a heavy trailer with J.|别让重拖车拖住你。红板前按 J 拔销，或试试加力引擎。|赤い板の前で J で荷を外すか出力を上げよう。|빨간 판자 전에 J로 짐을 떼거나 출력을 높이세요.
hint14|The flock shifts its weight. Use A and D to keep the roof level.|鸽群会改变重心，用 A 和 D 尽量稳住车顶。|乗客が動く。A と D で姿勢を整えよう。|승객이 움직여요. A와 D로 지붕을 수평으로 맞춰요.
hint15|Reach the striped wall. Save your fuel for the last slope.|冲到奶酪墙，把燃料留给最后一段斜坡。|壁まで走ろう。最後の坂まで燃料を温存。|벽까지 가세요. 마지막 언덕까지 연료를 아껴요.
busHit|Mind the top deck!|楼上还有座！|二階席にご注意！|2층 좌석에 주의!
frost|Cake on the loose!|蛋糕先到一步！|ケーキが先に到着！|케이크가 먼저 갔어요!
sink|The bridge resigned|桥先下班了！|橋が先に退勤！|다리가 먼저 퇴근했어요!
scatter|Taxi for nobody|乘客全飞了！|乗客ゼロ！|승객이 없어요!
salvage|Wheels away!|车轮出膛！|車輪発射！|바퀴 발사!
snap0|The bolts have left the chat.|螺丝集体请假了。|ボルトは全員休暇中。|나사가 모두 휴가를 갔어요.
snap1|Some assembly required.|售后建议重新组装。|組み立て直してください。|다시 조립해 주세요.
snap2|The pigeon denies everything.|鸽子说它什么也没碰。|鳩は関与を否定。|비둘기는 모르는 일이래요.
snap3|The wheels finished first.|车轮抢先冲线了。|車輪が先にゴール。|바퀴가 먼저 도착했어요.
snap4|Next stop, the repair shop.|下一站，修理厂。|次は修理工場です。|다음 정류장, 정비소.
loose|Coupling open! Keep the main car upright.|有连接脱开了！稳住主车。|連結が外れた！本体を立て直そう。|연결이 풀렸어요. 본체를 바로잡아요.
icing|Stability|稳定度|安定度|안정도
lost|Detached|已脱开|切離|분리
birds|Pigeons|鸽子|鳩|비둘기
spinMax|Flips|翻转|回転|회전
tossMax|Wheel throw|车轮飞距|車輪飛距離|바퀴 거리
daily|Daily build|每日限制造车|本日の課題|오늘의 조립
budget|Finish with this body on a budget of 5. Each fitting and each extra body costs one.|用指定车身完赛。预算 5 点，每件配件、每节额外车身各占 1 点。|指定車体で完走。予算５点。部品と追加車体は各１点。|지정 차체로 완주하세요. 예산 5점, 부품과 추가 차체는 각 1점.
collection|My fleet|我的车队|愛車一覧|내 차고
polaroids|Crash album|翻车相册|事故アルバム|사고 앨범
nickname|Name your car|给车起个名字|車の名前|자동차 이름
loadCar|Load|取车|呼び出す|불러오기
delete|Delete?|确认删除|削除する？|삭제할까요?
emptyWall|Crash a factory car or try Wheel toss to fill the album.|用内置车身翻一次车，或挑战车轮投掷赛，就有照片啦。|標準車体で転ぶか、車輪投げで撮影しよう。|기본 차체로 넘어지거나 바퀴 던지기를 해 보세요.
emptyShelf|Name and save up to twelve factory builds here.|给爱车取名，最多收藏十二辆内置车身的作品。|標準車体を12台まで名前付きで保存。|기본 차체로 만든 자동차를 12대까지 저장해요.
photoNote|The last six factory crashes. Tap a photo for the slow-motion replay.|保留内置车身最近六次事故。点照片看慢动作回放。|標準車体の最近６件。写真を押すとスロー再生。|기본 차체의 최근 사고 6건. 사진을 누르면 느리게 재생해요.
assemblyHelp|Add up to six bodies. Each gets its own wheels, gearing and joint. J drops the last one. Save your favourites in Garage.|最多加六节，独立设定轮子、挡位和连接件。J 分离最后一节，可在收藏车库保存作品。|6両まで車輪、ギア、連結を設定。J で最後の車両を外す。車庫で保存。|최대 여섯 칸의 바퀴와 기어, 연결을 정해요. J로 끝 칸을 분리하고 차고에 저장해요.
slow|Half speed from the ramp · Q|跳台起半速 · Q|坂から半速 · Q|경사로부터 절반 속도 · Q
kit|Parts shop|改装铺|改造工房|개조 공방
airshow|Jump cup|飞跃赛|ジャンプ杯|점프 대회
track7|Runway leap|跑道飞跃|滑走路ジャンプ|활주로 도약
track8|Pier hoops|码头穿环|桟橋の輪くぐり|부둣가 링
track9|Lagoon landing|海岛落靶|南の島の着地|섬 착지
track10|Midnight flips|月下翻腾|月夜の宙返り|한밤의 공중제비
about7|Launch off the ramp. Land upright as far out as you can.|冲出跳台，双轮朝下，落得越远越好。|坂を飛び出し、遠くで車輪から着地しよう。|경사로를 날아 최대한 멀리 바퀴로 착지하세요.
about8|Steer the centre of the car through the rings. Then land.|让车身重心穿过金环，再稳稳落地。|車の重心を輪に通してから着地しよう。|차의 무게중심을 링에 통과시킨 뒤 착지하세요.
about9|Touch down on the 69 m target. First contact counts.|瞄准 69 米靶心，以首次触地为准。|69 m の的に着地。最初の接地で判定。|69 m 표적에 처음 닿은 위치로 판정해요.
about10|Do a full turn in the air and land on your wheels.|空中转满一圈，用轮子着陆。|空中で一回転して車輪から着地しよう。|공중에서 한 바퀴 돈 뒤 바퀴로 착지하세요.
goal7|One star to land. Extra stars at 55 m and 93 m.|平稳落地得一星，飞过 55 米和 93 米各加一星。|着地で星１つ。55 m、93 m で１つずつ追加。|착지하면 별 하나. 55 m와 93 m에서 하나씩 추가돼요.
goal8|Each ring earns a star if you stick the landing.|平稳着陆后，每穿过一环得一星。|着地成功で輪１つにつき星１つ。|착지에 성공하면 통과한 링마다 별 하나씩 받아요.
goal9|Land within 14.2 m, 7.3 m or 2.4 m for 1–3 stars.|落点误差在 14.2、7.3、2.4 米内，依次得一到三星。|誤差14.2、7.3、2.4 m 以内で星１～３つ。|오차 14.2, 7.3, 2.4 m 이내면 별 1~3개.
goal10|Land a flip. Extra stars for 55 m and a second turn.|翻转一圈后落地。飞过 55 米和双周翻各加一星。|一回転着地。55 m と二回転で追加の星。|한 바퀴 돌아 착지하세요. 55 m와 두 바퀴에 추가 별.
quick0|Hold F for rocket thrust. Fuel is limited.|按住 F 点火，燃料有限。|F 長押しで噴射。燃料に注意。|F를 길게 눌러 점화. 연료에 주의하세요.
quick1|Tap F to get a little lift from the fan.|轻点 F，风扇会往上托。|F を軽く押してファンで浮こう。|F를 짧게 눌러 팬으로 떠올라요.
quick2|Brake in midair to open the chute.|空中按刹车开伞。|空中ブレーキでパラシュートを開こう。|공중에서 브레이크로 낙하산을 펴요.
quick3|E pops the spring. Hold A or D to rotate.|按 E 弹跳，按住 A 或 D 翻转。|E で跳ね、A か D 長押しで回転。|E로 튀어 올라 A 또는 D를 길게 눌러 회전하세요.
own|Tune my car|用我的车改|愛車を改造|내 차 개조
rent|Edit stunt car|改这辆特技车|見本を改造|시범차 개조
launch|Drive stunt car|试驾特技车|見本で走る|시범차 운전
set0|Rocket|喷气|ロケット|로켓
set1|Glider|滑翔|滑空|활공
set2|Air brake|降落伞|減速傘|낙하산
set3|Acrobat|杂技|曲芸|곡예
part0|Rocket|推进器|ロケット|추진기
part1|Lift fan|升力风扇|ファン|양력 팬
part2|Spring|弹射簧|ばね|스프링
part3|Wings|双层翼|複葉翼|날개
part4|Parachute|降落伞|パラシュート|낙하산
part5|Balloon|氦气球|風船|풍선
part6|Gyro|陀螺仪|ジャイロ|자이로
part7|Ballast|配重铁|おもり|무게추
part8|Skid|雪橇板|そり|썰매
part9|Fuel can|副油箱|燃料缶|연료통
part10|Motor|加力引擎|エンジン|엔진
part11|Tail fin|尾舵|尾翼|꼬리날개
does0|Hold F to thrust along the arrow. Move above or below the centre to pitch.|按住 F 沿箭头喷射。装在重心上方或下方，会产生相反的俯仰。|F で矢印の方向へ加速。重心の上下で傾きが変わる。|F로 화살표 방향으로 가속. 무게중심 위아래로 기울기가 바뀌어요.
does1|F lifts this end. Fans and rockets share fuel.|按 F 抬起这一端，风扇与推进器共用燃料。|F でこの端を持ち上げる。燃料はロケットと共用。|F로 이쪽을 들어요. 추진기와 연료를 공유해요.
does2|Press E on the ground to leap. Parcel and circus events have their own E action.|在地面按 E 蹦起。投递和马戏团有专属的 E 动作。|接地中に E でジャンプ。配達とサーカスでは専用の E 動作。|지면에서 E로 점프. 배달과 서커스에서는 전용 E 동작을 써요.
does3|Speed creates lift. Tilt the wings to trade speed for altitude.|车速越快升力越强，调整迎角，用速度换高度。|加速すると浮く。翼の角度で速度を高さに変えよう。|속도가 빠를수록 뜹니다. 날개 각도로 속도와 높이를 조절하세요.
does4|Hold Brake airborne to deploy. Release to fold it back up.|空中按住刹车开伞，松开收伞。|空中でブレーキ長押しで開き、離すと閉じる。|공중에서 브레이크를 누르면 펼쳐지고 떼면 접혀요.
does5|Constant lift at this point, even with the engine off.|这里始终有浮力，熄火也能抬头。|エンジン停止中もここが浮く。|동력이 없어도 이쪽을 계속 들어 올려요.
does6|Levels the car, but resists flips.|帮车身回正，也让翻转更难。|姿勢を戻すが回転しにくくなる。|차를 수평으로 맞춰 주지만 회전이 어려워요.
does7|Pulls the centre of mass this way. Heavy cars accelerate slowly.|把重心拉向这里，车太重会影响加速。|重心を移動。重くなると加速は鈍る。|무게중심을 옮겨요. 무거울수록 가속이 느려져요.
does8|Mount under the belly to slide over sharp ledges. Too low and the wheels lose grip.|装在底盘下能滑过尖角，过低会架空车轮。|腹に付けて段差を滑ろう。低すぎると車輪が浮く。|차 아래에 달아 턱을 넘어요. 너무 낮으면 바퀴가 떠요.
does9|Adds 0.77 s of fuel for one jet. Adds weight too.|多带一份够单喷口使用 0.77 秒的燃料，也会增重。|噴射１基で0.77秒分の燃料を追加。重量も増加。|노즐 하나 기준 연료가 0.77초 늘고 무게도 늘어요.
does10|More wheel torque and top speed. Needs grip.|提升扭矩和极速，要有抓地力才使得上劲。|トルクと最高速アップ。接地が大事。|힘과 최고 속도가 올라요. 접지력이 필요해요.
does11|Restores pitch at speed. Set its angle to trim the nose.|高速时稳定姿态，调尾舵角度能改变车头倾向。|高速で姿勢を安定。角度で機首を調整。|고속에서 자세를 잡아요. 각도로 앞쪽을 조절하세요.
balance|Centre|重心|重心|무게중심
move|Drag a fitting or use the arrow keys|拖动配件，或按方向键移动|部品をドラッグ、または矢印キーで移動|부품을 끌거나 방향키로 이동
kitHint|Pick a kit or tap parts to mount up to five. Drag to place. The ramp angle applies to the Jump Cup.|选一套方案或点配件，最多装五件。拖动调整位置。跳台角度用于飞跃赛。|セットか部品を選び５個まで装着。ドラッグで移動。坂の角度はジャンプ杯用。|세트나 부품을 골라 최대 5개를 달고 끌어서 옮겨요. 경사각은 점프 대회에 적용돼요.
tilt|Direction|朝向|向き|방향
ramp|Ramp|跳台角度|ジャンプ台|경사각
full|Rack full.|已装满。|満載。|가득 참.
eject|Remove|拆下|外す|제거
clearKit|Strip|清空配件|全て外す|모두 떼기
storeCar|Save|存整车|保存|저장
equip|Fit parts|装车|装着|장착
testRig|Test drive|试车|試走|시험 운전
fire|Boost|点火|噴射|점화
level|Try shifting the thrust closer to the centre. Tilt back before touchdown.|试着让推力更靠近重心，触地前反向压回车身。|推力を重心に近づけ、着地前に姿勢を戻そう。|추력을 중심에 가깝게 옮기고 착지 전에 자세를 되돌리세요.
overjump|Too far. Try less thrust or brake with a parachute.|飞过头了，少喷一点，或装伞在空中刹车。|飛びすぎ。噴射を短くするか、パラシュートで減速。|너무 멀어요. 점화를 줄이거나 낙하산으로 감속하세요.
lowjump|Too short. Try a steeper ramp or save fuel for takeoff.|差一点。调陡跳台，或把燃料留到起跳。|距離不足。坂を急にするか、離陸まで燃料を残そう。|거리가 부족해요. 경사각을 높이거나 이륙 때까지 연료를 아껴요.
tumble|Nose dive!|倒栽葱！|ひっくり返った！|곤두박질!
splash|Off the runway!|飞出场外！|場外へ！|장외로 이탈!
off|Missed the target|靶子没接住！|的を外した|표적을 놓쳤어요
norings|Not a single ring!|一个环也没穿过！|輪を通れなかった！|링을 놓쳤어요!
unspun|Forgot the flip!|忘了翻跟头！|回転が足りない！|회전이 부족해요!
landed|Stuck the landing!|漂亮落地！|着地成功！|착지 성공!
landTip|A / D to level the car before touchdown|落地前用 A / D 调平车身|A / D で着地前に水平に戻そう|착지 전에 A / D로 수평을 맞추세요
brakeTip|Hold Brake to open the chute|按住刹车展开降落伞|ブレーキ長押しで傘を開く|브레이크를 눌러 낙하산 펼치기
spinTip|Hold A or D to flip. Release before landing.|按住 A 或 D 翻转，落地前松开。|A か D 長押しで回転。着地前に離そう。|A 또는 D를 길게 눌러 회전. 착지 전에 놓으세요.
title|Anything Wheels|万物造车厂|なんでも車工房|무엇이든 자동차
0|Slipper|毛拖鞋|スリッパ|털실내화
1|Baguette|法棍|バゲット|바게트
2|Banana|香蕉|バナナ|바나나
3|Mug|马克杯|マグカップ|머그잔
4|Sketch|手绘|手描き|그리기
photo|Photo|照片|写真|사진
forge|Make wheels|造轮子|車輪工房|바퀴 제작
wheel|Wheel|车轮|車輪|바퀴
more|Add a wheel|加一个轮子|車輪を追加|바퀴 추가
fewer|Remove this wheel|拆下当前轮子|選択した車輪を外す|선택한 바퀴 빼기
made|Sculpted|手捏|手作り|수제
pin|Axle|挪轴心|軸を移動|축 이동
copyAll|Fit all|装到全部|全輪に適用|모두 적용
allDone|All wheels match. Adjust each one by number.|全部已换好，点编号可单独改。|全輪を交換。番号で個別に調整できます。|모든 바퀴에 적용했어요. 번호로 따로 조절하세요.
shelf|Last mould|上次轮模|前の型|이전 틀
spin|Roll test|试滚|試し転がし|굴리기
fit|Fit wheels|装车|取り付ける|장착
form0|Round|圆轮|円形|원형
form1|Square|方轮|四角|사각
form2|Cog|齿轮|歯車|톱니
form3|Clover|三叶轮|三つ葉|세잎
form4|Oval|椭圆轮|楕円|타원
form5|Off-centre|偏心轮|偏心|편심
formHint|Drag the rim or move the brass hub. ＋ adds a wheel.|拖轮缘捏形状，拖铜钉挪轴心。点＋加轮。|縁をなぞって成形。軸も動かせます。＋で追加。|테두리와 축을 끌어 보세요. ＋로 바퀴 추가.
pinHint|Move the axle on the left wheel.|在左边轮子上移动轴心。|左の車輪の軸を動かそう。|왼쪽 바퀴의 축을 움직이세요.
formKeys|Left and right select a point. Up and down shape it.|左右选点，上下捏形。|左右で点を選び、上下で調整。|좌우로 점 선택, 위아래로 조정.
formHelp|In Make wheels, drag the outline or the hub. Arrow keys shape a point. ＋ and − change the number of wheels. Fit wheels keeps the last mould for other vehicles.|在造轮台拖轮缘和轴心，或用方向键选点、捏形。加减号调整轮数。装车时会留下当前轮模，别的车也能套用。|車輪工房で縁と軸を動かします。矢印で調整し、＋と−で車輪の数を変更。最後の型は別の車にも使えます。|바퀴 제작에서 가장자리와 축을 끌거나 방향키로 조절해요. ＋와 −로 개수를 바꿔요. 마지막 틀은 다른 차에 쓸 수 있어요.
fitHint|Wheel fitted. Drag the hubs to change the spacing.|装好了！拖轮子可改间距，切换玩法去试车。|取り付け完了。軸をドラッグして間隔を調整。|장착 완료! 축을 끌어 간격을 조절하세요.
modes|Play|换玩法|遊び|모드
track3|Parcel toss|飞投包裹|小包投げ|소포 던지기
track4|Egg delivery|鸡蛋护送|卵運び|달걀 배달
track5|Big top leaps|马戏团飞跳|空中サーカス|서커스 점프
track6|Draw a track|手绘赛道|道を描く|길 그리기
about3|Drive, then throw with E. Aim for gold.|边开车边投包裹，瞄准金色靶心。|走りながら E で小包を金の的へ。|달리면서 E로 황금 표적에 던지세요.
about4|Protect the shell. Hard landings crack it.|护住鸡蛋，猛落地会磕破壳。|強い着地で卵が割れます。|거친 착지에 달걀이 깨져요.
about5|Tap Jump at the gaps. Level out in the air.|缺口前点跳跃，空中调平车身。|谷の前でジャンプし、空中で水平に。|틈 앞에서 점프하고 공중에서 균형을 잡으세요.
about6|Sculpt hills and send a challenge.|画出起伏，自己跑或分享挑战。|坂を作って挑戦コードを共有。|언덕을 그리고 도전을 공유하세요.
roadHint|Drag to sculpt a road or use the arrows. A new layout starts a fresh record.|拖动或按方向键画路。换路后单独计分。|ドラッグか矢印で作成。変更後は新記録から開始。|끌거나 방향키로 그려요. 새 길에서는 기록도 새로 시작해요.
flat|Flat|铺平|平地|평지
mix|Shuffle|随机坡|おまかせ|무작위
resetRoad|Original|原始|元の道|기본
lay|Use this road|铺好试跑|この道を使う|길 완성
throw|Throw|投包裹|投げる|던지기
hop|Jump|跳跃|ジャンプ|점프
air|Air|腾空|滞空|체공
egg|Shell|蛋壳|卵の殻|껍질
aim|Watch the arc. Throw at the golden star.|观察抛物线，瞄准金色星星投包裹。|軌道を見て金の星を狙おう。|포물선을 보고 황금 별을 노리세요.
flight|Special delivery!|包裹起飞！|速達便！|특급 배송!
bull|Delivered!|投递成功！|配達成功！|배달 성공!
wide|Missed the post!|包裹投偏了！|惜しい！|빗나갔어요!
unthrown|Forgot the parcel!|忘记投包裹啦！|投げ忘れ！|소포를 깜빡했어요!
crack|Scrambled eggs!|摊成蛋饼了！|割れちゃった！|달걀이 깨졌어요!
short|Too short. Drive a little further or pick up speed.|投近了，再往前开一点或提高车速。|届きません。少し前に進むか加速しよう。|짧았어요. 더 다가가거나 속도를 높이세요.
far|Too far. Throw earlier or ease off the gas.|投远了，早点出手或松开油门。|遠すぎます。早めに投げるか減速しよう。|멀리 갔어요. 일찍 던지거나 감속하세요.
gentle|Ease off before drops. Softer springs absorb bumps.|下坡前松点油门，调软悬挂来避震。|下りの前に減速。柔らかいばねで衝撃を吸収。|내리막 전 감속하고 스프링을 부드럽게 하세요.
goal3|Red earns one star, green two and gold three.|红区一星，绿区两星，金色靶心三星。|赤は星１つ、緑は２つ、金は３つ。|빨강은 별 하나, 초록은 두 개, 금색은 세 개.
goal4|Finish with at least 72% shell and within 13s for three stars.|蛋壳至少保留72%，13秒内完赛拿三星。|殻を72%以上残し13秒以内で星３つ。|껍질 72% 이상으로 13초 안에 도착하면 별 세 개.
goal5|Finish with all nuts and 1.8s of air for three stars.|收齐螺母，累计腾空1.8秒并完赛拿三星。|ナットを全て集めて滞空1.8秒で星３つ。|너트를 모두 모으고 1.8초 이상 떠서 완주하면 별 세 개.
track0|Market steps|超市台阶|市場の階段|시장 계단
track1|Frost hollow|积雪坡|雪の谷|눈 덮인 계곡
track2|Roof gaps|屋顶飞跃|屋根渡り|지붕 건너기
about0|Steep ramps and three hard kerbs.|陡坡连着三级硬台阶。|急坂と３段の縁石。|급경사와 세 개의 턱.
about1|Icy descent. Stop inside the green bay.|冰面下坡，在绿色车位内停稳。|雪の坂。緑の枠内で止まろう。|얼음 내리막. 초록 구역 안에 멈추세요.
park|Brake to stop in the green bay!|刹车！在绿色车位内停稳。|緑の枠内でブレーキ！|초록 구역 안에서 제동하세요!
over|Through the snowbank!|冲进雪堆了！|雪の山に突入！|눈더미에 돌진!
about2|Three gaps. Hot chimney air tilts the car.|三次飞跃，烟囱热浪会掀动车身。|３つの隙間。煙突の熱風で車が傾きます。|세 개의 틈. 굴뚝 열기가 차를 기울여요.
gust|Hot air! Level the car with A / D.|热浪来袭！抬头或压头稳住车身。|熱風！A と D で姿勢を整えよう。|열풍! A / D로 균형을 잡으세요.
go|Test drive|发车试跑|試走する|시험 주행
drag|Build a train, sculpt wheels or choose a challenge.|自由拼装造怪车、自己捏轮子，或点上方换玩法。|車体を連結、車輪を手作り。上で競技を選択。|차체를 이어 붙이고 바퀴를 빚거나 위에서 도전을 골라요.
ready|Hold Gas or Space to start|按住油门或空格发车|アクセルかスペースを長押し|가속 또는 스페이스를 길게 눌러 출발
rear|Rear|后轮|後輪|뒷바퀴
front|Front|前轮|前輪|앞바퀴
radius|Radius|半径|半径|반지름
spring|Suspension|悬挂硬度|ばねの硬さ|서스펜션
power|Power|动力|パワー|출력
tyre0|Knobby|越野胎|ブロック|오프로드
tyre1|Road|公路胎|ロード|도로용
reset|Reset build|还原配置|初期設定に戻す|기본 설정
garage|Workshop|改装台|工房|작업대
race|Race|驾驶|走行|주행
tracks|Play modes|选择玩法|遊びを選ぶ|모드 선택
brake|Brake|刹车|ブレーキ|제동
gas|Gas|油门|アクセル|가속
up|Nose up|抬头|前を上げる|앞 들기
down|Nose down|压头|前を下げる|앞 내리기
win|Across the line!|冲线成功！|ゴール！|결승선 통과!
flip|Wheels up. Oh dear.|四脚朝天！|タイヤが上だ！|바퀴가 하늘로!
fall|Special gutter delivery!|掉进排水沟啦！|雨どいに直送！|빗물받이에 쏙!
stuck|Beached again!|托底搁浅！|引っかかった！|꼼짝 못 해요!
late|The shop’s closed!|打烊啦！|閉店です！|영업 종료!
nose|The nose is scraping. Try a larger front wheel for clearance.|车头在刮地，试着加大前轮半径，抬高底盘。|前が地面に接触。前輪を大きくして車高を上げよう。|앞이 긁혀요. 앞바퀴를 키워 차체를 높여 보세요.
drop|Front edge scraping. Drag the front hub down to raise it.|前端刮地，把前轮轴心往下拖，抬高车头。|前が擦っています。前輪の軸を下げよう。|앞이 긁혀요. 앞바퀴 축을 아래로 끌어 보세요.
tail|Tail dragging. Increase the rear radius.|车尾刮地，试着增大后轮半径。|後ろが擦っています。後輪を大きくしよう。|뒤가 긁혀요. 뒷바퀴를 키워 보세요.
dropRear|Tail dragging. Drag the rear hub down.|车尾刮地，试着把后轮轴心往下拖。|後ろが擦っています。後輪の軸を下げよう。|뒤가 긁혀요. 뒷바퀴 축을 내려 보세요.
torque|Stalled on the climb. Downsize the big wheels for more push.|爬坡失速，大轮换小一档能提高牵引力。|上りで失速。大きい車輪を少し小さくして駆動力を増やそう。|오르막에서 멈췄어요. 큰 바퀴를 줄여 구동력을 높이세요.
snowGrip|Road tyres are slipping. Switch to knobby tyres for grip.|公路胎打滑，试试越野胎增加抓地力。|滑っています。ブロックタイヤを試そう。|미끄러워요. 오프로드 타이어로 바꿔 보세요.
bounce|Suspension bottoming out? Try a stiffer spring.|悬挂触底了？试试提高悬挂硬度。|底付きしたら、ばねを硬くしてみよう。|바닥이 닿나요? 서스펜션을 단단하게 해 보세요.
runup|Not enough momentum. Reverse a little and get a run-up.|冲力不够。试试倒车一小段，重新加速冲坡。|勢いが足りません。少しバックして助走をつけよう。|탄력이 부족해요. 살짝 후진한 뒤 가속하세요.
timeout|Out of time. Try a shorter run-up.|时间到，试试缩短助跑距离。|時間切れ。助走を短くしてみよう。|시간 초과. 도움닫기를 줄여 보세요.
slip|The tyres stalled. Try a smaller drive wheel or more power.|轮子爬不动了，试试减小轮径或加大动力。|車輪が失速。小さな車輪か強いモーターを試そう。|바퀴가 멈췄어요. 작은 바퀴나 더 강한 출력을 써 보세요.
tip|Try a wider stance or lean into the landing.|试试拉开轴距，落地前调平车身。|車輪の間を広げるか、着地に合わせて傾けよう。|휠베이스를 늘리거나 착지 전에 기울여 보세요.
miss|Watch your takeoff speed and angle.|注意飞跃前的速度和角度。|飛び出す速さと角度に注意。|도약 속도와 각도를 살펴보세요.
again|Retry|再跑一次|もう一度|재도전
best|Best|最佳|ベスト|최고
last|Last run|上次试跑|前回|지난 주행
replay|Replay|回放|リプレイ|다시 보기
ghost|Best ghost|最佳幽灵车|ベストゴースト|최고 기록 잔상
pause|Pause|暂停|一時停止|일시 정지
resume|Resume|继续|続ける|계속
save|Save|保存|保存|저장
close|Close|关闭|閉じる|닫기
cancel|Cancel|取消|キャンセル|취소
settings|Settings|设置|設定|설정
help|Pit notes|车厂手册|整備メモ|정비 노트
sound|Sound|声音|音声|소리
music|Music|音乐|音楽|음악
reduce|Reduce motion|减少动态|動きを減らす|동작 줄이기
lang|Language|语言|言語|언어
how|Choose a body. Drag the hubs or focus the workbench and use the arrow keys. Click a wheel to adjust its size. Lower axles lift the body.|选车身后拖动车轮，或聚焦改装台后用方向键移动。点轮子调大小。降低车轴会抬高底盘。|車輪をドラッグ。工房にフォーカスし矢印でも動かせます。車輪を選んで半径を調整。車軸を下げると車体が上がります。|바퀴를 끌거나 작업대에서 방향키로 옮겨요. 선택한 바퀴의 크기를 바꿀 수 있어요. 축을 내리면 차체가 올라가요.
drive|Hold Space or W to accelerate. S brakes, then reverses. A / D or ← / → tilt the nose in a jump. R retries. Esc pauses.|按住空格或 W 加速，S 刹车再倒车。A / D 或左右键在空中调整车头。R 重试，Esc 暂停。|スペースか W で加速、S でブレーキと後退。A / D か左右キーで空中姿勢を調整。R で再挑戦、Esc で停止。|스페이스 또는 W로 가속, S로 제동과 후진. A / D 또는 좌우 키로 공중 자세 조절. R 재시도, Esc 일시 정지.
goal|In races, earn one star each for finishing, collecting three nuts and beating the target time. Pause to check the special rules for each game.|竞速赛中，完赛、收齐螺母和跑进目标时间各得一星。其他玩法可暂停查看各自的评分条件。|レースは完走、ナット３個、目標タイムで各１つ星を獲得。各遊びの条件は一時停止で確認できます。|경주에서는 완주, 너트 3개, 목표 시간 달성에 별 한 개씩. 일시 정지로 모드별 조건을 확인하세요.
target|Target|目标|目標|목표
nuts|Brass nuts|黄铜螺母|真鍮ナット|황동 너트
keys|Arrow keys move the pen. Enter marks a point. Backspace undoes it.|方向键移笔，回车落点，退格撤销。|矢印でペンを移動。Enterで点を打ち、Backspaceで戻ります。|방향키로 펜을 옮기고 Enter로 점을 찍으세요. Backspace로 취소하세요.
trace|Draw a closed outline or tap around the edges.|连笔描出外轮廓，或沿边缘逐点点击。|輪郭をなぞるか、縁を順にタップ。|윤곽을 그리거나 가장자리를 따라 점을 찍으세요.
local|Photo and outline stay in this window only. They won’t be saved or sent to Chat.|照片和描边只在本窗口使用，不保存、不发送到聊天。|写真と輪郭はこの画面だけで使い、保存やチャット送信はしません。|사진과 윤곽은 이 창에서만 사용하며 저장하거나 채팅에 보내지 않아요.
choose|Choose photo|选择照片|写真を選ぶ|사진 선택
build|Fit wheels|装上车轮|車輪をつける|바퀴 달기
undo|Undo|撤销|元に戻す|실행 취소
clear|Clear|重画|消す|지우기
wrong|Trace a larger shape without crossing the line.|请画大一些，轮廓线不要交叉。|交差しない大きな輪郭を描いてください。|선이 겹치지 않게 크게 그려 주세요.
badPhoto|Choose a PNG, JPEG or WebP under 12 MB.|请选择小于 12 MB 的 PNG、JPEG 或 WebP。|12 MB未満のPNG、JPEG、WebPを選択。|12MB 미만 PNG, JPEG, WebP를 선택하세요.
session|This run stays in this window.|本次试跑只在当前窗口保留。|この画面だけで遊べます。|이 창에서만 플레이해요.
code|Challenge code|挑战码|挑戦コード|도전 코드
try|Use this build|使用此配置|この設定を使う|이 설정 사용
invalid|Check the AW2–AW6 challenge code.|请检查 AW2 至 AW6 挑战码。|AW2〜AW6 コードを確認。|AW2~AW6 코드를 확인하세요.
share|Review in Chat|在聊天中预览|チャットで確認|채팅에서 검토
fail|Couldn’t open Chat. Use the code instead.|无法打开聊天，可手动使用挑战码。|チャットを開けません。コードを使ってください。|채팅을 열 수 없어요. 코드를 사용하세요.
note|Build challenge|改装挑战|改造チャレンジ|개조 도전
open|Open in panel|在侧栏打开|パネルで開く|패널에서 열기
private|Only factory bodies can be shared or saved.|仅内置车身可分享和保存。|標準の車体だけ保存と共有ができます。|기본 차체만 저장하거나 공유할 수 있어요.
lose|Distance|行驶距离|走行距離|주행 거리
time|Time|时间|タイム|시간`;
const words=Object.fromEntries(copy.split('\n').map(row=>{const [k,...v]=row.split('|');return [k,v]}));
function t(k){return words[k]?.[Math.max(0,langs.indexOf(document.documentElement.lang))]||k}
window.Words={t,langs};
})();
