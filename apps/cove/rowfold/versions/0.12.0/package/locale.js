// Only translate known interface strings. Table values and user labels stay verbatim.
const messages = new Map(`
Weights and limits|\u6743\u91cd\u4e0e\u9650\u5236
active|\u9879\u9650\u5236
More tools|\u66f4\u591a\u5de5\u5177
Ranked|\u5df2\u6392\u5e8f
Rank rows|\u5f00\u542f\u6392\u5e8f
Table|\u8868\u683c
Side by side|\u5e76\u6392\u6bd4\u8f83
Scenarios|\u65b9\u6848
Comparison view|\u6bd4\u8f83\u89c6\u56fe
Scenario name|\u65b9\u6848\u540d\u79f0
Keep scenario|\u4fdd\u7559\u65b9\u6848
Save the table to keep weights and limits. Filters follow the current view.|\u4fdd\u5b58\u8868\u683c\u5373\u53ef\u4fdd\u7559\u6743\u91cd\u548c\u9650\u5236\u3002\u7b5b\u9009\u6761\u4ef6\u8ddf\u968f\u5f53\u524d\u89c6\u56fe\u3002
first|\u4f18\u5148
Remove scenario|\u79fb\u9664\u65b9\u6848
Unranked|\u672a\u6392\u540d
Differences only|\u53ea\u770b\u5dee\u5f02
First three visible stars, in table order.|\u6309\u8868\u683c\u987a\u5e8f\u5bf9\u6bd4\u524d 3 \u4e2a\u53ef\u89c1\u7684\u6536\u85cf\u9879\u3002
First three results. Star two or three rows to choose your own.|\u663e\u793a\u524d 3 \u9879\uff0c\u6536\u85cf 2 \u81f3 3 \u884c\u53ef\u4ee5\u81ea\u9009\u5bf9\u6bd4\u3002
Best among these rows|\u6240\u9009\u884c\u4e2d\u7684\u6700\u4f18\u503c
Price + shipping|\u542b\u8fd0\u8d39\u603b\u4ef7
Ahead on|\u4f18\u52bf\u5728\u4e8e
vs|\u5bf9\u6bd4
Rowfold|成列
Web capture|网页采集
Collect from the web|从网页采集
Pick a title and a price in Chrome. Review the matching rows, compare prices and jump back to any item.|在 Chrome 点一个标题和一个价格，就能采集整列。核对后直接比价，点「定位」回到网页上的对应商品。
Already paired? In the Ask Cove sidebar, choose Apps → Rowfold → Pick from page.|已配对？打开 Ask Cove 侧栏，选择「小应用 → Rowfold → 点选网页」。
Try the demo|试试采集演示
Scan image or PDF|扫描图片或 PDF
Other ways to start|其他开始方式
Install Ask Cove in Chrome|在 Chrome 安装 Ask Cove
Find Ask Cove in the Chrome Web Store. If you already paired it with this Mac, skip to step 3.|在 Chrome 应用商店搜索 Ask Cove。已与这台 Mac 配对的用户可直接看第 3 步。
Pair with Cove on your Mac|与 Mac 上的 Cove 配对
In Cove Chat, go to Settings → General → Chrome extension.|在 Cove Chat 打开 Settings → General → Chrome extension。
Click Create pairing code in Cove. Within five minutes, paste it into Ask Cove and click Connect.|在 Cove 点 Create pairing code。5 分钟内将配对码粘贴到 Ask Cove，点「连接」。
Open Chrome setup|打开配对设置
Open a list in Chrome|在 Chrome 打开列表网页
Click Ask Cove in the toolbar. Choose Apps → Rowfold → Pick from page, then confirm Connect page.|点击工具栏的 Ask Cove，选择「小应用 → Rowfold → 点选网页」，然后点「连接网页」。
Pick one title and one price. Choose Review table, then Send to app.|点选一个标题和一个价格，再点「核对表格」和「发送到小应用」。
Try it without Chrome|无需连接浏览器
Apps → Rowfold|小应用 → Rowfold
Send to practice table|发送到练习表
Guide|指引
User guide|使用指引
Interactive guide|交互指引
Sample bookshop|模拟书店
Extensions|扩展程序
Start here|从这里开始
Try again|重新练习
Skip guide|跳过指引
Close guide|关闭指引
Open practice table|打开练习表
Practice book list|练习书单
Practice table · Set a budget, star a book and save to keep it.|练习表 · 试试设置预算、收藏图书，点「保存」后才会存入我的表格。
Paste my own list|粘贴自己的清单
Connect Ask Cove|连接 Ask Cove
Back to practice|回到练习
Back one step|上一步
Draft|草稿
Incoming|本次新增
Total rows|合计行数
Draft ready · Pick another page or save.|草稿已备份，可继续采集或保存。
Continuing your draft. Save when you finish collecting.|将继续上次的草稿，采集完成后再保存。
Append to a draft, then save when you finish collecting.|追加后会保留草稿，采集完成后再保存。
This table changed. Refresh and check the destination again.|表格已变化，请刷新并重新核对追加目标。
This table was removed. Save as a new table.|原表已删除，请另存为新表。
Refresh tables|刷新表格
Collect from this page|采集当前网页
Select text on the page. Right-click and choose Ask Cove.|在网页上选中文字，右键点击 Ask Cove。
Choose Use in Mini App. Turn on Include page link to keep the address.|点「发送到小应用」。想保留来源地址，可开启「附上网页链接」。
Choose Rowfold to save your selection.|选择 Rowfold（成列）保存选中的内容。
If you see Pick from page above, you can also pick a title and price to collect a whole list.|如果上方有「从网页选取」，也可以点一个标题和价格，自动采集整列。
The original list changed. Pick it again to review the differences.|原列表已变化，请重新点选并核对差异。
Check this match|请核对这一行
Same product link on another page|其他页面上有相同商品链接
Update|更新
Keep separate|单独新增
Skip|跳过
Saved row|已存行
Incoming row|本次采集
Add rows to|追加到
Match each column or leave it blank. Updates keep existing values.|请选择各列对应的字段，缺少的列可留空。更新时会保留原值。
Only the site name was shared.|仅分享了网站名。
Page link included. No row position.|已附网页链接，不含行位置。
The link was invalid. Saved the text and site name only.|网页链接无效，仅保存了文字和网站名。
Copy this address into Chrome. A text selection saves the page link without a row position.|复制地址到 Chrome 即可打开原页。选中文字时只保存网页链接，不含行位置。
Continue draft|继续草稿
Draft ready · Save to update this table.|已恢复草稿，保存后将更新原表。
Select a title to return to the page.|点标题返回来源网页。
Save as new table|另存为新表
Saved as a draft. Open Saved to resume.|已保留草稿，可到「已保存」继续。
This delivery is backed up in Drafts. Append the rows or save them as a new table.|已备份到草稿，可追加到所选表格或另存为新表。
This table changed. Reselect it to review the latest version.|表格已变化，请重新选择并核对最新版本。
Older prices found|发现同一商品的多次报价
Only the latest capture of each matching product is ranked. Turn off Compare to see all rows.|每种商品只用最新采集的价格参与排名。关闭比较可查看全部行。
This product is already saved. Match by title or another unchanged field.|此商品已保存。请用书名或其他未变化的字段匹配。
Offer|报价
This text has names already saved from this site. Without product links, continuing will keep both offers.|本站已有同名条目。文本导入没有商品链接，继续追加会同时保留两份报价。
Keep these as separate offers?|将同名条目保留为不同报价？
Some names already exist at this site. To update prices, cancel and pick again with Save source links on. Continuing keeps both offers in the comparison.|此网站已有同名条目。若要更新价格，请取消并重新点选，开启「保存来源链接」。继续会将两份报价都纳入比较。
Book|书名
Shipping|运费
Book shortlist|图书比价
Start with a list|从一份清单开始
Paste a table or a list of titles. Add prices and compare offers side by side.|粘贴书名和价格，马上比较报价。也可以从一份清单开始。
Try a book comparison|试用图书比价
From a website|从网页采集
Select text on a page, right-click Ask Cove and choose Use in Mini App. Select Rowfold or paste a list here.|在网页选中文字，右键点击 Ask Cove，点「发送到小应用」并选 Rowfold。也可直接粘贴清单。
Include page link saves the page address. Returning to a specific row requires live picking with Save source links on.|「附上网页链接」会保存页面地址。要定位到具体行，需使用支持实时点选的版本并开启「保存来源链接」。
Switch minimum and maximum|切换上限与下限
Previously collected page or product. Review changes before updating.|发现已采集的页面或商品，请先核对变化。
Missing fields can stay blank. Updates keep their previous values.|缺少的列可以留空。更新已有行时，留空的列会保留原值。
Leave blank|留空
Add unused fields as new columns|点选未使用的字段，添加为新列
Each row needs at least one mapped value.|每行至少需要一个有值的字段。
Move old prices to history|旧报价移入历史
Repeated captures will be combined. Earlier prices stay in history.|确认后合并重复采集的报价，旧价格保留在历史里。
Repeated captures combined. Earlier prices are in history.|已合并重复采集的报价，旧价格已移入历史。
Review this page before updating the table.|此页采集过，请先核对变化。
Review the updated table and save your changes.|请核对更新后的表格并保存。
Page|页面
Same title only. Check the edition and seller before comparing.|仅按同名匹配，请核对版本和卖家。
Collect into|当前采集表
Reset all filters|重置全部筛选
Within budget|预算范围
Choose a maximum price. Counts include the other filters.|点选价格上限，查看预算内的选项。数量已计入其他筛选条件。
No rows match these filters. Reset all filters to start over.|没有符合条件的行，点「重置全部筛选」重新选择。
Same title ×|同名筛选 ×
Edited row · View original source|已编辑，查看原始来源
Edited|手动修改
Captured|重新采集
Price history|价格历史
Check the price history.|请检查价格历史。
Up to 120 changes per table. Prices update when you edit or review a new capture.|每张表保留最近 120 次变化。手动修改或核对新采集的报价后更新。
Copy the page address into Chrome. Open Rowfold in Ask Cove to verify the exact row.|可复制网页地址到 Chrome。在 Ask Cove 里打开成列可核对原始行。
Filter tables|筛选表格
All tables|全部表格
Price changes|价格变化
Drafts|草稿
Source links included|已包含来源链接
Older source links · Append only|旧版链接，仅可追加
Enable source links on your next pick to check for price changes.|本次只可追加。下次请开启「保存来源链接」，以便核对价格变化。
Choose a field|选择字段
Check which field goes into each column. Unused fields will be omitted.|请核对每列对应的网页字段。未选中的字段不会导入。
Domain only · Source links off|仅保留域名，未开启来源链接
Source details|来源详情
Source link|来源链接
Open source|打开来源
Open source page|打开来源网页
Find on source page|在来源网页上定位
All sources|全部来源
Filter by source|按来源筛选
No matches. Clear the search or try all sources.|没有匹配行。请清空搜索或选择全部来源。
Check the saved sources.|请检查保存的来源信息。
Page only · No unique text in this row.|仅保存网页，本行没有能单独定位的文字。
Copy this link into Chrome to revisit the source.|复制这个链接到 Chrome，即可返回来源网页。
This is the page you collected from.|这是采集时所在的网页。
Could not open the source. Select the site name to copy its link.|无法打开来源。请点网站名复制链接。
Select an underlined title to return to the page. Select the site for details.|点带下划线的标题回原页，点网站名看来源详情。
Select an underlined title to get its source link.|点带下划线的标题获取来源链接。
Turn on Save source links to revisit each item later.|想随时回到原页，核对时请开启「保存来源链接」。
Name this table (optional)|给表格起个名字（可选）
Back|返回
Close|关闭
My tables|我的表格
New table from page|从网页新建表格
Saved|已保存
+ Import|＋ 导入
Pick from page|点选网页
Turn this page into a table|把当前网页变成表格
Pick one title on the page to find the rest. Then pick a price or another detail to add a column.|点一个标题，自动匹配整页列表。再点价格或其他信息，就能加一列。
Review the matched rows before sending them to Rowfold.|核对选中的行，确认后发给成列。
Compare the selected rows and locate them on this page.|比较选中的行，并在当前网页上定位。
Current table|当前表格
Matches on this page|当前页的匹配结果
Locate previous match|定位上一个匹配结果
Locate next match|定位下一个匹配结果
No matches on this page|当前页没有符合条件的行
Review more|核对新增
Append next page|追加下一页
Undo|撤销
Saved data changed in another view. Your work is still here.|其他窗口已修改数据，当前编辑仍然保留。
Save as copy|另存副本
Review saved tables|查看已存表格
Saved on this Mac|已保存在本机
Refresh|刷新
Find a table|查找表格
No matching tables.|没有匹配的表格。
Add a table|添加表格
Open file|打开文件
Open a Rowfold JSON file from Ask Cove, a CSV or a TSV. Or paste a list or tab-separated rows with headers.|打开 Ask Cove 导出的成列 JSON 文件、CSV 或 TSV。也可粘贴列表或带表头的制表符分隔数据。
Paste a list or table|粘贴列表或表格
Paste here…|在此粘贴…
Cancel|取消
Preview|预览
From this page|来自当前网页
Import preview|导入预览
Paste format|粘贴格式
Auto|自动
List|单列
Edit columns|编辑列名
Repeated names were numbered. Check the column order before merging.|重名的列已自动编号，合并前请核对列顺序。
Give every column a different name.|请为每列填写不同的名称。
Column|列
Append to current|追加到当前表格
Review changes|核对变化
Use as new table|新建表格
Match rows by|选择匹配列
Changed values|变化的值
Apply changes|应用变化
Table name|表格名称
Name your table|给表格命名
Save|保存
Save changes|保存修改
Try sample|试用示例
From Chrome|如何从网页导入
In Ask Cove, choose Rowfold · Pick from page. Click a title and a value, then review the matched rows.|在 Ask Cove 中选择「成列 · 从网页选取」，依次点击标题和数值，再核对自动匹配的行。
If Pick from page is available, pick a title and a value, review the rows and send them to Rowfold.|如果有「从网页选取」，依次点一个标题和数值，核对后发送给成列。
For live highlighting, open this Mini App in Ask Cove and look for Pick from page. It appears when both Cove and the extension support live sessions.|想让表格和网页同步高亮，可在 Ask Cove 的小应用中打开成列。当 Cove 和扩展都支持实时联动时，会显示「点选网页」。
Previous|上一组
Next|下一组
Export CSV|导出 CSV
Review for Chat|核对后分享给聊天
Delete|删除
Edit|编辑
Edit row|编辑此行
Edits stay in this table. Applying them ends any live page link.|修改仅保存在表格里。应用后将断开当前网页连接。
Remove row|移除此行
Apply|应用
Row edited|已修改一行
Row removed|已移除一行
Shared shortlist|分享的候选清单
Reset|还原
Continue in panel|在侧栏继续
Local trial · Changes leave the shared rows intact.|仅在此试算，原始分享内容保持不变。
Unable to continue. Reopen the matching copy in Cove.|无法继续，请在 Cove 中重新打开对应应用。
Open this view from a shared answer.|请从已分享的回答打开此视图。
Comparison table|比较表格
Recalculate|重新计算
Show shortlisted rows|仅显示已收藏行
Shortlist|收藏
Shortlist row|收藏第
Pick|收藏
Score|分数
Source|来源
Rank|排名
Unknown|未知
Sample|示例
Show all without ranking|暂停比较，查看全部
Compare|比较
Find rows|搜索行
Stay|住宿
Price|价格
Same title|同名比价
Compare rows with this title|只看标题相同的报价
Lowest price|最低价
Highest price|最高价
Low to high|从低到高
High to low|从高到低
Prices shown as collected. Check the source before buying.|价格为采集时的记录，购买前请核对原页。
No matches. Check the price limit and shortlist.|没有匹配行。请检查价格限制和收藏筛选。
Rating|评分
Distance|距离
Weekend stays|周末住宿
Balanced|均衡
Why this pick?|为什么选它？
Prioritize|优先考虑
At sharing|分享时
Joint lead|并列第一
Top match|最佳匹配
One match|唯一匹配
First result|首条结果
No matches|暂无匹配
Widen your search|尝试放宽条件
Check your filters, search or limits.|请检查筛选、搜索或限制条件。
Score breakdown|各项得分
Tied with|与之并列
Narrow lead over|微弱领先于
Differences are against the selected option. Bars show points toward the top score.|差值为第一名减去对比项，进度条显示各项对总分的贡献。
Previous option|上一个对比项
Next option|下一个对比项
pp|个百分点
No shortlisted rows match. Turn off the star filter to see more.|没有符合条件的收藏。关闭星标筛选可查看更多。
No matches. Clear a limit or lower a weight to zero.|无匹配项。请清除限制或将权重调为零。
Scores are relative to the visible rows. Missing active values are excluded. Set a weight to zero to ignore it.|分数根据当前结果计算，缺少必要值的行将被排除。权重设为零即可忽略该项。
Original order · Turn on Compare to rank these rows.|原始顺序 · 开启比较后按分数排序。
Star rows to build a shortlist. Numeric columns need at least two values with compatible units.|点星标加入候选清单。比较时每列至少要有两个单位一致的数值。
Shared scores and ranks · Change a rule or recalculate to compare just these rows.|当前为分享时的分数和排名。调整规则或重新计算可仅比较这些行。
incompatible rows excluded. Turn off Compare to inspect all units.|行单位不兼容，已排除。关闭比较可查看全部单位。
Weight|权重
Lower ↓|越低越好 ↓
Higher ↑|越高越好 ↑
Min|最低
Max|最高
Draft recovery unavailable. Save before closing.|草稿备份不可用，请在关闭前保存。
Draft backed up locally · Recover from Saved.|草稿已在本机备份，可从「已保存」恢复。
Locate|定位
Row|行
Chat review|聊天核对
Unsaved changes · Save before closing this view.|有未保存的改动，请在关闭前保存。
Restored the previous table.|已恢复之前的表格。
Draft · Save to keep this table.|草稿 · 保存以保留表格。
Sample · Import your own table from Ask Cove or try the weights.|示例 · 试试不同优先项，或从 Ask Cove 导入表格。
Discard unsaved changes?|放弃未保存的修改？
Opening another table replaces the current draft.|打开其他表格将替换当前草稿。
Name your table first.|请先给表格命名。
Check the comparison limits.|请输入有效的非负数作为比较限制。
Split the table before saving.|请拆分表格后再保存。
Another view changed this table. Save a copy to keep both versions.|其他窗口已修改此表格。请另存副本以保留两个版本。
Saved the earlier version. New edits remain unsaved.|旧版本已保存，新修改仍未保存。
Recover|恢复
Refresh the draft list.|请刷新草稿列表。
Recovered draft · Save as a new table.|已恢复草稿，请另存为新表格。
Remove|移除
Remove draft?|移除草稿？
Delete only this recovery copy.|只删除此恢复副本。
This table changed. Refresh saved tables.|表格已变更，请刷新已保存列表。
Saved tables will appear here.|保存的表格将显示在这里。
Showing the 500 most recent tables.|显示最近的 500 张表格。
Delete saved table?|删除已保存的表格？
Deletes the saved table and any unsaved changes in this view.|将删除已保存的表格及此窗口中的未保存改动。
Table changed. Refresh saved tables.|表格已变更，请刷新已保存列表。
Finish the current import first.|请先完成当前导入。
Review|核对
Source disconnected · Snapshot only|网页已断开，仅保留快照
Choose a different field for each column.|请为每列选择一个不同的字段。
Back to preview|返回预览
Blank|空白
Changed|已变化
New|新增
Outside this batch · kept|本批次未出现 · 保留
Link matching rows|关联匹配行
Review the current table again.|请重新核对当前表格。
No new rows. This source and these values are already present.|没有新行，来源和数据均已存在。
These ratings may use different scales. Label each score with /5 or /10.|评分标准可能不同，请先为每个分数标明 /5 或 /10。
Mixed rating scales. Use /5 or /10 throughout this column to rank it.|评分标准可能不同，已暂停此列比较。请统一使用 /5 或 /10。
Comparison paused|已暂停比较
Why excluded?|为什么被排除？
Incompatible unit|单位不兼容
Missing value|缺失值
Enter a non-negative number or clear the field.|请输入非负数，或清空此项。
Same currency?|币种相同吗？
A symbol can represent different currencies. Append only if matching symbols mean the same currency.|相同符号可能代表不同货币。请确认符号对应同一币种后再追加。
No rows to export.|没有可导出的行。
Selection received. Open Saved to review it.|已收到选取内容，请在「已保存」中查看。
Connection interrupted. Check saved data on reconnect.|连接中断，重新连接后请核对已保存数据。
Keep this draft or finish it before continuing from the card.|请先保存或完成当前草稿，再从卡片继续。
This shared selection could not be restored.|无法恢复已分享的内容。
A row exceeds the Chat limit. Shorten its values.|有一行超过聊天限制，请缩短内容。
Check the JSON file.|请检查 JSON 文件。
Could not complete that action.|无法完成操作。
Use 1–12 named columns.|请使用 1 至 12 个具名列。
Use 1–500 rows with short source labels.|请使用 1 至 500 行，并缩短来源名称。
Check row lengths and cell sizes. A cell can hold up to 48 KB.|请检查每行列数与单元格长度。每格上限为 48 KB。
This table is too large. Split it into smaller groups.|表格过大，请拆分导入。
Close the quoted field.|引号未闭合。
Use at most 12 columns and 500 data rows.|最多支持 12 列、500 行数据。
Unexpected text after a closing quote.|结束引号后有多余文字。
Enter a list or import a file up to 1 MiB.|请输入列表或导入不超过 1 MiB 的文件。
Choose a Rowfold JSON file.|请选择成列的 JSON 文件。
Check the supplied comparison settings.|请检查比较设置。
Duplicate comparison rule.|比较规则重复。
Choose up to 500 rows.|最多选择 500 行。
To append, use the same unique column names. The order may differ.|请使用相同且不重复的列名，顺序可以不同。
Choose a matching column.|请选择匹配列。
Some rows have no key. Choose a complete column.|部分行没有匹配值，请选择完整的列。
Duplicate key in this source. Choose a unique column.|同一来源存在重复值，请选择值唯一的列。
No rows were shared.|没有已分享的行。
These rows have different columns.|这些行的列名不同。
These comparisons have different rules.|这些行的比较规则不同。
Choose an existing row.|请选择现有行。
Star a smaller set of rows and review again.|请减少收藏行数后重新核对。
Open a website and click Ask Cove first.|请先打开网站并点击 Ask Cove。
Page session expired.|网页连接已过期。
This row has no page anchor.|此行在网页上没有对应位置。
The page could not locate this row.|未能在网页中定位此行。
Could not open the next page. Pick again on the active tab.|无法打开下一页，请在当前标签页重新选取。
`.trim().split("\n").map(line => line.split("|")));
export const zh = () => document.documentElement.lang === "zh-CN";
export const t = message => zh() ? messages.get(message) ?? message : message;

// Cache only nodes from the packaged HTML, before any user data is rendered.
const labels = [];
for (const node of document.querySelectorAll("body *")) {
  if (!node.childElementCount && messages.has(node.textContent)) labels.push([node,"textContent",node.textContent]);
  for (const attr of ["placeholder","aria-label"])
    if (node.hasAttribute(attr)) labels.push([node,attr,node.getAttribute(attr)]);
}
export function language(code) {
  document.documentElement.lang = code === "zh-CN" ? code : "en";
  for (const [node,key,value] of labels) {
    if (key === "textContent") node.textContent = t(value);
    else node.setAttribute(key,t(value));
  }
  const button = document.getElementById("language");
  button.lang = zh() ? "en" : "zh-CN";
  button.textContent = zh() ? "EN" : "简中";
  button.title = zh() ? "English" : "简体中文";
  button.setAttribute("aria-label",button.title);
}
