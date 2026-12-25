// 난이도 표. 시간은 모두 초 단위이고 숫자만 바꾸면 됩니다.
// board 칠판 보는 시간, watch 돌아보는 시간, fakeChance 돌아보는 척할 확률, double 돌아섰다가 바로 다시 돌아볼 확률,
// ramp 끝으로 갈수록 칠판 보는 시간이 줄어드는 정도, grace 손 뗄 여유, loss 들켰을 때 줄어드는 게이지,
// calm 아이템 때문에 돌아본 뒤 다시 그러기까지 쉬는 시간,
// blind 아이템에 맞아 안 보이는 시간, pretend 돌아볼 때 접시를 누르고 있어야 하는지, note 화면에 나오는 설명,
// paint 그림, fun 딴짓 하나, limit 제한 시간
const levels={
 easy:{name:'쉬움',board:[4.5,9],watch:[2,3],fakeChance:.35,double:0,ramp:.15,grace:1,loss:0,paint:30,fun:9,limit:300,blind:4,calm:18,pretend:false,note:'선생님이 돌아보면 손을 떼세요.'},
 normal:{name:'보통',board:[4,8],watch:[2,3],fakeChance:.55,double:.22,ramp:.35,grace:.8,loss:.12,paint:36,fun:11,limit:270,blind:5,calm:12,pretend:false,note:'돌아보면 손을 떼세요. 들키면 게이지도 줄어요.'},
 hard:{name:'어려움',board:[3.5,7],watch:[1.8,3],fakeChance:.65,double:.3,ramp:.45,grace:1.05,loss:.2,paint:42,fun:12.5,limit:270,blind:6,calm:6,pretend:true,note:'돌아보면 접시로 옮겨 그리는 척해야 해요. 가만히 있어도 들켜요!'}
}
// 오래 누르면 빨라지는 단계: [누른 시간, 배속]. 딴짓에만 적용합니다.
const boost=[[0,1],[2,1.5],[4,2]]
const cfg={level:'normal',...levels.normal}
// 그림은 원본과 같은 크기와 배치로 바꿔 주세요.
const assets=["art0.png", "art1.png", "art2.png", "art3.png", "art4.png", "art5.png", "art6.png", "art7.png","art8.png","looks.png","finale.png","hall.png","교실시안2.png","장식.png","plate-sketch.png","plate-color.png","plate-line.png"];
const cueFile='cue.wav';
// 실시간 교실 연결 정보입니다. 채워 두면 우리 반 게임하기만 누르면 됩니다. 공개용 키(sb_publishable_)만 넣으세요.
const room_connection={address:'https://wuzsstjgbkocffogmjqa.supabase.co',key:'sb_publishable_t8zKDvNTu4dTC55cxUB0Sw_El2uzaHv'};
