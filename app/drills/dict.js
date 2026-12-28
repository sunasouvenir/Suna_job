// 문장 속 단어 사전: 단어장 1,200개 밖에 있는데 예문에 나오는 단어들
// 형식: 단어|뜻. 불규칙 변화형은 따로 적어요(예: went|go의 과거: 갔다).
// addDict(text, true)는 기초 단어예요. 눌러서 뜻은 볼 수 있지만 "문장 속 단어" 목록에는 안 나와요.
window.DICT = {};
window.addDict = (text, basic) => text.trim().split('\n').forEach(line => {
  const i = line.indexOf('|'); if (i < 0) return;
  window.DICT[line.slice(0, i).trim()] = { ko: line.slice(i + 1).trim(), basic: !!basic };
});

// ── 기초 단어
addDict(`
a|하나의, 어떤
about|~에 대해, 약
after|~ 후에
again|다시
all|모든, 모두
also|또한
always|항상
am|~이다 (I와 함께)
an|하나의 (모음 앞)
and|그리고
another|또 하나의, 다른
any|어떤, 아무
anyone|누구든, 아무도
anything|무엇이든, 아무것도
are|~이다, 있다
around|주위에, 약
as|~처럼, ~로서, ~할 때
ask|묻다, 부탁하다
at|~에서, ~에
away|떨어져, 멀리
back|뒤로, 다시, 등
bad|나쁜
be|~이다, 있다
became|become의 과거: ~이 되었다
because|왜냐하면, ~ 때문에
become|~이 되다
been|be의 과거분사
before|~ 전에
began|begin의 과거: 시작했다
better|더 좋은, 더 잘 (good·well의 비교급)
best|가장 좋은, 가장 잘
big|큰
both|둘 다
bought|buy의 과거: 샀다
bring|가져오다, 데려오다
brought|bring의 과거: 가져왔다
but|그러나
buy|사다
by|~ 옆에, ~까지, ~에 의해
came|come의 과거: 왔다
can|~할 수 있다
can't|~할 수 없다
cannot|~할 수 없다
come|오다
could|~할 수 있었다, ~해 주실래요
couldn't|~할 수 없었다
day|날, 하루
did|do의 과거: 했다
didn't|~하지 않았다
do|하다
does|하다 (3인칭)
doesn't|~하지 않는다
don't|~하지 않는다, ~하지 마
done|do의 과거분사: 끝난, 한
down|아래로
each|각각의
eat|먹다
ate|eat의 과거: 먹었다
eaten|eat의 과거분사
enough|충분한, 충분히
even|~조차, 훨씬
ever|언젠가, 한 번이라도
every|모든, ~마다
everything|모든 것
far|멀리, 훨씬
few|몇몇의, 거의 없는
find|찾다, 알게 되다
found|find의 과거: 찾았다, 알게 됐다
first|첫 번째, 먼저
for|~을 위해, ~ 동안
from|~에서, ~부터
get|얻다, 받다, ~하게 되다
got|get의 과거: 얻었다, ~하게 됐다
give|주다
gave|give의 과거: 주었다
given|give의 과거분사
go|가다
goes|가다 (3인칭)
going|가는 중, ~할 예정
gone|go의 과거분사
went|go의 과거: 갔다
good|좋은
great|훌륭한, 큰
had|have의 과거: 가졌다, ~했었다
has|가지다 (3인칭), ~했다
have|가지다, ~했다
he|그 (남자)
he'll|그는 ~할 것이다
her|그녀를, 그녀의
here|여기
hey|이봐, 안녕
him|그를
his|그의
how|어떻게, 얼마나
i|나
i'd|나는 ~할 텐데, ~하고 싶다 (I would / I had)
i'll|나는 ~할 것이다
i'm|나는 ~이다
i've|나는 ~했다
if|만약 ~라면, ~인지
in|~ 안에
into|~ 안으로
is|~이다, 있다
it|그것
it's|그것은 ~이다
its|그것의
just|그냥, 방금, 딱
keep|계속하다, 유지하다
kept|keep의 과거: 유지했다
know|알다
knew|know의 과거: 알았다
known|know의 과거분사: 알려진
last|지난, 마지막의, 지속되다
let|~하게 하다
let's|~하자
like|좋아하다, ~처럼
little|작은, 조금
long|긴, 오래
look|보다, ~처럼 보이다
lot|많음 (a lot of: 많은)
made|make의 과거: 만들었다
make|만들다, ~하게 하다
man|남자, 사람
many|많은
may|~일지도 모른다, ~해도 된다
me|나를, 나에게
more|더 많은, 더
most|가장, 대부분의
much|많은, 훨씬
must|~해야 한다, ~임에 틀림없다
my|나의
myself|나 자신
need|필요하다
never|절대 ~않다
new|새로운
next|다음의
no|아니, 없는
not|~ 아니다
nothing|아무것도 ~않다
now|지금
of|~의
off|떨어져, 꺼진
often|자주
ok|좋아, 괜찮은
okay|좋아, 괜찮은
old|오래된, 나이 든
on|~ 위에, ~에
once|한 번, 한때
one|하나, 한 사람
only|오직, 유일한
or|또는
other|다른
our|우리의
out|밖으로
over|~ 위에, ~ 넘게, 끝난
own|자신의, 소유하다
people|사람들
please|제발, ~해 주세요
put|놓다, 두다
really|정말
right|오른쪽, 옳은, 바로
said|say의 과거: 말했다
same|같은
saw|see의 과거: 보았다
say|말하다
see|보다, 알다
seen|see의 과거분사
she|그녀
should|~해야 한다
so|그래서, 아주
some|약간의, 어떤
someone|누군가
something|무언가
sometimes|가끔
somebody|누군가
still|아직도, 여전히
such|그런, 그렇게
sure|확실한, 물론
take|가져가다, 타다, 걸리다
taken|take의 과거분사
took|take의 과거: 가져갔다, 걸렸다
tell|말해 주다
told|tell의 과거: 말해 주었다
than|~보다
that|그것, 저, ~라는 것
the|그
their|그들의
them|그들을
then|그때, 그러면
there|거기, ~이 있다
these|이것들, 이
they|그들
think|생각하다
thought|think의 과거: 생각했다, 생각
this|이것, 이
those|저것들, 그
time|시간, 번
to|~에게, ~로, ~하기 위해
today|오늘
tomorrow|내일
tonight|오늘 밤
too|너무, ~도
two|둘
up|위로
us|우리를
use|사용하다
used|use의 과거: 사용했다 (used to: ~하곤 했다)
very|매우
want|원하다
was|be의 과거: ~였다
way|방법, 길
we|우리
we'll|우리는 ~할 것이다
we're|우리는 ~이다
we've|우리는 ~했다
well|잘, 음
were|be의 과거: ~였다
what|무엇
when|언제, ~할 때
where|어디
which|어느 것, ~하는
while|~하는 동안
who|누구, ~하는 사람
why|왜
will|~할 것이다
with|~와 함께
would|~할 것이다, ~하곤 했다
year|해, 년
yes|네
yesterday|어제
yet|아직, 그러나
you|너, 당신
you'll|당신은 ~할 것이다
you're|당신은 ~이다
you've|당신은 ~했다
your|너의, 당신의
yourself|너 자신
won't|~하지 않을 것이다
isn't|~이 아니다
aren't|~이 아니다
wasn't|~이 아니었다
weren't|~이 아니었다
haven't|~하지 않았다
hasn't|~하지 않았다
wouldn't|~하지 않을 것이다
shouldn't|~하면 안 된다
that's|그것은 ~이다
there's|~이 있다
what's|무엇이 ~인가
he's|그는 ~이다
she's|그녀는 ~이다
they're|그들은 ~이다
they've|그들은 ~했다
they'll|그들은 ~할 것이다
you'd|당신은 ~할 텐데
here's|여기 ~이 있다
who's|누가 ~인가
o'clock|~시 (정각)
zero|영, 0
three|셋
four|넷
five|다섯
six|여섯
seven|일곱
eight|여덟
nine|아홉
ten|열
fifteen|열다섯
twenty|스물
thirty|서른
forty|마흔
fifty|쉰
hundred|백
thousand|천
million|백만
billion|10억
second|두 번째, 초
third|세 번째
fourth|네 번째
fifth|다섯 번째
tenth|열 번째
monday|월요일
tuesday|화요일
wednesday|수요일
thursday|목요일
friday|금요일
saturday|토요일
sunday|일요일
january|1월
february|2월
march|3월, 행진하다
april|4월
may|5월, ~일지도 모른다
june|6월
july|7월
august|8월
september|9월
october|10월
november|11월
december|12월
morning|아침
afternoon|오후
night|밤
week|주
month|달
hour|시간
minute|분
mom|엄마
dad|아빠
yeah|응
hello|안녕하세요
thanks|고마워요
`, true);

// ── 문장 속 단어
addDict(`
above|~ 위에
abroad|해외에
academic|학업의, 학문의
accept|받아들이다
access|접근, 이용
accident|사고
acronym|머리글자 약어
across|가로질러, 전체에 걸쳐
act|행동하다, 법
action|행동, 조치
ad|광고
adapt|적응하다, 맞추다
add|더하다
admit|인정하다
adult|어른
affect|영향을 주다
afford|여유가 있다
afraid|두려워하는
against|~에 반대하여, ~에 기대어
age|나이, 시대
ahead|앞에, 미리
ai|인공지능 (AI)
aid|도움, 원조
aim|목표, 겨냥하다
air|공기, 항공
airline|항공사
airport|공항
alarm|알람, 경보
alive|살아 있는
allergy|알레르기
allow|허락하다
almost|거의
alone|혼자
along|~을 따라
already|이미
amazing|놀라운
among|~ 사이에
amount|양, 금액
analysis|분석
analyst|분석가
anger|화, 분노
angry|화난
announce|발표하다
announcement|발표, 공지
annoying|짜증 나는
apartment|아파트
apology|사과
apologize|사과하다
app|앱
appear|나타나다, ~처럼 보이다
application|지원서, 앱
appreciate|고마워하다, 진가를 알다
approval|승인
architect|건축가
area|지역, 분야
arm|팔
army|군대
arrest|체포하다
arrival|도착
arrive|도착하다
arrow|화살표
art|예술, 미술
asia|아시아
asian|아시아의
aside|옆으로, 따로
asleep|잠든
athlete|운동선수
atm|현금 인출기
attack|공격
attendance|출석, 참석
auditor|감사관, 회계 감사인
automatic|자동의
average|평균
avoid|피하다
aware|알고 있는
background|배경
badge|배지, 출입증
bag|가방
baggage|수하물
ball|공
balloon|풍선
bank|은행
bankrupt|파산한
bar|술집, 막대
barely|겨우, 간신히
based|~에 기반한, ~에 있는
basic|기본의
basis|기초, 근거
battery|배터리
battle|전투, 싸움
bean|콩
beat|이기다, 때리다
beautiful|아름다운
behind|~ 뒤에
between|~ 사이에
bike|자전거
binding|구속력 있는
bird|새
birthday|생일
bit|조금
bite|물다, 한 입
blessing|축복
blue|파란
board|이사회, 게시판, 탑승하다
book|책, 예약하다
boot|부츠
bored|지루해하는
boring|지루한
boss|상사
bottle|병
bottom|맨 아래, 바닥
box|상자
breach|위반하다
bread|빵
breakfast|아침 식사
bridge|다리
bright|밝은, 똑똑한
british|영국의
broke|break의 과거: 깨졌다, 고장 났다
broken|부서진, 고장 난
bubble|거품
build|짓다
built|build의 과거: 지었다
building|건물
bus|버스
busan|부산 (지명)
business|사업, 회사, 업무
buyer|구매자
cafe|카페
cake|케이크
calendar|달력, 일정표
calm|침착한, 차분한
camera|카메라
campus|캠퍼스
cancellation|취소
candy|사탕
car|자동차
card|카드
care|관심, 돌봄, 신경 쓰다
careful|조심하는
carmaker|자동차 회사
case|경우, 사건, 상자
cast|던지다, 출연진
casual|격식 없는, 편한
cat|고양이
catch|잡다
caught|catch의 과거: 잡았다
cause|원인, 일으키다
center|중심, 센터
central|중앙의
ceo|최고 경영자
cereal|시리얼
ceremony|의식, 식
chaebol|재벌
chair|의자
channel|채널, 경로
charger|충전기
cheap|싼
cheer|환호하다, 응원하다
chef|요리사
child|아이
children|아이들
china|중국
chinese|중국의, 중국어
chip|칩, 감자칩
choi|최 (성씨)
choice|선택
choose|고르다
chose|choose의 과거: 골랐다
chosen|choose의 과거분사
circumstance|상황, 사정
city|도시
civil|시민의, 민간의
clap|박수 치다
class|수업, 반
classical|고전의, 클래식
clean|깨끗한, 청소하다
click|클릭하다
close|닫다, 가까운
closely|면밀히, 가깝게
closure|폐쇄
clothing|옷
coach|코치
code|규정, 코드
coffee|커피
cold|추운, 감기
collect|모으다
combine|결합하다
comfortable|편안한
comment|논평, 의견
committee|위원회
common|흔한, 공통의
company|회사
competitor|경쟁자
complete|완성하다, 완전한
completely|완전히
complex|복잡한
computer|컴퓨터
concentration|집중
concern|걱정, 관심사
concert|콘서트
condition|조건, 상태
conflict|갈등, 충돌
confused|혼란스러운
congratulations|축하해요
connect|연결하다
contagious|전염성의
contain|들어 있다, 포함하다
continue|계속하다
control|통제, 조절하다
cookie|쿠키
copier|복사기
copyright|저작권
core|핵심
corner|모퉁이, 구석
counter|계산대, 반박하다
country|나라
courage|용기
course|강좌, 과정, 코스
court|법원, 코트
cover|덮다, 다루다, 부담하다
coworker|동료
crash|충돌하다, 멈추다
create|만들다
credit|신용, 공로
crisis|위기
criticism|비판
critic|비평가, 비판하는 사람
crowd|군중
cry|울다
culture|문화
cup|컵
currency|통화, 화폐
cut|자르다, 줄이다
daily|매일의
damage|피해, 손상
dangerous|위험한
data|자료, 데이터
date|날짜
debt|빚
decade|10년
decide|결정하다
decision|결정
declare|선언하다, 신고하다
deep|깊은
deeply|깊이
defeat|패배, 이기다
degree|학위, 정도
delegation|대표단
delete|삭제하다
delicious|맛있는
denial|부인, 거부
deny|부인하다, 거절하다
dentist|치과 의사
departure|출발
depend|~에 달려 있다
description|설명, 묘사
design|디자인, 설계하다
designer|디자이너
destroy|파괴하다
detect|발견하다, 감지하다
develop|개발하다
die|죽다
diet|식단, 다이어트
difference|차이
different|다른
differ|다르다
digital|디지털의
dinner|저녁 식사
direct|직접적인, 지시하다
directions|길 안내, 지시
disagree|동의하지 않다
discipline|규율, 절제
discovery|발견
discussion|논의
disprove|반증하다
distract|집중을 방해하다
divide|나누다
division|부서, 분할
doctor|의사
dollar|달러
donation|기부, 기부금
door|문
double|두 배의
doubt|의심
downtown|시내
dr|박사, 의사 (Dr.)
draft|초안
draw|그리다, 끌다
drew|draw의 과거: 그렸다, 끌었다
drawn|draw의 과거분사
dress|옷, 입다
drink|마시다
drive|운전하다
drove|drive의 과거: 운전했다
drug|약
due|~ 때문에, 예정된, 기한인
dull|지루한, 둔한
during|~ 동안
dust|먼지
duty|의무, 업무
earlier|더 일찍, 이전에
earliest|가장 이른
earn|벌다, 얻다
ease|쉬움, 편안함
easier|더 쉬운
easily|쉽게
easy|쉬운
economic|경제의
economist|경제학자
economy|경제
education|교육
effect|효과, 영향
effort|노력
either|둘 중 하나, ~도
election|선거
electric|전기의
electrical|전기의
electricity|전기
electronic|전자의
emotion|감정
empty|빈
end|끝, 끝나다
energy|에너지
engine|엔진
engineer|기술자, 엔지니어
english|영어
enjoy|즐기다
enter|들어가다, 입력하다
entire|전체의
entrance|입구
entry|입장, 참가
equal|같은, 평등한
error|오류
essay|글, 에세이
estate|부동산, 재산
eu|유럽연합 (EU)
event|행사
everybody|모두
exam|시험
excel|뛰어나다, 엑셀
excellent|훌륭한
excuse|변명, 실례하다
exercise|운동, 연습
exit|출구
expect|기대하다, 예상하다
expectation|기대
expensive|비싼
experiment|실험
expert|전문가
explanation|설명
explore|탐구하다, 둘러보다
exporter|수출업자, 수출국
export|수출
extra|추가의
eye|눈
face|얼굴, 마주하다
failure|실패
fair|공정한, 박람회
fake|가짜의
fall|떨어지다, 가을
fell|fall의 과거: 떨어졌다
fallen|fall의 과거분사
false|틀린, 거짓의
family|가족
famous|유명한
fancy|고급의, 화려한
fan|팬, 선풍기
farmer|농부
farm|농장
fast|빠른, 빨리
father|아버지
fear|두려움
feature|특징, 기능
feeling|감정, 느낌
felt|feel의 과거: 느꼈다
feet|발들 (foot의 복수), 피트
foot|발
fellowship|장학금, 친목
festival|축제
fi|와이파이의 fi (Wi-Fi)
field|분야, 들판
fight|싸우다
fill|채우다
film|영화
final|마지막의
financial|재정의, 금융의
finding|조사 결과
fine|괜찮은, 벌금
finish|끝내다
fire|불, 해고하다
firm|회사, 단단한
fit|맞다, 건강한
fix|고치다
flaw|결함
flower|꽃
flu|독감
fly|날다, 비행기로 가다
flew|fly의 과거: 날았다
follow|따르다
food|음식
forced|강요된, 억지로 하는
forget|잊다
forgot|forget의 과거: 잊었다
forgotten|forget의 과거분사
formal|격식 있는
forum|포럼, 토론회
founder|창업자
free|무료의, 자유로운
fresh|신선한
friend|친구
friendly|친절한
fries|감자튀김
front|앞
froze|freeze의 과거: 얼었다, 멈췄다
freeze|얼다, 동결하다
fruit|과일
fuel|연료
full|가득 찬
fully|완전히
fund|자금, 기금
furniture|가구
further|더, 추가의
gain|얻다
game|게임, 경기
garage|차고
gather|모이다, 모으다
general|일반적인
gentle|부드러운, 온화한
gently|부드럽게
gift|선물
glass|유리, 잔
glasses|안경
global|세계적인
glove|장갑
gold|금
government|정부
grab|붙잡다
gradually|점차
graduate|졸업생, 졸업하다
grandmother|할머니
grant|주다, 승인하다
grasp|이해하다, 움켜쥐다
greed|탐욕
greet|인사하다, 맞이하다
grew|grow의 과거: 자랐다
grown|grow의 과거분사
ground|땅, 바닥
group|무리, 그룹
grow|자라다, 성장하다
growth|성장
guide|안내, 안내서
guideline|지침
gym|체육관, 헬스장
habit|습관
hair|머리카락
half|절반
hall|홀, 강당
hallway|복도
han|한 (성씨)
hand|손, 건네주다
handy|편리한
happen|일어나다
happiness|행복
hard|어려운, 열심히
hardly|거의 ~않다
harmful|해로운
hat|모자
hate|싫어하다
head|머리, 향하다
health|건강
healthy|건강한
hear|듣다
heard|hear의 과거: 들었다
heat|열, 더위
heavy|무거운
height|높이, 키
held|hold의 과거: 열었다, 잡았다
helmet|헬멧
helpful|도움이 되는
hide|숨기다
high|높은
highly|매우, 높이
hiking|등산
history|역사
hit|치다, 타격을 주다
hold|잡다, 열다 (회의를)
home|집
hometown|고향
homework|숙제
honesty|정직
honey|꿀
honored|영광으로 생각하는
hot|뜨거운, 더운
hotel|호텔
house|집
hr|인사부 (HR)
hungry|배고픈
hurt|다치게 하다, 아프다
ice|얼음
id|신분증
identity|정체성, 신원
illegal|불법의
image|이미지, 모습
import|수입, 수입하다
importance|중요성
impressed|감명받은
impressive|인상적인
inc|주식회사 (Inc.)
include|포함하다
inconvenience|불편
independent|독립적인
indoors|실내에서
industry|산업
information|정보
initial|처음의
inside|안에
institution|기관
instructions|설명서, 지시
instrument|악기, 도구
international|국제적인
internet|인터넷
invest|투자하다
investigation|조사
investor|투자자
italian|이탈리아의
jacket|재킷
jail|감옥에 가두다
japan|일본
japanese|일본의, 일본어
jargon|전문 용어
jeju|제주 (지명)
job|일, 직업
john|존 (이름)
join|가입하다, 함께하다
journalist|기자
journey|여정
judge|판사, 판단하다
kang|강 (성씨)
kid|아이
kilogram|킬로그램
kim|김 (성씨)
kind|친절한, 종류
kitchen|부엌
korea|한국
korean|한국의, 한국어
lab|실험실
lack|부족
ladder|사다리
laid|lay의 과거: 놓았다, 해고했다 (laid off)
lay|놓다
language|언어
large|큰
laughter|웃음
law|법
lawyer|변호사
lead|이끌다
led|lead의 과거: 이끌었다
leader|지도자
leadership|리더십
leak|새다, 유출하다
least|가장 적은
leave|떠나다, 남기다
left|leave의 과거: 떠났다, 남겼다 / 왼쪽
legal|법률의, 합법적인
lend|빌려주다
lent|lend의 과거: 빌려주었다
lender|대출 기관
less|더 적은
letter|편지, 글자
level|수준, 단계
library|도서관
license|면허, 허가
life|삶, 생명
lives|life의 복수: 삶들 / 살다
lifetime|평생
lift|들어 올리다
light|빛, 가벼운
limit|한도, 제한하다
lincoln|링컨 (이름)
line|줄, 선
link|연결하다, 링크
linkwell|링크웰 (회사 이름)
listener|청취자
live|살다, 생방송의
living|생활, 살아 있는
lock|잠그다
log|기록하다 (log in: 로그인하다)
login|로그인
logo|로고
london|런던 (지명)
lose|잃다, 지다
lost|lose의 과거: 잃었다, 졌다 / 길을 잃은
loss|손실
lottery|복권
love|사랑하다
low|낮은
lower|낮추다, 더 낮은
luxury|고급, 사치
machine|기계
magazine|잡지
maintain|유지하다
manage|해내다, 관리하다
manufacturer|제조업체
margin|여백, 이윤
market|시장
mask|마스크
match|경기, 어울리다
material|자료, 재료
matter|문제, 중요하다
mayor|시장 (도시의)
mean|의미하다
meant|mean의 과거: 의미했다
measure|측정하다, 조치
media|언론, 매체
medicine|약
meet|만나다
met|meet의 과거: 만났다
member|회원, 구성원
memorable|기억에 남는
memory|기억
men|man의 복수: 남자들
middle|가운데
midnight|자정
might|~일지도 모른다
mike|마이크 (이름)
milk|우유
mind|마음, 꺼리다
mine|나의 것
minimum|최소
minister|장관
miracle|기적
mirror|거울
miss|놓치다, 그리워하다
mobile|휴대용의, 모바일
model|모델, 모형
modern|현대의
moment|순간
money|돈
monthly|매달의
mostly|대부분
move|움직이다, 이사하다
movie|영화
mr|~씨 (남성)
mrs|~씨 (기혼 여성)
ms|~씨 (여성)
museum|박물관
music|음악
name|이름
nation|국가
national|국가의
naturally|자연스럽게
near|가까운
neatly|깔끔하게
necessary|필요한
negative|부정적인
negotiator|협상가
network|네트워크, 인맥
newspaper|신문
nice|좋은
nobody|아무도 ~않다
noise|소음
noisy|시끄러운
noon|정오
normal|보통의
nurse|간호사
nursing|간호
obstacle|장애물
occasion|경우, 행사
ocean|바다
oil|기름
online|온라인
open|열다, 열린
oppose|반대하다
opposition|반대, 야당
option|선택지
osaka|오사카 (지명)
otherwise|그렇지 않으면
outdoor|야외의
outside|밖에
overfishing|남획
pack|싸다, 꾸리다
page|쪽, 페이지
paid|pay의 과거: 지불했다
paint|칠하다, 페인트
pajamas|잠옷
panelist|토론자
pangyo|판교 (지명)
paper|종이, 논문
paperwork|서류 작업
parent|부모
paris|파리 (지명)
park|공원, 주차하다
partner|파트너, 동업자
party|파티, 정당
pass|지나가다, 통과하다
past|과거, 지난
pattern|패턴, 양식
peak|정점, 가장 바쁜
pearl|진주
pen|펜
percent|퍼센트
perfect|완벽한
period|기간
permanent|영구적인
person|사람
phase|단계
phone|전화
photo|사진
piano|피아노
pick|고르다, 줍다
picnic|소풍
pie|파이
pizza|피자
place|장소, 놓다
plain|평범한, 쉬운
plan|계획
plane|비행기
plant|공장, 식물, 심다
plastic|플라스틱
play|놀다, 연주하다
poem|시
police|경찰
political|정치의
politician|정치인
pool|수영장
poor|가난한, 나쁜
popular|인기 있는
port|항구
positive|긍정적인
postcard|엽서
post|게시하다, 올리다
power|힘, 전력
powerful|강력한
praise|칭찬
precise|정확한
preparation|준비
present|발표하다, 현재의, 선물
president|대통령, 사장
press|언론, 누르다
pressure|압박
previous|이전의
privacy|사생활
prize|상
process|과정
produce|생산하다
production|생산
professional|전문적인, 전문가
professionalism|전문성
professor|교수
program|프로그램
progress|진전
project|프로젝트
projector|프로젝터
promise|약속
proof|증거
propose|제안하다
protect|보호하다
provide|제공하다
public|대중, 공공의
pull|당기다
puppy|강아지
push|밀다
quick|빠른
quickly|빨리
quiet|조용한
rain|비
ran|run의 과거: 달렸다, 운영했다
rang|ring의 과거: 울렸다
ring|울리다, 반지
range|범위
rapidly|빠르게
rate|비율, 요금
rather|오히려, 꽤
rational|합리적인
raw|날것의
reach|도달하다, 연락하다
reaction|반응
read|읽다
real|진짜의
realize|깨닫다
receive|받다
recent|최근의
record|기록, 녹음하다
recover|회복하다
recycle|재활용하다
reduce|줄이다
reform|개혁
refuse|거절하다
region|지역
registration|등록
regulation|규정
reject|거절하다
relax|쉬다, 긴장을 풀다
release|공개하다, 발표하다
rely|의지하다
remain|남다, 여전히 ~이다
remarkable|놀라운
remote|원격의, 외딴
remotely|원격으로
remove|없애다
renew|갱신하다
repaid|repay의 과거: 갚았다
repay|갚다
reply|답장
request|요청
require|요구하다
requirement|요구 조건
research|연구, 조사
reservation|예약
respect|존중하다
response|응답, 반응
responsibility|책임
rest|휴식, 나머지
restaurant|식당
reward|보상
rhyme|운, 각운
rice|밥, 쌀
ride|타다
rode|ride의 과거: 탔다
risk|위험
risky|위험한
river|강
road|길, 도로
role|역할
roll|굴러가다
rome|로마 (지명)
room|방, 공간
rose|rise의 과거: 올랐다 / 장미
round|둥근, 회차
rumor|소문
run|달리다, 운영하다
rush|서두르다
safe|안전한
safely|안전하게
salesperson|판매원
sang|sing의 과거: 노래했다
sing|노래하다
sat|sit의 과거: 앉았다
sit|앉다
satisfy|만족시키다
save|구하다, 아끼다, 저장하다
savings|저축
scandal|스캔들
scene|장면
school|학교
scientist|과학자
scissors|가위
screen|화면
script|대본
season|계절, 시즌
section|부분, 구역
security|보안
seem|~처럼 보이다
select|선택하다
selection|선택, 선정
sell|팔다
sold|sell의 과거: 팔았다
seminar|세미나
senator|상원 의원
send|보내다
sent|send의 과거: 보냈다
senior|선배의, 고위의
sense|감각, 의미
sentence|문장
seoul|서울 (지명)
separate|분리된, 따로
serious|심각한, 진지한
serve|제공하다, 근무하다
set|정하다, 놓다
settle|해결하다, 정착하다
several|몇몇의
sheet|종이 한 장, 시트
shoe|신발
shop|가게
short|짧은
shortly|곧
show|보여주다, 공연
shown|show의 과거분사
shuttle|셔틀버스
side|쪽, 측면
sigh|한숨
silence|침묵
silent|조용한
single|단 하나의
sink|가라앉다, 싱크대
site|장소, 현장, 사이트
situation|상황
size|크기
skill|기술, 능력
skin|피부
skip|건너뛰다
sleep|자다
slept|sleep의 과거: 잤다
sleepy|졸린
slight|약간의
slogan|구호, 슬로건
slow|느린
small|작은
smart|똑똑한
smartphone|스마트폰
smell|냄새가 나다
smoke|연기, 담배 피우다
smoothly|순조롭게
snack|간식
soccer|축구
social|사회의, 사교의
software|소프트웨어
solar|태양의
solve|풀다, 해결하다
song|노래
soon|곧
sooner|더 빨리
sorry|미안한
sound|소리, ~처럼 들리다
source|출처, 원천
space|공간
speak|말하다
special|특별한
speed|속도
spend|쓰다 (돈·시간)
spent|spend의 과거: 썼다
spill|쏟다
split|나누다, 분열하다
sport|스포츠
spot|장소, 발견하다
spread|퍼지다
spring|봄
square|광장, 정사각형
stable|안정적인
stack|더미, 쌓다
stadium|경기장
standard|기준
star|별, 스타
start|시작하다
startup|신생 기업
state|상태, 주, 말하다
statement|성명, 진술
station|역
statue|조각상
stay|머물다
steel|강철
step|단계, 걸음
steve|스티브 (이름)
sticky|끈적한
stop|멈추다
storage|저장, 보관
storm|폭풍
straight|곧장, 똑바로
strange|이상한
strategy|전략
strawberry|딸기
streaming|스트리밍
street|거리
strict|엄격한
strictly|엄격하게
strike|파업, 치다
struck|strike의 과거: 쳤다, 강타했다
struggle|애쓰다, 고생하다
student|학생
study|공부하다, 연구
style|방식, 스타일
subway|지하철
success|성공
successful|성공적인
successfully|성공적으로
suffer|고통받다, 겪다
sugar|설탕
sum|합계, 금액
summer|여름
sun|해
survive|살아남다
suspect|의심하다
switch|바꾸다, 전환
system|체계, 시스템
table|탁자, 표
tag|꼬리표
talent|재능
tape|테이프
taught|teach의 과거: 가르쳤다
tax|세금
taxi|택시
taxpayer|납세자
tea|차
teach|가르치다
teamwork|협동
tech|기술 (technology)
technical|기술적인
technology|기술
teenager|십 대
tend|~하는 경향이 있다
tender|입찰
tension|긴장
term|용어, 기간, 조건
terrible|끔찍한
test|시험
textbook|교과서
th|~번째 (5th 등)
thai|태국의
theater|극장
theme|주제
theory|이론
thing|것, 물건
threaten|위협하다
threw|throw의 과거: 던졌다
throw|던지다
through|~을 통해, ~을 지나
tie|넥타이, 관계, 묶다
timesheet|근무 시간 기록표
tip|팁, 조언
tired|피곤한
tire|타이어
title|제목, 직함
tokyo|도쿄 (지명)
tool|도구
top|맨 위, 최고의
touch|만지다, 연락
tough|힘든, 거친
tour|여행, 견학
tourism|관광 산업
tracking|추적
trade|무역, 거래
train|기차, 훈련하다
translation|번역
travel|여행하다
traveler|여행자
treaty|조약
truly|진심으로, 정말로
trust|믿다, 신뢰
truth|진실
try|시도하다, 노력하다
turn|돌다, 차례
tv|텔레비전
twice|두 번
typing|타자
uh|어 (말을 고를 때)
um|음 (말을 고를 때)
un|유엔 (UN)
unable|~할 수 없는
unattended|방치된
uncle|삼촌
unclear|불분명한
under|~ 아래에
undergo|겪다, 받다
understand|이해하다
understood|understand의 과거: 이해했다
unfair|불공평한
union|노조, 연합
unit|단위, 부대
unite|연합하다
university|대학교
unless|~하지 않으면
unplug|플러그를 뽑다
unread|읽지 않은
unsure|확신이 없는
until|~까지
unused|쓰지 않은
unusual|특이한
upon|~ 위에, ~하자마자
useful|유용한
user|사용자
usually|보통
value|가치
vary|다르다, 다양하다
victory|승리
video|영상
vietnam|베트남
view|견해, 경치
viewer|시청자
vinyl|비닐, 레코드판
visa|비자
visit|방문하다
vitamin|비타민
vote|투표하다
voter|유권자
wage|임금
wake|깨다
woke|wake의 과거: 깼다
walk|걷다
wall|벽
warm|따뜻한
warn|경고하다
waste|낭비하다, 쓰레기
watch|보다, 시계
water|물
wave|파도, 흔들다
weak|약한
wear|입다
wore|wear의 과거: 입었다
wedding|결혼식
weekend|주말
weekly|매주의
wet|젖은
whatever|무엇이든
wheelchair|휠체어
whether|~인지
whole|전체의
wholly|완전히
wi|와이파이의 wi (Wi-Fi)
widely|널리
wife|아내
win|이기다
won|win의 과거: 이겼다
wind|바람
window|창문
winner|우승자
winter|겨울
wire|전선
wish|바라다
within|~ 이내에
without|~ 없이
witness|목격자
woman|여자
women|woman의 복수: 여자들
word|단어, 말
work|일하다, 효과가 있다
worker|노동자, 직원
world|세계
worldwide|전 세계에
worry|걱정하다
worse|더 나쁜
worst|가장 나쁜
wrap|싸다, 마무리하다
write|쓰다
wrote|write의 과거: 썼다
written|write의 과거분사: 쓰인
wrong|틀린
young|젊은
zone|구역
`);

// ── 문법 · 독해 · 마스터 코스 문장에 나오는 단어
addDict(`
fun|재미
lecture|강의
patriotic|애국적인
per|~당, ~마다
red|빨간
shelf|선반
spoke|speak의 과거: 말했다
stood|stand의 과거: 섰다
stand|서다, 견디다
strong|강한
underwrote|underwrite의 과거: 보증했다, 인수했다
withdrew|withdraw의 과거: 인출했다, 철회했다
besides|게다가, ~ 외에도
beside|~ 옆에
bitterly|몹시, 쓰라리게
bullet|총알
bush|덤불
compliment|칭찬
complement|보완하는 것
convenience|편리, 편의
disguise|변장
economical|절약되는, 경제적인
especially|특히
leg|다리
mile|마일 (약 1.6km)
moon|달
nail|못, 손톱
patience|인내, 참을성
patient|환자, 참을성 있는
piece|조각
pig|돼지
regarding|~에 관하여
regards|안부 (Best regards: 이메일 끝인사)
regret|후회하다, 유감스럽게 생각하다
remind|생각나게 하다
sensitive|예민한
sensible|분별 있는
simply|간단히, 그냥
straw|지푸라기, 빨대
supposed|~하기로 되어 있는
wide|넓은
wonder|궁금하다, 놀라움
worth|~할 가치가 있는
addition|추가 (in addition: 게다가)
additional|추가의
although|비록 ~이지만
assistance|도움
beach|해변
belt|벨트, 안전띠
black|검은
block|막다
born|태어난
burger|햄버거
cabinet|수납장
certificate|증명서
compatible|호환되는
complain|불평하다
contest|대회
cooperation|협조
disappointing|실망스러운
dog|개
download|내려받다
emergency|비상
enthusiastic|열정적인
exactly|정확히
exciting|신나는
excited|신이 난
extensive|광범위한
extremely|극도로
fasten|매다, 채우다
generous|너그러운, 후한
herself|그녀 자신
hesitate|망설이다
informative|유익한
ink|잉크
inspection|점검
keyboard|키보드
knowledge|지식
locate|위치시키다, 찾다
located|~에 위치한
mistakenly|실수로
negotiation|협상
neither|어느 것도 ~않다
nor|~도 아니다 (neither A nor B)
officially|공식적으로
official|공식적인, 관계자
oh|아, 오
rarely|거의 ~않는
refer|참고하다, 언급하다
refrain|삼가다
regardless|~와 상관없이
renovation|보수 공사
responsible|책임 있는
risen|rise의 과거분사: 오른
rise|오르다
sandwich|샌드위치
sea|바다
secure|안전한, 확보하다
seldom|좀처럼 ~않는
since|~ 이후로, ~ 때문에
submission|제출
surprisingly|놀랍게도
throughout|~ 내내, 곳곳에
typhoon|태풍
whereas|반면에
whichever|어느 쪽이든
whoever|누구든
whom|누구를 (who의 목적격)
whomever|누구에게든
whose|누구의, 그 ~의
ability|능력
achievement|성과
activity|활동
adopt|채택하다
advise|조언하다
ago|~ 전에
assemble|조립하다, 모이다
avenue|대로, ~가
baker|제빵사
balcony|발코니
ballroom|연회장
barista|바리스타
bedroom|침실
bell|종, 벨
bet|확신하다, 내기하다
boost|높이다
brother|형제
buffet|뷔페
byte|바이트
cable|케이블
cartridge|카트리지
category|분류
caterer|출장 요리 업체
caution|주의
certification|자격증, 인증
chain|체인점, 사슬
cheese|치즈
chief|최고의, 우두머리
club|동호회, 클럽
cola|콜라
collar|옷깃
color|색
com|닷컴 (웹 주소)
communication|의사소통
community|지역 사회, 공동체
completion|완료
complicated|복잡한
confirmation|확인
connection|연결
coordinator|담당자, 진행자
correct|올바른, 고치다
cosmetics|화장품
creative|창의적인
crumb|부스러기
current|현재의
dancer|무용수
dear|친애하는 (편지 첫머리)
definitely|분명히
deluxe|고급의
demonstration|시연
dietary|식단의, 식이
difficult|어려운
disconnect|연결을 끊다
district|구역, 지구
dong|동 (한국 주소)
east|동쪽
else|그 밖의, 다른
employ|고용하다
existing|기존의
extension|내선 번호, 연장
flexibility|유연성
foundation|재단, 기초
frozen|얼린
garden|정원
grand|웅장한
graphic|그래픽
green|초록의
harbor|항구
hi|안녕
hive|벌집
huge|거대한
human|사람의, 인간
husband|남편
illustration|삽화
institute|연구소, 기관
internship|인턴 과정
intranet|사내 전산망
invitation|초대장
it'll|그것은 ~할 것이다
itself|그것 자체
juice|주스
karaoke|노래방
king|왕
kit|세트, 도구 한 벌
labor|노동
layout|배치
loading|싣기, 하역
loaf|빵 한 덩이
marked|표시된
marker|마커, 표시
memo|메모, 회람
mixed|섞인
navy|남색
notebook|공책
optional|선택의
orange|오렌지
organizer|주최자
original|원래의
participant|참가자
pickup|수령, 픽업
pipe|배관
plaza|광장
plus|더하기, 게다가
possible|가능한
potato|감자
predictable|예측 가능한
private|개인의, 사적인
probably|아마
promotional|홍보의
quantity|수량
queen|여왕
quite|꽤
re|~에 관하여 (이메일 제목)
reader|독자
regional|지역의
renewable|재생 가능한
representative|직원, 대표자
reprint|재인쇄하다
resource|자원, 자료
restock|다시 채우다
restroom|화장실
riverside|강변
ro|~로 (한국 도로명)
robot|로봇
rooftop|옥상
scratch|흠집
sd|SD (메모리 카드)
series|연속, 시리즈
shut|닫다
sick|아픈
similar|비슷한
slice|조각
standing|서 있는, 상설의
stressed|스트레스를 받은
strongly|강하게
studio|작업실, 스튜디오
subject|제목, 주제
subtotal|소계
suite|스위트룸, 묶음
sunrise|일출
sweet|달콤한
text|글, 문자
themselves|그들 자신
tight|빠듯한, 꽉 끼는
total|합계, 전체의
tower|탑
traditional|전통적인
tree|나무
trial|시험 사용, 재판
triple|세 배의
twelve|열둘
typical|전형적인
unfortunately|안타깝게도
urban|도시의
various|다양한
weekday|평일
white|하얀
whiteboard|화이트보드
wireless|무선의
workspace|작업 공간
workweek|주간 근무일
`);

// ── 모양이 비슷해도 뜻이 따로 있는 단어
addDict(`
bed|침대
wing|날개, 부속 건물
west|서쪽
former|이전의, 전직
officer|임원, 경찰관
owner|주인
shower|샤워, 소나기
maker|제조사, 만드는 사람
driver|운전자
builder|건설업자
caller|전화한 사람
researcher|연구원
singer|가수
supporter|지지자
writer|작가
later|나중에
latest|최신의
goods|상품
news|소식, 뉴스
development|개발
management|경영, 관리
housing|주택
timing|시기, 타이밍
mining|채굴, 광업
accounting|회계
marketing|마케팅
lovely|사랑스러운
costly|비싼
interested|관심 있는
interesting|흥미로운
shopping|쇼핑
following|다음의, ~ 후에
pleased|기쁜
surprised|놀란
satisfied|만족한
qualified|자격을 갖춘
skilled|숙련된
detailed|자세한
limited|제한된
demanding|힘든, 까다로운
rewarding|보람 있는
packaging|포장
noted|note의 과거: 적었다, 언급했다 / 유명한
noting|언급하며, 주목하며
`);

// 원형 찾기: 문장 속 모양(-s, -ed, -ing, -er, -ly, 's)에서 사전에 있는 모양을 찾아요.
// has(x)가 참인 첫 후보를 돌려줘요. 못 찾으면 null.
window.lemmaOf = (raw, has) => {
  const t = String(raw).toLowerCase().replace(/[’]/g, "'");
  if (has(t)) return t;
  const b = t.replace(/'s$|'$/, '');
  const c = [b];
  const add = (cond, ...xs) => { if (cond) c.push(...xs); };
  add(/ies$/.test(b), b.slice(0, -3) + 'y');
  add(/ied$/.test(b), b.slice(0, -3) + 'y');
  add(/ier$/.test(b), b.slice(0, -3) + 'y');
  add(/iest$/.test(b), b.slice(0, -4) + 'y');
  add(/ily$/.test(b), b.slice(0, -3) + 'y');
  add(/s$/.test(b) && !/ss$/.test(b), b.slice(0, -1));
  add(/es$/.test(b), b.slice(0, -2));
  add(/ed$/.test(b), b.slice(0, -1), b.slice(0, -2));
  add(/(.)\1ed$/.test(b), b.slice(0, -3));
  add(/ing$/.test(b) && b.length > 4, b.slice(0, -3) + 'e', b.slice(0, -3));
  add(/(.)\1ing$/.test(b), b.slice(0, -4));
  add(/er$/.test(b), b.slice(0, -2), b.slice(0, -1));
  add(/(.)\1er$/.test(b), b.slice(0, -3));
  add(/(.)\1est$/.test(b), b.slice(0, -4));
  add(/ves$/.test(b), b.slice(0, -3) + 'f', b.slice(0, -3) + 'fe');
  add(/est$/.test(b), b.slice(0, -3), b.slice(0, -2));
  add(/ly$/.test(b), b.slice(0, -2));
  add(/ally$/.test(b), b.slice(0, -4));
  add(/ment$/.test(b), b.slice(0, -4));
  for (const x of c) if (x.length > 1 && has(x)) return x;
  return null;
};
