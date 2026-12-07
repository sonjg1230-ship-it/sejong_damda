export type AdTone = 'rose' | 'amber' | 'forest' | 'sky';
export type AdIconKey = 'scissors' | 'coffee' | 'heart' | 'car';

export interface PartnerAd {
  id: string;
  tone: AdTone;
  icon: AdIconKey;
  dong: string;
  cat: string;
  brand: string;
  desc: string;
  benefit: string;
  benefitSub: string;
  coupon: string;
  valid: string;
  place: string;
  hours: string;
  terms: string;
}

export interface Product {
  id: string;
  name: string;
  cat: string;
  vendor: string;
  dong: string;
  desc: string;
  price: number;
  origin: number;
  people: number;
  target: number;
  deadline: string;
  flag: string | null;
  pickup: {
    place: string;
    time: string;
  };
  delivery: boolean;
  img: string;
}

export interface PickupHub {
  id: string;
  dong: string;
  name: string;
  shortName: string;
  x: number;
  y: number;
  addressHint: string;
  landmark: string;
  parkingNote: string;
  productIds: string[];
}

export type ParticipationStatus = 'waiting' | 'confirmed' | 'ready';

export interface ParticipationRecord {
  receipt: string;
  productId: string;
  productName: string;
  vendor: string;
  dong: string;
  img: string;
  qty: number;
  total: string;
  receive: 'pickup' | 'delivery';
  pickupPlace: string;
  pickupTime: string;
  status: ParticipationStatus;
  unread: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CategoryRecommendationAlert {
  id: string;
  product: Product;
  matchedCategory: string;
  basedOnNames: string[];
  reason: string;
  unread: boolean;
  createdAt: number;
}

export interface CompletedOffer {
  id: string;
  name: string;
  cat: string;
  vendor: string;
  dong: string;
  completedRound: string;
  participants: number;
  price: number;
  img: string;
}

export interface NeighborReview {
  id: string;
  offerId: string;
  rating: number;
  comment: string;
  author: string;
  dong: string;
  dateLabel: string;
  isUserCreated?: boolean;
}

export interface PickupVerificationPost {
  id: string;
  productId: string;
  productName: string;
  pickupPlace: string;
  dong: string;
  author: string;
  caption: string;
  imageUrl: string;
  dateLabel: string;
  likes: number;
  isUserCreated?: boolean;
}

export const CATEGORIES = ['전체', '과일·농산', '떡·다과', '빵·디저트', '공예·체험'] as const;

export const FILTER_DONGS = ['보람동', '아름동', '도담동', '새롬동', '나성동', '조치원읍'] as const;

export const SEJONG_DONG_GROUPS = [
  {
    label: '동 지역 (신도시)',
    items: [
      '가람동',
      '고운동',
      '나성동',
      '누리동',
      '다솜동',
      '다정동',
      '대평동',
      '도담동',
      '반곡동',
      '보람동',
      '산울동',
      '새롬동',
      '세종동',
      '소담동',
      '아름동',
      '어진동',
      '종촌동',
      '집현동',
      '한별동',
      '한솔동',
      '합강동',
      '해밀동',
    ],
  },
  {
    label: '읍·면 지역',
    items: [
      '조치원읍',
      '금남면',
      '부강면',
      '소정면',
      '연기면',
      '연동면',
      '연서면',
      '장군면',
      '전동면',
      '전의면',
    ],
  },
] as const;

export const FORM_DONGS = [
  ...SEJONG_DONG_GROUPS[0].items,
  ...SEJONG_DONG_GROUPS[1].items,
  '기타',
] as const;

export const PARTNER_INQUIRY_TYPES = ['공동구매 입점', '동네 배너·카드 광고', '기타 제휴'] as const;

export const PARTNER_CATEGORIES = ['떡·다과', '빵·디저트', '과일·농산', '공예·체험', '음식·반찬', '기타'] as const;

export const CONFIG = {
  BRAND_NAME: '세종담다',
  BRAND_SUB: '세종 로컬 공동구매',
  TAGLINE: '우리 동네 특산물·떡·빵·공예를 함께 사요',
  PHONE: '010-7223-0246',
  EMAIL: 'aceh0246@hanmail.net',
  APPS_SCRIPT_URL:
    'https://script.google.com/macros/s/AKfycbyX_AuV6_dWYQd1hX-q_tuKigJa9C46rOU_Bgl9erPBSkI1-RUdFMKfD7LAW1h1Zfg/exec',
  SITE_NAME: '세종로컬공구',
  PARTNER_SITE_NAME: '세종로컬공구 제휴문의',
  DELIVERY_FEE: 3000,
  MAX_QTY: 10,
  DELIVERY_DONGS: ['보람동', '아름동', '도담동', '새롬동', '나성동'] as string[],
  PARTNER_ADS: [
    {
      id: 'boram-salon',
      tone: 'rose',
      icon: 'scissors',
      dong: '보람동',
      cat: '뷰티·헤어',
      brand: '보람 살롱 드 미소',
      desc: '보람동 중심상가 1인 살롱. 펌·염색·붙임머리 전문.',
      benefit: '회원 첫 방문 펌·염색 20% 할인',
      benefitSub: '1인 1회 · 평일 10~17시 예약 시',
      coupon: 'SEJONG-AD-01',
      valid: '2026년 12월 31일까지',
      place: '보람동 중심상가 2층 (샘플 주소 · 확정 후 기재)',
      hours: '화~토 10:00~19:00 · 일·월 휴무',
      terms: '쿠폰 번호를 매장에 보여 주세요. 다른 할인과 중복 사용은 어려워요.',
    },
    {
      id: 'naseong-brunch',
      tone: 'amber',
      icon: 'coffee',
      dong: '나성동',
      cat: '브런치·카페',
      brand: '나성 오븐 브런치',
      desc: '매일 아침 구운 빵과 브런치 플레이트를 내는 동네 카페.',
      benefit: '공구 참여 고객 아메리카노 1잔 무료',
      benefitSub: '공구 픽업일 당일 · 1인 1잔',
      coupon: 'SEJONG-AD-02',
      valid: '2026년 12월 31일까지',
      place: '나성동 카페거리 1층 (샘플 주소 · 확정 후 기재)',
      hours: '매일 08:00~18:00 (브런치 11:00~15:00)',
      terms: '공구 접수번호나 픽업 안내 문자를 함께 보여 주세요.',
    },
    {
      id: 'areum-pilates',
      tone: 'forest',
      icon: 'heart',
      dong: '아름동',
      cat: '건강·운동',
      brand: '아름 바른체형 필라테스',
      desc: '1:1 체형 진단 후 그룹·개인 레슨을 진행하는 소규모 스튜디오.',
      benefit: '1:1 체험 레슨 50% 특가',
      benefitSub: '첫 방문 1회 · 예약제',
      coupon: 'SEJONG-AD-03',
      valid: '2026년 12월 31일까지',
      place: '아름동 근린상가 3층 (샘플 주소 · 확정 후 기재)',
      hours: '평일 07:00~21:00 · 토 09:00~14:00',
      terms: '전화·방문 예약 시 쿠폰 번호를 알려 주세요. 운동복은 대여됩니다.',
    },
    {
      id: 'dodam-detailing',
      tone: 'sky',
      icon: 'car',
      dong: '도담동',
      cat: '생활·세차',
      brand: '도담 디테일링 스팀세차',
      desc: '실내 스팀 살균과 실내 크리닝을 함께 하는 손세차 전문점.',
      benefit: '실내 살균 케어 서비스 추가 제공',
      benefitSub: '스팀세차 예약 시 1회',
      coupon: 'SEJONG-AD-04',
      valid: '2026년 12월 31일까지',
      place: '도담동 자동차전문정비단지 내 (샘플 주소 · 확정 후 기재)',
      hours: '평일·토 09:00~19:00 · 일 휴무',
      terms: '예약제로 운영해요. 쿠폰 번호를 예약할 때 알려 주세요.',
    },
  ] satisfies PartnerAd[],
};

export const PRODUCTS: Product[] = [
  {
    id: 'strawberry',
    name: '겨울 설향 딸기 2kg',
    cat: '과일·농산',
    vendor: '아름농원',
    dong: '아름동',
    desc: '새벽에 딴 설향을 그날 바로 포장해 드려요.',
    price: 18900,
    origin: 26000,
    people: 18,
    target: 20,
    deadline: 'D-2',
    flag: '마감임박',
    pickup: { place: '보람동 상생장터', time: '12/1(화) 15:00~19:00' },
    delivery: true,
    img: '/images/strawberry.webp',
  },
  {
    id: 'persimmon',
    name: '세종 곶감·대봉 세트 1.5kg',
    cat: '과일·농산',
    vendor: '조치원과수원',
    dong: '조치원읍',
    desc: '겨울 햇곶감과 대봉을 함께 담은 선물용 구성.',
    price: 21000,
    origin: 30000,
    people: 11,
    target: 24,
    deadline: 'D-5',
    flag: '신상',
    pickup: { place: '조치원읍 문화의거리', time: '12/4(금) 16:00~19:00' },
    delivery: false,
    img: '/images/persimmon.webp',
  },
  {
    id: 'ricecake',
    name: '수제 송편·찹쌀떡 모둠 24구',
    cat: '떡·다과',
    vendor: '보람떡방',
    dong: '보람동',
    desc: '국산 쌀과 팥으로 만든 모둠 떡, 당일 아침 제작.',
    price: 16500,
    origin: 22000,
    people: 15,
    target: 20,
    deadline: 'D-1',
    flag: '마감임박',
    pickup: { place: '보람동 보람떡방 매장', time: '11/30(월) 10:00~18:00' },
    delivery: true,
    img: '/images/ricecake.webp',
  },
  {
    id: 'hangwa',
    name: '전통 한과·차 선물세트',
    cat: '떡·다과',
    vendor: '도담한과',
    dong: '도담동',
    desc: '유과·강정·약과와 국산 차 1종을 담았어요.',
    price: 24000,
    origin: 34000,
    people: 12,
    target: 15,
    deadline: 'D-4',
    flag: '인기',
    pickup: { place: '도담동 도담한과', time: '12/3(목) 14:00~19:00' },
    delivery: true,
    img: '/images/hangwa.webp',
  },
  {
    id: 'bakery',
    name: '수제 베이커리 박스 12종',
    cat: '빵·디저트',
    vendor: '나성제과',
    dong: '나성동',
    desc: '스콘·크루아상·쿠키 12종, 그날 구운 것만 담아요.',
    price: 19800,
    origin: 27000,
    people: 25,
    target: 30,
    deadline: 'D-3',
    flag: '인기',
    pickup: { place: '나성동 나성제과', time: '12/2(수) 08:00~11:00' },
    delivery: true,
    img: '/images/bakery.webp',
  },
  {
    id: 'craft',
    name: '새롬 도예 다기 세트 (2인)',
    cat: '공예·체험',
    vendor: '새롬도예공방',
    dong: '새롬동',
    desc: '직접 빚은 다기 2인 세트, 공방 체험도 함께 신청할 수 있어요.',
    price: 32000,
    origin: 45000,
    people: 8,
    target: 12,
    deadline: 'D-6',
    flag: null,
    pickup: { place: '새롬동 새롬도예공방', time: '12/5(토) 13:00~17:00' },
    delivery: true,
    img: '/images/craft.webp',
  },
];

export const PICKUP_HUBS: PickupHub[] = [
  {
    id: 'boram-market',
    dong: '보람동',
    name: '보람동 상생장터',
    shortName: '상생장터',
    x: 244,
    y: 238,
    addressHint: '보람동 한누리대로 2105 일대 (세종시청 맞은편)',
    landmark: '보람동 BRT 정류장 도보 3분',
    parkingNote: '상생장터 공영주차장 1시간 무료',
    productIds: ['strawberry'],
  },
  {
    id: 'boram-ricecake',
    dong: '보람동',
    name: '보람동 보람떡방 매장',
    shortName: '보람떡방',
    x: 312,
    y: 224,
    addressHint: '보람동 시청대로 140 1층',
    landmark: '호려울마을 4·7단지 인근',
    parkingNote: '매장 앞 10분 정차 가능',
    productIds: ['ricecake'],
  },
  {
    id: 'naseong',
    dong: '나성동',
    name: '나성동 나성제과',
    shortName: '나성제과',
    x: 192,
    y: 174,
    addressHint: '나성동 나성북로 30 1층',
    landmark: '나성동 BRT 정류장 도보 4분',
    parkingNote: '건물 지하주차장 30분 무료',
    productIds: ['bakery'],
  },
  {
    id: 'saerom',
    dong: '새롬동',
    name: '새롬동 새롬도예공방',
    shortName: '새롬도예공방',
    x: 112,
    y: 170,
    addressHint: '새롬동 새롬중앙로 62 공방거리 1층',
    landmark: '새롬동 복합커뮤니티센터 도보 4분',
    parkingNote: '공방 앞 도로변 주차 가능',
    productIds: ['craft'],
  },
  {
    id: 'dodam',
    dong: '도담동',
    name: '도담동 도담한과',
    shortName: '도담한과',
    x: 204,
    y: 114,
    addressHint: '도담동 보듬3로 105 (싱싱장터 도담점 옆)',
    landmark: '도램마을 1·9단지 · 싱싱장터 인근',
    parkingNote: '싱싱장터 공영주차장 이용 가능',
    productIds: ['hangwa'],
  },
  {
    id: 'jochiwon',
    dong: '조치원읍',
    name: '조치원읍 문화의거리',
    shortName: '조치원 문화의거리',
    x: 210,
    y: 44,
    addressHint: '조치원읍 새내로 112 문화의거리 광장',
    landmark: '조치원역 도보 5분',
    parkingNote: '조치원역 공영주차장 이용 (픽업 전용)',
    productIds: ['persimmon'],
  },
];

export const UPCOMING_CATEGORY_OFFERS: Product[] = [
  {
    id: 'new-peach-jam',
    name: '조치원 복숭아 수제청·잼 2종',
    cat: '과일·농산',
    vendor: '조치원청과',
    dong: '조치원읍',
    desc: '조치원 백도 복숭아 과육을 그대로 졸여 담은 무첨가 수제청과 잼 세트.',
    price: 17500,
    origin: 24000,
    people: 7,
    target: 18,
    deadline: 'D-7',
    flag: '신규오픈',
    pickup: { place: '조치원읍 문화의거리', time: '12/6(일) 14:00~18:00' },
    delivery: false,
    img: '/images/persimmon.webp',
  },
  {
    id: 'new-walnut-snack',
    name: '도담 수제 호두정과·약과 세트',
    cat: '떡·다과',
    vendor: '도담한과',
    dong: '도담동',
    desc: '국산 호두를 바삭하게 볶아 꿀을 입힌 호두정과와 찹쌀 약과 소포장.',
    price: 22500,
    origin: 30000,
    people: 9,
    target: 20,
    deadline: 'D-6',
    flag: '신규오픈',
    pickup: { place: '도담동 도담한과', time: '12/5(토) 14:00~18:00' },
    delivery: true,
    img: '/images/hangwa.webp',
  },
  {
    id: 'new-salt-bread',
    name: '나성 천연발효 소금빵 8구',
    cat: '빵·디저트',
    vendor: '나성제과',
    dong: '나성동',
    desc: '프랑스산 발효 버터와 천일염으로 겉은 바삭하고 속은 촉촉하게 구운 소금빵.',
    price: 14900,
    origin: 20000,
    people: 14,
    target: 25,
    deadline: 'D-5',
    flag: '신규오픈',
    pickup: { place: '나성동 나성제과', time: '12/4(금) 09:00~12:00' },
    delivery: true,
    img: '/images/bakery.webp',
  },
  {
    id: 'new-beeswax-candle',
    name: '새롬 천연 밀랍 캔들·도자기 홀더',
    cat: '공예·체험',
    vendor: '새롬도예공방',
    dong: '새롬동',
    desc: '직접 구운 백자 홀더와 무향 천연 밀랍 티라이트 6구로 구성된 홈 공예 세트.',
    price: 26000,
    origin: 36000,
    people: 5,
    target: 15,
    deadline: 'D-7',
    flag: '신규오픈',
    pickup: { place: '새롬동 새롬도예공방', time: '12/6(일) 13:00~17:00' },
    delivery: true,
    img: '/images/craft.webp',
  },
];

export const COMPLETED_OFFERS: CompletedOffer[] = [
  {
    id: 'done-strawberry-11',
    name: '조치원 첫물 설향 딸기 1.5kg',
    cat: '과일·농산',
    vendor: '아름농원',
    dong: '아름동',
    completedRound: '11월 3차 공구 완료',
    participants: 24,
    price: 16900,
    img: '/images/strawberry.webp',
  },
  {
    id: 'done-ricecake-11',
    name: '보람동 아침 쑥인절미·송편 세트',
    cat: '떡·다과',
    vendor: '보람떡방',
    dong: '보람동',
    completedRound: '11월 2차 공구 완료',
    participants: 28,
    price: 14500,
    img: '/images/ricecake.webp',
  },
  {
    id: 'done-bakery-11',
    name: '나성동 우리밀 식빵·스콘 6종',
    cat: '빵·디저트',
    vendor: '나성제과',
    dong: '나성동',
    completedRound: '11월 2차 공구 완료',
    participants: 32,
    price: 15800,
    img: '/images/bakery.webp',
  },
  {
    id: 'done-craft-11',
    name: '새롬동 손빚은 다기·찻잔 2인',
    cat: '공예·체험',
    vendor: '새롬도예공방',
    dong: '새롬동',
    completedRound: '11월 1차 공구 완료',
    participants: 14,
    price: 29000,
    img: '/images/craft.webp',
  },
];

export const INITIAL_NEIGHBOR_REVIEWS: NeighborReview[] = [
  {
    id: 'rev-1',
    offerId: 'done-strawberry-11',
    rating: 5,
    comment: '새벽에 수확해서 그런지 알이 단단하고 끝까지 달았어요. 다음 주 딸기 공구도 바로 신청했습니다!',
    author: '김*연',
    dong: '보람동',
    dateLabel: '11월 24일',
  },
  {
    id: 'rev-2',
    offerId: 'done-ricecake-11',
    rating: 5,
    comment: '퇴근길에 보람떡방 들러서 따뜻할 때 바로 받아왔어요. 쑥 향이 진해서 부모님도 정말 좋아하셨습니다.',
    author: '이*훈',
    dong: '소담동',
    dateLabel: '11월 21일',
  },
  {
    id: 'rev-3',
    offerId: 'done-bakery-11',
    rating: 5,
    comment: '스콘 겉이 바삭하고 버터 풍미가 좋아요. 현장 결제라 부담 없이 참여했는데 마트보다 훨씬 실속 있네요.',
    author: '박*지',
    dong: '나성동',
    dateLabel: '11월 18일',
  },
  {
    id: 'rev-4',
    offerId: 'done-craft-11',
    rating: 4,
    comment: '유약 색감이 은은해서 집들이 선물로 잘 썼어요. 공방 픽업하면서 구경한 찻잔들도 예뻤습니다.',
    author: '최*민',
    dong: '새롬동',
    dateLabel: '11월 15일',
  },
  {
    id: 'rev-5',
    offerId: 'done-strawberry-11',
    rating: 5,
    comment: '상생장터 공영주차장 무료라 아이 데리고 픽업하기 편했어요. 무른 것 하나 없이 신선했습니다.',
    author: '정*아',
    dong: '대평동',
    dateLabel: '11월 23일',
  },
  {
    id: 'rev-6',
    offerId: 'done-bakery-11',
    rating: 4,
    comment: '식빵이 쫀득해서 다음날 토스트해 먹어도 맛있었어요. 단지 배송 시간도 정확해서 좋았습니다.',
    author: '한*수',
    dong: '아름동',
    dateLabel: '11월 17일',
  },
];

export const INITIAL_PICKUP_POSTS: PickupVerificationPost[] = [
  {
    id: 'pick-1',
    productId: 'strawberry',
    productName: '겨울 설향 딸기 2kg',
    pickupPlace: '보람동 상생장터',
    dong: '보람동',
    author: '보람맘',
    caption: '퇴근길에 상생장터 들러 바로 픽업했어요! 박스 열자마자 달달한 딸기 향이 가득하네요.',
    imageUrl: '/images/strawberry.webp',
    dateLabel: '11월 26일',
    likes: 14,
  },
  {
    id: 'pick-2',
    productId: 'ricecake',
    productName: '수제 송편·찹쌀떡 모둠 24구',
    pickupPlace: '보람동 보람떡방 매장',
    dong: '소담동',
    author: '김*준',
    caption: '당일 아침 만든 떡이라 아직 온기가 남아 있었어요. 쫀득해서 아이들 간식으로 최고입니다.',
    imageUrl: '/images/ricecake.webp',
    dateLabel: '11월 25일',
    likes: 11,
  },
  {
    id: 'pick-3',
    productId: 'bakery',
    productName: '수제 베이커리 박스 12종',
    pickupPlace: '나성동 나성제과',
    dong: '나성동',
    author: '이*희',
    caption: '아침 산책 겸 나성제과에서 수령 완료! 갓 구운 스콘과 크루아상 구성이 정말 알차요.',
    imageUrl: '/images/bakery.webp',
    dateLabel: '11월 24일',
    likes: 19,
  },
  {
    id: 'pick-4',
    productId: 'hangwa',
    productName: '전통 한과·차 선물세트',
    pickupPlace: '도담동 도담한과',
    dong: '도담동',
    author: '박*영',
    caption: '포장이 정갈해서 양가 부모님 선물용으로 두 세트 픽업했어요. 도담 싱싱장터 옆이라 찾기 쉬워요.',
    imageUrl: '/images/hangwa.webp',
    dateLabel: '11월 23일',
    likes: 8,
  },
  {
    id: 'pick-5',
    productId: 'craft',
    productName: '새롬 도예 다기 세트 (2인)',
    pickupPlace: '새롬동 새롬도예공방',
    dong: '새롬동',
    author: '정*윤',
    caption: '공방에서 직접 받아보니 색감이 사진보다 훨씬 은은하고 손에 착 감겨요. 차 마실 맛 나네요.',
    imageUrl: '/images/craft.webp',
    dateLabel: '11월 22일',
    likes: 12,
  },
  {
    id: 'pick-6',
    productId: 'persimmon',
    productName: '세종 곶감·대봉 세트 1.5kg',
    pickupPlace: '조치원읍 문화의거리',
    dong: '조치원읍',
    author: '최*호',
    caption: '조치원역 공영주차장에 대고 5분 만에 픽업했어요. 곶감이 말랑말랑하고 당도가 좋네요!',
    imageUrl: '/images/persimmon.webp',
    dateLabel: '11월 21일',
    likes: 9,
  },
];

export function getPickupHubForProduct(productId: string, dong?: string): PickupHub {
  return (
    PICKUP_HUBS.find((hub) => hub.productIds.includes(productId)) ??
    (dong ? PICKUP_HUBS.find((hub) => hub.dong === dong) : undefined) ??
    PICKUP_HUBS[0]
  );
}

