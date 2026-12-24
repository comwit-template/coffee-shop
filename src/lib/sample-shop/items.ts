/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  /** 상품명 위에 세리프로 나오는 영어 이름. */
  label: string;
  name: string;
  category: string;
  /** 산지의 색. 봉투 뒤에 깔린다. */
  color: string;
  price: number;
  /** 값이 다른 옵션. 옵션 값 하나로 적는다. */
  prices?: Record<string, number>;
  description: string;
  altitude?: string;
  process?: string;
  /** 맛을 나타내는 낱말 세 개까지. */
  notes?: string[];
  /** 맛 지도의 자리(0~100). 왼쪽 위가 0, 0 이다. */
  taste?: { x: number; y: number };
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  scenes?: {
    image: string;
    mobileImage?: string;
    title: string;
    text: string;
  }[];
  howto?: string[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
};

/** 견본 사진의 크기. 파일 이름의 앞부분으로 찾고, 없으면 배경을 지운 봉투(3:4)로 본다. */
const SIZES: [name: RegExp, size: [width: number, height: number]][] = [
  [/^land-.+-m\./, [1080, 1350]],
  [/^land-/, [1672, 941]],
  [/^cover-.+-m\./, [1080, 1350]],
  [/^cover-/, [1774, 887]],
  [/^(still|hand)-/, [1080, 1350]],
];
export const pictureSize = (file: string) =>
  SIZES.find(([name]) => name.test(file))?.[1] ?? [1034, 1379];

export const categories: { id: string; name: string; image?: string }[] = [
  { id: "single", name: "싱글 오리진" },
  { id: "blend", name: "블렌드와 디카페인" },
  { id: "drip", name: "드립백" },
  { id: "subscription", name: "정기배송" },
];

const GRIND = ["원두 그대로", "핸드드립", "에스프레소", "모카포트"];
const SIZE_AND_GRIND: Option[] = [
  { name: "용량", values: ["200g", "500g"] },
  { name: "분쇄", values: GRIND },
];

/** 산지 풍경은 PC에서 가로로, 휴대폰에서 세로로 나온다. */
const land = (id: string, title: string, text: string) => ({
  image: `land-${id}.webp`,
  mobileImage: `land-${id}-m.webp`,
  title,
  text,
});
const hand = {
  scoop: {
    image: "hand-scoop.webp",
    title: "볶기 전에 고르기",
    text: "생두를 펼쳐 놓고 모양이 다른 콩을 손으로 골라내요.",
  },
  roast: {
    image: "hand-roast.webp",
    title: "색으로 확인하기",
    text: "볶는 동안 콩을 조금씩 꺼내 색과 향을 봐요.",
  },
  pour: {
    image: "hand-pour.webp",
    title: "내려서 맛보기",
    text: "봉투에 담기 전에 한 잔 내려 맛을 봐요.",
  },
  fold: {
    image: "hand-fold.webp",
    title: "접어서 닫기",
    text: "가스가 빠지는 구멍이 있는 봉투에 담고 위를 두 번 접어요.",
  },
};

/** 잔 하나를 내리는 기준. 볶음 정도에 따라 물 온도만 바꾼다. */
const brew = (degree: string) => ({
  title: "한 잔 기준",
  columns: ["도구", "원두", "물", "온도", "시간"],
  rows: [
    ["핸드드립", "20g", "300ml", degree, "2분 30초"],
    ["프렌치프레스", "18g", "280ml", degree, "4분"],
    ["에스프레소", "18g", "36g 추출", "93도", "28초"],
  ],
});
const POUR = [
  "물 40ml를 고루 붓고 30초 기다려요.",
  "가운데부터 천천히 원을 그리며 120ml까지 부어요.",
  "물이 반쯤 내려가면 남은 물을 두 번에 나눠 부어요.",
];

export const items: SampleItem[] = [
  {
    id: "yirgacheffe",
    label: "Yirgacheffe",
    name: "에티오피아 예가체프",
    category: "single",
    color: "#ddb192",
    price: 17000,
    prices: { "500g": 38000 },
    description:
      "복숭아를 한 입 문 것처럼 시작해서 자스민 향으로 끝나요. 식을수록 단맛이 또렷해져요.",
    altitude: "1,900–2,100m",
    process: "워시드",
    notes: ["복숭아", "자스민", "꿀"],
    taste: { x: 17, y: 18 },
    images: ["bag-yirgacheffe.webp", "still-yirgacheffe.webp"],
    options: SIZE_AND_GRIND,
    scenes: [
      land(
        "yirgacheffe",
        "해 뜨기 전, 예가체프",
        "숲이 겹겹이 이어지는 높은 땅이에요. 밤이 추워 열매가 천천히 익어요.",
      ),
      hand.scoop,
      hand.pour,
    ],
    howto: POUR,
    table: brew("92도"),
    facts: [
      ["볶음 정도", "약하게"],
      ["품종", "에티오피아 재래종"],
    ],
  },
  {
    id: "huila",
    label: "Huila",
    name: "콜롬비아 우일라",
    category: "single",
    color: "#c0b385",
    price: 15000,
    prices: { "500g": 34000 },
    description:
      "캐러멜처럼 달고 끝에 사과가 살짝 남아요. 매일 마시는 커피로 두기 좋아요.",
    altitude: "1,600–1,900m",
    process: "워시드",
    notes: ["캐러멜", "사과", "아몬드"],
    taste: { x: 62, y: 38 },
    images: ["bag-huila.webp", "still-huila.webp"],
    options: SIZE_AND_GRIND,
    scenes: [
      land(
        "huila",
        "마른 풀이 덮은 비탈, 우일라",
        "안데스산맥이 갈라지는 곳이에요. 비탈이 가팔라 열매를 손으로 따요.",
      ),
      hand.roast,
      hand.pour,
    ],
    howto: POUR,
    table: brew("93도"),
    facts: [
      ["볶음 정도", "중간"],
      ["품종", "카투라, 카스티요"],
    ],
  },
  {
    id: "antigua",
    label: "Antigua",
    name: "과테말라 안티구아",
    category: "single",
    color: "#a79fb1",
    price: 16000,
    prices: { "500g": 36000 },
    description:
      "다크 초콜릿에 오렌지 껍질을 갈아 넣은 맛이에요. 우유를 조금 넣어도 맛이 남아요.",
    altitude: "1,500–1,700m",
    process: "워시드",
    notes: ["다크 초콜릿", "오렌지", "정향"],
    taste: { x: 46, y: 68 },
    images: ["bag-antigua.webp", "still-antigua.webp"],
    options: SIZE_AND_GRIND,
    scenes: [
      land(
        "antigua",
        "안개 위의 화산, 안티구아",
        "화산 세 개가 둘러싼 분지예요. 아침마다 골짜기에 안개가 고여요.",
      ),
      hand.scoop,
      hand.fold,
    ],
    howto: POUR,
    table: brew("92도"),
    facts: [
      ["볶음 정도", "중간"],
      ["품종", "부르봉, 카투라"],
    ],
  },
  {
    id: "nyeri",
    label: "Nyeri",
    name: "케냐 니에리",
    category: "single",
    color: "#a5614b",
    price: 19000,
    prices: { "500g": 43000 },
    description:
      "자몽처럼 새콤하고 뒤에 흑설탕 같은 단맛이 따라와요. 얼음에 내려도 맛이 묽어지지 않아요.",
    altitude: "1,700–1,900m",
    process: "워시드",
    notes: ["자몽", "블랙커런트", "흑설탕"],
    taste: { x: 13, y: 56 },
    images: ["bag-nyeri.webp", "still-nyeri.webp"],
    options: SIZE_AND_GRIND,
    soldOut: ["500g/모카포트"],
    scenes: [
      land(
        "nyeri",
        "붉은 흙, 니에리",
        "화산재가 쌓여 붉어진 땅이에요. 열매를 두 번 씻어 맛이 깨끗해요.",
      ),
      hand.roast,
      hand.fold,
    ],
    howto: POUR,
    table: brew("93도"),
    facts: [
      ["볶음 정도", "약하게"],
      ["품종", "SL28, SL34"],
    ],
  },
  {
    id: "mandheling",
    label: "Mandheling",
    name: "인도네시아 만델링",
    category: "single",
    color: "#6c7461",
    price: 16000,
    prices: { "500g": 36000 },
    description:
      "비 온 뒤 나무 냄새가 나고 흑당처럼 진해요. 신맛이 거의 없는 커피를 찾는다면 이 봉투예요.",
    altitude: "1,200–1,500m",
    process: "길링 바사",
    notes: ["삼나무", "흑당", "허브"],
    taste: { x: 70, y: 88 },
    images: ["bag-mandheling.webp", "still-mandheling.webp"],
    options: SIZE_AND_GRIND,
    scenes: [
      land(
        "mandheling",
        "비구름이 걸린 숲, 만델링",
        "수마트라 북쪽 호수 둘레의 숲이에요. 비가 잦아 껍질을 일찍 벗겨 말려요.",
      ),
      hand.roast,
      hand.pour,
    ],
    howto: POUR,
    table: brew("90도"),
    facts: [
      ["볶음 정도", "진하게"],
      ["품종", "티피카 계열"],
    ],
  },
  {
    id: "sidama",
    label: "Sidama",
    name: "에티오피아 시다마",
    category: "single",
    color: "#c79c95",
    price: 18000,
    prices: { "500g": 41000 },
    description:
      "잘 익은 딸기 향이 먼저 나고 카카오처럼 쌉싸름하게 끝나요. 열매째 말려 단맛이 진해요.",
    altitude: "1,800–2,000m",
    process: "내추럴",
    notes: ["딸기", "카카오닙스", "포도"],
    taste: { x: 34, y: 33 },
    images: ["bag-sidama.webp", "still-sidama.webp"],
    options: SIZE_AND_GRIND,
    scenes: [
      land(
        "sidama",
        "해 질 녘의 고원, 시다마",
        "낮은 산 하나가 길게 누운 고원이에요. 열매를 멍석에 널어 천천히 말려요.",
      ),
      hand.scoop,
      hand.pour,
    ],
    howto: POUR,
    table: brew("91도"),
    facts: [
      ["볶음 정도", "약하게"],
      ["품종", "에티오피아 재래종"],
    ],
  },
  {
    id: "dusk",
    label: "Dusk",
    name: "더스크 블렌드",
    category: "blend",
    color: "#7a8994",
    price: 14000,
    prices: { "500g": 31000 },
    description:
      "우일라, 예가체프, 만델링을 섞었어요. 밀크 초콜릿처럼 둥글고 라테로 마시기 좋아요.",
    process: "블렌드",
    notes: ["밀크 초콜릿", "헤이즐넛", "황설탕"],
    taste: { x: 86, y: 57 },
    images: ["bag-dusk.webp", "still-dusk.webp"],
    options: SIZE_AND_GRIND,
    scenes: [hand.roast, hand.fold],
    howto: POUR,
    table: brew("92도"),
    facts: [
      ["볶음 정도", "중간보다 조금 진하게"],
      ["섞은 원두", "콜롬비아, 에티오피아, 인도네시아"],
    ],
  },
  {
    id: "decaf",
    label: "Decaf",
    name: "콜롬비아 디카페인",
    category: "blend",
    color: "#cdc6ba",
    price: 17000,
    prices: { "500g": 39000 },
    description:
      "건포도처럼 달고 호두처럼 고소해요. 디카페인이라는 걸 모르고 마셔도 될 만큼 맛이 꽉 찼어요.",
    altitude: "1,600–1,800m",
    process: "디카페인",
    notes: ["건포도", "호두", "메이플"],
    taste: { x: 85, y: 24 },
    images: ["bag-decaf.webp", "still-decaf.webp"],
    options: SIZE_AND_GRIND,
    scenes: [hand.scoop, hand.pour],
    howto: POUR,
    table: brew("92도"),
    facts: [
      ["볶음 정도", "중간"],
      ["디카페인 가공과 잔류량", "판매 전에 채워 주세요"],
    ],
  },
  {
    id: "drip-bag",
    label: "Drip bag",
    name: "드립백 열 개",
    category: "drip",
    color: "#d8b9a6",
    price: 19000,
    description:
      "컵에 걸고 물만 부으면 돼요. 한 가지 맛으로 열 개를 담거나 다섯 산지를 두 개씩 담아요.",
    images: ["bag-drip.webp", "still-yirgacheffe.webp"],
    options: [
      {
        name: "맛",
        values: ["다섯 산지 두 개씩", "예가체프", "우일라", "더스크 블렌드"],
      },
    ],
    scenes: [hand.fold, hand.pour],
    howto: [
      "드립백 위쪽을 뜯고 양쪽 날개를 컵에 걸어요.",
      "뜨거운 물을 조금 부어 20초 기다려요.",
      "150ml까지 세 번에 나눠 부어요.",
    ],
    facts: [["구성", "10g 드립백 10개"]],
  },
  {
    id: "subscription",
    label: "Standing order",
    name: "원두 정기배송",
    category: "subscription",
    color: "#b9b3a4",
    price: 45000,
    prices: { "6회": 88000 },
    description:
      "고른 맛에 맞는 200g 봉투를 볶는 날마다 하나씩 보내요. 처음에 한 번만 결제하고 자동으로 이어지지 않아요.",
    images: ["bag-subscription.webp", "hand-fold.webp"],
    options: [
      { name: "맛", values: ["산뜻하게", "둥글게", "묵직하게"] },
      { name: "간격", values: ["2주마다", "4주마다"] },
      { name: "횟수", values: ["3회", "6회"] },
    ],
    scenes: [
      {
        image: "cover-subscription.webp",
        mobileImage: "cover-subscription-m.webp",
        title: "볶은 날 그대로 문 앞까지",
        text: "맛만 고르면 산지는 그때그때 바꿔 보내요.",
      },
    ],
    facts: [
      ["한 번에 보내는 양", "200g 한 봉"],
      ["배송비", "횟수만큼의 배송비가 들어 있어요"],
    ],
  },
];

/** 판매 전에 가게가 채울 식품 표시. 모든 상품의 정보 아래에 붙는다. */
export const legalFacts: [name: string, value: string][] = [
  ["식품 유형", "판매 전에 채워 주세요"],
  ["원재료명과 원산지", "판매 전에 채워 주세요"],
  ["소비기한", "판매 전에 채워 주세요"],
  ["보관 방법", "판매 전에 채워 주세요"],
  ["업소명과 소재지", "판매 전에 채워 주세요"],
];

/** `product`, `href` 가운데 하나를 고르면 그 화면으로 이어진다. 봉투 배너는 상품의 색, 고도, 맛을 그대로 쓴다. */
export const banners: {
  image?: string;
  mobileImage?: string;
  cover?: boolean;
  color?: string;
  title?: string;
  text?: string;
  words?: string[];
  product?: string;
  href?: string;
}[] = [
  { product: "yirgacheffe" },
  { product: "huila" },
  { product: "antigua" },
  { product: "nyeri" },
  {
    image: "cover-subscription.webp",
    mobileImage: "cover-subscription-m.webp",
    cover: true,
    color: "#b9b3a4",
    title: "볶은 날 그대로 문 앞까지",
    text: "2주나 4주마다 한 봉투씩 보내요",
    href: "/subscribe",
  },
];

/** 첫 번째 진열은 배너 바로 아래에 색 띠로 이어진다. */
export const sections: {
  title: string;
  image?: string;
  mobileImage?: string;
  items: string[];
}[] = [
  {
    title: "산지마다 다른 색",
    items: ["huila", "sidama", "antigua", "nyeri", "mandheling"],
  },
  {
    title: "안개 낀 고원에서 온 두 봉투",
    image: "land-antigua.webp",
    mobileImage: "land-antigua-m.webp",
    items: ["sidama", "antigua"],
  },
  {
    title: "우유를 넣어도 맛이 남는 원두",
    image: "land-mandheling.webp",
    mobileImage: "land-mandheling-m.webp",
    items: ["mandheling", "dusk"],
  },
];

/** 네 방향의 이름. */
export const tasteMap = {
  left: "산미",
  right: "단맛",
  top: "가벼움",
  bottom: "묵직함",
};

/** 볶는 요일. 0 일요일부터 6 토요일까지 숫자로 적는다. `closed` 에는 쉬는 날을 `2027-01-01` 처럼 적는다. */
export const roast: { days: number[]; closed: string[]; note: string } = {
  days: [2, 4],
  closed: ["2027-01-01"],
  note: "볶은 다음 날 보내요",
};

/** 정기배송 화면에서 고르는 상품. 정기배송이 없으면 undefined 로 둔다. 메뉴도 함께 사라진다. */
export const subscription: string | undefined = "subscription";

export const detailNotice =
  "견본 상품이에요. 사진, 맛, 가격, 재고, 식품 표시를 실제 내용으로 바꿔 주세요.";
