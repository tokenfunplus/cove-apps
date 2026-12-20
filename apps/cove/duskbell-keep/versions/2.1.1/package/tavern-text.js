const keys = [
  "hurricane","storm","spellTarget","spellArmed","spellWait","bossPhase","bossCue",
  "judgment","honorGuard","thunderMark","stormFront","faultLine","vault","dragonBreath","meteorShower",
  "tavern","tavernLeave","tavernListen","tavernContinue","tavernStop","tavernTranscript","tavernHostRequired",
  "tavernModelRequired","tavernWaiting","tavernUnclear","tavernFailed","tavernBusy",
  "royalCourt","princess","town","monsters","darkLord","weapons","spellcraft","road","keyboard","instructions",
];
const copy = {
  en:[
    "Hurricane","Thunderstorm","Choose where to cast {spell}.","Cancel {spell}","{spell} · {sec}s","Phase {n}","Preparing {skill}",
    "Royal Judgment","Royal Guard","Lightning Mark","Storm Front","Fault Line","Titan's Leap","Dragon Breath","Meteor Shower",
    "The tavern","Back to the keep","Listen","Keep talking","Stop conversation","Conversation",
    "Tavern dialogue needs a Cove host with local-only text generation.",
    "Select a managed on-device language model in Cove, then try again.",
    "The company is starting a conversation…","The local model returned an unreadable reply. Try again.",
    "The local dialogue request failed. Try again.","Wait for the watch chronicle to finish before listening.",
    "The royal court","The princess","The city and its streets","Monsters of the crossing","Rumors of the demon lord",
    "The armory and equipment","Spells and remedies","Stories from the road",
    "Arrows to aim · A to target · Space to draw and release · F frost · H hurricane · T thunderstorm · P pause",
    "Point to aim, then hold and release to shoot. Select a spell and point at the battlefield to cast.",
  ],
  "zh-CN":[
    "飓风","雷暴","选择施放{spell}的位置。","取消{spell}","{spell} · {sec} 秒","第 {n} 阶段","正在蓄力：{skill}",
    "王权审判","召唤王家护卫","天雷印记","风暴阵线","大地裂隙","泰坦跃击","巨龙吐息","陨火天降",
    "酒馆","返回城堡","听听他们聊什么","继续聊","停止对话","酒馆对话",
    "酒馆对话需要支持本地专用文本生成的 Cove 版本。","请在 Cove 中选择由本机运行的语言模型，再重试。",
    "大家刚坐下，正准备开聊……","本地模型返回的内容无法读成对话，请重试。","本地对话生成失败，请重试。","请等守夜纪事生成完再听。",
    "王室近况","公主的传闻","城市与街巷","渡口的怪物","魔王的传闻","军械与装备","法术与药方","旅途见闻",
    "方向键瞄准 · A 切换目标 · 长按空格蓄力，松开射击 · F 冰霜 · H 飓风 · T 雷暴 · P 暂停",
    "指向目标，按住蓄力后松开射箭。选择法术，再点击战场施放。",
  ],
  ja:[
    "大旋風","雷雨","{spell}を放つ場所を選ぶ。","{spell}を取り消す","{spell} · {sec}秒","第{n}段階","{skill}を詠唱中",
    "王の裁き","王の近衛","落雷の印","嵐の前線","地割れ","巨人の跳躍","竜の息","流星雨",
    "酒場","砦に戻る","会話を聞く","続きを聞く","会話を止める","酒場の会話",
    "酒場の会話にはローカル生成に対応したCoveが必要です。","Coveで端末上の言語モデルを選び、再試行してください。",
    "仲間たちが話し始めています…","モデルの返答を会話として読めませんでした。","会話を生成できませんでした。もう一度お試しください。","年代記が完成してからお聞きください。",
    "宮廷","王女の噂","街と路地","渡し場の魔物","魔王の噂","武具と装備","魔法と薬","旅の話",
    "矢印で照準 · Aで標的 · Spaceで弓 · F 氷 · H 大旋風 · T 雷雨 · P 一時停止",
    "狙いを定めて長押しし、放すと矢を射る。魔法を選び、戦場を指定して使う。",
  ],
  es:[
    "Huracán","Tormenta eléctrica","Elige dónde lanzar {spell}.","Cancelar {spell}","{spell} · {sec}s","Fase {n}","Preparando {skill}",
    "Juicio Real","Guardia Real","Marca de Rayo","Frente de Tormenta","Falla","Salto del Titán","Aliento de Dragón","Lluvia de Meteoros",
    "La taberna","Volver a la fortaleza","Escuchar","Seguir charlando","Detener la charla","Conversación",
    "La taberna necesita una versión de Cove con generación local.","Elige un modelo en el dispositivo en Cove y vuelve a intentarlo.",
    "La compañía empieza a conversar…","La respuesta del modelo no era legible. Inténtalo de nuevo.","No se pudo generar la charla local. Inténtalo de nuevo.","Espera a que termine la crónica de la guardia.",
    "La corte real","La princesa","La ciudad y sus calles","Monstruos del paso","Rumores del señor demonio","Armas y equipo","Hechizos y remedios","Historias del camino",
    "Flechas para apuntar · A para elegir blanco · Espacio para disparar · F hielo · H huracán · T tormenta · P pausa",
    "Apunta, mantén pulsado para tensar y suelta para disparar. Elige un hechizo y señala dónde lanzarlo.",
  ],
  ko:[
    "회오리바람","뇌우","{spell}을 사용할 위치를 고르세요.","{spell} 취소","{spell} · {sec}초","{n}단계","{skill} 준비 중",
    "왕의 심판","왕실 근위대","벼락 표식","폭풍 전선","지진 균열","거인의 도약","용의 숨결","유성우",
    "선술집","성채로 돌아가기","듣기","계속 이야기하기","대화 멈추기","선술집 대화",
    "선술집에는 로컬 텍스트 생성을 지원하는 Cove가 필요합니다.","Cove에서 기기 내 언어 모델을 선택한 뒤 다시 시도하세요.",
    "동료들이 이야기를 시작합니다…","모델의 응답을 대화로 읽을 수 없습니다.","로컬 대화를 생성하지 못했습니다. 다시 시도하세요.","경비 일지가 끝난 뒤 다시 듣기를 누르세요.",
    "왕실","공주의 소문","도시의 골목","나루의 괴물","마왕의 소문","무기와 장비","주문과 약초","길 위의 이야기",
    "방향키 조준 · A 표적 전환 · Space 발사 · F 서리 · H 회오리 · T 뇌우 · P 일시 정지",
    "조준한 뒤 길게 눌렀다 떼면 발사합니다. 주문을 선택하고 전장을 지정하세요.",
  ],
  ru:[
    "Ураган","Гроза","Выберите, куда направить {spell}.","Отменить {spell}","{spell} · {sec}с","Фаза {n}","Готовится {skill}",
    "Королевский суд","Королевская стража","Метка молнии","Грозовой фронт","Разлом","Прыжок титана","Дыхание дракона","Метеоритный дождь",
    "Таверна","Назад в крепость","Послушать","Продолжить беседу","Остановить беседу","Беседа в таверне",
    "Для бесед нужна версия Cove с локальной генерацией.","Выберите на устройстве языковую модель Cove и повторите.",
    "Компания начинает беседу…","Ответ модели не удалось прочесть как беседу.","Локальную беседу не удалось создать. Попробуйте ещё раз.","Дождитесь завершения летописи дозора.",
    "Королевский двор","Слухи о принцессе","Улицы города","Чудовища переправы","Слухи о владыке демонов","Оружие и снаряжение","Чары и лекарства","Дорожные истории",
    "Стрелки для прицела · A выбирает цель · Пробел для выстрела · F мороз · H ураган · T гроза · P пауза",
    "Наведите прицел, зажмите и отпустите для выстрела. Выберите заклинание и укажите место на поле.",
  ],
};

const voice = {
  en:["Character voices","Character voices on","Character voices off","Waiting for the next exchange…"],
  "zh-CN":["角色拟声","角色拟声已开启","角色拟声已关闭","正在接着聊……"],
  ja:["キャラクターの声","キャラクターの声オン","キャラクターの声オフ","会話の続きを待っています…"],
  es:["Voces de personajes","Voces activadas","Voces desactivadas","Preparando la siguiente parte…"],
  ko:["캐릭터 음성","캐릭터 음성 켜짐","캐릭터 음성 꺼짐","다음 이야기를 준비 중입니다…"],
  ru:["Голоса персонажей","Голоса включены","Голоса выключены","Готовится продолжение беседы…"],
};

export const tavernMessages = Object.fromEntries(Object.entries(copy).map(([code,lines]) => [
  code, {
    ...Object.fromEntries(keys.map((key,index)=>[key,lines[index]])),
    ...Object.fromEntries(["tavernVoice","tavernVoiceOn","tavernVoiceOff","tavernWaiting"].map((key,index)=>[key,voice[code][index]])),
  },
]));
