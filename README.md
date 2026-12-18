# Gato's Greyhawk Calendar (gatos-greyhawk-calendar)

이 모듈은 AI를 써서 만들었어요.

## 이게 뭐예요?

그레이호크(오어스) 공통력(CY) 달력이에요. 플레이어 목록 바로 위에 작은 패널이 생기고, 오늘이 며칠인지 모두에게 보여 줘요.

```
CY 570년 레디리트(11월) 1일 · 스타데이
08:00  가을          🌘 루나  🌘 셀레네
```

- **달력 구조**: 28일짜리 달 12개에 7일짜리 축제 4개(니드페스트, 그로우페스트, 리치페스트, 브루페스트)를 더해 1년이 364일이에요. 1년이 딱 52주라서 모든 달과 축제가 스타데이에 시작해요.
- **요일**: 스타데이, 선데이, 문데이, 갓즈데이, 워터데이, 어스데이, 프리데이.
- **계절**: 겨울, 봄, 초여름, 한여름, 가을.
- **두 달**: 루나는 28일, 셀레네는 91일 주기예요. 리치페스트 4일(한여름 밤)에는 둘 다 보름이고, 셀레네는 축제마다 4일째에 보름이 돼요. 달 아이콘에 마우스를 올리면 위상 이름과 다음 보름까지 남은 날이 보여요.
- 날짜 글자에 마우스를 올리면 영어 표기(예: Ready'reat 1, 570 CY)가 나와요. 축제 기간에는 패널 테두리가 금색으로 바뀌어요.

Foundry 13 코어 달력(`game.time.calendar`)도 그레이호크 달력으로 바꿔 둬요. 어떤 게임 시스템에서도 써요. 이 폴더의 모듈은 Foundry VTT 13 버전용이에요(`master` 브랜치).

## GM 버튼

패널 아래에 GM만 보는 버튼 줄이 있어요.

| 버튼 | 하는 일 |
|---|---|
| −1h / +1h / +8h / +1d | 월드 시간을 실제로 되돌리거나 흐르게 해요. 버프와 효과의 지속시간도 같이 줄어요. +8h는 하룻밤 휴식용이에요. |
| 📢 | 오늘 날짜, 시각, 계절, 달 위상을 채팅에 올려요. |
| 📅 | **달력 날짜 맞추기** 창을 열어요. |

### 달력 날짜 맞추기

"지금 이 순간이 이 날짜다"라고 달력을 맞추는 창이에요. 연도, 달(축제 포함), 일, 시각을 넣고 적용하면 돼요.

이 창은 월드 시간을 건드리지 않아요. 달력의 기준점만 옮기니까 걸려 있는 버프가 갑자기 만료되는 일이 없어요. 캠페인 시작 날짜를 정하거나 날짜를 바로잡을 때 쓰세요. 이야기 속에서 시간이 정말로 흘러야 할 때는 +1h / +8h / +1d 버튼을 쓰면 돼요.

## 매크로에서 쓰기

```js
const cal = game.modules.get("gatos-greyhawk-calendar").api;
cal.formatDate();                 // "CY 570년 레디리트(11월) 1일 · 스타데이"
cal.now();                        // { year, month, dayOfMonth, dayOfWeek, hour, minute, season, moons, ... }
await cal.setDate({ year: 570, month: 14, day: 1, hour: 8 }); // month는 축제를 포함한 0부터의 순번
```

`month` 순번은 니드페스트 0, 파이어시크 1, 레디잉 2, 콜드이븐 3, 그로우페스트 4, 플랜팅 5, 플록타임 6, 윌선 7, 리치페스트 8, 리핑 9, 굿먼스 10, 하베스터 11, 브루페스트 12, 패치월 13, 레디리트 14, 선셉 15예요.

## 설치

Foundry의 **모듈 설치 → 매니페스트 URL**에 아래 주소를 넣으세요.

```
https://raw.githubusercontent.com/snowcat0w0/gatos-greyhawk-calendar/master/module.json
```

## 참고 자료

- [Greyhawk calendar – Greyhawk Wiki](https://greyhawkonline.com/greyhawkwiki/Month)
- [Midsummer Day (Richfest 4)](https://greyhawkonline.com/greyhawkwiki/Midsummer_Day)
- [Great Moon's Glory](https://greyhawkonline.com/greyhawkwiki/Great_Moon%27s_Glory)
- [Dark Night](https://www.greyhawkonline.com/greyhawkwiki/Dark_Night)
