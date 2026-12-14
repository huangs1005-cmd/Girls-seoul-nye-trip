// 韓國首爾 2026-2027 跨年 6 天 5 夜（12/30–01/04）完整行程、餐廳、座標與微氣候資料庫

export const HOTEL_BASE = {
  id: 'uh-continental',
  name: 'UH Continental Seoul',
  koName: 'UH 콘티넨탈 서울센터',
  area: '小公洞・市廳',
  address: '서울특별시 중구 소공로 116 (서울센터빌딩)',
  addressEn: '116 Sogong-ro, Jung-gu, Seoul',
  lat: 37.5653,
  lng: 126.9793,
  note: '鄰近市廳站步行 3 分鐘、乙支路入口站 4 分鐘，房內附設泡湯浴缸，每日行程起點與返程基地。'
};

export const SEOUL_DISTRICTS = [
  // 市中心・中區・鐘路
  { id: 'sogong', group: '市中心・中區・鐘路', label: '小公洞・市廳（UH Continental 飯店）', ko: '소공동·시청', lat: 37.5653, lng: 126.9793, temp: -2, feels: -5, wind: 11, precip: 10, cond: '晴時多雲', icon: 'partly-cloudy' },
  { id: 'myeongdong', group: '市中心・中區・鐘路', label: '明洞商圈・南大門市場', ko: '명동·남대문', lat: 37.5636, lng: 126.9827, temp: -2, feels: -5, wind: 11, precip: 10, cond: '晴時多雲', icon: 'partly-cloudy' },
  { id: 'euljiro', group: '市中心・中區・鐘路', label: '乙支路・忠武路', ko: '을지로·충무로', lat: 37.5660, lng: 126.9910, temp: -2, feels: -5, wind: 11, precip: 10, cond: '晴朗乾冷', icon: 'partly-cloudy' },
  { id: 'gwanghwamun', group: '市中心・中區・鐘路', label: '光化門廣場・清溪川', ko: '광화문광장', lat: 37.5724, lng: 126.9769, temp: -3, feels: -7, wind: 16, precip: 15, cond: '晴朗微風', icon: 'clear-night' },
  { id: 'seochon', group: '市中心・中區・鐘路', label: '西村・景福宮', ko: '서촌·경복궁', lat: 37.5796, lng: 126.9718, temp: -3, feels: -7, wind: 14, precip: 10, cond: '冬日晴朗', icon: 'sunny' },
  { id: 'anguk', group: '市中心・中區・鐘路', label: '安國・北村韓屋・三清洞', ko: '안국·북촌·삼청동', lat: 37.5796, lng: 126.9830, temp: -3, feels: -7, wind: 14, precip: 10, cond: '冬日晴朗', icon: 'sunny' },
  { id: 'insadong', group: '市中心・中區・鐘路', label: '仁寺洞・鐘路', ko: '인사동·종로', lat: 37.5742, lng: 126.9857, temp: -2, feels: -5, wind: 11, precip: 10, cond: '晴朗微涼', icon: 'sunny' },
  { id: 'ikseon', group: '市中心・中區・鐘路', label: '益善洞韓屋咖啡街', ko: '익선동', lat: 37.5744, lng: 126.9896, temp: -1, feels: -3, wind: 8, precip: 10, cond: '巷弄避風', icon: 'sunny' },
  { id: 'dongdaemun', group: '市中心・中區・鐘路', label: '東大門商圈・DDP', ko: '동대문역사문화공원', lat: 37.5651, lng: 127.0079, temp: -4, feels: -7, wind: 13, precip: 15, cond: '多雲偏冷', icon: 'cloudy' },
  { id: 'namsan', group: '市中心・中區・鐘路', label: '南山 N 首爾塔', ko: 'N서울타워', lat: 37.5512, lng: 126.9882, temp: -6, feels: -11, wind: 22, precip: 15, cond: '山頂強風', icon: 'wind' },
  { id: 'seoul-station', group: '市中心・中區・鐘路', label: '首爾站・樂天超市', ko: '서울역', lat: 37.5547, lng: 126.9707, temp: -2, feels: -6, wind: 13, precip: 10, cond: '晴時多雲', icon: 'partly-cloudy' },

  // 城東・廣津
  { id: 'seongsu', group: '城東・廣津', label: '聖水洞・首爾林', ko: '성수동', lat: 37.5445, lng: 127.0560, temp: -1, feels: -4, wind: 12, precip: 10, cond: '晴朗舒適', icon: 'sunny' },
  { id: 'kondae', group: '城東・廣津', label: '建大入口・紫陽洞', ko: '건대입구', lat: 37.5404, lng: 127.0692, temp: -2, feels: -5, wind: 13, precip: 10, cond: '晴時多雲', icon: 'partly-cloudy' },

  // 麻浦・西大門・龍山・汝矣島
  { id: 'hongdae', group: '麻浦・龍山・汝矣島', label: '弘大商圈・合井', ko: '홍대입구·합정', lat: 37.5563, lng: 126.9237, temp: -2, feels: -5, wind: 13, precip: 15, cond: '乾冷晴朗', icon: 'partly-cloudy' },
  { id: 'yeonnam', group: '麻浦・龍山・汝矣島', label: '延南洞・望遠洞', ko: '연남동·망원동', lat: 37.5618, lng: 126.9248, temp: -2, feels: -5, wind: 13, precip: 15, cond: '乾冷晴朗', icon: 'partly-cloudy' },
  { id: 'sinchon', group: '麻浦・龍山・汝矣島', label: '新村・梨花女子大學', ko: '신촌·이대', lat: 37.5569, lng: 126.9369, temp: -2, feels: -5, wind: 13, precip: 15, cond: '晴時多雲', icon: 'partly-cloudy' },
  { id: 'hannam', group: '麻浦・龍山・汝矣島', label: '漢南洞・梨泰院', ko: '한남동·이태원', lat: 37.5364, lng: 127.0016, temp: 1, feels: -2, wind: 9, precip: 10, cond: '向陽暖晴', icon: 'sunny' },
  { id: 'yongsan', group: '麻浦・龍山・汝矣島', label: '龍山・解放村・經理團路', ko: '용산·해방촌', lat: 37.5298, lng: 126.9648, temp: -1, feels: -4, wind: 14, precip: 10, cond: '晴朗微風', icon: 'partly-cloudy' },
  { id: 'yeouido', group: '麻浦・龍山・汝矣島', label: '汝矣島・The Hyundai Seoul', ko: '여의도 더현대 서울', lat: 37.5259, lng: 126.9284, temp: -3, feels: -7, wind: 19, precip: 20, cond: '河風晴冷', icon: 'wind' },

  // 江南・瑞草・松坡
  { id: 'gangnam', group: '江南・瑞草・松坡', label: '江南站・新論峴', ko: '강남역', lat: 37.4979, lng: 127.0276, temp: -1, feels: -4, wind: 11, precip: 10, cond: '晴朗乾冷', icon: 'partly-cloudy' },
  { id: 'sinsa', group: '江南・瑞草・松坡', label: '新沙洞林蔭道・論峴', ko: '신사동 가로수길', lat: 37.5205, lng: 127.0229, temp: -1, feels: -4, wind: 11, precip: 10, cond: '晴朗舒適', icon: 'sunny' },
  { id: 'apgujeong', group: '江南・瑞草・松坡', label: '狎鷗亭羅德奧・島山公園・清潭', ko: '압구정·도산공원', lat: 37.5262, lng: 127.0385, temp: -1, feels: -4, wind: 12, precip: 10, cond: '晴朗微涼', icon: 'partly-cloudy' },
  { id: 'coex', group: '江南・瑞草・松坡', label: '三成 COEX 星空圖書館・奉恩寺', ko: '삼성동 코엑스', lat: 37.5116, lng: 127.0591, temp: -2, feels: -5, wind: 13, precip: 10, cond: '晴時多雲', icon: 'partly-cloudy' },
  { id: 'jamsil', group: '江南・瑞草・松坡', label: '蠶室・樂天世界塔・石村湖', ko: '잠실 롯데월드타워', lat: 37.5125, lng: 127.1025, temp: -6, feels: -11, wind: 21, precip: 30, cond: '偶飄微雪', icon: 'snow' },

  // 機場與近郊
  { id: 'gimpo', group: '機場與近郊', label: '金浦國際機場 GMP', ko: '김포국제공항', lat: 37.5587, lng: 126.7945, temp: -2, feels: -6, wind: 18, precip: 15, cond: '微風多雲', icon: 'cloudy' },
  { id: 'incheon', group: '機場與近郊', label: '仁川國際機場 ICN', ko: '인천국제공항', lat: 37.4602, lng: 126.4407, temp: -3, feels: -8, wind: 23, precip: 15, cond: '海風偏冷', icon: 'wind' },
  { id: 'gangwon-ski', group: '機場與近郊', label: '江原道滑雪場・草莓園', ko: '강원도 스키장', lat: 37.8220, lng: 127.5870, temp: -9, feels: -15, wind: 24, precip: 50, cond: '陣雪低溫', icon: 'snow' }
];

export const CUSTOM_DISTRICT_OPTION = {
  id: 'custom',
  label: '📍 自定義（直接填寫座標識別位置）'
};

export const HYUNDAI_CHRISTMAS_INFO = {
  title: '2026 The Hyundai Seoul 聖誕村',
  subtitle: 'Christmas in New York City（5F Sounds Forest）',
  period: '2026/11/10 (二) – 2026/12/31 (四)',
  hours: '每日 10:30 – 19:30（免費入場；12/18、2027/01/01 未營運）',
  keyAlert: '12/31 (四) 為 2026 活動最後一天（1/1 休館），剛好排在 Day 2 壓線朝聖！',
  rounds: [
    { label: '第 1 梯', open: '11/05 (四) 11:00 KST', visit: '11/10 – 11/25', status: 'closed' },
    { label: '第 2 梯', open: '11/19 (四) 11:00 KST', visit: '11/27 – 12/09', status: 'closed' },
    { label: '第 3 梯', open: '12/03 (四) 11:00 KST', visit: '12/10 – 12/23', status: 'closed' },
    { label: '第 4 梯（壓軸跨年）', open: '預估 12/17 (四) 11:00 KST（台灣 10:00）', visit: '12/24 – 12/31', status: 'upcoming' }
  ],
  links: [
    {
      name: '外國旅客線上搶票（Klook 官方通道）',
      desc: '免韓國手機號碼、需攜帶護照領票入場',
      url: 'https://www.klook.com/activity/182181-fast-track-the-hyundai-seoul-christmas-market-ticket/',
      tag: '台灣旅客首選'
    },
    {
      name: '現代百貨官方 IG（@thehyundai_seoul）',
      desc: '第 4 梯開搶前 1 小時於精選／限動首發預約連結',
      url: 'https://www.instagram.com/thehyundai_seoul/',
      tag: '必追公告'
    },
    {
      name: 'The Hyundai Seoul 官方網站',
      desc: '確認當日休館資訊與 5F 活動最新公告',
      url: 'https://thehyundaiseoul.ehyundai.com/',
      tag: '官網'
    },
    {
      name: '韓國門號預約入口（더현대Hi / Naver）',
      desc: '有韓國門號者使用，每帳號限預約 4 張',
      url: 'https://m.site.naver.com/2jGOE',
      tag: '韓國門號'
    }
  ],
  walkInGuide: [
    '現場候補每日 11:30 KST 準時開放（免費，額滿提早截止）。',
    '無韓國手機門號之外國旅客：請於 11:25 前抵達並直上「6F 服務台（Service Lounge）」現場登記！',
    '有韓國門號者：請於「2F–4F 手扶梯旁」掃描 QR Code（5F 沒有 QR！須在百貨 300m 內以 더현대Hi App 登記，叫號後 15 分鐘內入場）。'
  ],
  defaultReminders: {
    checkNoticeIso: '2026-12-16T18:00',
    bookingAlarmIso: '2026-12-17T09:45'
  }
};

export const CUISINE_OPTIONS = ['韓食', '西餐', '中式', '日式', '咖啡輕食', '其他'];

export const INITIAL_DAYS = [
  {
    id: 'day1',
    dayNumber: 1,
    date: '12/30',
    weekday: '三',
    fullDate: '2026/12/30 (三)',
    title: '抵達金浦・光化門聖誕市集點燈夜',
    subtitle: '17:00 抵達金浦機場 → 飯店放行李 → 暖胃晚餐與聖誕村夜遊',
    departNote: '17:00 班機抵金浦機場（GMP）｜晚間悠閒行程',
    themeColor: 'sky',
    legs: [
      {
        id: 'd1-l1',
        time: '17:45',
        title: '金浦機場接駁至飯店 Check-in',
        from: {
          name: '金浦國際機場 GMP',
          ko: '김포국제공항',
          district: 'gimpo',
          lat: 37.5587,
          lng: 126.7945,
          weather: { temp: -2, feels: -6, cond: '微風多雲', wind: 18, precip: 15, icon: 'cloudy' }
        },
        to: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -1, feels: -4, cond: '晴時多雲', wind: 10, precip: 10, icon: 'partly-cloudy' }
        },
        distanceKm: 19.5,
        durationMin: 38,
        fareKrw: 26500,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩21,700（經奧林匹克大路，無機場過路費）',
        clothingTip: '金浦機場戶外等車區風較大，出航廈前先穿好羽絨大衣與圍巾。',
        activity: '17:00 降落金浦機場，出關後直接搭計程車直奔小公洞 UH Continental Seoul 辦理入住、放下行李稍作梳洗。'
      },
      {
        id: 'd1-l2',
        time: '19:05',
        title: '前往光化門晚餐＆2026 光化門聖誕市集',
        from: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -2, feels: -5, cond: '晴朗偏冷', wind: 11, precip: 10, icon: 'clear-night' }
        },
        to: {
          name: '光化門廣場（聖誕市集）',
          ko: '광화문광장 광화문마켓',
          district: 'gwanghwamun',
          lat: 37.5724,
          lng: 126.9769,
          weather: { temp: -3, feels: -7, cond: '晴朗有風', wind: 16, precip: 10, icon: 'clear-night' }
        },
        distanceKm: 1.2,
        durationMin: 6,
        fareKrw: 4800,
        fareType: '起跳距離',
        fareBreakdown: '首爾一般計程車起跳價 ₩4,800（1.6km 內）',
        clothingTip: '光化門廣場空曠、晚間體感接近 -7°C，逛市集時建議帶上暖暖包與毛帽。',
        activity: '19:15 先在光化門周邊吃頓溫暖舒適的韓食晚餐；20:45 步行逛 2026 光化門聖誕市集「時間靜止的聖誕村」（營業至 22:00）＆ Seoul Light 光化門燈光秀！'
      },
      {
        id: 'd1-l3',
        time: '21:50',
        title: '散步賞燈後返回飯店泡湯休息',
        from: {
          name: '光化門聖誕市集',
          ko: '광화문광장',
          district: 'gwanghwamun',
          lat: 37.5724,
          lng: 126.9769,
          weather: { temp: -5, feels: -9, cond: '夜風乾冷', wind: 16, precip: 10, icon: 'clear-night' }
        },
        to: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -4, feels: -7, cond: '晴朗寒冷', wind: 11, precip: 10, icon: 'clear-night' }
        },
        distanceKm: 1.3,
        durationMin: 7,
        fareKrw: 4800,
        fareType: '起跳距離',
        fareBreakdown: '22:00 前搭車無夜間加成，起跳價 ₩4,800',
        clothingTip: '晚上十點前後氣溫驟降，搭 7 分鐘計程車直接回房泡熱水浴缸最舒服。',
        activity: '逛完聖誕市集與清溪川冬日燈飾後搭車回飯店，好好休息迎接明天跨年夜！'
      }
    ],
    meals: [
      {
        id: 'd1-dinner',
        slotLabel: '晚餐（抵達首爾第一餐）',
        time: '19:15',
        area: '光化門・市廳周邊',
        note: '因班機 17:00 抵達金浦，Day 1 直接安排 19:15 暖胃舒適晚餐，餐後步行即可逛光化門聖誕市集。',
        bookingStatus: '未訂位',
        selectedId: 'd1-din-a',
        options: [
          {
            id: 'd1-din-a',
            name: 'Won Gi Ok 光化門店',
            koName: '원기옥 광화문점',
            cuisine: '韓食',
            rating: '4.8★',
            priceRange: '₩25,000–45,000 / 人',
            comfort: '現代摩登韓定食空間，座位寬敞明亮、暖氣足，下飛機後喝熱湯最暖胃。',
            signature: '招牌滋補牛骨湯鍋、韓式燉排骨定食、季節小菜',
            bookingNote: '建議提前於 CatchTable 預約晚餐時段'
          },
          {
            id: 'd1-din-b',
            name: 'Hangaram 韓定食',
            koName: '한가람',
            cuisine: '韓食',
            rating: '4.5★',
            priceRange: '₩28,000–42,000 / 人',
            comfort: '鄰近市廳與飯店，典雅靜謐的傳統韓定食餐廳，桌距寬敞不擁擠。',
            signature: '韓式精緻定食套餐、醬蟹與炭烤料理、多道手工韓式小菜',
            bookingNote: '營業至 22:00（週三營業），步行回市廳／光化門都順路'
          }
        ]
      }
    ]
  },
  {
    id: 'day2',
    dayNumber: 2,
    date: '12/31',
    weekday: '四',
    fullDate: '2026/12/31 (四) 跨年夜',
    title: '現代百貨聖誕村最終場・樂天世界塔 2027 跨年',
    subtitle: '11:30 悠閒出發 → 全程溫暖室內商場慢逛 → 蠶室迎 2027 跨年煙火',
    departNote: '11:30 出發（若須現場 6F 抽號建議改 11:00 出發！）',
    themeColor: 'champagne',
    showHyundaiCard: true,
    legs: [
      {
        id: 'd2-l1',
        time: '11:30',
        title: '前往汝矣島 The Hyundai Seoul 聖誕村',
        from: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -2, feels: -5, cond: '晴時多雲', wind: 11, precip: 15, icon: 'partly-cloudy' }
        },
        to: {
          name: 'The Hyundai Seoul 現代百貨',
          ko: '더현대 서울',
          district: 'yeouido',
          lat: 37.5259,
          lng: 126.9284,
          weather: { temp: -3, feels: -7, cond: '河風晴冷', wind: 19, precip: 20, icon: 'wind' }
        },
        distanceKm: 8.4,
        durationMin: 24,
        fareKrw: 12400,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩7,600（經麻浦大橋往汝矣島）',
        clothingTip: '汝矣島臨漢江風勢明顯，但進現代百貨後室內暖氣強，內搭穿好脫的針織毛衣最舒適！',
        activity: '朝聖 2026 最後一天的 5F「Christmas in New York City」聖誕村（沒搶到線上票請 11:25 前抵 6F 服務台抽號），悠哉逛 B2 潮牌與 5F 空中花園！'
      },
      {
        id: 'd2-l2',
        time: '18:15',
        title: '從汝矣島出發前往蠶室樂天世界塔',
        from: {
          name: 'The Hyundai Seoul 現代百貨',
          ko: '더현대 서울',
          district: 'yeouido',
          lat: 37.5259,
          lng: 126.9284,
          weather: { temp: -4, feels: -8, cond: '河風偏冷', wind: 18, precip: 20, icon: 'wind' }
        },
        to: {
          name: '蠶室 樂天世界塔・Lotte World Mall',
          ko: '잠실 롯데월드타워',
          district: 'jamsil',
          lat: 37.5125,
          lng: 127.1025,
          weather: { temp: -5, feels: -10, cond: '偶飄微雪', wind: 20, precip: 30, icon: 'snow' }
        },
        distanceKm: 16.5,
        durationMin: 42,
        fareKrw: 23500,
        fareType: '跨年尖峰微調',
        fareBreakdown: '起跳 ₩4,800 ＋ 跨江長距離約 ₩16,200 ＋ 跨年車流等候約 ₩2,500',
        clothingTip: '蠶室石村湖畔晚上體感低至 -10°C 且有 30% 微雪機率，手套、毛帽、發熱鞋墊務必隨身帶好。',
        activity: '18:15 提早出發避開最塞車時段，抵達後先在館內悠閒吃晚餐、喝熱咖啡等待 23:00 步出廣場迎接 2027 跨年燈光煙火倒數！'
      },
      {
        id: 'd2-l3',
        time: '00:40',
        title: '2027 跨年倒數後深夜返飯店',
        from: {
          name: '蠶室 樂天世界塔廣場',
          ko: '잠실 롯데월드타워',
          district: 'jamsil',
          lat: 37.5125,
          lng: 127.1025,
          weather: { temp: -7, feels: -12, cond: '跨夜酷寒', wind: 21, precip: 25, icon: 'snow' }
        },
        to: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -6, feels: -10, cond: '晴朗酷寒', wind: 14, precip: 15, icon: 'clear-night' }
        },
        distanceKm: 14.5,
        durationMin: 36,
        fareKrw: 27200,
        fareType: '深夜 +40% 加成',
        fareBreakdown: '深夜起跳 ₩6,700 ＋ 距離費含 23:00–02:00 40% 深夜加成（建議用 Kakao T / Uber 叫車）',
        clothingTip: '午夜散場氣溫最冷（體感 -12°C），可先在咖啡廳或商場大廳稍待 15 分鐘再用叫車 App，避免在寒風中久站。',
        activity: 'Happy New Year 2027！搭車輕鬆返回 UH Continental Seoul，明天睡到自然醒！'
      }
    ],
    meals: [
      {
        id: 'd2-lunch',
        slotLabel: '午後餐（現代百貨 6F 質感義式）',
        time: '14:00',
        area: '汝矣島 The Hyundai Seoul 6F',
        note: '逛完聖誕村直接搭手扶梯上一層到 6F 用餐，溫暖室內不用出門吹冷風。',
        bookingStatus: '建議提前訂位',
        selectedId: 'd2-lun-a',
        options: [
          {
            id: 'd2-lun-a',
            name: 'Ristorante Eo（現代百貨 6F）',
            koName: '리스토란테 에오 더현대서울',
            cuisine: '西餐',
            rating: '4.5★',
            priceRange: '₩45,000–75,000 / 人',
            comfort: '清潭洞名廚主理的優雅當代義式餐廳，環境靜謐、桌距寬敞，跨年午後慢享首選。',
            signature: '季節食材義式套餐、松露手工義大利麵、香煎季節鮮魚',
            bookingNote: '午餐營業至 15:00（14:00 剛好趕上，建議 13:45 入座並先訂位）'
          },
          {
            id: 'd2-lun-b',
            name: 'EATALY（現代百貨 6F）',
            koName: '이탈리 더현대서울',
            cuisine: '西餐',
            rating: '4.0★',
            priceRange: '₩28,000–45,000 / 人',
            comfort: '全日營業不中休！明亮開闊的義式市集餐廳，位置多且不用趕午休時間。',
            signature: '瑪格麗特窯烤披薩、義式培根蛋麵、現做提拉米蘇與義式濃縮',
            bookingNote: '10:30–22:00 全日供餐，適合時間彈性的下午 2 點用餐'
          }
        ]
      },
      {
        id: 'd2-dinner',
        slotLabel: '晚餐（跨年夜館內暖胃中菜）',
        time: '19:15',
        area: '蠶室 樂天世界塔館內',
        note: '跨年夜先在樂天世界塔館內吃頓熱騰騰中餐，養足精神再去石村湖迎新年！',
        bookingStatus: '跨年夜必先訂位',
        selectedId: 'd2-din-a',
        options: [
          {
            id: 'd2-din-a',
            name: 'JS Garden Signature（Avenuel 6F）',
            koName: 'JS가든 시그니처 롯데월드몰',
            cuisine: '中式',
            rating: '4.4★',
            priceRange: '₩55,000–95,000 / 人',
            comfort: '樂天世界塔內極具質感的摩登中菜廳，沙發卡座寬大隱密，氣氛超有跨年儀式感。',
            signature: '招牌北京烤鴨、黑胡椒和牛炒麵、酸辣鮮蝦煲',
            bookingNote: '跨年夜熱門餐廳，務必提前透過 CatchTable 預約'
          },
          {
            id: 'd2-din-b',
            name: 'Dim Dim Sum 樂天世界購物城',
            koName: '딤딤섬 롯데월드몰',
            cuisine: '中式',
            rating: '4.3★',
            priceRange: '₩25,000–38,000 / 人',
            comfort: '明亮整潔的香港人氣點心名店，多人套餐份量剛好、出餐流暢無壓力。',
            signature: '晶瑩鮮蝦餃、蟹子燒賣皇、脆皮鮮蝦腸粉、茄子鑲肉',
            bookingNote: '位於購物城 5F，可現場透過 CatchTable 線上取號'
          }
        ]
      }
    ]
  },
  {
    id: 'day3',
    dayNumber: 3,
    date: '01/01',
    weekday: '五',
    fullDate: '2027/01/01 (五) 元旦',
    title: '元旦慢活・北村韓屋與聖水洞選物夜',
    subtitle: '11:30 睡飽出發 → 北村安國靜謐午後 → 聖水洞質感代烤晚餐',
    departNote: '11:30 從 UH Continental Seoul 出發（元旦悠閒兩區）',
    themeColor: 'sage',
    legs: [
      {
        id: 'd3-l1',
        time: '11:30',
        title: '出發前往安國・北村韓屋與三清洞',
        from: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -2, feels: -5, cond: '冬日晴朗', wind: 10, precip: 10, icon: 'sunny' }
        },
        to: {
          name: '安國・北村韓屋村・三清洞',
          ko: '안국역·북촌한옥마을',
          district: 'anguk',
          lat: 37.5796,
          lng: 126.9830,
          weather: { temp: -3, feels: -7, cond: '晴朗清冷', wind: 14, precip: 10, icon: 'sunny' }
        },
        distanceKm: 2.5,
        durationMin: 11,
        fareKrw: 5600,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 短程里程約 ₩800',
        clothingTip: '北村地勢略高、石階偶有微風，穿防滑好走的保暖短靴最愜意。',
        activity: '2027 第一天睡飽 11:30 再出門！漫步冬日清靜的三清洞藝廊小巷與北村韓屋，拍完新年第一組美照後愜意吃 14:00 午後餐。'
      },
      {
        id: 'd3-l2',
        time: '17:00',
        title: '韓屋咖啡後前往聖水洞選物街',
        from: {
          name: '安國・三清洞',
          ko: '안국·삼청동',
          district: 'anguk',
          lat: 37.5796,
          lng: 126.9830,
          weather: { temp: -2, feels: -5, cond: '晴轉微涼', wind: 13, precip: 10, icon: 'partly-cloudy' }
        },
        to: {
          name: '聖水洞（演武場街選物區）',
          ko: '성수동 연무장길',
          district: 'seongsu',
          lat: 37.5445,
          lng: 127.0560,
          weather: { temp: -1, feels: -4, cond: '晴朗舒適', wind: 11, precip: 10, icon: 'partly-cloudy' }
        },
        distanceKm: 9.5,
        durationMin: 26,
        fareKrw: 13800,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩9,000（平順橫跨城東區）',
        clothingTip: '聖水洞街區多為室內旗艦店與咖啡館，傍晚體感約 -4°C，戴條輕柔圍巾剛好。',
        activity: '逛聖水洞 Tamburins、Dior 概念店、Olive Young N 旗艦店與獨立生活選物，不趕行程慢慢看。'
      },
      {
        id: 'd3-l3',
        time: '21:15',
        title: '聖水洞晚餐後返回飯店',
        from: {
          name: '聖水洞餐廳區',
          ko: '성수동',
          district: 'seongsu',
          lat: 37.5445,
          lng: 127.0560,
          weather: { temp: -4, feels: -7, cond: '夜空晴冷', wind: 12, precip: 10, icon: 'clear-night' }
        },
        to: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -3, feels: -6, cond: '晴朗偏冷', wind: 10, precip: 10, icon: 'clear-night' }
        },
        distanceKm: 8.6,
        durationMin: 24,
        fareKrw: 12600,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩7,800（22:00 前搭車免加成）',
        clothingTip: '元旦夜晚街頭安靜清冷，叫車直接在餐廳門口上車最暖和。',
        activity: '帶著聖水洞戰利品回 UH Continental Seoul 舒舒服服休息，儲備隔天滑雪體力！'
      }
    ],
    meals: [
      {
        id: 'd3-lunch',
        slotLabel: '午後餐（北村・安國精緻中菜）',
        time: '14:00',
        area: '安國・北村／鐘路周邊',
        note: '元旦午後喝壺熱茶配精緻港點或新派中餐，餐後再散步找間韓屋咖啡館。',
        bookingStatus: '建議確認元旦營業',
        selectedId: 'd3-lun-a',
        options: [
          {
            id: 'd3-lun-a',
            name: '夢中軒 安國店',
            koName: '몽중헌 안국점',
            cuisine: '中式',
            rating: '4.3★',
            priceRange: '₩35,000–55,000 / 人',
            comfort: '坐落北村路上的知名質感中餐廳，挑高典雅大廳與舒適桌距，喝茶吃手工點心超愜意。',
            signature: '手包蝦餃、瑤柱燒賣、擔擔麵、酥脆糖醋肉',
            bookingNote: '地址：北村路 31-22，元旦建議提前確認午間最後點餐時間（約 14:30）'
          },
          {
            id: 'd3-lun-b',
            name: 'Mutan 光化門／鐘路店',
            koName: '무탄 광화문점',
            cuisine: '中式',
            rating: '4.4★',
            priceRange: '₩30,000–50,000 / 人',
            comfort: '寬敞雅緻的現代中餐廳，附半包廂桌席，安國搭計程車 5 分鐘即達。',
            signature: '松露韓牛排炸醬麵、清爽黃瓜油淋雞、牛五花海鮮炒碼麵',
            bookingNote: '空間寬敞好坐，可透過 CatchTable 預訂'
          }
        ]
      },
      {
        id: 'd3-dinner',
        slotLabel: '晚餐（聖水洞專人代烤韓食）',
        time: '19:15',
        area: '聖水洞周邊',
        note: '兩家皆為專人全程桌邊代烤、排煙佳且座位舒適的高分名店，聊天吃肉最放鬆。',
        bookingStatus: '建議提前訂位',
        selectedId: 'd3-din-a',
        options: [
          {
            id: 'd3-din-a',
            name: 'Marblejeong 聖水',
            koName: '마블정 성수',
            cuisine: '韓食',
            rating: '4.7★',
            priceRange: '₩48,000–75,000 / 人',
            comfort: '纛島／聖水人氣質感烤肉，專人全程桌邊代烤韓牛與熟成豬，排煙優秀衣服不留味。',
            signature: '1++ 韓牛沙朗、熟成五花肉、韓式大醬湯泡飯',
            bookingNote: '座位舒適度高，適合悠閒聚餐'
          },
          {
            id: 'd3-din-b',
            name: 'Ggupdang 聖水店',
            koName: '꿉당 성수점',
            cuisine: '韓食',
            rating: '4.6★',
            priceRange: '₩32,000–48,000 / 人',
            comfort: '米其林必比登推薦熟成豬烤肉品牌，摩登潔淨裝潢、專人烤到外酥內嫩。',
            signature: '招牌厚切豬頸肉（KOKUMI）、熟成五花肉、越光米飯配芥末',
            bookingNote: '建議提前於 CatchTable 線上候位或訂位'
          }
        ]
      }
    ]
  },
  {
    id: 'day4',
    dayNumber: 4,
    date: '01/02',
    weekday: '六',
    fullDate: '2027/01/02 (六)',
    title: '滑雪＋冬季採草莓全天一日遊',
    subtitle: '東大門專車接送 → 江原道滑雪＆甜美草莓園 → 東大門高質感晚餐',
    departNote: '08:15 從飯店搭計程車赴東大門集合（全日團）',
    themeColor: 'sage',
    legs: [
      {
        id: 'd4-l1',
        time: '08:15',
        title: '前往東大門歷史文化公園站集合',
        from: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -4, feels: -7, cond: '清晨晴冷', wind: 10, precip: 10, icon: 'partly-cloudy' }
        },
        to: {
          name: '東大門歷史文化公園站 11 號出口',
          ko: '동대문역사문화공원역 11번출구',
          district: 'dongdaemun',
          lat: 37.5651,
          lng: 127.0079,
          weather: { temp: -4, feels: -8, cond: '多雲寒冷', wind: 13, precip: 15, icon: 'cloudy' }
        },
        distanceKm: 3.2,
        durationMin: 10,
        fareKrw: 6400,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩1,600（週六早班車流順暢）',
        clothingTip: '內層穿吸濕排汗發熱衣與長襪，集合點等巴士時外面套防風羽絨衣。',
        activity: '一早輕鬆搭 10 分鐘計程車直達東大門集合點，免提裝備轉地鐵！'
      },
      {
        id: 'd4-l2',
        time: '08:40',
        title: '江原道滑雪場＆冬季草莓園一日遊（專車）',
        from: {
          name: '東大門接駁集合點',
          ko: '동대문역사문화공원역',
          district: 'dongdaemun',
          lat: 37.5651,
          lng: 127.0079,
          weather: { temp: -2, feels: -5, cond: '多雲微風', wind: 13, precip: 15, icon: 'cloudy' }
        },
        to: {
          name: '江原道滑雪場・草莓園',
          ko: '엘리시안 강촌 스키장',
          district: 'gangwon-ski',
          lat: 37.8220,
          lng: 127.5870,
          weather: { temp: -9, feels: -15, cond: '陣雪低溫', wind: 24, precip: 50, icon: 'snow' }
        },
        distanceKm: 72.0,
        durationMin: 75,
        fareKrw: 0,
        fareType: '一日遊專車',
        fareBreakdown: '已包含於滑雪採草莓一日遊團費（無額外計程車費）',
        clothingTip: '山區比首爾市區冷 7°C！必備防水滑雪手套、脖圍、護目鏡與腳底暖暖包，溫室採草莓內較暖建議洋蔥式穿法。',
        activity: '上午體驗冬季溫室現採鮮甜韓國草莓，接著前往伊利希安江村等滑雪場換裝教學＆盡情滑雪，傍晚搭專車約 18:30 返回東大門解散。'
      },
      {
        id: 'd4-l3',
        time: '18:50',
        title: '東大門解散後前往舒適晚餐餐廳',
        from: {
          name: '東大門歷史文化公園站',
          ko: '동대문역사문화공원역',
          district: 'dongdaemun',
          lat: 37.5651,
          lng: 127.0079,
          weather: { temp: -4, feels: -8, cond: '晚間偏冷', wind: 13, precip: 15, icon: 'cloudy' }
        },
        to: {
          name: '東大門／獎忠洞飯店餐廳區',
          ko: 'JW메리어트 동대문 / 서울신라호텔',
          district: 'dongdaemun',
          lat: 37.5685,
          lng: 127.0082,
          weather: { temp: -4, feels: -8, cond: '晚間乾冷', wind: 12, precip: 10, icon: 'clear-night' }
        },
        distanceKm: 1.4,
        durationMin: 6,
        fareKrw: 4800,
        fareType: '起跳距離',
        fareBreakdown: '短程起跳價 ₩4,800（若選 JW Marriott 東大門亦可步行 8 分鐘）',
        clothingTip: '滑雪後流汗吹風容易著涼，解散後直接搭短程計程車進餐廳吹暖氣大吃一頓。',
        activity: '滑完一整天雪腿最痠，直接在東大門鄰近飯店等級餐廳舒服坐沙發吃大餐犒賞自己！'
      },
      {
        id: 'd4-l4',
        time: '21:15',
        title: '飽餐後返回飯店泡湯舒緩',
        from: {
          name: '東大門／獎忠洞餐廳區',
          ko: '동대문 / 장충동',
          district: 'dongdaemun',
          lat: 37.5685,
          lng: 127.0082,
          weather: { temp: -5, feels: -9, cond: '晴朗寒冷', wind: 12, precip: 10, icon: 'clear-night' }
        },
        to: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -4, feels: -8, cond: '晴朗寒冷', wind: 11, precip: 10, icon: 'clear-night' }
        },
        distanceKm: 3.3,
        durationMin: 11,
        fareKrw: 6600,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩1,800（22:00 前無夜間加成）',
        clothingTip: '回飯店後記得泡熱水澡＋貼休足時間，明天 11:30 再優雅逛漢南洞！',
        activity: '11 分鐘輕鬆回到小公洞 UH Continental Seoul，享用剛採的鮮甜草莓當宵夜。'
      }
    ],
    meals: [
      {
        id: 'd4-lunch',
        slotLabel: '午後餐（滑雪行程中用餐）',
        time: '14:00',
        area: '滑雪場／春川沿線',
        note: '滑雪與草莓團行程中段用餐時間，可視所訂一日遊是否含餐彈性選擇。',
        bookingStatus: '視團方安排',
        selectedId: 'd4-lun-a',
        options: [
          {
            id: 'd4-lun-a',
            name: '春川招牌炭火鐵板雞排',
            koName: '춘천 닭갈비 전문점',
            cuisine: '韓食',
            rating: '4.4★',
            priceRange: '₩16,000–22,000 / 人',
            comfort: '寬敞大桌熱呼呼鐵板現炒，滑雪中段補充滿滿熱量與蛋白質。',
            signature: '鐵板辣炒春川雞排、起司炒飯、蕎麥冷麵',
            bookingNote: '多數江村滑雪草莓團會停靠在地大型名店，座位寬敞'
          },
          {
            id: 'd4-lun-b',
            name: 'Elysian Resort 景觀室內餐廳',
            koName: '엘리시안 강촌 스키하우스 레스토랑',
            cuisine: '西餐',
            rating: '4.2★',
            priceRange: '₩15,000–25,000 / 人',
            comfort: '大片雪道落地窗與溫暖室內沙發座，滑累可直接脫雪鞋坐著休息。',
            signature: '奶油燉飯、炸豬排咖哩、熱牛肉湯與熱可可',
            bookingNote: '直接位於雪場 Ski House 內，免額外移動'
          }
        ]
      },
      {
        id: 'd4-dinner',
        slotLabel: '晚餐（東大門解散後慶功宴）',
        time: '19:15',
        area: '東大門・獎忠洞周邊',
        note: '滑完雪最需要坐得極舒適！精選東大門旁西餐牛排館與中式頂級粵菜 2 選 1。',
        bookingStatus: '建議提前訂位',
        selectedId: 'd4-din-a',
        options: [
          {
            id: 'd4-din-a',
            name: 'BLT Steak（JW Marriott 東大門）',
            koName: 'BLT 스테이크 JW메리어트 동대문',
            cuisine: '西餐',
            rating: '4.3★',
            priceRange: '₩90,000–135,000 / 人',
            comfort: '興仁之門窗景＋五星飯店寬敞皮椅卡座，服務體貼，滑完雪吃乾式熟成牛排超療癒。',
            signature: 'USDA Prime 乾式熟成牛排、招牌巨無霸 Popover 約克夏布丁麵包',
            bookingNote: 'JW Marriott 2F，距東大門站出口 2 分鐘，建議 CatchTable / 官網訂位'
          },
          {
            id: 'd4-din-b',
            name: '八仙 Palsun（首爾新羅酒店）',
            koName: '팔선 서울신라호텔',
            cuisine: '中式',
            rating: '4.4★',
            priceRange: '₩110,000–160,000 / 人',
            comfort: '首爾傳奇頂級粵菜餐廳，環境極度靜謐雅緻，滑完雪喝口熱燉湯瞬間回血。',
            signature: '廣式老火煲湯、北京烤鴨、鮑魚海參與精緻點心',
            bookingNote: '距東大門車程約 5 分鐘，強烈建議提前訂位'
          }
        ]
      }
    ]
  },
  {
    id: 'day5',
    dayNumber: 5,
    date: '01/03',
    weekday: '日',
    fullDate: '2027/01/03 (日)',
    title: '漢南洞優雅午後・小公洞頂級韓牛晚宴',
    subtitle: '11:30 悠閒出發 → 漢南洞逛街與義式午餐 → 明洞採買＆韓牛大餐',
    departNote: '11:30 從 UH Continental Seoul 出發｜週末慢逛',
    themeColor: 'sky',
    legs: [
      {
        id: 'd5-l1',
        time: '11:30',
        title: '前往漢南洞選物街與義式午後餐',
        from: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -1, feels: -4, cond: '晴朗舒適', wind: 10, precip: 10, icon: 'sunny' }
        },
        to: {
          name: '漢南洞選物街',
          ko: '한남동',
          district: 'hannam',
          lat: 37.5364,
          lng: 127.0016,
          weather: { temp: 1, feels: -2, cond: '向陽暖晴', wind: 9, precip: 10, icon: 'sunny' }
        },
        distanceKm: 4.8,
        durationMin: 17,
        fareKrw: 8400,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 經南山 1 號隧道里程約 ₩3,600',
        clothingTip: '漢南洞位於南山南坡向陽面，中午陽光灑下比北岸溫暖約 2°C，非常適合散步！',
        activity: '悠閒逛 Nonfiction 香氛、Rockfish、設計師選物店與質感街角咖啡館，享受舒服的冬日陽光午後。'
      },
      {
        id: 'd5-l2',
        time: '18:00',
        title: '返回小公洞／明洞採買伴手禮',
        from: {
          name: '漢南洞',
          ko: '한남동',
          district: 'hannam',
          lat: 37.5364,
          lng: 127.0016,
          weather: { temp: 0, feels: -3, cond: '晴轉晚涼', wind: 10, precip: 10, icon: 'partly-cloudy' }
        },
        to: {
          name: '明洞・小公洞（樂天／新世界百貨）',
          ko: '명동·소공동 롯데백화점',
          district: 'sogong',
          lat: 37.5648,
          lng: 126.9818,
          weather: { temp: -2, feels: -5, cond: '晴朗微冷', wind: 11, precip: 10, icon: 'clear-night' }
        },
        distanceKm: 4.9,
        durationMin: 17,
        fareKrw: 8600,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩3,800',
        clothingTip: '買完伴手禮可直接順路先放回 UH Continental Seoul 房間，兩手空空去吃大餐！',
        activity: '於樂天百貨本館或新世界百貨補齊伴手禮與免稅小物，欣賞新世界外牆燈光秀再去吃 19:15 韓牛晚宴。'
      },
      {
        id: 'd5-l3',
        time: '21:00',
        title: '晚宴後返回 UH Continental Seoul',
        from: {
          name: '明洞／乙支路餐廳區',
          ko: '명동·을지로입구',
          district: 'sogong',
          lat: 37.5642,
          lng: 126.9845,
          weather: { temp: -4, feels: -7, cond: '夜空清冷', wind: 11, precip: 10, icon: 'clear-night' }
        },
        to: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -4, feels: -7, cond: '晴朗寒冷', wind: 10, precip: 10, icon: 'clear-night' }
        },
        distanceKm: 0.9,
        durationMin: 5,
        fareKrw: 4800,
        fareType: '起跳／可步行',
        fareBreakdown: '起跳價 ₩4,800（距飯店僅約 6 分鐘步程，吃飽散步也很舒服！）',
        clothingTip: '最後一晚在飯店打包戰利品、邊敷面膜邊聊天，明天悠閒收尾回台。',
        activity: '回到溫馨的 UH Continental Seoul 整理行李箱，享受在首爾的最後一夜！'
      }
    ],
    meals: [
      {
        id: 'd5-lunch',
        slotLabel: '午後餐（漢南洞質感西餐・週日全日營業）',
        time: '14:00',
        area: '漢南洞周邊',
        note: '兩家皆為週日下午 2 點不中休的舒適歐風名店，逛完漢南洞直接坐下享美食。',
        bookingStatus: '建議提前訂位',
        selectedId: 'd5-lun-a',
        options: [
          {
            id: 'd5-lun-a',
            name: "L'Atelier de Orzo",
            koName: '라뜰리에 드 오르조 한남',
            cuisine: '西餐',
            rating: '4.9★',
            priceRange: '₩35,000–55,000 / 人',
            comfort: '漢南洞超高口碑義式餐酒館，週日 11:00–24:00 全天營業不午休，氛圍溫暖優雅。',
            signature: '白松露手工麵、油封鴨腿燉飯、布拉塔起司溫沙拉',
            bookingNote: '地址：漢南洞 31-12，CatchTable 熱門訂位名店'
          },
          {
            id: 'd5-lun-b',
            name: 'Avek Cheri 漢南店',
            koName: '아벡쉐리 한남',
            cuisine: '西餐',
            rating: '4.3★',
            priceRange: '₩22,000–36,000 / 人',
            comfort: '採光極佳的歐式早午餐與烘焙餐酒空間，木桌與軟椅坐感放鬆，適合久坐聊天。',
            signature: '歐式早午餐拼盤、鮮蝦奶油義大利麵、手工可頌與司康',
            bookingNote: '每日 08:30–21:00 全天營業，免煩惱中休時間'
          }
        ]
      },
      {
        id: 'd5-dinner',
        slotLabel: '晚餐（小公洞／明洞頂級韓牛晚宴）',
        time: '19:15',
        area: '明洞・乙支路（距飯店極近）',
        note: '距離 UH Continental Seoul 僅數分鐘，用頂級韓牛或典雅韓定食犒賞整趟旅程！',
        bookingStatus: '建議提前訂位',
        selectedId: 'd5-din-a',
        options: [
          {
            id: 'd5-din-a',
            name: 'HANWOOJEONG 韓牛亭 明洞',
            koName: '한우정 명동',
            cuisine: '韓食',
            rating: '4.8★',
            priceRange: '₩85,000–115,000 / 人',
            comfort: '距乙支路入口站 1 分鐘、韓屋質感裝潢與包廂感桌席，專人炭烤 1++ 頂級韓牛。',
            signature: '1++ 頂級韓牛肋眼＆牛小排拼盤、韓式佐料飯、特調韓國傳統酒',
            bookingNote: '地址：明洞 3 街 44 3F，營業至凌晨 02:00，建議提前訂位'
          },
          {
            id: 'd5-din-b',
            name: 'CHAEUM 韓式傳統餐廳',
            koName: '채움 명동',
            cuisine: '韓食',
            rating: '4.9★',
            priceRange: '₩40,000–65,000 / 人',
            comfort: '明洞超高評價典雅韓定食餐廳，空間安靜柔和、擺盤如藝術品，適合慢聊回味。',
            signature: '宮廷風韓定食套餐、炭烤韓牛餅、季節湯品與韓式茶點',
            bookingNote: '每日 11:00–22:00 營業，距飯店搭車 5 分鐘'
          }
        ]
      }
    ]
  },
  {
    id: 'day6',
    dayNumber: 6,
    date: '01/04',
    weekday: '一',
    fullDate: '2027/01/04 (一) 回程日',
    title: '益善洞韓屋慢步・小公洞高空收尾午餐＆返台',
    subtitle: '11:30 寄放行李悠閒散步 → 14:00 精緻收尾餐 → 回飯店取行李赴金浦機場',
    departNote: '11:30 從 UH Continental Seoul 出發｜依回程班機可自由調整時間',
    themeColor: 'sky',
    legs: [
      {
        id: 'd6-l1',
        time: '11:30',
        title: '退房寄放行李 → 前往益善洞韓屋咖啡街',
        from: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -2, feels: -5, cond: '晴時多雲', wind: 10, precip: 10, icon: 'partly-cloudy' }
        },
        to: {
          name: '益善洞韓屋咖啡街',
          ko: '익선동 한옥거리',
          district: 'ikseon',
          lat: 37.5744,
          lng: 126.9896,
          weather: { temp: -1, feels: -3, cond: '巷弄避風', wind: 8, precip: 10, icon: 'sunny' }
        },
        distanceKm: 2.2,
        durationMin: 10,
        fareKrw: 5200,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 短程里程約 ₩400',
        clothingTip: '回程日建議穿最輕鬆保暖的登機穿搭；益善洞巷弄避風、適合坐著喝最後一杯首爾拿鐵。',
        activity: '早上退房後把大行李寄放於 UH Continental Seoul，輕裝去益善洞韓屋巷弄喝咖啡、買最後小點心！'
      },
      {
        id: 'd6-l2',
        time: '13:45',
        title: '返回小公洞／光化門周邊享用收尾午餐',
        from: {
          name: '益善洞韓屋街',
          ko: '익선동',
          district: 'ikseon',
          lat: 37.5744,
          lng: 126.9896,
          weather: { temp: 0, feels: -2, cond: '晴朗舒適', wind: 8, precip: 10, icon: 'sunny' }
        },
        to: {
          name: '小公洞・UH Continental Seoul 周邊',
          ko: '소공동 롯데호텔·광화문',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -1, feels: -4, cond: '冬日晴朗', wind: 10, precip: 10, icon: 'sunny' }
        },
        distanceKm: 2.1,
        durationMin: 9,
        fareKrw: 5000,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 微量里程約 ₩200',
        clothingTip: '吃完午餐直接走回飯店領行李，完全不用提重物奔波！',
        activity: '14:00 就在飯店正對面或光化門周邊吃頓優雅收尾餐，餐後從容回 UH Continental Seoul 領取寄放行李。'
      },
      {
        id: 'd6-l3',
        time: '16:30',
        title: 'UH Continental Seoul 領行李 → 前往金浦機場返台',
        from: {
          name: 'UH Continental Seoul',
          ko: 'UH 콘티넨탈 서울센터',
          district: 'sogong',
          lat: 37.5653,
          lng: 126.9793,
          weather: { temp: -2, feels: -5, cond: '晴轉微涼', wind: 11, precip: 10, icon: 'partly-cloudy' }
        },
        to: {
          name: '金浦國際機場 GMP（返程搭機）',
          ko: '김포국제공항 국제선',
          district: 'gimpo',
          lat: 37.5587,
          lng: 126.7945,
          weather: { temp: -3, feels: -7, cond: '傍晚有風', wind: 17, precip: 15, icon: 'cloudy' }
        },
        distanceKm: 19.5,
        durationMin: 40,
        fareKrw: 26500,
        fareType: '日間標準',
        fareBreakdown: '起跳 ₩4,800 ＋ 里程約 ₩21,700（若戰利品多建議叫大型計程車 Venti）',
        clothingTip: '週一傍晚往金浦方向車流漸多，建議抓起飛前 2.5～3 小時從飯店出發最安心！',
        activity: '從 UH Continental Seoul 直達金浦機場國際線航廈辦理退稅與登機，滿載美好回憶平安返台！'
      }
    ],
    meals: [
      {
        id: 'd6-lunch',
        slotLabel: '午後餐（小公洞／光化門優雅收尾餐）',
        time: '14:00',
        area: '小公洞・光化門（緊鄰飯店）',
        note: '週一皆有營業！吃飽走路即可回 UH Continental Seoul 取行李，輕鬆無壓力。',
        bookingStatus: '建議提前訂位',
        selectedId: 'd6-lun-a',
        options: [
          {
            id: 'd6-lun-a',
            name: '桃林 Toh Lim（樂天酒店首爾 37F）',
            koName: '도림 롯데호텔서울',
            cuisine: '中式',
            rating: '4.5★',
            priceRange: '₩75,000–120,000 / 人',
            comfort: '就在 UH Continental Seoul 正對面！37 樓俯瞰南山與首爾市景的高級中菜廳，座位寬敞尊榮。',
            signature: '佛跳牆、北京烤鴨、高空午間粵式套餐與手工點心',
            bookingNote: '週一午間 11:30–14:30（建議 13:15–13:30 入座），取行李最方便'
          },
          {
            id: 'd6-lun-b',
            name: 'D-Lifestyle Kitchen 光化門',
            koName: '디라이프스타일키친 광화문점',
            cuisine: '西餐',
            rating: '4.5★',
            priceRange: '₩28,000–45,000 / 人',
            comfort: '光化門 SFC 寬敞設計感西餐空間，沙發卡座坐起來超舒服，週一全日供餐不中休！',
            signature: '松露奶油義大利麵、熟成牛排早午餐、義式燉飯與甜點',
            bookingNote: '週一 10:30–22:00 全日營業，時間彈性不怕趕午休'
          }
        ]
      },
      {
        id: 'd6-dinner',
        slotLabel: '晚餐（晚班機限定／離境前輕食參考）',
        time: '19:15',
        area: '小公洞／金浦機場周邊',
        note: '若為晚班機才起飛，可留市區吃完 19:15 晚餐再去機場；若已登機可自由調整或忽略。',
        bookingStatus: '依班機彈性',
        selectedId: 'd6-din-a',
        options: [
          {
            id: 'd6-din-a',
            name: 'Gwanghwamun Napoli 光化門拿坡里',
            koName: '광화문나폴리',
            cuisine: '西餐',
            rating: '4.5★',
            priceRange: '₩25,000–38,000 / 人',
            comfort: '沉靜優雅的義式餐廳，靠窗座位氣氛極佳，週一全天營業至 22:00。',
            signature: '拿坡里窯烤瑪格麗特披薩、松露培根菇燉飯、番茄義大利麵',
            bookingNote: '距離飯店車程 5 分鐘，吃完再出發搭機剛剛好'
          },
          {
            id: 'd6-din-b',
            name: 'Hangaram 韓定食（市廳／小公洞）',
            koName: '한가람',
            cuisine: '韓食',
            rating: '4.5★',
            priceRange: '₩28,000–42,000 / 人',
            comfort: '離飯店步行可達的典雅韓定食，上菜穩健、座位安靜舒適，回台前再吃一次道地韓食。',
            signature: '韓式精緻定食、炭烤牛肉、手工小菜與大醬湯',
            bookingNote: '週一晚間 17:00–22:00 營業'
          }
        ]
      }
    ]
  }
];

export const INITIAL_FLEX_POOL = [
  {
    id: 'flex-yeonnam',
    title: '延南洞京義線林蔭道慢步＆中餐小館',
    district: 'yeonnam',
    time: '14:30',
    durationNote: '約 2.5 小時',
    estimatedFareFromHotel: 10400,
    estimatedDistKm: 6.3,
    estimatedMin: 22,
    note: '若某天提前結束行程，可來延南洞逛文創雜貨、獨立咖啡館，順便品嚐 Gawon 延南店或月亮館小籠包！',
    tags: ['咖啡選物', '悠閒散步']
  },
  {
    id: 'flex-apgujeong',
    title: '狎鷗亭羅德奧・島山公園歐風微醺夜',
    district: 'apgujeong',
    time: '17:30',
    durationNote: '約 3 小時',
    estimatedFareFromHotel: 12200,
    estimatedDistKm: 8.2,
    estimatedMin: 24,
    note: '想逛江南節慶燈飾與精品旗艦店時的完美替換方案！周邊推薦 Osteria Cotto 或 Dalmatian 歐風餐酒館。',
    tags: ['江南燈飾', '質感餐酒']
  },
  {
    id: 'flex-namsan',
    title: '南山纜車＆N 首爾塔冬日百萬夜景',
    district: 'namsan',
    time: '18:00',
    durationNote: '約 2 小時',
    estimatedFareFromHotel: 5400,
    estimatedDistKm: 2.3,
    estimatedMin: 10,
    note: '離小公洞很近，挑一天晴朗無霾的傍晚看首爾日落與夜景超浪漫（山頂較市區冷 4°C 記得保暖）。',
    tags: ['夜景必看', '距飯店近']
  }
];

export const INITIAL_PACKING_LIST = [
  { id: 'pk-1', category: '極寒保暖穿搭', text: '長版羽絨衣／防風厚大衣（首爾晚間體感可達 -10°C）', checked: true },
  { id: 'pk-2', category: '極寒保暖穿搭', text: '發熱衣褲（多帶一套供 Day 4 滑雪替換）', checked: true },
  { id: 'pk-3', category: '極寒保暖穿搭', text: '羊毛圍巾、毛帽、觸控保暖手套＆厚羊毛襪', checked: false },
  { id: 'pk-4', category: '極寒保暖穿搭', text: '防滑保暖短靴＋足底／貼式暖暖包（跨年夜必備）', checked: false },
  { id: 'pk-5', category: '滑雪與跨年裝備', text: '滑雪防水手套、脖圍與護唇膏／高保濕乳液', checked: false },
  { id: 'pk-6', category: '滑雪與跨年裝備', text: '行動電源 2 顆（低溫手機掉電快，跨年拍照必備）', checked: false },
  { id: 'pk-7', category: '交通預約與 App', text: '下載 Kakao T / Uber（首爾叫計程車綁定海外信用卡）', checked: false },
  { id: 'pk-8', category: '交通預約與 App', text: '下載 Naver Map & CatchTable Global（餐廳訂位）', checked: false },
  { id: 'pk-9', category: '證件與重要確認', text: '護照正本（Klook 現代百貨聖誕村取票、免稅退稅必帶）', checked: true },
  { id: 'pk-10', category: '證件與重要確認', text: 'UH Continental Seoul 入住憑證、金浦機票與滑雪團確認信', checked: false }
];

export const INITIAL_JOURNAL = {
  summaryNote: '這趟 2026/12/30→2027/01/04 首爾 6 天 5 夜跨年之旅，住進小公洞 UH Continental Seoul，打算不趕行程、每天好好坐著吃頓好料。記得把當天臨時改動的備案、最喜歡的菜色和下次想再去的店都寫在這裡！',
  entries: [
    {
      id: 'j-1',
      author: '行前期待',
      tag: '聖誕市集',
      date: '2026/12/14',
      text: '最期待 12/30 第一晚的光化門聖誕市集點燈，還有 12/31 壓線衝現代百貨紐約風聖誕村跟樂天塔跨年倒數！記得設好 12/17 搶票鬧鐘！'
    }
  ]
};
