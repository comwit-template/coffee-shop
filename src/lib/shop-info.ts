/** 가게 이름과 정보. 화면 제목, 앱 이름, 공유 문구, 하단 정보가 모두 여기서 나온다. 판매를 시작하기 전에 실제 정보로 바꾼다. */
export const shopInfo = {
  name: "파필드",
  /** 머리글과 하단에 글자 그대로 나오는 로고. */
  wordmark: "FARFIELD",
  /** 검색 결과와 공유 미리보기에 나오는 한 문장. */
  description:
    "맛 지도에서 산미와 단맛, 바디감에 따라 원두를 비교하고 용량과 분쇄 방식을 선택할 수 있습니다.",
  company: "파필드",
  owner: "홍길동",
  businessNumber: "000-00-00000",
  mailOrderNumber: "0000-지역-0000",
  address: "가게 주소",
  /** 하단에 나온다. 비우면 나오지 않는다. */
  hours: "평일 10:00–17:00",
  phone: "010-0000-0000",
  email: "hello@example.com",
} as const;
