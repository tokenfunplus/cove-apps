"use strict";
registerBayWords({
  "Rooms & views": ["房间与机位", "공간과 시점", "部屋と視点"],
  "Lights & furniture": ["灯具与家具", "조명과 가구", "照明と家具"],
  Views: ["机位", "시점", "視点"],
  Objects: ["物件", "사물", "家具"],
  Film: ["影片", "영상", "動画"],
  "Make a film": ["制作漫游影片", "투어 영상 만들기", "ツアー動画を作成"],
  "Bay coast": ["海湾", "해안", "海辺"],
  City: ["城市", "도심", "街並み"],
  Forest: ["森林", "숲", "森"],
  Courtyard: ["庭院", "정원", "中庭"],
  Rain: ["雨天", "비", "雨"],
  Snow: ["雪景", "눈", "雪"],
  Outside: ["窗外景色", "창밖 풍경", "窓の外"],
  "Saved views": ["收藏机位", "저장한 시점", "保存した視点"],
  "View {0}": ["机位 {0}", "시점 {0}", "視点 {0}"],
  "View name": ["机位名称", "시점 이름", "視点名"],
  "Save view": ["保存机位", "시점 저장", "視点を保存"],
  "Remove {0}": ["移除{0}", "{0} 삭제", "{0}を削除"],
  "View saved.": [
    "机位已保存。",
    "시점을 저장했습니다.",
    "視点を保存しました。",
  ],
  "Views keep the lens, lighting and scenery. They stay on this device.": [
    "机位会记住镜头、灯光和窗景，仅保存在本机。",
    "렌즈, 조명, 풍경을 이 기기에만 저장합니다.",
    "レンズ、照明、景色をこの端末にのみ保存します。",
  ],
  "Open this layout in the editor to save views.": [
    "在编辑器中打开此户型即可保存机位。",
    "시점을 저장하려면 편집기에서 열어 주세요.",
    "編集画面で開くと視点を保存できます。",
  ],
  "This position is blocked. Move the furniture or save another view.": [
    "这个位置被挡住了。请移动家具或另存机位。",
    "위치가 막혔습니다. 가구를 옮기거나 다른 시점을 저장하세요.",
    "この位置には立てません。家具を移動するか別の視点を保存してください。",
  ],
  "Could not load this scene. Try again.": [
    "窗景加载失败，请重试。",
    "풍경을 불러오지 못했습니다. 다시 시도하세요.",
    "景色を読み込めません。もう一度お試しください。",
  ],
  "Ceiling {0}": ["顶灯 {0}", "천장등 {0}", "天井灯 {0}"],
  "Use preset": ["跟随预设", "기본 설정 따르기", "プリセットに戻す"],
  "Whole room": ["整个房间", "방 전체", "部屋全体"],
  "Turn off": ["关灯", "끄기", "消灯"],
  "Turn on": ["开灯", "켜기", "点灯"],
  Brightness: ["亮度", "밝기", "明るさ"],
  "Individual settings override the time presets. Keep lighting to save them.":
    [
      "单独调整的灯具不受时段预设影响。点「保留灯光」保存设置。",
      "개별 설정은 시간대보다 우선합니다. 조명 유지를 눌러 저장하세요.",
      "個別設定は時間帯より優先されます。照明を保持して保存します。",
    ],
  Open: ["打开", "열기", "開く"],
  Draw: ["合上", "치기", "閉じる"],
  "Unlock position": ["解锁位置", "위치 잠금 해제", "位置の固定を解除"],
  "Lock position": ["固定位置", "위치 잠금", "位置を固定"],
  "Unlock this piece to move it.": [
    "请先解锁再移动。",
    "먼저 위치 잠금을 해제하세요.",
    "位置の固定を解除してください。",
  ],
  "A fixed piece was moved. Try another layout.": [
    "方案移动了固定家具。请试试其他方案。",
    "고정 가구가 이동했습니다. 다른 배치를 시도하세요.",
    "固定家具が移動されています。別の配置をお試しください。",
  ],
});
registerBayWords({
  Priority: ["生活习惯", "생활 방식", "暮らしの優先事項"],
  "Clear paths": ["留出宽敞的通道", "넓은 통로 확보", "通り道を広く"],
  "Work by daylight": [
    "在自然光下工作",
    "자연광 아래서 작업",
    "自然光のもとで仕事",
  ],
  "Host friends": ["经常和朋友聚会", "친구 초대", "友人を招く"],
  "Fixed pieces": ["固定家具", "고정 가구", "固定する家具"],
  "Check up to three options against a {0} cm path. Apply one to keep the new positions and locks.":
    [
      "按 {0} cm 通道对比最多三套布局。应用时一并保存位置和锁定状态。",
      "통로 {0} cm를 기준으로 최대 세 가지를 비교합니다. 적용하면 배치와 잠금이 저장됩니다.",
      "通路幅 {0} cm を目安に最大3案を比較します。適用時に位置と固定状態を保存します。",
    ],
  "Try local rules using the priority only": [
    "仅按生活习惯试排，不调用模型",
    "선택한 생활 방식만으로 배치하기",
    "優先事項のみで試す（モデル不要）",
  ],
  "Only dimensions, types, positions, locks and your request go to the model. Review before running.":
    [
      "仅向模型提供尺寸、类型、位置、锁定状态和你的需求，运行前可检查。",
      "치수, 유형, 위치, 잠금 상태와 요청만 모델로 전송합니다. 실행 전에 검토하세요.",
      "寸法、種類、位置、固定状態と要望のみをモデルに渡します。実行前に確認できます。",
    ],
  "Try local layouts": [
    "在本机试排",
    "기기에서 배치 시도",
    "端末内で配置を試す",
  ],
  "No valid arrangement. Try a different request or release a fixed piece.": [
    "没有合适的方案。请调整需求或解锁部分家具。",
    "가능한 배치가 없습니다. 요청을 바꾸거나 잠금을 풀어 보세요.",
    "適用できる案がありません。要望を変えるか家具の固定を解除してください。",
  ],
  "Option {0}": ["方案 {0}", "배치 {0}", "プラン {0}"],
  "Same camera": ["同机位对比", "같은 시점", "同じ視点で比較"],
  "{0} moved · {1} fixed · {2} gaps under {3} cm": [
    "移动 {0} 件 · 固定 {1} 件 · {2} 处小于 {3} cm",
    "이동 {0}개 · 고정 {1}개 · {3} cm 미만 {2}곳",
    "移動 {0} 点 · 固定 {1} 点 · {3} cm 未満 {2} か所",
  ],
  "Both sides use the same camera, light and scenery.": [
    "两侧使用相同机位、灯光和窗景。",
    "양쪽의 시점, 조명과 풍경이 동일합니다.",
    "両側に同じ視点、照明、景色を使用しています。",
  ],
});
registerBayWords({
  "Room tour": ["多房间漫游", "공간 투어", "ルームツアー"],
  "Current view": ["当前机位", "현재 시점", "現在の視点"],
  "Camera path": ["运镜路线", "카메라 경로", "カメラ経路"],
  "Silent 720p film with the current lighting. Keep this view open until the film is ready.":
    [
      "使用当前灯光录制 720p 无声影片。录制完成前请保持此页面可见。",
      "현재 조명으로 무음 720p 영상을 만듭니다. 완료될 때까지 화면을 유지하세요.",
      "現在の照明で無音の720p動画を作成します。完了まで画面を開いたままにしてください。",
    ],
  "Record tour": ["录制漫游", "투어 녹화", "ツアーを録画"],
  "Capture stills": ["拍摄静帧", "정지 화면 촬영", "静止画を撮影"],
  "Video recording is unavailable in this browser.": [
    "此浏览器不支持录制影片。",
    "이 브라우저에서는 녹화할 수 없습니다.",
    "このブラウザでは録画できません。",
  ],
  "Save video": ["保存视频", "영상 저장", "動画を保存"],
  "Save stills · ZIP": [
    "保存静帧 · ZIP",
    "정지 화면 저장 · ZIP",
    "静止画を保存 · ZIP",
  ],
  "If your version of Cove cannot export video, save the stills instead.": [
    "若当前 Cove 版本不支持视频导出，可保存静帧。",
    "사용 중인 Cove에서 영상을 내보낼 수 없으면 정지 화면을 저장하세요.",
    "お使いの Cove で動画を書き出せない場合は静止画を保存できます。",
  ],
  "Stills only": ["仅静帧", "정지 화면만", "静止画のみ"],
  "Video export failed. Try saving the stills or update Cove.": [
    "视频导出失败。请保存静帧或更新 Cove。",
    "영상을 내보내지 못했습니다. 정지 화면을 저장하거나 Cove를 업데이트하세요.",
    "動画を書き出せません。静止画を保存するか Cove を更新してください。",
  ],
  "Video recording failed. Try a shorter film.": [
    "录制失败。请尝试缩短影片时长。",
    "녹화하지 못했습니다. 길이를 줄여 보세요.",
    "録画に失敗しました。時間を短くしてお試しください。",
  ],
});
registerBayWords({
  "Tap a lamp, curtain or cabinet door in the room to use it.": [
    "也可以直接点房间里的灯、窗帘或柜门。",
    "방 안의 조명, 커튼, 수납장 문을 직접 눌러 보세요.",
    "室内のランプ、カーテン、扉を直接タップして操作できます。",
  ],
});
registerBayWords({
  "Desk lamp {0}": ["台灯 {0}", "책상 조명 {0}", "デスクライト {0}"],
});
