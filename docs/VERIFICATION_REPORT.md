# 최종 과학적·생물학적·기술적 무결성 검수 보고서 (`VERIFICATION_REPORT.md`)

- **검수 대상:** 중학교 2학년 과학 `[9과11-04]` 호흡과 배설 인터랙티브 웹 시뮬레이션 (`d:\excretion_simulation`)
- **검수 기준:** `docs/sub_agent.md` 섹션 9 (과학적 팩트, 물질 이동 물리, 농도 데이터, 해부·시각 자료, 빌드 및 런타임 성능, 교사용 가이드 일치 여부)
- **최종 판정:** **PASS (`FINAL_APPROVED`) — 0개 결함 잔존**

---

## 1. 과학적 팩트 및 물질 이동 검증 (`excretionData.json`, `particleEngine.ts`, `NutrientWasteSimulator.tsx`)

| 검증 항목 | 검증 대상 파일 | 검수 결과 | 근거 및 확인 내용 |
| :--- | :--- | :---: | :--- |
| **배설 vs 배출(배변) 구분** | `src/data/excretionData.json` (`excretionVsEgestion`), `src/components/nutrients/NutrientWasteSimulator.tsx` | **PASS** | 세포 호흡 노폐물(`CO₂`, `H₂O`, `요소`) 배출은 **배설(Excretion)**, 소화되지 않은 음식물 찌꺼기(대변) 배출은 **배출/배변(Egestion)**으로 명확히 대비 카드 구현. |
| **3대 영양소 분해 & 간 요소 전환** | `src/data/excretionData.json` (`nutrients`, `liverConversion`, `excretionPathways`), `NutrientWasteSimulator.tsx` | **PASS** | 탄수화물·지방(`C, H, O` → `CO₂`, `H₂O`)과 단백질(`C, H, O, N` → `CO₂`, `H₂O`, `NH₃` → 간에서 **요소**로 전환 → 혈액 → 콩팥/오줌·피부/땀) 경로 및 `CO₂`(폐/날숨), `H₂O`(폐/날숨·콩팥/오줌·피부/땀) 배출 경로가 정확함. |
| **여과·재흡수·분비 방향성** | `src/components/nephron/particleEngine.ts`, `NephronSimulation.tsx`, `FocusStageControls.tsx` | **PASS** | • **여과:** `사구체(glomerulus) → 보먼주머니(bowmans_capsule)`<br>• **재흡수:** `세뇨관(tubule) → 모세혈관(peritubular_capillaries)`<br>• **분비:** `모세혈관(peritubular_capillaries) → 세뇨관(tubule)`<br>화살표 벡터 방향과 입자 이동 좌표(`lerp`/`quadBezier`) 모두 100% 일치. |
| **포도당 vs 단백질 미검출 원인 구분** | `excretionData.json`, `particleEngine.ts` (`canPassGlomerulus`, `decideReabsorption`) | **PASS** | 정상인(`normal`)에서 적혈구(`relativeSize: 100`)와 단백질(`relativeSize: 65`)은 사구체 여과막 틈새(`25`)보다 커서 `bounceFlash`와 함께 여과되지 않고 `efferent_bypass → peritubular_capillaries → renal_vein`으로 흐름. 포도당(`18`)·아미노산(`14`)은 여과된 후 세뇨관에서 **100% 재흡수**되어 오줌으로 나가지 않음. |
| **콩팥동맥 vs 콩팥정맥 요소 농도** | `excretionData.json` (`renalVesselComparison`), `particleEngine.ts`, `NephronSimulation.tsx`, `ConcentrationAnalyzer.tsx` | **PASS** | 여과 및 `모세혈관 → 세뇨관` 추가 분비를 거쳐 요소가 오줌으로 빠져나가므로 콩팥정맥의 요소 농도가 콩팥동맥보다 현저히 낮음. 실시간 텔레메트리 실측(`2x` 배속): `콩팥동맥 요소: 9 → 콩팥정맥: 0`. |

---

## 2. 성분 농도 표 및 가상 진단 논리 검증 (`excretionData.json`, `ConcentrationAnalyzer.tsx`, `particleEngine.ts`)

| 프리셋 | 혈장(A) → 원뇨(B) → 오줌(C) (`g/100mL`) | 데이터 정합성 | 입자 물리 엔진(`particleEngine.ts`) 일치 여부 |
| :--- | :--- | :---: | :--- |
| **정상인 (`normal`)** | 단백질 `7.5 → 0 → 0`, 포도당 `0.1 → 0.1 → 0`, 아미노산 `0.05 → 0.05 → 0`, 요소 `0.03 → 0.03 → 2.0`, 무기염류 `0.9 → 0.9 → 1.5`, 물 `91.0 → 98.9 → 96.5` | **PASS** | 포도당·아미노산 100% 재흡수, 단백질·적혈구 0% 여과, 물(~88% 시각화)·무기염류(~82% 시각화) 대부분 재흡수 + 잔여분 오줌 이동, 요소 약 67배 농축 원리 도우미(`180L → 1.5L`) 일치. |
| **당뇨병 환자 (`diabetes`)** | 포도당 `0.25 → 0.25 → 0.8`, 단백질 `7.5 → 0 → 0` | **PASS** | `decideReabsorption('glucose')`에서 세뇨관 재흡수 한계 초과로 잉여 포도당이 `collecting_duct`로 이동. 실측 텔레메트리: `오줌 포도당 검출 (13)`. |
| **단백뇨 (`proteinuria`)** | 단백질 `7.5 → 0.8 → 1.2`, 포도당 `0.1 → 0.1 → 0` | **PASS** | `canPassGlomerulus('protein')`에서 손상된 사구체 틈새로 약 40% 단백질 여과 허용 + 사구체 점선/손상 라벨 표시. 실측 텔레메트리: `오줌 단백질 검출 (5)`. |

---

## 3. 시각 자료·SVG 무결성 및 오프라인 번들 검증

1. **해부학적 구조 (`src/components/visuals/*`):**
   - `UrinarySystemSvg.tsx` (`viewBox="0 0 640 620"`): 복부 대동맥/대정맥 ↔ 콩팥동맥/콩팥정맥 ↔ 좌·우 콩팥 ↔ 오줌관 ↔ 방광 ↔ 요도가 클리핑 없이 연결되어 있음.
   - `KidneyCrossSectionSvg.tsx` (`viewBox="0 0 560 520"`): 바깥쪽 **콩팥 겉질**(`kidney_cortex`, `malpighian_corpuscle` 6개 배치) → 안쪽 **콩팥 속질**(`kidney_medulla`, 부채꼴 피라미드 내 `renal_tubule`·`collecting_duct`) → 안쪽 빈 공간 **콩팥깔때기**(`renal_pelvis`, 별도 `<g>` 클릭 타깃) → **오줌관**(`ureter`) 구조가 해부학적으로 정확함.
   - `MicroscopeViewCanvas.tsx` (`viewBox="0 0 640 500"`): H&E 염색 스타일(`×400` 원형 시야)로 말피기소체, 사구체, 보먼주머니, 세뇨관, 모세혈관, 집합관 개별 클릭 및 `blindMode` 지원.
   - `MolecularScaleSvg.tsx` (`viewBox="0 0 840 245"`): `적혈구(100) > 단백질(65) > [사구체 모세혈관 틈새 기준: 25] > 포도당(18) > 아미노산(14) > 요소(10) > 무기염류(6) > 물(4)` 7종 전체 표시 및 `proteinuria` 프리셋 연동 확인.
   - `AnatomyGallery.tsx`: 4종 시각 자료 통합 및 `OrganInfo` 상세/발문 팁 패널과 `blindMode` 연동 확인.
2. **7가지 물질 색상·도형 코드 통일:**
   - `SubstanceGlyph.tsx`, `SubstanceFilterBar.tsx`, `particleEngine.ts`, `MolecularScaleSvg.tsx`, `ConcentrationAnalyzer.tsx` 모두 동일한 7종 도형·색상(`rbc` 붉은 원반 `#E11D48`, `protein` 8각 보라색 다각형 `#7C3AED`, `glucose` 주황색 육각형 `#F59E0B`, `amino_acid` 청록색 오각형 `#06B6D4`, `urea` 노란색 삼각형 `#EAB308`, `salt` 초록색 다이아몬드 `#10B981`, `water` 파란색 물방울 `#3B82F6`) 사용 확인.
3. **외부 CDN/네트워크 의존성:**
   - `src/` 및 `index.html` 전체 정규식(`https?://`) 스캔 결과 **0건** (시스템 폰트 스택 및 `lucide-react` 로컬 번들 사용).

---

## 4. 빌드, 런타임 E2E 및 교사용 가이드 검수 결과

### A. 정적 타입 검사 및 프로덕션 단일 파일 빌드
- `npx.cmd tsc --noEmit`: **종료 코드 0 (TypeScript 오류 0건)**
- `npm.cmd run build` (`tsc -b && vite build`): **종료 코드 0**, `✓ 1595 modules transformed`, `dist/index.html 307.03 kB | gzip: 93.95 kB` (`vite-plugin-singlefile` 단일 HTML 오프라인 번들 생성 확인).

### B. 헤드리스 Chrome E2E 런타임 검증 (`http://localhost:3420` 및 `file:///D:/excretion_simulation/dist/index.html`)
- **개발 서버 (`npm.cmd run dev:excretion-sim`, 포트 `3420`):**
  - 런타임 JavaScript 예외(`pageExceptions`): **0건**
  - React/애플리케이션 콘솔 에러: **0건** (브라우저 기본 `/favicon.ico` 요청 404 1건 외 오류 없음)
  - 4개 탭 전환(`tabCount: 4`) 및 7종 물질 필터 바(`substanceBtnCount: 7`, `전체 물질 보기`) 정상 동작 확인.
  - 탭 2 (`AnatomyGallery`): SVG 요소 렌더링 및 `교사용 발문 팁` 패널 확인.
  - 탭 3 (`NephronSimulation`): 캔버스 고해상도 렌더링(`1000x560`), `1단계: 여과만 보기` → `2단계: 재흡수만 보기` → `3단계: 분비만 보기` → `전체 보기` 전환, `0.5x`/`1x`/`2x` 배속 및 재생/일시정지, 블라인드 모드(`?` 배지 **11개** 감지, `모두 공개` / `모두 가리기`), 정상(`요소 9 → 0`)·당뇨병(`오줌 포도당 검출 13`)·단백뇨(`오줌 단백질 검출 5`) 입자 텔레메트리 모두 정상 검증.
  - 탭 4 (`ConcentrationAnalyzer`): `당뇨병`(`0.8 g/100mL`), `단백뇨`(`1.2 g/100mL`), `정상인` 전환 시 표 및 막대 그래프 실시간 갱신 확인.
  - 교사 도구: `오개념 교정 OX 퀴즈 7문항` 모달에서 7문항 전체 응답 후 `7 / 7 정답` 결과 요약 확인, `판서 모드` 오버레이 열기/종료 확인.
- **오프라인 단일 번들 (`file:///D:/excretion_simulation/dist/index.html`):**
  - 제목(`중2 과학 [호흡과 배설] · 배설계 & 네프론 인터랙티브 시뮬레이션`) 및 4개 탭 마운트 정상, 콘솔/페이지 예외 **0건**.
- **서버 종료 확인:** 테스트 종료 후 `netstat -ano | Select-String ":3420"` 기준 `LISTENING` 프로세스 없음(클린 종료).

### C. `docs/TEACHER_GUIDE.md` UI 명칭 일치 확인
- 상단 프리셋(`정상인`, `당뇨병`, `단백뇨`), 4대 탭(`1. 노폐물의 생성과 배출`, `2. 배설계의 구조와 콩팥 단면`, `3. 네프론과 오줌 생성 원리`, `4. 성분 농도 비교 & 가상 진단`), 물질 필터(`전체 물질 보기`), 교사용 도구(`블라인드 퀴즈 ON/OFF`, `모두 공개`, `모두 가리기`, `판서 모드 ON/OFF`, `오개념 교정 OX 퀴즈 7문항`, `3단계 집중 포커스`), OX 퀴즈 7문항 정답(`X, X, X, O, X, O, O`)이 실제 UI 및 `excretionData.json`과 100% 일치함을 확인함.
