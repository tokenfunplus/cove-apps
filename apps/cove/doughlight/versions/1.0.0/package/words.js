let lang='en';
const strings=Object.fromEntries(`
adapt|Reuse my rise times|沿用实际发酵用时|実際の発酵時間で複製|실제 발효 시간 활용
adaptHelp|Rise times rounded to minutes. Review the method and preheat timing.|已将实际发酵用时取整到分钟。请核对操作说明与预热时间。|発酵時間は分単位に丸めました。手順と予熱の時間を確認してください。|발효 시간을 분 단위로 반올림했어요. 방법과 예열 시점을 확인하세요.
draftSummary|Add to Chat draft|加入聊天草稿|チャットの下書きに追加|채팅 초안에 추가
inDraft|Added to your draft. Review before sending.|已加入草稿，发送前请核对。|下書きに追加しました。送信前に確認してください。|초안에 추가했어요. 보내기 전에 확인하세요.
silent|Master sound is off|总声音已关闭|マスター音声はオフ|전체 음소거
stove|Morning radio|晨光收音机|朝のラジオ|아침 라디오
previewSlip|Weighing slip|称量单|計量票|계량표
bandReset|Match the band|对齐起点|開始位置に戻す|시작 띠에 맞추기
gained|Height change|高度变化|高さの変化|높이 변화
meanTemp|Avg. °C|平均室温 °C|平均室温 °C|평균 실온 °C
delta|Difference · A − B|差值 · A − B|差 · A − B|차이 · A − B
liquidDelta|Liquid (points)|液体比例（百分点）|水分率（ポイント）|수분율(%p)
reference|Visual index|观察图谱|図解|관찰 도감
deleteBake|Entire bake, including notes and photos|本炉全部记录，包括笔记和照片|メモと写真を含む今回の全記録|메모와 사진을 포함한 이번 굽기 기록 전체
deleteRecipe|Personal recipe only. Past bakes stay in your journal.|仅删除个人配方，日记里的历史批次会保留。|個人レシピだけを削除します。過去の記録は残ります。|개인 레시피만 삭제합니다. 이전 일지는 유지됩니다.
deleteCheck|Only this check and its attached photo|仅这次观察记录及所附照片|この観察記録と添付写真のみ|이 관찰 기록과 첨부된 사진만
deleteClip|This clipping only. Saved recipes stay on the shelf.|仅删除这段摘录，已存配方会保留。|切り抜きだけを削除します。保存したレシピは残ります。|이 스크랩만 삭제합니다. 저장된 레시피는 유지됩니다.
digest|Bake summary|本炉摘要|焼成メモ|베이킹 요약
copyHint|Copy the selected weights and local times to use elsewhere.|可复制选中的克重和当地时间。|選択された分量と現地時刻をコピーできます。|선택된 무게와 현지 시간을 복사할 수 있어요.
keep|Save & review|保存并核对|保存して確認|저장 후 검토
keepHint|Save the text and source to Clippings, then check the recipe. Discard keeps neither.|先把原文和来源存入摘录，再核对配方。放弃后不保存原文和来源。|原文と出典を切り抜きに保存してから、レシピを確認します。破棄するとどちらも残りません。|원문과 출처를 스크랩에 저장한 뒤 레시피를 확인해요. 버리면 둘 다 남지 않아요.
discard|Discard|放弃|破棄|버리기
receipt|Retry browser receipt|重试浏览器回执|ブラウザに受領を再通知|브라우저 수신 확인 재시도
received|Receipt sent|已发送回执|受領を通知しました|수신 확인을 보냈어요
queued|A clipping is waiting. Finish your edits first.|收到新摘录，完成当前编辑后可核对。|切り抜きが届きました。編集中の作業を続けられます。|스크랩이 도착했어요. 지금 편집을 마친 뒤 확인하세요.
notesOnly|Photos are unavailable here. Record what you see in the notes.|此处无法拍照，可用文字记录观察结果。|ここでは撮影できません。気づいた点をメモに残せます。|여기서는 사진을 찍을 수 없어요. 관찰한 점을 메모하세요.
clipHelp|Send selected text from Ask Cove or paste it under Recipes. Check weights and minutes before saving a personal copy.|在 Ask Cove 中发送选文，或到配方库粘贴。核对克重和时长后，存为自己的配方。|Ask Cove から選択した文を送るか、レシピに貼り付けます。重さと時間を確認して保存しましょう。|Ask Cove에서 선택한 글을 보내거나 레시피에 붙여 넣어요. 무게와 시간을 확인하고 내 레시피로 저장하세요.
risePlate|Read the rise|看发酵状态|膨らみを見る|발효 상태 보기
crumbPlate|Read the crumb|看切面|内相を見る|단면 보기
choosePlate|Pick the closest match. Tap again to clear.|选一张最接近的，再点一次取消。|近いものを選択。もう一度押すと解除できます。|가장 비슷한 그림을 고르세요. 다시 누르면 해제돼요.
still|Still|平缓|静か|잔잔함
domed|Domed|鼓起|山形|볼록함
fallen|Receding|回落|しぼみ|꺼짐
tight|Fine|细密|きめ細かい|촘촘함
openCrumb|Airy|疏松|気泡が広い|큼직함
tunnel|Tunnel|壳下空洞|空洞|큰 빈틈
stillTip|Few bubbles and a flat top. Check the temperature and look again in 15 minutes.|表面平，气泡少。先检查温度，15 分钟后再观察。|表面が平らで気泡が少ない状態。温度を確かめ、15分後にまた見ます。|표면이 평평하고 기포가 적어요. 온도를 보고 15분 뒤 다시 확인해요.
domedTip|A rounded top and bubbles along the sides. Check the full dough for a gentle wobble before shaping.|顶面浑圆，侧壁有气泡。整形前轻晃盆，看看大面团是否微颤。|丸い表面と側面の気泡。成形前にボウルを軽く揺らし、生地全体の弾みを見ます。|윗면이 볼록하고 옆에 기포가 보여요. 성형 전에 그릇을 살짝 흔들어 반죽이 부드럽게 떨리는지 봐요.
fallenTip|A hollow top and a high tide mark. Check the main dough now. Handle gently if it feels fragile.|顶部下陷，罐壁留有高处痕迹。马上检查大面团，若很脆弱就轻拿轻放。|くぼんだ表面と瓶の高い位置に残る跡。本生地をすぐに確認し、弱っていれば優しく扱います。|표면이 꺼지고 높은 곳에 흔적이 남아요. 본 반죽을 바로 확인하고 약하면 부드럽게 다뤄요.
tightTip|Fine, even pores suit a sandwich loaf. For a lighter crumb, compare proof times at the same temperature.|均匀细孔适合吐司。想更轻盈，下次可在同温下对照醒发时长。|細かな気泡は食パン向き。軽くしたいときは同じ温度で発酵時間を比べます。|고른 작은 기공은 식빵에 잘 맞아요. 더 가볍게 하려면 같은 온도에서 발효 시간을 비교해요.
openCrumbTip|Look for thin walls between larger holes. Note how much the dough rose and how gently you shaped it.|看看大孔之间的薄膜。记下发酵涨幅和整形时的手劲。|大きな気泡の間の薄い膜を観察。膨らみと成形の力加減を記録しましょう。|큰 기공 사이의 얇은 막을 살펴보세요. 부푼 정도와 성형할 때의 힘을 기록해요.
tunnelTip|A gap beneath the crust with dense dough below. Check for trapped air at shaping and compare final proof times.|表皮下方空洞，底部细密。留意整形是否裹入大气泡，对照最后醒发时间。|皮の下に空洞があり、底は密。成形時の空気の巻き込みに注意し、最終発酵時間を比較します。|껍질 아래는 비고 바닥은 촘촘해요. 성형 중 공기가 갇혔는지 살피고 최종 발효 시간을 비교해요.
clips|Clippings|配方摘录|切り抜き|스크랩
plan|Plan|排程|計画|계획
library|Recipes|配方库|レシピ|레시피
journal|Journal|烘焙日志|焼き記録|베이킹 일지
settings|Settings|设置|設定|설정
help|Baker’s guide|烘焙指南|使い方|사용 안내
language|Language|语言|言語|언어
sound|Sound|声音|サウンド|소리
music|Bakery music|面包房配乐|パン屋の音楽|배경 음악
fx|Sound effects|交互音效|効果音|효과음
volume|Volume|音量|音量|음량
motion|Reduce motion|减少动效|動きを減らす|동작 줄이기
mute|Mute|静音|消音|음소거
play|Turn sound on|开启声音|音をオン|소리 켜기
quiet|Use the sound button to play again.|点击声音按钮重新播放。|音ボタンでもう一度再生してください。|소리 버튼으로 다시 재생하세요.
close|Close|关闭|閉じる|닫기
cancel|Cancel|取消|キャンセル|취소
save|Save|保存|保存|저장
saved|Saved in your journal|已存入烘焙日志|記録に保存しました|일지에 저장했어요
savedRecipe|Saved to My recipes|已存入我的配方|マイレシピに保存しました|내 레시피에 저장했어요
h|h|小时|時間|시간
m|min|分钟|分|분
tag|A little patience. A warm loaf.|等一场日出，烤一炉面包。|朝日と、焼きたてのパン。|아침 햇살과 갓 구운 빵.
hello|Greet Pip|和泡泡打招呼|ピップに挨拶|핍에게 인사하기
pip1|Pip says to wet your hands before folding sticky dough.|泡泡说，折叠湿面团前先把手打湿。|ピップより。ベタつく生地は手を濡らして折ってね。|핍의 팁. 끈적한 반죽을 접기 전 손에 물을 묻혀요.
pip2|A bubble at the edge! Mark the starting height with the red band.|边上有个气泡！把红皮筋拉到起始高度吧。|端に気泡を発見！赤い輪で最初の高さを記してね。|가장자리에 기포가 보여요! 빨간 띠로 처음 높이를 표시하세요.
pip3|Pip found a crumb. Let the loaf cool before slicing.|泡泡捡到一粒面包屑。晾凉再切面包吧。|パンくずを発見。冷ましてから切ろうね。|핍이 빵 부스러기를 찾았어요. 식힌 뒤 썰어 봐요.
flour|Flour|面粉|粉量|밀가루
water|Liquid|液体|水分|액체
ratio|Batch|倍率|倍率|배율
formula|Baker’s formula|烘焙配比|配合表|배합표
allIn|Total ingredients|材料合计|材料合計|재료 합계
weigh|Weigh for this batch|本炉称料|今回の計量|이번 반죽 계량
ofFlour|% of flour|% 面粉重|% 対粉比|% 가루 대비
firstStep|First step starts|第一步开始|最初の工程開始|첫 단계 시작
mixAt|Start mixing|开始和面|生地を混ぜ始める|반죽 시작
ovenIn|Put in the oven|入炉|オーブンに入れる|오븐에 넣기
ovenOut|Take out of the oven|出炉|焼き上がり|오븐에서 꺼내기
change|Change bread|换一种面包|パンを変更|빵 바꾸기
scale|Scale recipe|换算配方|分量を変更|분량 조절
scaleHint|Percentages use all flour as 100%. Liquid includes water and milk, excluding eggs and fat. Keep the original thickness when scaling. Divide large batches between pans.|以全部面粉为 100%。液体含水和牛奶，不含蛋和油脂。换算后保持原厚度，大份请分盘。|粉の合計を100%とします。水分は水と牛乳で、卵や油脂は含みません。元の厚さを保ち、多い分は型を分けてください。|모든 가루가 100%예요. 액체는 물과 우유로 계산하고 달걀과 유지는 제외해요. 원래 두께를 유지하고 양이 많으면 팬을 나눠요.
range|Use 10–10,000 g of flour and a liquid ratio above 0%, up to 200%.|面粉需为 10 至 10000 克，液体比例大于 0% 且不超过 200%。|粉は10〜10,000 g、水分は0%超〜200%で指定してください。|가루 10~10,000 g, 액체 비율은 0% 초과 200% 이하로 입력하세요.
out|Out of the oven|出炉时间|焼き上がり|완성 시각
drag|Turn the dial or tap the time|拨动表盘或点按时间|針を回すか時刻をタップ|다이얼을 돌리거나 시각을 눌러요
dial|Oven clock, arrow keys adjust by five minutes|出炉钟，方向键每次调整五分钟|焼き上がり時計、矢印で5分ずつ調整|완성 시계, 방향키로 5분씩 조절
earlier|15 minutes earlier|提前 15 分钟|15分早く|15분 일찍
later|15 minutes later|推迟 15 分钟|15分遅く|15분 늦게
day|Day|日期|日付|날짜
hour|Hour|时|時|시
minute|Minute|分|分|분
dateErr|Choose a valid local time.|请选择有效的当地时间。|有効な現地時刻を選んでください。|올바른 현지 시각을 선택하세요.
apply|Apply|应用|反映|적용
timing|Bake schedule|烘焙时间表|工程表|작업 일정
begin|Start mixing|开始和面|仕込み開始|반죽 시작
past|The start has passed. Start now or choose a later finish.|计划开始时间已过。可立即开始，或推迟出炉时间。|開始予定を過ぎました。今始めるか焼き上がりを遅らせてください。|예정한 시작 시각이 지났어요. 지금 시작하거나 완료를 늦춰요.
planSave|Save plan|保存排程|計画を保存|계획 저장
start|Start now|现在开始|今すぐ開始|지금 시작
planned|Planned|已排程|計画中|예정
active|In progress|进行中|進行中|진행 중
paused|Paused|已暂停|一時停止中|일시 정지
done|Baked|已出炉|焼き上がり済み|완료
guide|Bake by feel|观察面团|生地を見て判断|반죽 살피기
clockHelp|The clock sets your finish in local time. Drag the inner hand for hours or the outer ring for minutes. Open any step for technique. Save a plan for later or start now to time from this moment.|按当地时间设置出炉时间。拖动内圈调小时、外圈调分钟。点每步看做法，保存排程或从现在计时。|現地時刻で焼き上がりを指定。内側は時、外側は分を調整します。各工程で作り方を確認し、計画を保存するか今すぐ開始します。|현지 시각으로 완성을 정해요. 안쪽은 시, 바깥쪽은 분을 조절해요. 단계를 눌러 방법을 보고 계획을 저장하거나 지금 시작해요.
timerHelp|Estimates only. You confirm every step. Time continues while closed. No background alarms.|时间仅供参考，每一步都由你确认。关闭后仍按时间差计时，无后台提醒。|時間は目安です。工程ごとに確認します。閉じても時間は進みます。バックグラウンド通知はありません。|시간은 참고용이에요. 각 단계는 직접 확인해요. 닫아도 시간이 흐르며 백그라운드 알림은 없어요.
riseHelp|Mark a sample in a straight jar. Compare bubbles, feel and rise before moving on. Pause stops the clock only. Record the actual time when you confirm.|用直壁罐标记小块样本，结合气泡、手感与涨幅判断。暂停只会停表，确认时可改实际用时。|まっすぐな瓶に生地を少し取り、気泡、手触り、膨らみを比べます。停止するのは時計だけ。確定時に実時間を直せます。|일자형 병에 반죽을 덜고 기포와 촉감, 부푼 정도를 비교해요. 정지는 시계만 멈춰요. 확인할 때 실제 시간을 고쳐요.
photoHelp|Capture on Mac or a paired phone with editing access. Review the entire frame, including the background. Photos stay in this copy on Mac, outside database backups.|用 Mac 或可编辑的配对手机拍照。请检查含背景的完整照片。照片存于 Mac 的此应用副本中，不含在数据库备份内。|Macまたは編集可能なペアリング済みスマホで撮影。背景も確認してください。写真はMacのこのコピーに保存され、DBバックアップ対象外です。|Mac 또는 편집 가능한 연결 휴대폰으로 촬영하세요. 배경까지 확인해요. 사진은 Mac의 이 사본에 저장되고 DB 백업에서 제외돼요.
new|New plan|新建排程|新しい計画|새 계획
mine|My recipes|我的配方|マイレシピ|내 레시피
all|All|全部|すべて|전체
book|The bread shelf|面包架|パンの棚|빵 선반
add|Add recipe|添加配方|レシピ追加|레시피 추가
search|Search by name or ingredient|搜索名称或材料|名前または材料で検索|이름 또는 재료 검색
empty|No matches yet|暂无匹配|該当なし|검색 결과 없음
choose|Plan this bread|安排这款面包|このパンを計画|이 빵으로 계획
base|Original batch|原配方用量|基本分量|기본 분량
source|Source|来源|出典|출처
clip|Review clipping|核对摘录|切り抜きを確認|스크랩 검토
edit|Edit|编辑|編集|편집
own|Save as my recipe|另存为我的配方|マイレシピに複製|내 레시피로 저장
again|Bake again|再烤一次|もう一度焼く|다시 굽기
delete|Delete|删除|削除|삭제
remove|Remove this entry permanently?|确定永久删除这条记录吗？|この記録を完全に削除しますか？|이 항목을 영구 삭제할까요?
emptyJournal|Your first loaf starts here|从第一炉开始|最初のパンを焼こう|첫 빵을 시작해요
journalHelp|Save a plan to return here. Finish two bakes to compare time, temperature and crumb.|保存的排程会放在这里。烤完两炉就能对比时间、温度和切面。|計画はここに保存されます。2回焼くと時間、温度、内相を比較できます。|저장한 계획은 여기에 있어요. 두 번 구우면 시간, 온도, 단면을 비교할 수 있어요.
compare|Compare bakes|对比两炉|焼き比べ|비교하기
select|Choose another bake|选择另一炉|別の記録を選択|다른 기록 선택
switch|Switch bake|切换记录|記録を変更|기록 변경
pause|Pause|暂停|一時停止|일시 정지
resume|Resume|继续|再開|재개
extend|Adjust time|调整剩余时间|残り時間を調整|남은 시간 조절
confirm|Confirm step|确认这一步|工程を確認|단계 확인
finish|Finish bake|完成烘焙|焼き上げ完了|굽기 완료
reflow|Confirm & replan|确认并重排|確定して再計算|확인 후 재계산
actual|Actual minutes|实际分钟数|実際の分数|실제 소요 시간(분)
left|Minutes from now|从现在起的分钟数|今からの分数|지금부터 남은 시간(분)
forecast|New finish|预计出炉|新しい焼き上がり|예상 완료
check|Check the dough|请检查面团|生地を確認|반죽 확인
due|Time to check|到点，请观察|確認の時間です|확인할 시간이에요
next|Up next|下一步|次の工程|다음 단계
adjusted|Schedule updated|已重排时间表|予定を更新しました|일정을 변경했어요
step|Step|步骤|工程|단계
watch|Rise check|发酵观察|発酵チェック|발효 관찰
mark|Starting band|起始皮筋|開始の輪ゴム|시작 띠
height|Current height|当前高度|現在の高さ|현재 높이
jarHelp|Drag the red band and the dough level to match your sample. The height ratio is an observation, never an automatic trigger.|拖动红皮筋与面团顶线，对齐样本。高度比仅作记录，不会自动进入下一步。|赤い輪と生地の線を試料に合わせて動かします。高さの比率で工程が自動的に進むことはありません。|빨간 띠와 반죽 선을 실제 높이에 맞춰요. 높이 비율만으로 다음 단계로 넘어가지 않아요.
temp|Room °C|室温 °C|室温 °C|실내 °C
note|What do you notice?|观察到了什么？|気づいたこと|어떤 변화가 있나요?
log|Record a check|记录观察|観察を記録|관찰 기록
history|Observations|观察记录|観察メモ|관찰 내역
rise|Rise time|发酵用时|発酵時間|발효 시간
crumb|Crumb notes|切面复盘|内相の記録|단면 기록
crumbHint|Crust, texture, flavor… What will you try next time?|外壳、组织、风味……下次想怎么改？|皮、きめ、風味…次に試したいことは？|껍질, 결, 풍미… 다음에는 어떻게 바꿀까요?
rating|Rating|评分|評価|평점
photo|Take photo|拍照|写真を撮る|사진 찍기
removePhoto|Remove photo|移除照片|写真を外す|사진 빼기
photoSave|Save to Mac|保存到 Mac|Macに保存|Mac에 저장
missing|Photo unavailable|照片不可用|写真がありません|사진 없음
denied|Check camera access and connection in Cove, or keep written notes.|请在 Cove 检查相机权限和连接，或先用文字记录。|Coveでカメラ権限と接続を確認するか、文章で記録してください。|Cove 카메라 권한과 연결을 확인하거나 글로 기록하세요.
readOnly|Viewing only. Connect to the Mac and allow editing to save.|当前只读。请连接 Mac 并允许编辑以保存。|閲覧専用です。保存にはMacに接続し編集を許可してください。|읽기 전용이에요. Mac에 연결해 편집을 허용하세요.
error|Could not save. Check your connection and reopen to verify the last change.|保存失败。请检查连接，重新打开核对最后一次更改。|保存できません。接続を確認して開き直し、最後の変更を確認してください。|저장하지 못했어요. 연결을 확인하고 다시 열어 마지막 변경을 확인하세요.
retry|Try again|重试|再試行|다시 시도
loadError|Open this copy on Mac, then try again.|请在 Mac 打开此副本后重试。|Macでこのコピーを開いてから再試行してください。|Mac에서 이 사본을 열고 다시 시도하세요.
invalid|Check the highlighted values.|请检查标出的数值。|示した値を確認してください。|표시된 값을 확인하세요.
conflict|Changed elsewhere. Reopen this entry to see the saved version.|已在其他窗口修改。请重开此记录核对。|別の画面で変更されました。記録を開き直してください。|다른 창에서 바뀌었어요. 항목을 다시 열어 확인하세요.
compact|Formula and times only. Directions and observations exceed the card limit.|仅分享配比和时间。详细做法和观察记录超出卡片容量。|配合と時刻のみ。手順の説明と観察記録は容量を超えています。|배합과 시각만 포함해요. 자세한 방법과 관찰 기록은 카드 용량을 초과해요.
large|This formula is too large for Chat. Save a copy with shorter names and fewer steps.|配方超过聊天容量。请另存副本并缩短名称或减少步骤。|配合が大きすぎます。名前や工程を減らしたコピーを保存してください。|배합이 너무 길어요. 이름을 줄이거나 단계를 줄인 사본을 저장하세요.
share|Review for Chat|核对后附到聊天|チャット用に確認|채팅에 첨부 전 검토
shareError|Chat review didn’t open. You can copy this summary or check Chat access in Cove.|聊天核对未能打开。可以复制这份摘要，或在 Cove 检查聊天权限。|チャットの確認画面が開きませんでした。この要約をコピーするか、Cove の権限を確認してください。|채팅 검토가 열리지 않았어요. 이 요약을 복사하거나 Cove에서 채팅 권한을 확인하세요.
trial|Try a different flour weight|试算其他面粉量|粉量を変えて試す|다른 가루 양으로 계산
reset|Reset|还原|リセット|초기화
continue|Use in panel|在侧栏使用|パネルで使う|패널에서 사용
snapshot|Saved formula|配方快照|保存時の配合|저장한 배합
open|Open|打开|開く|열기
trialError|Reopen Doughlight to continue. Your original formula is unchanged.|请重新打开晨光面包房。原配方未变。|Doughlightを開き直してください。元の配合は変わりません。|Doughlight를 다시 여세요. 기존 배합은 그대로예요.
`.trim().split('\n').map(line=>{const [key,...values]=line.split('|');return [key,values]}));
const t=key=>strings[key]?.[['en','zh','ja','ko'].indexOf(lang)]??key;
