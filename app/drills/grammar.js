// 문법 문제 (토익 Part 5 형식)
// 한 줄에 한 문제: 유형|문장(빈칸은 ___)|보기1/보기2/보기3/보기4|정답 번호(1~4)|해설|단계(1 초급 · 2 중급 · 3 고급, 없으면 1)
// 앱에서 보기 순서를 섞어서 내요
window.GRAMMAR = [];
window.addGram = text => {
  for (const line of text.split('\n')) {
    const t = line.trim(); if (!t) continue;
    const [type, q, o, a, ex, lv] = t.split('|').map(s => s.trim());
    const opts = o.split('/').map(s => s.trim());
    let h = 0; for (const ch of q) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    window.GRAMMAR.push({ id: 'g' + h.toString(36), type, q, opts, a: +a - 1, ex, lv: +lv || 1 });
  }
};
addGram(`
형용사 자리|The new software is ___ with most smartphones.|compatible/compatibly/compatibility/compare|1|be동사 뒤 보어 자리에는 형용사가 와요. compatible with = ~와 호환되는.
형용사 자리|Please submit a ___ report by Friday.|detail/detailed/detailing/details|2|관사 a와 명사 report 사이는 형용사 자리예요. detailed = 자세한.
형용사 자리|Ms. Kim gave an ___ presentation on the new market.|inform/information/informative/informatively|3|관사와 명사 사이 형용사 자리. informative = 유익한.
형용사 자리|The hotel staff were extremely ___ during our stay.|help/helpful/helpfully/helpfulness|2|부사 extremely의 꾸밈을 받는 보어 자리라서 형용사예요.
형용사 자리|All employees must keep customer data ___.|confident/confidential/confidentially/confidence|2|keep + 목적어 + 형용사(목적격 보어). confidential = 기밀의. confident(자신 있는)는 뜻이 맞지 않아요.|2
형용사 자리|The company reported ___ growth in the third quarter.|significance/significant/significantly/signify|2|명사 growth를 꾸미는 형용사 자리예요.
형용사 자리|Applicants with ___ experience in sales are preferred.|previous/previously/preview/previewing|1|명사 experience 앞은 형용사 자리. previous = 이전의.
형용사 자리|The terms of the contract are not ___.|negotiable/negotiate/negotiation/negotiably|1|be동사(are not) 뒤 보어 자리라서 형용사예요.
부사 자리|The package was ___ delivered to the wrong address.|mistake/mistaken/mistakenly/mistakes|3|수동태 be와 과거분사 사이는 부사 자리예요.
부사 자리|Sales have increased ___ since the new ad campaign.|steady/steadily/steadiness/steadied|2|목적어가 필요 없는 동사 increase 뒤에서 동사를 꾸미는 부사예요.
부사 자리|Please read the instructions ___ before using the machine.|careful/carefully/care/carefulness|2|문장이 이미 완전하니 동사 read를 꾸미는 부사가 와요.
부사 자리|The new manager is ___ respected by her team.|high/highly/height/higher|2|highly respected = 매우 존경받는. high는 "높이"라는 물리적인 뜻이에요.|2
부사 자리|Our office is ___ located near the subway station.|convenient/conveniently/convenience/convene|2|be와 과거분사(located) 사이는 부사 자리예요.
부사 자리|The CEO will ___ announce the merger next week.|official/officially/office/officiate|2|조동사 will과 동사원형 announce 사이는 부사 자리예요.
부사 자리|The repairs were completed ___ on schedule.|exact/exactly/exactness/exacting|2|전치사구 on schedule을 꾸미는 부사. exactly on schedule = 정확히 일정대로.|2
부사 자리|Ticket prices have risen ___ over the past year.|sharp/sharply/sharpen/sharpness|2|동사 rise 뒤에서 동사를 꾸미는 부사예요.
명사 자리|We appreciate your ___ in this matter.|cooperate/cooperative/cooperation/cooperatively|3|소유격 your 뒤는 명사 자리예요.
명사 자리|The ___ of the new branch is scheduled for May.|open/opened/opening/opens|3|the와 of 사이는 명사 자리. opening = 개점.
명사 자리|Mr. Park has extensive ___ in project management.|know/knowledge/knowledgeable/knowingly|2|형용사 extensive 뒤는 명사 자리예요.
명사 자리|Please contact the front desk for ___.|assist/assistant/assistance/assisted|3|전치사 for 뒤 명사 자리. 셀 수 없는 "도움"은 assistance예요. assistant(조수)는 셀 수 있어서 관사가 필요해요.|2
명사 자리|Customer ___ is our top priority.|satisfy/satisfied/satisfaction/satisfying|3|문장의 주어 자리라서 명사가 와요. customer satisfaction = 고객 만족.
명사 자리|The company offers ___ for employees who work overtime.|compensate/compensation/compensated/compensatory|2|동사 offers의 목적어 자리라서 명사예요.
명사 자리|All ___ must register at the front desk.|visit/visiting/visitors/visited|3|All 뒤 주어 자리에는 복수 명사가 와요.
명사 자리|There has been a sharp ___ in demand for electric cars.|increase/increased/increasingly/increasing|1|a + 형용사 sharp 뒤는 명사 자리. increase가 명사(증가)로 쓰였어요.|2
시제|Ms. Lee ___ at our company since 2019.|works/worked/has worked/will work|3|since + 과거 시점은 현재완료와 함께 써요.
시제|The board ___ the proposal at yesterday's meeting.|approves/approved/has approved/will approve|2|yesterday가 있으니 과거예요. 현재완료는 yesterday와 함께 못 써요.
시제|By the time you arrive, the meeting ___.|starts/started/will have started/has started|3|By the time + 현재시제(미래의 일) → 주절은 미래완료.|2
시제|The new branch ___ next month.|opened/has opened/will open/was opening|3|next month → 미래.
시제|If the shipment ___ late, we will notify you.|arrives/will arrive/arrived/arriving|1|조건을 나타내는 if절에서는 미래 대신 현재시제를 써요.|2
시제|Mr. Cho ___ a report when the power went out.|writes/was writing/has written/will write|2|과거 어느 순간(정전됐을 때) 하고 있던 일 → 과거진행.|2
시제|We ___ the results as soon as they are available.|announced/have announced/will announce/announce to|3|as soon as절은 현재시제지만 앞으로의 일이라 주절은 미래예요.|2
시제|Sales ___ steadily over the last three years.|grow/grew/have grown/will grow|3|over the last three years(지금까지 3년간) → 현재완료.
능동·수동|The conference ___ in Busan every year.|holds/is held/is holding/has held|2|회의는 "열리는" 것이라 수동태예요.
능동·수동|All expense reports must ___ by Friday.|submit/be submitted/submitting/have submitting|2|보고서는 "제출되는" 것 → 조동사 + be + 과거분사.
능동·수동|The manager ___ the new hires to the team yesterday.|introduced/was introduced/introducing/has been introduced|1|뒤에 목적어(the new hires)가 있으니 능동태예요.
능동·수동|Your password ___ every 90 days for security reasons.|must change/must be changed/must changing/must have change|2|비밀번호는 "바뀌는" 대상이라 수동태예요.
능동·수동|The report ___ by the finance team last week.|prepared/was prepared/has prepared/preparing|2|by + 행위자, 보고서는 "준비되는" 것 → 과거 수동.
능동·수동|Ms. Han ___ to lead the new project.|selected/has selected/has been selected/selecting|3|목적어가 없고 "선택된" 쪽이라 수동태(현재완료)예요.|2
능동·수동|Guests ___ to check out by 11 a.m.|ask/are asked/asking/have asked|2|손님은 "요청받는" 쪽 → 수동태.
능동·수동|The company ___ a new logo last month.|introduced/was introduced/is introduced/introducing|1|목적어 a new logo가 있으니 능동 과거예요.
수 일치|The list of new members ___ posted on the board.|is/are/were/be|1|주어의 핵심은 The list(단수)예요. of new members는 꾸밈말.
수 일치|Each of the employees ___ a parking permit.|receive/receives/receiving/are receiving|2|Each of + 복수 명사는 단수 동사를 써요.|2
수 일치|The products in this catalog ___ available online.|is/are/was/being|2|주어 The products가 복수예요.
수 일치|The number of applicants ___ increased this year.|have/has/are/were|2|The number of ~(~의 수)는 단수. A number of ~(많은 ~)는 복수예요.|2
수 일치|A number of customers ___ about the delay.|has complained/have complained/complains/is complaining|2|A number of + 복수 명사 → 복수 동사.|2
수 일치|Everyone who attended the workshop ___ a certificate.|receive/receives/were receiving/have received|2|Everyone은 단수 취급해요.
수 일치|The equipment in the lab ___ checked every month.|is/are/were/have|1|equipment는 셀 수 없는 명사라 단수예요.|2
수 일치|Sales of the new phone ___ expected to rise.|is/are/was/has|2|주어 Sales가 복수예요.
전치사·접속사|___ the heavy rain, the event was held as planned.|Although/Despite/Because/Even|2|뒤에 명사구(the heavy rain)만 있으니 전치사 Despite예요.
전치사·접속사|___ the weather was bad, the flight left on time.|Despite/Although/In spite of/Because of|2|뒤에 주어+동사가 있는 절이라 접속사 Although예요.
전치사·접속사|The store will be closed ___ renovations.|because/because of/since/so|2|뒤에 명사만 있으니 because of(전치사).
전치사·접속사|Please wait in the lobby ___ your name is called.|until/by/during/for|1|뒤에 절이 오니 접속사 until. by와 during은 전치사예요.
전치사·접속사|No calls will be taken ___ the meeting.|while/during/when/as soon as|2|뒤에 명사 the meeting → 전치사 during. while은 접속사예요.
전치사·접속사|Mr. Lim checked the figures again ___ he submitted the report.|before/prior to/in advance/ahead of|1|뒤에 절이 오니 접속사 before. prior to와 ahead of는 전치사예요.|2
전치사·접속사|___ his experience, Mr. Ahn was hired immediately.|Because/Due to/Since/As|2|뒤에 명사구 → 전치사 Due to.
전치사·접속사|The office will remain open ___ the holidays.|while/throughout/although/whereas|2|뒤에 명사 → 전치사 throughout(~ 내내).|2
접속사 의미|The product is popular, ___ it is expensive.|because/although/so that/unless|2|인기 있다 ↔ 비싸다: 반대되는 내용을 잇는 although.
접속사 의미|You cannot enter the building ___ you show your ID.|unless/if/because/so|1|신분증을 보여 주지 않으면 못 들어간다 → unless(~하지 않으면).
접속사 의미|Please arrive early ___ we can start on time.|so that/even though/unless/whereas|1|제시간에 시작할 수 있도록 → 목적의 so that.|2
접속사 의미|The first plan was cheap, ___ the second was faster.|whereas/because/unless/so that|1|두 계획을 대조하는 whereas(반면에).|2
접속사 의미|Sales fell last quarter; ___, profits increased.|therefore/however/moreover/for example|2|매출 감소 ↔ 이익 증가: 반대를 잇는 however.
접속사 의미|The hotel is near the airport. ___, it offers a free shuttle.|However/In addition/Otherwise/Instead|2|장점을 하나 더 보태는 In addition(게다가).
접속사 의미|Please back up your files; ___, you may lose your data.|otherwise/moreover/therefore/similarly|1|그렇게 하지 않으면 → otherwise.|2
접속사 의미|___ you need help, please call the front desk.|If/Unless/Although/Whereas|1|도움이 필요하면 → 조건의 If.
관계사|The candidate ___ we interviewed yesterday has accepted the offer.|whom/whose/which/what|1|사람 선행사 + 목적어가 빠진 절 → 목적격 whom.
관계사|This is the report ___ was mentioned at the meeting.|who/which/whose/where|2|사물 선행사 + 주어가 빠진 절 → which.
관계사|We need someone ___ experience includes sales.|who/whose/whom/which|2|뒤에 명사 experience가 바로 오고 "그 사람의 경력"이라는 뜻 → whose.|2
관계사|The hotel ___ we stayed offers a free breakfast.|which/where/who/what|2|뒤 절이 완전하고 장소를 가리키니 where예요.|2
관계사|___ the customers want most is fast delivery.|That/What/Which/Who|2|선행사 없이 "~하는 것"이라는 뜻 → What.|2
관계사|Employees ___ want to attend the seminar should register by Friday.|who/which/whom/whose|1|사람 선행사 + 주어가 빠진 절 → 주격 who.
관계사|Please return the form, ___ you can download from our website.|that/which/what/who|2|콤마 뒤(계속적 용법)에는 that을 못 써요. 사물이라 which.|2
관계사|The day ___ the new office opens will be announced soon.|which/when/where/what|2|시간 선행사 + 완전한 절 → when.|2
분사|The ___ documents must be signed by Friday.|attach/attached/attaching/attachment|2|문서는 "첨부된" 것 → 과거분사 attached.
분사|We received many ___ comments from customers.|encourage/encouraged/encouraging/encouragement|3|의견이 용기를 "주는" 것 → 현재분사 encouraging.|2
분사|Passengers ___ to Tokyo should go to Gate 12.|travel/traveled/traveling/travels|3|승객이 "여행하는" 주체 → 현재분사.
분사|The results of the survey were very ___.|disappoint/disappointed/disappointing/disappointment|3|결과가 실망을 "주는" 것 → disappointing. 사람이 실망을 느끼면 disappointed.|2
분사|Mr. Yoon was ___ with the quality of the service.|satisfy/satisfying/satisfied/satisfaction|3|사람이 만족을 "느끼는" 것 → satisfied.
분사|Products ___ in our factory are shipped worldwide.|make/making/made/makes|3|제품은 "만들어지는" 것 → 과거분사 made.
분사|Please fill out the form ___ the details of your trip.|describe/described/describing/description|3|양식이 내용을 "설명하는" 주체 → describing. 뒤에 목적어(the details)도 있어요.|2
분사|___ by the results, the team celebrated.|Pleasing/Pleased/Please/Pleasure|2|팀이 기쁨을 "느끼는" 쪽이라 과거분사로 시작하는 분사구문이에요.|2
준동사|The company plans ___ a new office in Busan.|open/to open/opening/opened|2|plan은 to부정사를 목적어로 써요.
준동사|Would you mind ___ the door?|close/to close/closing/closed|3|mind는 동명사를 목적어로 써요.
준동사|We look forward to ___ you at the conference.|see/seeing/seen/be seen|2|look forward to의 to는 전치사라서 동명사가 와요.|2
준동사|Ms. Choi decided ___ the job offer.|accept/accepting/to accept/accepted|3|decide는 to부정사를 목적어로 써요.
준동사|Please avoid ___ personal calls during work hours.|make/to make/making/made|3|avoid는 동명사를 목적어로 써요.
준동사|The manager asked us ___ the report by noon.|finish/to finish/finishing/finished|2|ask + 사람 + to부정사 = ~에게 …하라고 요청하다.
준동사|He is responsible for ___ the budget.|manage/managing/to manage/managed|2|전치사 for 뒤에는 동명사가 와요.
준동사|The goal of the program is ___ customer service.|improve/to improve/improved/improves|2|be동사 뒤 보어 자리에 "~하는 것"이 오면 to부정사예요.
대명사·비교|Ms. Park completed the project by ___.|she/her/herself/hers|3|by oneself = 혼자서. 재귀대명사가 와요.
대명사·비교|Please send the files to Mr. Kim and ___.|I/me/my/mine|2|전치사 to의 목적어라서 목적격 me.
대명사·비교|Our prices are lower than ___ of our competitors.|that/those/them/it|2|앞의 prices(복수)를 대신하는 those.|2
대명사·비교|This is the ___ hotel in the city.|large/larger/largest/most large|3|the + 최상급, in the city(범위)와 함께.
대명사·비교|The new model is ___ than the old one.|light/lighter/lightest/more light|2|than이 있으니 비교급이에요.
대명사·비교|This year's sales were ___ higher than last year's.|very/much/more/most|2|비교급을 강조할 때는 much. very는 비교급 앞에 못 써요.|2
대명사·비교|The team members shared ideas with ___.|each other/themselves/they/their|1|서로에게 → each other.
대명사·비교|Of the two candidates, Ms. Lee is the ___ qualified.|more/most/much/many|1|둘 중에서 고를 때는 the + 비교급을 써요.|2
`);
// 고급(토익 850점 이상): 도치, 가정법, 복합관계사, 짝꿍 어휘, 완료 분사구문 등
addGram(`
가정법·도치|___ you have any questions, please do not hesitate to contact us.|Should/Would/Could/Unless|1|If you should have ~에서 If를 빼고 Should를 앞으로 보낸 도치 문장이에요. 이메일 끝에 자주 나와요.|3
가정법·도치|Had the shipment arrived on time, we ___ the order last week.|will complete/would complete/would have completed/had completed|3|Had + 주어 + 과거분사는 가정법 과거완료의 도치(= If the shipment had arrived)예요. 주절은 would have + 과거분사.|3
가정법·도치|If Ms. Ito ___ more time, she would review the contract again.|has/had/will have/has had|2|주절이 would + 동사원형이니 지금 사실의 반대(가정법 과거): if절은 과거형 had.|3
가정법·도치|Not until the end of the meeting ___ the final budget.|the manager announced/did the manager announce/the manager did announce/announced the manager|2|Not until 같은 부정어가 문장 맨 앞에 오면 조동사(did) + 주어 + 동사원형 순서로 도치돼요.|3
가정법·도치|Only after the inspection is complete ___ the new equipment be used.|can/it can/we/is|1|Only + 부사구가 문장 앞에 오면 조동사가 주어 앞으로 나와요: can the equipment be used.|3
가정법·도치|Rarely ___ such a strong sales increase in a single quarter.|we have seen/have we seen/we saw/seen we have|2|부정의 뜻인 Rarely가 앞에 오면 have + 주어 + 과거분사로 도치돼요.|3
가정법·도치|The board requested that the proposal ___ before Friday.|is revised/be revised/was revised/revising|2|request, suggest, require 뒤 that절에는 (should) + 동사원형을 써요. 그래서 be revised.|3
가정법·도치|It is essential that every employee ___ the safety training.|completes/complete/completed/will complete|2|essential, important 같은 형용사 뒤 that절에도 should를 뺀 동사원형을 써요.|3
명사절·복합관계사|___ wins the design contest will receive a cash prize.|Whoever/Whomever/Anyone/Those|1|"~하는 사람은 누구든"이 주어 자리에 오고, 뒤 절에 주어가 빠져 있으니 Whoever.|3
명사절·복합관계사|The manager has not decided ___ to extend the deadline.|whether/that/if not/what|1|"~할지 말지"를 to부정사와 함께 쓸 수 있는 건 whether예요. if는 to부정사 앞에 못 써요.|3
명사절·복합관계사|___ the weather, the outdoor concert will go ahead as planned.|Whatever/Regardless of/However/Although|2|뒤에 명사만 있으니 전치사구 Regardless of(~와 상관없이)가 와요.|3
명사절·복합관계사|___ hard the task may seem, the team will finish it on time.|Whatever/However/Whenever/Although|2|However + 형용사 + 주어 + 동사 = 아무리 ~하더라도.|3
명사절·복합관계사|The fact ___ the factory will close surprised many workers.|that/which/what/whether|1|The fact의 내용을 설명하는 동격의 that이에요. 뒤가 완전한 문장이에요.|3
명사절·복합관계사|The survey asked customers ___ they would recommend our service to others.|whether/that/what/which|1|ask + 사람 + whether절 = ~인지 아닌지 묻다. 뒤가 완전한 문장이고 "~인지"라는 뜻이에요.|3
명사절·복합관계사|The company with ___ we signed the contract has raised its prices.|which/whom/that/what|1|전치사 with 뒤 관계대명사는 사물(회사)이면 which. that은 전치사 바로 뒤에 못 써요.|3
어휘|All staff are required to ___ with the new safety regulations.|comply/obey/follow/observe|1|comply with = (규정을) 따르다. obey, follow, observe는 with 없이 바로 목적어를 써요.|3
어휘|We worked overtime to ___ the deadline.|meet/arrive/achieve/win|1|meet the deadline = 마감을 맞추다. 짝꿍 표현으로 통째로 외워요.|3
어휘|Travel expenses will be ___ within two weeks of submission.|reimbursed/rewarded/recovered/restored|1|직원이 먼저 쓴 비용을 회사가 돌려주는 건 reimburse예요.|3
어휘|The new policy will take ___ on March 1.|effect/affect/place/part|1|take effect = (법·규정이) 시행되다. take place는 "(행사가) 열리다", affect는 동사예요.|3
어휘|Ms. Han is ___ for approving all purchases over 1 million won.|responsible/capable/available/reliable|1|be responsible for = ~을 책임지다. capable은 of와 함께 써요.|3
어휘|Please ___ the attached file for more details.|refer to/look/consult to/see to|1|refer to = 참고하다. consult는 to 없이 쓰고, see to는 "처리하다"예요.|3
어휘|The two companies reached an ___ after months of negotiation.|agreement/approval/acceptance/admission|1|reach an agreement = 합의에 이르다.|3
어휘|The conference has been ___ until next month because of the typhoon.|postponed/canceled/prevented/expired|1|until next month(다음 달까지)와 어울리는 건 "미루다" postponed예요. 취소(canceled)는 until과 안 맞아요.|3
분사|___ in 1998, the company now has offices in 20 countries.|Founding/Founded/Having founded/To found|2|회사는 "설립된" 쪽이라 과거분사로 시작하는 분사구문이에요.|3
분사|Having ___ the report, Mr. Kang sent it to the director.|finish/finished/finishing/to finish|2|Having + 과거분사 = ~을 끝낸 뒤에(먼저 일어난 일을 나타내는 완료 분사구문).|3
분사|When ___ the form, please use black ink.|complete/completing/completed/to complete|2|When (you are) completing에서 주어와 be동사가 빠진 형태예요. 뒤에 목적어 the form이 있으니 -ing.|3
능동·수동|Employees are ___ to wear their ID badges at all times.|required/requiring/require/requirement|1|be required to do = ~하도록 요구되다. 직원이 요구"받는" 쪽이에요.|3
시제|By next March, Ms. Song ___ at the company for ten years.|works/has worked/will have worked/had worked|3|By + 미래 시점까지 계속된 일 → 미래완료.|3
시제|The client ___ the contract before we noticed the error.|signs/has signed/had signed/will sign|3|오류를 알아챈 것(과거)보다 먼저 일어난 일이라 과거완료예요.|3
준동사|The new system is expected ___ costs by 20 percent.|reduce/to reduce/reducing/reduced|2|be expected to do = ~할 것으로 예상되다.|3
준동사|We regret ___ you that the position has been filled.|to inform/informing/inform/informed|1|regret to inform = 유감스럽게도 ~을 알리다. regret -ing는 "~한 것을 후회하다"예요.|3
대명사·비교|The more customers we attract, ___ our profits will be.|the higher/higher/the highest/more high|1|The + 비교급 ~, the + 비교급 … = ~할수록 더 …하다.|3
대명사·비교|The new printer is twice ___ fast as the old one.|as/so/more/than|1|배수 표현: twice + as 원급 as.|3
대명사·비교|No other employee in the department is ___ experienced than Mr. Oh.|more/most/as/so|1|No other + 명사 + 비교급 than = 가장 ~하다는 뜻이에요.|3
수 일치|Neither the director nor the managers ___ attending the dinner.|is/are/was/has|2|Neither A nor B는 동사를 B(the managers, 복수)에 맞춰요.|3
수 일치|The CEO, along with the board members, ___ expected to attend.|is/are/were/be|1|along with ~는 꾸밈말이라 주어 The CEO(단수)에 맞춰요.|3
접속사 의미|___ that the budget has been approved, we can hire two more staff.|Now/So/Even/As if|1|Now that = 이제 ~이니까.|3
접속사 의미|The proposal will be accepted ___ it meets all the requirements.|provided that/so that/even if/unless|1|provided that = ~라는 조건이면(if). 요건을 갖추면 받아들인다는 뜻이에요.|3
전치사·접속사|Profits rose ___ 15 percent last year.|by/at/to/with|1|증가·감소의 폭은 by. to는 "~까지(도달한 값)"예요.|3
`);
