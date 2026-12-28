// 말문 프리미엄 · 마스터 코스
// 단계마다 표현 24개(레슨 3개 × 8개) + 졸업 시험.
// 표현 형식: 표현|뜻|빈칸 문장(___)|해석|정답|오답1/오답2/오답3|설명
window.MASTER = [];
window.addStage = (meta, text) => {
  const items = text.trim().split('\n').map((line, i) => {
    const [t, ko, q, qko, a, wrong, tip] = line.split('|').map(s => s.trim());
    return { id: meta.id + '-' + i, t, ko, q, qko, a, wrong: wrong.split('/').map(s => s.trim()), tip };
  });
  window.MASTER.push(Object.assign({}, meta, { items }));
};

addStage({ id: 'm1', n: 1, name: '짝꿍 표현', en: 'Collocations', ic: 'link',
  sub: '단어끼리 붙어 다니는 짝을 알면 문장이 원어민처럼 자연스러워져요. "결정을 하다"는 do가 아니라 make예요.' }, `
make a decision|결정하다|We need to ___ a decision by Friday.|금요일까지 결정해야 해요.|make|do/take/give|decision은 make와 짝이에요. "do a decision"은 원어민 귀에 어색하게 들려요.
take a break|잠깐 쉬다|Let's ___ a short break and come back at three.|잠깐 쉬었다가 3시에 다시 모여요.|take|make/do/give|쉬는 시간은 "가져가는(take)" 거예요. take a rest, take a nap도 같은 짝이에요.
do research|조사하다|I need to ___ some research before the meeting.|회의 전에 조사를 좀 해야 해요.|do|make/take/play|research, homework, business는 do와 짝이에요. "make research"는 틀린 표현이에요.
heavy traffic|교통 체증이 심한|Sorry I'm late. The traffic was really ___ this morning.|늦어서 죄송해요. 오늘 아침 차가 정말 많이 막혔어요.|heavy|strong/thick/big|차가 많은 건 "무거운(heavy)" 교통이에요. heavy rain(폭우)도 같은 짝이에요.
strong coffee|진한 커피|I need a cup of ___ coffee to wake up.|잠을 깨려면 진한 커피 한 잔이 필요해요.|strong|heavy/thick/deep|진한 커피와 차는 strong이에요. 연한 건 weak coffee예요.
pay attention|주의를 기울이다|Please ___ attention to the safety instructions.|안전 수칙에 주의를 기울여 주세요.|pay|do/make/take|주의는 "지불하는(pay)" 거예요. 그만큼 값진 것이라는 느낌이에요.
make a mistake|실수하다|Everyone ___ mistakes when learning a language.|언어를 배울 때는 누구나 실수를 해요.|makes|does/takes/gets|mistake는 make와 짝이에요. "do a mistake"는 한국 학습자가 자주 하는 실수예요.
keep a promise|약속을 지키다|She always ___ her promises.|그녀는 항상 약속을 지켜요.|keeps|protects/holds/saves|"지키다"라고 protect를 쓰면 안 돼요. 약속은 keep(지키다), break(어기다)예요.
catch a cold|감기에 걸리다|Wear a jacket, or you'll ___ a cold.|재킷 입어요, 안 그러면 감기 걸려요.|catch|take/hold/meet|감기는 날아다니는 걸 "잡는(catch)" 느낌이에요. get a cold도 쓸 수 있어요.
take a photo|사진을 찍다|Could you ___ a photo of us?|저희 사진 좀 찍어 주실래요?|take|make/do/draw|사진은 take예요. 한국어 "찍다"에 끌려 다른 동사를 쓰지 않게 조심해요.
save time|시간을 아끼다|Booking online will ___ you a lot of time.|온라인으로 예약하면 시간이 많이 절약돼요.|save|keep/hold/win|시간과 돈은 save예요. save you time처럼 사람을 넣어 "~의 시간을 아껴 주다"로도 써요.
meet a deadline|마감을 맞추다|We worked late to ___ the deadline.|마감을 맞추려고 늦게까지 일했어요.|meet|keep/catch/match|마감은 "만나는(meet)" 거예요. 놓치면 miss the deadline이에요.
raise a question|질문을 제기하다|Her report ___ an important question about costs.|그녀의 보고서는 비용에 관한 중요한 질문을 던졌어요.|raised|rose/lifted/grew|무언가를 들어 올리면 raise, 저절로 오르면 rise예요. 질문은 누군가 꺼내는 거라 raise예요.
reach an agreement|합의에 이르다|After hours of talks, they finally ___ an agreement.|몇 시간의 협상 끝에 마침내 합의에 이르렀어요.|reached|arrived/touched/came|합의는 도착하듯 reach해요. arrive는 뒤에 at이 필요하고, come은 to가 필요해요.
take responsibility|책임을 지다|The manager ___ full responsibility for the error.|매니저가 그 실수에 대한 책임을 전적으로 졌어요.|took|made/did/carried|책임은 떠안는 거라 take예요. take full responsibility가 한 덩어리로 자주 나와요.
high quality|품질이 높은|Our products are known for their ___ quality.|저희 제품은 높은 품질로 알려져 있어요.|high|tall/big/strong|품질, 가격, 수준은 high/low예요. tall은 키나 건물에만 써요.
a wide range|폭넓은 범위|The store offers a ___ range of products.|그 가게는 다양한 제품을 팔아요.|wide|long/tall/thick|range는 폭이라 wide예요. a wide range of는 "다양한"이라는 뜻으로 토익에 자주 나와요.
bitterly cold|살을 에는 듯 추운|It was ___ cold, so we stayed inside.|살을 에는 듯 추워서 안에 있었어요.|bitterly|sourly/sharply/heavily|추위는 "쓰게(bitterly)" 춥다고 해요. 맛 표현이 날씨에 붙는 재밌는 짝이에요.
deeply sorry|진심으로 미안한|We are ___ sorry for the inconvenience.|불편을 드려 진심으로 죄송합니다.|deeply|highly/strongly/heavily|감정은 deeply(깊이)와 짝이에요. deeply grateful, deeply moved도 같아요.
highly recommend|강력히 추천하다|I ___ recommend this restaurant.|이 식당 강력 추천해요.|highly|deeply/heavily/largely|recommend, effective, successful은 highly와 짝이에요.
fully aware|충분히 알고 있는|We are ___ aware of the problem.|저희는 그 문제를 충분히 알고 있어요.|fully|strongly/heavily/highly|aware는 fully나 well과 짝이에요. 공식 답변에서 자주 들려요.
go bankrupt|파산하다|The company ___ bankrupt last year.|그 회사는 작년에 파산했어요.|went|made/did/came|안 좋은 쪽으로 변할 땐 go를 써요. go bad(상하다), go wrong(잘못되다)도 같아요.
run a business|사업을 운영하다|My parents ___ a small business downtown.|부모님은 시내에서 작은 가게를 운영하세요.|run|drive/play/work|가게나 회사를 "굴리는" 게 run이에요. run a meeting(회의를 진행하다)도 같아요.
draw a conclusion|결론을 내리다|It's too early to ___ any conclusions.|어떤 결론을 내리기엔 너무 일러요.|draw|pull/write/take|결론은 끌어내는(draw) 거예요. draw attention(관심을 끌다)도 같은 draw예요.
`);

addStage({ id: 'm2', n: 2, name: '구동사', en: 'Phrasal verbs', ic: 'swap',
  sub: 'get, put, take 같은 쉬운 동사에 작은 말 하나가 붙으면 뜻이 확 바뀌어요. 원어민 대화를 알아듣는 열쇠예요.' }, `
figure out|알아내다, 이해하다|I can't ___ how to turn on this machine.|이 기계 켜는 법을 모르겠어요.|figure out|figure in/figure up/figure on|머리로 계산해서(figure) 답을 꺼내는(out) 느낌이에요.
put off|미루다|Don't ___ your homework until tomorrow.|숙제를 내일로 미루지 마세요.|put off|put on/put up/put in|저 멀리(off) 치워 두는(put) 거예요. postpone의 일상 표현이에요.
run out of|~이 다 떨어지다|We've ___ paper for the printer.|프린터 종이가 다 떨어졌어요.|run out of|run into/run over/run off|가진 게 달려서(run) 밖으로(out) 다 빠져나간 느낌이에요.
look forward to|~을 기대하다|I'm ___ seeing you next week.|다음 주에 만나기를 기대하고 있어요.|looking forward to|looking up to/looking out for/looking down on|여기 to는 전치사라 뒤에 동사원형이 아니라 -ing가 와요. 토익 단골 함정이에요.
get along|잘 지내다|She ___ well with her coworkers.|그녀는 동료들과 잘 지내요.|gets along|gets over/gets off/gets through|나란히(along) 잘 가는 느낌이에요. get along with + 사람으로 써요.
turn down|거절하다|He ___ the job offer because of the salary.|그는 연봉 때문에 그 일자리 제안을 거절했어요.|turned down|turned up/turned in/turned over|제안을 아래로(down) 뒤집어 놓는 느낌이에요. 소리를 줄일 때도 turn down이에요.
come up with|(생각을) 떠올리다|We need to ___ a better idea.|더 좋은 아이디어를 생각해 내야 해요.|come up with|come down with/come along/come over|생각을 가지고(with) 위로(up) 올라오는 느낌이에요. come down with는 "병에 걸리다"예요.
set up|설치하다, 준비하다|Can you help me ___ the projector?|프로젝터 설치하는 것 좀 도와줄래요?|set up|set off/set back/set aside|세워서(up) 놓는(set) 거예요. 회의나 회사를 세울 때도 써요.
carry out|수행하다|The team ___ a survey of 500 customers.|팀은 고객 500명을 대상으로 설문 조사를 실시했어요.|carried out|carried on/carried away/carried over|계획을 끝까지(out) 들고 가는(carry) 느낌이에요. 보고서와 토익에 자주 나와요.
find out|알아내다|I'll ___ when the next train leaves.|다음 기차가 언제 떠나는지 알아볼게요.|find out|turn out/give out/hand out|숨은 정보를 찾아서(find) 밖으로(out) 꺼내는 거예요.
give up|포기하다|Don't ___! You're almost there.|포기하지 마! 거의 다 왔어.|give up|give out/give off/give away|손을 위로(up) 들고 내주는(give) 항복 자세를 떠올려 보세요.
check in|체크인하다|We can ___ at the hotel after 3 p.m.|오후 3시 이후에 호텔 체크인할 수 있어요.|check in|check up/check over/check off|확인하고(check) 안으로(in) 들어가는 거예요. 나갈 땐 check out이에요.
take off|이륙하다|The plane will ___ in ten minutes.|비행기가 10분 후에 이륙해요.|take off|take on/take up/take in|땅에서 떨어져(off) 가는 거예요. 옷을 벗을 때도, 사업이 뜰 때도 take off예요.
pick up|데리러 가다|Can you ___ the kids from school today?|오늘 애들 학교에서 데려와 줄 수 있어요?|pick up|pick out/pick on/pick off|집어서(pick) 위로(up) 올리는 그림이에요. 사람을 차에 태우는 것도 pick up이에요.
hand in|제출하다|Please ___ your reports by Monday.|월요일까지 보고서를 제출해 주세요.|hand in|hand out/hand down/hand off|손으로(hand) 안에(in) 넣는 거예요. 반대로 나눠 주는 건 hand out이에요.
break down|고장 나다|My car ___ on the way to work.|출근길에 차가 고장 났어요.|broke down|broke up/broke out/broke in|부서져서(break) 주저앉는(down) 그림이에요. 사람이 무너져 울 때도 써요.
look into|조사하다|We'll ___ the problem and call you back.|그 문제를 살펴보고 다시 전화드릴게요.|look into|look up to/look down on/look out|안을 들여다보는(look into) 거예요. 고객 응대에서 정말 자주 써요.
go over|검토하다|Let's ___ the plan one more time.|계획을 한 번 더 검토해 봐요.|go over|go off/go out/go on|계획 위를(over) 한 번 쭉 지나가는(go) 느낌이에요.
call off|취소하다|The game was ___ because of the rain.|비 때문에 경기가 취소됐어요.|called off|called on/called up/called in|"그만!" 하고 소리쳐서(call) 떼어 내는(off) 거예요. cancel의 일상 표현이에요.
fill out|(서류를) 작성하다|Please ___ this form and sign at the bottom.|이 양식을 작성하고 맨 아래에 서명해 주세요.|fill out|fill up/fill on/fill over|빈칸을 채워(fill) 끝까지(out) 완성하는 거예요. fill in도 같은 뜻이에요.
show up|나타나다|Only five people ___ for the meeting.|회의에 다섯 명만 나타났어요.|showed up|showed off/showed in/showed out|모습을 보이며(show) 떠오르는(up) 거예요. show off는 "자랑하다"예요.
bring up|(화제를) 꺼내다|She ___ an interesting point during the discussion.|그녀는 토론 중에 흥미로운 점을 꺼냈어요.|brought up|brought down/brought back/brought off|이야기를 테이블 위로(up) 가져오는(bring) 거예요. 아이를 키울 때도 bring up이에요.
get over|극복하다, 회복하다|It took me a week to ___ the flu.|독감에서 회복하는 데 일주일 걸렸어요.|get over|get by/get on/get off|장애물을 넘어(over) 가는 그림이에요. 이별이나 충격을 이겨낼 때도 써요.
keep up with|~을 따라가다|It's hard to ___ all the new technology.|새로운 기술을 다 따라가기 힘들어요.|keep up with|keep away from/keep out of/keep on with|뒤처지지 않고 나란히(up with) 계속 가는(keep) 거예요.
`);

addStage({ id: 'm3', n: 3, name: '헷갈리는 단어 구별', en: 'Confusing pairs', ic: 'split',
  sub: '한국어로는 같은 뜻인데 영어로는 다른 단어들이에요. 여기서 틀리지 않으면 실력이 확 달라 보여요.' }, `
lend · borrow|빌려주다 · 빌리다|Could you ___ me your pen?|펜 좀 빌려줄래요?|lend|borrow/rent/owe|내 것을 남에게 주면 lend, 남의 것을 가져오면 borrow예요. "Can I borrow your pen?"으로도 말할 수 있어요.
say · tell|말하다 · (누구에게) 말해 주다|Can you ___ me the way to the station?|역으로 가는 길 좀 알려 주실래요?|tell|say/speak/talk|tell 뒤엔 바로 사람이 와요. say는 "말의 내용"이 와요: say hello, tell me.
rise · raise|오르다 · 올리다|Prices ___ by 5% last year.|작년에 물가가 5% 올랐어요.|rose|raised/arose/raise|혼자 오르면 rise(rose-risen), 무언가를 올리면 raise(raised)예요.
affect · effect|영향을 주다 · 영향, 효과|The noise ___ my concentration.|소음이 내 집중력에 영향을 줬어요.|affected|effected/infected/effect|affect는 동사, effect는 명사예요. "A가 B에 affect해서 effect가 생긴다"로 외워요.
economic · economical|경제의 · 절약되는|This car is very ___; it uses little fuel.|이 차는 연료가 적게 들어서 아주 경제적이에요.|economical|economic/economy/economics|economic은 "경제와 관련된"(economic growth), economical은 "돈이 덜 드는"이에요.
lie · lay|눕다 · 놓다|Please ___ the boxes on the table.|상자들을 탁자 위에 놓아 주세요.|lay|lie/lain/lies|lay는 뒤에 놓을 물건이 와요. lie는 혼자 눕는 거예요(lie down).
hear · listen|들리다 · 귀 기울여 듣다|I ___ a strange noise last night.|어젯밤에 이상한 소리를 들었어요.|heard|listened/listened to/sounded|저절로 들리면 hear, 일부러 귀 기울이면 listen (to)예요.
watch · look|지켜보다 · 쳐다보다|We ___ a movie at home last night.|어젯밤에 집에서 영화를 봤어요.|watched|looked/looked at/stared|움직이는 걸 한동안 보면 watch, 눈을 돌려 쳐다보면 look at이에요.
fun · funny|재미있는 · 웃기는|The party was a lot of ___.|파티는 정말 재밌었어요.|fun|funny/funnily/funs|fun은 즐거운 경험, funny는 웃음이 나는 거예요. "That was funny"는 "웃겼다"예요.
bored · boring|지루해하는 · 지루하게 만드는|The lecture was so ___ that I fell asleep.|강의가 너무 지루해서 잠이 들었어요.|boring|bored/bore/boredom|지루함을 주는 쪽은 -ing, 느끼는 사람은 -ed예요. "I'm boring"은 "나는 지루한 사람이야"가 돼요!
remember · remind|기억하다 · 생각나게 하다|Please ___ me to call the client.|고객에게 전화하라고 저한테 다시 말해 주세요.|remind|remember/recall/memorize|remind는 남이 나에게 떠올리게 해 주는 거예요: remind me to ~.
job · work|일자리 · 일|I have a lot of ___ to do today.|오늘 할 일이 많아요.|work|job/occupation/career|job은 셀 수 있는 직업 하나, work는 셀 수 없는 일 전체예요. 그래서 a lot of work예요.
advice · advise|조언 · 조언하다|Can I give you some ___?|조언 좀 해 줘도 될까요?|advice|advise/advices/adviser|명사 advice는 [-s] 소리, 동사 advise는 [-z] 소리예요. advice는 셀 수 없어서 advices가 없어요.
between · among|(둘) 사이에 · (셋 이상) 사이에|Divide the cake ___ the two children.|케이크를 두 아이에게 나눠 주세요.|between|among/within/amongst|둘이면 between, 셋 이상 무리 속이면 among이에요.
during · while|~ 동안(명사) · ~하는 동안(문장)|I fell asleep ___ the movie.|영화 보다가 잠들었어요.|during|while/for/when|뒤에 명사만 오면 during, 주어+동사가 오면 while이에요: while I was watching.
hard · hardly|열심히 · 거의 ~않다|He ___ ever eats breakfast.|그는 아침을 거의 안 먹어요.|hardly|hard/harder/hardest|hardly는 hard에 -ly가 붙었지만 뜻이 "거의 ~않다"로 완전히 달라요.
used to · be used to|~하곤 했다 · ~에 익숙하다|I'm ___ getting up early now.|이제 일찍 일어나는 데 익숙해요.|used to|use to/using to/usually|be used to 뒤에는 -ing가 와요. 그냥 used to + 동사원형은 "예전에 ~했다"예요.
wait · expect|기다리다 · 예상하다|I'm ___ for the bus.|버스를 기다리고 있어요.|waiting|expecting/hoping/looking|몸으로 기다리면 wait for, 머리로 "올 거라고 예상"하면 expect예요.
latest · last|최신의 · 마지막의|Have you seen his ___ movie? It just came out.|그의 최신 영화 봤어요? 방금 나왔어요.|latest|last/lately/late|latest는 "가장 최근", last는 "마지막"이라 그가 은퇴한 느낌이 날 수 있어요.
especially · specially|특히 · 특별히(일부러)|I love fruit, ___ strawberries.|과일 좋아해요, 특히 딸기요.|especially|specially/special/specific|여럿 중 하나를 콕 집을 땐 especially예요. specially는 "특별한 목적으로"예요.
principle · principal|원칙 · 교장, 주요한|Honesty is my most important ___.|정직은 제 가장 중요한 원칙이에요.|principle|principal/principally/principles|소리가 같아요. 원칙은 -ple, 교장 선생님(principal)은 "pal(친구)"로 외워요.
compliment · complement|칭찬 · 보완하는 것|She paid me a nice ___ on my presentation.|그녀가 제 발표를 칭찬해 줬어요.|compliment|complement/complain/complete|칭찬은 i가 들어간 compliment예요. "I like it"의 i로 외워요.
besides · beside|~ 외에도 · ~ 옆에|___ English, she speaks Japanese and Chinese.|그녀는 영어 외에도 일본어와 중국어를 해요.|Besides|Beside/Except/Despite|s가 붙은 besides는 "게다가, ~ 외에도", beside는 "~ 옆에"예요.
sensitive · sensible|예민한 · 분별 있는|My skin is very ___ to the sun.|제 피부는 햇볕에 아주 예민해요.|sensitive|sensible/sensational/senseless|sensitive는 감각이 예민한, sensible은 판단이 현명한이에요.
`);

addStage({ id: 'm4', n: 4, name: '원어민 관용구', en: 'Idioms', ic: 'spark',
  sub: '글자 그대로 해석하면 엉뚱한 뜻이 되는 표현이에요. 미드와 회의에서 바로 들리기 시작해요.' }, `
break the ice|어색한 분위기를 깨다|He told a joke to ___ the ice.|그는 어색함을 깨려고 농담을 했어요.|break|melt/crack/cut|얼음(ice)처럼 굳은 첫 만남의 분위기를 깨는 거예요. 옛날 겨울 뱃길을 열려고 얼음을 깨던 데서 왔어요.
a piece of cake|아주 쉬운 일|The test was a ___ of cake.|시험은 식은 죽 먹기였어요.|piece|slice/bite/part|케이크 한 조각 먹듯 쉬운 일이에요. 한국어 "식은 죽 먹기"와 짝이에요.
on the same page|생각이 같은|Let's make sure we're all on the same ___.|우리 모두 생각이 같은지 확인해요.|page|line/book/side|모두 같은 페이지를 펴고 있다는 그림이에요. 회의 끝에 자주 들려요.
call it a day|오늘은 그만하다|It's late. Let's call it a ___.|늦었어요. 오늘은 여기까지 해요.|day|time/work/end|"이걸로 하루라고 치자"는 뜻이에요. 밤이면 call it a night이라고도 해요.
hit the books|열심히 공부하다|I have an exam tomorrow, so I need to hit the ___.|내일 시험이라 공부해야 해요.|books|pages/desk/notes|책을 "때리듯" 붙잡고 파고드는 거예요.
under the weather|몸이 좀 안 좋은|I'm feeling a bit under the ___ today.|오늘 몸이 좀 안 좋아요.|weather|rain/cloud/sky|궂은 날씨 아래 있는 것처럼 기운이 없는 거예요. 아파서 결근할 때 쓰는 부드러운 말이에요.
cost an arm and a leg|엄청 비싸다|This bag cost an arm and a ___.|이 가방 엄청 비쌌어요.|leg|hand/foot/head|팔 하나 다리 하나를 내줄 만큼 비싸다는 과장이에요.
get the ball rolling|일을 시작하다|Let's get the ___ rolling with a quick introduction.|간단한 소개로 시작해 봐요.|ball|wheel/game/stone|공을 처음 굴려 놓으면 그다음은 저절로 굴러가요. 회의 시작할 때 써요.
once in a blue moon|아주 가끔|I eat fast food once in a blue ___.|패스트푸드는 아주 가끔 먹어요.|moon|sky/sun/star|한 달에 보름달이 두 번 뜨는 드문 날을 blue moon이라고 불러요.
the last straw|더는 못 참게 만드는 마지막 일|Being late again was the last ___.|또 지각한 게 결정타였어요.|straw|drop/stone/stick|짐을 가득 실은 낙타 등에 지푸라기(straw) 하나 더 올리자 등이 부러졌다는 속담에서 왔어요.
hit the nail on the head|정곡을 찌르다|You hit the ___ on the head with that comment.|그 말 정확히 짚었어요.|nail|point/mark/target|못(nail) 머리를 정확히 때린 거예요.
beat around the bush|말을 빙빙 돌리다|Stop beating around the ___ and tell me the truth.|말 돌리지 말고 사실대로 말해.|bush|tree/house/corner|사냥할 때 덤불(bush) 주위만 두드리며 핵심을 피하던 데서 왔어요.
in hot water|곤경에 처한|He's in hot ___ for missing the deadline.|그는 마감을 놓쳐서 곤란해졌어요.|water|soup/oil/fire|뜨거운 물속에 있는 것처럼 곤란한 처지예요.
see eye to eye|의견이 완전히 같다|We don't always see eye to ___, but we respect each other.|항상 의견이 같진 않지만 서로 존중해요.|eye|face/eyes/heart|눈과 눈을 똑바로 마주 보는 그림이에요. 주로 부정문에서 써요.
a blessing in disguise|전화위복|Losing that job was a blessing in ___.|그 일자리를 잃은 게 전화위복이었어요.|disguise|secret/hiding/mask|변장한(disguise) 축복, 즉 처음엔 나빠 보였던 좋은 일이에요.
let the cat out of the bag|비밀을 무심코 말하다|Who let the cat out of the ___ about the party?|파티 비밀을 누가 말해 버렸어?|bag|box/house/room|자루 속에 숨긴 고양이를 꺼내 버린 그림이에요.
think outside the box|틀에서 벗어나 생각하다|We need to think outside the ___ to solve this.|이걸 풀려면 틀을 깨고 생각해야 해요.|box|line/room/frame|상자(box)는 고정관념이에요. 아이디어 회의의 단골 표현이에요.
go the extra mile|기대 이상으로 노력하다|She always goes the extra ___ for her customers.|그녀는 항상 고객을 위해 한 발 더 뛰어요.|mile|meter/road/hour|요구받은 거리보다 1마일 더 가 주는 거예요. 고객 서비스 칭찬에 써요.
keep an eye on|~을 지켜보다|Can you keep an ___ on my bag for a minute?|잠깐 제 가방 좀 봐 주실래요?|eye|look/watch/ear|눈 하나를 계속 거기에 두는 거예요.
back to square one|원점으로|The plan failed, so we're back to square ___.|계획이 실패해서 원점으로 돌아왔어요.|one|zero/first/start|보드게임 첫 칸(square one)으로 돌아가는 그림이에요.
the ball is in your court|이제 네가 결정할 차례|I've made my offer. The ball is in your ___ now.|제안은 했어요. 이제 당신이 결정할 차례예요.|court|field/side/game|테니스에서 공이 상대 코트로 넘어간 상황이에요. 협상할 때 자주 써요.
cut corners|(대충) 하는 시늉만 하다|Don't cut ___ on safety.|안전에서 대충 하면 안 돼요.|corners|edges/lines/angles|길모퉁이를 가로질러 지름길로 가는 것처럼 절차를 건너뛰는 거예요.
bite the bullet|이를 악물고 하다|I hate the dentist, but I'll have to bite the ___.|치과는 싫지만 꾹 참고 가야겠어요.|bullet|stone/nail/bone|마취제가 없던 시절 수술할 때 총알을 물고 참았다는 데서 왔다고 해요.
when pigs fly|절대 그럴 일 없다|"He'll clean his room?" "Sure, when ___ fly."|"걔가 방을 치운다고?" "그래, 해가 서쪽에서 뜨면."|pigs|cows/dogs/fish|돼지가 날 때, 즉 절대 없을 일이에요. 한국어 "해가 서쪽에서 뜨면"과 짝이에요.
`);

addStage({ id: 'm5', n: 5, name: '말이 트이는 회화 패턴', en: 'Speaking patterns', ic: 'chat',
  sub: '원어민이 입에 달고 사는 문장 틀이에요. 틀 하나를 외우면 바꿔 끼워서 문장 수십 개를 만들 수 있어요.' }, `
I was wondering if ~|~해 주실 수 있을까 해서요|I was ___ if you could help me with this report.|이 보고서 좀 도와주실 수 있을까 해서요.|wondering|wandering/wonder/wondered|가장 공손한 부탁 틀이에요. wander(돌아다니다)와 철자가 비슷하니 조심해요.
Would you mind ~ing?|~해 주시겠어요?|Would you mind ___ the window?|창문 좀 닫아 주시겠어요?|closing|to close/close/closed|mind 뒤에는 -ing예요. 대답할 때 "Not at all"이 "네, 그럴게요"라는 뜻이에요.
It turns out (that) ~|알고 보니 ~이다|It ___ out that the meeting was canceled.|알고 보니 회의가 취소됐더라고요.|turns|gets/goes/takes|예상과 다른 사실을 알게 됐을 때 써요. 과거엔 It turned out ~이에요.
No wonder ~|어쩐지 ~하더라|You worked all night? No ___ you look tired.|밤새 일했어요? 어쩐지 피곤해 보이더라.|wonder|matter/problem/reason|"놀랄 일(wonder)이 아니다"라는 뜻이에요. 맞장구칠 때 딱 좋아요.
I'm about to ~|막 ~하려던 참이에요|I'm ___ to leave. Can we talk tomorrow?|막 나가려던 참이에요. 내일 얘기할까요?|about|around/almost/near|be about to는 "곧, 막 ~하려는" 순간이에요.
I can't help ~ing|~하지 않을 수 없어요|I can't help ___ when I watch this video.|이 영상을 보면 웃지 않을 수가 없어요.|laughing|to laugh/laugh/laughed|여기 help는 "참다, 피하다"예요. 참을 수 없다는 뜻이라 -ing가 와요.
What if ~?|~하면 어떡하지?|What ___ it rains tomorrow?|내일 비 오면 어떡하지?|if|when/about/so|걱정할 때도, 아이디어를 낼 때도("What if we try this?") 써요.
It's no use ~ing|~해 봐야 소용없어요|It's no use ___ about it now.|이제 와서 걱정해 봐야 소용없어요.|worrying|worry/worried/worries|"~하는 것은 쓸모(use)없다"예요. use는 여기서 [유스]로 읽어요.
I'd rather ~|차라리 ~할래요|I'd ___ stay home tonight.|오늘 밤엔 차라리 집에 있을래요.|rather|prefer/like/want|I'd rather 뒤에는 바로 동사원형이 와요. prefer나 like는 뒤에 to가 필요해요.
Not that I know of|제가 알기로는 아니에요|"Is the office closed tomorrow?" "Not that I ___ of."|"내일 사무실 쉬어요?" "제가 알기로는 아니에요."|know|think/see/say|확실하지 않을 때 부드럽게 아니라고 하는 말이에요.
It depends on ~|~에 따라 달라요|"Are you coming?" "It ___ on the weather."|"올 거예요?" "날씨에 따라 달라요."|depends|decides/relies/matters|짧게 "It depends."만 말해도 돼요.
I'm not used to ~ing|~하는 게 익숙하지 않아요|I'm not used to ___ in front of people.|사람들 앞에서 말하는 게 익숙하지 않아요.|speaking|speak/spoke/spoken|be used to 뒤에는 -ing예요. 3단계에서 배운 구별을 말로 써 보는 거예요.
How come ~?|어째서 ~해요?|How ___ you didn't call me?|어째서 전화 안 했어요?|come|so/why/about|Why보다 부드럽고 놀란 느낌이에요. 뒤에 주어+동사 순서 그대로 와요.
Let me know if ~|~하면 알려 주세요|___ me know if you need anything.|필요한 게 있으면 알려 주세요.|Let|Make/Have/Get|이메일 마무리의 단골 문장이에요.
I'm looking for ~|~을 찾고 있어요|Excuse me, I'm ___ for the conference room.|실례지만 회의실을 찾고 있어요.|looking|finding/seeing/watching|찾는 중이면 look for, 찾아냈으면 find예요.
Do you happen to ~?|혹시 ~하세요?|Do you ___ to know where the bank is?|혹시 은행이 어디 있는지 아세요?|happen|chance/occur/maybe|"혹시"를 넣어 질문을 부드럽게 만드는 틀이에요.
That's why ~|그래서 ~한 거예요|I missed the bus. That's ___ I'm late.|버스를 놓쳤어요. 그래서 늦은 거예요.|why|because/what/where|That's because는 이유를 뒤에, That's why는 결과를 뒤에 말해요.
I'm afraid ~|(죄송하지만) ~인 것 같아요|I'm ___ we're fully booked tonight.|죄송하지만 오늘 밤은 예약이 다 찼어요.|afraid|scared/fear/frightened|무서운 게 아니라 "안타깝지만"이라는 뜻이에요. 안 좋은 소식을 정중하게 전해요.
It's not a big deal|별일 아니에요|Don't worry. It's not a big ___.|걱정 마요. 별일 아니에요.|deal|matter/case/work|상대가 미안해할 때 가볍게 받아 주는 말이에요.
Sounds good|좋아요|"Let's meet at 7." "___ good!"|"7시에 만나요." "좋아요!"|Sounds|Hears/Listens/Feels|"(그 말이) 좋게 들린다"에서 It이 빠진 말이에요.
I'll get back to you|나중에 다시 연락드릴게요|Let me check my schedule and get ___ to you.|일정 확인하고 다시 연락드릴게요.|back|over/along/up|바로 답하기 어려울 때 시간을 버는 정중한 말이에요.
Make yourself at home|편하게 계세요|Come in and make yourself at ___.|들어와서 편하게 계세요.|home|house/rest/comfort|"자기 집처럼 지내세요"라는 뜻이에요. 손님을 맞을 때 써요.
Long time no see|오랜만이에요|Hey, Mike! Long time no ___!|어이, 마이크! 오랜만이야!|see|meet/look/watch|문법은 틀린 말이지만 원어민도 다 써요. 중국어식 영어에서 왔다는 설이 있어요.
I couldn't agree more|전적으로 동의해요|"This plan is great." "I couldn't agree ___."|"이 계획 좋네요." "전적으로 동의해요."|more|less/better/most|"더 동의할 수가 없다", 즉 완전히 동의한다는 뜻이에요. less로 바꾸면 정반대가 돼요.
`);

addStage({ id: 'm6', n: 6, name: '고급 문장 감각', en: 'Advanced structures', ic: 'layers',
  sub: '가정법, 도치, 강조 구문이에요. 토익 고득점과 격식 있는 글에서 실력 차이가 드러나는 문장들이에요.' }, `
If I were you|내가 너라면|If I ___ you, I would take the job.|내가 너라면 그 일을 맡겠어.|were|am/be/been|현재 사실의 반대를 가정할 땐 주어가 I여도 were를 써요.
would have p.p.|~했을 텐데|If I had known, I ___ have told you.|알았더라면 말해 줬을 텐데.|would|will/had/did|과거 사실의 반대는 If + had p.p., 주절은 would have p.p.예요.
Had I known ~|내가 알았더라면|___ I known about the traffic, I would have left earlier.|차가 막히는 걸 알았더라면 더 일찍 출발했을 거예요.|Had|If/Have/Did|If를 빼고 Had를 맨 앞으로 보내는 도치예요. 격식 있는 글에서 써요.
Not only did ~|~했을 뿐 아니라|Not only ___ she finish the report, but she also presented it.|그녀는 보고서를 끝냈을 뿐 아니라 발표까지 했어요.|did|does/was/has|Not only가 문장 맨 앞에 오면 의문문 순서(did + 주어 + 동사원형)가 돼요.
Never have I ~|한 번도 ~한 적이 없다|Never ___ I seen such a beautiful view.|이렇게 아름다운 경치는 처음 봐요.|have|did/was/am|Never를 앞으로 보내 강조하면 have + 주어 + p.p. 순서가 돼요.
It was ~ who ~|~한 건 바로 ~였다|It was John ___ broke the window, not me.|창문을 깬 건 내가 아니라 바로 존이었어요.|who|which/what/whom|It was와 who(that) 사이에 강조할 말을 넣어요. 사람이면 who를 써요.
I wish I had p.p.|~했더라면 좋았을 텐데|I wish I ___ studied harder in school.|학교 다닐 때 더 열심히 공부했더라면 좋았을 텐데.|had|have/would/did|지난 일을 후회할 땐 I wish + had p.p.예요.
Should you need ~|혹시 ~가 필요하시면|___ you need any help, please call me.|혹시 도움이 필요하시면 전화 주세요.|Should|Would/Could/Will|If you should need의 If를 빼고 Should를 앞으로 보냈어요. 비즈니스 이메일 단골이에요.
The more ~, the better ~|~할수록 더 ~하다|The more you practice, the ___ you get.|연습할수록 더 잘하게 돼요.|better|good/best/well|"The 비교급, the 비교급" 틀이에요. The sooner, the better(빠를수록 좋다)도 같아요.
Having p.p. ~,|~을 끝내고 나서|___ finished his work, he went home.|일을 끝낸 뒤 그는 집에 갔어요.|Having|Had/Have/Being|먼저 일어난 일을 Having + p.p.로 짧게 말하는 분사구문이에요.
so ~ that ~|너무 ~해서 ~하다|The coffee was ___ hot that I couldn't drink it.|커피가 너무 뜨거워서 마실 수 없었어요.|so|such/too/very|so + 형용사 + that이에요. such는 뒤에 명사가 와야 해요: such hot coffee that.
Hardly had ~ when ~|~하자마자 ~했다|Hardly ___ I sat down when the phone rang.|앉자마자 전화가 울렸어요.|had|did/have/was|Hardly를 앞으로 보내면 had + 주어 + p.p. 순서가 돼요.
Only then did ~|그제야 ~했다|Only then ___ I realize my mistake.|그제야 내 실수를 깨달았어요.|did|had/was/have|Only + 때를 나타내는 말이 앞에 오면 도치가 일어나요.
as if ~|마치 ~인 것처럼|He talks as ___ he knew everything.|그는 마치 모든 걸 아는 것처럼 말해요.|if|as/like/so|as if 뒤에 과거형(knew)을 쓰면 "사실은 아니지만"이라는 느낌이 나요.
Without ~|~이 없었다면|___ your help, I couldn't have finished.|당신 도움이 없었다면 끝내지 못했을 거예요.|Without|Unless/Except/If|Without + 명사 하나로 If 문장을 대신해요. But for도 같은 뜻이에요.
not until ~|~하고 나서야 비로소|It was not ___ midnight that he came home.|그는 자정이 되어서야 집에 왔어요.|until|by/before/since|"자정까지는 오지 않았다", 즉 자정이 되어서야 왔다는 뜻이에요.
would rather you + 과거|(상대가) ~했으면 좋겠다|I'd rather you ___ smoke here.|여기서 담배 안 피우셨으면 해요.|didn't|won't/not/doesn't|남에게 바라는 걸 말할 땐 지금 일이어도 과거형을 써서 부드럽게 말해요.
Little did I know ~|~할 줄은 꿈에도 몰랐다|Little ___ I know that she would become my wife.|그녀가 내 아내가 될 줄은 꿈에도 몰랐어요.|did|had/was/do|이야기나 스피치에서 극적인 반전을 줄 때 써요.
However + 형용사|아무리 ~해도|___ hard it is, don't give up.|아무리 힘들어도 포기하지 마.|However|Whatever/Whenever/Although|However 뒤에 형용사가 바로 붙어요. Whatever는 뒤에 명사가 와요.
so as to ~|~하기 위해|She left early so ___ to catch the train.|그녀는 기차를 타려고 일찍 나섰어요.|as|that/for/much|in order to와 같은 뜻이에요. 목적을 또렷하게 말할 때 써요.
be supposed to ~|~하기로 되어 있다|You were ___ to call me yesterday!|어제 나한테 전화하기로 했잖아!|supposed|suppose/supposing/supposedly|약속이나 규칙으로 정해진 일이에요. 과거형으로 쓰면 "안 했잖아" 하는 서운함이 담겨요.
No sooner ~ than ~|~하자마자|No sooner had we arrived ___ it started to rain.|우리가 도착하자마자 비가 오기 시작했어요.|than|when/then/that|sooner는 비교급이라 than과 짝이에요. Hardly는 when과 짝이에요.
What ~ is ~|~하는 것은 ~이다|___ I need right now is a cup of coffee.|지금 나한테 필요한 건 커피 한 잔이에요.|What|That/Which/It|What이 "~하는 것"이 돼서 문장 전체의 주어가 돼요. 말할 때 강조 효과가 커요.
should have p.p.|~했어야 했는데|You ___ have told me earlier.|더 일찍 말해 줬어야지.|should|must/will/shall|should have p.p.는 후회, must have p.p.는 "틀림없이 ~했을 거야"라는 추측이에요.
`);

addStage({ id: 'm7', n: 7, name: '격식과 설득의 말맛', en: 'Formal & persuasive', ic: 'crown',
  sub: '비즈니스 이메일과 스피치에서 품격을 높이는 표현이에요. 마지막 관문을 넘으면 마스터 코스 졸업 인증서가 나와요.' }, `
at your earliest convenience|가능한 한 빨리 (정중하게)|Please reply at your earliest ___.|편하실 때 가능한 한 빨리 답장 부탁드립니다.|convenience|comfort/time/chance|ASAP 대신 쓰는 정중한 말이에요. 재촉하지 않는 것처럼 들리면서 빨리 받고 싶을 때 써요.
I would like to ~|~하고 싶습니다|I would ___ to request a meeting with your team.|귀하의 팀과 회의를 요청드리고 싶습니다.|like|want/wanting/liked|I want보다 훨씬 공손해요. 줄여서 I'd like to라고도 해요.
Please find attached ~|~을 첨부합니다|Please find ___ the updated schedule.|수정된 일정을 첨부합니다.|attached|attach/attaching/attachment|이메일에서 "첨부했어요"를 격식 있게 말하는 틀이에요.
I am writing to ~|~하려고 메일 드립니다|I am ___ to inform you about a change in our policy.|정책 변경을 알려 드리려고 메일 드립니다.|writing|written/write/wrote|격식 있는 이메일의 첫 문장이에요. 바로 목적을 밝혀요.
obtain|(공식적으로) 얻다, 받다|Visitors must ___ a pass at the front desk.|방문객은 안내 데스크에서 출입증을 받아야 합니다.|obtain|contain/maintain/retain|get의 격식체예요. contain(담다), maintain(유지하다), retain(보유하다)과 헷갈리지 마세요.
regarding|~에 관하여|I have a question ___ your invoice.|청구서에 관해 문의드릴 것이 있습니다.|regarding|regards/regarded/regard|about의 격식체예요. 이메일 제목에도 Regarding: ~으로 써요.
That being said|그렇긴 하지만|The plan is expensive. That being ___, it's our best option.|그 계획은 비쌉니다. 그렇긴 하지만 최선의 선택입니다.|said|told/spoken/saying|앞 말을 인정하면서 방향을 바꾸는 세련된 연결어예요. However보다 말이 부드러워요.
Let me walk you through ~|~을 차근차근 설명드릴게요|Let me ___ you through the new process.|새 절차를 차근차근 설명드릴게요.|walk|go/move/carry|손잡고 함께 걸어가듯 설명한다는 그림이에요. 발표와 교육에서 자주 써요.
To put it simply|간단히 말하면|To put it ___, we need more customers.|간단히 말해, 고객이 더 필요합니다.|simply|simple/simplify/simplicity|복잡한 설명 뒤에 핵심을 한 문장으로 정리할 때 써요.
It is worth noting that ~|주목할 만한 점은|It is ___ noting that sales doubled in March.|3월에 매출이 두 배가 됐다는 점은 주목할 만합니다.|worth|worthy/value/useful|worth 뒤에는 -ing가 와요. 보고서에서 중요한 숫자를 강조할 때 써요.
In light of ~|~을 고려하여|In ___ of recent events, the meeting has been postponed.|최근 상황을 고려해 회의가 연기되었습니다.|light|sight/shadow/case|새로 알게 된 사실의 "빛에 비추어" 판단한다는 뜻이에요. 공지문에 자주 나와요.
draw your attention to ~|~에 주목해 주시기 바랍니다|I'd like to ___ your attention to the chart on the screen.|화면의 차트에 주목해 주시기 바랍니다.|draw|pull/make/pay|청중의 눈을 끌어오는(draw) 거예요. 1단계의 pay attention과 짝으로 외워요.
Rest assured|안심하셔도 됩니다|___ assured, your data is safe with us.|안심하세요, 고객님의 정보는 안전합니다.|Rest|Stay/Keep/Sleep|"확신 속에 쉬세요"라는 뜻이에요. 고객을 안심시키는 공식 문장이에요.
Thank you for your patience|기다려 주셔서 감사합니다|Thank you for your ___ while we fix the issue.|문제를 해결하는 동안 기다려 주셔서 감사합니다.|patience|patients/patient/patiently|patience(인내)와 patients(환자들)는 소리가 같아요.
We regret to inform you|유감스럽게도 알려 드립니다|We ___ to inform you that the event has been canceled.|유감스럽게도 행사가 취소되었음을 알려 드립니다.|regret|sorry/apologize/respect|안 좋은 소식을 공식적으로 전하는 첫 문장이에요. 불합격 통지에도 나와요.
Imagine a world where ~|~한 세상을 상상해 보세요|___ a world where no child goes to bed hungry.|굶은 채 잠드는 아이가 없는 세상을 상상해 보세요.|Imagine|Image/Imaginary/Imagination|스피치 첫마디로 청중의 마음을 여는 강력한 시작이에요.
Let me be clear|분명히 말씀드리겠습니다|Let me be ___: we will not lower our standards.|분명히 말씀드리겠습니다. 저희는 기준을 낮추지 않겠습니다.|clear|clean/clearly/cleared|단호한 입장을 밝히기 직전에 써요. 연설에서 힘이 실리는 순간이에요.
The bottom line is ~|결론은, 핵심은|The bottom ___ is that we need to cut costs.|결론은 비용을 줄여야 한다는 겁니다.|line|point/end/side|회계 장부 맨 아랫줄(최종 손익)에서 왔어요. 핵심만 말할 때 써요.
On the other hand|반면에|The job pays well. On the other ___, the hours are long.|그 일은 보수가 좋습니다. 반면에 근무 시간이 깁니다.|hand|side/way/part|한 손에 장점, 다른 손에 단점을 올려 저울질하는 그림이에요.
Not to mention ~|~은 말할 것도 없고|The hotel was expensive, not to ___ noisy.|그 호텔은 시끄러운 건 말할 것도 없고 비싸기까지 했어요.|mention|speak/tell/talk|"언급할 필요도 없이"라는 뜻이에요. 근거를 하나 더 얹을 때 써요.
I'm honored to ~|~하게 되어 영광입니다|I'm ___ to be here tonight.|오늘 밤 이 자리에 서게 되어 영광입니다.|honored|honest/honorable/honoring|수상 소감, 축사, 기조연설의 첫마디예요.
Last but not least|마지막으로 중요한 것은|Last but not ___, I want to thank my team.|마지막으로, 우리 팀에게 감사드리고 싶습니다.|least|less/last/little|"마지막이지만 결코 덜 중요하지 않은"이라는 뜻이에요. 감사 인사의 끝에 써요.
In conclusion|결론적으로|In ___, our plan will save time and money.|결론적으로, 저희 계획은 시간과 비용을 아껴 줍니다.|conclusion|conclude/concluding/conclusive|발표 마무리를 알리는 신호예요. 청중이 다시 집중해요.
I look forward to hearing from you|답장 기다리겠습니다|I look forward to ___ from you.|답장 기다리겠습니다.|hearing|hear/heard/be heard|2단계 look forward to처럼 to 뒤에 -ing가 와요. 격식 이메일의 마지막 문장이에요.
`);
