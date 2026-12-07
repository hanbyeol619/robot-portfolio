// ─────────────────────────────────────────────
//  프로젝트 4개 구역 — 글, 사진, 영상을 여기서 관리해요
//
//  사진 넣는 법
//    1) 사진 파일을 public/media/<id>/ 폴더에 넣어요   (예: public/media/arm/01.jpg)
//    2) photos 에 { src: '/media/arm/01.jpg', caption: '설명' } 을 추가해요
//
//  영상 넣는 법
//    - 유튜브: videos 에 { type: 'youtube', id: '영상ID', title: '제목' }
//              (영상ID = 유튜브 주소 watch?v= 뒤의 글자)
//    - 파일:   videos 에 { type: 'file', src: '/media/arm/demo.mp4', title: '제목' }
//
//  cover: 목록과 상세 패널 맨 위에 보일 영상/사진 (힉스필드 영상 추천)
//         비워 두면 첫 번째 사진 → 영상 미리보기 → 시스템 구성도(diagram) 순으로 보여요.
//  diagram: 사진이 없을 때 보여 줄 단계 흐름 (예: ['주행', '인식', '집기'])
// ─────────────────────────────────────────────
export const projects = [
  {
    id: 'main',
    code: 'INTEGRATION',
    label: '메인 프로젝트',
    title: '로봇팔 · 자율주행 · 모방학습 통합',
    subtitle: '스스로 이동하고, 보고 배운 대로 집어 옮기는 모바일 매니퓰레이터',
    period: '',          // 예: '2025.03 – 2025.08'
    role: '',            // 예: '팀장 · 시스템 통합 · 제어'
    team: '',            // 예: '4명'
    tags: ['ROS 2', '자율주행', '모방학습', '로봇팔 제어', '시스템 통합'],
    diagram: ['Autonomous Nav', 'Perception', 'Imitation Policy', 'Pick & Place'],
    summary:
      '세 개의 프로젝트에서 만든 기술을 하나의 로봇으로 합쳤습니다. 자율주행 로봇이 목적지까지 이동하고, 위에 올린 로봇팔이 사람의 시연으로 배운 동작으로 물건을 집어 옮깁니다.',
    goals: [
      '이동과 집기를 사람 손 없이 하나의 흐름으로 연결하기',
      '각 프로젝트의 결과물을 재사용 가능한 모듈로 정리하기',
    ],
    work: [
      { title: '시스템 설계', desc: '주행, 인식, 집기 단계를 나누고 단계 사이의 신호 흐름을 설계했어요.' },
      { title: '통합 테스트', desc: '실제 동선에서 반복 테스트하며 실패 지점을 기록하고 고쳤어요.' },
    ],
    results: [],          // 예: ['10회 연속 이송 성공', '작업 시간 40% 단축']
    cover: '',
    photos: [],
    videos: [],
    links: [],            // 예: [{ label: 'GitHub', url: 'https://github.com/...' }]
  },
  {
    id: 'arm',
    code: 'ROBOT ARM',
    label: '프로젝트 01',
    title: '묘목 이식 로봇팔',
    subtitle: '말로 지시하면 알아듣고 모종을 옮겨 심는 로봇팔',
    period: '',
    role: '',
    team: '팀 프로젝트',
    tags: ['두산 협동 로봇', 'LLM', '음성 명령', '로봇팔 제어', '농업 자동화'],
    summary:
      '모종 이식은 허리를 숙여 수백 번 반복하는 작업입니다. 128구 트레이 한 판을 옮기려면 같은 동작을 128번 반복해야 해요. 팀원과 함께 LLM으로 음성과 로봇팔을 연결해, 사람이 말로 지시하면 로봇팔이 알아듣고 움직이도록 만들었습니다.',
    goals: ['코딩을 몰라도 말 한마디로 로봇팔에 일을 시키기', '트레이 칸 좌표로 정확히 이동하기', '뿌리를 다치지 않게 잡고 내려놓기'],
    work: [
      { title: '음성 명령 → LLM → 로봇팔 연결', desc: '팀원과 함께 사람이 말한 지시를 LLM이 이해하고, 그 결과를 로봇팔이 실행할 수 있는 동작 명령으로 바꿔 전달하도록 연결했어요.' },
      { title: '칸 위치 계산', desc: '트레이의 행과 열을 좌표로 바꿔 로봇팔이 갈 위치를 계산했어요.' },
      { title: '수직 접근', desc: '손목 각도를 맞춰 그리퍼가 항상 바닥을 향하도록 내려가게 했어요.' },
      { title: '부드럽게 놓기', desc: '화분 흙 높이에 맞춰 속도를 줄이고 그리퍼를 열어요.' },
    ],
    results: [],
    cover: '',
    photos: [
      { src: 'media/arm/arm-01.jpg', caption: '묘목 이식 작업대: 화분과 모종삽, 물병을 둔 실습 환경' },
      { src: 'media/arm/arm-02.jpg', caption: '실습에 사용한 두산 협동 로봇팔' },
    ],
    videos: [
      { type: 'file', src: 'media/arm/demo-2611.mp4', poster: 'media/arm/demo-2611-poster.jpg', title: '관제 UI 시연: 실제 로봇에 연결해 말로 지시하면, 비전 카메라가 빈 자리를 확인하고 로봇팔이 묘목을 옮겨 심어요 (식재 2/4 → 4/4)' },
    ],
    links: [],
  },
  {
    id: 'driving',
    code: 'AUTONOMOUS',
    label: '프로젝트 02',
    title: '핑크랩 자율주행',
    subtitle: '라이다로 주변을 읽고 스스로 길을 찾아가는 주행 로봇',
    period: '',
    role: '',
    team: '',
    tags: ['ROS 2', 'SLAM', 'Nav2', 'LiDAR'],
    summary:
      '핑크랩 과정에서 진행한 자율주행 프로젝트입니다. 라이다 센서로 주변을 스캔해 지도를 만들고, 장애물을 피해 목적지까지 경로를 계획해 이동합니다.',
    goals: ['지도 작성과 내 위치 추정', '장애물을 피하는 경로 계획과 주행'],
    work: [
      { title: '지도 만들기', desc: '라이다 스캔으로 공간 지도를 만들었어요.' },
      { title: '경로 계획', desc: '목적지까지의 경로를 계산하고 장애물을 만나면 다시 계획하게 했어요.' },
    ],
    results: [],
    cover: 'media/driving/pinky-pro-2611-poster.jpg',
    photos: [
      { src: 'media/driving/pinky-01.jpg', caption: 'Pinky Pro: 화면에 HELLO! 인사 표시' },
      { src: 'media/driving/pinky-02.jpg', caption: 'Pinky Pro: 시무룩한 표정' },
      { src: 'media/driving/pinky-03.jpg', caption: 'Pinky Pro: 웃는 표정' },
    ],
    videos: [
      { type: 'file', src: 'media/driving/pinky-pro-2611.mp4', poster: 'media/driving/pinky-pro-2611-poster.jpg', title: '핑크랩 Pinky Pro 로봇 시연' },
    ],
    links: [],
  },
  {
    id: 'omx',
    code: 'IMITATION',
    label: '프로젝트 03',
    status: 'planned',   // 'planned' = 진행 예정 (끝나면 이 줄을 지우세요)
    title: 'OMX 모방학습',
    subtitle: '사람이 움직인 리더 팔을 보고 배워 혼자 해내는 로봇팔',
    period: '',
    role: '',
    team: '',
    tags: ['OpenMANIPULATOR-X', '리더-팔로워', '모방학습', '데이터 수집'],
    diagram: ['Leader Arm', 'Teleop Data', 'Policy Training', 'Autonomous Run'],
    summary:
      '다음에 도전할 프로젝트예요. 사람이 리더 팔을 직접 움직이면 팔로워 팔이 그대로 따라 하고, 이렇게 모은 시연 데이터로 학습시켜 사람이 없어도 같은 작업을 해내는 로봇팔을 만들 계획이에요.',
    goals: ['리더-팔로워 원격 조작으로 시연 데이터 모으기', '학습한 정책으로 스스로 집고 옮기기'],
    work: [
      { title: '1단계 · 시연 데이터 수집', desc: '같은 작업을 여러 번 시연하며 카메라 영상과 관절 값을 함께 기록할 예정이에요.' },
      { title: '2단계 · 학습과 평가', desc: '모은 데이터로 학습한 뒤 실제 로봇에서 성공률을 확인할 예정이에요.' },
    ],
    results: [],
    cover: '',
    photos: [],
    videos: [],
    links: [],
  },
]
