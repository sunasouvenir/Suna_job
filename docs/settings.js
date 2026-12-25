// 시간은 초 단위입니다. 칠판, 돌아보기, 속임 동작 확률, 여유 시간, 그림, 딴짓 하나, 제한 시간 순서입니다.
const cfg={board:[4,9],watch:[2,3],fakeChance:.6,grace:.5,paint:25,fun:6,limit:300}
// 그림은 원본과 같은 크기와 배치로 바꿔 주세요.
const assets=["art0.png", "art1.png", "art2.png", "art3.png", "art4.png", "art5.png", "art6.png", "art7.png","art8.png","looks.png","finale.png","hall.png","교실시안2.png","장식.png","plate-sketch.png","plate-color.png","plate-line.png"];
const cueFile='cue.wav';
// 실시간 교실 연결 정보입니다. 채워 두면 모니터에서 새 교실 열기만 누르면 됩니다. 공개용 키(sb_publishable_)만 넣으세요.
const room_connection={address:'https://wuzsstjgbkocffogmjqa.supabase.co',key:'sb_publishable_t8zKDvNTu4dTC55cxUB0Sw_El2uzaHv'};
