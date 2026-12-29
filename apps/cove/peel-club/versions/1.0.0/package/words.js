const messages=Object.fromEntries(`
radioOff|Muted|已静音|消音中|음소거 중
radioOn|Sound on|声音开启|サウンドオン|소리 켜짐
chapterNext|Next page|下一页|次のページ|다음 페이지
chapterPrev|Previous page|上一页|前のページ|이전 페이지
unfiled|Pick a name and tuck it into a set.|起个名字，放进喜欢的一套。|名前をつけてセットに入れよう。|이름을 짓고 세트에 넣어 보세요.
labelMaker|Label maker|字贴工坊|ラベル工房|라벨 공방
labels|Labels|字贴|ラベル|라벨
blankNames|Cherry check / Orbit pad / Mint twist / Orange pop / Raincloud / Checkered bow|格纹樱桃 / 星球掌机 / 薄荷糖 / 柑橘泡泡 / 彩虹云 / 棋盘蝴蝶结|さくらんぼ / 星のゲーム機 / ミント / オレンジ / 虹の雲 / 市松リボン|체리 체크 / 우주 게임기 / 민트 캔디 / 오렌지 팝 / 무지개 구름 / 체크 리본
labelLines|Snack patrol / Play again / Fresh start / Sunny side up / Rain check / On my way|零食巡逻队 / 再来一局 / 一切如新 / 太阳溏心蛋 / 等天晴 / 马上到|おやつ係 / もう一回 / 気分一新 / おひさま / 雨やどり / 今行くよ|간식 순찰대 / 한 판 더 / 새 출발 / 햇살 한 줌 / 비 그치면 / 가는 중
selectBlank|Pick a frame|挑一个字框|フレームを選択|프레임 선택
saveLabel|Save label|收藏字贴|ラベルを保存|라벨 저장
labelInfo|This saves a separate sticker in My album. Your desk stays as it is.|将单独保存到贴纸簿，保留当前工作台。|作業中のシールを変えずに、アルバムに別のシールとして保存します。|작업 중인 스티커를 유지하고 앨범에 따로 저장합니다.
labelHelp|Choose a frame and edit the words. Save a separate sticker, then open it in My album to move the two layers.|选个字框，改好文字后单独收藏。打开贴纸簿，可继续调整字框和文字两层。|枠を選んで言葉を編集し、別のシールとして保存します。アルバムから文字と枠を調整できます。|프레임을 고르고 문구를 편집한 뒤 저장하세요. 앨범에서 글자와 프레임을 따로 움직일 수 있어요.
shortened|Showing the first 24 characters. Edit before saving.|预填了前 24 个字符，可编辑后收藏。|先頭の24文字を表示中です。保存前に編集できます。|앞부분 24자까지 표시합니다. 저장 전에 수정하세요.
onMac|Open this copy on Mac for photos, Chat and exports.|照片、对话与导出，请在 Mac 上打开此副本。|写真、チャット、書き出しはMacでこのアプリを開いてください。|사진과 채팅, 내보내기는 Mac에서 이 사본을 열어 이용하세요.
needPhoto|Your photo is on Mac. Open this copy there to edit it. You can still save new labels here.|照片保存在 Mac 上，请在那边编辑照片。在这里仍可收藏新字贴。|写真はMacに保存されています。編集はMacで。ここでも新しいラベルを保存できます。|Mac에 있는 사진은 Mac에서 편집하세요. 여기서 새 라벨을 저장할 수 있어요.
savedDesk|Saved to My album. Your desk is unchanged.|已收入贴纸簿，桌面作品保留原样。|アルバムに保存しました。作業中のシールはそのままです。|앨범에 저장했어요. 작업 중인 스티커는 그대로예요.
editLabel|Edit on desk|在工作台编辑|机で編集|작업실에서 편집
receiptWait|Saved. The browser may ask again. It will not make a second copy.|已收藏。浏览器可能会再次确认，不会重复添加。|保存しました。再確認が表示されても重複して保存されません。|저장했어요. 브라우저에서 다시 확인해도 중복 저장되지 않아요.
retryRead|Couldn’t read your album. Reopen this copy to try again.|无法读取贴纸簿，请重新打开此副本。|アルバムを読み込めません。開き直してください。|앨범을 읽을 수 없어요. 다시 열어 주세요.
localIdeas|Suggest lines on this device.|在本机想几句短字。|この端末で言葉を考えます。|이 기기에서 문구를 제안합니다.
original|Use original layers|恢复原图层|元のレイヤーで開く|원본 레이어 사용
savedProof|Saved layout|上次排版|保存した台紙|저장된 배치
zip|Page as ZIP|本页打包|ページを ZIP に|현재 페이지 ZIP
denied|Check file saving access in Cove, then try again.|请检查 Cove 的文件保存权限后重试。|Cove の保存権限をご確認ください。|Cove의 저장 권한을 확인하세요.
exported|Export started|已开始导出|書き出し開始|내보내기 시작
cancelled|Canceled|已取消|キャンセルしました|취소됨
from|Saved from Chat|来自聊天|チャットから|채팅에서
preview|Preview|预览|プレビュー|미리보기
store|Photo storage|照片空间|写真の容量|사진 저장 공간
unused|Remove unused photos|清理未使用照片|未使用の写真を削除|미사용 사진 삭제
clean|This clears photos outside the album, sheet, this undo history and the saved draft. Close other Peel Club windows first. This can’t be undone.|保留贴纸簿、排版、当前撤销历史和已存草稿中的照片。请先关闭其他工作台，清理后无法恢复。|アルバム、台紙、この履歴と保存済み下書き以外の写真を削除します。他のウィンドウを閉じてください。元に戻せません。|앨범, 인쇄 시트, 현재 기록, 저장된 초안 외의 사진을 삭제합니다. 다른 창을 닫아 주세요. 되돌릴 수 없어요.
removed|Photos removed|已清理照片|削除した写真|삭제한 사진
studio|Studio|工作台|アトリエ|작업실
album|My album|贴纸簿|アルバム|앨범
print|Print sheet|排版打印|印刷シート|인쇄 시트
add|Add photo|添加照片|写真を追加|사진 추가
photo|My photo|我的照片|マイ写真|내 사진
camera|Take photo|拍照|撮影|사진 촬영
drop|Drop or paste a photo|拖入或粘贴照片|写真をドロップ・ペースト|사진을 놓거나 붙여넣기
style|Style|样式|スタイル|스타일
write|Text|文字|文字|글자
layers|Layers|图层|レイヤー|레이어
paper|Border|刀线白边|フチ|테두리
edge|Offset|刀线偏移|フチ幅|여백
stroke|Outline|外描边|輪郭線|외곽선
finish|Finish|表面材质|仕上げ|코팅
holo|Holo|闪膜|ホロ|홀로
gloss|Gloss|亮面|光沢|유광
matte|Matte|哑光|マット|무광
only|Shine is for the screen only.|闪光只在屏幕上显示。|光沢は画面のみ。|광택은 화면에만 보여요.
cut|Refine edges|精修边缘|輪郭を調整|가장자리 다듬기
peel|Peel & keep|撕下收藏|はがして保存|떼어 보관
pull|Pull here|撕这里|ここから|여기서
undo|Undo|撤销|元に戻す|실행 취소
redo|Redo|重做|やり直す|다시 실행
png|Save PNG|保存 PNG|PNG 保存|PNG 저장
sound|Sound|声音|サウンド|소리
mute|Mute|静音|消音|음소거
settings|Settings|设置|設定|설정
language|Language|语言|言語|언어
radio|Desk radio|手账电台|デスクラジオ|책상 라디오
effects|Sticker sounds|贴纸音效|効果音|효과음
reduced|Reduce motion|减少动效|動きを減らす|동작 줄이기
help|Club guide|玩贴指南|使い方|사용 안내
close|Close|关闭|閉じる|닫기
cancel|Cancel|取消|キャンセル|취소
done|Done|完成|完了|완료
pets|Pals|毛孩子|どうぶつ|친구들
charms|Gems|闪亮物|キラキラ|보석
snacks|Treats|甜点|スイーツ|간식
deck|Sticker box|素材盒|シール箱|스티커 상자
more|More stickers|更多素材|もっと見る|더 보기
swap|New base|换主图|主役を変更|바탕 변경
stack|Add layer|叠加图层|重ねる|레이어 추가
size|Size|大小|サイズ|크기
turn|Rotate|旋转|回転|회전
x|Horizontal center|水平居中|左右中央|가로 가운데
y|Vertical center|垂直居中|上下中央|세로 가운데
up|Bring forward|上移一层|前面へ|앞으로
down|Send backward|下移一层|背面へ|뒤로
copy|Duplicate|复制|複製|복제
trash|Delete|删除|削除|삭제
nudge|Drag on the desk or use arrow keys.|在桌面拖动，或用方向键微调。|ドラッグか矢印で移動。|드래그하거나 방향키로 이동하세요.
select|Pick a layer|选中图层|レイヤー選択|레이어 선택
caption|Catchphrase|口头禅|決めゼリフ|한마디
type|Type something tiny|来句短的|短いひと言|짧게 한마디
addText|Add text|添加文字|文字を追加|글자 추가
editText|Edit text|编辑文字|文字を編集|글자 편집
newText|New text layer|新建文字层|文字を重ねる|새 글자 레이어
jelly|Jelly|软糖|ゼリー|젤리
stamp|Bold|粗体|太字|굵게
hand|Ink|手写|手書き|손글씨
color|Ink color|字色|文字色|글자 색
ideas|Ask Cove|请 Cove 想一句|Cove に聞く|Cove에 묻기
random|Lucky dip|抽个灵感|おまかせ|랜덤 뽑기
ideaHelp|Only the phrase goes to your model.|仅向所选模型发送短语。|モデルに送るのは言葉だけです。|문구만 모델에 보냅니다.
thinking|Writing…|正在构思…|考え中…|생각 중…
aiError|Check AI access and your model in Cove. You can still use Lucky dip.|检查 Cove 的模型和 AI 权限，也可以抽个灵感。|Cove のモデルと権限を確認するか、おまかせをお試しください。|Cove 모델과 권한을 확인하거나 랜덤 뽑기를 써 보세요.
tooMany|Eight layers fit on one sticker. Remove one to add more.|每张最多八层，先移除一层。|最大8層です。1層削除してください。|최대 8개입니다. 레이어를 하나 지워 주세요.
save|Save|保存|保存|저장
saving|Saving…|保存中…|保存中…|저장 중…
kept|In the album!|已入册！|保存しました！|앨범에 보관했어요!
again|Keep editing|继续编辑|編集に戻る|계속 편집
another|Next sticker|下一张|次のシール|다음 스티커
edit|Remix|重新设计|リメイク|다시 꾸미기
name|Sticker name|贴纸名|シール名|스티커 이름
set|Set|套组|シリーズ|세트
setName|New set name|新套组名|新シリーズ名|새 세트 이름
defaultSet|Favorites|心头好|お気に入り|즐겨찾기
all|All|全部|すべて|전체
sort|Name & file|命名和归套|名前と分類|이름과 분류
filter|Find a sticker|搜索贴纸|シールを検索|스티커 검색
empty|Your first peel goes here.|撕下第一张，就会收在这里。|最初の一枚をはがしてね。|첫 스티커를 떼어 여기에 담아 보세요.
noMatches|No matches. Try a shorter name.|没找到，试试更短的名称。|名前を短くしてお試しください。|짧은 이름으로 다시 찾아보세요.
first|Back to desk|回工作台|机に戻る|작업실로
confirm|Remove from this album?|从贴纸簿移除？|アルバムから削除しますか？|앨범에서 삭제할까요?
warning|This removes the saved design and its place on the sheet. Sent cards stay as they were.|已存作品及其排版位置将移除，已发的卡片仍保留原样。|保存したデザインと台紙上の配置を削除します。送信済みのカードは残ります。|저장한 디자인과 시트 배치가 삭제됩니다. 보낸 카드는 그대로 남습니다.
share|Review in Chat|在对话中预览|チャットで確認|채팅에서 확인
chatError|Allow Chat access in Cove, then use @Peel Club to review recent stickers.|请在 Cove 开启聊天权限，再用 @Peel Club 预览最近的贴纸。|Cove でチャットを許可し、@Peel Club で最近のシールを確認できます。|Cove에서 채팅을 허용하고 @Peel Club으로 최근 스티커를 확인하세요.
storage|Couldn’t save. Check storage and editing access, then retry.|保存失败。请检查空间与编辑权限后重试。|保存できません。空き容量と編集権限をご確認ください。|저장하지 못했어요. 공간과 편집 권한을 확인하세요.
missing|Picture unavailable. Reimport the photo to keep editing.|找不到照片，请重新导入再编辑。|写真がありません。再度読み込んでください。|사진을 찾을 수 없어요. 다시 불러오세요.
boot|The desk couldn’t open. Reopen Peel Club on your Mac.|无法打开工作台，请在 Mac 上重新打开应用。|Mac でアプリを開き直してください。|Mac에서 앱을 다시 여세요.
offline|Editing locally. Reconnect and allow editing to save to Mac.|正在本地试用。请重连并允许编辑以保存到 Mac。|保存するには再接続し、Mac で編集を許可してください。|Mac에 저장하려면 다시 연결하고 편집을 허용하세요.
restored|From a saved card|来自已存卡片|カードから|저장된 카드
restoreHelp|Remix the saved preview. The original card stays in Chat.|使用当时的预览图再创作，聊天原卡保持不变。|保存時のプレビューを使います。元のカードは変わりません。|저장 당시의 미리보기로 꾸며요. 원래 카드는 바뀌지 않아요.
incoming|Try these words|试试这句话|この言葉を試す|이 문구 사용
use|Use on desk|放到工作台|机で使う|작업실에서 사용
helpPhoto|Drop or paste a photo. On a Mac, try the local cutout tools. No model? Quick cut, trace or brush the edges by hand.|拖入或粘贴照片。Mac 可用本地模型抠图；没装模型也可以快剪、套索或画笔修边。|写真をドロップ。Mac ならローカル切り抜き、モデルなしならクイックカットや投げ縄、ブラシを使えます。|사진을 놓거나 붙여넣으세요. Mac의 로컬 도구 또는 모델 없이 빠른 자르기, 올가미, 브러시를 써 보세요.
helpArt|Choose a pal or layer on a charm. Add a phrase, then drag it. Arrow keys nudge a layer. ⌘Z undoes edits. Try tapping the pink logo three times.|选宠物或叠加小物。加一句话再拖动，方向键微调，⌘Z 撤销。试试连点三次粉色字标。|動物や飾りを選び、文字を追加してドラッグ。矢印で微調整、⌘Z で元に戻せます。ピンクのロゴを3回タップしてみて。|친구나 장식을 고르고 글자를 끌어 보세요. 방향키로 조절하고 ⌘Z로 되돌려요. 분홍 로고를 세 번 눌러 보세요.
helpPeel|Pull the corner toward the ears or press Peel & keep. Each peel saves a copy. Name a set in the album and remix any sticker later.|把翘角拉向猫耳，或点撕下收藏。每撕一次就存一份，在贴纸簿里可以命名、归套、再创作。|角を耳の方にはがすと一枚ずつ保存。アルバムで名前を付け、分類やリメイクができます。|모서리를 귀 쪽으로 당기면 한 장씩 저장돼요. 앨범에서 이름을 짓고 분류하거나 다시 꾸며 보세요.
helpPrint|PNG keeps transparency. Set millimeters on the print sheet. Print the PDF at 100% and check the 20 mm mark. Photos live in this copy on Mac and are excluded from database backups.|PNG 保留透明度。打印页按毫米定尺寸。PDF 请按 100% 打印并核对 20 mm 标尺。照片存于 Mac 的当前副本，不包含在数据库备份中。|PNG は透明です。台紙でミリ指定し、PDF を倍率100%で印刷して20 mm 目盛りを確認。Mac の写真はデータベースのバックアップ対象外です。|PNG는 투명합니다. 시트에서 mm 단위로 정하고 PDF를 100%로 인쇄해 20 mm 눈금을 확인하세요. Mac의 사진은 데이터베이스 백업에서 제외돼요.
bonus|Secret recipe unlocked!|解锁隐藏配方！|秘密のレシピ発見！|비밀 레시피 발견!
bonusText|Mix it up|换个搭配|シャッフル|섞어 보기
tips|Sunny side up / No thoughts / Snack patrol / Big feelings / Be right back / Tiny menace / I was framed / Nap director / On mute / Send treats / Soft launch / Just one more|太阳蛋 / 脑袋空空 / 零食巡逻 / 超有情绪 / 马上回来 / 小捣蛋 / 我被冤枉啦 / 睡觉总监 / 静音中 / 交出零食 / 悄悄出道 / 再来一口|ひなたぼっこ / 無心 / おやつ番 / 感情爆発 / すぐ戻る / いたずらっ子 / 冤罪だよ / お昼寝部長 / ミュート中 / おやつ求む / こっそり登場 / あとひとくち|해바라기 / 무념무상 / 간식 순찰대 / 감정 폭발 / 곧 올게 / 장난꾸러기 / 억울해 / 낮잠 대장 / 음소거 중 / 간식 줘 / 몰래 등장 / 한입만 더
names|Sunny / Biscuit / Yawn / Ribbon / Bucket / Berry / Wink / Toast / Scout / Majesty / Cherries / Heart / Twinkle / Smiley / Butterfly / Bow / Disco / Star / Chrome / Scoop / Pudding / Cake / Boba / Donut / Cookie / Strawberry / Matcha / Macarons|阳阳 / 饼干 / 哈欠 / 丝带 / 小帽 / 莓莓 / 眨眼 / 吐司 / 侦察兵 / 国王 / 樱桃 / 爱心 / 星芒 / 笑脸 / 蝴蝶 / 蝴蝶结 / 迪斯科球 / 星星 / 银心 / 冰淇淋 / 布丁 / 蛋糕 / 奶茶 / 甜甜圈 / 曲奇 / 草莓 / 抹茶 / 马卡龙|サニー / ビスケ / あくび / リボン猫 / 帽子 / ベリー / ウインク / トースト / スカウト / 王様 / チェリー / ハート / きらり / スマイル / 蝶 / リボン / ミラーボール / 星 / 銀ハート / アイス / プリン / ケーキ / タピオカ / ドーナツ / クッキー / いちご / 抹茶 / マカロン|써니 / 비스킷 / 하품 / 리본냥 / 모자 / 베리 / 윙크 / 토스트 / 스카우트 / 왕관 / 체리 / 하트 / 반짝이 / 미소 / 나비 / 리본 / 미러볼 / 별 / 은빛 하트 / 아이스크림 / 푸딩 / 케이크 / 버블티 / 도넛 / 쿠키 / 딸기 / 말차 / 마카롱
`.trim().split('\n').map(line=>{const [key,...values]=line.split('|');return [key,values]}))
