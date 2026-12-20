// Translation columns follow the language picker. Document content is kept separately.
const languages = ["en", "zh", "ja", "ko", "es"];
const languageNames = ["English","\u7b80\u4f53\u4e2d\u6587","\u65e5\u672c\u8a9e","한국어","Español"];
const strings = {
  "Grid view": ["\u7f51\u683c\u89c6\u56fe","グリッド\u8868\u793a","격자 보기","Cuadrícula"],
  "List view": ["\u5217\u8868\u89c6\u56fe","リスト\u8868\u793a","목록 보기","Lista"],
  "Cove draft": ["Cove \u8349\u7a3f","Cove \u4e0b\u66f8き","Cove 초안","Borrador de Cove"],
  "Merge PDFs": ["\u5408\u5e76 PDF","PDF を\u7d50\u5408","PDF 병합","Unir PDF"],
  "Split PDF": ["\u62c6\u5206 PDF","PDF を\u5206\u5272","PDF 분할","Dividir PDF"],
  "Merge": ["\u5408\u5e76","\u7d50\u5408","병합","Unir"],
  "Split": ["\u62c6\u5206","\u5206\u5272","분할","Dividir"],
  "Search by name or number": ["\u641c\u7d22\u5de5\u5177\u540d\u79f0\u6216\u7f16\u53f7","ツール\u540dまたは\u756a\u53f7で\u691c\u7d22","도구 이름 또는 번호 검색","Buscar por nombre o número"],
  "No matching tools": ["\u6ca1\u6709\u5339\u914d\u7684\u5de5\u5177","\u8a72\u5f53するツールはありません","일치하는 도구가 없습니다","No se encontraron herramientas"],
  "Search all tools": ["\u641c\u7d22\u5168\u90e8\u5de5\u5177","すべてのツールを\u691c\u7d22","모든 도구 검색","Buscar en todas las herramientas"],
  "Try with sample pages": ["\u53ef\u7528\u793a\u4f8b\u9875\u4f53\u9a8c","サンプルで\u8a66せます","예시로 체험 가능","Probar con ejemplos"],
  "Jump to selection": ["\u67e5\u770b\u5df2\u9009\u9875\u9762","\u9078\u629e\u4e2dのページを\u78ba\u8a8d","선택한 페이지 보기","Revisar selección"],
  "Review hidden pages": ["\u6838\u5bf9\u9690\u85cf\u7684\u9009\u9875","\u975e\u8868\u793aの\u9078\u629eページを\u78ba\u8a8d","숨겨진 선택 페이지 확인","Revisar páginas ocultas"],
  "These selected pages are outside the current view.": ["\u4ee5\u4e0b\u9009\u9875\u4e0d\u5728\u5f53\u524d\u89c6\u56fe\u4e2d，\u8bf7\u786e\u8ba4\u662f\u5426\u4e00\u5e76\u5904\u7406。","\u6b21の\u9078\u629eページは\u73fe\u5728の\u8868\u793a\u7bc4\u56f2\u5916です。\u542bめるかどうかを\u78ba\u8a8dしてください。","다음 선택 페이지가 현재 화면에 없습니다. 포함할지 확인하세요.","Estas páginas seleccionadas están fuera de la vista actual. Decide si deseas incluirlas."],
  "Include all selected": ["\u5305\u542b\u6240\u6709\u9009\u9875","すべての\u9078\u629eを\u542bめる","선택 항목 모두 포함","Incluir toda la selección"],
  "Deselect hidden pages": ["\u53d6\u6d88\u9690\u85cf\u9875\u9009\u62e9","\u975e\u8868\u793a\u5206の\u9078\u629eを\u89e3\u9664","숨겨진 페이지 선택 해제","Desmarcar las ocultas"],
  "Page inserted": ["\u5df2\u63d2\u5165\u7a7a\u767d\u9875","\u7a7a\u767dページを\u633f\u5165しました","빈 페이지를 삽입했습니다","Página insertada"],
  "Pages moved": ["\u5df2\u8c03\u6574\u987a\u5e8f","\u9806\u5e8fを\u5909\u66f4しました","순서를 변경했습니다","Orden actualizado"],
  "Removed · {n}": ["\u5df2\u79fb\u9664 {n}","{n}を\u524a\u9664しました","{n} 제거됨","Se quitó la selección · {n}"],
  "Edit undone": ["\u5df2\u64a4\u9500","\u5143に\u623bしました","실행 취소됨","Cambio deshecho"],
  "Edit restored": ["\u5df2\u91cd\u505a","やり\u76f4しました","다시 실행됨","Cambio restaurado"],
  "Preview": ["\u9884\u89c8","プレビュー","미리보기","Vista previa"],
  "Zoom in": ["\u653e\u5927","\u62e1\u5927","확대","Ampliar"],
  "Fit page": ["\u9002\u5e94\u7a97\u53e3","\u5168\u4f53を\u8868\u793a","페이지 맞춤","Ajustar página"],
  "Browse pages": ["\u6d4f\u89c8\u9875\u9762","ページを\u79fb\u52d5","페이지 탐색","Recorrer páginas"],
  "Select visible pages": ["\u9009\u4e2d\u53ef\u89c1\u9875\u9762","\u8868\u793aページを\u9078\u629e","표시된 페이지 선택","Seleccionar páginas visibles"],
  "Clear search": ["\u6e05\u9664\u641c\u7d22","\u691c\u7d22をクリア","검색 지우기","Borrar búsqueda"],
  "Selection includes {n} hidden": ["\u542b {n} \u4e2a\u9690\u85cf\u9875","\u975e\u8868\u793a {n} \u4ef6を\u542bむ","숨김 {n}개 포함","Ocultas en la selección · {n}"],
  "Select pages to include": ["\u52fe\u9009\u8981\u4fdd\u7559\u7684\u9875\u9762","\u542bめるページを\u9078\u629e","포함할 페이지를 선택하세요","Elige las páginas que se incluirán"],
  "Use selection": ["\u5e94\u7528\u9009\u9875","\u9078\u629eを\u9069\u7528","선택 적용","Aplicar selección"],
  "Choose an output name": ["\u8f93\u51fa\u6587\u4ef6\u540d","\u51fa\u529bファイル\u540d","출력 파일 이름","Nombre de salida"],
  "Customize draft": ["\u7f16\u8f91\u8349\u7a3f","\u4e0b\u66f8きを\u7de8\u96c6","초안 편집","Editar borrador"],
  "Restore text": ["\u6062\u590d\u539f\u6587","\u539f\u6587に\u623bす","원문 복원","Restaurar texto"],
  "Draft text": ["\u8349\u7a3f\u5185\u5bb9","\u4e0b\u66f8きの\u5185\u5bb9","초안 내용","Texto del borrador"],
  "Draft is over 16 KiB. Shorten it before adding to Cove.": ["\u8349\u7a3f\u8d85\u8fc7 16 KiB，\u8bf7\u7cbe\u7b80\u5185\u5bb9\u540e\u518d\u52a0\u5165 Cove。","\u4e0b\u66f8きが 16 KiB を\u8d85えています。Cove に\u8ffd\u52a0する\u524dに\u77edくしてください。","초안이 16 KiB를 넘습니다. Cove에 추가하기 전에 줄이세요.","El borrador supera los 16 KiB. Acórtalo antes de añadirlo a Cove."],
  "Keep draft": ["\u4fdd\u7559\u8349\u7a3f","\u4e0b\u66f8きを\u4fdd\u6301","초안 유지","Conservar borrador"],
  "Select a starting position": ["\u9009\u62e9\u8d77\u59cb\u4f4d\u7f6e","\u958b\u59cb\u4f4d\u7f6eを\u9078\u629e","시작 위치 선택","Elige la posición inicial"],
  "Updated order": ["\u79fb\u52a8\u540e\u987a\u5e8f","\u79fb\u52d5\u5f8cの\u9806\u5e8f","변경된 순서","Nuevo orden"],
  "Numbered preview": ["\u9875\u7801\u9884\u89c8","ページ\u756a\u53f7のプレビュー","페이지 번호 미리보기","Vista con numeración"],
  "Start at": ["\u8d77\u59cb\u9875\u7801","\u958b\u59cb\u756a\u53f7","시작 번호","Empezar en"],
  "Placement": ["\u4f4d\u7f6e","\u914d\u7f6e","위치","Posición"],
  "Bottom right": ["\u53f3\u4e0b","\u53f3\u4e0b","오른쪽 아래","Abajo a la derecha"],
  "Bottom center": ["\u5e95\u90e8\u5c45\u4e2d","\u4e0b\u4e2d\u592e","아래 가운데","Abajo al centro"],
  "Bottom left": ["\u5de6\u4e0b","\u5de6\u4e0b","왼쪽 아래","Abajo a la izquierda"],
  "Skip cover": ["\u8df3\u8fc7\u5c01\u9762","\u8868\u7d19を\u9664く","표지 제외","Omitir portada"],
  "Remove numbering": ["\u79fb\u9664\u9875\u7801","ページ\u756a\u53f7を\u524a\u9664","번호 제거","Quitar numeración"],
  "Numbering updated": ["\u5df2\u66f4\u65b0\u9875\u7801","ページ\u756a\u53f7を\u66f4\u65b0しました","페이지 번호가 업데이트되었습니다","Numeración actualizada"],
  "Select the first result": ["\u6253\u5f00\u7b2c\u4e00\u4e2a\u7ed3\u679c","\u5148\u982dの\u7d50\u679cを\u958bく","첫 번째 결과 열기","Abrir el primer resultado"],
  "Show all results": ["\u67e5\u770b\u5168\u90e8\u7ed3\u679c","すべての\u7d50\u679cを\u8868\u793a","모든 결과 보기","Ver todos los resultados"],
  "Language": ["\u8bed\u8a00","\u8a00\u8a9e","언어","Idioma"],
  "Open sidebar": ["\u6253\u5f00\u4fa7\u680f","サイドバーを\u958bく","사이드바 열기","Abrir barra lateral"],
  "All tools": ["\u5168\u90e8\u5de5\u5177","すべてのツール","모든 도구","Todas las herramientas"],
  "Export": ["\u5bfc\u51fa","\u66f8き\u51faす","내보내기","Exportar"],
  "Workspace": ["\u5de5\u4f5c\u53f0","ワークスペース","작업 공간","Espacio de trabajo"],
  "All pages": ["\u5168\u90e8\u9875\u9762","すべてのページ","전체 페이지","Todas las páginas"],
  "Selected": ["\u5df2\u9009\u9875\u9762","\u9078\u629e\u4e2dのページ","선택한 페이지","Selección"],
  "Source files": ["\u6e90\u6587\u4ef6","\u5143のファイル","원본 파일","Archivos de origen"],
  "Sample": ["\u793a\u4f8b","サンプル","예시","Ejemplo"],
  "Tools": ["\u5de5\u5177","ツール","도구","Herramientas"],
  "Quick guide": ["\u5feb\u901f\u6307\u5357","\u4f7fい\u65b9","빠른 시작","Guía rápida"],
  "Find text in pages": ["\u641c\u7d22\u9875\u9762\u6587\u5b57","ページ\u5185の\u6587\u5b57を\u691c\u7d22","페이지에서 텍스트 찾기","Buscar en las páginas"],
  "Select all visible pages": ["\u5168\u9009\u5f53\u524d\u53ef\u89c1\u9875\u9762","\u8868\u793a\u4e2dのページをすべて\u9078\u629e","표시된 페이지 모두 선택","Seleccionar las páginas visibles"],
  "Select all": ["\u5168\u9009","すべて\u9078\u629e","모두 선택","Seleccionar todo"],
  "Select odd or even pages": ["\u9009\u62e9\u5947\u6570\u9875\u6216\u5076\u6570\u9875","\u5947\u6570・\u5076\u6570ページを\u9078\u629e","홀수 또는 짝수 페이지 선택","Seleccionar páginas pares o impares"],
  "Extract pages": ["\u63d0\u53d6\u9875\u9762","ページを\u62bd\u51fa","페이지 추출","Extraer páginas"],
  "Extract": ["\u63d0\u53d6","\u62bd\u51fa","추출","Extraer"],
  "Move to position": ["\u79fb\u52a8\u5230\u6307\u5b9a\u4f4d\u7f6e","\u4f4d\u7f6eを\u6307\u5b9aして\u79fb\u52d5","위치로 이동","Mover a una posición"],
  "Move": ["\u79fb\u52a8","\u79fb\u52d5","이동","Mover"],
  "Insert blank page": ["\u63d2\u5165\u7a7a\u767d\u9875","\u7a7a\u767dページを\u633f\u5165","빈 페이지 삽입","Insertar página en blanco"],
  "Insert blank": ["\u63d2\u5165\u7a7a\u767d\u9875","\u7a7a\u767dを\u633f\u5165","빈 페이지 추가","Insertar en blanco"],
  "Remove from workspace": ["\u4ece\u5de5\u4f5c\u53f0\u79fb\u9664","ワークスペースから\u524a\u9664","작업 공간에서 제거","Quitar del espacio de trabajo"],
  "Remove": ["\u79fb\u9664","\u524a\u9664","제거","Quitar"],
  "Undo": ["\u64a4\u9500","\u5143に\u623bす","실행 취소","Deshacer"],
  "Redo": ["\u91cd\u505a","やり\u76f4す","다시 실행","Rehacer"],
  "Show all pages": ["\u67e5\u770b\u5168\u90e8\u9875\u9762","すべてのページを\u8868\u793a","전체 페이지 보기","Ver todas las páginas"],
  "Close": ["\u5173\u95ed","\u9589じる","닫기","Cerrar"],
  "Blank page": ["\u7a7a\u767d\u9875","\u7a7a\u767dページ","빈 페이지","Página en blanco"],
  "Organize": ["\u9875\u9762\u6574\u7406","ページ\u6574\u7406","페이지 정리","Organizar"],
  "Convert & compress": ["\u8f6c\u6362\u4e0e\u538b\u7f29","\u5909\u63dbと\u5727\u7e2e","변환 및 압축","Convertir y comprimir"],
  "Edit & sign": ["\u7f16\u8f91\u4e0e\u7b7e\u7f72","\u7de8\u96c6と\u7f72\u540d","편집 및 서명","Editar y firmar"],
  "Read & ask": ["\u9605\u8bfb\u4e0e AI","\u95b2\u89a7と AI","읽기 및 AI","Lectura e IA"],
  "Privacy & properties": ["\u9690\u79c1\u4e0e\u5c5e\u6027","プライバシーと\u5c5e\u6027","개인정보 및 속성","Privacidad y atributos"],
  "p. {n}": ["\u7b2c {n} \u9875","{n} ページ","{n}쪽","pág. {n}"],
  "{n} page": ["{n} \u9875","{n} ページ","{n}페이지","{n} página"],
  "{n} pages": ["{n} \u9875","{n} ページ","{n}페이지","{n} páginas"],
  "Page {n}": ["\u7b2c {n} \u9875","{n} ページ\u76ee","{n}페이지","Página {n}"],
  "Preview page {n}": ["\u9884\u89c8\u7b2c {n} \u9875","{n} ページ\u76eeをプレビュー","{n}페이지 미리보기","Vista de la página {n}"],
  "Search results": ["\u641c\u7d22\u7ed3\u679c","\u691c\u7d22\u7d50\u679c","검색 결과","Resultados"],
  "{n} selected": ["\u5df2\u9009 {n} \u9875","{n} \u4ef6\u9078\u629e\u4e2d","{n}개 선택됨","Selección de {n}"],
  "{n} hidden": ["{n} \u9875\u672a\u663e\u793a","\u975e\u8868\u793a {n} \u4ef6","{n}개 숨김","Sin mostrar {n}"],
  "Drag to reorder  ·  Space to preview": ["\u62d6\u52a8\u6392\u5e8f  ·  \u7a7a\u683c\u952e\u9884\u89c8","ドラッグで\u4e26べ\u66ffえ  ·  スペースでプレビュー","드래그로 정렬  ·  스페이스바로 미리보기","Arrastra para ordenar  ·  Espacio para previsualizar"],
  "Selection carries across filters": ["\u5207\u6362\u7b5b\u9009\u6761\u4ef6\u4f1a\u4fdd\u7559\u9009\u9875","\u7d5eり\u8fbcみ\u5f8cも\u9078\u629eを\u7dad\u6301します","필터를 바꿔도 선택이 유지됩니다","La selección se conserva al filtrar"],
  "No pages selected": ["\u5c1a\u672a\u9009\u62e9\u9875\u9762","ページが\u9078\u629eされていません","선택한 페이지가 없습니다","No hay páginas seleccionadas"],
  "No pages here": ["\u6ca1\u6709\u5339\u914d\u7684\u9875\u9762","\u8a72\u5f53するページはありません","일치하는 페이지가 없습니다","No hay coincidencias"],
  "Choose pages in the grid to review them together.": ["\u4ece\u7f51\u683c\u4e2d\u9009\u53d6\u9875\u9762，\u5373\u53ef\u5728\u8fd9\u91cc\u96c6\u4e2d\u67e5\u770b。","\u4e00\u89a7でページを\u9078ぶと、ここでまとめて\u78ba\u8a8dできます。","목록에서 페이지를 선택하면 여기에서 모아 볼 수 있습니다.","Elige páginas en la cuadrícula para revisarlas juntas."],
  "Try another search or return to the full workspace.": ["\u8bf7\u66f4\u6362\u5173\u952e\u8bcd\u6216\u8fd4\u56de\u5168\u90e8\u9875\u9762。","\u691c\u7d22\u8a9eを\u5909えるか、\u4e00\u89a7に\u623bってください。","다른 검색어를 입력하거나 전체 페이지로 돌아가세요.","Prueba otra búsqueda o vuelve a todas las páginas."],
  "Previous": ["\u4e0a\u4e00\u9875","\u524dへ","이전","Anterior"],
  "Next": ["\u4e0b\u4e00\u9875","\u6b21へ","다음","Siguiente"],
  "Deselect": ["\u53d6\u6d88\u9009\u62e9","\u9078\u629eを\u89e3\u9664","선택 해제","Deseleccionar"],
  "Select": ["\u9009\u62e9","\u9078\u629e","선택","Seleccionar"],
  "Position {n}": ["\u4f4d\u7f6e {n}","\u4f4d\u7f6e {n}","위치 {n}","Posición {n}"],
  "All 34": ["\u5168\u90e8 34 \u9879","\u5168 34 \u4ef6","전체 34개","Las 34"],
  "Cancel": ["\u53d6\u6d88","キャンセル","취소","Cancelar"],
  "Replaces the selection across all files.": ["\u5c06\u66ff\u6362\u6240\u6709\u6587\u4ef6\u4e2d\u5df2\u9009\u7684\u9875\u9762。","\u5168ファイルの\u9078\u629eを\u7f6eき\u63dbえます。","모든 파일에서 기존 선택을 바꿉니다.","Se sustituirá la selección de todos los archivos."],
  "Odd ({n})": ["\u5947\u6570\u9875（{n}）","\u5947\u6570（{n}）","홀수({n})","Impares ({n})"],
  "Even ({n})": ["\u5076\u6570\u9875（{n}）","\u5076\u6570（{n}）","짝수({n})","Pares ({n})"],
  "After position {n}": ["\u63d2\u5165\u5230\u7b2c {n} \u9875\u540e","{n} ページ\u76eeの\u5f8cに\u633f\u5165","{n}페이지 뒤에 삽입","Después de la posición {n}"],
  "Cove returns reviewed text only. Confirm the source separately.": ["Cove \u4ec5\u8fd4\u56de\u6838\u5bf9\u8fc7\u7684\u6587\u5b57，\u9700\u53e6\u884c\u786e\u8ba4\u51fa\u5904。","Cove からは\u78ba\u8a8d\u6e08みのテキストのみが\u5c4aきます。\u51fa\u5178を\u5225\u9014\u78ba\u8a8dしてください。","Cove는 검토한 텍스트만 반환합니다. 출처를 따로 확인하세요.","Cove solo devuelve el texto revisado. Comprueba el origen por separado."],
  "Select pages in the grid first.": ["\u8bf7\u5148\u5728\u7f51\u683c\u4e2d\u9009\u62e9\u9875\u9762。","\u5148に\u4e00\u89a7でページを\u9078\u629eしてください。","먼저 목록에서 페이지를 선택하세요.","Primero selecciona páginas en la cuadrícula."],
  "Go to pages": ["\u524d\u5f80\u9009\u9875","ページ\u4e00\u89a7へ","페이지로 이동","Ir a las páginas"],
  "Selection": ["\u5df2\u9009\u8303\u56f4","\u9078\u629e\u7bc4\u56f2","선택 범위","Selección"],
  "Visible pages": ["\u53ef\u89c1\u9875\u9762","\u8868\u793a\u4e2dのページ","표시된 페이지","Páginas visibles"],
  "Includes hidden pages": ["\u5305\u542b\u672a\u663e\u793a\u7684\u9875\u9762","\u975e\u8868\u793aのページを\u542bむ","숨긴 페이지 포함","Incluye páginas ocultas"],
  "Leave at least one page outside this selection.": ["\u8bf7\u81f3\u5c11\u4fdd\u7559\u4e00\u9875\u4e0d\u9009。","\u5c11なくとも 1 ページは\u9078\u629eせずに\u6b8bしてください。","한 페이지 이상 선택하지 않고 남겨 두세요.","Deja al menos una página sin seleccionar."],
  "Remove {n}": ["\u79fb\u9664 {n}","{n}を\u524a\u9664","{n} 제거","Quitar {n}"],
  "First position after moving": ["\u79fb\u52a8\u540e\u7684\u8d77\u59cb\u4f4d\u7f6e","\u79fb\u52d5\u5148の\u5148\u982d\u4f4d\u7f6e","이동 후 시작 위치","Posición inicial tras mover"],
  "Move pages": ["\u79fb\u52a8\u9875\u9762","ページを\u79fb\u52d5","페이지 이동","Mover páginas"],
  "Review export": ["\u5bfc\u51fa\u9884\u89c8","\u66f8き\u51faしの\u78ba\u8a8d","내보내기 확인","Revisar exportación"],
  "Part {n}": ["\u7b2c {n} \u4efd","ファイル {n}","파일 {n}","Parte {n}"],
  "Pages per PDF": ["\u6bcf\u4efd PDF \u7684\u9875\u6570","PDF ごとのページ\u6570","PDF당 페이지 수","Páginas por PDF"],
  "These pages contain no text.": ["\u8fd9\u4e9b\u9875\u9762\u6ca1\u6709\u53ef\u63d0\u53d6\u7684\u6587\u5b57。","これらのページにテキストはありません。","이 페이지에는 텍스트가 없습니다.","Estas páginas no contienen texto."],
  "Done": ["\u5b8c\u6210","\u5b8c\u4e86","완료","Listo"],
  "New copy": ["\u65b0\u526f\u672c","\u65b0しいコピー","새 사본","Copia nueva"],
  "Outside the current view · {n}": ["\u5176\u4e2d\u672a\u663e\u793a\u7684\u9875\u9762 · {n}","\u8868\u793a\u7bc4\u56f2\u5916 · {n}","현재 화면 밖 · {n}","Fuera de la vista actual · {n}"],
  "Back to pages": ["\u8fd4\u56de\u9875\u9762","ページ\u4e00\u89a7に\u623bる","페이지로 돌아가기","Volver a las páginas"],
  "Inspect privacy tools": ["\u67e5\u770b\u9690\u79c1\u5de5\u5177","プライバシー\u8a2d\u5b9aを\u78ba\u8a8d","개인정보 도구 보기","Ver opciones de privacidad"],
  "Try PageSkiff": ["\u4f53\u9a8c PageSkiff","PageSkiff を\u8a66す","PageSkiff 체험하기","Prueba PageSkiff"],
  "Search for “harbor”, select all three results, then open Read & ask and choose 42 to check the original page references.": ["\u641c\u7d22“harbor”，\u5168\u9009\u4e09\u6761\u7ed3\u679c，\u6253\u5f00“\u9605\u8bfb\u4e0e AI”\u4e2d\u7684 42，\u6838\u5bf9\u539f\u59cb\u9875\u7801。","「harbor」で\u691c\u7d22し、3 \u4ef6すべてを\u9078\u629eします。「\u95b2\u89a7と AI」の 42 を\u958bいて\u5143のページ\u756a\u53f7を\u78ba\u8a8dしてください。","“harbor”를 검색하고 결과 3개를 모두 선택한 뒤 ‘읽기 및 AI’에서 42번을 열어 원본 페이지 번호를 확인하세요.","Busca «harbor», selecciona los tres resultados y abre la opción 42 de Lectura e IA para comprobar las páginas de origen."],
  "Search": ["\u641c\u7d22","\u691c\u7d22","검색","Buscar"],
  "Preview a focused page": ["\u9884\u89c8\u7126\u70b9\u9875\u9762","フォーカス\u4e2dのページを\u8868\u793a","현재 페이지 미리보기","Previsualizar página activa"],
  "Space": ["\u7a7a\u683c\u952e","スペース","스페이스바","Espacio"],
  "Select a range": ["\u8fde\u7eed\u9009\u9875","\u7bc4\u56f2\u9078\u629e","범위 선택","Seleccionar un intervalo"],
  "Shift + click": ["Shift + \u70b9\u51fb","Shift + クリック","Shift + 클릭","Mayús + clic"],
  "Undo / redo": ["\u64a4\u9500 / \u91cd\u505a","\u5143に\u623bす / やり\u76f4す","실행 취소 / 다시 실행","Deshacer / rehacer"],
  "Clear selection": ["\u53d6\u6d88\u5168\u90e8\u9009\u62e9","\u9078\u629eをすべて\u89e3\u9664","선택 모두 해제","Borrar selección"],
  "Got it": ["\u77e5\u9053\u4e86","\u9589じる","확인","Entendido"],
};

const toolStrings = {
  "01": [
    ["Merge PDFs","\u5408\u5e76 PDF","PDF を\u7d50\u5408","PDF 병합","Unir PDF"],
    ["Combine source files in their current workspace order. Review each source and its original page numbers.","\u6309\u5de5\u4f5c\u53f0\u4e2d\u7684\u5f53\u524d\u987a\u5e8f\u5408\u5e76，\u5bfc\u51fa\u524d\u53ef\u6838\u5bf9\u6765\u6e90\u548c\u539f\u9875\u7801。","\u4f5c\u696d\u4e2dの\u9806\u5e8fで\u7d50\u5408します。\u66f8き\u51faす\u524dに\u5143ファイルとページ\u756a\u53f7を\u78ba\u8a8dできます。","현재 순서대로 합칩니다. 내보내기 전에 출처와 원본 페이지 번호를 확인하세요.","Une los archivos en el orden actual y revisa el origen y la numeración de cada página."]
  ],
  "02": [
    ["Split PDF","\u62c6\u5206 PDF","PDF を\u5206\u5272","PDF 분할","Dividir PDF"],
    ["Set page breaks or choose a fixed interval. Each output has its own page list and filename.","\u6309\u6307\u5b9a\u4f4d\u7f6e\u6216\u56fa\u5b9a\u9875\u6570\u62c6\u5206，\u9010\u4efd\u6838\u5bf9\u9875\u6570\u548c\u6587\u4ef6\u540d。","\u533a\u5207り\u4f4d\u7f6eやページ\u6570を\u6307\u5b9aし、\u5206\u5272\u5f8cのページ\u6570とファイル\u540dを\u78ba\u8a8dします。","지정한 위치나 일정한 페이지 수로 나누고 각 파일의 페이지 수와 이름을 확인하세요.","Elige los cortes o un intervalo fijo. Revisa las páginas y el nombre de cada archivo."]
  ],
  "03": [
    ["Extract pages","\u63d0\u53d6\u9875\u9762","ページを\u62bd\u51fa","페이지 추출","Extraer páginas"],
    ["Create a separate PDF from the chosen pages. Keep the originals in place.","\u5c06\u9009\u4e2d\u7684\u9875\u9762\u53e6\u5b58\u4e3a PDF，\u539f\u6587\u6863\u4fdd\u6301\u4e0d\u53d8。","\u9078\u629eしたページを\u5225の PDF に\u4fdd\u5b58します。\u539f\u672cはそのまま\u6b8bります。","선택한 페이지를 별도 PDF로 저장합니다. 원본은 그대로 유지됩니다.","Crea otro PDF con las páginas elegidas y conserva los originales."]
  ],
  "04": [
    ["Remove pages","\u79fb\u9664\u9875\u9762","ページを\u524a\u9664","페이지 제거","Quitar páginas"],
    ["Remove pages from this copy. Undo restores their positions and original page numbers.","\u4ece\u5f53\u524d\u526f\u672c\u79fb\u9664\u9009\u9875。\u64a4\u9500\u53ef\u6062\u590d\u539f\u59cb\u4f4d\u7f6e\u548c\u9875\u7801。","このコピーからページを\u524a\u9664します。\u5143に\u623bすと\u4f4d\u7f6eとページ\u756a\u53f7も\u5fa9\u5143されます。","현재 사본에서 페이지를 제거합니다. 실행 취소로 위치와 원래 번호를 복원할 수 있습니다.","Quita páginas de la copia. Deshacer recupera las posiciones y los números de origen."]
  ],
  "05": [
    ["Reorder pages","\u9875\u9762\u6392\u5e8f","ページを\u4e26べ\u66ffえ","페이지 순서 변경","Reordenar páginas"],
    ["Drag thumbnails in All pages or choose a position. A group keeps its internal order.","\u5728“\u5168\u90e8\u9875\u9762”\u62d6\u52a8\u7f29\u7565\u56fe\u6216\u6307\u5b9a\u4f4d\u7f6e。\u591a\u9875\u79fb\u52a8\u4f1a\u4fdd\u7559\u76f8\u5bf9\u987a\u5e8f。","「すべてのページ」でドラッグするか\u4f4d\u7f6eを\u6307\u5b9aします。\u8907\u6570ページの\u9806\u5e8fは\u7dad\u6301されます。","전체 페이지에서 끌거나 위치를 지정하세요. 여러 페이지를 옮겨도 서로의 순서는 유지됩니다.","Arrastra miniaturas en Todas las páginas o elige una posición. El grupo conserva su orden."]
  ],
  "08": [
    ["Insert blank page","\u63d2\u5165\u7a7a\u767d\u9875","\u7a7a\u767dページを\u633f\u5165","빈 페이지 삽입","Insertar página en blanco"],
    ["Add a blank sheet after the last selected page. Match the size of the preceding sheet.","\u5728\u6700\u540e\u4e00\u4e2a\u9009\u4e2d\u9875\u4e4b\u540e\u63d2\u5165\u7a7a\u767d\u9875，\u5c3a\u5bf8\u6cbf\u7528\u524d\u4e00\u9875。","\u6700\u5f8cに\u4f4d\u7f6eする\u9078\u629eページの\u5f8cに、\u76f4\u524dと\u540cじサイズの\u7a7a\u767dページを\u633f\u5165します。","선택 범위 끝에 앞 페이지와 같은 크기의 빈 페이지를 넣습니다.","Añade una hoja del mismo tamaño que la anterior después de la última página seleccionada."]
  ],
  "09": [
    ["Odd or even pages","\u5947\u5076\u9875\u63d0\u53d6","\u5947\u6570・\u5076\u6570ページを\u62bd\u51fa","홀수·짝수 페이지 추출","Páginas pares o impares"],
    ["Select by current position in the full workspace, starting at 1. Recheck parity after reordering.","\u4ece 1 \u5f00\u59cb，\u6309\u5de5\u4f5c\u53f0\u5f53\u524d\u4f4d\u7f6e\u9009\u62e9\u5947\u6570\u9875\u6216\u5076\u6570\u9875。\u6392\u5e8f\u540e\u8bf7\u91cd\u65b0\u6838\u5bf9。","\u5168\u4f53の\u5148\u982dを 1 とし、\u73fe\u5728の\u4f4d\u7f6eで\u9078\u629eします。\u4e26べ\u66ffえ\u5f8cは\u518d\u78ba\u8a8dしてください。","현재 순서에서 1부터 세어 홀수 또는 짝수 페이지를 선택합니다. 정렬 후 다시 확인하세요.","Usa la posición actual desde 1. Comprueba de nuevo la paridad al reordenar."]
  ],
  "11": [
    ["Crop margins","\u88c1\u526a\u9875\u8fb9","\u4f59\u767dをトリミング","여백 자르기","Recortar márgenes"],
    ["Adjust the visible area on one page or a selection. Content outside the crop may remain in the PDF.","\u8c03\u6574\u5355\u9875\u6216\u591a\u9875\u7684\u53ef\u89c1\u533a\u57df。\u88ab\u88c1\u6389\u7684\u5185\u5bb9\u53ef\u80fd\u4ecd\u4fdd\u7559\u5728 PDF \u4e2d。","\u8868\u793a\u7bc4\u56f2を\u8abf\u6574します。\u5207り\u53d6った\u7bc4\u56f2の\u5185\u5bb9が PDF \u5185に\u6b8bることがあります。","선택한 페이지의 표시 영역을 조정합니다. 잘린 내용이 PDF에 남아 있을 수 있습니다.","Ajusta el área visible. El contenido fuera del recorte puede permanecer en el PDF."]
  ],
  "12": [
    ["Resize pages","\u7edf\u4e00\u9875\u9762\u5c3a\u5bf8","ページサイズを\u7d71\u4e00","페이지 크기 통일","Ajustar tamaño"],
    ["Fit each page proportionally inside A4, A3, Letter or a custom size. Preview margins before applying.","\u5c06\u9875\u9762\u7b49\u6bd4\u7f29\u653e\u81f3 A4、A3、Letter \u6216\u81ea\u5b9a\u4e49\u5c3a\u5bf8，\u9884\u89c8\u7559\u767d\u540e\u5e94\u7528。","A4、A3、レター、\u4efb\u610fのサイズに\u7e26\u6a2a\u6bd4を\u4fddって\u5408わせ、\u4f59\u767dを\u78ba\u8a8dします。","비율을 유지하면서 A4, A3, Letter 또는 사용자 지정 크기에 맞추고 여백을 확인하세요.","Ajusta a A4, A3, Carta o un tamaño propio sin deformar la página. Revisa los márgenes."]
  ],
  "14": [
    ["Compress PDF","\u538b\u7f29 PDF","PDF を\u5727\u7e2e","PDF 압축","Comprimir PDF"],
    ["Compare the original with a trial at High quality, Balanced or Small. Keep the original when the trial is larger.","\u9009\u62e9\u9ad8\u6e05、\u5747\u8861\u6216\u5c0f\u4f53\u79ef，\u6bd4\u8f83\u8bd5\u538b\u7ed3\u679c。\u5982\u679c\u6587\u4ef6\u53d8\u5927\u5219\u4fdd\u7559\u539f\u7248。","\u9ad8\u753b\u8cea、\u6a19\u6e96、\u6700\u5c0fから\u9078び、\u8a66しに\u5727\u7e2eします。\u5bb9\u91cfが\u5897えた\u5834\u5408は\u5143のファイルを\u6b8bします。","고화질, 균형, 최소 용량으로 시험 압축합니다. 결과가 더 크면 원본을 유지합니다.","Compara alta calidad, equilibrio o tamaño mínimo. Conserva el original si la copia ocupa más."]
  ],
  "15": [
    ["PDF to images","PDF \u8f6c\u56fe\u7247","PDF を\u753b\u50cfに\u5909\u63db","PDF를 이미지로","PDF a imágenes"],
    ["Render each page as PNG or JPEG at the chosen resolution. Review output count and dimensions.","\u6309\u6240\u9009\u5206\u8fa8\u7387\u5c06\u6bcf\u9875\u5bfc\u51fa\u4e3a PNG \u6216 JPEG，\u9884\u89c8\u6570\u91cf\u548c\u50cf\u7d20\u5c3a\u5bf8。","\u89e3\u50cf\u5ea6を\u9078び、\u5404ページを PNG または JPEG で\u66f8き\u51faします。\u679a\u6570と\u5bf8\u6cd5を\u78ba\u8a8dできます。","해상도를 정해 페이지별로 PNG나 JPEG를 만듭니다. 개수와 픽셀 크기를 확인하세요.","Genera un PNG o JPEG por página. Comprueba la cantidad de imágenes y sus dimensiones."]
  ],
  "16": [
    ["Images to PDF","\u56fe\u7247\u8f6c PDF","\u753b\u50cfを PDF に\u5909\u63db","이미지를 PDF로","Imágenes a PDF"],
    ["Choose JPEG or PNG files, arrange them and fit each image to a sheet. Preview orientation and margins.","\u9009\u62e9 JPEG \u6216 PNG，\u62d6\u52a8\u6392\u5e8f，\u6838\u5bf9\u6bcf\u9875\u7684\u65b9\u5411\u548c\u7559\u767d。","JPEG や PNG を\u9078び、\u9806\u756a、\u5411き、\u4f59\u767dを\u78ba\u8a8dします。","JPEG 또는 PNG를 선택하고 순서를 정한 뒤 방향과 여백을 확인하세요.","Ordena imágenes JPEG o PNG y revisa la orientación y los márgenes de cada hoja."]
  ],
  "17": [
    ["PDF to text","PDF \u8f6c\u6587\u672c","テキストを\u62bd\u51fa","텍스트 추출","PDF a texto"],
    ["Read embedded text in workspace order. Review line breaks and original page labels before saving a text file.","\u6309\u9875\u9762\u987a\u5e8f\u63d0\u53d6\u6587\u5b57，\u6821\u5bf9\u6362\u884c\u548c\u539f\u9875\u7801\u540e\u4fdd\u5b58\u4e3a\u6587\u672c\u6587\u4ef6。","ページ\u9806にテキストを\u62bd\u51faします。\u6539\u884cと\u5143のページ\u756a\u53f7を\u78ba\u8a8dして\u4fdd\u5b58します。","페이지 순서대로 추출합니다. 줄 바꿈과 출처를 확인하고 텍스트로 저장하세요.","Extrae el texto en orden y revisa los saltos de línea y las referencias antes de guardarlo."]
  ],
  "18": [
    ["PDF to Markdown","PDF \u8f6c Markdown","Markdown に\u5909\u63db","Markdown 변환","PDF a Markdown"],
    ["Propose headings and lists from page layout. Check the editable Markdown before saving.","\u6839\u636e\u7248\u9762\u63a8\u6d4b\u6807\u9898\u548c\u5217\u8868，\u6821\u5bf9\u540e\u53e6\u5b58\u4e3a Markdown。","レイアウトから\u898b\u51faしとリストを\u63a8\u5b9aします。\u5185\u5bb9を\u78ba\u8a8dして Markdown で\u4fdd\u5b58します。","레이아웃에서 제목과 목록을 추정합니다. 내용을 확인한 뒤 Markdown으로 저장하세요.","Revisa los títulos y las listas inferidos a partir del diseño antes de guardar el Markdown."]
  ],
  "19": [
    ["Extract images","\u63d0\u53d6\u5185\u5d4c\u56fe\u7247","\u57cbめ\u8fbcみ\u753b\u50cfを\u62bd\u51fa","내장 이미지 추출","Extraer imágenes"],
    ["List supported image objects with their source pages and pixel dimensions. Vector drawings may have no embedded images.","\u67e5\u770b\u53ef\u63d0\u53d6\u7684\u56fe\u7247、\u539f\u9875\u7801\u53ca\u50cf\u7d20\u5c3a\u5bf8。\u77e2\u91cf\u7ed8\u56fe\u53ef\u80fd\u6ca1\u6709\u5185\u5d4c\u56fe\u7247。","\u62bd\u51fa\u53ef\u80fdな\u753b\u50cfのページ\u756a\u53f7と\u5bf8\u6cd5を\u78ba\u8a8dします。ベクター\u56f3には\u57cbめ\u8fbcみ\u753b\u50cfがない\u5834\u5408があります。","원본 페이지와 픽셀 크기를 확인합니다. 벡터 그림에는 내장 이미지가 없을 수 있습니다.","Revisa el origen y las dimensiones de las imágenes. Un dibujo vectorial puede no contener imágenes incrustadas."]
  ],
  "20": [
    ["Tables to CSV","\u63d0\u53d6\u8868\u683c\u4e3a CSV","\u8868を CSV に\u5909\u63db","표를 CSV로","Tablas a CSV"],
    ["Pick a table and check its rows and columns. Resolve uncertain cells before saving a spreadsheet-safe CSV.","\u9009\u53d6\u8868\u683c，\u68c0\u67e5\u884c\u5217\u5e76\u786e\u8ba4\u53ef\u7591\u5355\u5143\u683c，\u518d\u4fdd\u5b58\u4e3a CSV。","\u8868を\u9078び、\u884cと\u5217を\u78ba\u8a8dします。\u66d6\u6627なセルを\u4fee\u6b63して CSV で\u4fdd\u5b58します。","표의 행과 열을 검토하고 불확실한 셀을 확인한 후 CSV로 저장하세요.","Selecciona una tabla, revisa las filas y columnas y corrige las celdas dudosas antes de guardar el CSV."]
  ],
  "25": [
    ["Add text","\u6dfb\u52a0\u6587\u5b57","テキストを\u8ffd\u52a0","텍스트 추가","Añadir texto"],
    ["Place a new text box on the page. Set size, color and font. Existing PDF text stays intact.","\u65b0\u5efa\u6587\u672c\u6846，\u8c03\u6574\u5b57\u53f7、\u989c\u8272\u548c\u5b57\u4f53，\u4fdd\u7559\u539f\u6709\u6587\u5b57。","テキストボックスを\u8ffd\u52a0し、サイズ、\u8272、\u66f8\u4f53を\u8abf\u6574します。\u5143の\u6587\u5b57は\u6b8bります。","텍스트 상자를 추가하고 크기, 색상, 글꼴을 정합니다. 기존 글자는 유지됩니다.","Añade un cuadro de texto y ajusta el tamaño, el color y la fuente. Se conserva el texto original."]
  ],
  "26": [
    ["Add signature","\u624b\u5199\u7b7e\u540d","\u7f72\u540dを\u8ffd\u52a0","서명 추가","Añadir firma"],
    ["Draw a signature or choose an image. Adjust its position on this copy. This adds a visual mark only.","\u624b\u7ed8\u6216\u5bfc\u5165\u7b7e\u540d\u56fe\u7247\u540e\u5b9a\u4f4d。\u6b64\u64cd\u4f5c\u53ea\u6dfb\u52a0\u7b7e\u540d\u56fe\u6837，\u4e0d\u63d0\u4f9b\u6570\u5b57\u7b7e\u540d\u8ba4\u8bc1。","\u624b\u66f8きや\u753b\u50cfで\u7f72\u540dを\u914d\u7f6eします。\u898bた\u76eeのみの\u7f72\u540dで、\u96fb\u5b50\u8a3c\u660e\u66f8は\u4ed8きません。","직접 그리거나 이미지로 서명을 배치합니다. 서명 모양만 추가되며 디지털 인증은 제공하지 않습니다.","Dibuja una firma o coloca su imagen. Es una marca visual sin certificación digital."]
  ],
  "27": [
    ["Watermark","\u6dfb\u52a0\u6c34\u5370","\u900fかしを\u8ffd\u52a0","워터마크 추가","Marca de agua"],
    ["Position text or an image across the chosen pages. Adjust opacity, scale and angle.","\u5728\u9009\u4e2d\u9875\u9762\u653e\u7f6e\u6587\u5b57\u6216\u56fe\u7247\u6c34\u5370，\u8c03\u6574\u900f\u660e\u5ea6、\u7f29\u653e\u548c\u89d2\u5ea6。","\u9078\u629eしたページに\u6587\u5b57や\u753b\u50cfを\u91cdね、\u900f\u660e\u5ea6、サイズ、\u89d2\u5ea6を\u8abf\u6574します。","선택한 페이지에 글자나 이미지를 올리고 투명도, 크기, 각도를 조정하세요.","Coloca texto o una imagen en las páginas elegidas y ajusta la opacidad, la escala y el ángulo."]
  ],
  "28": [
    ["Page numbers","\u6dfb\u52a0\u9875\u7801","ページ\u756a\u53f7を\u8ffd\u52a0","페이지 번호 추가","Numerar páginas"],
    ["Choose corner, starting value and format. Number the final output after page edits.","\u9009\u62e9\u4f4d\u7f6e、\u8d77\u59cb\u6570\u5b57\u548c\u683c\u5f0f，\u6309\u6700\u7ec8\u8f93\u51fa\u987a\u5e8f\u7f16\u53f7。","\u4f4d\u7f6e、\u958b\u59cb\u756a\u53f7、\u66f8\u5f0fを\u9078び、\u6700\u7d42\u7684な\u9806\u5e8fで\u756a\u53f7を\u4ed8けます。","위치, 시작 번호, 형식을 선택하고 최종 출력 순서대로 번호를 매깁니다.","Elige la posición, el número inicial y el formato. Se usa el orden final de salida."]
  ],
  "29": [
    ["Header & footer","\u9875\u7709\u4e0e\u9875\u811a","ヘッダーとフッター","머리글 및 바닥글","Encabezado y pie"],
    ["Set left, center or right labels and preview overlap with page content and numbers.","\u8bbe\u7f6e\u5de6、\u4e2d、\u53f3\u4e09\u5904\u6587\u5b57，\u68c0\u67e5\u662f\u5426\u4e0e\u6b63\u6587\u548c\u9875\u7801\u91cd\u53e0。","\u5de6、\u4e2d\u592e、\u53f3に\u6587\u5b57を\u914d\u7f6eし、\u672c\u6587やページ\u756a\u53f7と\u91cdならないか\u78ba\u8a8dします。","왼쪽, 가운데, 오른쪽에 문구를 넣고 본문 및 페이지 번호와 겹치는지 확인하세요.","Alinea el texto a la izquierda, al centro o a la derecha y comprueba si se superpone a otros elementos."]
  ],
  "31": [
    ["Highlight & underline","\u9ad8\u4eae\u4e0e\u4e0b\u5212\u7ebf","ハイライトと\u4e0b\u7dda","강조 및 밑줄","Resaltar y subrayar"],
    ["Mark a selectable passage. Check the highlight against the original characters before exporting.","\u6807\u8bb0\u53ef\u9009\u6587\u5b57，\u5bfc\u51fa\u524d\u786e\u8ba4\u6807\u8bb0\u4e0e\u539f\u6587\u5bf9\u9f50。","\u9078\u629e\u53ef\u80fdなテキストをマークし、\u66f8き\u51faす\u524dに\u4f4d\u7f6eを\u78ba\u8a8dします。","선택 가능한 글자를 표시하고 내보내기 전에 원문과 맞는지 확인하세요.","Marca el texto seleccionable y comprueba la alineación antes de exportar."]
  ],
  "32": [
    ["Annotate","\u81ea\u7531\u6279\u6ce8","\u6ce8\u91c8を\u8ffd\u52a0","주석 추가","Anotar"],
    ["Add ink, arrows, rectangles or notes. Drawn shapes may leave underlying text readable.","\u6dfb\u52a0\u624b\u7ed8、\u7bad\u5934、\u77e9\u5f62\u6216\u4fbf\u7b7e。\u8986\u76d6\u56fe\u5f62\u4ecd\u53ef\u80fd\u8ba9\u4eba\u8bfb\u53d6\u4e0b\u65b9\u7684\u6587\u5b57。","\u624b\u66f8き、\u77e2\u5370、\u9577\u65b9\u5f62、メモを\u8ffd\u52a0します。\u56f3\u5f62で\u8986っても\u4e0bの\u6587\u5b57を\u8aadみ\u53d6れる\u5834\u5408があります。","그림, 화살표, 사각형, 메모를 추가하세요. 도형으로 가려도 아래 글자를 읽을 수 있습니다.","Añade trazos, flechas, rectángulos o notas. Un dibujo puede dejar accesible el texto subyacente."]
  ],
  "33": [
    ["Fill forms","\u586b\u5199\u8868\u5355","フォームに\u5165\u529b","양식 작성","Rellenar formularios"],
    ["Tab through supported PDF fields. Check the saved values and visible appearances. Unsupported form types stay read-only.","\u7528 Tab \u5207\u6362\u53ef\u586b\u5199\u5b57\u6bb5，\u6838\u5bf9\u4fdd\u5b58\u503c\u548c\u663e\u793a\u6548\u679c。\u4e0d\u652f\u6301\u7684\u8868\u5355\u4fdd\u6301\u53ea\u8bfb。","Tab で\u5165\u529b\u6b04を\u79fb\u52d5し、\u4fdd\u5b58\u5024と\u8868\u793aを\u78ba\u8a8dします。\u672a\u5bfe\u5fdcのフォームは\u8aadみ\u53d6り\u5c02\u7528です。","Tab으로 항목을 이동하며 값과 표시 상태를 확인하세요. 지원하지 않는 양식은 읽기 전용입니다.","Usa Tab para recorrer los campos. Comprueba el valor guardado y su aspecto. Los formularios incompatibles quedan en modo de lectura."]
  ],
  "37": [
    ["Search text","\u5168\u6587\u641c\u7d22","\u5168\u6587\u691c\u7d22","전체 검색","Buscar texto"],
    ["Search the active source or all pages. Select matches to inspect or export them.","\u5728\u5f53\u524d\u6765\u6e90\u6216\u5168\u90e8\u9875\u9762\u4e2d\u641c\u7d22\uff0c\u9009\u62e9\u5339\u914d\u9875\u540e\u9884\u89c8\u6216\u5bfc\u51fa\u3002","\u73fe\u5728\u306e\u30d5\u30a1\u30a4\u30eb\u307e\u305f\u306f\u5168\u30da\u30fc\u30b8\u3092\u691c\u7d22\u3057\u3001\u7d50\u679c\u3092\u9078\u3093\u3067\u78ba\u8a8d\u3001\u66f8\u304d\u51fa\u3057\u3067\u304d\u307e\u3059\u3002","\ud604\uc7ac \ud30c\uc77c\uc774\ub098 \uc804\uccb4 \ud398\uc774\uc9c0\uc5d0\uc11c \uac80\uc0c9\ud558\uace0 \uacb0\uacfc\ub97c \uc120\ud0dd\ud574 \ud655\uc778\ud558\uac70\ub098 \ub0b4\ubcf4\ub0b4\uc138\uc694.","Busca en el archivo activo o en todas las p\u00e1ginas. Selecciona las coincidencias para revisarlas o exportarlas."]
  ],
  "39": [
    ["Recognize text","OCR \u6587\u5b57\u8bc6\u522b","\u6587\u5b57\u8a8d\u8b58（OCR）","문자 인식(OCR)","Reconocer texto (OCR)"],
    ["Choose a scan in Cove and review the recognized text before sharing it with PageSkiff. A local OCR model is required.","\u5728 Cove \u9009\u62e9\u626b\u63cf\u4ef6，\u6838\u5bf9\u8bc6\u522b\u7ed3\u679c\u540e\u518d\u5206\u4eab\u7ed9 PageSkiff。\u9700\u8981\u672c\u5730 OCR \u6a21\u578b。","Cove でスキャンを\u9078び、\u8a8d\u8b58\u7d50\u679cを\u78ba\u8a8dしてから PageSkiff に\u5171\u6709します。ローカルの OCR モデルが\u5fc5\u8981です。","Cove에서 스캔 문서를 선택하고 인식 결과를 확인한 뒤 PageSkiff에 공유하세요. 로컬 OCR 모델이 필요합니다.","Elige un escaneo en Cove y revisa el texto antes de compartirlo con PageSkiff. Se necesita un modelo OCR local."]
  ],
  "40": [
    ["Summarize","AI \u6458\u8981","AI \u8981\u7d04","AI 요약","Resumir con IA"],
    ["Check the selected passages, model and destination before requesting a summary. Keep page references for verification.","\u751f\u6210\u6458\u8981\u524d\u6838\u5bf9\u9009\u6bb5、\u6a21\u578b\u548c\u53d1\u9001\u76ee\u6807。\u4fdd\u7559\u539f\u9875\u7801\u4fbf\u4e8e\u56de\u67e5。","\u8981\u7d04の\u524dに\u9078\u629e\u7b87\u6240、モデル、\u9001\u4fe1\u5148を\u78ba\u8a8dします。\u53c2\u7167\u7528に\u5143のページ\u756a\u53f7を\u6b8bします。","요약 전에 선택한 글과 모델, 전송 대상을 확인하세요. 검토를 위해 원본 페이지 번호를 유지합니다.","Verifica los fragmentos, el modelo y el destino. Conserva las referencias para revisar el resumen."]
  ],
  "41": [
    ["Translate","AI \u7ffb\u8bd1","AI \u7ffb\u8a33","AI 번역","Traducir con IA"],
    ["Choose a language. Compare each translated passage beside its source. The original page stays unchanged.","\u9009\u62e9\u76ee\u6807\u8bed\u8a00，\u5bf9\u7167\u539f\u6587\u9010\u6bb5\u9605\u8bfb\u8bd1\u6587。\u539f\u9875\u9762\u4fdd\u6301\u4e0d\u53d8。","\u7ffb\u8a33\u5148の\u8a00\u8a9eを\u9078び、\u6bb5\u843dごとに\u539f\u6587と\u8a33\u6587を\u6bd4\u8f03します。\u5143のページは\u5909\u66f4しません。","번역 언어를 선택하고 문단별로 원문과 번역을 비교하세요. 원본은 바뀌지 않습니다.","Elige el idioma y compara cada traducción con su fragmento original. La página se conserva."]
  ],
  "42": [
    ["Add to Cove draft","\u52a0\u5165 Cove \u8349\u7a3f","Cove の\u4e0b\u66f8きに\u8ffd\u52a0","Cove 초안에 추가","Añadir al borrador de Cove"],
    ["Review exactly what will be added to the draft, including source names and original page numbers. Sending stays in Chat.","\u6838\u5bf9\u5c06\u52a0\u5165\u804a\u5929\u8349\u7a3f\u7684\u6587\u5b57、\u6587\u4ef6\u540d\u53ca\u539f\u59cb\u9875\u7801。\u7531\u4f60\u5728\u804a\u5929\u4e2d\u51b3\u5b9a\u662f\u5426\u53d1\u9001。","\u4e0b\u66f8きに\u8ffd\u52a0する\u6587\u7ae0、ファイル\u540d、\u5143のページ\u756a\u53f7を\u78ba\u8a8dします。\u9001\u4fe1はチャットで\u884cいます。","초안에 들어갈 텍스트, 파일 이름, 원본 페이지 번호를 확인하세요. 전송은 채팅에서 직접 합니다.","Comprueba el texto, los nombres de archivo y las páginas de origen que se añadirán al borrador. Tú decides si lo envías en el chat."]
  ],
  "43": [
    ["Ask a question","AI \u6587\u6863\u95ee\u7b54","\u6587\u66f8に\u8cea\u554f","문서에 질문","Preguntar al documento"],
    ["Ask about reviewed passages. Jump from each answer reference to the original page. Show missing evidence explicitly.","\u56f4\u7ed5\u6838\u5bf9\u8fc7\u7684\u6bb5\u843d\u63d0\u95ee，\u70b9\u51fb\u5f15\u7528\u56de\u5230\u539f\u9875。\u8d44\u6599\u4e0d\u8db3\u65f6\u660e\u786e\u63d0\u793a。","\u78ba\u8a8dした\u6587\u7ae0について\u8cea\u554fし、\u56de\u7b54の\u53c2\u7167から\u8a72\u5f53ページに\u623bります。\u6839\u62e0が\u8db3りない\u5834\u5408はその\u65e8を\u793aします。","검토한 구절에 대해 질문하고 인용을 눌러 원본 페이지로 돌아갑니다. 근거가 부족하면 알려 줍니다.","Pregunta sobre los fragmentos revisados. Abre cada referencia para comprobar la respuesta y detecta si faltan pruebas."]
  ],
  "46": [
    ["Read aloud","\u6717\u8bfb\u6587\u6863","\u8aadみ\u4e0aげ","소리 내어 읽기","Leer en voz alta"],
    ["Review the passage and language, choose an available local voice and start playback. Stop remains in reach.","\u6838\u5bf9\u9009\u6bb5\u4e0e\u8bed\u8a00，\u9009\u62e9\u53ef\u7528\u7684\u672c\u5730\u58f0\u97f3，\u5f00\u59cb\u6717\u8bfb\u540e\u53ef\u968f\u65f6\u505c\u6b62。","\u6587\u7ae0と\u8a00\u8a9eを\u78ba\u8a8dし、\u5229\u7528\u53ef\u80fdなローカル\u97f3\u58f0を\u9078びます。\u518d\u751fはいつでも\u505c\u6b62できます。","구절과 언어를 확인하고 사용 가능한 로컬 음성을 선택하세요. 언제든지 멈출 수 있습니다.","Revisa el texto y el idioma, elige una voz local y comienza la lectura. Puedes detenerla en cualquier momento."]
  ],
  "35": [
    ["Edit properties","\u4fee\u6539\u6587\u6863\u5c5e\u6027","\u6587\u66f8の\u5c5e\u6027を\u7de8\u96c6","문서 속성 편집","Editar propiedades"],
    ["Edit title, author, subject and keywords for the new file. Review the resulting document properties.","\u7f16\u8f91\u65b0\u6587\u4ef6\u7684\u6807\u9898、\u4f5c\u8005、\u4e3b\u9898\u548c\u5173\u952e\u8bcd，\u4fdd\u5b58\u540e\u91cd\u65b0\u6838\u5bf9。","\u65b0しいファイルのタイトル、\u4f5c\u6210\u8005、\u4ef6\u540d、キーワードを\u7de8\u96c6し、\u4fdd\u5b58\u5f8cに\u78ba\u8a8dします。","새 파일의 제목, 작성자, 주제, 키워드를 편집하고 저장 후 확인하세요.","Edita título, autor, asunto y palabras clave. Comprueba las propiedades del archivo nuevo."]
  ],
  "36": [
    ["Clear metadata","\u6e05\u9664\u5143\u6570\u636e","メタデータを\u524a\u9664","메타데이터 지우기","Borrar metadatos"],
    ["Choose supported document info and XMP fields to remove. Reopen and check the result. Other identifying content may remain.","\u9009\u62e9\u53ef\u6e05\u9664\u7684\u6587\u6863\u5c5e\u6027\u548c XMP \u5b57\u6bb5，\u91cd\u65b0\u6253\u5f00\u6838\u5bf9。\u5176\u4ed6\u4f4d\u7f6e\u4ecd\u53ef\u80fd\u5305\u542b\u8eab\u4efd\u4fe1\u606f。","\u524a\u9664する\u6587\u66f8\u60c5\u5831と XMP \u9805\u76eeを\u9078び、\u518d\u5ea6\u958bいて\u78ba\u8a8dします。\u5225の\u5834\u6240に\u500b\u4eba\u60c5\u5831が\u6b8bる\u5834\u5408があります。","제거할 문서 정보와 XMP 항목을 선택하고 파일을 다시 열어 확인하세요. 다른 곳에 개인 정보가 남을 수 있습니다.","Elige los campos de información y XMP que deseas quitar. Vuelve a abrir el archivo. Puede haber datos personales en otros lugares."]
  ],
  "50": [
    ["Check sensitive info","\u654f\u611f\u4fe1\u606f\u68c0\u67e5","\u6a5f\u5bc6\u60c5\u5831を\u78ba\u8a8d","민감 정보 확인","Revisar datos sensibles"],
    ["Review possible email, phone and ID matches locally. Scans and unreadable regions need manual review. This check never removes content.","\u5728\u672c\u5730\u63d0\u793a\u53ef\u80fd\u7684\u90ae\u7bb1、\u7535\u8bdd\u548c\u8bc1\u4ef6\u53f7\u7801。\u626b\u63cf\u4ef6\u548c\u65e0\u6cd5\u8bfb\u53d6\u7684\u533a\u57df\u9700\u8981\u4eba\u5de5\u68c0\u67e5。\u6b64\u529f\u80fd\u4e0d\u4f1a\u79fb\u9664\u5185\u5bb9。","メールアドレス、\u96fb\u8a71\u756a\u53f7、\u8b58\u5225\u756a\u53f7の\u5019\u88dcを\u7aef\u672b\u4e0aで\u63a2します。\u753b\u50cfや\u8aadめない\u7b87\u6240は\u76ee\u8996で\u78ba\u8a8dしてください。\u5185\u5bb9は\u524a\u9664しません。","기기에서 이메일, 전화번호, 식별 번호 후보를 찾습니다. 스캔본과 읽지 못한 영역은 직접 확인하세요. 내용은 삭제하지 않습니다.","Busca posibles correos, teléfonos e identificadores en el dispositivo. Revisa a mano los escaneos y las zonas ilegibles. La comprobación no elimina contenido."]
  ],
};
