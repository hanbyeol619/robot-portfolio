# 한별 로봇 포트폴리오 (Next.js 버전)

Next.js + three.js로 다시 만든 포트폴리오 사이트예요. 첫 화면의 OMX 로봇팔은 실제 STL 모델(`public/meshes`)로 그려요.

## 내용 고치기

| 파일 | 들어 있는 것 |
|---|---|
| `src/data/site.ts` | 이름·소개, 프로젝트 카드, 경험, About 사진(`aboutPhotos`), 자기소개서(`coverLetter`), 기록 |
| `public/media/` | 사진·영상 |
| `public/works/` | 프로젝트 카드 3D 이미지 |

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 배포용 빌드
```
