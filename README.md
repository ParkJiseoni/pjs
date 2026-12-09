# 내 포트폴리오 사이트 (Vercel 버전)

정적 사이트라서 빌드 없이 그대로 올릴 수 있어요. 작업 내용은 `data/` 폴더의 JSON 파일과 `images/` 폴더에 들어 있고, `/admin/` 페이지에서 편집합니다.

```
index.html          공개 사이트
css/ js/            디자인과 동작
data/site.json      이름, 소개, 연락처
data/projects.json  작업 목록
images/             작업 이미지
admin/index.html    관리자 페이지 (내 주소/admin/)
```

## 1. 처음 한 번만 하는 설정 (약 20분)

### 가입이 필요한 곳
- **GitHub** (github.com): 파일을 보관하는 곳
- **Vercel** (vercel.com): 사이트를 공개하는 곳. 가입할 때 **Continue with GitHub**를 누르면 별도 가입 없이 GitHub와 바로 연결돼요.
- **도메인 구입처**: 이미 도메인이 있다면 그대로 쓰면 돼요.

### 순서
1. **GitHub 저장소 만들기**: 새 저장소(예: `portfolio`)를 만들고, 압축을 푼 `portfolio` 폴더 안의 파일을 전부 올려요. (Add file → Upload files로 드래그. `portfolio` 폴더 자체가 아니라 그 안의 파일들이에요.)
2. **Vercel에 배포**: Vercel 대시보드 → Add New → Project → 방금 만든 저장소 Import
   - Framework Preset: **Other**
   - Build Command, Output Directory, Install Command: 모두 비워둠
   - Deploy를 누르면 `xxx.vercel.app` 주소로 사이트가 열려요.
3. **내 도메인 연결**: Project → Settings → Domains → 내 도메인 입력 → Vercel이 알려주는 DNS 값(A 레코드 또는 CNAME)을 도메인 구입처의 DNS 설정에 입력해요. 보통 몇 분에서 몇 시간 안에 연결돼요.

이후에는 저장소에 변경이 생길 때마다 Vercel이 자동으로 다시 배포해요.

> Vercel 무료(Hobby) 플랜은 개인·비상업 용도 약관이에요. 의뢰를 받기 위한 포트폴리오라면 Vercel 약관을 한 번 확인하세요. 이 폴더는 빌드가 필요 없어서 Cloudflare Pages나 GitHub Pages로 옮기기도 쉬워요.

## 2. 관리자 페이지 쓰기

`내주소.com/admin/`을 열면 작업을 추가, 수정, 삭제하고 이미지 순서와 대표 이미지, 반폭 배치를 바꿀 수 있어요. 큰 이미지는 가로 2400px로 자동으로 줄여서 올려요.

### 방법 A. GitHub 연결 (추천: 버튼 한 번에 발행)

1. GitHub → Settings → Developer settings → Fine-grained personal access tokens → Generate new token
2. Repository access에서 **포트폴리오 저장소만** 선택, Permissions → Contents를 **Read and write**로 설정
3. 관리자 페이지의 [GitHub 연결]에 아이디, 저장소 이름, 브랜치(보통 main), 토큰을 입력
4. 작업을 고친 뒤 [발행]을 누르면 저장소에 반영되고, 1~2분 뒤 Vercel이 자동 배포해서 사이트가 바뀝니다

토큰은 이 브라우저에만 저장돼요. 공용 컴퓨터에서는 쓰고 나서 [연결 지우기]를 눌러주세요. 관리자 페이지 주소는 검색에 노출되지 않지만, 발행은 토큰이 있는 사람만 할 수 있어요.

### 방법 B. ZIP으로 올리기 (GitHub 연결 없이)

[ZIP 받기]로 바뀐 파일만 담긴 ZIP을 받고, 압축을 풀어 GitHub 저장소에 덮어쓰면(Add file → Upload files) Vercel이 자동으로 다시 배포해요. 지운 이미지는 저장소에서 직접 지워야 해요.

## 3. 처음 내용 바꾸기

관리자 [소개 · 사이트] 탭에서 이름, 한 줄 소개, 소개글, 이메일, 링크, 이력을 입력하고, 샘플 작업 3개는 삭제하세요.

## 참고

- 내 컴퓨터에서 미리 볼 때는 파일을 더블클릭하지 말고, 폴더에서 `python3 -m http.server`를 실행한 뒤 `http://localhost:8000`을 열어주세요.
- 글꼴은 Pretendard(무료)를 CDN에서 불러와요.
