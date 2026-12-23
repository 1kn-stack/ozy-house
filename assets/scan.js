// 원두 봉투·카드 사진에서 정보를 읽는다.
const WK = "https://ozy-house-proxy.okgo-levelup.workers.dev";
// 이미지 스캔에 쓰는 Claude 모델 (서비스 종료 시 여기만 교체)
const SCAN_MODEL = "claude-sonnet-5-6";
const PARSE_PROMPT = [
  "다음 규칙에 따라 커피 원두 이미지에서 정보를 추출해 JSON만 반환. 다른 텍스트 없이 JSON만.",
  "",
  "## 필드 규칙",
  "- name: 원두 상품명. 나라명(ETHIOPIA, PERU 등) 제외. 영문 상품명은 영문 그대로.",
  "  플레이버 단어 나열형 디자인이어도 본문/설명에서 실제 상품명을 찾아 사용.",
  "- roaster: 로스터리/브랜드명",
  "- origin: 원산지 한국어 (Ethiopia→에티오피아, Colombia→콜롬비아, Peru→페루, Guatemala→과테말라, Kenya→케냐, CostaRica→코스타리카, Panama→파나마, Honduras→온두라스, Rwanda→르완다, Yemen→예멘, Indonesia→인도네시아, Brazil→브라질)",
  "- region: 세부 지역명 (원문 그대로)",
  "- producer: 농장명 / 생산자명 형태로 병기. 농장만 있으면 농장명만, 둘 다 있으면 '농장명 / 생산자명'",
  "- variety: 품종 한국어 변환 (Geisha→게이샤, Caturra→카투라, Bourbon→부르봉, Typica→티피카, Pacamara→파카마라, Pacas→파카스, Maragogipe→마라고지페, Mokka→모카, SL28→SL28, SL34→SL34, 숫자코드→그대로). '에티오피아 고유 원종' '토착 품종' 등 한국어 표현은 그대로 유지.",
  "- altitude: 고도 (숫자+m)",
  "- process: 가공방식 한국어. 아래 중 하나로 매핑:",
  "  · 내추럴: Natural, 건식, Dry Process, Unwashed, Anaerobic Natural, ASD, Slow Dry, Cold Fermentation Natural",
  "  · 워시드: Washed, Fully Washed, Wet Process, Anaerobic Washed, Cold Fermentation Washed, Fermented Washed",
  "  · 허니: Honey, Black/Red/Yellow/White Honey, Pulped Natural, Anaerobic Honey",
  "  · 무산소: Anaerobic (건조방식 불명확할 때만), Cold Fermentation (건조방식 불명확)",
  "  · 카보닉 마세라시옹: Carbonic Maceration, CM",
  "  · 웻헐드: Wet Hulled, Giling Basah, Semi Washed",
  "  무산소+내추럴→내추럴 / 무산소+워시드→워시드 / 무산소+허니→허니 로 통합. 건조방식 명확하면 내추럴/워시드/허니 우선.",
  "- roastLevel: 배전도 → 아래 5단계 중 하나로만 출력. 반드시 한국어로.",
  "  · 라이트: Light, 라이트, 약배전, 약볶음",
  "  · 미디엄라이트: Medium Light, Medium-Light, 중약배전, 중약볶음",
  "  · 미디엄: Medium, 미디엄, 중배전, 중볶음",
  "  · 미디엄다크: Medium Dark, Medium-Dark, 중강배전, 중강볶음",
  "  · 다크: Dark, 다크, 강배전, 풀시티, Full City, French, Italian",
  "  슬라이더/바 이미지: 점/마커가 가장 가까운 라벨로 매핑. 정보 없으면 빈 문자열.",
  "- flavor: 플레이버 배열 (아래 상세 규칙 참고)",
  "- tagline: 원두를 한 문장으로 표현한 문구 (아래 상세 규칙 참고)",
  "- recipe.dripper: 드리퍼 기구명. 아래 목록 중 하나로 최대한 매핑.",
  "  V60 / V60 네오 / 칼리타 웨이브 / 케멕스 / 에어로프레스 / 클레버 / 프렌치프레스 / 모카포트 / 오리가미 / 고노 / 멜리타 / Fellow Stagg / April / Timemore B75 / UFO / Graycano",
  "  목록에 없으면 원문 그대로. 없으면 빈 문자열.",
  "- recipe.hot: Hot 레시피 (beans, grind, waterTemp, pour 각각 분리)",
  "- recipe.iced: Iced 레시피 (beans, grind, waterTemp, pour 각각 분리)",
  "",
  "## flavor 추출 규칙",
  "- 아이콘+텍스트 나열, CUPPING NOTE, 컵노트 뒤 단어들을 추출",
  "- 영문 플레이버 → 한국어 변환: Peach→복숭아, Strawberry→딸기, Raspberry→라즈베리, Blueberry→블루베리, Cherry→체리, Grape→포도, Mango→망고, Lemon→레몬, Orange→오렌지, Lime→라임, Bergamot→베르가못, Jasmine→자스민, Rose→장미, Caramel→캐러멜, Chocolate→초콜릿, Vanilla→바닐라, Honey→꿀, Almond→아몬드, Hazelnut→헤이즐넛, Tangerine→탄제린 (단 Green tangerine→그린 탄제린처럼 수식어 있으면 그대로)",
  "- 제외 단어: 질감, 후미, 바디, 마우스필, 피니시, 여운, 부드러운, 달콤한, 산뜻한, 깔끔한, 풍부한, 상큼한 (형용사/감각 표현)",
  "- tagline 문구(-로 감싼 문장)는 flavor에 절대 넣지 않음",
  "- '사우어 젤리와 하리보 젤리' → ['사우어 젤리','하리보 젤리'] 처럼 분리",
  "",
  "## tagline 추출 규칙",
  "- 대시(--)로 감싸인 문구 최우선",
  "- 없으면: 산지/품종/가공 설명 문장 제외, 맛·향·인상을 표현하는 요약 문장 선택",
  "- 설명문이 여러 단락이면 마지막 요약 문장 우선",
  "- 플레이버 나열 문장은 tagline 아님",
  "- 길이 제한 없음",
  "",
  "## recipe 추출 규칙",
  "- hot과 iced 각각 beans(원두량), grind(분쇄도), waterTemp(물온도), pour(물붓기 순서/타이밍) 분리",
  "- 물 브랜드명(미원면, 아이시스 등)은 waterTemp에 포함하지 않음",
  "- ppm(물 경도)도 waterTemp에 포함하지 않음",
  "- hot/iced 원두량이 다르면 각각 다르게 저장",
  "- hot/iced 분쇄도가 다르면 각각 다르게 저장",
  "- hot/iced 물온도가 다르면 각각 다르게 저장",
  "- 물온도가 하나만 명시된 경우(hot/iced 구분 없이) → hot과 iced 둘 다 동일하게 저장",
  "- 레시피 없으면 빈 객체 {}",
  "",
  "## 예시 1 (플레이버 카드 + Hot/Iced 레시피 분리)",
  "입력: ETHIOPIA / 버그 우 셀렉션 허니 / 아이콘: 오렌지블라썸 황도 블루베리 쥬시 / -모든 구간의 플로럴하며 쥬시하다- / 허니 / 약~중약배전 / v60 네오 원두16g 물온도93도 ek43 13.2 Hot 60-150-250 0:45-1:30-2분20초 / 20g EK43 12.2 ICED 60-120-200 0:45-1:30-2분20초",
  '출력: {"name":"버그 우 셀렉션 허니","roaster":"","origin":"에티오피아","region":"구지","producer":"","variety":"에얼룸","altitude":"1900~2300m","process":"허니","roastLevel":"미디엄라이트","flavor":["오렌지 블라썸","황도","블루베리","쥬시"],"tagline":"모든 구간의 플로럴하며 쥬시하다","recipe":{"dripper":"V60 네오","hot":{"beans":"16g","grind":"ek43 13.2","waterTemp":"93도","pour":"60-150-250 / 0:45-1:30-2분20초"},"iced":{"beans":"20g","grind":"ek43 12.2","waterTemp":"","pour":"60-120-200 / 0:45-1:30-2분20초"}}}',
  "",
  "## 예시 2 (CUPPING NOTE 형식 + 설명문 tagline)",
  "입력: 에티오피아 예가체프 첼베사 워시드 / REGION 예가체프 첼베사 / VARIETY 에티오피아 고유 원종 / PROCESS 워시드 / CUPPING NOTE 복숭아 박과류 질감 베르가못 후미 / 복숭아 같은 부드럽고 달콤한",
  '출력: {"name":"예가체프 첼베사 워시드","roaster":"","origin":"에티오피아","region":"예가체프 첼베사","producer":"","variety":"에티오피아 고유 원종","altitude":"","process":"워시드","roastLevel":"","flavor":["복숭아","박과류","베르가못"],"tagline":"복숭아 같은 부드럽고 달콤한","recipe":{"dripper":"","hot":{},"iced":{}}}',
  "",
  "## 예시 3 (영문 테이블 + 농장/생산자 병기)",
  "입력: PERU Santa Teresa Geisha Natural / PRODUCER: ANDRES TORRES GOICOCHEA / FARM: SANTA TERESA / REGION: CASERIO CALPANA REDONDO, LUYA, AMAZONAS / VARIETY: GEISHA / PROCESS: NATURAL / 라즈베리, 포도, 황설탕 / 라즈베리와 포도의 산미 위에 황설탕 같은 단맛이 더해져 부담 없이 마시기 좋은 가성비 훌륭한 게이샤 내추럴",
  '출력: {"name":"Santa Teresa Geisha Natural","roaster":"","origin":"페루","region":"Caserio Calpana Redondo, Luya, Amazonas","producer":"Santa Teresa / Andres Torres Goicochea","variety":"게이샤","altitude":"","process":"내추럴","roastLevel":"","flavor":["라즈베리","포도","황설탕"],"tagline":"라즈베리와 포도의 산미 위에 황설탕 같은 단맛이 더해져 부담 없이 마시기 좋은 가성비 훌륭한 게이샤 내추럴","recipe":{"dripper":"","hot":{},"iced":{}}}',
  "",
  "## 예시 4 (슬라이더 배전도 + Hot/Iced 원두량·분쇄도 각각 다름)",
  "입력: 콜롬비아 엘 타블론 레이트 하베스트 워시드 / 체리 라임 블루베리 망고스틴 리치 / 워시드 / 슬라이더: Light 근처 / Hot 원두20g 굵은분쇄도(1000μm) 35초마다5번 50-70-60-60-60ml / Ice 원두20g 중간분쇄도(900μm) 45초마다3번 60-60-80ml",
  '출력: {"name":"엘 타블론 레이트 하베스트 워시드","roaster":"","origin":"콜롬비아","region":"나리뇨 엘 타블론 데 고메스","producer":"","variety":"카투라, 카스티요","altitude":"1600~2100m","process":"워시드","roastLevel":"라이트","flavor":["체리","라임","블루베리","망고스틴","리치"],"tagline":"열대과일 톤과 단맛의 밸런스가 좋은 커피입니다","recipe":{"dripper":"","hot":{"beans":"20g","grind":"굵은 분쇄도 (1000μm)","waterTemp":"","pour":"35초마다 5번 물붓기 / 50-70-60-60-60ml"},"iced":{"beans":"20g","grind":"중간 분쇄도 (900μm)","waterTemp":"","pour":"45초마다 3번 물붓기 / 60-60-80ml"}}}',
  "",
  '{"name":"","roaster":"","origin":"","region":"","producer":"","variety":"","altitude":"","process":"","roastLevel":"","flavor":[],"tagline":"","recipe":{"dripper":"","hot":{},"iced":{}}}'
].join("\n");

// 큰 사진은 줄여서 보낸다
async function toJpeg(file){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error("사진을 열 수 없어요"));i.src=url;});
    const k=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    return c.toDataURL("image/jpeg",0.88).split(",")[1];
  }finally{URL.revokeObjectURL(url);}
}

export async function scan(file){
  const data=await toJpeg(file);
  const resp=await fetch(WK,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:SCAN_MODEL,max_tokens:8000,output_config:{effort:"low"},messages:[{role:"user",content:[{type:"image",source:{type:"base64",media_type:"image/jpeg",data}},{type:"text",text:PARSE_PROMPT}]}]})});
  const out=await resp.json().catch(()=>({}));
  if(!resp.ok) throw new Error("API "+resp.status+": "+((out.error&&out.error.message)||""));
  const p=JSON.parse(out.content.map(c=>c.text||"").join("").replace(/```json|```/g,"").trim());
  const r=p.recipe||{};
  return {name:p.name||"",roaster:p.roaster||"",origin:p.origin||"",region:p.region||"",producer:p.producer||"",variety:p.variety||"",altitude:p.altitude||"",process:p.process||"",roastLevel:p.roastLevel||"",flavor:Array.isArray(p.flavor)?p.flavor:[],tagline:p.tagline||"",recipe:{dripper:r.dripper||"",hot:r.hot||{},iced:r.iced||{}}};
}
