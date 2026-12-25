(() => {
  "use strict";
  const stories = {
    hotel: {
      group: "life",
      en: {
        title: "A quieter room",
        name: "Maya",
        role: "Front desk",
        caller: "Guest",
        goal: "A quieter room at the same rate",
        facts: "The room is next to the lift. You have two nights left, including tonight.",
        assumptions:
          "Only a $40 per night upgrade is quiet tonight. The front desk can check again at 9 tomorrow morning. No room is guaranteed.",
        question: "The only quiet room tonight is $40 more per night. Would that work?",
        hint: "The desk knows about the noise. What are you willing to pay, and when could you check again?",
        choices: [
          [
            "The lift kept waking me up last night.",
            "I’m sorry you lost sleep. Should I hold the upgrade while you decide?",
            "No need to hold it. Could you check for something at my current rate?",
            "Nothing at that rate tonight. May I check again tomorrow morning?",
          ],
          [
            "I’d like to keep the same rate. Could you check again tomorrow morning?",
            "I can check at nine. Would you like me to call your room then?",
            "Yes, thank you. Please confirm the rate with me before switching rooms.",
            "Of course. If nothing opens up by nine, should I try again later?",
          ],
        ],
        notes: [
          "You explained the noise. Maya still needs to know whether you’ll pay extra.",
          "“Same rate” sets a limit. “Tomorrow morning” gives Maya a time to check. No room is confirmed.",
        ],
      },
      zh: {
        title: "酒店换房",
        name: "Maya",
        role: "酒店前台",
        caller: "住客",
        goal: "不加价，换一间安静的房",
        facts: "房间紧挨着电梯。算上今晚，你还要住两晚。",
        assumptions: "今晚安静的房间只有每晚贵 40 美元的升级房。明早 9 点前台可以再查，不能保证有空房。",
        question: "今晚只剩升级房，每晚多付 40 美元。您看可以吗？",
        hint: "前台知道房间吵，还不知道你的预算。试着说出你能接受的价格，再约个时间问空房。",
        choices: [
          [
            "昨晚电梯一直响，我都没睡好。",
            "很抱歉打扰您休息了。要先帮您留着那间升级房吗？",
            "不用留了，谢谢。还有其他不用加价的选择吗？",
            "今晚同价的房都满了。明早我再帮您查查，可以吗？",
          ],
          [
            "我想保持原价。明早能再帮我查一下吗？",
            "明早九点我可以再查。到时打电话到您房间，好吗？",
            "好的，谢谢。换之前请先帮我确认价格。",
            "没问题。要是九点还没有空房，需要我晚些时候再联系您吗？",
          ],
        ],
        notes: [
          "你说清了噪声的影响，前台仍在等你决定是否加价。",
          "「保持原价」说清了预算，「明早」让前台能给出具体时间。房间还没订下。",
        ],
      },
    },
    deadline: {
      group: "work",
      en: {
        title: "The Monday deadline",
        name: "Alex",
        role: "Project lead",
        caller: "Proposal writer",
        goal: "Offer a draft without promising final approval",
        facts: "The client wants the final proposal on Monday.",
        assumptions:
          "Final delivery requires approval. The reviewer has not confirmed a time. A draft is not a final delivery.",
        question: "The client needs this on Monday. Can I tell them it’ll be ready?",
        hint: "Separate what you can deliver yourself from what depends on someone else.",
        choices: [
          [
            "I can send you a draft on Friday.",
            "Will that be ready for the client, or does it still need approval?",
            "It still needs approval. I can check with the reviewer today.",
            "When should we update the client?",
          ],
          [
            "I can send a draft on Friday. Can we confirm the review time before promising Monday?",
            "I’ll check the reviewer’s schedule. What can we show the client in the meantime?",
            "Let’s share the outline and mark the draft as pending approval.",
            "I’ll ask whether the outline is enough for now. When will you have it?",
          ],
        ],
        notes: [
          "A date for the draft still leaves approval open.",
          "“Before promising Monday” makes the dependency clear. The review time is still unknown.",
        ],
      },
      zh: {
        title: "周一交付",
        name: "Alex",
        role: "项目负责人",
        caller: "起草方案的同事",
        goal: "给出初稿时间，保留审批余地",
        facts: "客户想在周一收到最终方案。",
        assumptions: "定稿需要审批，审批人还没有确认时间。初稿不能当作定稿交付。",
        question: "客户周一就要方案。我能跟他们说到时一定交吗？",
        hint: "把你能确定的交付时间和还需要别人确认的环节分开说。",
        choices: [
          [
            "周五我可以先给你初稿。",
            "那一版可以直接发给客户，还是要等审批？",
            "还要等审批，我今天就去问时间。",
            "那咱们什么时候给客户回信？",
          ],
          [
            "周五我能交初稿。先确认审批时间，再答复客户周一能不能交定稿，可以吗？",
            "好，我去问审批时间。这期间能先给客户看点什么？",
            "先给客户看提纲，初稿注明还在等审批。",
            "我问问客户能不能先看提纲。你什么时候能给我？",
          ],
        ],
        notes: [
          "你说了初稿时间，审批进度还不明确。",
          "「先确认审批时间」说清了交付条件，周一定稿还没有得到承诺。",
        ],
      },
    },
    interview: {
      group: "work",
      en: {
        title: "Changing careers",
        name: "Nina",
        role: "Interviewer",
        caller: "Job applicant",
        goal: "Use one support case to explain your move into product design",
        facts: "You spent three years in customer support. Your portfolio includes a new returns page.",
        assumptions: "You sketched the page after fielding repeat calls. A designer built the final version.",
        question: "Why leave customer support for product design?",
        hint: "Pick one call you kept getting. What did you change on the page yourself?",
        choices: [
          [
            "I know our customers well and I enjoy design.",
            "Can you give me an example of those two things coming together?",
            "People kept calling to find the return label. I sketched a simpler page.",
            "What did you move, and why?",
          ],
          [
            "I kept getting calls about missing return labels. I wanted to fix the page once for everyone.",
            "Which part of the redesign was yours?",
            "I sketched a label button beside each order. A designer built the final page.",
            "How would you check whether people can find it now?",
          ],
        ],
        notes: [
          "Your interest comes through. Nina still needs a concrete example.",
          "The repeated calls explain the switch. The sketch makes your contribution clear.",
        ],
      },
      zh: {
        title: "转行面试",
        name: "宁欣",
        role: "面试官",
        caller: "求职者",
        goal: "用一次客服经历解释为什么想转做产品设计",
        facts: "你做了三年客服，作品集里有一个退货页面改版项目。",
        assumptions: "你接到许多类似的咨询后画了草图，最终页面由设计师完成。",
        question: "做了三年客服，怎么想到转做产品设计了？",
        hint: "想想哪类电话你接得最多。那张草图里，你亲手改了什么？",
        choices: [
          [
            "我比较了解用户，自己也喜欢设计。",
            "能举个把这两点结合起来的例子吗？",
            "老有人打来问退货单在哪儿，我就画了个更简单的页面。",
            "你把什么挪到了哪儿？为什么？",
          ],
          [
            "总有人打来问退货单在哪儿。我就想，能不能改一次页面，让大家都找得到？",
            "那这次改版里，哪些是你做的？",
            "我画了草图，把退货单按钮放在每笔订单旁边。最后由设计师做成页面。",
            "改完以后，你会怎么验证大家找不找得到？",
          ],
        ],
        notes: [
          "你说了兴趣，面试官还想听一个具体例子。",
          "重复的来电解释了转行的动机，草图也交代了你在项目中的贡献。",
        ],
      },
    },
    raise: {
      group: "work",
      en: {
        title: "Asking for a raise",
        name: "Sam",
        role: "Manager",
        caller: "Team member",
        goal: "Make a case for a raise and agree on a date to follow up",
        facts:
          "You took over training new hires six months ago. They now work independently in two weeks instead of four.",
        assumptions: "Your manager can recommend a raise. The department reviews requests next month.",
        question: "You wanted to talk about pay. What’s changed since our last review?",
        hint: "Connect the extra responsibility to a result. What do you want Sam to do next?",
        choices: [
          [
            "I’ve been working longer hours for six months.",
            "Where’s the extra time going?",
            "I’ve taken over training. New hires are up to speed two weeks sooner.",
            "Can you bring the training records to our next meeting?",
          ],
          [
            "Since I took over training, new hires get up to speed in half the time. Could you put me forward for a raise?",
            "I can submit a request next month. What increase did you have in mind?",
            "I’d like eight percent. Could we review the numbers together on Friday?",
            "Friday morning could work. Can you send me the figures first?",
          ],
        ],
        notes: [
          "Extra hours explain the pressure. Sam still needs to know what you took on.",
          "The shorter training time supports your request. Friday is a chance to review it together.",
        ],
      },
      zh: {
        title: "开口谈加薪",
        name: "周岚",
        role: "直属主管",
        caller: "团队成员",
        goal: "说清加薪理由，约好跟进时间",
        facts: "半年前你接手了新人培训。新人独立上手的时间从四周缩短到两周。",
        assumptions: "主管可以提名加薪，部门下个月集中评审。",
        question: "你想聊聊薪资。和上次考核相比，有什么变化？",
        hint: "接手新工作后，团队得到了什么？接下来希望主管帮你做什么？",
        choices: [
          [
            "这半年我加班比以前多了不少。",
            "主要是哪些事情占了时间？",
            "我接手了培训，现在新人能提前两周独立上手。",
            "下次见面能带上培训记录吗？",
          ],
          [
            "我接手培训后，新人上手时间缩短了一半。您能帮我申请加薪吗？",
            "下个月可以报上去。你期望调多少？",
            "我希望能涨百分之八。咱们周五能一起过一下数据吗？",
            "周五上午应该行，你能先把数据发我看看吗？",
          ],
        ],
        notes: [
          "加班说出了压力，主管还需要知道你多承担了什么。",
          "培训周期缩短给了主管提名的理由，周五可以再一起核对依据。",
        ],
      },
    },
    scope: {
      group: "work",
      en: {
        title: "One more revision",
        name: "Helen",
        role: "Client",
        caller: "Freelance designer",
        goal: "Keep the layout work paid and offer a quick fix within budget",
        facts:
          "Both rounds of poster revisions are complete. The client wants a new layout before printing tomorrow.",
        assumptions:
          "You can fix the headline today at no charge. A new layout needs a separate quote and one more day.",
        question: "Could you redo the layout tonight and keep the price the same?",
        hint: "Find out what’s bothering Helen. What can you change before the print deadline?",
        choices: [
          [
            "We’ve already used both rounds of revisions.",
            "So what am I supposed to send to the printer tomorrow?",
            "What bothers you most about the current poster?",
            "The date is easy to miss. Can you make it stand out?",
          ],
          [
            "I can adjust the headline today for free. A new layout needs a quote and an extra day. What’s the main issue?",
            "People keep missing the date. Could that go in the headline?",
            "Yes, I can add it in bold. Could you check a proof at five?",
            "I’ll be in a meeting. Could I see it by four?",
          ],
        ],
        notes: [
          "The limit is clear. Helen still has a print deadline to meet.",
          "Two options give Helen a reason to name the problem. Check the proof time before committing.",
        ],
      },
      zh: {
        title: "客户又要改稿",
        name: "何悦",
        role: "客户",
        caller: "自由设计师",
        goal: "整版重排另收费，同时给出预算内的改法",
        facts: "海报约好的两轮修改都已完成，客户想在明天送印前重新排版。",
        assumptions: "今天可以免费微调标题。整版重排需要另行报价，多用一天。",
        question: "今晚能重新排版吗？费用还按原来的算，行吗？",
        hint: "先弄清客户最想解决的问题。送印之前，哪些小改动来得及做？",
        choices: [
          [
            "咱们约好的两轮修改都用完了。",
            "可明天就要送印了，我拿什么去印？",
            "现在这版您最不满意的是哪儿？",
            "活动日期太容易看漏了，能不能醒目一点？",
          ],
          [
            "今天可以免费调一下标题。重排得另报价，多用一天。您最想改哪儿？",
            "大家总看漏日期。能把日期放进标题里吗？",
            "可以，我把日期加粗。五点您方便看一眼样稿吗？",
            "五点我在开会，四点前能看到吗？",
          ],
        ],
        notes: [
          "你说清了修改次数，客户还在担心送印时间。",
          "有了两种选择，客户说出了真正的困扰。接下来要确认看稿时间。",
        ],
      },
    },
    presentation: {
      group: "study",
      en: {
        title: "Defending your results",
        name: "Dr. Lin",
        role: "Professor",
        caller: "Student presenter",
        goal: "Defend what your group found and explain how you’d test it further",
        facts:
          "Eight of ten classmates found a book faster with your group’s new library map. Everyone tried the old map first.",
        assumptions: "Both trials used the same book. No one outside your class has tried the map.",
        question: "How do you know they weren’t just faster the second time around?",
        hint: "What did you actually measure? Change one detail of the next test to check for practice effects.",
        choices: [
          [
            "Eight out of ten were faster. That seems pretty convincing.",
            "How many of those eight tried the new map first?",
            "None. They might have remembered where the book was.",
            "How could you separate the effect of practice from the map itself?",
          ],
          [
            "We can’t rule that out. Eight were faster with the new map, but everyone had seen the book’s location.",
            "How would you change the test?",
            "I’d randomly assign each new participant one map and time the same search.",
            "Who would you recruit beyond your own class?",
          ],
        ],
        notes: [
          "The count is useful. It leaves the order of the two trials unexplained.",
          "You kept the observation and acknowledged the uncertainty. One map per person removes repeat searches.",
        ],
      },
      zh: {
        title: "小组答辩",
        name: "林老师",
        role: "答辩老师",
        caller: "小组汇报人",
        goal: "讲清实验结果的局限，提出下一步验证方法",
        facts: "十名同班同学中，八人用小组设计的新图书馆地图找书更快。所有人都先用了旧地图。",
        assumptions: "两次找的是同一本书，其他班的同学还没试过。",
        question: "第二次找得快，会不会只是因为已经走过一遍了？",
        hint: "先说实际测到了什么。下一次怎么安排，能排除记住路线的影响？",
        choices: [
          [
            "十个人里有八个更快，我觉得挺有说服力的。",
            "这八个人里，有几个先用的是新地图？",
            "一个也没有。他们确实可能记住了书的位置。",
            "那怎么分清是路线熟了，还是地图更好用？",
          ],
          [
            "有可能。八个人用新地图时更快，但他们都已经知道书在哪儿了。",
            "如果再做一次，你会怎么改？",
            "我会找一批新同学，随机分配新旧地图，每人只找一次同一本书，再比较用时。",
            "除了自己班，你们还打算找哪些人来试？",
          ],
        ],
        notes: [
          "人数说清了，老师问的先后顺序还没解释。",
          "你保留了观察结果，也承认了局限。每人只找一次，可以避免重复走同一条路。",
        ],
      },
    },
    refund: {
      group: "life",
      en: {
        title: "Faulty headphones",
        name: "Lin",
        role: "Returns clerk",
        caller: "Customer",
        goal: "Get a refund to your card and find out how long it takes",
        facts: "You bought the headphones yesterday. The left side keeps cutting out. You have the receipt.",
        assumptions:
          "The shop can swap them today. A refund needs a quick test and the receipt. Card refunds take three to five business days.",
        question: "I have the same model in stock. Shall I get you a new pair?",
        hint: "Say which option you want. What could you show the clerk to help them check the fault?",
        choices: [
          [
            "I’m worried the next pair will do the same thing.",
            "How about trying a different model?",
            "I’d prefer a refund. I’ve got the receipt with me.",
            "Could you show me when the sound cuts out? I’ll need to test them first.",
          ],
          [
            "I’d like a refund to my card. Can we test them now? Here’s the receipt.",
            "Sure. Does the sound cut out on both sides?",
            "Just the left. If you hear it too, when will the money be back on my card?",
            "It takes three to five business days once I put the refund through. Can we try a song?",
          ],
        ],
        notes: [
          "The clerk heard your concern about this model and offered a different one. You still need to ask for a refund.",
          "You named the payment method and offered a way to check the fault. The refund still depends on that test.",
        ],
      },
      zh: {
        title: "耳机退货",
        name: "小林",
        role: "售后店员",
        caller: "顾客",
        goal: "争取原路退款，问清到账时间",
        facts: "耳机是昨天买的，左耳总是断断续续的。你带了小票。",
        assumptions: "店里可以当场换同款。退款前要看小票、试出故障，原路退款需要三到五个工作日到账。",
        question: "同款还有货。给您换一副新的行吗？",
        hint: "先说你想怎么处理。你手上有什么能帮店员核实故障？",
        choices: [
          [
            "我怕换一副还是这样。",
            "那您要不要试试别的款？",
            "我还是想退货，小票也带来了。",
            "退款前得先试一下。您能给我演示一下什么时候会断吗？",
          ],
          [
            "我想原路退款。这是小票，能现在试一下吗？",
            "可以。是两边都会断吗？",
            "只有左边。要是您也听出来了，退的钱多久能到账？",
            "办完退款要三到五个工作日。咱们放首歌试试？",
          ],
        ],
        notes: [
          "「怕换一副还是这样」让店员想到换个款式。你还得说出想退货。",
          "你说明了退款方式，也主动配合检查。还得等店员确认故障才能办退款。",
        ],
      },
    },
    repair: {
      group: "life",
      en: {
        title: "The leaking sink",
        name: "Chen",
        role: "Landlord",
        caller: "Tenant",
        goal: "Arrange a repair this week and agree on a time to hear back",
        facts:
          "The kitchen sink has been leaking for a week. Two visits have fallen through. The cabinet is damp.",
        assumptions:
          "The usual plumber is away. The landlord can call another plumber today but needs to know when someone will be home.",
        question: "My plumber’s away until next week. Can it wait a few more days?",
        hint: "Describe what’s getting worse. Offer a time you can let someone in and ask when you’ll hear back.",
        choices: [
          [
            "We’ve already had two visits fall through.",
            "I know, I’m sorry. Is the bucket still catching the water?",
            "It is, but the cabinet’s damp now. Can we try another plumber?",
            "I can call someone today. When will you be home?",
          ],
          [
            "The cabinet’s getting damp. Could another plumber come tomorrow morning?",
            "I can ask. What time can you let them in?",
            "Any time between nine and noon. Can you text me by six today either way?",
            "Yes, I’ll text by six. If tomorrow’s full, what other day works for you?",
          ],
        ],
        notes: [
          "You brought up the missed visits. The landlord still needs to hear what has changed under the sink.",
          "A damp cabinet gives a reason to act. A text by six gives you a clear next step even if no visit is available.",
        ],
      },
      zh: {
        title: "催房东维修",
        name: "老陈",
        role: "房东",
        caller: "租客",
        goal: "争取本周上门维修，约好房东回复的时间",
        facts: "厨房水槽漏水一周了，约了两次都没人来，下面的柜子已经受潮。",
        assumptions: "常找的师傅出门了。房东今天能联系另一位师傅，得先知道租客什么时候在家。",
        question: "我常找的师傅下周才回来。你看能再等几天吗？",
        hint: "说说漏水带来了什么新麻烦。你什么时候能开门，想几点前收到回信？",
        choices: [
          [
            "之前约了两次都没人来啊。",
            "是，挺不好意思的。那个桶还接得住吗？",
            "接得住，可柜子已经受潮了。能换个师傅吗？",
            "我今天再找人问问。你什么时候在家？",
          ],
          [
            "柜子都受潮了。能换个师傅明早来吗？",
            "我可以问问。你明早几点方便开门？",
            "九点到十二点都行。约没约上都麻烦您今天六点前回个消息，好吗？",
            "行，六点前我给你回信。要是明早约满了，你哪天还方便？",
          ],
        ],
        notes: [
          "你提醒了房东之前两次失约的事，还可以补一句漏水造成的新麻烦。",
          "柜子受潮说明了为什么着急。约好六点前回信，即使没约上也有个准信。",
        ],
      },
    },
    rebook: {
      group: "life",
      en: {
        title: "A cancelled train",
        name: "Zhou",
        role: "Ticket agent",
        caller: "Passenger",
        goal: "Reach Hangzhou before 3 pm for a friend’s wedding",
        facts: "Your train to Hangzhou was cancelled. You can leave earlier and change trains once.",
        assumptions:
          "The next direct train arrives at 4 pm. An earlier route via Jiaxing arrives at 2 pm with a 20-minute transfer. Both legs need a seat check.",
        question: "The next direct train gets in at four. Shall I switch you to that one?",
        hint: "Tell the agent when you need to arrive. What are you willing to change about the journey?",
        choices: [
          [
            "Is there an earlier direct train?",
            "That’s the first direct train with seats. What time do you need to be there?",
            "Before three for a wedding. I can change trains if I need to.",
            "There’s a route via Jiaxing that gets in at two. Shall I check for seats?",
          ],
          [
            "I need to be in Hangzhou before three. Is there a route with one change?",
            "You could arrive at two via Jiaxing. You’d have twenty minutes to change trains.",
            "Could you check both legs for seats before changing my ticket?",
            "Of course. If one leg is full, would you like me to check a different route?",
          ],
        ],
        notes: [
          "Asking for a direct train limited the search. The agent needs your arrival deadline to find other options.",
          "An arrival time and one change gave the agent a workable route. Seats on both trains still need checking.",
        ],
      },
      zh: {
        title: "火车停运改签",
        name: "小周",
        role: "车站售票员",
        caller: "旅客",
        goal: "下午三点前赶到杭州，参加朋友的婚礼",
        facts: "你去杭州的车停运了。你可以提前出发，也能接受换乘一次。",
        assumptions:
          "下一趟直达车下午四点到。早点出发，在嘉兴换乘，下午两点能到，中间有二十分钟换车。两段都要查余票。",
        question: "下一趟直达车下午四点到。给您改到这趟吗？",
        hint: "说出最晚几点要到。为了赶上婚礼，你能接受怎么走？",
        choices: [
          [
            "直达的还有更早的吗？",
            "有票的直达车最早就是这趟。您几点前得赶到？",
            "下午三点前，我得去参加婚礼。换一次车也行。",
            "从嘉兴换车的话，两点就能到。帮您查查余票？",
          ],
          [
            "我得下午三点前到杭州。换一次车有合适的吗？",
            "在嘉兴换车，下午两点能到。中间有二十分钟换乘。",
            "麻烦先查一下两段是不是都有票，再帮我改签。",
            "好的。要是有一段没票，还需要帮您查别的线路吗？",
          ],
        ],
        notes: [
          "只问直达车，售票员就只查了直达车。说出最晚到达时间，才好一起找其他走法。",
          "你说清了几点要到，也给了换乘的余地。两段车票都还要查，改签还没办好。",
        ],
      },
    },
    roommate: {
      group: "people",
      en: {
        title: "Late-night calls",
        name: "Leo",
        role: "Roommate",
        caller: "Roommate on the early shift",
        goal: "Agree on a quiet place for calls after eleven",
        facts:
          "Your bedroom shares a wall with the living room. Last night’s call woke you up. You get up at six.",
        assumptions:
          "Leo calls family overseas around midnight because of the time difference. Leo’s room is across the hall.",
        question: "I wore headphones last night. Could you still hear me?",
        hint: "What sound travelled through the wall? Suggest a way for Leo to keep calling home.",
        choices: [
          [
            "Yes, I could hear every word. Could you keep it down?",
            "I thought I was being quiet. Do you want me to call earlier?",
            "I know the time difference makes that hard. Could you call from your room?",
            "I can try that tonight. Will you tell me tomorrow if it helped?",
          ],
          [
            "I could hear your voice through the wall. After eleven, could you take calls in your room?",
            "Sure. If a call starts at ten, can I finish it on the sofa?",
            "Could you move at eleven if you’re still talking? I’m up at six.",
            "Okay. Can we be a bit more flexible on weekends?",
          ],
        ],
        notes: [
          "“Keep it down” leaves Leo guessing which change would help.",
          "You named the sound, the time and a place. Leo can ask about calls already in progress.",
        ],
      },
      zh: {
        title: "室友深夜通话",
        name: "小磊",
        role: "合租室友",
        caller: "上早班的室友",
        goal: "和室友商量好晚上十一点后在哪儿打电话",
        facts: "你的卧室跟客厅只隔一堵墙。昨晚你被说话声吵醒了，早上六点还得起床。",
        assumptions: "小磊的家人在国外，时差让他们只能在半夜十二点左右通话。小磊的卧室在走廊另一头。",
        question: "我昨晚戴耳机了。你那边还能听见吗？",
        hint: "说清楚隔墙传来的是什么声音，想个让室友照常跟家人通话的办法。",
        choices: [
          [
            "你说的每个字我都能听见，能小声点吗？",
            "我还以为自己挺小声的。要不我早点打？",
            "有时差，提前也挺难的。你能回自己房间打吗？",
            "那我今晚试试。明天你告诉我还有没有声音，行吗？",
          ],
          [
            "隔着墙能听见你说话。晚上十一点以后，能回你房间打吗？",
            "行啊。那要是十点就接了，能在沙发上聊完吗？",
            "我六点就得起床。十一点还没聊完的话，能挪一下吗？",
            "行，周末能不能稍微晚一点？",
          ],
        ],
        notes: [
          "「小声点」比较难拿捏，室友还在猜你希望怎么调整。",
          "说清声音从哪来、几点换地方，室友就能接着问聊到一半怎么办。",
        ],
      },
    },
    apology: {
      group: "people",
      en: {
        title: "An empty seat",
        name: "Jo",
        role: "Close friend",
        caller: "Friend who missed the show",
        goal: "Own the missed promise and offer to make amends at Jo’s pace",
        facts:
          "You promised to attend Jo’s stage debut. You worked late and didn’t send a message until after the show.",
        assumptions:
          "Jo saved you a seat and looked for you during the curtain call. Jo may need time before meeting up.",
        question: "I kept looking at that empty seat. Why didn’t you text me?",
        hint: "Which part was in your control? Leave room for your friend to say how it felt.",
        choices: [
          [
            "Work ran late. I really thought I could make it.",
            "Even five minutes before the show, you couldn’t send one text?",
            "I could have. I’m sorry I left you waiting.",
            "I was so nervous up there. Can I tell you what that felt like?",
          ],
          [
            "I kept hoping I’d make it and left you waiting. I’m sorry. Can we talk?",
            "I’m still upset. I don’t want to meet tonight.",
            "I understand. Would it be okay if I checked in on Sunday?",
            "You can text me then. Can we leave plans open for now?",
          ],
        ],
        notes: [
          "Working late explains the empty seat. Jo is still asking about the missing text.",
          "You took responsibility for the wait. Asking first lets Jo decide when to talk.",
        ],
      },
      zh: {
        title: "错过朋友的首演",
        name: "小乔",
        role: "好朋友",
        caller: "错过首演的朋友",
        goal: "为失约道歉，给朋友时间决定怎么和好",
        facts: "你答应去看小乔第一次登台。那天加班，你直到散场才发消息。",
        assumptions: "小乔给你留了座位，谢幕时还在找你。小乔可能暂时不想见面。",
        question: "我一直往那个空位看。你怎么连条消息都没发？",
        hint: "当时有哪些事是你能做到的？也留点时间听朋友说说那天的感受。",
        choices: [
          [
            "那天加班，我真以为自己赶得上。",
            "哪怕开场前五分钟，你也没空发条消息吗？",
            "我有时间发的。对不起，让你一直等我。",
            "我当时站在台上特别紧张。你愿意听我说说吗？",
          ],
          [
            "我光想着也许还赶得上，让你白等了。对不起，咱们能聊聊吗？",
            "我心里还挺难受的，今晚不想见面。",
            "我明白。那我周日再给你发条消息，行吗？",
            "发消息可以。见面的事能先不定吗？",
          ],
        ],
        notes: [
          "加班解释了为什么没到场，小乔还想知道你为什么没提前说。",
          "你承认让朋友白等了，也让对方有机会决定什么时候聊。",
        ],
      },
    },
    teamwork: {
      group: "study",
      en: {
        title: "Whose slides?",
        name: "Kai",
        role: "Project partner",
        caller: "Student assembling the slides",
        goal: "Split the unfinished work and agree when to check it together",
        facts:
          "You finished the introduction. Kai’s two charts and captions are missing. You present together tomorrow morning.",
        assumptions:
          "Kai has a shift until seven tonight and can work for an hour afterwards. Both of you have the survey data.",
        question: "I’m working until seven. Could you do my charts too?",
        hint: "What can you help with? Leave Kai a specific task and agree on a time to compare work.",
        choices: [
          [
            "I can do one chart. Could you do the other?",
            "Which one do you want me to take? And who’s writing the captions?",
            "You take the age breakdown, I’ll take the ratings. We each write our own caption.",
            "Okay. What time do you need my slide?",
          ],
          [
            "I can set up the slides. Can you add both charts and captions by eight?",
            "I’ve only got an hour. Could you write the captions if I make both charts?",
            "Yes, if I have the charts by seven forty. Can we check everything at eight?",
            "That works. If I get stuck on the first chart, when should I flag it?",
          ],
        ],
        notes: [
          "One chart each sounds fair. You still need to divide the topics and captions.",
          "A handoff time makes the next step clear. Kai can now flag a delay before you start writing.",
        ],
      },
      zh: {
        title: "小组作业分工",
        name: "阿凯",
        role: "同组同学",
        caller: "负责合并幻灯片的同学",
        goal: "分清剩下的工作，约好一起检查的时间",
        facts: "你已经写好开场。阿凯负责的两张图和配文还没交，明早你们就要一起上台。",
        assumptions: "阿凯今晚七点才下班，之后有一小时能做作业。两人手里都有问卷数据。",
        question: "我七点才能下班。那两张图你能顺手帮我做了吗？",
        hint: "你能帮到哪一步？给阿凯留一项明确的任务，再约个时间一起看。",
        choices: [
          [
            "我可以做一张，另一张你来行吗？",
            "那我做哪一张？图下面的说明谁写？",
            "你做年龄分布，我做满意度，各自给自己的图写说明。",
            "好，那我几点前把这页发给你？",
          ],
          [
            "我来排版。两张图和配文你能在八点前补上吗？",
            "我只有一小时。要不我把图都做了，你帮忙写配文？",
            "行，七点四十前把图发我，咱们八点一起检查，好吗？",
            "可以。要是第一张图就卡住了，我最晚几点跟你说？",
          ],
        ],
        notes: [
          "一人一张听起来公平，具体做哪张、谁写说明还得再商量。",
          "约好交图的时间，你就能留出时间写配文。阿凯也知道有困难得提前说。",
        ],
      },
    },
  };

  // An intent cue is independent of the practice examples and coaching notes.
  // Match the caller's topic, give the model a short in-role example, then
  // check that the generated line still addresses the selected topic. A null
  // pattern only applies to the opening turn.
  const directions = {
    hotel: {
      tone: "礼貌、利落。查房和核价都由你负责，不能确认有房。",
      avoid:
        /有空房|有房|已(?:经)?换|换好|(?:价格|房价)(?:是|为)|每晚(?:价格)?是|价格不变|原价就行|您(?:先|帮我|来)(?:确认|查)|请.*(?:确认|核对|查)|帮我|再来|保证/,
      cues: [
        [/核价|确认.*价|换之前|换房前/, "换房前我先核对房价。", /我.*价/],
        [/同价|原价|加价|加钱|明早|明天|再查/, "明早九点我再查同价房。", /(?:明早|九点|9点).*查/],
        [/吵|响|睡|电梯/, "抱歉吵到您了。您考虑升级吗？", /抱歉|对不起|休息/],
        [null, "查完给您回电话，行吗？", /电话|联系/],
      ],
    },
    deadline: {
      tone: "直截了当。你对接客户，同事负责写方案，审批尚未确定。",
      avoid: /一定能交|保证交|周一(?:能|可以|就)交|已.*批[准过]|我(?:周五|来|能|会).*初稿|初稿初稿/,
      cues: [
        [/提纲|大纲|先看/, "那提纲什么时候能给我？", /提纲|大纲/],
        [/审批|确认|审核/, "等审批的时间，能先给客户看什么？", /客户|先发|先看/],
        [/初稿|草稿/, "初稿能直接发给客户吗？", /初稿|草稿/],
        [null, "何时能给客户回信？", /客户|回信/],
      ],
    },
    interview: {
      tone: "好奇、敏锐。由你来提问，让求职者讲具体细节，不评价对方。",
      avoid: /我(?:做|画|想|负责|当|曾)|你可以|建议|很不错|很好|创新思维|接下来.*计划/,
      cues: [
        [/测试|验证|数据|对比|反馈/, "怎么验证改版效果？", /改版|指标|效果|变化/],
        [/按钮|旁边|位置|设计师/, "怎么验证用户找起来更容易了？", /测试|验证|用户|效果|更容易|比较|判断/],
        [/草图|画|改了|设计了/, "你的草图里，具体改动了哪儿？", /图|改|具体/],
        [/退货|页面|咨询|打来/, "这次改版你亲手做了哪部分？", /改|负责|动手|做/],
        [null, "能举个做客服时的例子吗？", /举|例|比如|具体/],
      ],
    },
    raise: {
      tone: "务实，不绕弯子。你能提名，部门评审，不能承诺涨薪。",
      avoid:
        /帮我|给我(?:申请|提名|涨|加薪)|我(?:接手|对薪资|负责培训|希望.*薪)|批准|保证|肯定能|已经.*提名|给你|你们能涨|你.*决定/,
      cues: [
        [/涨幅|百分|%|过一下|看数据/, "能先把培训前后的数据发我吗？", /数据|培训|记录/],
        [/申请|提名|加薪|调薪|涨薪/, "我可以提名。你期望涨多少？", /期望|预期|想涨|希望|期待|涨幅/],
        [/培训|新人|效率/, "手边有新人培训的记录吗？", /培训|新[人员]|记录|数据/],
        [null, "这半年你多承担了哪些工作？", /任务|工作|负责|承担/],
      ],
    },
    scope: {
      tone: "着急送印的客户。海报由设计师修改，你提需求、看样稿。",
      avoid: /我(?:来|会|可以|帮|负责)(?:改|调|重排|设计)|您方便看|另行报价/,
      cues: [
        [/样稿|加粗|发给|看一眼/, "能先发张局部图给我看看吗？", /局部|图|预览|样稿/],
        [/哪|标题|日期|微调/, "我怕大家看漏日期，能放进标题吗？", /日期|活动时间/],
        [null, "那今天还来得及改哪儿？", /今天|来得及|改/],
      ],
    },
    presentation: {
      tone: "严谨的老师，只提问，让学生自己解释实验，不替学生作答。",
      avoid: /我们|我会|我觉得|我打算|你可以|建议/,
      cues: [
        [/随机|分组|分配|新同学|只找一次/, "除了本班同学，还会找谁来试？", /谁|班|抽样|代表性/],
        [/知道|记住|熟悉|走过|有可能/, "下次怎么排除记住路线的影响？", /记|熟|路线|排除/],
        [null, "有人是先用新地图的吗？", /先|顺序|第一次/],
      ],
    },
    refund: {
      tone: "耐心的店员。必须先验票和试出故障才能退款，不保证立即到账。",
      avoid: /已经退|立刻到账|今天到账|现在就退|直接退|我要退|我想退|给我退|可以试用吗|试耳机没问题/,
      cues: [
        [/多久|几天|到[帐账]/, "办好退款后，要三到五个工作日。", /三到五个?工作日/],
        [/小票|试|演示|左边/, "能演示一下断音吗？", /试|演示|断/],
        [/退/, "咱们先看一下小票，您带了吗？", /小票|凭证/],
        [null, "那您是想退掉这副耳机吗？", /退款|退[掉货]|换/],
      ],
    },
    repair: {
      tone: "说话实在的房东。你负责联系师傅，租客开门，上门时间还没定。",
      avoid: /给我回|回复我|你联系|帮我修|师傅(?:会|能|一定|已经).*来|明早到|约好了|我在家|租客|房东/,
      cues: [
        [
          /回.*信|回.*消息|通知|几点前|六点|联系我/,
          "行，约没约上我都给你回信。",
          /我.*(?:回|联系|通知)|给你/,
        ],
        [/在家|都行|方便|开门/, "我先问问师傅，再给你回话。", /问|联系/],
        [null, "我换个师傅问问。你几点在家？", /在家|开门|几点/],
      ],
    },
    rebook: {
      tone: "清楚简洁的售票员。只介绍已知路线，先查两段余票，不能确认有票。",
      avoid:
        /有票了|都有票|票都有|有座|有余票|空余座位|可以改签|改好|已.*签|帮我|告诉我|我要去|请.*查|两点.*(?:直达|换车)|车程/,
      cues: [
        [/查|余票|有票|改签/, "我先看看两段的余票。", /先看|先查|我.*查|我.*核实/],
        [/换|转|三点|赶|婚礼/, "从嘉兴换车，下午两点到杭州。", /嘉兴.*两点到/],
        [null, "您最晚得几点到杭州？", /几点|最晚/],
      ],
    },
    roommate: {
      tone: "跟室友随意商量。夜里打电话的是你，被吵醒的是对方。",
      avoid: /你.*回.*房.*打|你.*小声|我.*早起|我.*起床|你吵|听见你|挪.*床|六点|讨论/,
      cues: [
        [/还没|没聊完|挪|起床/, "行，到点我就回屋接着聊。", /回屋|回房|我.*[房屋]/],
        [/房间|卧室|屋|回房/, "行，我今晚回自己屋里打。", /回.*[屋房]|卧室/],
        [null, "我回自己屋里打，会好点吗？", /回.*[屋房]|卧室/],
      ],
    },
    apology: {
      tone: "你是演出的人，仍然失落。朋友没来，别替对方道歉，先别定见面时间。",
      avoid: /我.*没去|对不起|我.*加班|没关系|原谅|周日见|见面吧|约好|去找你/,
      cues: [
        [/消息|周日|发给|再联系/, "发消息可以，见面先缓缓吧。", /发|消息|缓缓/],
        [/对不起|抱歉|聊|难过/, "谢幕的时候，我还在看那个空位。", /谢幕|空位|失落|座位/],
        [null, "那你怎么没早点告诉我呢？", /早|提前|说一声/],
      ],
    },
    teamwork: {
      tone: "同组同学，说话随和。图是你的任务，七点下班后只有一小时。",
      avoid: /七点前|我来排版|我负责合并|保证|肯定能|联系我|帮我做/,
      cues: [
        [/检查|发我|给我|发给我/, "万一画图卡住了，最晚几点找你？", /卡|几点|最晚/],
        [/分布|满意度|各自/, "那咱俩什么时候对一下图？", /时间|对|几点/],
        [/一张|一人/, "那我来做哪张图？", /哪.*图/],
        [null, "我做两张图，你能帮忙写配文吗？", /配文|说明/],
      ],
    },
  };
  const D = globalThis.RehearsalDialogue;
  function start(id, language) {
    const story = stories[id][language];
    return D.create({ ...story, sample: id, language }, story.question);
  }
  function storyFor(session) {
    const { sample, language } = session.scene;
    return Object.hasOwn(stories, sample) ? stories[sample][language] : null;
  }
  // Only a verbatim example answer and its matching reaction count as a scripted take.
  function cue(session, q) {
    const story = storyFor(session);
    if (!story || !q.parentId) return 0;
    const parent = D.get(session, q.parentId);
    if (parent.parentId === null) {
      return 1 + story.choices.findIndex((c) => c[0] === q.answer && c[1] === q.text);
    }
    if (D.get(session, parent.parentId).parentId !== null) return 0;
    const i = cue(session, parent);
    const c = story.choices[i - 1];
    return c && c[2] === q.answer && c[3] === q.text ? i : 0;
  }
  function choices(session, q) {
    const story = storyFor(session);
    if (!story) return [];
    if (!q.parentId) return story.choices.map(([answer, reaction], index) => ({ answer, reaction, index }));
    const i = cue(session, q);
    if (!i || q.parentId !== "q0") return [];
    const [, , answer, reaction] = story.choices[i - 1];
    return [{ answer, reaction, index: 0 }];
  }
  globalThis.RehearsalScenes = { stories, directions, start, storyFor, cue, choices };
})();
