(() => {
  "use strict";

  // Approximate city centres are for the illustrated sky. Only the IANA zone
  // determines local time. Keep published city IDs stable across spelling changes.
  const list = [];
  const byId = new Map();
  const byZone = new Map();
  const index = [];
  const normalize = text => text.toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/ø/g, "o").replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const compact = text => normalize(text).replace(/ /g, "");

  function places(zone, country, countryZh, rows) {
    const group = [];
    for (const [en, zh, lat, lon, aliases = "", slug] of rows) {
      const id = slug || normalize(en).replace(/ /g, "-");
      const city = Object.freeze({id, zone, en, zh, country, countryZh, lat, lon});
      list.push(city);
      group.push(city);
      byId.set(id, city);
      const names = [compact(en), compact(zh), ...aliases.split(",").filter(Boolean).map(compact)];
      const region = country.split(", ").map(compact).concat(countryZh.split(" · "));
      if (country.endsWith("United States")) region.push("us", "usa");
      if (country === "Taiwan") region.push("台灣", "臺灣");
      index.push({city, names, region, zoneName: compact(zone), fields: [...names, ...region]});
    }
    if (byZone.has(zone)) byZone.get(zone).push(...group);
    else byZone.set(zone, group);
  }

  places("Asia/Shanghai", "China", "中国", [
    ["Shanghai", "上海", 31.23, 121.47, "SH,PVG,SHA,CST"],
    ["Beijing", "北京", 39.90, 116.41, "Peking,BJ,PEK,PKX,北京时间,北京時間"],
    ["Shenzhen", "深圳", 22.54, 114.06, "SZ,SZX"],
    ["Guangzhou", "广州", 23.13, 113.26, "Canton,GZ,CAN,廣州"],
    ["Hangzhou", "杭州", 30.27, 120.15, "HZ,HGH"],
    ["Chengdu", "成都", 30.57, 104.07, "CD,CTU,TFU"],
    ["Chongqing", "重庆", 29.56, 106.55, "CQ,CKG,重慶"],
    ["Wuhan", "武汉", 30.59, 114.31, "WUH,武漢"],
    ["Nanjing", "南京", 32.06, 118.80, "Nanking,NKG"],
    ["Suzhou", "苏州", 31.30, 120.59, "蘇州"],
    ["Xi’an", "西安", 34.34, 108.94, "Xian,Sian,XIY","xian"],
    ["Tianjin", "天津", 39.12, 117.20, "TSN"],
    ["Changsha", "长沙", 28.23, 112.94, "CSX,長沙"],
    ["Xiamen", "厦门", 24.48, 118.09, "Amoy,XMN,廈門"],
    ["Fuzhou", "福州", 26.07, 119.30, "FOC"],
    ["Qingdao", "青岛", 36.07, 120.38, "Tsingtao,TAO,青島"],
    ["Dalian", "大连", 38.91, 121.61, "DLC,大連"],
    ["Zhengzhou", "郑州", 34.75, 113.63, "CGO,鄭州"],
    ["Harbin", "哈尔滨", 45.80, 126.53, "HRB,哈爾濱"],
    ["Shenyang", "沈阳", 41.81, 123.43, "SHE,瀋陽"],
    ["Changchun", "长春", 43.82, 125.32, "CGQ,長春"],
    ["Jinan", "济南", 36.65, 117.12, "TNA,濟南"],
    ["Hefei", "合肥", 31.82, 117.23, "HFE"],
    ["Nanchang", "南昌", 28.68, 115.86, "KHN"],
    ["Ningbo", "宁波", 29.87, 121.55, "NGB,寧波"],
    ["Wuxi", "无锡", 31.49, 120.31, "WUX,無錫"],
    ["Kunming", "昆明", 25.04, 102.71, "KMG"],
    ["Guiyang", "贵阳", 26.65, 106.63, "KWE,貴陽"],
    ["Nanning", "南宁", 22.82, 108.37, "NNG,南寧"],
    ["Guilin", "桂林", 25.27, 110.29, "KWL"],
    ["Foshan", "佛山", 23.02, 113.12],
    ["Dongguan", "东莞", 23.02, 113.75, "東莞"],
    ["Zhuhai", "珠海", 22.27, 113.58],
    ["Haikou", "海口", 20.04, 110.34, "HAK"],
    ["Sanya", "三亚", 18.25, 109.51, "SYX,三亞"],
    ["Shijiazhuang", "石家庄", 38.04, 114.51, "石家莊"],
    ["Taiyuan", "太原", 37.87, 112.55],
    ["Hohhot", "呼和浩特", 40.84, 111.75, "Huhehaote"],
    ["Lanzhou", "兰州", 36.06, 103.83, "蘭州"],
    ["Xining", "西宁", 36.62, 101.78, "西寧"],
    ["Yinchuan", "银川", 38.49, 106.23, "銀川"],
    ["Lhasa", "拉萨", 29.65, 91.12, "Lasa,拉薩"],
    ["Ürümqi", "乌鲁木齐", 43.83, 87.62, "Wulumuqi,烏魯木齊,URC"]
  ]);
  places("Asia/Urumqi", "China · Xinjiang time", "中国 · 新疆时间", [
    ["Ürümqi (Xinjiang time)", "乌鲁木齐（新疆时间）", 43.83, 87.62, "Wulumuqi,烏魯木齊,URC", "urumqi-xinjiang"]
  ]);
  places("Asia/Hong_Kong", "Hong Kong", "香港", [
    ["Hong Kong", "香港", 22.32, 114.17, "HK,HKG,HKT,Xianggang"]
  ]);
  places("Asia/Macau", "Macao", "澳门", [
    ["Macau", "澳门", 22.20, 113.54, "Macao,MFM,Aomen,澳門"]
  ]);
  places("Asia/Taipei", "Taiwan", "台湾", [
    ["Taipei", "台北", 25.03, 121.57, "TPE,Taibei,臺北"],
    ["Taichung", "台中", 24.15, 120.67, "臺中"],
    ["Kaohsiung", "高雄", 22.63, 120.30, "Gaoxiong"],
    ["Hsinchu", "新竹", 24.81, 120.97, "Xinzhu"]
  ]);
  places("Asia/Tokyo", "Japan", "日本", [
    ["Tokyo", "东京", 35.68, 139.69, "TYO,JST,HND,NRT,東京,Dongjing"],
    ["Osaka", "大阪", 34.69, 135.50, "KIX,OSA"],
    ["Kyoto", "京都", 35.01, 135.77],
    ["Yokohama", "横滨", 35.44, 139.64, "横浜"],
    ["Nagoya", "名古屋", 35.18, 136.91],
    ["Sapporo", "札幌", 43.06, 141.35, "Hokkaido,北海道"],
    ["Fukuoka", "福冈", 33.59, 130.40, "福岡"],
    ["Naha", "那霸", 26.21, 127.68, "Okinawa,冲绳"]
  ]);
  places("Asia/Seoul", "South Korea", "韩国", [
    ["Seoul", "首尔", 37.57, 126.98, "KST,ICN,SEL,서울,首爾,汉城"],
    ["Busan", "釜山", 35.18, 129.08, "Pusan,부산"]
  ]);
  places("Asia/Pyongyang", "North Korea", "朝鲜", [["Pyongyang", "平壤", 39.04, 125.76]]);
  places("Asia/Ulaanbaatar", "Mongolia", "蒙古", [["Ulaanbaatar", "乌兰巴托", 47.92, 106.92, "Ulan Bator"]]);
  places("Asia/Singapore", "Singapore", "新加坡", [["Singapore", "新加坡", 1.35, 103.82, "Singapore City,SG,SGT,SIN,新国"]]);
  places("Asia/Kuala_Lumpur", "Malaysia", "马来西亚", [
    ["Kuala Lumpur", "吉隆坡", 3.14, 101.69, "KL,KUL"],
    ["George Town", "乔治市", 5.41, 100.33, "Penang,槟城"]
  ]);
  places("Asia/Kuching", "Malaysia", "马来西亚", [["Kota Kinabalu", "亚庇", 5.98, 116.07, "Sabah,沙巴"]]);
  places("Asia/Bangkok", "Thailand", "泰国", [
    ["Bangkok", "曼谷", 13.76, 100.50, "BKK,กรุงเทพ"],
    ["Chiang Mai", "清迈", 18.79, 98.99],
    ["Phuket", "普吉岛", 7.88, 98.39, "HKT"]
  ]);
  places("Asia/Ho_Chi_Minh", "Vietnam", "越南", [
    ["Ho Chi Minh City", "胡志明市", 10.82, 106.63, "Saigon,SGN,HCMC,西贡"],
    ["Hanoi", "河内", 21.03, 105.85, "Hà Nội,HAN"],
    ["Da Nang", "岘港", 16.05, 108.20, "Đà Nẵng"]
  ]);
  places("Asia/Manila", "Philippines", "菲律宾", [
    ["Manila", "马尼拉", 14.60, 120.98, "MNL"],
    ["Cebu", "宿务", 10.32, 123.89, "Cebu City"]
  ]);
  places("Asia/Jakarta", "Indonesia", "印度尼西亚", [
    ["Jakarta", "雅加达", -6.21, 106.85, "CGK,WIB,印尼"],
    ["Surabaya", "泗水", -7.26, 112.75, "印尼"]
  ]);
  places("Asia/Makassar", "Indonesia", "印度尼西亚", [
    ["Denpasar", "登巴萨", -8.65, 115.22, "Bali,DPS,巴厘岛,印尼"],
    ["Makassar", "望加锡", -5.15, 119.43, "印尼"]
  ]);
  places("Asia/Jayapura", "Indonesia", "印度尼西亚", [["Jayapura", "查亚普拉", -2.53, 140.72, "印尼"]]);
  places("Asia/Phnom_Penh", "Cambodia", "柬埔寨", [["Phnom Penh", "金边", 11.56, 104.93]]);
  places("Asia/Vientiane", "Laos", "老挝", [["Vientiane", "万象", 17.98, 102.63]]);
  places("Asia/Yangon", "Myanmar", "缅甸", [["Yangon", "仰光", 16.87, 96.20, "Rangoon,Burma"]]);
  places("Asia/Kolkata", "India", "印度", [
    ["New Delhi", "新德里", 28.61, 77.21, "Delhi,DEL,德里,IST"],
    ["Mumbai", "孟买", 19.08, 72.88, "Bombay,BOM"],
    ["Bengaluru", "班加罗尔", 12.97, 77.59, "Bangalore,BLR"],
    ["Kolkata", "加尔各答", 22.57, 88.36, "Calcutta,CCU"],
    ["Chennai", "金奈", 13.08, 80.27, "Madras,MAA,马德拉斯"],
    ["Hyderabad", "海得拉巴", 17.39, 78.49, "HYD"],
    ["Pune", "浦那", 18.52, 73.86, "Poona"],
    ["Ahmedabad", "艾哈迈达巴德", 23.02, 72.57],
    ["Gurugram", "古尔冈", 28.46, 77.03, "Gurgaon"]
  ]);
  places("Asia/Kathmandu", "Nepal", "尼泊尔", [["Kathmandu", "加德满都", 27.72, 85.32, "Katmandu,KTM"]]);
  places("Asia/Dhaka", "Bangladesh", "孟加拉国", [["Dhaka", "达卡", 23.81, 90.41, "Dacca"]]);
  places("Asia/Colombo", "Sri Lanka", "斯里兰卡", [["Colombo", "科伦坡", 6.93, 79.86]]);
  places("Asia/Karachi", "Pakistan", "巴基斯坦", [
    ["Karachi", "卡拉奇", 24.86, 67.01],
    ["Lahore", "拉合尔", 31.52, 74.36],
    ["Islamabad", "伊斯兰堡", 33.69, 73.04]
  ]);
  places("Asia/Kabul", "Afghanistan", "阿富汗", [["Kabul", "喀布尔", 34.56, 69.21]]);
  places("Asia/Thimphu", "Bhutan", "不丹", [["Thimphu", "廷布", 27.47, 89.64]]);
  places("Indian/Maldives", "Maldives", "马尔代夫", [["Malé", "马累", 4.18, 73.51]]);
  places("Asia/Almaty", "Kazakhstan", "哈萨克斯坦", [
    ["Almaty", "阿拉木图", 43.24, 76.95],
    ["Astana", "阿斯塔纳", 51.17, 71.43, "Nur Sultan"]
  ]);
  places("Asia/Tashkent", "Uzbekistan", "乌兹别克斯坦", [["Tashkent", "塔什干", 41.30, 69.24]]);
  places("Asia/Bishkek", "Kyrgyzstan", "吉尔吉斯斯坦", [["Bishkek", "比什凯克", 42.87, 74.57]]);
  places("Asia/Dubai", "United Arab Emirates", "阿联酋", [
    ["Dubai", "迪拜", 25.20, 55.27, "DXB,UAE,杜拜"],
    ["Abu Dhabi", "阿布扎比", 24.45, 54.38, "AUH,UAE"]
  ]);
  places("Asia/Riyadh", "Saudi Arabia", "沙特阿拉伯", [
    ["Riyadh", "利雅得", 24.71, 46.68, "KSA"],
    ["Jeddah", "吉达", 21.49, 39.19, "KSA"],
    ["Mecca", "麦加", 21.39, 39.86, "Makkah"]
  ]);
  places("Asia/Qatar", "Qatar", "卡塔尔", [["Doha", "多哈", 25.29, 51.53, "DOH"]]);
  places("Asia/Kuwait", "Kuwait", "科威特", [["Kuwait City", "科威特城", 29.38, 47.98]]);
  places("Asia/Muscat", "Oman", "阿曼", [["Muscat", "马斯喀特", 23.59, 58.41]]);
  places("Asia/Bahrain", "Bahrain", "巴林", [["Manama", "麦纳麦", 26.22, 50.59]]);
  places("Asia/Tehran", "Iran", "伊朗", [["Tehran", "德黑兰", 35.69, 51.39]]);
  places("Asia/Baghdad", "Iraq", "伊拉克", [["Baghdad", "巴格达", 33.31, 44.37]]);
  places("Asia/Beirut", "Lebanon", "黎巴嫩", [["Beirut", "贝鲁特", 33.89, 35.50]]);
  places("Asia/Amman", "Jordan", "约旦", [["Amman", "安曼", 31.95, 35.93]]);
  places("Asia/Jerusalem", "Israel", "以色列", [["Tel Aviv", "特拉维夫", 32.09, 34.78, "TLV"]]);
  places("Asia/Jerusalem", "Jerusalem", "耶路撒冷", [["Jerusalem", "耶路撒冷", 31.77, 35.21]]);
  places("Asia/Tbilisi", "Georgia", "格鲁吉亚", [["Tbilisi", "第比利斯", 41.72, 44.79]]);
  places("Asia/Yerevan", "Armenia", "亚美尼亚", [["Yerevan", "埃里温", 40.19, 44.52]]);
  places("Asia/Baku", "Azerbaijan", "阿塞拜疆", [["Baku", "巴库", 40.41, 49.87]]);

  places("Europe/London", "United Kingdom", "英国", [
    ["London", "伦敦", 51.51, -0.13, "LHR,LON,LDN,BST,GMT,UK,England,伦敦时间,倫敦"],
    ["Edinburgh", "爱丁堡", 55.95, -3.19, "Scotland,苏格兰,UK"],
    ["Glasgow", "格拉斯哥", 55.86, -4.25, "Scotland,苏格兰,UK"],
    ["Manchester", "曼彻斯特", 53.48, -2.24, "曼城,UK"],
    ["Birmingham", "伯明翰", 52.49, -1.89, "UK"],
    ["Liverpool", "利物浦", 53.41, -2.99, "UK"],
    ["Oxford", "牛津", 51.75, -1.26, "UK"],
    ["Cambridge", "剑桥", 52.21, 0.12, "UK"],
    ["Bristol", "布里斯托尔", 51.45, -2.59, "UK"],
    ["Leeds", "利兹", 53.80, -1.55, "UK"],
    ["Cardiff", "卡迪夫", 51.48, -3.18, "Wales,威尔士,UK"],
    ["Belfast", "贝尔法斯特", 54.60, -5.93, "Northern Ireland,北爱尔兰,UK"]
  ]);
  places("Europe/Dublin", "Ireland", "爱尔兰", [["Dublin", "都柏林", 53.35, -6.26, "DUB,IST"]]);
  places("Europe/Paris", "France", "法国", [
    ["Paris", "巴黎", 48.86, 2.35, "CDG,ORY,CET,CEST"],
    ["Lyon", "里昂", 45.76, 4.84],
    ["Nice", "尼斯", 43.71, 7.26],
    ["Marseille", "马赛", 43.30, 5.37],
    ["Bordeaux", "波尔多", 44.84, -0.58],
    ["Toulouse", "图卢兹", 43.60, 1.44]
  ]);
  places("Europe/Berlin", "Germany", "德国", [
    ["Berlin", "柏林", 52.52, 13.41, "BER,CET,CEST"],
    ["Munich", "慕尼黑", 48.14, 11.58, "München,MUC"],
    ["Frankfurt", "法兰克福", 50.11, 8.68, "FRA"],
    ["Hamburg", "汉堡", 53.55, 9.99],
    ["Cologne", "科隆", 50.94, 6.96, "Köln"],
    ["Stuttgart", "斯图加特", 48.78, 9.18],
    ["Düsseldorf", "杜塞尔多夫", 51.23, 6.78, "Dusseldorf"]
  ]);
  places("Europe/Amsterdam", "Netherlands", "荷兰", [
    ["Amsterdam", "阿姆斯特丹", 52.37, 4.90, "AMS,Holland"],
    ["Rotterdam", "鹿特丹", 51.92, 4.48],
    ["The Hague", "海牙", 52.07, 4.30, "Den Haag"]
  ]);
  places("Europe/Brussels", "Belgium", "比利时", [["Brussels", "布鲁塞尔", 50.85, 4.35, "Bruxelles"]]);
  places("Europe/Luxembourg", "Luxembourg", "卢森堡", [["Luxembourg", "卢森堡", 49.61, 6.13]]);
  places("Europe/Zurich", "Switzerland", "瑞士", [
    ["Zurich", "苏黎世", 47.38, 8.54, "Zürich,ZRH"],
    ["Geneva", "日内瓦", 46.20, 6.14, "Genève,GVA"],
    ["Bern", "伯尔尼", 46.95, 7.45],
    ["Basel", "巴塞尔", 47.56, 7.59]
  ]);
  places("Europe/Vienna", "Austria", "奥地利", [["Vienna", "维也纳", 48.21, 16.37, "Wien,VIE"]]);
  places("Europe/Madrid", "Spain", "西班牙", [
    ["Madrid", "马德里", 40.42, -3.70, "MAD"],
    ["Barcelona", "巴塞罗那", 41.39, 2.17, "BCN,巴萨"],
    ["Valencia", "瓦伦西亚", 39.47, -0.38],
    ["Seville", "塞维利亚", 37.39, -5.98, "Sevilla"]
  ]);
  places("Europe/Lisbon", "Portugal", "葡萄牙", [
    ["Lisbon", "里斯本", 38.72, -9.14, "Lisboa,LIS"],
    ["Porto", "波尔图", 41.16, -8.63]
  ]);
  places("Europe/Rome", "Italy", "意大利", [
    ["Rome", "罗马", 41.90, 12.50, "Roma,FCO"],
    ["Milan", "米兰", 45.46, 9.19, "Milano,MXP"],
    ["Venice", "威尼斯", 45.44, 12.32, "Venezia"],
    ["Florence", "佛罗伦萨", 43.77, 11.26, "Firenze"],
    ["Naples", "那不勒斯", 40.85, 14.27, "Napoli"],
    ["Turin", "都灵", 45.07, 7.69, "Torino"]
  ]);
  places("Europe/Copenhagen", "Denmark", "丹麦", [["Copenhagen", "哥本哈根", 55.68, 12.57, "København,CPH"]]);
  places("Europe/Stockholm", "Sweden", "瑞典", [
    ["Stockholm", "斯德哥尔摩", 59.33, 18.07, "ARN"],
    ["Gothenburg", "哥德堡", 57.71, 11.97, "Göteborg"]
  ]);
  places("Europe/Oslo", "Norway", "挪威", [["Oslo", "奥斯陆", 59.91, 10.75],["Tromsø", "特罗姆瑟", 69.65, 18.96, "Tromso"]]);
  places("Europe/Helsinki", "Finland", "芬兰", [["Helsinki", "赫尔辛基", 60.17, 24.94, "HEL"]]);
  places("Atlantic/Reykjavik", "Iceland", "冰岛", [["Reykjavík", "雷克雅未克", 64.15, -21.94]]);
  places("Europe/Tallinn", "Estonia", "爱沙尼亚", [["Tallinn", "塔林", 59.44, 24.75]]);
  places("Europe/Riga", "Latvia", "拉脱维亚", [["Riga", "里加", 56.95, 24.11]]);
  places("Europe/Vilnius", "Lithuania", "立陶宛", [["Vilnius", "维尔纽斯", 54.69, 25.28]]);
  places("Europe/Warsaw", "Poland", "波兰", [["Warsaw", "华沙", 52.23, 21.01, "Warszawa"],["Kraków", "克拉科夫", 50.06, 19.94]]);
  places("Europe/Prague", "Czechia", "捷克", [["Prague", "布拉格", 50.08, 14.44, "Praha,Czech Republic"]]);
  places("Europe/Budapest", "Hungary", "匈牙利", [["Budapest", "布达佩斯", 47.50, 19.04]]);
  places("Europe/Bratislava", "Slovakia", "斯洛伐克", [["Bratislava", "布拉迪斯拉发", 48.15, 17.11]]);
  places("Europe/Bucharest", "Romania", "罗马尼亚", [["Bucharest", "布加勒斯特", 44.43, 26.10, "București"]]);
  places("Europe/Sofia", "Bulgaria", "保加利亚", [["Sofia", "索非亚", 42.70, 23.32]]);
  places("Europe/Athens", "Greece", "希腊", [["Athens", "雅典", 37.98, 23.73, "Athina"]]);
  places("Europe/Belgrade", "Serbia", "塞尔维亚", [["Belgrade", "贝尔格莱德", 44.82, 20.46, "Beograd"]]);
  places("Europe/Zagreb", "Croatia", "克罗地亚", [["Zagreb", "萨格勒布", 45.81, 15.98]]);
  places("Europe/Ljubljana", "Slovenia", "斯洛文尼亚", [["Ljubljana", "卢布尔雅那", 46.06, 14.51]]);
  places("Europe/Istanbul", "Türkiye", "土耳其", [
    ["Istanbul", "伊斯坦布尔", 41.01, 28.98, "Turkey,İstanbul"],
    ["Ankara", "安卡拉", 39.93, 32.86, "Turkey"]
  ]);
  places("Europe/Kyiv", "Ukraine", "乌克兰", [["Kyiv", "基辅", 50.45, 30.52, "Kiev,Київ"]]);
  places("Europe/Minsk", "Belarus", "白俄罗斯", [["Minsk", "明斯克", 53.90, 27.57]]);
  places("Europe/Moscow", "Russia", "俄罗斯", [
    ["Moscow", "莫斯科", 55.75, 37.62, "Moskva,Москва,MSK"],
    ["Saint Petersburg", "圣彼得堡", 59.93, 30.34, "St Petersburg,Санкт-Петербург"]
  ]);
  places("Asia/Yekaterinburg", "Russia", "俄罗斯", [["Yekaterinburg", "叶卡捷琳堡", 56.84, 60.61, "Ekaterinburg"]]);
  places("Asia/Novosibirsk", "Russia", "俄罗斯", [["Novosibirsk", "新西伯利亚", 55.01, 82.94]]);
  places("Asia/Irkutsk", "Russia", "俄罗斯", [["Irkutsk", "伊尔库茨克", 52.29, 104.28]]);
  places("Asia/Vladivostok", "Russia", "俄罗斯", [["Vladivostok", "符拉迪沃斯托克", 43.12, 131.89, "海参崴"]]);

  places("America/New_York", "NY, United States", "美国 · 纽约州", [
    ["New York", "纽约", 40.71, -74.01, "New York City,NYC,NY,US,USA,ET,EST,EDT,Manhattan,JFK,美国东部,美东,紐約"],
    ["Buffalo", "布法罗", 42.89, -78.87]
  ]);
  places("America/New_York", "DC, United States", "美国 · 哥伦比亚特区", [["Washington, DC", "华盛顿", 38.91, -77.04, "Washington,D.C.,华盛顿特区"]]);
  places("America/New_York", "MA, United States", "美国 · 马萨诸塞州", [
    ["Boston", "波士顿", 42.36, -71.06, "BOS,Massachusetts"],
    ["Cambridge", "剑桥", 42.37, -71.11, "Massachusetts,MIT","cambridge-ma"]
  ]);
  places("America/New_York", "PA, United States", "美国 · 宾夕法尼亚州", [
    ["Philadelphia", "费城", 39.95, -75.17, "Philly,PHL,Pennsylvania"],
    ["Pittsburgh", "匹兹堡", 40.44, -80.00, "Pennsylvania"]
  ]);
  places("America/New_York", "GA, United States", "美国 · 佐治亚州", [["Atlanta", "亚特兰大", 33.75, -84.39, "ATL,Georgia"]]);
  places("America/New_York", "FL, United States", "美国 · 佛罗里达州", [
    ["Miami", "迈阿密", 25.76, -80.19, "MIA,Florida"],
    ["Orlando", "奥兰多", 28.54, -81.38, "MCO,Florida"],
    ["Tampa", "坦帕", 27.95, -82.46, "Florida"]
  ]);
  places("America/New_York", "NC, United States", "美国 · 北卡罗来纳州", [["Charlotte", "夏洛特", 35.23, -80.84, "North Carolina"],["Raleigh", "罗利", 35.78, -78.64, "North Carolina"]]);
  places("America/New_York", "OH, United States", "美国 · 俄亥俄州", [["Columbus", "哥伦布", 39.96, -83.00, "Ohio"],["Cleveland", "克利夫兰", 41.50, -81.69, "Ohio"]]);
  places("America/Detroit", "MI, United States", "美国 · 密歇根州", [["Detroit", "底特律", 42.33, -83.05, "Michigan"]]);
  places("America/Indiana/Indianapolis", "IN, United States", "美国 · 印第安纳州", [["Indianapolis", "印第安纳波利斯", 39.77, -86.16, "Indiana"]]);
  places("America/Chicago", "IL, United States", "美国 · 伊利诺伊州", [["Chicago", "芝加哥", 41.88, -87.63, "ORD,Illinois,CT,CST,CDT,美中"]]);
  places("America/Chicago", "TX, United States", "美国 · 得克萨斯州", [
    ["Dallas", "达拉斯", 32.78, -96.80, "DFW,Texas,德州"],
    ["Austin", "奥斯汀", 30.27, -97.74, "Texas,德州"],
    ["Houston", "休斯顿", 29.76, -95.37, "Texas,德州"],
    ["San Antonio", "圣安东尼奥", 29.42, -98.49, "Texas,德州"]
  ]);
  places("America/Chicago", "MN, United States", "美国 · 明尼苏达州", [["Minneapolis", "明尼阿波利斯", 44.98, -93.27, "Minnesota,MSP"]]);
  places("America/Chicago", "MO, United States", "美国 · 密苏里州", [["St. Louis", "圣路易斯", 38.63, -90.20, "Saint Louis,Missouri"],["Kansas City", "堪萨斯城", 39.10, -94.58, "Missouri"]]);
  places("America/Chicago", "TN, United States", "美国 · 田纳西州", [["Nashville", "纳什维尔", 36.16, -86.78, "Tennessee"]]);
  places("America/Chicago", "AL, United States", "美国 · 阿拉巴马州", [["Birmingham", "伯明翰", 33.52, -86.81, "Alabama","birmingham-al"]]);
  places("America/Chicago", "LA, United States", "美国 · 路易斯安那州", [["New Orleans", "新奥尔良", 29.95, -90.07, "NOLA,Louisiana"]]);
  places("America/Denver", "CO, United States", "美国 · 科罗拉多州", [["Denver", "丹佛", 39.74, -104.99, "Colorado,MT,MST,MDT"]]);
  places("America/Denver", "UT, United States", "美国 · 犹他州", [["Salt Lake City", "盐湖城", 40.76, -111.89, "Utah,SLC"]]);
  places("America/Phoenix", "AZ, United States", "美国 · 亚利桑那州", [["Phoenix", "菲尼克斯", 33.45, -112.07, "Arizona,凤凰城,PHX"]]);
  places("America/Los_Angeles", "CA, United States", "美国 · 加利福尼亚州", [
    ["Los Angeles", "洛杉矶", 34.05, -118.24, "LA,LAX,PT,PST,PDT,California,美国西部,美西,加州,洛杉磯"],
    ["San Francisco", "旧金山", 37.77, -122.42, "SF,SFO,Bay Area,California,三藩市,舊金山,湾区,加州"],
    ["San Jose", "圣何塞", 37.34, -121.89, "SJC,Silicon Valley,California,硅谷,加州"],
    ["San Diego", "圣迭戈", 32.72, -117.16, "California,圣地亚哥,加州"],
    ["San Mateo", "圣马特奥", 37.56, -122.33, "California,加州"],
    ["Palo Alto", "帕洛阿尔托", 37.44, -122.14, "Silicon Valley,California,硅谷,加州"],
    ["Mountain View", "山景城", 37.39, -122.08, "Silicon Valley,California,硅谷,加州"],
    ["Sunnyvale", "森尼韦尔", 37.37, -122.04, "Silicon Valley,California,硅谷,加州"],
    ["Irvine", "尔湾", 33.68, -117.83, "California,加州"],
    ["Sacramento", "萨克拉门托", 38.58, -121.49, "California,加州"]
  ]);
  places("America/Los_Angeles", "WA, United States", "美国 · 华盛顿州", [
    ["Seattle", "西雅图", 47.61, -122.33, "SEA,Washington State"],
    ["Bellevue", "贝尔维尤", 47.61, -122.20, "Washington State"]
  ]);
  places("America/Los_Angeles", "OR, United States", "美国 · 俄勒冈州", [["Portland", "波特兰", 45.52, -122.68, "Oregon,PDX"]]);
  places("America/Los_Angeles", "NV, United States", "美国 · 内华达州", [["Las Vegas", "拉斯维加斯", 36.17, -115.14, "Vegas,Nevada"]]);
  places("America/Anchorage", "AK, United States", "美国 · 阿拉斯加州", [["Anchorage", "安克雷奇", 61.22, -149.90, "Alaska,AKST"]]);
  places("Pacific/Honolulu", "HI, United States", "美国 · 夏威夷州", [["Honolulu", "檀香山", 21.31, -157.86, "Hawaii,HNL,HST,火奴鲁鲁,夏威夷"]]);
  places("America/Toronto", "Ontario, Canada", "加拿大 · 安大略省", [
    ["Toronto", "多伦多", 43.65, -79.38, "YYZ,多倫多"],
    ["Ottawa", "渥太华", 45.42, -75.70],
    ["London", "伦敦", 42.98, -81.25, "London ON,伦敦安省","london-on"],
    ["Waterloo", "滑铁卢", 43.46, -80.52]
  ]);
  places("America/Toronto", "Québec, Canada", "加拿大 · 魁北克省", [
    ["Montréal", "蒙特利尔", 45.50, -73.57, "YUL,满地可,蒙特婁"],
    ["Québec City", "魁北克市", 46.81, -71.21]
  ]);
  places("America/Vancouver", "BC, Canada", "加拿大 · 不列颠哥伦比亚省", [
    ["Vancouver", "温哥华", 49.28, -123.12, "YVR,British Columbia,溫哥華"],
    ["Victoria", "维多利亚", 48.43, -123.37, "British Columbia"]
  ]);
  places("America/Edmonton", "Alberta, Canada", "加拿大 · 阿尔伯塔省", [["Edmonton", "埃德蒙顿", 53.55, -113.49],["Calgary", "卡尔加里", 51.05, -114.07, "YYC"]]);
  places("America/Winnipeg", "Manitoba, Canada", "加拿大 · 曼尼托巴省", [["Winnipeg", "温尼伯", 49.90, -97.14]]);
  places("America/Regina", "Saskatchewan, Canada", "加拿大 · 萨斯喀彻温省", [["Regina", "里贾纳", 50.45, -104.62]]);
  places("America/Halifax", "Nova Scotia, Canada", "加拿大 · 新斯科舍省", [["Halifax", "哈利法克斯", 44.65, -63.57]]);
  places("America/St_Johns", "Newfoundland, Canada", "加拿大 · 纽芬兰", [["St. John’s", "圣约翰斯", 47.56, -52.71, "Saint Johns", "st-johns"]]);

  places("America/Mexico_City", "Mexico", "墨西哥", [
    ["Mexico City", "墨西哥城", 19.43, -99.13, "Ciudad de México,CDMX,MEX"],
    ["Guadalajara", "瓜达拉哈拉", 20.68, -103.35]
  ]);
  places("America/Monterrey", "Mexico", "墨西哥", [["Monterrey", "蒙特雷", 25.69, -100.32]]);
  places("America/Cancun", "Mexico", "墨西哥", [["Cancún", "坎昆", 21.16, -86.85]]);
  places("America/Tijuana", "Mexico", "墨西哥", [["Tijuana", "蒂华纳", 32.51, -117.04]]);
  places("America/Havana", "Cuba", "古巴", [["Havana", "哈瓦那", 23.11, -82.37, "La Habana"]]);
  places("America/Puerto_Rico", "Puerto Rico", "波多黎各", [["San Juan", "圣胡安", 18.47, -66.11]]);
  places("America/Jamaica", "Jamaica", "牙买加", [["Kingston", "金斯敦", 17.97, -76.79]]);
  places("America/Santo_Domingo", "Dominican Republic", "多米尼加", [["Santo Domingo", "圣多明各", 18.49, -69.93]]);
  places("America/Panama", "Panama", "巴拿马", [["Panama City", "巴拿马城", 8.98, -79.52]]);
  places("America/Guatemala", "Guatemala", "危地马拉", [["Guatemala City", "危地马拉城", 14.63, -90.51]]);
  places("America/Costa_Rica", "Costa Rica", "哥斯达黎加", [["San José", "圣何塞", 9.93, -84.09, "SJO", "san-jose-cr"]]);
  places("America/Sao_Paulo", "Brazil", "巴西", [
    ["São Paulo", "圣保罗", -23.55, -46.63, "GRU,SP,Brasil"],
    ["Rio de Janeiro", "里约热内卢", -22.91, -43.17, "Rio,GIG,Brasil,里约"],
    ["Brasília", "巴西利亚", -15.79, -47.88, "Brasil"],
    ["Curitiba", "库里蒂巴", -25.43, -49.27, "Brasil"]
  ]);
  places("America/Manaus", "Brazil", "巴西", [["Manaus", "马瑙斯", -3.12, -60.02, "Brasil"]]);
  places("America/Argentina/Buenos_Aires", "Argentina", "阿根廷", [["Buenos Aires", "布宜诺斯艾利斯", -34.60, -58.38, "BUE,BA"]]);
  places("America/Montevideo", "Uruguay", "乌拉圭", [["Montevideo", "蒙得维的亚", -34.90, -56.16]]);
  places("America/Asuncion", "Paraguay", "巴拉圭", [["Asunción", "亚松森", -25.26, -57.58]]);
  places("America/Bogota", "Colombia", "哥伦比亚", [["Bogotá", "波哥大", 4.71, -74.07], ["Medellín", "麦德林", 6.24, -75.58]]);
  places("America/Lima", "Peru", "秘鲁", [["Lima", "利马", -12.05, -77.04]]);
  places("America/La_Paz", "Bolivia", "玻利维亚", [["La Paz", "拉巴斯", -16.50, -68.15]]);
  places("America/Guayaquil", "Ecuador", "厄瓜多尔", [["Quito", "基多", -0.18, -78.47], ["Guayaquil", "瓜亚基尔", -2.19, -79.89]]);
  places("America/Caracas", "Venezuela", "委内瑞拉", [["Caracas", "加拉加斯", 10.48, -66.90]]);
  places("America/Santiago", "Chile", "智利", [["Santiago", "圣地亚哥", -33.45, -70.67, "SCL"]]);

  places("Africa/Cairo", "Egypt", "埃及", [["Cairo", "开罗", 30.04, 31.24, "CAI"], ["Alexandria", "亚历山大", 31.20, 29.92]]);
  places("Africa/Casablanca", "Morocco", "摩洛哥", [
    ["Casablanca", "卡萨布兰卡", 33.57, -7.59],
    ["Rabat", "拉巴特", 34.02, -6.84],
    ["Marrakesh", "马拉喀什", 31.63, -7.98, "Marrakech"]
  ]);
  places("Africa/Tunis", "Tunisia", "突尼斯", [["Tunis", "突尼斯市", 36.81, 10.18]]);
  places("Africa/Algiers", "Algeria", "阿尔及利亚", [["Algiers", "阿尔及尔", 36.75, 3.06, "Alger"]]);
  places("Africa/Tripoli", "Libya", "利比亚", [["Tripoli", "的黎波里", 32.89, 13.19]]);
  places("Africa/Lagos", "Nigeria", "尼日利亚", [["Lagos", "拉各斯", 6.52, 3.38], ["Abuja", "阿布贾", 9.08, 7.40]]);
  places("Africa/Dakar", "Senegal", "塞内加尔", [["Dakar", "达喀尔", 14.72, -17.47]]);
  places("Africa/Accra", "Ghana", "加纳", [["Accra", "阿克拉", 5.60, -0.19]]);
  places("Africa/Abidjan", "Côte d’Ivoire", "科特迪瓦", [["Abidjan", "阿比让", 5.36, -4.01, "Ivory Coast"]]);
  places("Africa/Nairobi", "Kenya", "肯尼亚", [["Nairobi", "内罗毕", -1.29, 36.82, "NBO"]]);
  places("Africa/Kampala", "Uganda", "乌干达", [["Kampala", "坎帕拉", 0.35, 32.58]]);
  places("Africa/Addis_Ababa", "Ethiopia", "埃塞俄比亚", [["Addis Ababa", "亚的斯亚贝巴", 9.03, 38.74]]);
  places("Africa/Dar_es_Salaam", "Tanzania", "坦桑尼亚", [["Dar es Salaam", "达累斯萨拉姆", -6.79, 39.21]]);
  places("Africa/Kigali", "Rwanda", "卢旺达", [["Kigali", "基加利", -1.94, 30.06]]);
  places("Africa/Kinshasa", "DR Congo", "刚果（金）", [["Kinshasa", "金沙萨", -4.32, 15.31]]);
  places("Africa/Luanda", "Angola", "安哥拉", [["Luanda", "罗安达", -8.84, 13.23]]);
  places("Africa/Lusaka", "Zambia", "赞比亚", [["Lusaka", "卢萨卡", -15.39, 28.32]]);
  places("Africa/Harare", "Zimbabwe", "津巴布韦", [["Harare", "哈拉雷", -17.83, 31.05]]);
  places("Africa/Johannesburg", "South Africa", "南非", [
    ["Johannesburg", "约翰内斯堡", -26.20, 28.05, "JNB,Joburg"],
    ["Cape Town", "开普敦", -33.93, 18.42, "CPT"],
    ["Pretoria", "比勒陀利亚", -25.75, 28.19],
    ["Durban", "德班", -29.86, 31.02]
  ]);
  places("Indian/Mauritius", "Mauritius", "毛里求斯", [["Port Louis", "路易港", -20.16, 57.50]]);

  places("Australia/Sydney", "NSW, Australia", "澳大利亚 · 新南威尔士", [
    ["Sydney", "悉尼", -33.87, 151.21, "SYD,AEST,AEDT,澳洲,雪梨"],
    ["Newcastle", "纽卡斯尔", -32.93, 151.78, "澳洲"]
  ]);
  places("Australia/Sydney", "ACT, Australia", "澳大利亚 · 首都领地", [["Canberra", "堪培拉", -35.28, 149.13, "澳洲"]]);
  places("Australia/Melbourne", "Victoria, Australia", "澳大利亚 · 维多利亚", [["Melbourne", "墨尔本", -37.81, 144.96, "MEL,澳洲,墨爾本"]]);
  places("Australia/Brisbane", "Queensland, Australia", "澳大利亚 · 昆士兰", [
    ["Brisbane", "布里斯班", -27.47, 153.03, "BNE,澳洲"],
    ["Gold Coast", "黄金海岸", -28.00, 153.43, "澳洲"]
  ]);
  places("Australia/Adelaide", "South Australia", "澳大利亚 · 南澳", [["Adelaide", "阿德莱德", -34.93, 138.60, "ACST,澳洲"]]);
  places("Australia/Darwin", "NT, Australia", "澳大利亚 · 北领地", [["Darwin", "达尔文", -12.46, 130.84, "澳洲"]]);
  places("Australia/Perth", "WA, Australia", "澳大利亚 · 西澳", [["Perth", "珀斯", -31.95, 115.86, "AWST,澳洲"]]);
  places("Australia/Hobart", "Tasmania, Australia", "澳大利亚 · 塔斯马尼亚", [["Hobart", "霍巴特", -42.88, 147.33, "澳洲"]]);
  places("Australia/Lord_Howe", "NSW, Australia", "澳大利亚 · 新南威尔士", [["Lord Howe Island", "豪勋爵岛", -31.54, 159.08]]);
  places("Pacific/Auckland", "New Zealand", "新西兰", [
    ["Auckland", "奥克兰", -36.85, 174.76, "NZ,AKL,NZST,NZDT"],
    ["Wellington", "惠灵顿", -41.29, 174.78, "NZ"],
    ["Christchurch", "基督城", -43.53, 172.64, "NZ"]
  ]);
  places("Pacific/Chatham", "New Zealand", "新西兰", [["Chatham Islands", "查塔姆群岛", -43.95, -176.56]]);
  places("Pacific/Fiji", "Fiji", "斐济", [["Suva", "苏瓦", -18.14, 178.44]]);
  places("Pacific/Apia", "Samoa", "萨摩亚", [["Apia", "阿皮亚", -13.83, -171.75]]);
  places("Pacific/Kiritimati", "Kiribati", "基里巴斯", [["Kiritimati", "圣诞岛", 1.87, -157.43, "Christmas Island"]]);
  places("Pacific/Guam", "Guam", "关岛", [["Hagåtña", "阿加尼亚", 13.48, 144.75, "Guam,Agana"]]);
  places("Pacific/Tahiti", "French Polynesia", "法属波利尼西亚", [["Papeete", "帕皮提", -17.54, -149.57, "Tahiti,大溪地,塔希提"]]);

  places("UTC", "Coordinated Universal Time", "协调世界时", [["UTC", "UTC", 0, 0, "GMT,Zulu,世界时"]]);

  const suggestions = [
    "new-york", "london", "tokyo", "shanghai", "beijing", "san-francisco",
    "singapore", "paris", "sydney", "los-angeles", "hong-kong", "seoul",
    "vancouver", "berlin", "dubai", "toronto", "taipei", "mumbai", "bangkok", "utc"
  ].map(id => byId.get(id));

  // Exact names outrank aliases and substring matches. A city and region can be
  // typed together to filter namesakes such as London UK and London Ontario.
  function search(query, limit = 20) {
    const terms = normalize(String(query ?? "")).split(" ");
    const q = terms.join("");
    if (!q) return suggestions.slice(0, Math.max(0, limit));
    const ranked = [];
    for (const {city, names, region, fields, zoneName} of index) {
      let rank;
      if (q === names[0] || q === names[1] || q === names[1] + "市") rank = 0;
      else if (names.includes(q)) rank = 1;
      else if (region.includes(q)) rank = 1.5;
      else if (names[0].startsWith(q) || names[1].startsWith(q)) rank = 2;
      else if (names.some(name => name.startsWith(q))) rank = 3;
      else if (terms.length > 1 && terms.every(term => fields.some(field => field.startsWith(term)))) rank = 4;
      else if (names.some(name => name.includes(q))) rank = 5;
      else if (zoneName === q ||
        terms.every(term => fields.some(field => field.includes(term)))) rank = 6;
      else continue;
      ranked.push({city, rank});
    }
    ranked.sort((a, b) => a.rank - b.rank);
    return ranked.slice(0, Math.max(0, limit)).map(item => item.city);
  }

  // Devices may still return older IANA aliases. Keep a zone-only record when
  // the device cannot identify a city. Persisted zones must work on a new device.
  function zoneRecord(zone, preferCity) {
    if (typeof zone !== "string" || !zone || zone.length > 96) return undefined;
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat("en", {timeZone: zone, timeZoneName: "shortOffset"});
    } catch {
      return undefined;
    }
    const canonical = formatter.resolvedOptions().timeZone;
    const legacy = {
      "Asia/Katmandu": "Asia/Kathmandu", "Asia/Saigon": "Asia/Ho_Chi_Minh",
      "Asia/Rangoon": "Asia/Yangon", "Asia/Calcutta": "Asia/Kolkata",
      "Europe/Kiev": "Europe/Kyiv", "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
      "America/Indianapolis": "America/Indiana/Indianapolis"
    };
    const group = byZone.get(zone) || byZone.get(canonical) || byZone.get(legacy[canonical]);
    if (preferCity && group?.length === 1) return group[0];
    const primary = group?.[0];
    const id = "zone:" + zone;
    const label = zone;
    let lon = primary?.lon;
    if (lon == null) {
      const offset = formatter.formatToParts(new Date()).find(part => part.type === "timeZoneName");
      const [, sign, hours, mins] = offset?.value.match(/GMT([+-])(\d+)(?::(\d+))?/) || [];
      const angle = ((Number(hours) || 0) + (Number(mins) || 0) / 60) * (sign === "-" ? -15 : 15);
      lon = ((angle + 540) % 360) - 180;
    }
    return Object.freeze({id, zone, en: label, zh: label, country: "Time zone", countryZh: "时区",
      lat: primary?.lat ?? 0, lon});
  }

  function get(id) {
    if (byId.has(id)) return byId.get(id);
    if (typeof id === "string" && id.startsWith("zone:")) {
      const city = zoneRecord(id.slice(5), false);
      if (city) byId.set(id, city);
      return city;
    }
    return undefined;
  }

  function local(zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
    return zoneRecord(zone, true) || byId.get("utc");
  }

  globalThis.HourCities = Object.freeze({list: Object.freeze(list), get, search, local});
})();
