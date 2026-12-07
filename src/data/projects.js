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
    status: 'progress',  // 'planned' = 진행 예정, 'progress' = 진행 중 (끝나면 이 줄을 지우세요)
    title: 'OMX 공 받기 모방학습',
    subtitle: '리더 팔로 시연을 모아, 날아오는 공을 받는 법을 배우는 로봇팔',
    period: '2026.12 – 진행 중',
    role: '',            // 예: '장비 셋업 · ROS 2 통합'
    team: '팀 프로젝트',
    tags: ['OpenMANIPULATOR-X', 'ROS 2 Jazzy', '리더-팔로워', 'Physical AI Tools', 'ACT 모방학습', 'Fast DDS', 'Docker'],
    diagram: ['Leader Arm (OMX-L)', 'Teleop Demo', 'ACT Training', 'Ball Catch (OMX-F)'],
    summary:
      '사람이 리더 팔(OMX-L)로 바구니를 움직여 공을 받는 시연을 하면, 팔로워 팔(OMX-F)이 그대로 따라 하며 카메라 영상과 관절 값이 함께 기록됩니다. 이 시연 데이터로 ACT 모델을 학습시켜 날아오는 가벼운 공을 스스로 받는 로봇팔을 만드는 프로젝트예요. 지금은 장비 셋업을 마치고 시연 수집을 준비하고 있습니다.',
    goals: [
      '리더-팔로워 원격 조작으로 공 받기 시연 데이터 모으기',
      '한 명령으로 두 팔, 카메라 두 대, 녹화 서버를 함께 실행하기',
      'ACT로 학습한 정책으로 가까운 거리의 저속 폼볼 받기',
    ],
    work: [
      { title: 'USB 포트 고정과 권한 설정', desc: '두 OpenRB-150을 하나씩 분리하며 리더와 팔로워를 식별하고, 재부팅해도 바뀌지 않는 /dev/serial/by-id 경로를 Launch 기본값에 넣었어요. 구동 계정에는 dialout 권한을 줬어요.' },
      { title: '통합 Launch 패치 (omx-launch.patch)', desc: 'OpenMANIPULATOR의 omx_ai.launch.py를 고쳐 리더·팔로워, 카메라 두 대, Docker 안의 Physical AI 서버를 한 번에 시작하게 했어요. 포트와 카메라 장치는 Launch 인자로 바꿀 수 있고, 종료 시 서버도 함께 정리돼요.' },
      { title: '통신 설정 패치 (physical-ai-fastdds.patch)', desc: '호스트와 녹화 서버 컨테이너가 서로 토픽을 보지 못하던 문제를 Fast DDS와 ROS 도메인 3으로 통일해 해결했어요. 컨테이너가 시작되지 않던 문제는 NVIDIA Container Toolkit 런타임을 등록해 고쳤어요.' },
      { title: '모터 오류 진단', desc: '베이스 모터(ID 11)의 과부하 오류 0x20과 손목·그리퍼(ID 14–16)의 입력 전압 오류 0x01을 추적했어요. DYNAMIXEL의 오류·전압·토크·위치 레지스터를 직접 읽는 진단 스크립트를 만들었어요.' },
      { title: '장비 자동 인식 시작 스크립트', desc: '모터 ID 응답(1–6 / 11–16)으로 리더와 팔로워를 구분하고, 카메라 모델 이름으로 고정 카메라와 그리퍼 카메라를 찾아요. 카메라가 끊기면 해당 노드만 다시 연결해요.' },
      { title: 'ArUco 카메라 정렬 도구', desc: '학습 영상의 첫 프레임과 현재 고정 카메라 화면을 겹쳐 보고, ArUco 마커 모서리의 RMS 오차로 카메라 위치를 학습 때와 맞춰요.' },
    ],
    results: [
      'OMX-F 초기 자세 이동, 관절 상태 수신, OMX-L 움직임에 따른 OMX-F 추종 확인',
      '녹화 서버 컨테이너에서 /joint_states와 /leader/joint_trajectory 수신 확인',
      '수동 구동과 웹 카메라 미리보기 확인',
    ],
    next: [
      '한 명령 통합 실행을 실제 장비에서 검증',
      '첫 공 받기 에피소드 저장 후 왼쪽·가운데·오른쪽 시연 수집',
      'ACT 학습 후 성공률과 반응 지연(공이 보인 뒤 팔이 움직이기까지) 평가',
    ],
    cover: '',
    photos: [],
    videos: [],
    links: [{ label: 'GitHub · OMX 공 받기', url: 'https://github.com/kangjun0226/OMX-' }],
  },
]
