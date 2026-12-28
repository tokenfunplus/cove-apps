import {line,rules,valid} from './core.js'

// One transaction replaces a board in order, within Cove's 64-statement limit.
export const boardLimit=60
export function parseTasks(text,stamp){
  const tasks=[]
  for(const raw of text.split(/\r\n?|\n/)){
    const body=line(raw).replace(/^(?:[-*+•]|\d+[.)])(?:\s+|$)/u,'')
    const check=body.match(/^\[([ xX])\](?:\s+|$)/)
    const task=body.slice(check?.[0].length||0)
    if(!task)continue
    if(!valid(task,rules.step))throw RangeError('Task too long')
    tasks.push({task,done:check&&check[1]!==' '?stamp:0})
  }
  return tasks
}

export function templates(t){
  return [
    [t('Work','工作'),
      [t('Product demo','产品演示'),
        t('Pick the one decision the demo should support','明确这场演示要推动的决策'),
        t('Choose a real example and prepare the data','选择真实案例并准备演示数据'),
        t('Rehearse a three-minute walkthrough','排练三分钟的演示流程'),
        t('Save screenshots in case the demo fails','准备备用截图'),
        t('Send the follow-up with owners and deadlines','发出后续安排，标明负责人和期限')],
      [t('Job application','职位申请'),
        t('Highlight the three most important requirements','标出最重要的三项岗位要求'),
        t('Match each requirement to a past achievement','为每项要求找到一条过往成果'),
        t('Tailor the first page of my résumé','调整简历首页'),
        t('Check contact information and portfolio links','核对联系方式与作品集链接'),
        t('Submit and note a follow-up date','提交申请并记下跟进日期')],
      [t('Release','版本发布'),
        t('Freeze the list of changes and known issues','确定改动范围和已知问题'),
        t('Run the tests on a clean installation and an upgrade','分别测试全新安装和升级'),
        t('Check the rollback plan with the team','和团队确认回退方案'),
        t('Review the release notes and get approval','核对更新说明并取得批准'),
        t('Publish and verify the first download','发布并验证首次下载')]],
    [t('Study','学习'),
      [t('Exam prep','备考'),
        t('List the topics I struggle to explain','列出讲不清楚的知识点'),
        t('Try five practice questions without notes','不看笔记完成五道练习题'),
        t('Write down why I missed each question','分析每道错题的原因'),
        t('Explain the hardest topic out loud','口头讲解最难的知识点'),
        t('Schedule a second pass in two days','安排两天后再次复习')],
      [t('Read a paper','阅读论文'),
        t('Read the abstract and write one question','读摘要并提出一个问题'),
        t('Describe the main figure in my own words','用自己的话概括主要图表'),
        t('Check how the authors selected their sample','检查作者如何选取样本'),
        t('List one finding and one limitation','列出一项发现和一条局限'),
        t('Save the citation and a question to follow up','记录引文和待追踪的问题')],
      [t('Language','语言练习'),
        t('Choose a one-minute recording','选择一段一分钟的录音'),
        t('Listen once and note the main idea','听一遍并概括大意'),
        t('Look up three unfamiliar phrases','查三个不熟悉的短语'),
        t('Record myself repeating the passage','录下自己跟读的声音'),
        t('Retell the story without the transcript','脱稿复述故事')]],
    [t('Life','生活'),
      [t('Meal prep','备餐'),
        t('Check the fridge for food to use first','查看冰箱里要优先吃掉的食物'),
        t('Pick three dinners with shared ingredients','选三道能共用食材的晚餐菜品'),
        t('List missing ingredients by grocery aisle','按购物区域列出缺少的食材'),
        t('Shop and prep the vegetables','采购并处理蔬菜'),
        t('Portion and label leftovers','分装剩菜并标好日期')],
      [t('Moving day','搬家'),
        t('Confirm key pickup and elevator access','确认取钥匙时间和电梯使用安排'),
        t('Book a van and confirm the loading time','预约搬家车辆并确认装车时间'),
        t('Label each box with its destination room','按目标房间给纸箱贴标签'),
        t('Pack a separate bag for the first night','单独打包第一晚的必需品'),
        t('Photograph the empty rooms and return the keys','拍摄空房并交还钥匙')],
      [t('Weekend trip','周末出游'),
        t('Agree on dates and a spending limit','确定出行日期和预算上限'),
        t('Compare train times and book the return trip','比较列车时刻并预订往返车票'),
        t('Confirm the address and check-in time','确认住址和入住时间'),
        t('Save a walking route and a rainy-day alternative','保存步行路线和雨天备选方案'),
        t('Pack tickets, chargers and a change of clothes','带上车票、充电器和换洗衣物')]],
    [t('Creative','创作'),
      [t('Mini zine','小志'),
        t('Choose a theme and sketch a cover','确定主题并画出封面草图'),
        t('Collect eight images or short pieces','收集八张图或八段短文'),
        t('Arrange the pages and add captions','编排页面并加上图注'),
        t('Print a test copy and check the folds','打印样本并检查折痕'),
        t('Export a final PDF to share','导出最终版 PDF 用于分享')],
      [t('Photo book','相册'),
        t('Choose the date range for the collection','选定照片的时间范围'),
        t('Pick twenty photos and remove near duplicates','挑出二十张照片并剔除近似照片'),
        t('Pair photos into ten spreads','将照片配对排成十个跨页'),
        t('Check dates and spellings in each caption','核对每条图注的日期和拼写'),
        t('Review a proof at print size','按实际印刷尺寸审阅样张')],
      [t('Short film','短片'),
        t('Write a one-sentence premise','用一句话写出故事梗概'),
        t('Sketch six shots and list the props','画出六格分镜并列出道具'),
        t('Record each scene and a minute of room tone','拍摄场景并录一分钟环境音'),
        t('Cut a rough version and check the pacing','完成粗剪并检查节奏'),
        t('Add captions and check playback on a phone','添加字幕并在手机上检查播放效果')]]
  ]
}

export function localDay(d){
  return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}

export function shiftDay(day,delta){
  const d=new Date(day+'T12:00:00')
  d.setDate(d.getDate()+delta)
  return localDay(d)
}

// Local calendar boundaries also cover 23- and 25-hour days.
export function period(day,weekly){
  const d=new Date(day+'T00:00:00')
  if(!Number.isFinite(+d)||localDay(d)!==day)throw RangeError('Invalid date')
  if(weekly)d.setDate(d.getDate()-(d.getDay()+6)%7)
  const start=+d,first=localDay(d)
  d.setDate(d.getDate()+(weekly?6:0))
  const last=localDay(d)
  d.setDate(d.getDate()+1)
  const end=d.setHours(0,0,0,0)
  return {start,end,label:first===last?first:first+' – '+last}
}

export function recapText(t,label,{completed,checkpoints,tasks,steps,sessions,seconds}){
  const unit=(n,noun)=>n+' '+noun+(n===1?'':'s')
  const minutes=Math.floor(seconds/60),rest=seconds%60
  const duration=[minutes&&t(minutes+' min',minutes+' 分钟'),(!minutes||rest)&&t(rest+' sec',rest+' 秒')].filter(Boolean).join(' ')
  const lines=[t('Progress','进展')+' · '+label,
    t(unit(completed,'task')+' completed · '+unit(checkpoints,'checkpoint'),'完成 '+completed+' 项任务 · '+checkpoints+' 次存档'),
    t('Focus · '+unit(sessions,'session')+', ','专注 '+sessions+' 次，共 ')+duration]
  for(const [title,rows,total] of [[t('Completed','已完成'),tasks,completed],[t('Saved steps','已存档的下一步'),steps,checkpoints]]){
    if(!rows.length)continue
    lines.push('',title)
    for(const entry of rows)lines.push('• '+localDay(new Date(entry.stamp)).slice(5)+' · '+entry.name+' — '+entry.body)
    if(rows.length<total)lines.push(t('… and '+(total-rows.length)+' more','… 另有 '+(total-rows.length)+' 条'))
  }
  return lines.join('\n')
}
