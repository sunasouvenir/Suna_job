// 독해 지문 (토익 Part 7 형식). 회사, 사람, 상품은 모두 지어낸 것이에요.
// lv: 1 초급(짧은 단일 지문) · 2 중급 · 3 고급(긴 지문, 이중 지문, 문장 넣기, 의도 파악)
// qs: [질문, [보기 4개], 정답 번호(1~4), 해설, 순서 고정(문장 넣기처럼 보기 순서를 섞지 않을 때 true)]. 앱에서 보기 순서를 섞어서 내요.
window.READING = [];
window.addRead = p => window.READING.push(p);

addRead({ id: 'r01', lv: 2, kind: '이메일', title: 'Office move', text: `From: Linda Choi, Facilities Manager
To: All staff
Subject: Office move

Dear colleagues,

As announced last month, our Seoul office will relocate to Hanbit Tower on Teheran-ro. The move will take place over the weekend of March 14. Please pack your personal items in the boxes provided by Thursday, March 12. Boxes will be available in the supply room starting Monday.

The IT team will disconnect and move all computers. Do not unplug any equipment yourself.

The new office has a larger cafeteria, a fitness room, and two additional meeting rooms. Parking spaces are limited, so employees are encouraged to commute by subway. The station is a three-minute walk from the building.

If you have any questions, please contact me at extension 214.

Linda Choi`, qs: [
  ['What is the purpose of the email?', ['To give instructions about an office move', 'To announce a new cafeteria menu', 'To introduce a new IT manager', 'To collect parking requests'], 1, '첫 문단에서 사무실 이전(relocate)을 알리고, 짐 싸기와 장비에 대한 안내를 하고 있어요.'],
  ['What should employees do by March 12?', ['Pack their personal items', 'Disconnect their computers', 'Reserve a parking space', 'Visit the new building'], 1, '"Please pack your personal items ... by Thursday, March 12." 컴퓨터는 IT팀이 옮기고 직접 뽑지 말라고 했어요.'],
  ['What is indicated about the new office?', ['It is close to a subway station.', 'It has fewer meeting rooms.', 'It offers free parking for all staff.', 'It will open in April.'], 1, '"The station is a three-minute walk from the building." 회의실은 두 개 더 많고, 주차 공간은 부족해요.']
] });

addRead({ id: 'r02', lv: 1, kind: '공지', title: 'Elevator maintenance', text: `NOTICE TO ALL TENANTS

Regular maintenance of the elevators in the east wing will be carried out on Tuesday, June 3, from 9:00 a.m. to 3:00 p.m. During this time, the east elevators will not be in service. Tenants are asked to use the west elevators or the stairs.

Deliveries scheduled for that day should be directed to the loading area behind the west wing. Please inform your visitors and suppliers in advance.

We apologize for any inconvenience. Questions may be sent to the building management office in Room 101.

Parkview Plaza Management`, qs: [
  ['What will happen on June 3?', ['Some elevators will be unavailable.', 'The west wing will close.', 'A new loading area will open.', 'Tenants will move out.'], 1, '동관(east wing) 엘리베이터가 점검으로 운행하지 않아요(not be in service).'],
  ['Where should deliveries go that day?', ['The area behind the west wing', 'The east wing entrance', 'Room 101', 'The main lobby'], 1, '"Deliveries ... should be directed to the loading area behind the west wing."'],
  ['The phrase "carried out" in paragraph 1 is closest in meaning to', ['performed', 'removed', 'delayed', 'lifted'], 1, 'carry out = 수행하다, 실시하다. 점검을 "실시한다"는 뜻이라 performed가 가장 가까워요.']
] });

addRead({ id: 'r03', lv: 1, kind: '광고', title: 'Hive Workspace', text: `HIVE WORKSPACE — Now Open in Mapo

Looking for a quiet place to work? Hive Workspace offers private desks, meeting rooms, and high-speed Internet in a bright, modern building.

Membership options:
- Day Pass: 15,000 won
- Monthly Desk: 220,000 won (includes 5 hours of meeting room use)
- Private Office: from 650,000 won per month

Members enjoy free coffee, printing up to 100 pages a month, and 24-hour access with a key card.

Opening special: Sign up for a monthly membership before April 30 and receive your first week free. Visit our front desk or book a tour on our website.`, qs: [
  ['What is being advertised?', ['A shared office space', 'A coffee shop', 'A printing company', 'An Internet provider'], 1, '책상, 회의실, 인터넷을 갖춘 업무 공간의 회원권을 광고하고 있어요.'],
  ['What is included with a Monthly Desk membership?', ['Some meeting room use', 'A private office', 'Unlimited printing', 'A parking space'], 1, '"Monthly Desk ... (includes 5 hours of meeting room use)". 인쇄는 월 100쪽까지라 무제한이 아니에요.'],
  ['How can a customer get a free week?', ['By joining a monthly plan before April 30', 'By visiting before 9 a.m.', 'By printing more than 100 pages', 'By booking a tour on a weekend'], 1, '"Sign up for a monthly membership before April 30 and receive your first week free."']
] });

addRead({ id: 'r04', lv: 1, kind: '문자 대화', title: 'Client meeting', text: `Minho Seo (10:12): Hi Jenna, are you still at the client's office?
Jenna Ward (10:14): Yes, the meeting just ended. They liked the proposal, but they want a lower price for the second year.
Minho Seo (10:15): How much lower?
Jenna Ward (10:16): About 5 percent. I told them I'd need to check with you.
Minho Seo (10:18): We can do 3 percent if they sign a three-year contract.
Jenna Ward (10:19): Got it. I'll call them this afternoon.
Minho Seo (10:20): Great. Send me a summary when you're back.`, qs: [
  ['What did the client ask for?', ['A lower price', 'A shorter contract', 'A new proposal', 'A second meeting'], 1, '"they want a lower price for the second year."'],
  ['At 10:18, what does Mr. Seo offer?', ['A 3 percent discount for a longer contract', 'A 5 percent discount for one year', 'A free trial period', 'A meeting this afternoon'], 1, '3년 계약을 하면(if they sign a three-year contract) 3% 깎아 줄 수 있다고 했어요.'],
  ['What will Ms. Ward most likely do next?', ['Call the client later in the day', 'Sign the contract', 'Return to the office immediately', 'Write a new proposal'], 1, '"I\'ll call them this afternoon."']
] });

addRead({ id: 'r05', lv: 2, kind: '기사', title: 'Greenleaf Foods to open new factory', text: `Greenleaf Foods to Open New Factory

BUSAN — Greenleaf Foods, a maker of frozen meals, announced on Monday that it will build a new factory in the Gangseo district. The facility is expected to begin operating next spring and will create about 300 jobs.

According to CEO Hana Yoon, demand for the company's healthy meal kits has doubled over the past two years. "Our current factory is running at full capacity," Ms. Yoon said. "The new site will allow us to meet demand and expand into overseas markets."

The company plans to start exporting to Japan and Singapore by the end of next year. Construction will begin in August.`, qs: [
  ['What is the article mainly about?', ['A company\'s plan to build a factory', 'A new frozen meal recipe', 'A change of CEO', 'A drop in sales'], 1, '첫 문장에서 새 공장 건설 계획을 발표했다고 해요.'],
  ['According to Ms. Yoon, why is the new factory needed?', ['Demand has grown sharply.', 'The current factory is too old.', 'The headquarters is moving.', 'Export rules have changed.'], 1, '수요가 2년 동안 두 배가 되어(doubled) 지금 공장이 꽉 찼다고 했어요.'],
  ['The word "capacity" in paragraph 2 is closest in meaning to', ['ability to produce', 'number of workers', 'size of the building', 'level of quality'], 1, 'running at full capacity = 최대 생산 능력으로 돌아가고 있다. 생산할 수 있는 양을 말해요.']
] });

addRead({ id: 'r06', lv: 1, kind: '초대장', title: 'Annual awards dinner', text: `You are invited to the Annual Employee Awards Dinner

Friday, November 21, 6:30 p.m.
Grand Ballroom, Lotus Hotel

Join us as we celebrate the achievements of our team this year. Awards will be presented in five categories, including Employee of the Year and Best New Project.

Dinner will be served at 7:00 p.m., followed by the awards ceremony at 8:00 p.m. Business casual attire is recommended.

Please confirm your attendance by November 10 by replying to this invitation, and let us know if you have any dietary needs. Each employee may bring one guest.`, qs: [
  ['What will happen at 8:00 p.m.?', ['Awards will be presented.', 'Guests will arrive.', 'Dinner will be served.', 'The hotel will close.'], 1, '"followed by the awards ceremony at 8:00 p.m." 저녁은 7시예요.'],
  ['What are invitees asked to do by November 10?', ['Reply to the invitation', 'Choose an award category', 'Pay for a guest', 'Submit a project'], 1, '"Please confirm your attendance by November 10 by replying to this invitation."'],
  ['What is indicated about the event?', ['Employees may bring a guest.', 'It is for managers only.', 'Formal suits are required.', 'It will be held at the company office.'], 1, '"Each employee may bring one guest." 복장은 비즈니스 캐주얼 권장이고 장소는 호텔이에요.']
] });

addRead({ id: 'r07', lv: 2, kind: '메모', title: 'Travel expense policy', text: `MEMO
To: All Sales Staff
From: Daniel Park, Finance Director
Date: May 2
Re: Changes to travel expense policy

Starting June 1, all travel expenses must be submitted through the new online system within 14 days of your return. Paper forms will no longer be accepted.

Please note the following changes:
- Hotel costs will be reimbursed up to 150,000 won per night, up from 120,000 won.
- Taxi receipts are required for any ride over 20,000 won.
- Meals with clients must be approved by your manager in advance.

A training session on the online system will be held on May 20 at 3 p.m. in Conference Room B. Attendance is strongly recommended.`, qs: [
  ['What is the main purpose of the memo?', ['To explain changes to an expense policy', 'To announce a sales contest', 'To introduce a new finance director', 'To schedule client meetings'], 1, '제목(Re)과 본문 모두 출장비 규정 변경을 설명해요.'],
  ['What is true about hotel costs?', ['The limit has been raised.', 'They will no longer be reimbursed.', 'They must be paid by the hotel.', 'They require a taxi receipt.'], 1, '1박 한도가 12만 원에서 15만 원으로 올랐어요(up from 120,000 won).'],
  ['What will happen on May 20?', ['A training session will take place.', 'The new policy will begin.', 'Paper forms will be collected.', 'Managers will approve meals.'], 1, '"A training session ... will be held on May 20." 새 규정은 6월 1일부터예요.']
] });

addRead({ id: 'r08', lv: 2, kind: '채용 공고', title: 'Marketing Coordinator', text: `Marketing Coordinator — Full-time

Sunrise Cosmetics is looking for a Marketing Coordinator to join our team in Seoul.

Responsibilities:
- Plan and manage social media campaigns
- Work with designers to create promotional materials
- Analyze sales data and prepare monthly reports

Requirements:
- At least two years of experience in marketing
- Strong communication skills in Korean and English
- Experience with design software is a plus

To apply, send your resume and a short cover letter to our HR department by July 15. Only candidates selected for an interview will be contacted.`, qs: [
  ['What is one responsibility of the position?', ['Managing social media campaigns', 'Hiring designers', 'Teaching English', 'Selling products in stores'], 1, 'Responsibilities 첫 항목: "Plan and manage social media campaigns".'],
  ['What is NOT listed as a requirement?', ['A university degree in design', 'Marketing experience', 'English skills', 'Korean skills'], 1, '디자인 학위는 요구 사항에 없어요. 디자인 프로그램 경험은 "있으면 좋음(a plus)"일 뿐이에요.'],
  ['What is indicated about the application process?', ['Applications are due by July 15.', 'All applicants will get a reply.', 'Interviews will be held online.', 'A portfolio is required.'], 1, '"by July 15". 면접 대상자에게만 연락한다고 했으니 모두에게 답이 오지는 않아요.']
] });

addRead({ id: 'r09', lv: 1, kind: '고객 후기', title: 'Office chair review', text: `★★★★☆ Great service, slow delivery

I ordered an office chair from DeskPro on March 3. The website said it would arrive within five business days, but it took almost two weeks. When I contacted customer service, the representative apologized and offered me a 10 percent refund right away, which I appreciated.

The chair itself is excellent. It is comfortable, easy to adjust, and was simple to assemble. I sit at my desk for eight hours a day, and my back feels much better now.

I would buy from DeskPro again, but I hope they improve their shipping times. — Sora K.`, qs: [
  ['What problem did the reviewer have?', ['The delivery took longer than promised.', 'The chair was damaged.', 'The chair was the wrong size.', 'Customer service did not reply.'], 1, '5영업일 안에 온다고 했지만 거의 2주가 걸렸어요.'],
  ['What did DeskPro offer?', ['A partial refund', 'A free replacement', 'Free assembly', 'A newer chair model'], 1, '"offered me a 10 percent refund" — 일부 환불이에요.'],
  ['What is suggested about the reviewer?', ['The reviewer works at a desk for long hours.', 'The reviewer returned the chair.', 'The reviewer works for DeskPro.', 'The reviewer will not shop at DeskPro again.'], 1, '"I sit at my desk for eight hours a day". 다시 살 거라고도 했어요.']
] });

addRead({ id: 'r10', lv: 2, kind: '일정표', title: 'Leadership workshop', text: `Leadership Workshop — Day 1 (Thursday, September 4)

8:30 – 9:00   Registration and coffee (Lobby)
9:00 – 10:30  Opening talk: Leading Through Change — Dr. Mina Kang
10:45 – 12:00 Group activity: Solving Team Problems (Rooms 201–204)
12:00 – 1:00  Lunch (Garden Restaurant)
1:00 – 2:30   Panel discussion: Building Trust in Remote Teams
2:45 – 4:00   Workshop: Giving Effective Feedback — Paul Reyes

Note: Because of the large number of participants, the afternoon panel has been moved from Room 301 to the Main Hall. Please bring your name badge to all sessions.`, qs: [
  ['What will participants do at 10:45?', ['Join a group activity', 'Have lunch', 'Register', 'Listen to a panel'], 1, '10:45 – 12:00 Group activity.'],
  ['Who will lead the session on feedback?', ['Paul Reyes', 'Dr. Mina Kang', 'The panel members', 'The restaurant staff'], 1, '"Giving Effective Feedback — Paul Reyes".'],
  ['Why was the panel discussion moved?', ['Many people are attending.', 'Room 301 is being repaired.', 'The speaker arrived late.', 'Lunch ran long.'], 1, '"Because of the large number of participants" — 참가자가 많아서 큰 곳으로 옮겼어요.']
] });

addRead({ id: 'r11', lv: 2, kind: '이메일', title: 'Internet service', text: `Dear Mr. Ortiz,

Thank you for contacting Brightline Internet. We are sorry to hear that your service was interrupted several times last week.

Our technicians found a damaged cable near your building, and it was replaced on Saturday. Your connection should now be stable. If you continue to experience problems, please call our support line at any time.

To make up for the inconvenience, we have applied a credit of 15,000 won to your next monthly bill. No action is required on your part.

We value your business and appreciate your patience.

Sincerely,
Grace Lim
Customer Support Team`, qs: [
  ['Why did Ms. Lim write the email?', ['To respond to a service complaint', 'To advertise a new plan', 'To request a payment', 'To schedule a repair'], 1, '서비스가 여러 번 끊겼다는 연락에 대해 답장하고 있어요. 수리는 이미 토요일에 끝났어요.'],
  ['What caused the problem?', ['A damaged cable', 'A billing error', 'A storm', 'An old modem'], 1, '"Our technicians found a damaged cable near your building".'],
  ['What will Mr. Ortiz receive?', ['A credit on his bill', 'A new modem', 'A visit from a technician', 'A free upgrade'], 1, '"we have applied a credit of 15,000 won to your next monthly bill."']
] });

addRead({ id: 'r12', lv: 2, kind: '기사', title: 'Flexible work survey', text: `Survey: Flexible Work Boosts Productivity

A new survey by the Korea Business Institute found that 68 percent of companies that offer flexible working hours reported higher productivity. The survey included 1,200 companies of various sizes.

However, the report also pointed out some challenges. About 40 percent of managers said communication had become more difficult, especially in large teams. Many companies have responded by holding short daily video meetings.

"Flexibility works best when goals are clear," said researcher Jun-ho Lee. "Companies should focus on results, not on how many hours people sit at their desks."`, qs: [
  ['What did the survey find?', ['Many companies with flexible hours saw higher productivity.', 'Most companies have stopped flexible work.', 'Small teams communicate poorly.', 'Workers prefer longer hours.'], 1, '유연 근무를 하는 회사의 68%가 생산성이 올랐다고 답했어요.'],
  ['How have many companies dealt with communication problems?', ['By holding short daily video meetings', 'By hiring more managers', 'By returning to the office', 'By reducing team sizes'], 1, '"Many companies have responded by holding short daily video meetings."'],
  ['The phrase "pointed out" in paragraph 2 is closest in meaning to', ['mentioned', 'removed', 'solved', 'ignored'], 1, 'point out = 지적하다, 언급하다. 어려운 점을 "짚었다"는 뜻이에요.']
] });

addRead({ id: 'r13', lv: 1, kind: '공지', title: 'Change in store hours', text: `Change in Store Hours

Beginning Monday, October 6, Riverside Books will open at 10:00 a.m. instead of 9:00 a.m. on weekdays. Our closing time will remain 9:00 p.m. Weekend hours are not affected.

This change will allow our staff to restock shelves and prepare online orders before the store opens.

Members of our Reader Club can still pick up online orders from 9:00 a.m. at the side entrance. Simply show your membership card to a staff member.

Thank you for your understanding.`, qs: [
  ['What is changing at Riverside Books?', ['Its weekday opening time', 'Its weekend hours', 'Its location', 'Its closing time'], 1, '평일 문 여는 시간이 9시에서 10시로 바뀌어요. 닫는 시간과 주말은 그대로예요.'],
  ['Why is the change being made?', ['To give staff time to prepare', 'To reduce costs', 'Because of a holiday', 'Because of construction'], 1, '"allow our staff to restock shelves and prepare online orders".'],
  ['What can Reader Club members do?', ['Pick up orders before the store opens', 'Get a discount on online orders', 'Enter the main door at 8 a.m.', 'Borrow books for free'], 1, '회원은 9시부터 옆문에서 온라인 주문을 찾아갈 수 있어요. 가게는 10시에 열어요.']
] });

addRead({ id: 'r14', lv: 2, kind: '이메일', title: 'Order delay', text: `Dear Ms. Tanaka,

Thank you for your order of 500 printed notebooks (Order A-2291). Unfortunately, the blue cover paper you selected is currently out of stock. Our supplier expects to receive more on September 18, which would delay your shipment by about one week.

We can offer you two options. First, we can wait for the blue paper and ship your order on September 22. Second, we can print the covers on navy paper, which is similar in color, and ship the order this Friday at no extra cost.

Please let us know your choice by Wednesday so that we can proceed. We apologize for the delay.

Best regards,
Kevin Shin
Order Department, PrintPoint`, qs: [
  ['Why did Mr. Shin write to Ms. Tanaka?', ['To explain a problem with an order', 'To confirm a payment', 'To offer a new product', 'To request a design'], 1, '고른 파란 표지 종이가 품절이라 배송이 늦어진다는 문제를 알리고 있어요.'],
  ['What is suggested about the navy paper?', ['It is available now.', 'It costs more.', 'It will arrive on September 18.', 'It is out of stock.'], 1, '남색 종이로 하면 이번 금요일에 보낼 수 있다고 했으니 지금 재고가 있다는 뜻이에요. 추가 비용도 없어요.'],
  ['What is Ms. Tanaka asked to do?', ['Choose an option by Wednesday', 'Pay an extra fee', 'Visit the store on Friday', 'Send a new design'], 1, '"Please let us know your choice by Wednesday".']
] });

addRead({ id: 'r15', lv: 2, kind: '사내 소식', title: 'Volunteer Day', text: `Company News: Volunteer Day a Big Success

Last Saturday, more than 120 employees took part in our annual Volunteer Day. Teams cleaned up Hangang Park, planted 300 trees, and served meals at a local community center.

This year, employees' families were also invited to join, and many brought their children. "It was a great way to give back to the community and spend time together," said Ji-woo Han from the accounting department.

The company also donated 10 million won to the Green City Foundation, which works to create more parks in urban areas. Next year's Volunteer Day will be held in spring, and employees are encouraged to suggest projects through the company intranet.`, qs: [
  ['What is the article mainly about?', ['A company volunteer event', 'A new park opening', 'A charity concert', 'A tree sale'], 1, '직원 120명이 참여한 연례 봉사의 날 소식이에요.'],
  ['What was new this year?', ['Families could take part.', 'Employees received a bonus.', 'The event was held on a weekday.', 'Meals were served at the office.'], 1, '"This year, employees\' families were also invited to join".'],
  ['How can employees suggest projects for next year?', ['Through the company intranet', 'By emailing the foundation', 'By calling the accounting department', 'At the community center'], 1, '"suggest projects through the company intranet."']
] });

// ── 고급: 이중 지문, 문장 넣기, 의도 파악, 수치 계산
addRead({ id: 'r16', lv: 3, kind: '이중 지문 · 이메일 + 견적서', title: 'Conference quote', text: `From: Tom Becker, Harbor View Hotel
To: Rachel Moon, Linkwell Software
Date: April 3
Subject: Your quote for the sales conference

Dear Ms. Moon,

Thank you for considering Harbor View Hotel for Linkwell Software's annual sales conference on May 15. As requested, I have attached a quote for a full-day event for 80 guests.

The quote is based on our Standard package. However, since you mentioned that several of your speakers will be presenting product demonstrations, you may wish to upgrade to the Premium package, which includes two large screens and a dedicated technician for the entire day.

Please note that the quoted prices are valid until April 20. A deposit of 30 percent is required to confirm the booking, and the remaining balance is due one week after the event. If the number of guests changes, we can adjust the quote accordingly.

I would be happy to arrange a tour of our conference facilities if you would like to see them in person.

Best regards,
Tom Becker
Events Coordinator

* * *

HARBOR VIEW HOTEL — EVENT QUOTE
Client: Linkwell Software / Event date: May 15 / Guests: 80

Standard package (per guest): 65,000 won
- Main hall rental, projector and one screen
- Morning and afternoon coffee breaks
- Buffet lunch

Premium package (per guest): 80,000 won
- Everything in the Standard package
- Two large screens and wireless microphones
- On-site technician (8 a.m. – 6 p.m.)

Optional: Dinner reception, 35,000 won per guest`, qs: [
  ['Why did Mr. Becker write to Ms. Moon?', ['To send a price quote for an event', 'To confirm a deposit payment', 'To cancel a reservation', 'To invite Ms. Moon to a product demonstration'], 1, '"I have attached a quote for a full-day event" — 행사 견적을 보내려고 썼어요.'],
  ['Why does Mr. Becker suggest the Premium package?', ['Some speakers will give product demonstrations.', 'The number of guests has increased.', 'The Standard package is sold out.', 'It includes a dinner reception.'], 1, '"since you mentioned that several of your speakers will be presenting product demonstrations" — 시연에 큰 화면과 기술자가 필요해서예요. 저녁은 별도 선택 사항이에요.'],
  ['What is indicated about the booking?', ['A partial payment is needed to confirm it.', 'The full amount must be paid by April 20.', 'Prices may change after May 15.', 'The number of guests cannot be changed.'], 1, '"A deposit of 30 percent is required to confirm the booking" — 일부(30%)를 먼저 내야 예약이 확정돼요. 4월 20일은 견적 유효 기간이에요.'],
  ['If Linkwell Software chooses the Premium package without the dinner, how much will it pay in total?', ['6,400,000 won', '5,200,000 won', '9,200,000 won', '2,800,000 won'], 1, '두 지문을 함께 봐야 해요. 이메일에서 손님 80명, 견적서에서 Premium 1인 80,000원 → 80 × 80,000 = 6,400,000원.'],
  ['What is NOT included in the Standard package?', ['A technician for the whole day', 'Coffee breaks', 'A buffet lunch', 'A projector'], 1, '하루 종일 있는 기술자(On-site technician)는 Premium에만 있어요.']
] });

addRead({ id: 'r17', lv: 3, kind: '기사 · 문장 넣기', title: 'Cafe chain bets on smaller stores', text: `Cafe Chain Bets on Smaller Stores

SEOUL — Brewline, one of the country's fastest-growing coffee chains, plans to open 40 small "pickup-only" stores over the next two years, the company announced on Tuesday. [1]

The new stores will be less than a third of the size of a typical Brewline cafe and will have no seating. Customers will order through the Brewline app and collect their drinks at a counter. [2] According to the company, about 55 percent of its orders are already placed through the app, and the share is rising every quarter.

"Our customers told us they value speed more than anything else," said Brewline's chief operating officer, Daniel Seo. "Smaller stores allow us to open in busy areas, such as subway stations and office lobbies, where rent for a large cafe would be too high." [3]

Industry analysts have responded positively but with some caution. Min-ji Park of Hanul Securities noted that pickup-only stores have lower costs but rely heavily on the app. "If the app goes down for even an hour during the morning rush, these stores cannot do business at all," Park said. [4]

Brewline will open its first pickup stores in Gangnam and Yeouido in June. The company says it will not close any of its existing cafes.`, qs: [
  ['What is the article mainly about?', ['A coffee chain\'s plan to open a new type of store', 'The closing of several cafes', 'A new coffee app for office workers', 'Rising rent in Seoul'], 1, '첫 문단: 좌석 없는 "픽업 전용" 매장 40곳을 열 계획이에요. 기존 매장은 닫지 않는다고 했어요.'],
  ['What is suggested about Brewline\'s app?', ['More than half of orders already come through it.', 'It was launched in June.', 'It is used only in Gangnam.', 'It will be replaced next year.'], 1, '"about 55 percent of its orders are already placed through the app" — 절반 이상이에요.'],
  ['According to the analyst, what is a risk of pickup-only stores?', ['They depend on the app working properly.', 'Their rent is higher than that of regular cafes.', 'Customers prefer to sit down.', 'They need more staff.'], 1, '"If the app goes down ... these stores cannot do business at all" — 앱이 멈추면 장사를 못 해요.'],
  ['In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "This design also means each store needs only two or three employees per shift."', ['[1]', '[2]', '[3]', '[4]'], 2, '"This design"이 가리킬 매장 구조(작고 좌석 없음, 앱 주문, 카운터 수령)를 설명한 바로 뒤 [2]가 자연스러워요. 문장 넣기는 this, these, also 같은 연결 단어가 가리키는 것을 찾는 게 요령이에요.', true],
  ['The word "caution" in paragraph 4 is closest in meaning to', ['care', 'speed', 'excitement', 'anger'], 1, 'with some caution = 어느 정도 조심스럽게. 긍정적이지만 위험도 짚었다는 뜻이라 care(신중함)가 가장 가까워요.']
] });

addRead({ id: 'r18', lv: 3, kind: '온라인 채팅 · 의도 파악', title: 'Launch date moved', text: `Sofia Reyes [9:02 A.M.]: Good morning, team. The client moved the product launch from June 10 to May 27. We need to adjust the schedule.
Ken Watanabe [9:04 A.M.]: That's almost two weeks earlier. The final packaging design isn't approved yet.
Sofia Reyes [9:05 A.M.]: I know. Can the design team finish it by May 10?
Ji-ho Lim [9:07 A.M.]: It'll be tight, but we can manage if we skip the second round of customer testing.
Ken Watanabe [9:08 A.M.]: I'm not sure that's a good idea. Last year we skipped testing and had to reprint 5,000 boxes.
Sofia Reyes [9:10 A.M.]: Good point. Ji-ho, what if we run a smaller test with 20 customers instead of 100?
Ji-ho Lim [9:11 A.M.]: That works. We could have results in three days.
Sofia Reyes [9:12 A.M.]: Great. Ken, please let the printing company know about the new date today.
Ken Watanabe [9:13 A.M.]: Will do.`, qs: [
  ['Why did Ms. Reyes start the chat?', ['A launch date has been moved earlier.', 'A client canceled an order.', 'The packaging design was approved.', 'Customer testing has finished.'], 1, '출시일이 6월 10일에서 5월 27일로 당겨졌어요(moved ... earlier).'],
  ['At 9:08 A.M., what does Mr. Watanabe most likely mean when he writes, "I\'m not sure that\'s a good idea"?', ['Skipping testing could lead to costly mistakes.', 'The deadline should be extended.', 'The new launch date is unrealistic.', 'Another design team should be hired.'], 1, '바로 뒤에 "작년에 테스트를 건너뛰었다가 상자 5,000개를 다시 찍었다"고 했어요. 의도 파악 문제는 인용문 앞뒤 대화에서 이유를 찾아요.'],
  ['What do the team members decide to do?', ['Run a smaller customer test', 'Skip customer testing entirely', 'Reprint 5,000 boxes', 'Ask the client to keep the June date'], 1, '100명 대신 20명으로 작은 테스트를 하기로 했어요(That works).'],
  ['What will Mr. Watanabe do today?', ['Contact the printing company', 'Approve the packaging design', 'Recruit 20 customers', 'Visit the client'], 1, '"Ken, please let the printing company know about the new date today." — "Will do."']
] });

addRead({ id: 'r19', lv: 3, kind: '이중 지문 · 공지 + 이메일', title: 'Professional development fund', text: `Professional Development Fund

Northgate Logistics will cover up to 1,500,000 won per year for each full-time employee who takes job-related courses. Eligible courses include language classes, certification programs, and software training. To apply, employees must:

1. Receive approval from their department manager before registering.
2. Submit the course description and price to Human Resources at least two weeks before the course begins.
3. Provide proof of completion within 30 days after the course ends.

Employees who leave the company within six months of completing a course may be asked to repay the full amount. Part-time employees and interns are not eligible.

* * *

To: Human Resources
From: Aaron Kim, Customer Service
Date: August 1
Subject: Development fund request

Hello,

I would like to apply for the Professional Development Fund to take a 10-week business English course at Harbor Language Institute. The course starts on August 8 and costs 1,200,000 won. My manager, Ms. Grant, has already approved my request, and the course description is attached.

I joined Northgate as a full-time employee in March after completing my internship here. Please let me know if you need any other documents.

Aaron Kim`, qs: [
  ['What is the purpose of the notice?', ['To explain how employees can get funding for courses', 'To announce a new language course', 'To recruit part-time staff', 'To change the vacation policy'], 1, '수업료 지원 제도와 신청 방법을 설명하는 공지예요.'],
  ['What is NOT mentioned as a requirement in the notice?', ['Passing a test before registering', 'Getting a manager\'s approval', 'Submitting course information', 'Showing proof of completion'], 1, '시험은 조건에 없어요. 매니저 승인, 강좌 정보 제출, 수료 증명이 조건이에요.'],
  ['What problem might Mr. Kim\'s request have?', ['It was sent less than two weeks before the course begins.', 'The course costs more than the limit.', 'Mr. Kim is still an intern.', 'The manager has not approved it.'], 1, '두 지문을 함께 봐요. 공지는 "시작 2주 전까지 제출", 이메일은 8월 1일에 보냈고 강좌는 8월 8일 시작 — 1주밖에 안 남았어요. 비용(120만 원)은 한도(150만 원) 안이에요.'],
  ['What is indicated about Mr. Kim?', ['Mr. Kim used to be an intern at Northgate.', 'Mr. Kim works part-time.', 'Mr. Kim has taken the course before.', 'Mr. Kim works in Human Resources.'], 1, '"I joined Northgate as a full-time employee in March after completing my internship here." 고객 서비스 부서 소속이에요.'],
  ['The word "cover" in paragraph 1 of the notice is closest in meaning to', ['pay for', 'hide', 'include', 'report on'], 1, 'cover up to 1,500,000 won = 150만 원까지 비용을 대 주다. pay for가 가장 가까워요.']
] });

addRead({ id: 'r20', lv: 3, kind: '대표 메시지 · 문장 넣기', title: 'A message from our CEO', text: `To our customers and partners,

This year marked a turning point for Solvane Energy. For the first time, more than half of our revenue came from solar and wind projects rather than traditional power plants. [1] This shift did not happen overnight; it is the result of a decision we made five years ago to invest heavily in renewable technology.

We also faced challenges. Rising material costs delayed two of our largest projects by several months, and our profits were lower than we had forecast. [2] To address this, we have signed long-term contracts with three suppliers, which will make our costs more predictable.

Looking ahead, we will expand into battery storage, a market that is expected to triple in size over the next decade. [3] Our new research center in Ulsan, which opens in October, will focus entirely on this area and will employ about 150 engineers.

Finally, I want to thank our employees, whose hard work made this year's progress possible. [4] I look forward to sharing more good news with you next year.

Sincerely,
Grace Han
Chief Executive Officer`, qs: [
  ['What is the main purpose of the message?', ['To review the company\'s year and future plans', 'To announce a change of CEO', 'To apologize for a power outage', 'To advertise battery products'], 1, '올해 성과와 어려움, 앞으로의 계획(배터리 저장)을 정리한 메시지예요.'],
  ['What caused delays to some projects?', ['Higher costs of materials', 'A shortage of engineers', 'Bad weather', 'Problems at the research center'], 1, '"Rising material costs delayed two of our largest projects".'],
  ['What is suggested about Solvane Energy?', ['It began focusing on renewable energy several years ago.', 'Its profits were higher than expected.', 'It will close its research center in Ulsan.', 'It has stopped working with suppliers.'], 1, '"a decision we made five years ago to invest heavily in renewable technology". 이익은 예상보다 낮았어요.'],
  ['In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Their dedication, especially during the difficult months of the project delays, has been remarkable."', ['[1]', '[2]', '[3]', '[4]'], 4, '"Their"는 바로 앞의 employees를 가리켜요. 직원들에게 감사하는 문장 뒤 [4]가 맞아요.', true],
  ['The word "predictable" in paragraph 2 is closest in meaning to', ['stable', 'lower', 'public', 'flexible'], 1, '장기 계약으로 비용을 "예측 가능하게" 만든다 = 크게 흔들리지 않게(stable) 한다는 뜻이에요.']
] });

// ── 추가 지문 12개: 초급은 일상 장면으로 재미있게
addRead({ id: 'r21', lv: 1, kind: '문자 대화', title: 'Pizza night', text: `Mina [6:02 P.M.]: Pizza night at my place on Friday! Who's in?
Jun [6:03 P.M.]: Me! Can we get the one with extra cheese?
Sara [6:05 P.M.]: I'm in too, but I'll be a little late. I have a dentist appointment at six.
Mina [6:06 P.M.]: No problem. We'll save you two slices.
Jun [6:07 P.M.]: Only two? I'm very hungry on Fridays.
Mina [6:08 P.M.]: Then you can bring the drinks, Jun.
Jun [6:08 P.M.]: Deal. Cola and orange juice?
Sara [6:09 P.M.]: Perfect. See you Friday!`, qs: [
  ['What are the friends planning?', ['A pizza party', 'A trip to the dentist', 'A cooking class', 'A birthday dinner at a restaurant'], 1, '첫 메시지: "Pizza night at my place on Friday!" — 금요일에 집에서 피자 파티를 해요.'],
  ['Why will Sara be late?', ['She has a dentist appointment.', 'She has to work late.', 'She is buying drinks.', 'Her bus is delayed.'], 1, '"I have a dentist appointment at six." — 치과 예약 때문이에요.'],
  ['What will Jun bring?', ['Drinks', 'Pizza', 'Cheese', 'Dessert'], 1, 'Mina가 "Then you can bring the drinks, Jun."이라고 하자 Jun이 "Deal."이라고 했어요.']
] });

addRead({ id: 'r22', lv: 1, kind: '공지', title: 'Found cat', text: `FOUND: A VERY FRIENDLY CAT

This orange cat was found in the parking lot of the Daehan Building on Monday morning. He is large, wears a blue collar with a small bell, and loves people. He also loves our sandwiches.

He is now staying with the security team on the first floor. He is safe and happy, but he probably misses his family.

If this is your cat, please visit the security office between 9 a.m. and 6 p.m. Please bring a photo of your cat.

Questions? Call Mr. Oh at extension 214.`, qs: [
  ['What is the purpose of the notice?', ['To find the owner of a cat', 'To sell a pet', 'To announce a new parking rule', 'To advertise sandwiches'], 1, '고양이를 찾아서(FOUND) 주인을 찾고 있는 공지예요.'],
  ['Where is the cat now?', ['With the security team', 'In the parking lot', 'At an animal hospital', 'In Mr. Oh\'s home'], 1, '"He is now staying with the security team on the first floor."'],
  ['What should the owner bring?', ['A photo of the cat', 'A blue collar', 'A sandwich', 'An ID card'], 1, '"Please bring a photo of your cat." 파란 목걸이는 고양이가 이미 하고 있어요.']
] });

addRead({ id: 'r23', lv: 1, kind: '광고', title: 'Robot cafe', text: `Meet BEANBOT, Seoul's First Robot Barista!

Come to Bean & Byte Cafe and watch our robot make your coffee in just 60 seconds. BEANBOT can make twelve different drinks, and it never forgets your order.

Grand opening: Saturday, March 4
- The first 100 customers get a free cookie.
- Take a photo with BEANBOT and get 20% off your next drink.

Don't worry: our human staff are here too! They make our cakes and sandwiches fresh every morning.

Bean & Byte Cafe, 15 Mapo Street. Open every day, 8 a.m. to 9 p.m.`, qs: [
  ['What is special about the cafe?', ['A robot makes the coffee.', 'Everything is free on Saturday.', 'It is open 24 hours.', 'It sells only cookies.'], 1, '"Meet BEANBOT, Seoul\'s First Robot Barista!" — 로봇이 커피를 만들어요.'],
  ['How can customers get a discount?', ['By taking a photo with the robot', 'By arriving before 8 a.m.', 'By buying twelve drinks', 'By ordering a cake'], 1, '"Take a photo with BEANBOT and get 20% off your next drink."'],
  ['Who makes the cakes?', ['Human staff', 'BEANBOT', 'A nearby bakery', 'The customers'], 1, '"our human staff are here too! They make our cakes and sandwiches".']
] });

addRead({ id: 'r24', lv: 1, kind: '이메일', title: 'Karaoke night', text: `To: All Staff
From: Hana Yoo, Social Committee
Subject: Karaoke night!

Hi everyone,

To celebrate the end of a busy quarter, we are having a karaoke night on Thursday, June 22, at Star Sing on 5th Avenue. We will meet at 7 p.m. Snacks and drinks are on the company!

You don't have to sing if you don't want to. Cheering is also very important. There will be prizes for the best singer, the best dancer, and the worst singer.

Please reply by Monday so we can book a big enough room.

See you there,
Hana`, qs: [
  ['Why is the company having a karaoke night?', ['To celebrate the end of a busy quarter', 'To welcome a new manager', 'To say goodbye to Hana', 'To practice for a contest'], 1, '"To celebrate the end of a busy quarter" — 바쁜 분기가 끝난 걸 축하하려고요.'],
  ['What is NOT a prize category?', ['Best song choice', 'Best singer', 'Best dancer', 'Worst singer'], 1, '상은 best singer, best dancer, worst singer 세 가지예요. 선곡상은 없어요.'],
  ['Why should staff reply by Monday?', ['So a room of the right size can be booked', 'To choose their songs', 'To pay for snacks', 'To join the social committee'], 1, '"Please reply by Monday so we can book a big enough room."']
] });

addRead({ id: 'r25', lv: 2, kind: '기사', title: 'Bakery wins award', text: `Local Bakery Wins National Award

INCHEON — Morning Crumb, a small bakery on Haean Street, won first prize at the National Bread Festival last weekend. More than 300 bakeries from across the country entered the contest.

The winning bread was a sweet potato loaf made with potatoes from a farm just outside the city. "We wanted to use local ingredients," said owner Ji-woo Bae, who opened the bakery with her brother five years ago.

Since the news broke, the line outside the shop has grown every morning. The loaf now sells out by 10 a.m. To meet demand, Morning Crumb will hire two more bakers and start taking online orders next month.`, qs: [
  ['What is the article mainly about?', ['A bakery that won a national contest', 'A new farm outside Incheon', 'A festival that was canceled', 'A bakery that is closing'], 1, '첫 문장: Morning Crumb이 전국 빵 축제에서 1등을 했다는 기사예요.'],
  ['What is mentioned about the winning bread?', ['It uses ingredients from a nearby farm.', 'It was created five years ago.', 'It is sold only online.', 'It contains no sugar.'], 1, '"made with potatoes from a farm just outside the city" — 근처 농장 재료를 써요.'],
  ['What will the bakery do next month?', ['Begin accepting online orders', 'Open a second shop', 'Enter another contest', 'Raise its prices'], 1, '"start taking online orders next month". 제빵사 두 명도 더 뽑아요.']
] });

addRead({ id: 'r26', lv: 2, kind: '이메일', title: 'Wrong order', text: `To: support@desklane.com
From: Brian Cho
Subject: Order #58213

Hello,

I ordered a standing desk (model SD-40, white) from your website on May 2, and it was delivered yesterday. Unfortunately, the desk I received is black, not white. In addition, one of the legs has a deep scratch.

I would like to exchange it for the correct desk. I am available to receive a delivery any weekday after 3 p.m. Could you also arrange for the black desk to be picked up at the same time? It is quite heavy, and I do not have a car to return it myself.

I have attached photos of the desk and the scratch.

Thank you,
Brian Cho`, qs: [
  ['Why did Mr. Cho write the e-mail?', ['To report a problem with an order', 'To order a second desk', 'To cancel his order before delivery', 'To ask about the price of a desk'], 1, '색이 다르고 긁힌 책상이 왔다는 문제를 알리는 이메일이에요.'],
  ['What does Mr. Cho request?', ['An exchange and a pickup of the desk', 'A full refund', 'A discount on his next order', 'Instructions to repair the leg'], 1, '"exchange it for the correct desk"와 "arrange for the black desk to be picked up".'],
  ['What is suggested about Mr. Cho?', ['He cannot easily return the desk himself.', 'He works on weekends.', 'He ordered a black desk.', 'He received the desk on May 2.'], 1, '"I do not have a car to return it myself." 주문은 5월 2일에 했고 배송은 어제 받았어요.']
] });

addRead({ id: 'r27', lv: 2, kind: '공지', title: 'Water shutoff', text: `NOTICE TO ALL TENANTS
Greenview Office Tower

Please be advised that the water supply will be shut off on Saturday, October 14, from 8 a.m. to 4 p.m. Plumbers will be replacing the main pipe on the third floor.

During this time, restrooms on all floors will be closed. Portable restrooms will be available in the parking lot. The cafe on the ground floor will also be closed for the day.

Tenants who need to work on Saturday are asked to bring bottled water. If the work finishes early, we will send a text message to all registered tenants.

We apologize for any inconvenience. For questions, please contact the management office at 02-555-0147.`, qs: [
  ['Why will the water be shut off?', ['A pipe is being replaced.', 'The cafe is being renovated.', 'The parking lot is being cleaned.', 'New restrooms are being built.'], 1, '"Plumbers will be replacing the main pipe on the third floor."'],
  ['What will be available during the work?', ['Portable restrooms in the parking lot', 'Free bottled water', 'Food from the cafe', 'Restrooms on the first floor'], 1, '"Portable restrooms will be available in the parking lot." 생수는 각자 가져와야 해요.'],
  ['How will tenants learn if the work ends early?', ['By text message', 'By e-mail', 'From a sign in the lobby', 'By calling the office'], 1, '"we will send a text message to all registered tenants."']
] });

addRead({ id: 'r28', lv: 3, kind: '이중 지문 · 채용 공고 + 이메일', title: 'Graphic designer', text: `JOB OPENING: Graphic Designer (Full-time)
Pinewood Publishing, Daejeon

Pinewood Publishing is looking for a creative graphic designer to join our children's book team.

Requirements:
- At least three years of experience in book or magazine design
- Strong skills in illustration software
- Ability to work closely with authors and editors

Preferred:
- Experience designing for children
- Knowledge of printing processes

To apply, send a résumé and a portfolio of at least five recent projects to jobs@pinewoodpub.com by September 30. Interviews will be held in the first week of October.

* * *

To: jobs@pinewoodpub.com
From: Yuna Seo
Date: September 18
Subject: Application for Graphic Designer position

Dear Hiring Manager,

I am writing to apply for the graphic designer position advertised on your website. For the past four years, I have designed covers and page layouts for Bluebird Magazine, a monthly magazine for young readers. Before that, I worked part-time at a print shop, where I learned how books and magazines are printed.

I have attached my résumé and a portfolio of eight recent projects. I am especially proud of a picture book series I illustrated last year, which won a regional design award.

I will be traveling from October 2 to 5, but I am available for an interview at any other time, including by video call.

Sincerely,
Yuna Seo`, qs: [
  ['What is the purpose of the e-mail?', ['To apply for a job', 'To request a book', 'To recommend a colleague', 'To schedule a printing job'], 1, '"I am writing to apply for the graphic designer position" — 지원하려고 썼어요.'],
  ['Which preferred qualification does Ms. Seo mention having?', ['Knowledge of printing processes', 'Experience as an editor', 'A degree in literature', 'Experience managing a team'], 1, '두 지문을 함께 봐요. 우대 조건 중 "인쇄 과정 지식" — 인쇄소에서 "how books and magazines are printed"를 배웠어요. 어린이 대상 경험도 있지만 보기에는 인쇄 쪽만 있어요.'],
  ['What is indicated about Ms. Seo\'s portfolio?', ['It contains more projects than required.', 'It includes only magazine covers.', 'It will be sent by mail.', 'It was created for Pinewood Publishing.'], 1, '공고는 "at least five", Seo 씨는 "eight recent projects"를 보냈어요.'],
  ['What potential problem does Ms. Seo mention?', ['She may be unavailable during part of the interview period.', 'She has less experience than required.', 'She missed the application deadline.', 'She cannot use illustration software.'], 1, '면접은 10월 첫 주인데 10월 2~5일에 출장이에요. 그래서 다른 시간이나 화상 면접을 제안했어요. 경력(4년)과 마감(9월 18일 제출)은 문제없어요.'],
  ['The word "closely" in the job opening is closest in meaning to', ['carefully and together', 'nearby', 'secretly', 'quickly'], 1, 'work closely with = 긴밀하게(밀접하게) 함께 일하다.']
] });

addRead({ id: 'r29', lv: 3, kind: '기사 · 문장 넣기', title: 'Four-day week trial', text: `Four-Day Week Trial Shows Mixed Results

BUSAN — A six-month trial of a four-day workweek at 40 local companies has ended, and the results are more complicated than many expected. [1]

On the positive side, most employees reported feeling less stressed and more satisfied with their jobs. Sick days fell by about a quarter, and 32 of the 40 companies said productivity stayed the same or improved. [2]

However, not every business benefited. Several restaurants and retail stores said they struggled to keep enough staff on the floor during busy hours. "Our customers don't take Fridays off," said Dong-hyun Kang, who manages a chain of three cafes. [3]

The city's labor office plans to publish a full report in January. Officials say they will not require any company to adopt the four-day week. Instead, they hope to give businesses the information they need to decide for themselves. [4]`, qs: [
  ['What is the article mainly about?', ['The results of a shortened workweek trial', 'A new law requiring a four-day week', 'A cafe chain that is expanding', 'Rising stress among office workers'], 1, '40개 회사의 주 4일제 시범 운영 결과를 다룬 기사예요.'],
  ['What is mentioned as a positive result?', ['Employees took fewer sick days.', 'Restaurants hired more staff.', 'Salaries increased.', 'All companies became more productive.'], 1, '"Sick days fell by about a quarter". 생산성은 40곳 중 32곳만 유지·개선되었어요.'],
  ['Why does Mr. Kang most likely say, "Our customers don\'t take Fridays off"?', ['His business needs staff on days when employees would be off.', 'His customers prefer to visit on weekends.', 'He wants to close his cafes on Fridays.', 'He thinks customers work too much.'], 1, '손님은 금요일에도 오니까, 직원이 쉬면 바쁜 시간에 일손이 부족하다는 뜻이에요.'],
  ['In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Some even reported higher sales than in the same period last year."', ['[1]', '[2]', '[3]', '[4]'], 2, '"Some even ~"은 바로 앞의 좋은 결과(생산성 유지·개선한 회사들)에 이어 붙는 말이라 [2]예요.', true],
  ['What does the city\'s labor office plan to do?', ['Release a detailed report', 'Make the four-day week mandatory', 'Extend the trial to all companies', 'Give money to restaurants'], 1, '"plans to publish a full report in January" 그리고 의무화는 하지 않는다고 했어요.']
] });

addRead({ id: 'r30', lv: 3, kind: '온라인 채팅 · 의도 파악', title: 'Catering problem', text: `Grace Lim [10:14 A.M.]: Bad news. The caterer just called. Their delivery van broke down, so the lunch for the 12:30 workshop will be at least an hour late.
Paul Novak [10:15 A.M.]: An hour? We have 60 guests, and the afternoon session starts at 1:30.
Eun-ji Ko [10:16 A.M.]: What if we move lunch to the end of the morning session and extend the coffee break instead?
Grace Lim [10:17 A.M.]: That could work, but some people have to leave at 2.
Paul Novak [10:18 A.M.]: There's a sandwich shop across the street. I could order 60 sandwiches.
Grace Lim [10:19 A.M.]: On such short notice?
Paul Novak [10:20 A.M.]: I know the owner. I'll call her now.
Paul Novak [10:26 A.M.]: Done. She can have everything ready by 12:15. I'll pick it up myself.
Eun-ji Ko [10:27 A.M.]: Great. Should we cancel the original order?
Grace Lim [10:28 A.M.]: Yes, I'll call them. Eun-ji, can you print new menu cards so people know about the change?
Eun-ji Ko [10:29 A.M.]: Sure thing.`, qs: [
  ['What problem are the writers discussing?', ['A lunch delivery will be late.', 'A workshop speaker canceled.', 'Too many guests registered.', 'A room is not available.'], 1, '케이터링 배달 차량이 고장 나서 점심이 한 시간 이상 늦어요.'],
  ['At 10:19 A.M., what does Ms. Lim most likely mean when she writes, "On such short notice?"', ['She doubts the order can be prepared so quickly.', 'She thinks sandwiches are too expensive.', 'She wants to wait for the original order.', 'She is surprised that Mr. Novak is hungry.'], 1, '샌드위치 60개를 이렇게 급하게 준비할 수 있을지 의심하는 말이에요. 바로 뒤에 Novak 씨가 "주인을 안다"고 답해요.'],
  ['What will Mr. Novak do?', ['Pick up the food himself', 'Cancel the original order', 'Print menu cards', 'Extend the coffee break'], 1, '"I\'ll pick it up myself." 원래 주문 취소는 Lim 씨, 메뉴 카드는 Ko 씨가 해요.'],
  ['Why was Ms. Ko\'s idea not chosen?', ['Some guests must leave early.', 'The caterer refused.', 'The room was too small.', 'The coffee had run out.'], 1, 'Lim 씨가 "some people have to leave at 2"라고 했어요. 점심을 늦추면 그 사람들이 못 먹어요.']
] });

addRead({ id: 'r31', lv: 3, kind: '이중 지문 · 주문서 + 이메일', title: 'Office supply order', text: `BRIGHT OFFICE SUPPLY — ORDER CONFIRMATION
Order number: 77105
Customer: Haneul Design Studio
Delivery date: Wednesday, April 9

Item / Quantity / Unit price / Total
A4 paper (box of 5 packs) / 4 / $30 / $120
Black ink cartridge / 6 / $25 / $150
Desk organizer / 10 / $12 / $120
Whiteboard markers (set of 8) / 5 / $9 / $45

Subtotal: $435
Delivery: Free for orders over $400
Total: $435

* * *

To: orders@brightoffice.com
From: Seo-yeon Park, Haneul Design Studio
Date: April 9
Subject: Order 77105

Hello,

Our order arrived this morning, thank you. However, we received only 6 desk organizers instead of the 10 we ordered, and the invoice still charges us for all 10.

Also, I'd like to change part of the order. We ordered too much ink, so I would like to return two of the ink cartridges. They are still in their original boxes.

Could you send the missing organizers and adjust the invoice accordingly?

Best regards,
Seo-yeon Park
Office Manager`, qs: [
  ['Why did Ms. Park write the e-mail?', ['To report a problem with a delivery', 'To place a new order', 'To ask about delivery fees', 'To cancel the entire order'], 1, '정리함이 덜 왔는데 요금은 다 청구된 문제를 알리려고 썼어요.'],
  ['How many desk organizers are missing?', ['4', '6', '10', '2'], 1, '10개 주문했는데 6개만 왔으니 4개가 빠졌어요.'],
  ['What item does Ms. Park want to return?', ['Ink cartridges', 'Desk organizers', 'A4 paper', 'Whiteboard markers'], 1, '"I would like to return two of the ink cartridges."'],
  ['If Bright Office Supply accepts the return of the ink, how much will the ink charge be?', ['$100', '$150', '$50', '$125'], 1, '두 지문을 함께 봐요. 잉크 6개 중 2개 반품 → 4개 × $25 = $100.'],
  ['What is indicated about the order?', ['It qualified for free delivery.', 'It was delivered late.', 'It was paid for in cash.', 'It included a discount.'], 1, '주문서: "Free for orders over $400" — 합계가 $435라 무료 배송이에요. 이메일에서 배송일(4월 9일) 아침에 도착했다고 했으니 늦지 않았어요.']
] });

addRead({ id: 'r32', lv: 3, kind: '이중 지문 · 웹페이지 + 후기', title: 'Seaside hotel', text: `Seabreeze Hotel, Sokcho — Rooms and Rates

Standard Room: City view, one queen bed. 120,000 won per night.
Deluxe Room: Ocean view, one king bed, balcony. 180,000 won per night.
Family Suite: Ocean view, two bedrooms, kitchen. 260,000 won per night.

All rooms include free Wi-Fi and breakfast at our rooftop restaurant (7–10 a.m.).
Guests staying three nights or more receive a free dinner for two.
Free airport shuttle on request; please book 24 hours in advance.

* * *

Review by M. Jeong ★★★★☆
Stayed: 3 nights, August

My husband and I loved our ocean-view room. Watching the sunrise from the balcony every morning was the highlight of our trip, and the bed was huge and comfortable. Breakfast on the rooftop was delicious, although it got very crowded after 8:30, so go early.

The free dinner was a lovely surprise. My only complaint is the airport shuttle. I asked for it at the front desk on the morning we left, but they told me it was too late to book. We had to take a taxi, which cost almost 40,000 won.

I would definitely stay here again.`, qs: [
  ['What type of room did Ms. Jeong most likely stay in?', ['Deluxe Room', 'Standard Room', 'Family Suite', 'It cannot be determined.'], 1, '두 지문을 함께 봐요. 바다 전망 + 발코니 + 아주 큰 침대(king) = Deluxe Room. Family Suite는 침실 두 개와 부엌이에요.'],
  ['Why did Ms. Jeong receive a free dinner?', ['She stayed for three nights.', 'She wrote a review.', 'Breakfast was too crowded.', 'The shuttle was unavailable.'], 1, '웹페이지: "three nights or more receive a free dinner for two". 후기에 3박이라고 나와요.'],
  ['What advice does Ms. Jeong give?', ['Have breakfast early', 'Take a taxi from the airport', 'Book the Family Suite', 'Avoid the balcony'], 1, '"it got very crowded after 8:30, so go early."'],
  ['Why could Ms. Jeong not use the shuttle?', ['She did not book it 24 hours in advance.', 'The shuttle was broken.', 'It is only for Family Suite guests.', 'She arrived after 10 a.m.'], 1, '웹페이지: "please book 24 hours in advance". 떠나는 날 아침에 요청해서 너무 늦었어요.'],
  ['In the review, the word "highlight" is closest in meaning to', ['best part', 'brightest light', 'main problem', 'first step'], 1, 'the highlight of our trip = 여행에서 가장 좋았던 부분.']
] });
