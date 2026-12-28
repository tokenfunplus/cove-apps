// Each example includes a title and a complete input in both interface languages.
const examples={
  pdf:[
    [['An invitation','花园之约'],['Meet me at the\ngar-\nden gate.\n\n• North entrance\n• Bring a ticket','周六上午十点，我们在\n花园门口见。\n\n• 北门集合\n• 记得带票']],
    [['A research excerpt','研究节选'],['The team recorded an astron-\nomical event from a well-\nknown observation deck.\n\nThey shared the photo-\ngraph with the university.','研究小组在一处著名的观景台\n记录了一次天文现象。\n\n报告中写道：\nAn astron-\nomical event was recorded.']],
    [['A travel guide with a timetable','带时刻表的旅行指南'],['The last ferry leaves the island\nbefore the sun sets behind the\nmountain.\n\nPier  Departure\nEast  16:30\nWest  17:15\n\nThe crossing takes approxi-\nmately twenty minutes.','最后一班渡轮将在太阳\n落山之前离开小岛。\n\n码头  发船时间\n东岸  16:30\n西岸  17:15\n\n航程约为\n二十分钟。']]
  ],
  list:[
    [['A shared shopping list','家庭采购清单'],['  Lemons\nOlive oil\nMint\n\nlemons\nMint  ','  柠檬\n橄榄油\n薄荷\n\n柠檬\n薄荷  ']],
    [['Guests copied from a spreadsheet','表格里的来宾名单'],['April Park\tSol Lin\tChris Chen\nLeo Reed\tApril Park\tMia Cao\nSol Lin\tTara Liu\tChris Chen','小雨\t阿海\t小石\n阿杰\t小雨\t小晴\n阿海\t小云\t小石'],{listSplit:'cells',listOrder:'asc',listStyle:'number'}],
    [['Two packing checklists','合并两份行李清单'],['1. Charger\n2. Walking shoes\n3. Passport\n\n• Passport\n• Raincoat\n• Charger','1. 充电器\n2. 运动鞋\n3. 护照\n\n• 护照\n• 雨衣\n• 充电器'],{markers:true,listStyle:'bullet'}]
  ],
  transcript:[
    [['A recorded planning call','筹备会议录音'],['[00:03] Ava: Doors open at ten.\n[00:08] Ava: Can we set up at nine?\n[00:13] Leo: Yes, I’ll bring the signs.\n[00:18] [laughter]','[00:03] 小雨：十点开门。\n[00:08] 小雨：九点可以布置吗？\n[00:13] 阿海：好，我带路牌。\n[00:18] [笑声]']],
    [['Subtitles from a short film · SRT','短片字幕 · SRT'],['1\n00:00:02,400 --> 00:00:05,000\n[Music]\nAt dawn, the tide turns.\n\n2\n00:00:06,100 --> 00:00:08,800\nThe boats come home.','1\n00:00:02,400 --> 00:00:05,000\n[音乐]\n清晨，潮水退去。\n\n2\n00:00:06,100 --> 00:00:08,800\n小船纷纷归航。'],{cues:true}],
    [['An interview · WebVTT','访谈字幕 · WebVTT'],['WEBVTT\n\n00:01.200 --> 00:03.100\n<v Host>What made you stay?</v>\n\n00:03.800 --> 00:08.900\n<v Guest>The view from the pier.\nAnd the people.</v>','WEBVTT\n\n00:01.200 --> 00:03.100\n<v 主持人>是什么让你留下来？</v>\n\n00:03.800 --> 00:08.900\n<v 嘉宾>码头上的风景。\n还有这里的人。</v>']]
  ],
  redact:[
    [['A customer support request','客服请求'],['Please update order #KP-8426.\nEmail: ava@example.com\nCall +1 (202) 555-0147 after noon.','请更新订单号：KP-8426。\n邮箱：ava@example.com\n请在午后致电 +1 (202) 555-0147。']],
    [['A name repeated in a note','笔记里多次出现的姓名'],['Meet Hana Reed at the east entrance.\nHana Reed has the spare key.\nReach her at hana@example.org.','请在东门与小晴会面。\n小晴带着备用钥匙。\n联系邮箱：hana@example.org。'],{literals:['Hana Reed','小晴']}],
    [['A booking confirmation','预约确认单'],['Booking ID: GT-3256\nRoom: Lantern Hall\nContact: +44 7700 900123\nPlease leave the keys in Lantern Hall.','订单号：GT-3256\n地点：灯笼厅\n电话：+44 7700 900123\n请将钥匙留在灯笼厅。'],{literals:['Lantern Hall','灯笼厅'],redactionStyle:'blocks'}]
  ]
};
