/** 가게 이름과 정보. 화면 제목, 앱 이름, 공유 문구, 하단 정보가 모두 여기서 나온다. 판매를 시작하기 전에 실제 정보로 바꾼다. */
export const shopInfo = {
  name: "파필드",
  /** 머리글과 하단에 글자 그대로 나오는 로고. */
  wordmark: "FARFIELD",
  /** 검색 결과와 공유 미리보기에 나오는 한 문장. */
  description:
    "산지마다 색이 다른 스페셜티 원두. 맛 지도에서 좋아하는 자리를 누르면 가까운 원두 세 가지를 보여 드려요.",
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
