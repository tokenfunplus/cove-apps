"use strict";

const localeNames={en:"English",ko:"한국어",zh:"中文",es:"Español"};
const coachLanguages={en:"English",ko:"Korean",zh:"Simplified Chinese",es:"Spanish"};
let uiLang=(navigator.languages||[navigator.language]).map(s=>s.split("-")[0]).find(s=>s in localeNames)||"en";
const words=new Map();
function addWords(rows) {
  for (const line of rows.trim().split("\n")) {
    const [en,ko,zh,es]=line.split("|");
    words.set(en,{en,ko,zh,es});
  }
}
function t(key,fields={}) {
  const value=words.get(key)?.[uiLang]??key;
  return typeof value==="string" ? value.replace(/\{(\w+)\}/g,(all,k)=>fields[k]??all) : value;
}
addWords(`
Scenes|장면|场景|Escenas
Notebook|표현 노트|随身笔记|Cuaderno
Field notes|곁노트|旁注|Notas al margen
Quiet corrections|문법 메모|语法小记|Apuntes de gramática
A way to begin|첫마디|试着接一句|Para romper el hielo
Reading|읽는 법|读音|Lectura
Try this line|이 표현으로 답하기|用这句接话|Probar esta frase
Explore Japan|일본 둘러보기|漫游日本|Explora Japón
Scene library|다른 장소로|场景集|Lugares por descubrir
All|전체|全部|Todo
Everyday|일상|日常|Vida diaria
Out & about|나들이|出门走走|De paseo
After hours|저녁 시간|闲暇时光|Tiempo libre
Here now|현재 장면|当前场景|Estás aquí
Easy|초급|入门|Fácil
Intermediate|중급|中级|Intermedio
Stretch|도전|挑战|Desafío
Adaptive|자동 조절|自动适应|Adaptativo
Beginner|초급|初级|Principiante
Advanced|고급|高级|Avanzado
Guided preview|가이드 미리보기|引导式预览|Vista previa guiada
Cove studio|Cove에서 연습 중|在 Cove 中练习|Práctica en Cove
Your Japanese reply|일본어로 답하기|用日语接话|Tu respuesta en japonés
Say something to {name}…|{name}에게 한마디…|和 {name} 说点什么……|Dile algo a {name}…
Speak|말하기|开口说|Hablar
Speak to {name}|{name}에게 말하기|与 {name} 说话|Hablar con {name}
Pause mic|마이크 끄기|暂停麦克风|Pausar micro
Send reply|답변 보내기|发送回复|Enviar respuesta
Finish turn|여기까지 말하기|说完了|Terminar turno
Cancel|취소|取消|Cancelar
Stop audio|재생 중지|停止朗读|Detener audio
You|나|我|Tú
Navigation|메인 메뉴|导航|Navegación
Interface language|화면 언어|界面语言|Idioma de la interfaz
Model and voice settings|모델 및 음성 설정|模型与声音设置|Ajustes de modelo y voz
Scene direction and artwork|장면 설정과 그림|场景设定与配图|Dirección de escena e imagen
Conversation transcript|대화 기록|对话记录|Historial de conversación
Filter scenes|장면 필터|筛选场景|Filtrar escenas
Quiet grammar coaching|조용한 문법 코칭|静默语法辅导|Ayuda gramatical discreta
Show opening translation|첫마디 번역 보기|查看开场白释义|Ver traducción del saludo
Listen to this line|이 대사 듣기|听这句日语|Escuchar esta frase
Save starter to notebook|첫마디를 노트에 저장|收藏开场表达|Guardar frase en el cuaderno
Remove starter from notebook|노트에서 첫마디 삭제|取消收藏开场表达|Quitar frase del cuaderno
Close|닫기|关闭|Cerrar
Saved ✓|저장됨 ✓|已收藏 ✓|Guardado ✓
Save correction|교정 저장|收藏纠正|Guardar corrección
Coaching is paused.|문법 코칭을 쉬고 있어요.|语法辅导已暂停。|La ayuda está en pausa.
In Cove, grammar notes appear here as you talk.|Cove에서는 대화하면서 이곳에서 문법 메모를 볼 수 있어요.|在 Cove 中对话时，语法建议会出现在这里。|En Cove verás aquí las notas mientras hablas.
Small grammar fixes appear here as you talk.|대화를 나누면 다듬을 표현이 여기에 나타나요.|聊到需要调整的表达时，建议会出现在这里。|Aquí aparecerán pequeños ajustes mientras conversas.
Saved to your notebook.|노트에 저장했어요.|已存入随身笔记。|Guardado en tu cuaderno.
Removed from your notebook.|노트에서 지웠어요.|已从随身笔记移除。|Se ha quitado de tu cuaderno.
Could not update your notebook. Please try again.|노트를 갱신하지 못했어요. 다시 시도해 주세요.|笔记未能更新，请重试。|No se pudo actualizar el cuaderno. Inténtalo de nuevo.
Model and voice|모델과 음성|模型与声音|Modelo y voz
Dialogue model|대화 모델|对话模型|Modelo de diálogo
Reading voice|낭독 음성|日语音色|Voz de lectura
Speaking speed|말하기 속도|语速|Velocidad de voz
Japanese level|일본어 수준|日语水平|Nivel de japonés
Cove default|Cove 기본값|Cove 默认|Predeterminado de Cove
On-device only|기기 내 모델만|仅用本机模型|Solo en el dispositivo
Cove Japanese voice|Cove 일본어 음성|Cove 日语音色|Voz japonesa de Cove
Device Japanese voice|기기 일본어 음성|系统日语音色|Voz japonesa del sistema
Unhurried 0.8×|천천히 0.8×|慢速 0.8×|Despacio 0.8×
Natural 1×|보통 1×|自然 1×|Natural 1×
Brisk 1.15×|빠르게 1.15×|轻快 1.15×|Ágil 1.15×
Preferences saved.|설정을 저장했어요.|设置已保存。|Preferencias guardadas.
Could not save this preference.|설정을 저장하지 못했어요.|设置未能保存。|No se pudo guardar la preferencia.
Open the installed app to choose your Cove model and Japanese voice. This preview uses short scripted replies.|설치한 앱에서 Cove 모델과 일본어 음성을 선택하세요. 미리보기는 짧은 대본으로 진행해요.|在已安装的应用里选择 Cove 模型和日语音色。预览使用简短的预设对白。|Abre la app instalada para elegir el modelo de Cove y la voz japonesa. La vista previa usa diálogos breves preparados.
To choose a specific language model, speech model and voice, add a role in Cove’s App settings, then select it here.|Cove 앱 설정에서 역할을 추가해 언어 모델과 음성 모델, 목소리를 지정한 뒤 여기에서 선택하세요.|在 Cove 的应用设置中添加角色并绑定对话模型、语音模型和音色，然后在这里选用。|Añade un rol en los ajustes de la app de Cove, asígnale modelo de idioma, modelo de voz y voz, y selecciónalo aquí.
Turn off automatic reading|자동 낭독 끄기|关闭自动朗读|Desactivar lectura automática
Could not change automatic reading.|자동 낭독 설정을 바꾸지 못했어요.|未能更改自动朗读设置。|No se pudo cambiar la lectura automática.
Your notebook|나의 표현 노트|我的随身笔记|Tu cuaderno
Your first page|첫 페이지|第一页|Tu primera página
Save a conversation starter or a correction. You can revisit it here, with the scene it came from.|첫마디나 문법 교정을 저장하면 원래 장면과 함께 다시 볼 수 있어요.|把开场表达或语法纠正收藏起来，下次可以从这里回到当时的场景。|Guarda una frase o una corrección para volver a ella junto con su escena.
Revisit|다시 보기|回到场景|Volver a la escena
Load earlier turns|이전 대화 보기|载入更早的对话|Cargar turnos anteriores
Retry earlier turns|다시 불러오기|重新载入|Intentar de nuevo
English character prompt|인물 설정 영어 프롬프트|英文人物对话提示词|Instrucciones del personaje en inglés
English art prompt|그림 영어 프롬프트|英文绘图提示词|Instrucciones de imagen en inglés
Image style|그림 스타일|画面风格|Estilo de imagen
Painted illustration|손그림 일러스트|手绘插画|Ilustración pintada
Pixel art|픽셀 아트|像素画|Arte píxel
Generate new scene art|새 장면 그림 생성|生成新的场景画面|Generar otra imagen
Use original art|원본 그림 사용|恢复预置画面|Usar imagen original
Open the installed app and enable Image generation in Cove to render this scene.|설치한 앱을 열고 Cove에서 이미지 생성을 허용하세요.|打开安装版并在 Cove 中允许图像生成，即可为这个场景绘图。|Abre la app instalada y activa la generación de imágenes en Cove.
Choose an image model in Cove and review the result.|Cove에서 이미지 모델을 선택하고 결과를 확인하세요.|在 Cove 中选择图像模型并查看结果。|Elige un modelo de imagen en Cove y revisa el resultado.
Generation cancelled.|생성을 취소했어요.|已取消生成。|Generación cancelada.
New scene art saved.|새 장면 그림을 저장했어요.|新的场景画面已保存。|Nueva imagen guardada.
Original art restored.|원래 그림으로 돌아왔어요.|已恢复预置画面。|Imagen original restaurada.
Could not restore original art.|원래 그림을 복원하지 못했어요.|未能恢复预置画面。|No se pudo restaurar la imagen original.
Could not save new artwork. Check the image grant and installed model in Cove.|그림을 저장하지 못했어요. Cove의 이미지 권한과 모델을 확인하세요.|新画面未能保存。请检查 Cove 图像权限和已安装的模型。|No se pudo guardar la imagen. Revisa el permiso y el modelo instalado en Cove.
Voice in Cove|Cove 음성 대화|在 Cove 中开口说|Voz en Cove
Voice unavailable|음성을 사용할 수 없어요|语音暂不可用|Voz no disponible
Open the installed app to speak with {name}. You can type a reply here.|설치한 앱에서 {name}와 음성으로 대화하세요. 여기서는 글로 답할 수 있어요.|打开安装版就能和 {name} 开口聊天。在这里也可以打字接话。|Abre la app instalada para hablar con {name}. Aquí puedes responder por escrito.
Check microphone access, the app’s speech permissions and the installed Japanese voice and transcription models.|마이크 접근 권한, 앱의 음성 권한, 설치한 일본어 음성 및 받아쓰기 모델을 확인하세요.|请检查麦克风权限、应用语音权限，以及已安装的日语朗读和转写模型。|Revisa el acceso al micrófono, los permisos de voz y los modelos de voz y transcripción japoneses.
Type a reply|글로 답하기|打字接话|Escribir una respuesta
{name} is thinking…|{name}의 답을 기다리는 중…|{name} 正在想怎么回答……|{name} está pensando…
{name} is speaking…|{name}의 이야기…|{name} 正在说话……|{name} está hablando…
Listening for your Japanese…|일본어로 말해 주세요…|我在听，用日语说吧……|Te escucho. Habla en japonés…
Listening…|듣고 있어요…|正在听……|Escuchando…
Finishing your turn…|잠시 기다리는 중…|正在等你说完……|Esperando a que termines…
Transcribing your Japanese…|일본어를 받아쓰는 중…|正在转写日语……|Transcribiendo tu japonés…
Opening the microphone…|마이크를 여는 중…|正在打开麦克风……|Abriendo el micrófono…
Mic paused.|마이크를 껐어요.|麦克风已暂停。|Micrófono en pausa.
Mic paused after a quiet moment.|조용해져서 마이크를 껐어요.|安静了一会儿，麦克风已暂停。|El micrófono se ha pausado tras un momento de silencio.
Voice paused. Your reply is saved.|음성을 일시 정지했어요. 대화는 저장됐어요.|语音已暂停，刚才的对话已保存。|Voz en pausa. Tu respuesta está guardada.
Microphone unavailable. Check microphone access.|마이크에 접근할 수 없어요. 권한을 확인하세요.|麦克风不可用，请检查访问权限。|Micrófono no disponible. Revisa los permisos.
Choose an installed speech recognition model in Cove.|Cove에서 설치된 음성 인식 모델을 선택하세요.|请在 Cove 中选择已安装的语音识别模型。|Elige un modelo de reconocimiento de voz instalado en Cove.
Could not hear a clear Japanese phrase. Try again.|일본어를 정확히 듣지 못했어요. 다시 말해 주세요.|这句日语没有听清，请再试一次。|No se entendió la frase. Inténtalo otra vez.
Voice interrupted. Check your microphone, model and Japanese voice in Cove.|음성이 끊겼어요. 마이크와 Cove의 일본어 모델 및 음성을 확인하세요.|语音中断了，请检查麦克风和 Cove 的对话模型、日语音色。|Voz interrumpida. Comprueba el micrófono, el modelo y la voz en Cove.
Long turn captured. Edit it to 350 characters and send it.|긴 답변을 받았어요. 350자 이내로 줄여서 보내세요.|已记录这段较长的发言，请编辑到 350 字以内再发送。|Turno largo capturado. Redúcelo a 350 caracteres antes de enviarlo.
Reading aloud…|읽는 중…|正在朗读……|Leyendo en voz alta…
Opening Japanese audio…|일본어 음성을 준비 중…|正在准备日语朗读……|Preparando el audio en japonés…
Reading cancelled.|낭독을 취소했어요.|已取消朗读。|Lectura cancelada.
A Japanese device voice is unavailable in this preview.|이 미리보기에서 기기의 일본어 음성을 사용할 수 없어요.|此预览中没有可用的系统日语音色。|La voz japonesa del sistema no está disponible en esta vista previa.
Check your Japanese voice in Cove’s App settings.|Cove 앱 설정에서 일본어 음성을 확인하세요.|请在 Cove 应用设置中检查日语音色。|Revisa la voz japonesa en los ajustes de la app de Cove.
Could not stop playback.|재생을 멈추지 못했어요.|未能停止播放。|No se pudo detener la reproducción.
Could not play Japanese audio. Check the selected voice in Cove.|일본어 음성을 재생하지 못했어요. Cove의 음성을 확인하세요.|未能播放日语音频，请检查 Cove 中选择的音色。|No se pudo reproducir el audio. Revisa la voz en Cove.
Recording stopped.|녹음을 멈췄어요.|录音已停止。|Grabación detenida.
Could not save coaching preferences.|코칭 설정을 저장하지 못했어요.|未能保存辅导设置。|No se pudieron guardar los ajustes de ayuda.
This preview session could not be saved on this device.|이 기기에 미리보기 기록을 저장하지 못했어요.|此设备未能保存本次预览记录。|No se pudo guardar esta sesión de vista previa.
Could not open this scene. Try again.|장면을 열지 못했어요. 다시 시도하세요.|场景未能打开，请重试。|No se pudo abrir la escena. Inténtalo de nuevo.
The studio could not open its local data. Reopen this app in Cove.|로컬 데이터를 열 수 없어요. Cove에서 앱을 다시 열어 주세요.|未能打开本地数据，请在 Cove 中重新打开应用。|No se pudieron abrir los datos locales. Vuelve a abrir la app en Cove.
Could not finish this reply. Check your model and permissions in Cove, then try again.|답을 완성하지 못했어요. Cove의 모델과 권한을 확인한 뒤 다시 시도하세요.|回复未能完成。请检查 Cove 模型与权限后重试。|No se pudo completar la respuesta. Revisa el modelo y los permisos en Cove.
The model did not return Japanese dialogue. Try again or choose a different model in settings.|모델이 일본어 대사를 보내지 않았어요. 다시 시도하거나 설정에서 다른 모델을 선택하세요.|模型未返回日语对白，请重试或在设置中更换模型。|El modelo no devolvió diálogo en japonés. Reintenta o cambia el modelo en ajustes.
On-device generation is unavailable. Check your Cove settings.|기기 내 생성을 사용할 수 없어요. Cove 설정을 확인하세요.|本机生成暂不可用，请检查 Cove 设置。|La generación local no está disponible. Revisa los ajustes de Cove.
This dialogue role is unavailable. Choose a role in settings.|이 대화 역할을 사용할 수 없어요. 설정에서 역할을 선택하세요.|这个对话角色暂不可用，请在设置中重新选择。|Este rol de diálogo no está disponible. Elige otro en los ajustes.
This scene changed in another view. Read the latest line and try again.|다른 창에서 장면이 바뀌었어요. 최근 대사를 보고 다시 답해 주세요.|此场景已在其他窗口更新，请看最新对白后重试。|La escena cambió en otra ventana. Lee la última frase e inténtalo de nuevo.
Reply cancelled. Your draft is still here.|답변을 취소했어요. 작성한 내용은 남아 있어요.|回复已取消，草稿还在。|Respuesta cancelada. El borrador sigue aquí.
This guided scene is complete. Explore another scene or continue freely in Cove.|이 미리보기는 끝났어요. 다른 장면을 보거나 Cove에서 자유롭게 대화하세요.|这个预览场景已结束，可以探索其他场景或在 Cove 中自由交谈。|La escena guiada ha terminado. Explora otra o sigue conversando en Cove.
Scripted preview · {n} / {total}|미리보기 대화 · {n} / {total}|预设对白 · {n} / {total}|Vista previa guiada · {n} / {total}
`);

// Each line follows the scene order and supplies title, role, place, premise,
// opening translation, and starter translation. Japanese dialogue stays intact.
const sceneCopy={
  ko:`
비 내리는 찻집|찻집 주인|도쿄 진보초|단골이 제목 없는 음반을 두고 갔어요. 하루는 이 곡에 어울리는 커피 이름을 찾고 있어요.|어서 와. 비는 괜찮았어? 오늘은 어떤 커피가 마시고 싶어?|오늘의 추천 메뉴는 뭔가요?
한밤의 편의점|야간 점원|도쿄 나카노|내일 진열대에 남을 신상 과자는 단 하나. 유이가 당신에게 결정을 맡겨요.|안녕하세요. 새 과자가 두 가지예요. 단맛과 매운맛 중 어느 쪽을 좋아하세요?|매운 쪽을 먹어 보고 싶어요.
바닷가의 막차|역무원|가나가와 가마쿠라|한 열차는 곧장 집으로, 다른 열차는 달빛 비치는 해안으로 가요.|안녕하세요. 다음은 바닷가를 달리는 열차예요. 어디까지 가세요?|바다가 보이는 자리는 어느 쪽인가요?
책갈피 속 엽서|헌책방 주인|도쿄 간다|헌 소설에서 엽서가 떨어져요. 주소 대신 그림이 그려져 있어요.|어머, 책에서 엽서가 나왔네. 어디 풍경 같아요?|이 다리가 낯익어요.
B면의 밤|음반 선곡가|도쿄 시모키타자와|아직 한마디도 나누지 않은 두 손님을 위해 오늘 밤 마지막 음반을 골라 주세요.|마지막 한 장, 골라 줄래? 오늘 밤은 어떤 기분이야?|조금 더 조용한 곡이 있나요?
강변 자전거 샛길|자전거 정비사|교토 데마치야나기|자전거에 펑크가 났어요. 정비사가 그려 준 샛길 지도로 오후가 달라질지도 몰라요.|아, 타이어 바람이 빠졌네. 오늘 어디까지 갈 예정이야?|강을 따라 달리고 싶어요.
비뚤어진 찻사발|도예가|도치기 마시코|가마에서 나온 사발 두 개. 삐뚤어진 쪽이 오히려 손에 꼭 맞아요.|이 둘을 들어 봐. 어느 쪽이 손에 잘 맞아?|이쪽이 더 잡기 편해요.
붉은 등불 아래|축제 노점 요리사|아오모리시|등불이 켜졌어요. 오늘 밤만 파는 간식에 이름을 지어 주세요.|갓 구웠어! 축제 한정 맛인데 한 입 어때?|무엇이 들어 있나요?
안개 속 나룻배|섬 사진가|히로시마 오노미치|배는 늦고, 사진가의 필름은 딱 한 장 남았어요.|한 장밖에 못 찍어. 배와 등대 중 너라면 어느 쪽을 찍겠어?|안개가 걷힐 때까지 기다려 볼까요?
마감 전 라멘 한 그릇|라멘 요리사|후쿠오카 하카타|마지막 한 그릇은 비밀 레시피예요. 요리사가 솔직한 평을 기다려요.|딱 한 그릇 남았어. 면은 얼마나 단단하게 할까?|면은 단단하게 부탁해요.
옥상 천문대|아마추어 천문가|나가노 마쓰모토|옥상 모임의 별자리가 사라졌어요. 새로운 별자리를 만들어 길을 찾아보세요.|별자리를 그린 지도를 깜빡했어. 저 별 셋은 무슨 모양 같아?|제 눈에는 작은 배처럼 보여요.
벚꽃 아래 바뀐 도시락|단골 꽃놀이객|아오모리 히로사키|똑같이 생긴 도시락 두 개. 누군가의 단골 반찬이 보이지 않아요.|어, 도시락통이 똑같네요. 그쪽엔 뭐가 들었어요?|달걀말이가 들어 있어요.
`,
  zh:`
雨天的喫茶店|咖啡店老板|东京 · 神保町|熟客留下一张没有标题的唱片。Haru 想给配着它喝的咖啡起个名字。|欢迎进来。没被雨淋着吧？今天想喝什么样的咖啡？|今天有什么推荐？
午夜便利店|夜班店员|东京 · 中野|明天的货架只能留下一种神秘零食。Yui 把决定权交给了你。|晚上好！今天有两种新零食。你喜欢甜的还是辣的？|我想试试辣的那款。
海边的末班车|站务员|神奈川 · 镰仓|一班车直接到家，另一班会驶过月光下的海岸。|晚上好。下班车沿着海边开。您要坐到哪里？|坐哪一侧能看见海？
书页间的明信片|旧书店老板|东京 · 神田|一张明信片从旧小说里滑落。地址栏里只有一幅画。|咦，这本书里掉出一张明信片。你觉得画的是哪儿？|我好像见过这座桥。
唱片的 B 面|选曲人|东京 · 下北泽|两位躲雨的陌生人还没说过话。为他们选今晚的最后一张唱片吧。|最后一张唱片，你来选好吗？你今晚是什么心情？|有再安静一点的曲子吗？
单车绕个弯|自行车修理师|京都 · 出町柳|车胎瘪了。修理师随手画的一条小路，也许能救回这个下午。|啊，轮胎漏气了。你今天本来打算骑到哪里？|我想沿着河边骑。
歪歪的茶碗|陶艺师|栃木 · 益子|两个茶碗刚刚出窑。那个略歪的，拿在手里反倒更舒服。|拿起这两个碗试试。哪个更贴手？|这个更好拿。
红灯笼亮起时|祭典摊主|青森市|灯笼亮了，摊主请你给只卖一晚的小吃起个名。|刚烤好的！祭典限定口味，尝一口吗？|里面放了什么？
雾里的渡船|海岛摄影师|广岛 · 尾道|渡船晚点了，摄影师的胶卷却只剩最后一张。|我只能再拍一张了。渡船和灯塔，你会拍哪个？|要不要等雾散了再拍？
打烊前的拉面|拉面师傅|福冈 · 博多|最后一碗藏着秘密配方。师傅在等一句真心话。|正好只剩一碗。你想要什么硬度的面？|面请煮硬一点。
天台的小小天文台|天文爱好者|长野 · 松本|观星小组忘了带星图。编一个自己的星座来认路吧。|我忘带星图了。那三颗星，在你看来像什么？|在我看来像一条小船。
樱花树下的便当|赏樱常客|青森 · 弘前|两只便当盒一模一样。有人发现，自己最爱的配菜不见了。|咦，我们的便当盒一样。你那盒里装着什么？|里面有玉子烧。
`,
  es:`
El café bajo la lluvia|Dueño del café|Jinbōchō, Tokio|Un cliente dejó un disco sin título. Haru busca un nombre para la mezcla de café que lo acompaña.|Pasa. ¿Te mojó la lluvia? ¿Qué café te apetece hoy?|¿Qué recomiendas hoy?
El konbini de medianoche|Dependienta de noche|Nakano, Tokio|Mañana solo quedará un aperitivo sorpresa en el estante. Yui te pide el voto decisivo.|¡Buenas noches! Tenemos dos aperitivos nuevos. ¿Prefieres dulce o picante?|Me gustaría probar el picante.
El último tren local|Empleado de estación|Kamakura, Kanagawa|Un tren va directo a casa. El otro recorre la costa a la luz de la luna.|Buenas noches. El próximo tren va por la costa. ¿Hasta dónde vas?|¿En qué lado se ve el mar?
Una postal entre páginas|Librera|Kanda, Tokio|De una novela de segunda mano cae una postal. En lugar de una dirección, lleva un dibujo.|Vaya, una postal dentro del libro. ¿De dónde crees que es este paisaje?|Este puente me resulta familiar.
La cara B de la noche|Selector de discos|Shimokitazawa, Tokio|Elige el último disco de la noche para dos desconocidos que aún no han hablado.|¿Eliges el último disco? ¿Cómo te sientes esta noche?|¿Tienes algo un poco más tranquilo?
Un desvío en bicicleta|Mecánica de bicicletas|Demachiyanagi, Kioto|Has pinchado. Un desvío dibujado por la mecánica podría salvarte la tarde.|Vaya, la rueda está desinflada. ¿Hasta dónde pensabas ir hoy?|Me gustaría pedalear junto al río.
El cuenco imperfecto|Ceramista|Mashiko, Tochigi|Salen dos cuencos del horno. El torcido se siente mejor en la mano.|Prueba a sostener estos dos. ¿Cuál se adapta mejor a tu mano?|Este se sujeta más fácilmente.
Bajo los faroles rojos|Cocinero del festival|Aomori, Aomori|Se encienden los faroles. Un cocinero busca nombre para un aperitivo de una sola noche.|¡Recién hecho! ¿Pruebas un bocado del sabor especial del festival?|¿Qué ingredientes lleva?
Un ferri entre la niebla|Fotógrafa isleña|Onomichi, Hiroshima|El ferri se retrasa. A una fotógrafa solo le queda una foto en el carrete.|Solo puedo hacer una foto más. ¿Fotografiarías el barco o el faro?|¿Esperamos a que se despeje la niebla?
El último ramen|Cocinera de ramen|Hakata, Fukuoka|El último cuenco lleva una receta secreta. La cocinera espera tu veredicto sincero.|Me queda justo un cuenco. ¿Cómo de firmes quieres los fideos?|Quisiera los fideos firmes, por favor.
Un observatorio en la azotea|Astrónomo aficionado|Matsumoto, Nagano|El club ha olvidado su carta estelar. Inventa una constelación para orientarte.|Me olvidé de la carta estelar. ¿Qué forma ves en aquellas tres estrellas?|A mí me parecen una barquita.
El pícnic de los cerezos|Asiduo del pícnic|Hirosaki, Aomori|Dos cajas de almuerzo idénticas. Alguien echa de menos su acompañamiento favorito.|Vaya, las cajas son iguales. ¿Qué hay en la tuya?|Lleva tortilla enrollada.
`};
for (const [lang,copy] of Object.entries(sceneCopy)) {
  copy.trim().split("\n").forEach((row,index)=>{
    const values=row.split("|"), scene=scenes[index];
    ["title","role","place","hook","gloss","meaning"].forEach((key,i)=>{
      const en=scene[key];if(!words.has(en))words.set(en,{en});words.get(en)[lang]=values[i];
    });
  });
}
function translateStatic() {
  document.documentElement.lang=uiLang;
  document.querySelectorAll("[data-i]").forEach(n=>{n.dataset.i ||= n.textContent;n.textContent=t(n.dataset.i)});
  document.querySelectorAll("[aria-label],[title]").forEach(n=>{
    for(const [attr,source] of [["aria-label","labelKey"],["title","titleKey"]]) {
      if(n.hasAttribute(attr)) {n.dataset[source] ||= n.getAttribute(attr);n.setAttribute(attr,t(n.dataset[source]))}
    }
  });
  document.getElementById("language").value=uiLang;
}

addWords(`
Your lines will appear here|여기에 내가 한 말이 표시돼요|你说的日语会出现在这里|Aquí aparecerán tus frases
Your line|내가 한 말|你的原话|Tu frase
Grammar|문법|语法|Gramática
Word choice|단어 선택|用词|Vocabulario
Analyze this line|이 문장 분석|分析这句话|Analizar esta frase
Saved|저장됨|已收藏|Guardado
Microphone paused|마이크 일시 정지|麦克风已暂停|Micrófono en pausa
`);
