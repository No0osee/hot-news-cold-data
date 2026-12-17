import type { ResearchCase } from '../types/game';
import { topicCases } from './topics';

export const elderlyDriverCase: ResearchCase = {
  id: 'elderly_driver',
    title: '高齡駕駛的事故紀錄最多嗎？',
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
        description: '換算成每十萬戶籍人口，18–24 歲的登記筆數約為高齡組的 3.07 倍。各組上路次數不同，這個倍數不能直接當作每次上路的事故風險。'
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
        description: '65 歲以上占三組登記筆數的 16.2%。警方登記的第一當事者，未必是最後認定應負責的人。'
      }
    ],
    newsSampleMeta: {
      source: '公視新聞網 6 篇報導，其中 4 篇與高齡駕駛有關，3 篇追蹤同一場三峽事故',
    },
    officialDataMeta: {
      source: '內政部警政署「114 年傷亡道路交通事故資料」（2025 年 A1、A2 事故）及內政部戶政司 2025 年底戶籍人口統計',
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
        question: '四篇高齡駕駛報導，一共涉及幾起事故？',
        explanation: '三篇追蹤三峽事故，一篇報導臺中事故，共兩起。比對事故發生的時間和地點，就能辨認出哪些是後續報導。'
      },
      {
        id: 'rf2',
        question: '同一件三峽事故的三篇報導，分別著重了哪些內容？只看這些報導，還缺少什麼背景才能判斷事故分布？',
        explanation: '三篇分別追蹤事發經過與死傷、駕駛換照紀錄，以及政府的政策回應。要了解各年齡組的事故分布，還需要全年的事故紀錄。'
      },
      {
        id: 'rf3',
        question: '高齡駕駛在新聞中出現的比例，是否高於事故紀錄中的比例？',
        explanation: '先選定媒體和期間，找出這段時間所有的車禍報導，分別統計報導篇數與事故件數。再用相同的年齡分組，和同期的事故紀錄比較。'
      }
    ],
    intuitionQuestions: [
      {
        id: 'q_risk_impression',
        tag: '考慮人口多寡',
        prompt: '換算成每十萬名同齡居民，哪一組的第一當事者登記筆數最多？',
        plainNote: '「第一當事者」指警方在事故紀錄中列為第一順位的人，最終責任仍須另行認定。這裡按各組戶籍人口換算，包含沒有駕照的人。',
        realityFact: '2025 年，18–24 歲每十萬戶籍人口約 4,093 筆、25–64 歲約 1,874 筆、65 歲以上約 1,332 筆，青年組約為高齡組的 3.07 倍。',
        options: [
          { id: 'q1_youth', label: '18–24 歲' },
          { id: 'q1_adult', label: '25–64 歲' },
          { id: 'q1_elderly', label: '65 歲以上' }
        ]
      },
      {
        id: 'q_majority_impression',
        tag: '哪組總筆數最多',
        prompt: '直接比較 2025 年的第一當事者登記總筆數，哪一組最多？',
        plainNote: '這次只看全年筆數，不按各組人口換算。',
        realityFact: '25–64 歲共 258,966 筆，占三組的 67.2%。18–24 歲有 63,972 筆，65 歲以上有 62,222 筆。',
        options: [
          { id: 'q2_youth', label: '18–24 歲' },
          { id: 'q2_adult', label: '25–64 歲' },
          { id: 'q2_elderly', label: '65 歲以上' }
        ]
      },
      {
        id: 'q_elderly_share',
        tag: '高齡組占多少',
        prompt: '三組的第一當事者登記紀錄中，65 歲以上占多少？',
        realityFact: '65 歲以上共 62,222 筆，占三組的 16.2%，約占六分之一。',
        options: [
          { id: 'q3_majority', label: '約五成至六成 (50%–60%)' },
          { id: 'q3_middle', label: '約三成至四成 (30%–40%)' },
          { id: 'q3_minority', label: '約一成至二成 (10%–20%)' }
        ]
      }
    ]
};

export const casesData: ResearchCase[] = [
  { ...elderlyDriverCase, group: '國旅交通' },
  ...topicCases
];
