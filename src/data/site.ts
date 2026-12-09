// 사이트 글·사진은 여기서만 고치면 돼요.

export const profile = {
  name: "Hanbyeol",
  nameKo: "한별",
  role: "Robot Engineer — Lv.1",
  since: "est. 2021",
  email: "hb052532@gmail.com",
  wiki: "https://app.notion.com/p/Robotics-Study-Wiki-3f99d1547a5380f5a5bfe05609e4f95e",
  github: "https://github.com/hanbyeol619",
  intro: "보고, 따라 하고, 스스로 해내는 로봇을 만듭니다. 웹 개발에서 출발해 지금은 로봇팔과 대화하는 법을 배우고 있어요.",
};

// 기술 (언어·프레임워크·방법)
export const tools = [
  "ROS 2", "Isaac Sim", "Imitation Learning", "LeRobot", "ACT", "SLAM", "Nav2", "LLM", "Python", "React",
];


export type Media = { type: "image" | "video"; src: string; poster?: string; caption?: string };

export type Work = {
  id: string;
  date: string;
  title: string;
  sub: string;
  tags: string[];
  cover: string; // 카드에 보이는 3D 그림
  gallery: Media[]; // 클릭하면 뜨는 실제 사진·영상
  status?: "now" | "next";
  tone: string;
};

export const works: Work[] = [
  {
    id: "omx",
    date: "2026.12",
    title: "OMX 모방학습",
    sub: "리더 팔로 시연하고, 팔로워가 공을 던져 컵에 넣도록 학습시켜요.",
    tags: ["Isaac Sim", "Leader-Follower", "ACT"],
    cover: "/works/omx-lf.jpg",
    gallery: [], // 사진·영상은 나중에 추가
    status: "now",
    tone: "#111111",
  },
  {
    id: "seedling",
    date: "2026.11",
    title: "묘목 이식 로봇팔",
    sub: "말 한마디로 빈 칸을 찾아 모종을 옮겨 심는 협동로봇. 식재 2/4 → 4/4.",
    tags: ["Doosan Cobot", "LLM", "Voice"],
    cover: "/works/seedling.jpg",
    gallery: [
      { type: "video", src: "/media/demo-2611.mp4", poster: "/media/demo-2611-poster.jpg", caption: "음성 명령으로 모종 옮겨 심기" },
      { type: "image", src: "/media/arm-02.jpg" },
      { type: "image", src: "/media/arm-01.jpg" },
    ],
    tone: "#111111",
  },
  {
    id: "pinky",
    date: "2026",
    title: "핑크랩 자율주행",
    sub: "라이다로 지도를 그리고 장애물을 피해 스스로 길을 찾는 Pinky Pro.",
    tags: ["ROS 2", "SLAM", "Nav2"],
    cover: "/works/pinky.jpg",
    gallery: [
      { type: "video", src: "/media/pinky-pro-2611.mp4", poster: "/media/pinky-pro-2611-poster.jpg", caption: "Pinky Pro 자율주행" },
      { type: "image", src: "/media/pinky-01.jpg" },
      { type: "image", src: "/media/pinky-02.jpg" },
      { type: "image", src: "/media/pinky-03.jpg" },
    ],
    tone: "#111111",
  },
  {
    id: "final",
    date: "—",
    title: "최종 프로젝트",
    sub: "묘목 이식 로봇팔 · 핑크랩 Pinky Pro · OMX를 함께 쓰는 프로젝트. 내용은 곧 채워요.",
    tags: ["Cobot", "Pinky Pro", "OMX"],
    cover: "", // 비워둠
    gallery: [], // 비워둠
    status: "next",
    tone: "#111111",
  },
];

export const experience = [
  {
    period: "[기간]",
    where: "Logistics",
    then: "물류센터에서 하루 수백 번 같은 물건을 집고 옮겼다.",
    now: "집고 옮기는 로봇팔을 만든다.",
  },
  {
    period: "[기간]",
    where: "Office",
    then: "사무실에서 같은 서류를 반복해서 정리했다.",
    now: "반복을 찾아 자동화한다.",
  },
  {
    period: "2021 —",
    where: "Self-taught",
    then: "구글링으로 웹 개발을 배우며 코드로 화면을 바꿨다.",
    now: "코드로 관절을 움직인다.",
  },
];

export const stats = [
  { value: "4", label: "Robot Projects" },
  { value: "6", label: "DOF in Isaac Sim" },
  { value: "2021", label: "First line of code" },
];

export const log = [
  { item: "OMX-F · OMX-L Isaac Sim 장면 구성", kind: "Simulation", where: "Personal", year: "2026" },
  { item: "묘목 이식 로봇팔 실제 로봇 시연", kind: "Team Project", where: "Doosan Cobot", year: "2026" },
  { item: "NVIDIA AI Day Seoul 참관", kind: "Activity", where: "Seoul", year: "2026" },
  { item: "Pinky Pro SLAM · Nav2 주행", kind: "Course Project", where: "Pinklab", year: "2026" },
  { item: "포트폴리오 사이트 직접 제작", kind: "Web", where: "Next.js · three.js", year: "2026" },
  { item: "웹 개발 독학 시작", kind: "Self-taught", where: "—", year: "2021" },
];

// About 섹션 가운데 칸: 경험 사진·영상 (순서대로 넘어가요)
// 예: { type: "image", src: "/media/파일이름.jpg", caption: "설명" }
export const aboutPhotosTitle = { title: "NVIDIA AI Day Seoul", meta: "2026.11.09" };
export const aboutPhotos: Media[] = [
  { type: "image", src: "/media/ai-day-01.jpg", caption: "AI Day Seoul 2026 입장 명찰과 기념품" },
  { type: "video", src: "/media/humanoid.mp4", poster: "/media/humanoid-poster.jpg", caption: "로비에서 관람객을 맞이하는 휴머노이드 로봇" },
  { type: "image", src: "/media/ai-day-booth.jpg", caption: "부스 데모: 재활용품을 분류하는 로봇팔 (멀티 에이전트 콘솔)" },
  { type: "image", src: "/media/ai-day-02.jpg", caption: "행사장 메인 홀" },
  { type: "image", src: "/media/ai-day-03.jpg", caption: "키노트: The State and Future of Physical AI (Deepu Talla)" },
  { type: "image", src: "/media/ai-day-04.jpg", caption: "GR00T 개발 흐름: 원격조작 데이터 수집 → 모방학습 → 평가 → 배포" },
  { type: "image", src: "/media/ai-day-05.jpg", caption: "Isaac Sim에서 산업용 로봇팔 원격조작 시연" },
  { type: "video", src: "/media/sanding.mp4", poster: "/media/sanding-poster.jpg", caption: "로봇 시뮬레이터에서 진행한 차량 도어 샌딩 작업 발표" },
  { type: "image", src: "/media/ai-day-06.jpg", caption: "Isaac Lab으로 시뮬레이션한 로봇팔 차량 도어 샌딩" },
  { type: "image", src: "/media/ai-day-07.jpg", caption: "Cosmos 3 활용: 비전 추론, 데이터 생성, 월드 시뮬레이션" },
  { type: "image", src: "/media/ai-day-08.jpg", caption: "AI로 생성한 환경에서 걷기를 배우는 소형 로봇들" },
  { type: "image", src: "/media/ai-day-09.jpg", caption: "세션: Agentic AI — Reasoning, NIM, Multi-Agent Orchestration (Jonathan Cohen)" },
  { type: "image", src: "/media/ai-day-10.jpg", caption: "DexBench: 로봇 정책의 일반화 능력을 평가하는 벤치마크" },
  { type: "image", src: "/media/ai-day-11.jpg", caption: "Sim → 실사 데이터 엔진: 구조와 라벨은 Sim, 외형은 Cosmos3" },
  { type: "image", src: "/media/ai-day-12.jpg", caption: "Isaac Sim 하네스 기반 3단계 로봇 학습 데이터 생성" },
  { type: "image", src: "/media/ai-day-13.jpg", caption: "모범 영상 1편으로 표준 작업서를 만들고 작업 영상을 단계별로 채점" },
];

// About 섹션 오른쪽 칸: 자기소개서 (문단 단위로 넣으면 돼요)
export const coverLetter = {
  title: "자기소개서",
  paragraphs: [
    "물류센터와 사무실에서 같은 동작을 반복하며 “이건 더 쉬워질 수 있지 않을까?”를 생각했어요.",
    "아직 초보지만 배운 것을 바로 만들어 보고, 막히면 끝까지 파고듭니다. 목표는 함께 일하는 사람들의 하루가 조금 덜 고단해지는 것.",
  ],
};
