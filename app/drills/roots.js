// 단어 조합 · 어원 이야기
// 형식: 단어|조각+조각(이어 붙이면 단어 그대로)|조각별 뜻(+로 구분, 조각 수와 같게)|재밌는 이야기
// 조각이 하나면 "재밌는 이야기"만 보여줘요. 조각이 둘 이상이면 단어 조립 게임에도 나와요.
window.ETY = {};
window.addEty = text => text.trim().split('\n').forEach(line => {
  const [w, p, m, story] = line.split('|').map(s => s.trim());
  window.ETY[w] = { parts: p.split('+'), means: m.split('+'), story };
});

addEty(`
deadline|dead+line|죽은+선|원래 미국 남북전쟁 때 포로수용소에서 "넘으면 총에 맞는 선"을 가리키던 말이에요. 지금은 넘으면 안 되는 마감 시간이 됐어요.
appointment|appoint+ment|정하다+~하는 것|시간을 미리 정해(appoint) 둔 것이라 약속, 예약이에요. -ment는 동사를 명사로 바꿔요. payment, agreement도 같아요.
employee|employ+ee|고용하다+~받는 사람|-ee는 "~을 받는 사람", -er는 "~하는 사람"이에요. employer는 고용하는 사장님, employee는 고용된 직원이에요.
department|depart+ment|나누다+~한 것|depart의 옛 뜻은 "나누다"예요. 회사를 여러 부분(part)으로 나눈 것이 부서, 매장을 나눠 놓은 가게가 department store예요.
discount|dis+count|떼어 내다+세다|셈(count)에서 일부를 떼어 내는(dis) 것이라 할인이에요.
refund|re+fund|되돌려+붓다|fund는 라틴어 "붓다"에서 왔어요. 낸 돈을 되돌려(re) 부어 주는 것이 환불이에요.
available|avail+able|쓸모 있다+~할 수 있는|-able은 "~할 수 있는"이에요. 쓸 수 있는 상태라서 "이용 가능한, 시간이 되는"이에요.
interview|inter+view|서로+보다|서로(inter) 마주 보는(view) 자리라서 면접이에요. inter-는 international(나라 사이), internet(망 사이)에도 있어요.
salary|salary|소금(sal)과 같은 뿌리|라틴어 salarium에서 왔고 소금을 뜻하는 sal과 뿌리가 같아요. "로마 병사가 소금 살 돈으로 받았다"는 이야기가 유명하지만 확실한 기록은 없어요.
introduce|intro+duce|안으로+이끌다|사람을 안으로(intro) 이끌어(duce) 들이는 것이 소개예요. produce(앞으로 이끌어 냄), reduce(뒤로 이끎)도 같은 duce예요.
describe|de+scribe|아래로+쓰다|본 것을 아래로 죽 써 내려가는(scribe) 것이 묘사예요. script(대본), subscribe의 scribe도 "쓰다"예요.
prepare|pre+pare|미리+갖추다|pre-는 "미리"예요. preview(미리 보기), prepay(선불)도 같아요.
conclusion|con+clus+ion|완전히+닫다+~하는 것|이야기를 완전히(con) 닫는(clus) 것이 결론이에요. include(안에 닫아 넣다), exclude(밖으로 닫아 빼다)도 같은 뿌리예요.
manager|manag+er|다루다+사람|manage는 라틴어 manus(손)에서 왔어요. 손으로 말을 다루던 말이 "관리하다"가 됐어요.
luggage|lugg+age|질질 끌다+것들|lug는 "무거운 걸 질질 끌다"예요. 끌고 다니는 짐들이라서 luggage예요. baggage의 -age도 같아요.
exchange|ex+change|밖으로·서로+바꾸다|서로 내주고(ex) 바꾸는(change) 것이 교환이에요.
update|up+date|최신으로+날짜|날짜(date)를 최신으로(up) 올리는 것이 업데이트예요.
contact|con+tact|함께+닿다|tact는 "닿다"예요. 서로(con) 닿는 것이 연락, 접촉이에요. intact(손대지 않은)도 같은 뿌리예요.
advertise|ad+vert+ise|~쪽으로+돌리다+~하게 하다|사람들의 눈을 이쪽으로(ad) 돌리게(vert) 하는 것이 광고예요. convert(바꾸다), reverse(뒤집다)도 "돌리다"예요.
factory|fact+ory|만들다+장소|fact는 라틴어 "만들다"예요. -ory는 장소라서 laboratory(실험실)에도 있어요. 물건을 만드는 곳이 공장이에요.
welcome|wel+come|잘+오다|"잘(well) 왔어요(come)"가 붙어서 환영이 됐어요.
important|im+port+ant|안으로+나르다+~한|안으로 실어 나를(import) 만큼 무게가 있다는 데서 "중요한"이 됐어요.
overtime|over+time|넘어서+시간|정해진 시간(time)을 넘어(over) 일하는 것이 초과 근무예요.
vacation|vac+ation|비우다+~하는 것|vac는 "비어 있는"이에요. vacuum(진공), vacant(빈)와 같아요. 일정을 비우는 것이 휴가예요.
holiday|holi+day|거룩한+날|원래 holy day(거룩한 날)였어요. 종교 축일에 일을 쉬던 데서 휴일이 됐어요.
catalog|cata+log|하나하나 다+세어 말하다|그리스어 katalogos에서 왔어요. 하나하나 다 세어(log) 적은 목록이에요.
elevator|elev+ator|들어 올리다+~하는 기계|elevate(들어 올리다)에 "~하는 것"이 붙었어요. 사람을 들어 올리는 기계예요.
umbrella|umbr+ella|그늘+작은|라틴어 umbra(그늘)에 "작은"이 붙은 말이에요. 원래는 햇빛을 가리는 작은 그늘이었어요.
bakery|bak+ery|굽다+가게|-ery는 가게나 장소예요. 빵을 굽는(bake) 가게라서 bakery예요.
grocery|grocer+y|식료품상+가게|grocer는 원래 물건을 대량(gross)으로 사고팔던 상인이었어요. 그 가게가 grocery예요.
uniform|uni+form|하나+모양|모두 한(uni) 모양(form)으로 입는 옷이에요. unicorn(뿔이 하나), unique(하나뿐인)도 같은 uni예요.
email|e+mail|전자+우편|electronic mail(전자 우편)을 줄인 말이에요.
customer|custom+er|습관+사람|custom은 "습관"이에요. 습관처럼 늘 와서 사 가는 사람이 손님이에요.
question|quest+ion|찾아 나서다+~하는 것|quest(모험, 탐색)와 같은 뿌리예요. 답을 찾아 나서는 것이 질문이에요.
remember|re+member|다시+마음에 두다|여기 member는 "회원"이 아니라 라틴어 memor(기억하는)예요. 다시(re) 마음에 떠올리는 것이에요.
reserve|re+serve|따로+지키다|따로(re) 지켜(serve) 두는 것이라 예약하다, 남겨 두다예요.
confirm|con+firm|완전히+단단한|firm은 "회사" 말고 "단단한"이라는 뜻도 있어요. 단단하게(firm) 굳히는 것이 확정이에요.
attend|at+tend|~쪽으로+뻗다|마음이나 몸을 ~쪽으로 뻗는 것이라 참석하다, 주의를 기울이다예요. extend(밖으로 뻗다)와 같은 tend예요.
contract|con+tract|함께+끌다|서로(con) 끌어당겨(tract) 묶는 약속이 계약이에요. tractor(끄는 차), attract(끌어당기다)도 같은 tract예요.
deliver|de+liver|벗어나+자유롭게|liver(간)와는 상관없어요. 라틴어 liber(자유로운)에서 왔고, 손에서 놓아 보내는 것이 배달이에요.
purchase|pur+chase|~을 위해+쫓다|원하는 걸 쫓아가서(chase) 손에 넣는 것이 구매예요.
repair|re+pair|다시+준비하다|pair(짝)와는 상관없어요. 라틴어 parare(준비하다)에서 왔어요. 다시(re) 쓸 수 있게 만드는 것이 수리예요.
audience|audi+ence|듣다+~하는 것|audio(오디오), audition(오디션)과 같은 뿌리예요. 듣는 사람들이 청중이에요.
explain|ex+plain|밖으로+평평하게|구겨진 걸 평평하게(plain) 펴서 보여주는 것이 설명이에요.
nervous|nerv+ous|신경+~한|-ous는 "~한"이에요. famous, dangerous도 같아요. 신경이 곤두선 상태라서 긴장한, 초조한이에요.
confident|con+fid+ent|완전히+믿다+~한|fid는 "믿음"이에요. 스스로를 완전히 믿는 상태가 자신감 있는 거예요.
product|pro+duct|앞으로+이끌다|앞으로(pro) 이끌어 내놓은(duct) 것이 제품이에요.
report|re+port|되돌려+나르다|port는 "나르다"예요. 소식을 되가져오는 것이 보고예요. transport, import, export의 port도 같아요.
package|pack+age|싸다+것|싸서(pack) 묶은 것이 소포, 꾸러미예요.
drawer|draw+er|끌다+것|draw는 "그리다" 말고 "끌다"라는 뜻도 있어요. 끌어당겨 여는 것이 서랍이에요.
sample|sample|example의 앞부분이 떨어진 말|sample은 example과 같은 말이었어요. 앞의 e가 떨어져 나가면서 견본이라는 뜻으로 따로 쓰이게 됐어요.
funny|fun+ny|재미+~한|fun에 "~한"을 뜻하는 -y가 붙었어요. 짧은 단어 뒤라서 n이 하나 더 붙었어요.
slowly|slow+ly|느린+~하게|-ly는 "~하게"예요. finally, clearly도 같아요.
finally|final+ly|마지막의+~하게|마지막(final)에 이르러서, 즉 마침내예요.
speaker|speak+er|말하다+사람|말하는 사람이 연사예요. 소리를 내는 스피커도 같은 말이에요.
visitor|visit+or|방문하다+사람|-or도 -er처럼 "~하는 사람"이에요. director, actor도 같아요.
director|direct+or|이끌다+사람|방향을 잡아 이끄는(direct) 사람이 감독, 이사예요.
everyone|every+one|모든+사람|모든(every) 한 사람(one)씩, 즉 모두예요.
equipment|equip+ment|갖추다+~한 것|필요한 걸 갖춰(equip) 놓은 것이 장비예요.
training|train+ing|훈련하다+~하는 것|train은 원래 "끌다"예요. 기차도 줄줄이 끌고 가서 train이에요.
meeting|meet+ing|만나다+~하는 것|만나는 일이 회의예요.
return|re+turn|되돌아+돌다|돌아서(turn) 되돌아가는(re) 것이에요.
shipment|ship+ment|배로 보내다+~한 것|ship은 "배" 말고 "보내다"라는 뜻도 있어요. 요즘은 트럭으로 보내도 ship이에요.
warehouse|ware+house|물건+집|ware는 "물건"이에요. software, hardware의 ware도 같은 말이에요.
inventory|invent+ory|찾아내다+목록|invent의 옛 뜻은 "찾아내다"예요. 창고에서 찾아낸 물건을 적은 목록이 재고예요.
renovate|re+nov+ate|다시+새로운+~하게 하다|nov는 "새로운"이에요. novel(새로운 이야기, 소설), innovation(혁신)도 같은 뿌리예요.
maintenance|main+ten+ance|손+잡다+~하는 것|프랑스어 main(손)과 tenir(잡다)에서 왔어요. 손으로 잡고 관리하는 것이 유지보수예요.
inspect|in+spect|안을+보다|spect는 "보다"예요. 안을 들여다보는 것이 점검이에요. spectator(관중), respect(다시 보다, 존경)도 같아요.
conference|con+fer+ence|함께+가져오다+~하는 것|의견을 함께(con) 가져오는(fer) 자리가 회의예요. transfer, offer의 fer도 같아요.
transfer|trans+fer|건너+나르다|저쪽으로 건너(trans) 나르는(fer) 것이 이동, 송금, 환승이에요.
promote|pro+mote|앞으로+움직이다|앞으로(pro) 움직이게(mote) 하는 것이라 승진시키다, 홍보하다예요. motor, motion도 "움직이다"예요.
retire|re+tire|뒤로+끌다|tire(피곤하다)와는 상관없어요. 프랑스어 retirer(뒤로 물러나다)에서 왔어요.
review|re+view|다시+보다|다시(re) 보는(view) 것이 검토, 복습이에요.
submit|sub+mit|아래로+보내다|mit은 "보내다"예요. 윗사람 아래로 서류를 보내는 것이 제출이에요. transmit(전송하다)도 같아요.
revise|re+vise|다시+보다|vise는 "보다"예요. vision, visit도 같은 뿌리예요. 다시 보고 고치는 것이 수정이에요.
replace|re+place|다시+놓다|다른 걸 그 자리에 다시 놓는 것이 교체예요.
survey|sur+vey|위에서+보다|위에서(sur) 내려다보듯 전체를 살피는 것이 조사예요. surface(표면)의 sur도 "위"예요.
outline|out+line|바깥+선|바깥(out) 선(line)만 그린 것이 윤곽, 개요예요.
feedback|feed+back|먹이다+되돌려|원래 음향 용어예요. 나온 소리가 다시 마이크로 먹여지는 현상을 말했는데, 결과를 되돌려 주는 의견이 됐어요.
encourage|en+courage|불어넣다+용기|en-은 "~하게 만들다"예요. 용기(courage)를 불어넣는 것이 격려예요.
inform|in+form|안에+모양|머릿속에 모양(form)을 만들어 주는 것이 알리는 거예요.
membership|member+ship|회원+자격|-ship은 상태나 자격이에요. friendship(우정), leadership(리더십)도 같아요.
subscribe|sub+scribe|아래에+쓰다|원래 문서 아래(sub)에 이름을 써서(scribe) 동의한다는 뜻이었어요. 그게 구독, 가입이 됐어요.
manual|manu+al|손+~의|손(manus)으로 하는 것이라 수동의, 손에 들고 보는 책이라 설명서예요. manager와 같은 뿌리예요.
upgrade|up+grade|위로+등급|등급(grade)을 위로(up) 올리는 것이에요.
technician|techn+ician|기술+전문가|-ician은 전문가예요. musician(음악가), magician(마술사)도 같아요.
construction|con+struct+ion|함께+쌓다+~하는 것|struct는 "쌓다"예요. 재료를 함께 쌓아 올리는 것이 건설이에요. structure(구조)도 같아요.
annual|ann+ual|해+~의|ann은 "해(年)"예요. 해마다 하는 것이 연례예요. anniversary도 같은 뿌리예요.
anniversary|anni+vers+ary|해+돌다+날|해(anni)가 한 바퀴 돌아(vers) 다시 온 날이 기념일이에요.
supervisor|super+vis+or|위에서+보다+사람|위에서(super) 지켜보는(vis) 사람이 관리자예요.
workshop|work+shop|일+작업장|원래 일하는 작업장이었어요. 모여서 직접 해 보는 연수가 됐어요.
reception|re+cept+ion|되+받다+~하는 것|cept는 "받다"예요. 손님을 받는 곳이 접수처, 받는 자리가 환영회예요. accept(받아들이다)도 같아요.
contribute|con+tribute|함께+나눠 주다|함께(con) 나눠 주는(tribute) 것이 기여, 기부예요. distribute(나누어 주다)도 같아요.
express|ex+press|밖으로+누르다|생각을 밖으로(ex) 눌러(press) 짜내는 것이 표현이에요. 급행열차 express도 "쭉 밀고 가는" 거예요.
reflect|re+flect|뒤로+구부리다|빛이 뒤로(re) 꺾여(flect) 돌아오는 게 반사예요. 생각을 되돌아보는 것이 반성이에요. flexible(잘 휘는)과 같은 뿌리예요.
impact|im+pact|안으로+밀어 박다|안으로 세게 밀어 박는 것이라 충격, 영향이에요.
increase|in+crease|위로+자라다|crease는 라틴어 "자라다"예요. 위로 자라면 increase, 아래로(de) 자라면 decrease예요.
decrease|de+crease|아래로+자라다|increase의 반대예요. 아래로(de) 줄어드는 것이에요.
handout|hand+out|손+밖으로|손(hand)으로 나눠 주는(out) 것이 유인물이에요.
overnight|over+night|넘어서+밤|밤(night)을 넘어(over) 다음 날까지, 즉 하룻밤 사이에예요.
reminder|re+mind+er|다시+마음+~하는 것|다시(re) 마음(mind)에 떠올리게 하는 것이 알림이에요.
depart|de+part|떨어져+나누다|떨어져(de) 나뉘어 가는 것이 출발이에요.
refreshments|re+fresh+ment+s|다시+상쾌한+~한 것+여러 개|다시(re) 상쾌하게(fresh) 해 주는 것들이라 다과예요.
portable|port+able|나르다+~할 수 있는|들고 나를(port) 수 있는(able) 것이 휴대용이에요.
malfunction|mal+function|나쁘게+작동|mal-은 "나쁜"이에요. malware(악성 프로그램)도 같아요.
outage|out+age|꺼짐+상태|전기나 서비스가 나간(out) 상태가 정전, 서비스 중단이에요.
landlord|land+lord|땅+주인|땅(land)의 주인(lord)이 집주인이에요.
spacious|spaci+ous|공간+~한|space(공간)가 넉넉한 거예요.
neighborhood|neighbor+hood|이웃+무리|-hood는 무리나 상태예요. childhood(어린 시절)도 같아요.
fitness|fit+ness|건강한+~함|-ness는 형용사를 명사로 바꿔요. kindness(친절)도 같아요.
newsletter|news+letter|소식+편지|소식(news)을 담은 편지(letter)예요.
exhibition|ex+hibit+ion|밖으로+들다+~하는 것|밖으로(ex) 꺼내 들어(hibit) 보여주는 것이 전시회예요.
admission|ad+miss+ion|안으로+보내다+~하는 것|miss는 "보내다"예요. 안으로 들여보내는 것이 입장, 입학이에요.
percentage|per+cent+age|~마다+100+~한 것|100(cent)마다(per) 얼마인지가 백분율이에요. century(100년), centimeter도 같은 cent예요.
overall|over+all|위에서+전부|전부(all)를 위에서(over) 내려다본 전체적인 모습이에요.
instead|in+stead|~에+자리|그 자리(stead)에(in), 즉 대신에예요.
however|how+ever|어떻게+언제나|어떻게(how) 하든(ever)이라는 뜻에서 "하지만"이 됐어요.
therefore|there+fore|그것+때문에|그것(there) 때문에(fore = for), 즉 그러므로예요.
moreover|more+over|더+넘어서|거기에 더(more) 넘어서(over), 즉 게다가예요.
dessert|des+sert|치우다+차리다|프랑스어 desservir(상을 치우다)에서 왔어요. 식사를 치운 뒤 나오는 음식이에요. desert(사막)와 철자가 달라요.
recipe|recipe|라틴어 "가져가라!"|원래 처방전 맨 위에 쓰던 라틴어 명령어 "가져가라(take)"예요. 약 짓는 법이 요리법이 됐어요.
ingredient|in+gredi+ent|안으로+걸어가다+것|요리 안으로(in) 걸어 들어가는(gredi) 것이 재료예요.
souvenir|sou+venir|아래에서+오다|프랑스어 "떠오르다, 기억하다"예요. 기억이 떠오르게 하는 물건이 기념품이에요.
tourist|tour+ist|여행+사람|-ist는 사람이에요. artist, pianist도 같아요.
sightseeing|sight+see+ing|볼거리+보다+~하는 것|볼거리(sight)를 보러(see) 다니는 것이 관광이에요.
rental|rent+al|빌리다+~하는 것|빌리는(rent) 것이에요.
laptop|lap+top|무릎+위|무릎(lap) 위(top)에 올려놓고 쓰는 컴퓨터예요. 책상 위에 두는 건 desktop이에요.
password|pass+word|지나가다+말|보초 앞을 지나갈(pass) 때 대던 암호(word)에서 왔어요.
website|web+site|거미줄+자리|전 세계를 거미줄(web)처럼 잇는 인터넷 위의 자리(site)예요.
delivery|deliver+y|배달하다+~하는 것|배달하는 일이에요.
refrigerator|re+friger+ator|완전히+차갑게 하다+기계|라틴어 frigus(차가움)에서 왔어요. 너무 길어서 보통 fridge라고 줄여 말해요.
suitcase|suit+case|정장+상자|정장(suit)을 넣어 다니던 상자(case)예요.
passport|pass+port|지나가다+항구|항구(port)를 지나갈(pass) 수 있게 해 주던 문서예요.
customs|custom+s|관습+여럿|관습(custom)처럼 늘 내던 세금에서 세관이 됐어요.
platform|plat+form|평평한+모양|평평한(plat) 모양(form)의 단이라서 승강장, 연단이에요.
envelope|en+velope|안에+싸다|안에(en) 싸서(velope) 넣는 것이 봉투예요. develop(펼치다)도 같은 뿌리예요.
farewell|fare+well|지내다+잘|"잘(well) 지내요(fare)"라는 인사가 작별이 됐어요. fare(요금)도 원래 "여행하다"예요.
promotion|pro+mot+ion|앞으로+움직이다+~하는 것|앞으로 움직이게 하는 것이라 승진, 홍보예요.
vacancy|vac+ancy|비어 있는+상태|자리가 비어 있는(vac) 상태라서 빈방, 결원이에요.
microphone|micro+phone|작은+소리|작은(micro) 소리(phone)를 크게 키워 주는 기계예요. telephone(멀리 가는 소리)도 같은 phone이에요.
memorize|memor+ize|기억+~하게 하다|-ize는 "~하게 만들다"예요. 기억(memory)하게 만드는 것이 암기예요.
confidence|con+fid+ence|완전히+믿다+~함|confident의 명사형이에요. 스스로를 완전히 믿는 마음이에요.
introduction|intro+duct+ion|안으로+이끌다+~하는 것|introduce의 명사형이에요.
surprise|sur+prise|위에서+잡다|위에서(sur) 덮쳐 잡는(prise) 것이라 깜짝 놀라게 하다예요.
mistake|mis+take|잘못+잡다|잘못(mis) 잡은(take) 것이 실수예요. misunderstand(잘못 이해하다)도 같은 mis예요.
succeed|suc+ceed|뒤이어+가다|앞사람 뒤를 이어(suc) 가는(ceed) 것이라 뒤를 잇다, 성공하다예요.
personal|person+al|사람+~의|한 사람(person)의 것이라 개인적인이에요.
boarding|board+ing|갑판+~하는 것|board는 "판자"예요. 배의 판자 갑판 위로 올라타던 데서 탑승이 됐어요.
venue|venue|라틴어 "오다"|라틴어 venire(오다)에서 왔어요. 사람들이 오는 곳이라서 장소예요.
revenue|re+venue|되+오다|되돌아(re) 들어오는(venue) 돈이 수익이에요. venue(장소)와 같은 "오다"예요.
expand|ex+pand|밖으로+펼치다|밖으로(ex) 펼치는(pand) 것이 확장이에요.
forecast|fore+cast|미리+던지다|앞을 미리(fore) 던져(cast) 보는 것이 예측, 일기 예보예요.
headquarters|head+quarters|우두머리+숙소|군대 지휘관(head)의 숙소(quarters)에서 본사가 됐어요.
evaluate|e+valu+ate|밖으로+가치+~하게 하다|가치(value)를 밖으로 끄집어내 따져 보는 것이 평가예요.
withdraw|with+draw|뒤로+끌다|with의 옛 뜻은 "뒤로"예요. 뒤로(with) 끌어오는(draw) 것이 인출, 철회예요.
outstanding|out+standing|밖으로+서 있는|밖으로 튀어나와 서 있어서 뛰어난, 또 아직 처리 안 되고 남아 있는이에요.
reliable|reli+able|의지하다+~할 수 있는|rely(의지하다)에 -able이 붙었어요. 기댈 수 있는 것이 믿을 만한 거예요.
durable|dur+able|오래가다+~할 수 있는|dur는 "오래가다"예요. during(~ 동안)도 같은 뿌리예요.
consumer|con+sum+er|완전히+가져가다+사람|다 가져가서 써 버리는 사람이 소비자예요.
temporary|tempor+ary|시간+~의|tempor는 "시간"이에요. 짧은 시간 동안만인 것이 임시예요. tempo(빠르기)도 같아요.
convince|con+vince|완전히+이기다|vince는 "이기다"예요. 말로 완전히 이겨서 믿게 하는 것이 설득이에요. victory(승리)도 같은 뿌리예요.
demonstrate|de+monstr+ate|완전히+보여주다+~하게 하다|monster(괴물)와 같은 뿌리예요. monster는 원래 "경고로 보여주는 것"이었어요.
perspective|per+spect+ive|꿰뚫어+보다+~하는 것|꿰뚫어(per) 보는(spect) 방식이 관점이에요.
evidence|e+vid+ence|밖으로+보이다+~한 것|밖으로 드러나 보이는(vid) 것이 증거예요. video도 같은 vid예요.
interrupt|inter+rupt|사이에+깨다|말 사이에(inter) 끼어들어 깨는(rupt) 것이 방해예요.
distribute|dis+tribute|여기저기+나눠 주다|여기저기(dis) 나눠 주는(tribute) 것이 배포예요.
exceed|ex+ceed|넘어+가다|선을 넘어(ex) 가는(ceed) 것이 초과예요.
manufacture|manu+fact+ure|손+만들다+~하는 것|원래 손(manu)으로 만드는(fact) 것이었어요. 지금은 기계로 만들어도 manufacture예요.
income|in+come|안으로+들어오다|안으로(in) 들어오는(come) 돈이 소득이에요.
insurance|in+sur+ance|~하게 만들다+확실한+~하는 것|확실하게(sure) 만들어 두는 것이 보험이에요.
wholesale|whole+sale|통째로+판매|통째로(whole) 한꺼번에 파는 것이 도매예요.
retail|re+tail|다시+자르다|tail(꼬리)과는 상관없어요. 프랑스어 "다시 잘라 팔다"에서 왔어요. tailor(재단사)와 같은 뿌리예요.
inspire|in+spire|안으로+숨 쉬다|숨(spire)을 불어넣는 것이 영감을 주는 거예요. spirit(정신)도 같은 뿌리예요.
payroll|pay+roll|급여+두루마리|급여 받을 사람 명단을 두루마리(roll)에 적던 데서 왔어요.
prototype|proto+type|처음+틀|처음(proto) 만든 틀(type)이 시제품이에요.
satisfaction|satis+fact+ion|충분히+만들다+~하는 것|충분하게(satis) 만들어 주는 것이 만족이에요.
workforce|work+force|일+힘|일하는(work) 힘(force), 즉 전체 인력이에요.
shortage|short+age|모자란+상태|모자란(short) 상태가 부족이에요.
output|out+put|밖으로+내놓다|밖으로(out) 내놓은(put) 것이 생산량, 결과물이에요.
checkout|check+out|확인하다+나가다|확인(check)하고 나가는(out) 곳이 계산대, 체크아웃이에요.
overseas|over+seas|건너+바다|바다(seas)를 건너(over) 있는 곳이 해외예요.
upcoming|up+coming|가까이+오는|가까이(up) 다가오고(coming) 있어서 곧 있을, 다가오는이에요.
affordable|afford+able|감당하다+~할 수 있는|돈을 감당할(afford) 수 있는(able) 가격이라 저렴한이에요.
brainstorm|brain+storm|뇌+폭풍|머릿속에 폭풍(storm)이 몰아치듯 생각을 쏟아내는 거예요.
takeaway|take+away|가져가다+멀리|가져갈(take away) 것이라 핵심 교훈, 포장 음식이에요.
storytelling|story+tell+ing|이야기+말하다+~하는 것|이야기(story)를 들려주는(tell) 것이에요.
fluent|flu+ent|흐르다+~한|말이 물 흐르듯(flu) 나오는 것이 유창한 거예요. fluid(액체)도 같은 뿌리예요.
pronounce|pro+nounce|밖으로+알리다|소리를 밖으로(pro) 내서 알리는(nounce) 것이 발음이에요. announce(발표하다)도 같은 뿌리예요.
framework|frame+work|틀+짜임|틀(frame)로 짠 것이 뼈대, 체계예요.
rephrase|re+phrase|다시+표현|다시(re) 표현하는(phrase) 거예요.
viewpoint|view+point|보다+지점|보는(view) 지점(point)이 관점이에요.
entrepreneur|entre+preneur|사이에+잡는 사람|프랑스어에서 왔어요. 일과 일 사이에 뛰어들어 기회를 잡는 사람이 기업가예요.
itinerary|itiner+ary|여행길+~의 것|라틴어 iter(여행)에서 왔어요. 여행길을 적어 둔 것이 일정표예요.
postpone|post+pone|뒤로+놓다|뒤로(post) 미뤄 놓는(pone) 것이 연기예요. component(함께 놓인 부품)의 pon도 "놓다"예요.
transition|trans+it+ion|건너+가다+~하는 것|저쪽으로 건너(trans) 가는(it) 것이 전환이에요.
convey|con+vey|함께+길|함께(con) 길(vey)을 따라 날라 주는 것이 전달이에요.
rehearse|re+hearse|다시+써레질하다|밭을 다시 갈아엎는다는 옛 프랑스어에서 왔어요. 몇 번이고 되풀이하는 게 리허설이에요.
confidential|con+fid+ential|완전히+믿다+~한|믿는 사람에게만 말하는 것이라 기밀의예요. confident와 같은 fid예요.
consecutive|con+secu+tive|함께+따라가다+~한|줄줄이 따라오는(secu) 것이라 연속적인이에요. sequence(순서)도 같아요.
enclose|en+close|안에+닫다|안에(en) 넣고 닫는(close) 것이 동봉이에요.
equivalent|equi+val+ent|같은+가치+~한|가치(val)가 같은(equi) 것이 동등한 거예요.
monotone|mono+tone|하나의+음|하나(mono)의 음(tone)으로만 말하는 단조로운 목소리예요.
metaphor|meta+phor|넘어+나르다|뜻을 다른 말로 넘겨(meta) 나르는(phor) 것이 은유예요. 그리스에서는 지금도 이삿짐 트럭에 metafores라고 써요.
keynote|key+note|으뜸+음|음악에서 곡의 중심이 되는 음이 key note예요. 행사의 중심 연설이 기조연설이에요.
punchline|punch+line|주먹+줄|주먹(punch)을 날리듯 탁 치는 마지막 줄이 농담의 핵심 구절이에요.
workload|work+load|일+짐|일(work)의 짐(load)이 업무량이에요.
overdue|over+due|넘어서+기한|기한(due)을 넘긴(over) 것이 연체예요.
precaution|pre+caution|미리+조심|미리(pre) 조심하는(caution) 것이 예방 조치예요.
substitute|sub+stitute|대신+세우다|아래에서 대신(sub) 세우는(stitute) 것이 대체, 대리예요.
disclose|dis+close|반대+닫다|닫은 것을 반대로(dis) 여는 것이 공개예요.
duplicate|du+plic+ate|둘+접다+~하게 하다|둘(du)로 접는(plic) 것이라 복제, 사본이에요.
contradict|contra+dict|반대로+말하다|반대로(contra) 말하는(dict) 것이 반박, 모순이에요. dictionary(말 모음)의 dict도 "말하다"예요.
counterargument|counter+argument|반대+주장|반대(counter) 주장(argument)이 반론이에요.
toast|toast|구운 빵 조각|옛날에 와인에 구운 빵 조각(toast)을 넣어 맛을 냈어요. 그 잔을 들고 건강을 빌던 데서 건배가 toast가 됐어요.
eulogy|eu+logy|좋은+말|좋은(eu) 말(logy)이라서 추도사, 찬사예요.
bankruptcy|bank+rupt+cy|탁자+깨진+상태|이탈리아어 banca rotta(부서진 탁자)에서 왔어요. 돈을 못 갚은 환전상의 탁자를 부숴 버렸다고 해요.
unanimous|un+anim+ous|하나+마음+~한|하나(un)의 마음(anim)인 것이 만장일치예요.
transparent|trans+parent|꿰뚫어+보이는|parent(부모)와는 상관없어요. 라틴어 parere(보이다)에서 왔어요. 속이 꿰뚫어 보이는 거예요.
outsource|out+source|밖에서+공급원|밖에서(out) 공급받는(source) 것이 외주예요.
benchmark|bench+mark|받침대+표시|측량사가 돌에 새겨 받침대(bench)처럼 쓰던 기준 표시(mark)에서 왔어요.
streamline|stream+line|흐름+선|물살(stream)을 덜 받는 매끈한 선에서 "간소화하다"가 됐어요.
mortgage|mort+gage|죽은+담보|프랑스어 "죽은 서약"이에요. 빚을 다 갚거나 못 갚으면 그 약속이 죽는다는 뜻이에요.
deadlock|dead+lock|죽은+잠금|꼼짝 못 하게 잠긴(lock) 상태가 교착 상태예요.
monopoly|mono+poly|혼자+팔다|여기 poly는 "많은"이 아니라 그리스어 polein(팔다)이에요. 혼자(mono)만 파는 것이 독점이에요.
turnover|turn+over|돌다+넘어|사람이나 물건이 휙휙 바뀌어 넘어가는 것이라 이직률, 회전율, 매출이에요.
takeover|take+over|가져가다+넘겨|넘겨(over) 가져가는(take) 것이 인수예요.
shareholder|share+hold+er|주식+갖다+사람|주식(share)을 가진(hold) 사람이 주주예요.
trademark|trade+mark|거래+표시|거래(trade)할 때 쓰는 표시(mark)가 상표예요.
verbatim|verb+atim|말+그대로|라틴어로 "말 그대로"예요. verb(동사)도 원래 "말"이에요.
hypothesis|hypo+thesis|아래에+놓음|논리의 아래(hypo)에 깔아 놓은(thesis) 생각이 가설이에요.
paradox|para+dox|어긋난+생각|보통 생각(dox)과 어긋나는(para) 것이 역설이에요.
synergy|syn+ergy|함께+일|함께(syn) 일하는(ergy) 힘이에요. energy의 ergy도 "일"이에요.
juxtapose|juxta+pose|나란히+놓다|나란히(juxta) 놓고(pose) 비교하는 거예요.
empathy|em+pathy|안으로+느낌|상대 마음 안으로(em) 들어가 느끼는(pathy) 것이 공감이에요. sympathy(함께 느낌, 동정)도 같아요.
magnanimous|magn+anim+ous|큰+마음+~한|마음(anim)이 큰(magn) 것이 너그러운 거예요. unanimous와 같은 anim이에요.
bottleneck|bottle+neck|병+목|병(bottle)의 목(neck)처럼 좁아서 막히는 곳이 병목이에요.
skyrocket|sky+rocket|하늘+로켓|로켓처럼 하늘로 치솟는 거예요.
windfall|wind+fall|바람+떨어짐|바람에 떨어진 과일은 누구나 주워 가질 수 있었대요. 그래서 뜻밖의 횡재예요.
headwind|head+wind|정면+바람|정면(head)에서 불어오는 맞바람이 역풍, 악재예요.
tailwind|tail+wind|뒤+바람|뒤(tail)에서 밀어 주는 바람이 순풍, 호재예요.
watershed|water+shed|물+갈라짐|빗물이 양쪽으로 갈라지는 산줄기가 분수령이에요. 그래서 큰 전환점이에요.
foreshadow|fore+shadow|미리+그림자|앞으로 올 일이 그림자(shadow)를 미리(fore) 드리우는 것이 복선이에요.
understatement|under+state+ment|덜+말하다+~한 것|실제보다 덜(under) 말하는 것이 절제된 표현이에요.
hyperbole|hyper+bole|넘어+던지다|과녁을 넘어(hyper) 던지는(bole) 것이 과장법이에요.
spearhead|spear+head|창+끝|창(spear)의 끝(head)처럼 맨 앞에서 이끄는 거예요.
downsize|down+size|아래로+크기|크기(size)를 줄이는(down) 거예요.
offshore|off+shore|떨어진+해안|해안(shore)에서 떨어진(off) 곳이라 해외의, 역외의예요.
outperform|out+perform|넘어서+해내다|남보다 더 잘 해내는 거예요.
turnaround|turn+around|돌다+빙|빙 돌아서는 것이라 호전, 반전이에요.
foothold|foot+hold|발+디딤|발(foot)을 디딜(hold) 곳이 발판이에요.
amortize|a+mort+ize|~로+죽음+~하게 하다|빚을 조금씩 "죽여" 나가는 것이 분할 상환이에요. mortgage와 같은 mort예요.
unprecedented|un+pre+cedent+ed|아닌+앞에+간 것+~된|앞서(pre) 간(cedent) 예가 없는(un) 것이 전례 없는 거예요.
`);
