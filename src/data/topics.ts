import workbooks from './topicWorkbooks.json';
import { topicNews } from './topicNews';
import type { ResearchCase, IntuitionQuestion, TopicSeries } from '../types/game';

const resolvePublicUrl = (url: string) =>
  url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;

type Group = NonNullable<ResearchCase['group']>;
interface Spec {
  number: string; group: Group; title: string; subtitle: string; chartTitle: string;
  scope: string; finding: string; limitation: string; furtherQuestion: string;
  q1: string; options1: string[]; answer1: number;
  q2: string; options2: string[]; answer2: number;
  overclaim: string;
}
const specs: Spec[] = [
  {
    number: '01', group: '生活', title: '全國 PM₂.₅ 年平均越來越高？', subtitle: '這五年，全國的細懸浮微粒濃度怎麼變？', chartTitle: '全國 PM₂.₅ 年平均濃度',
    scope: '2021–2025 年，全國 PM₂.₅ 年平均濃度，單位 µg/m³。',
    finding: '2025 年的年均濃度低於 2021 年；中間有起伏，2023 年曾回升。',
    limitation: '全國年平均不能代表每個地點、每一天，也不能代表所有空氣污染物。',
    furtherQuestion: '你所在地的測站和其他污染物，有沒有相同趨勢？',
    q1: '和 2021 年相比，2025 年全國 PM₂.₅ 年平均濃度有什麼變化？', options1: ['更高', '更低', '相同'], answer1: 1,
    q2: '全國 PM₂.₅ 年平均適合回答哪個問題？', options2: ['今天我家附近空氣如何', '全國所有污染物是否下降', '全國 PM₂.₅ 濃度逐年怎麼變'], answer2: 2,
    overclaim: '從全國年平均下降，就能判斷學校附近今天的空氣品質改善了。',
  },
  {
    number: '02', group: '國旅交通', title: '國旅已經沒人去了？', subtitle: '同一個人一年出遊三次，統計時會算幾次？', chartTitle: '國人國內旅遊旅次',
    scope: '2019–2025 年，調查 12 歲以上國人的國內旅行次數，再估算全國總旅次。一個人旅行三次，就算三旅次；圖表單位是萬旅次。',
    finding: '2025 年旅次高於疫情前 2019 年，並非只有從 2021 年低點回升。',
    limitation: '當日來回也算一趟旅次，卻未必有住宿支出。旅宿營收還會受到房價和住宿天數影響。',
    furtherQuestion: '國旅旅次增加了，哪些地方的旅宿生意反而變差？',
    q1: '和疫情前的 2019 年相比，2025 年的國內旅遊旅次有什麼變化？', options1: ['更少', '相同', '更多'], answer1: 2,
    q2: '同一個人一年在國內旅行三次，算幾旅次？', options2: ['三旅次', '一旅次', '兩旅次'], answer2: 0,
    overclaim: '全國旅次增加的幅度，就是旅宿營收的成長幅度。',
  },
  {
    number: '03', group: '生活', title: '上班族都討厭自己的工作？', subtitle: '社群上常見的抱怨，和勞工調查的結果一致嗎？', chartTitle: '受訪勞工對整體工作的滿意度',
    scope: '2025 年 5 月勞工調查，有效樣本 4,029 份；參加勞保、就保及職災保險的本國籍受僱勞工。',
    finding: '在這份調查中，「滿意」是占比最高的回答。',
    limitation: '調查對象是受僱勞工。自營工作者未列入調查，無法從這份結果得知他們的滿意度。',
    furtherQuestion: '不同職業、工時與薪資的滿意度，有沒有差異？',
    q1: '受訪勞工對整體工作的回答，你猜哪一類最多？', options1: ['不滿意', '普通', '滿意'], answer1: 2,
    q2: '這份工作滿意度調查，問的是哪些人？', options2: ['全臺所有工作者', '參加勞保、就保及職災保險的本國籍受僱勞工', '在職場社群發文的上班族'], answer2: 1,
    overclaim: '七成多受訪勞工滿意工作，可見自營工作者對工作的滿意度也差不多。',
  },
  {
    number: '04', group: '生活', title: '2016 到 2025 年，離婚對數增加了嗎？', subtitle: '從哪一年開始看，會改變你的結論。', chartTitle: '離婚／終止結婚對數',
    scope: '2016–2025 年，離婚／終止結婚對數（按發生日期統計），單位為「對」。',
    finding: '2025 年高於 2021 年低點，卻低於 2016 年與 2024 年，並非一路上升。',
    limitation: '離婚對數只告訴我們有幾對離婚。要看已婚者的離婚機率，還要知道同一期間有多少已婚人口，才能算出離婚者所占的比例。',
    furtherQuestion: '如果把已婚人口的多寡也算進去，結果會不會不同？',
    q1: '和 2016 年相比，2025 年的離婚對數有什麼變化？', options1: ['更低', '更高', '相同'], answer1: 0,
    q2: '要比較離婚風險，除了對數，還需要什麼？', options2: ['更多單一個案', '只選最低的一年', '同一期間有多少已婚人口'], answer2: 2,
    overclaim: '2025 年離婚對數比 2016 年少，表示已婚者的離婚風險也下降了。',
  },
  {
    number: '05', group: '社會安全', title: '住宅火災最常由什麼引起？', subtitle: '新聞裡常見的起火原因，在統計中也排第一嗎？', chartTitle: '住宅火災起火原因占比',
    scope: '2022–2024 年合計的住宅火災，單位 %；不是所有場所的火災。',
    finding: '官方發布的三項常見原因中，電氣因素占比最高。',
    limitation: '這是已發生住宅火災的原因分布，不能解讀為一般住宅每年的起火機率。',
    furtherQuestion: '不同屋齡、設備與居住條件，是否需要不同的防火措施？',
    q1: '住宅火災中，你猜哪一項起火原因最多？', options1: ['爐火烹調', '電氣因素', '遺留火種'], answer1: 1,
    q2: '計算各種起火原因的占比時，分母是什麼？', options2: ['全國住宅總戶數', '所有場所的火災總件數', '這三年的住宅火災總件數'], answer2: 2,
    overclaim: '電氣因素占住宅火災的 40.1%，也就是每十戶住宅約有四戶會因電氣因素起火。',
  },
  {
    number: '06', group: '社會安全', title: '一年有多少「暴力犯罪」？', subtitle: '新聞留下的印象，和一整年的總件數差多少？', chartTitle: '2025 年暴力犯罪總件數',
    scope: '警政署統計的 2025 年全臺暴力犯罪發生件數。',
    finding: '警政署統計的 2025 年暴力犯罪共 503 件，最接近「約 500 件」。',
    limitation: '本統計不等於所有暴力事件，沒有包含未報案的事件。2024 年 9 月起，案件的認定方式改變了，前後數字不能直接比較。',
    furtherQuestion: '新聞帶來的治安印象，和全年件數是否一致？若要判斷個人風險，還需要哪些資料？',
    q1: '憑你平常看新聞的印象，臺灣 2025 年暴力犯罪全年合計約有幾件？', options1: ['約 500 件', '約 5,000 件', '約 50,000 件'], answer1: 0,
    q2: '同一件重大案件被多次報導，能直接當成多件犯罪嗎？', options2: ['能，每則新聞就是一件案件', '不能，報導次數不等於發生件數', '能，只要報導來自不同媒體'], answer2: 1,
    overclaim: '加上未報案的暴力事件，全臺一年也只有 503 件。',
  },
  {
    number: '07', group: '生活', title: '平均月薪近 4.8 萬，多數人都領這麼多？', subtitle: '把所有人的薪水平均，和把薪水排好後看中間那個人，會一樣嗎？', chartTitle: '每人每月經常性薪資：平均數與中位數',
    scope: '2025 年，工業及服務業全體受僱員工（含本國籍、外國籍、全時及部分工時），單位為元／月。',
    finding: '經常性薪資平均數為 47,884 元，中位數為 38,406 元，相差 9,478 元。',
    limitation: '經常性薪資不是每月實領金額或包含獎金的總薪資；平均數不代表多數人都領到這個數字。',
    furtherQuestion: '不同產業、工時與年資的薪資分布如何？',
    q1: '2025 年每月經常性薪資的中位數相較於平均數，是較高、相同，還是較低？', options1: ['較高', '相同', '較低'], answer1: 2,
    q2: '哪個指標描述薪資分布的中間位置？', options2: ['中位數', '平均數', '最高薪資'], answer2: 0,
    overclaim: '平均月薪近 4.8 萬，表示多數人每月實領至少 4.8 萬。',
  },
  {
    number: '10', group: '生活', title: '再生能源裝置容量有增加嗎？', subtitle: '把風力、太陽光電等再生能源合計，這五年裝設了多少發電設備？', chartTitle: '年底再生能源累計裝置容量',
    scope: '2021–2025 年年底累計再生能源裝置容量，單位 MW（百萬瓦）。',
    finding: '累計裝置容量從 2021 年 11,585 MW 增至 2025 年 22,872 MW。',
    limitation: '裝置容量表示設備的規模。全年能發多少電，還會受到日照、風況和運轉時間影響。',
    furtherQuestion: '實際發電量、供電條件和政策目標，各自需要哪些資料？',
    q1: '和 2021 年底相比，2025 年底的再生能源裝置容量有什麼變化？', options1: ['更多', '更少', '相同'], answer1: 0,
    q2: '「年底累計裝置容量」指的是什麼？', options2: ['全年實際發電量', '當年新增容量', '年底已裝設的容量規模'], answer2: 2,
    overclaim: '裝置容量接近原來的兩倍，可見全年發電量也接近原來的兩倍。',
  },
  {
    number: '11', group: '國旅交通', title: '住房率低，就等於國旅沒人？', subtitle: '當天出發、當天回家，這趟旅行會算進哪些統計？', chartTitle: '國內旅遊旅次：當日來回與有過夜',
    scope: '2025 年國內旅遊旅次的型態占比；另列 2023–2025 年旅宿住房率作對照。',
    finding: '當日來回占國旅旅次 79.1%；沒有住宿的旅遊也會計入旅次。',
    limitation: '旅次占比的分母是國內旅遊總旅次，住房率的分母是可供住宿的客房數。約兩成的旅次有過夜，無法據此算出多少客房有人入住。',
    furtherQuestion: '不同地區、房價與可供客房量，如何影響住房率？',
    q1: '2025 年國旅旅次，你猜哪種型態更多？', options1: ['有過夜', '當日來回', '一樣多'], answer1: 1,
    q2: '旅行次數的占比和旅館住房率，能直接當成同一件事來比較嗎？', options2: ['不能，一個算旅行次數，一個算客房使用情況', '可以，都是百分比', '可以，都是國旅'], answer2: 0,
    overclaim: '近八成的國旅旅次是當日來回，所以旅宿住房率應該在兩成左右。',
  },
  {
    number: '12', group: '國旅交通', title: '行人出事主要怪自己亂穿越？', subtitle: '只比較「行人違規穿越」和「車輛未停讓」，就能知道所有事故是誰的責任嗎？', chartTitle: '人車事故：違規穿越與未停讓的紀錄件數',
    scope: '2025 年警方 A1+A2 傷亡事故中的「人與車」事故。只看被列為「第一當事者」的主要原因，比較「行人違規穿越」和「車輛未停讓」這兩類。這是警方的初步記錄，不是最後的責任判定。',
    finding: 'A1 和 A2 合計，記為「車輛未停讓」的件數比「行人違規穿越」多。單看 A1 死亡事故，行人違規穿越有 40 件，車輛未停讓行人有 33 件。',
    limitation: '這裡只選了兩種原因，沒有包含全部行人事故或所有責任因素。警方初步記錄的原因，也不等於法院最後認定的責任。A1 算的是事故件數，不是死亡人數。',
    furtherQuestion: '把其他肇因、道路設計與事故嚴重度一起看，會得到什麼結論？',
    q1: '在有人傷亡的人車事故中，警方登記的哪一類主要肇因較多？', options1: ['行人違規穿越', '車輛未停讓行人', '一樣多'], answer1: 1,
    q2: '警察在車禍紀錄表寫的「主要肇因」，代表什麼意思？', options2: ['法官最後判定的責任', '雙方各自要負的全部責任', '警察初步記下的主要原因'], answer2: 2,
    overclaim: '車輛未停讓行人的件數較多，可見多數人車事故都該由駕駛負全責。',
  },
  {
    number: '13', group: '國旅交通', title: '事故紀錄裡，超速和分心哪個比較多？', subtitle: '事故紀錄寫的原因是分心，就表示車速完全沒有影響嗎？', chartTitle: '傷亡事故：記為分心與超速的件數',
    scope: '2025 年警方 A1+A2 傷亡事故中，被列為「第一當事者」的主要原因。只比較原表的「恍神緊張心不在焉分心駕駛」和「超速駕駛」這兩類。',
    finding: '記為分心等原因的有 31,838 件，記為超速的有 853 件。這張圖只選了兩類，還有其他事故原因沒有列出。',
    limitation: '一場事故可能有好幾個原因，這裡只看警方記錄的主要原因。記為超速的件數少，也不表示車速和死傷沒有關係。',
    furtherQuestion: '若要討論安全速度，還需要哪些速度、道路與傷亡資料？',
    q1: '警方登記的車禍原因裡，你猜記為「分心」和「超速」哪一種件數比較多？', options1: ['超速駕駛', '一樣多', '分心駕駛'], answer1: 2,
    q2: '按主要肇因統計事故件數時，一起事故會怎麼計入？', options2: ['依第一當事者的主要肇因，每起事故計一次', '依各當事者的肇因，每位當事者計一次', '依第一當事者涉及的各項肇因，每項計一次'], answer2: 0,
    overclaim: '超速登記件數較少，可見車速對傷亡程度影響很小。',
  },
  {
    number: '14', group: '生活', title: '回收廚餘，除了餵豬還去了哪裡？', subtitle: '如果廚餘不再用來餵豬，其他設施處理得完嗎？', chartTitle: '2024 年家戶回收廚餘的再利用去向',
    scope: '2024 年家戶回收廚餘共 50.5 萬噸，不含事業廚餘。另參考 2025 年廚餘去化專案報告，涵蓋家戶及事業廚餘。',
    finding: '2024 年回收的家戶廚餘，最多拿去做堆肥（45.8%），其次是餵豬（42.8%）。2025 年專案報告把事業廚餘也算進來，估計每天的處理缺口接近 500 噸。',
    limitation: '2024 年的統計記錄了家戶廚餘的去向。要判斷禁用廚餘餵豬後，現有設施能否處理這些廚餘，還得考慮事業廚餘的數量和各地設施的剩餘容量。',
    furtherQuestion: '改用其他方式處理廚餘時，各地還能處理多少？增加設施需要多久、多少錢？',
    q1: '2024 年家戶回收廚餘，哪種去向占比最高？', options1: ['養豬利用', '堆肥再利用', '其他再利用'], answer1: 1,
    q2: '只知道過去有堆肥等去向，能證明什麼？', options2: ['現在已足夠處理所有廚餘', '完全沒有處理缺口', '過去確實有養豬以外的利用方式'], answer2: 2,
    overclaim: '2024 年堆肥占比高於養豬，可見現有堆肥設施有餘力接收原本送去餵豬的廚餘。',
  },
];

const checks: Record<string, { claim: string; alternatives: string[]; explanation: string; statement: string; evidence: string; investigate: string; missingEvidence: string; reading: string }> = {
  '01': { claim: '全國 PM₂.₅ 年平均能反映住家附近當天的空氣品質。', alternatives: ['同一年不同測站的濃度可能不同。', '判斷其他污染物，需要查它們各自的資料。'], explanation: '年平均把一整年的測量結果算成一個數字；PM₂.₅ 年平均只涵蓋單一污染物，不能回答今天附近測站或其他污染物的情況。',
    statement: '2025 年全國 PM₂.₅ 年平均濃度低於 2021 年。', evidence: '2021 年是 14.4 µg/m³，2025 年降到 12.8 µg/m³。中間也有回升，像是 2022 到 2023 年。',
    investigate: '2025 年，學校附近測站的 PM₂.₅ 年平均濃度也比 2021 年低。', missingEvidence: '要看學校附近的變化，得比較同一座測站在 2021 年和 2025 年的年平均濃度。', reading: '全國、你所在的地區，以及今天的空氣，分別需要什麼資料？' },
  '02': { claim: '從全國旅次的變化可以推算單一旅館的營收。', alternatives: ['同一人多次旅行會重複計入旅次。', '當日來回的旅遊也可能計入旅次。'], explanation: '旅次計算旅行次數，同一人旅行三次就是三旅次；不是在算有幾個不同的人去旅行，也不是旅館賺了多少錢。',
    statement: '2025 年的國內旅遊總旅次超過疫情前的 2019 年。', evidence: '2019 年約有 1.69 億旅次，2025 年約有 2.48 億旅次。即使從疫情前開始比，旅次也增加了。',
    investigate: '2025 年花蓮的旅宿營收比 2019 年高。', missingEvidence: '圖中統計全國旅次。要知道花蓮旅宿的營收變化，得比對當地這兩年的營收。', reading: '「旅次」與「去旅遊的人數」，你會用哪個回答原本的問題？' },
  '03': { claim: '受僱勞工滿意度調查可以代表自營工作者的感受。', alternatives: ['滿意度是受訪者對工作的自評。', '看調查結果時，要先知道它問了哪些人。'], explanation: '調查範圍是符合條件的本國籍受僱勞工，不能直接代表自營工作者、所有工作者或網路發文者。',
    statement: '超過七成的受訪勞工對整體工作感到滿意。', evidence: '選「滿意」的占 73.7%，另外有 23.2% 選「普通」、3.1% 選「不滿意」。',
    investigate: '每週工時較長的受訪者，對工作感到滿意的比例較低。', missingEvidence: '圖中把不同工時的受訪者合在一起。要看工時和滿意度的關係，得按每週工時分組比較。', reading: '你在社群上看到的抱怨者，和這份調查的受訪對象相同嗎？' },
  '04': { claim: '比較兩年的離婚對數，就能看出已婚者的離婚風險怎麼變。', alternatives: ['比較趨勢時要指定起訖年份。', '對數與有配偶人口比例是不同指標。'], explanation: '離婚對數是在算有幾對離婚。要比較離婚機率，還得考慮已婚人口多寡，並用相同年份、對象和算法來比較。',
    statement: '2025 年的離婚對數比 2021 年多，卻比 2016 年少。', evidence: '2025 年有 52,140 對，高於 2021 年的 47,888 對，低於 2016 年的 53,850 對。',
    investigate: '2025 年結婚未滿五年就離婚的伴侶比 2016 年少。', missingEvidence: '圖上只有每年的離婚總對數。要比較結婚未滿五年的伴侶，還得查兩年按婚姻持續時間分類的離婚對數。', reading: '「近年」從哪一年算起？換一個起點，答案可能改變嗎？' },
  '05': { claim: '起火原因占比就是一般住宅每年的起火機率。', alternatives: ['住宅火災與所有場所火災的範圍不同。', '原因占比的分母是已發生的住宅火災。'], explanation: '分母是 2022–2024 年統計到的住宅火災，不是全國住宅戶數；原因分布不等於住宅起火機率。',
    statement: '住宅火災中，電氣因素引起的火災占比最高。', evidence: '電氣因素占 40.1%，比爐火烹調的 28% 和遺留火種的 20.3% 都高。',
    investigate: '屋齡超過 30 年的住宅火災中，電氣因素占比高於屋齡 30 年以下的住宅。', missingEvidence: '這張圖沒有區分屋齡。要比較新舊住宅，得分別計算各組住宅火災中電氣因素所占的比例。', reading: '這裡的百分比是在已發生的火災中比較，還是在所有住宅中比較？' },
  '06': { claim: '警政署統計的暴力犯罪件數包含未報案事件的估計值。', alternatives: ['同一案件可能被持續追蹤報導。', '警政署暴力犯罪統計有固定的案類範圍。'], explanation: '同一案件可能被多次、跨媒體報導。報導篇數不能直接換成犯罪件數；本題限定警政署暴力犯罪。',
    statement: '2025 年警政署統計的暴力犯罪共 503 件。', evidence: '把各案類的件數加總，全年共 503 件。同一案件即使有多篇報導，也只算一件。',
    investigate: '2025 年下半年的暴力犯罪件數比上半年多。', missingEvidence: '全年合計看不出哪半年較多。需要把每月的發生件數分成上、下半年加總。', reading: '同一事件的追蹤報導，會不會讓你感覺發生了更多案件？' },
  '07': { claim: '平均經常性薪資可以直接當成多數人的實領薪資。', alternatives: ['經常性薪資與包含獎金的總薪資不同。', '平均數和中位數使用不同的計算方式。'], explanation: '把大家的薪水從低到高排好，中位數就是中間的位置；平均數則是把薪水全部加起來，再除以人數，會被高薪或低薪拉動。這兩個數字都不等於每月實際入帳的薪水。',
    statement: '2025 年每月經常性薪資的中位數低於平均數。', evidence: '把薪資從低到高排列，中間位置是 38,406 元，比平均數 47,884 元少 9,478 元。',
    investigate: '製造業的經常性薪資中位數高於住宿及餐飲業。', missingEvidence: '圖中合併了工業及服務業的員工。要比較這兩個行業，得分別查同一年的薪資中位數。', reading: '你想知道排在中間的人領多少，還是把所有薪水平均後是多少？' },
  '10': { claim: '年底裝置容量可以直接當成全年實際發電量。', alternatives: ['累計容量包含以前年度已裝設的容量。', '是否達標需要另比對目標及期限。'], explanation: '累計裝置容量描述年底已裝設的容量規模，不是當年新增量；發電量還與運轉時間及條件有關。',
    statement: '2025 年底的再生能源裝置容量接近 2021 年底的兩倍。', evidence: '2021 年底為 11,585 MW，兩倍是 23,170 MW，與 2025 年底的 22,872 MW 相差 298 MW。',
    investigate: '這段期間，太陽光電新增的裝置容量比風力發電多。', missingEvidence: '圖中列的是再生能源總容量。要比較兩者的增量，得分別查太陽光電和風電在兩個年底的容量。', reading: '已裝設多少、實際發多少電、是否達到目標，分別需要什麼指標？' },
  '11': { claim: '國旅旅次占比與旅宿住房率可以直接當成同一指標。', alternatives: ['當日來回旅遊不一定使用旅宿客房。', '住房率的分母與旅次占比不同。'], explanation: '旅次占比比較旅行次數，住房率比較客房使用情況。即使都用百分比，計算對象與分母仍不同。',
    statement: '2025 年的國內旅遊中，當日來回的旅次占將近八成。', evidence: '每 100 趟國內旅行中，約有 79 趟當天往返，其餘約 21 趟有過夜。',
    investigate: '2025 年週末的旅宿住房率比平日高。', missingEvidence: '全年住房率把平日和週末合在一起。要比較兩者，得查分日統計的已住客房數和可供客房數。', reading: '一次沒有住宿的旅行，會不會出現在旅次與住房率兩份統計中？' },
  '12': { claim: '比較這兩類肇因的件數，就能判斷人車事故中哪一方該負主要法律責任。', alternatives: ['A1 與 A1+A2 是不同的事故範圍。', '初步肇因分類與司法最終責任認定不同。'], explanation: '這是警方初步記錄的主要原因，不是法院最後認定的責任。這兩種原因也沒有包含全部行人事故或所有責任因素。',
    statement: '合計 A1 和 A2 事故，車輛未停讓行人的件數比行人違規穿越多。', evidence: '在這兩類主要肇因中，車輛未停讓行人有 4,573 件，行人違規穿越有 1,735 件。',
    investigate: '車輛未停讓行人的事故，夜間比白天多。', missingEvidence: '要比對白天與夜間的件數，還要查這 4,573 件事故各自發生的時間。', reading: '兩項登記分類涵蓋所有事故嗎？初判與最終責任有什麼差別？' },
  '13': { claim: '主要肇因只有登記一類，就能排除其他因素的影響。', alternatives: ['這項比較只涵蓋兩種主要肇因分類。', '有幾場事故，和有幾個人遇到事故，是兩回事。'], explanation: '數字是第一當事者主要肇因的登記件數，不是所有涉入人數或所有風險因素的次數。即使警方登記的主要肇因是分心，車速仍可能影響傷亡程度。',
    statement: '警方登記的主要肇因中，分心等情形的件數比超速多。', evidence: '「恍神緊張心不在焉分心駕駛」有 31,838 件，「超速駕駛」有 853 件。',
    investigate: '兩類事故相比，超速事故發生在夜間的比例較高。', missingEvidence: '要比較兩類事故的夜間占比，得先查各自的夜間件數，再除以該類事故的總件數。', reading: '一件事故可能同時有多個因素，主要肇因欄位能記下所有因素嗎？' },
  '14': { claim: '過去有廚餘送去堆肥，表示堆肥設施目前還有剩餘容量。', alternatives: ['以前送去哪裡，和現在能處理多少，要看不同資料。', '家戶廚餘與家戶加事業廚餘的範圍不同。'], explanation: '2024 年堆肥再利用占 45.8%，高於養豬利用的 42.8%。歷史上有其他去向，只能證明它們曾被使用，不能證明目前容量足夠。',
    statement: '2024 年家戶回收廚餘用於堆肥的比例高於養豬。', evidence: '堆肥占 45.8%，養豬占 42.8%，兩者相差 3 個百分點。',
    investigate: '2024 年用於堆肥的家戶回收廚餘，比前一年多。', missingEvidence: '圖中只有 2024 年的去向占比。要比較處理量，得查 2023 年和 2024 年各有多少噸家戶廚餘用於堆肥。', reading: '過去送去哪裡，與現在還能處理多少，是同一個問題嗎？' },
};

const termNotes: Record<string, { plain: string }> = {
  '01': { plain: 'PM₂.₅ 是細懸浮微粒，單位是微克／立方公尺（µg/m³）。' },
  '02': { plain: '本題比較 2019–2025 年 12 歲以上國人的國內旅遊總旅次（單位：萬旅次）。' },
  '03': { plain: '本題引用勞動部 2025 年 5 月勞工生活及就業狀況調查（有效樣本 4,029 份）。' },
  '04': { plain: '「離婚對數」是按實際發生日期統計當年完成離婚登記的伴侶對數。' },
  '05': { plain: '本題看的是 2022–2024 年建築物「住宅火災」常見起火原因，不包含非住宅場所。' },
  '06': { plain: '警政署的「暴力犯罪」只包含故意殺人、強盜、搶奪、重傷害、強制性交等指定案類，不含一般傷害或街頭糾紛。' },
  '07': { plain: '「經常性薪資」是指本薪與按月固定發放的津貼，不包含年終獎金、績效獎金與加班費。' },
  '10': { plain: 'MW（百萬瓦）是功率單位，用來表示發電設備的裝置容量。' },
  '11': { plain: '國旅型態分為「當日來回」與「有過夜」兩類；旅宿住房率看的是可供住宿的客房中，有多少已入住。' },
  '12': {
    plain: 'A1 指有人當場或在 24 小時內死亡的事故，A2 包含有人受傷或超過 24 小時才死亡的事故；「第一當事者」指警方在事故紀錄中列為第一順位的人。',
  },
  '13': {
    plain: 'A1 指有人當場或在 24 小時內死亡的事故，A2 包含有人受傷或超過 24 小時才死亡的事故。「第一當事者」指警方在事故紀錄中列為第一順位的人。',
  },
  '14': { plain: '這題統計的是家戶回收廚餘的再利用去向，不包含餐廳、市場等事業廚餘。' },
};

function question(
  id: string,
  tag: string,
  prompt: string,
  labels: string[],
  fact: string,
  plainNote?: string
): IntuitionQuestion {
  return {
    id,
    tag,
    prompt,
    plainNote,
    options: labels.map((label, i) => ({ id: String(i), label })),
    realityFact: fact,
  };
}

const trendAxes: Record<string, TopicSeries['trendAxis']> = {
  '01': { min: 12, max: 15, step: 0.5 },
  '04': { min: 46000, max: 56000, step: 2000 },
  '11': { min: 45, max: 47.5, step: 0.5 },
};

export const topicCases: ResearchCase[] = specs.map(spec => {
  const workbook = workbooks.find(w => w.number === spec.number)!;
  const check = checks[spec.number];
  const series: TopicSeries[] = workbook.series.map((s, i) => ({
    title: i === 0 ? spec.chartTitle : '旅宿住房率（2023–2025 年）',
    unit: s.unit, kind: /^\d{4}$/.test(s.points[0].label) ? 'line' : 'bar',
    predictionMaximum: s.unit === '%' ? 100 : ({ '01': 25, '02': 32000, '04': 80000, '06': 200, '07': 60000, '10': 32000, '12': 6000, '13': 40000 } as Record<string, number>)[spec.number],
    trendAxis: /^\d{4}$/.test(s.points[0].label) ? trendAxes[spec.number] : undefined,
    knownFirst: spec.number === '07',
    points: s.points.map(p => ({ ...p,
      note: spec.number === '06' && p.label === '重大恐嚇取財' ? '原表標為「—」，加總時以 0 計。'
        : (spec.number === '05' && p.label === '其他原因') || (spec.number === '11' && p.label === '有過夜')
          ? '用 100% 減掉官方公布的其他占比算出，可能有四捨五入誤差' : undefined,
    })),
  }));
  const supportingSeries = spec.number === '06' ? series.map(s => ({ ...s, title: '各類暴力犯罪件數' })) : undefined;
  if (spec.number === '06') {
    const total = workbook.series[0].points.reduce((sum, p) => sum + p.value, 0);
    series.splice(0, series.length, { title: spec.chartTitle, unit: '件', kind: 'bar', predictionControl: 'slider', predictionMaximum: 30000, points: [{ label: '全年合計', value: total, note: '各案類合計。「重大恐嚇取財」在原表標為「—」，加總時以 0 計。' }] });
  }
  const questions = [
    question('q1', '先猜結果', spec.q1, spec.options1, spec.finding, termNotes[spec.number]?.plain),
    question('q2', spec.number === '06' ? '報導與件數' : '這個數字在算什麼', spec.q2, spec.options2, check.explanation),
    question('q3', '這樣說有根據嗎', '下列哪個說法超出了這份統計能回答的範圍？',
      [check.claim, ...check.alternatives], spec.limitation),
  ];
  questions.forEach((q, i) => { const shift = (Number(spec.number) + i) % q.options.length; q.options = [...q.options.slice(shift), ...q.options.slice(0, shift)]; });
  return {
    id: `topic-${spec.number}`, group: spec.group, title: spec.title, subtitle: spec.subtitle,
    period: workbook.meta['資料期間'], region: '臺灣',
    categories: [], articles: topicNews[spec.number], reflectionPrompts: [], intuitionQuestions: questions,
    newsSampleMeta: { source: '公視新聞網與中央社報導' },
    officialDataMeta: { source: workbook.sources[0].title },
    topic: {
      sources: workbook.sources.map(s => ({ ...s, url: resolvePublicUrl(s.url) })), series, supportingSeries, scope: spec.scope,
      finding: check.statement, evidence: check.evidence, missingEvidence: check.missingEvidence,
      limitation: spec.limitation, furtherQuestion: spec.furtherQuestion,
      overclaim: spec.overclaim, investigation: check.investigate, readingPrompt: check.reading,
      correctAnswers: { q1: String(spec.answer1), q2: String(spec.answer2), q3: '0' },
    },
  };
});
