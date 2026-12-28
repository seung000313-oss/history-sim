// 시대별 모티프를 바탕으로 새로 꾸민 게임용 실내 소품. 실제 유물 복제품은 아니다.
export const ERAS=['기본','선사·고대','고려','조선','개항기','일제 강점기','현대'];
const legacy=[
 ['mat','왕골 자리','floor',0,'#bca071','mat'],['rug','꽃무늬 자리','floor',65,'#a64f4b','flower'],['tiles','연꽃무늬 바닥','floor',120,'#6d8d8b','lotus'],
 ['window','창호','wall',0,'#e3cda1','lattice'],['screen','산수 병풍','wall',80,'#638878','landscape'],['wallart','단청 벽 장식','wall',140,'#aa6252','dancheong'],
 ['table','소반','left',0,'#8c5733','table'],['chest','나무 반닫이','left',55,'#87513d','chest'],['shelf','책장','left',100,'#ad7340','shelf'],
 ['jar','옹기','right',0,'#9b6b4c','jar'],['vase','청자 화병','right',75,'#78a9a0','vase'],['cabinet','자개 장식장','right',130,'#394b55','cabinet'],
 ['lamp','작은 등잔','center',0,'#f5c66d','lamp'],['bonsai','화분','center',45,'#5e8455','plant'],['incense','향로','center',95,'#ad956c','incense']
];
const eras=[
 [
 ['reed','갈대 엮은 자리','floor',35,'#c6a777','mat'],['cave','암각화 벽판','wall',55,'#b69372','petroglyph'],['mural','고분 벽화 병풍','wall',85,'#b97a55','mural'],['stone','돌 작업대','left',65,'#98968d','stone'],['earthen','빗살무늬 토기','right',55,'#ad7653','pot'],['bronze','청동 거울 받침','center',85,'#8c9c7a','mirror'],['grain','곡식 저장 독','right',70,'#a0734b','jar'],['woodbench','통나무 걸상','left',45,'#9a6b47','bench'],['torch','토기 등잔','center',45,'#c79b58','lamp'],['silla','신라 금관 진열대','center',150,'#d5ac4b','crown']
 ],
 [
 ['lotus','연꽃 비단 깔개','floor',85,'#698d87','lotus'],['buddhist','불화 벽장식','wall',115,'#b96f4d','halo'],['celadon','청자 상감 매병','right',110,'#83a69a','vase'],['ewer','청자 주전자','right',85,'#6b9e91','ewer'],['incense','청자 향로','center',100,'#709a84','incense'],['tea','찻상과 다기','left',75,'#876444','tea'],['sutra','경전 진열장','left',105,'#a47446','shelf'],['lacquer','나전 경함','right',130,'#4a5363','cabinet'],['lantern','연등 받침','center',80,'#d98964','lantern'],['scroll','목판 경전','center',95,'#b28a53','book']
 ],
 [
 ['woven','화문석 자리','floor',75,'#bd9260','flower'],['sunmoon','일월오봉도','wall',135,'#557d71','sunmoon'],['books','책가도 병풍','wall',120,'#a38567','books'],['desk','사방탁자','left',85,'#996241','table'],['chest','나전 반닫이','left',125,'#594950','cabinet'],['moon','백자 달항아리','right',105,'#e5dfcb','moon'],['ink','문방사우 탁자','center',75,'#6c5545','ink'],['chest2','약장','right',110,'#875339','drawers'],['garden','매화 분재','center',85,'#6f9170','blossom'],['candle','촛대 한 쌍','center',60,'#b39150','candle']
 ],
 [
 ['carpet','기하무늬 양탄자','floor',80,'#8d5054','geometric'],['clock','벽시계','wall',95,'#9c7248','clock'],['map','근대 지도 벽판','wall',100,'#b8a478','map'],['desk','근대식 서안','left',95,'#704a3c','desk'],['chair','곡목 의자','left',70,'#b18159','chair'],['cabinet','유리 진열장','right',120,'#735649','glass'],['lamp','석유 램프','center',75,'#d5ae6e','oil'],['gramophone','축음기','center',160,'#b79550','gramophone'],['trunk','여행용 트렁크','right',95,'#8c6147','trunk'],['tea','도자기 찻잔 세트','center',70,'#b9c9c3','tea']
 ],
 [
 ['mat','무명 깔개','floor',55,'#bba991','stripe'],['flag','태극기 액자','wall',100,'#e7d8bd','flag'],['print','독립신문 액자','wall',80,'#c8b184','newspaper'],['desk','목제 책상','left',75,'#966d4a','desk'],['chair','학교 목제 걸상','left',55,'#b38f62','bench'],['suitcase','가죽 서류가방','right',70,'#765449','trunk'],['radio','라디오 수신기','center',120,'#a17c59','radio'],['lamp','유리 등잔','center',65,'#caae67','oil'],['books','기록 서가','left',100,'#86704f','shelf'],['typewriter','수동 타자기','center',130,'#53555d','typewriter']
 ],
 [
 ['carpet','모듈 러그','floor',75,'#73919f','geometric'],['poster','한국 현대사 연표','wall',85,'#c4c5bb','timeline'],['photo','도시 풍경 액자','wall',80,'#7c9cad','city'],['sofa','패브릭 소파','left',120,'#9faaa0','sofa'],['desk','학습용 책상','left',105,'#bd9e7d','desk'],['shelf','오픈 책장','right',95,'#bfa184','shelf'],['tv','복고풍 텔레비전','right',130,'#626f78','tv'],['lamp','스탠드 조명','center',65,'#d0ad75','stand'],['plant','몬스테라 화분','center',70,'#598c67','plant'],['clock','탁상 시계','center',65,'#b98e64','clock']
 ]
];
export const BOSS_NAMES=['왕검성과 안시성','처인성','일곱 해의 전쟁','빼앗긴 도장','무단 통치','38도선'];
const bosses=[
 [['victory','안시성 성벽 모형','center','#a6927c','fort'],['crown','고대 금관 특별 진열대','right','#e0b74e','crown']],
 [['bell','처인성 기념 범종','center','#94794d','bell'],['scroll','고려 수호 기록 병풍','wall','#668c7a','script']],
 [['ship','거북선 모형','center','#9c744e','ship'],['standard','수군 승전기 벽장식','wall','#a54d4d','banner']],
 [['seal','국새 기념 진열대','center','#ae925b','seal'],['frame','대한제국 기념 지도','wall','#cba86d','map']],
 [['memorial','독립선언서 기념 액자','wall','#e2c99b','newspaper'],['torch','광복의 등불','center','#d9ac55','lantern']],
 [['peace','평화의 비둘기 조형물','center','#d6e3e1','bird'],['timeline','현대사 복원 기념 벽판','wall','#7194b9','timeline']]
];
const row=(id,name,slot,price,color,kind,era=0,boss=null)=>Object.freeze({id,name,slot,price,color,kind,era,boss});
export const CATALOG=Object.freeze([...legacy.map(a=>row(...a)),...eras.flatMap((entries,i)=>entries.map(([id,name,slot,p,c,k])=>row('e'+(i+1)+'-'+id,name,slot,p,c,k,i+1))),...bosses.flatMap((entries,i)=>entries.map(([id,name,slot,c,k])=>row('b'+(i+1)+'-'+id,name,slot,0,c,k,i+1,'b'+(i+1))))]);
export const ITEM=new Map(CATALOG.map(x=>[x.id,x]));
