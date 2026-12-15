import type { ResearchCase } from '../types/game';
import { topicCases } from './topics';

export const elderlyDriverCase: ResearchCase = {
  id: 'elderly_driver',
    title: '高齡駕駛：新聞與事故數據',
    subtitle: '新聞裡常看到高齡車禍，整年的事故資料也是這樣嗎？',
    period: '新聞：2025–2026 年｜事故資料：2025 年',
    region: '全國',
    categories: [
      {
        id: 'youth',
        label: '青年駕駛 (18-24歲)',
        shortLabel: '青年 (18-24)',
        color: '#31546b',
        borderClass: 'border-blue-700',
        badgeClass: 'bg-blue-800 text-white',
        newsCount: 0,
        officialCount: 63972,
        population: 1563132,
        ratePer100k: 4092.6,
        description: '18–24 歲；與高齡組採同一年度、同一傷亡事故類型及第一當事者車種篩選標準。每十萬戶籍人口的第一當事者登記筆數約為高齡組的 3.07 倍；這不是每位駕駛人的事故機率。'
      },
      {
        id: 'adult',
        label: '青壯年駕駛 (25-64歲)',
        shortLabel: '青壯年 (25-64)',
        color: '#4e6042',
        borderClass: 'border-emerald-800',
        badgeClass: 'bg-emerald-900 text-white',
        newsCount: 0,
        officialCount: 258966,
        population: 13819381,
        ratePer100k: 1873.9,
        description: '25–64 歲的紀錄占這三組總筆數的 67.2%，也就是約三分之二。'
      },
      {
        id: 'elderly',
        label: '高齡駕駛 (65歲以上)',
        shortLabel: '高齡 (65+)',
        color: '#8d2e25',
        borderClass: 'border-red-600',
        badgeClass: 'bg-red-700 text-white',
        newsCount: 0,
        officialCount: 62222,
        population: 4673155,
        ratePer100k: 1331.5,
        description: '65 歲以上；2025 年 A1+A2 傷亡事故逐案檔，取第一當事者、年齡可辨且車種不為「人」或空白。第一當事者不等於法院認定的肇事責任。'
      }
    ],
    newsSampleMeta: {
      source: '人工選錄公視新聞網 6 篇：4 篇高齡相關、2 篇其他事故；高齡相關篇中 3 篇圍繞同一件三峽事故',
    },
    officialDataMeta: {
      source: '內政部警政署「114 年傷亡道路交通事故資料」A1+A2 逐案檔 ＋ 內政部戶政司 114 年底戶籍人口統計',
    },
    articles: [
      {
        id: 'art_1',
        title: '三峽汽車衝撞人群釀3死 初判78歲肇事駕駛無酒駕',
        media: '公視新聞網 PNN',
        date: '2025-05-20',
        summary: '新北三峽北大國小外發生重大死傷車禍，78歲余姓老翁駕車不明原因突失控暴衝，撞向放學過路學童與停等紅燈機車騎士，釀3死、12人輕重傷。警方初步調查排除酒駕，詳細事故肇因仍由專案小組進一步調查。',
        url: 'https://news.pts.org.tw/article/751995',
        categoryId: 'elderly',
      },
      {
        id: 'art_2',
        title: '屏東車城軍車對撞機車 造成女騎士傷重不治',
        media: '公視新聞網 PNN',
        date: '2025-06-15',
        summary: '屏東縣車城鄉發生一起汽機車對撞死亡車禍，一輛軍車行經路段時與對向機車發生猛烈撞擊，導致33歲機車女騎士傷勢嚴重，緊急送醫搶救宣告不治。警方現場實施酒測雙方均無酒駕，車禍責任歸屬仍有待釐清。',
        url: 'https://news.pts.org.tw/article/756170',
        categoryId: 'adult',
      },
      {
        id: 'art_3',
        title: '三峽車禍78歲翁2月才換照 民團籲建立回訓與淘汰機制',
        media: '公視新聞網 PNN',
        date: '2025-05-20',
        summary: '三峽事故後，報導指出 78 歲駕駛於當年 2 月完成換照。路權團體提出檢討駕駛制度、違規記點與高風險駕駛再教育；專家則提醒，評估應注意認知、反應與協調功能，不能只看年齡。',
        url: 'https://news.pts.org.tw/article/752037',
        categoryId: 'elderly',
      },
      {
        id: 'art_4',
        title: '台中76歲駕駛逆向衝撞釀1死 警方：去年照舊規完成換照',
        media: '公視新聞網 PNN',
        date: '2026-05-31',
        summary: '台中市發生嚴重失控車禍，一名76歲莊姓老翁開車越過雙黃線逆向衝撞對向機車騎士，再波及路旁車輛與電線桿後翻覆，38歲機車騎士傷重送醫不治。警方證實老翁去年依舊制完成換照，初步排除酒駕與毒駕。報導後段介紹 5 月 31 日上路的高齡換照新制：年齡下修至 70 歲，並加強體格與認知功能檢查。',
        url: 'https://news.pts.org.tw/article/810828',
        categoryId: 'elderly',
      },
      {
        id: 'art_5',
        title: '屏科大新生校內騎機車 自撞分隔島送醫不治',
        media: '公視新聞網 PNN',
        date: '2025-10-02',
        summary: '屏東科技大學校內發生死亡車禍，一名邱姓大一男學生騎乘機車行經體育館前，過彎時撞上分隔島後倒地失去意識，緊急送醫仍告不治。警方表示自摔原因仍在調查；學校說明已對新生宣導交通安全，並曾與警方會勘改善校內道路。',
        url: 'https://news.pts.org.tw/article/773226',
        categoryId: 'youth',
      },
      {
        id: 'art_6',
        title: '交通部下修高齡駕駛換照年齡至70歲 增檢測項目、繳回駕照補助',
        media: '公視新聞網 PNN',
        date: '2025-05-20',
        summary: '三峽汽車衝撞造成重大傷亡後，交通部火速召開記者會宣布修改高齡換照制度，換照年齡由75歲下修至70歲，新增四肢靈活與認知檢測，違規者增設實地訓練，並提供自願繳回駕照者大眾運輸補助。',
        url: 'https://news.pts.org.tw/article/752086',
        categoryId: 'elderly',
      }
    ],
    reflectionPrompts: [
      {
        id: 'rf1',
        question: '六篇選例中有四篇與高齡駕駛有關，其中三篇都圍繞同一件三峽事故。「四篇報導」等於「四起高齡事故」嗎？',
        explanation: '不等於。三峽事故分別衍生事故進展、換照檢討及政策回應，另有一篇台中事故；四篇高齡相關報導只涉及兩起高齡事故。計算新聞篇數時，須另記錄其所對應的事故事件。'
      },
      {
        id: 'rf2',
        question: '同一件三峽事故的三篇報導，分別著重了哪些內容？只看這些報導，還缺少什麼背景才能判斷事故分布？',
        explanation: '報導分別著重死傷與事發經過、駕駛換照紀錄、政府的政策回應。每篇提供的資訊不同，但幾篇新聞不能代替整年的事故資料。要知道新聞是否改變了讀者的想法，還需要實際測試。'
      },
      {
        id: 'rf3',
        question: '若要研究「高齡事故是否在新聞中被報得比較多」，這六篇選例和官方事故筆數之外，還必須補哪些資料？',
        explanation: '先界定相同期間與媒體範圍，取得完整新聞清單，標註報導主題並去重、區分篇數與獨立事故數；再與定義相容的官方事故資料比較。若要證明報導安排會改變讀者估計，還須另做有對照條件的使用者測試。'
      }
    ],
    intuitionQuestions: [
      {
        id: 'q_risk_impression',
        tag: '考慮人口多寡',
        prompt: '如果把各年齡層的人數差算進去（換算成每十萬人有幾筆車禍紀錄），你猜哪一組最高？',
        plainNote: '把不同人數的年齡組都換算成每十萬人，才好比較；「第一當事者」是警方事故紀錄表排在第一欄的人，不等於法院最後認定的肇事責任。',
        realityFact: '本專題以同年資料自行計算：18–24 歲每十萬戶籍人口約 4,093 筆、25–64 歲約 1,874 筆、65 歲以上約 1,332 筆，青年組約為高齡組的 3.07 倍。',
        options: [
          { id: 'q1_youth', label: '18–24 歲' },
          { id: 'q1_adult', label: '25–64 歲' },
          { id: 'q1_elderly', label: '65 歲以上' }
        ]
      },
      {
        id: 'q_majority_impression',
        tag: '哪組總筆數最多',
        prompt: '如果不管各年齡層有多少人，單看整年被記在第一欄的車禍總筆數，你猜哪一組最多？',
        plainNote: '這題直接比較三個年齡組被記在第一當事者欄位的總筆數，不除以各組人口數。',
        realityFact: '2025 年警政署逐案紀錄中，25–64 歲青壯年第一當事者登記為 258,966 筆，佔本專題三大年齡組總量的 67.2%（近七成）；18–24 歲（63,972 筆）與 65 歲以上（62,222 筆）各約佔 16%。比較限於本專題篩選的三組第一當事者紀錄。',
        options: [
          { id: 'q2_youth', label: '18–24 歲 (青年)' },
          { id: 'q2_adult', label: '25–64 歲 (青壯年)' },
          { id: 'q2_elderly', label: '65 歲以上 (高齡)' }
        ]
      },
      {
        id: 'q_elderly_share',
        tag: '高齡組占多少',
        prompt: '在這三組年齡層的車禍紀錄裡，你猜 65 歲以上占了多少？',
        realityFact: '在本專題篩選的警政署 114 年三大年齡組第一當事者紀錄中，65 歲以上為 62,222 筆，佔 16.2%（約一成六）；25–64 歲為 258,966 筆，佔 67.2%。高齡組並非這三組登記筆數的多數。',
        options: [
          { id: 'q3_majority', label: '約五成至六成 (50%–60%)' },
          { id: 'q3_middle', label: '約三到四成 (30%–40%)' },
          { id: 'q3_minority', label: '約一成至二成 (10%–20%)' }
        ]
      }
    ]
};

export const casesData: ResearchCase[] = [
  { ...elderlyDriverCase, group: '國旅交通' },
  ...topicCases
];
