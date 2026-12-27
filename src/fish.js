// Same color keys and IDs as the angling book. The existing creature shader's
// glow material stays luminous without a separate light or post-processing pass.
function makeLakeFish(catalog){
 const forms=[
  // length, body height, width, group size, cruising speed, fin height
  [7,2.6,1.7,6,1.05,1.3],
  [8,6,2.2,4,.72,2.4],
  [11,3.1,3.6,3,.58,1.1],
  [9,4.2,2.8,3,.65,1.6],
  [18,2.1,1.6,1,.82,1.2]
 ];
 return catalog.map(({id,name,body,fin,rare},i)=>{
  const [l,h,w,n,sp,crest]=forms[i],tip=l/2;
  const parts=[
   ['body',0,-h/2,0,w,h,l,body,'scale'],
   ['body',0,-h*.48,tip+.38,w*.83,h*.74,.86,body,'flat'],
   ['body',-w*.5,h*.05,tip-1,.16,1,1,fin,'glow',1],
   ['body',-w*.55,h*.12,tip-.9,.17,.51,.52,'#11253d','eye',1],
   ['body',-w*.51,-h*.27,-.55,.1,.45,l*.63,fin,'glow',1],
   ['body',-w*.64,-h*.4,1,w*.57,.25,1.8,fin,'flat',1],
   ['body',0,h/2,-.6,.35,crest,l*.5,fin,'glow'],
   ['tail',0,-h*.32,-tip-.84,.48,h*.64,1.8,body,'scale'],
   ['tail',0,-h*.56,-tip-2,.39,h*1.12,1.1,fin,'glow']
  ];
  if(i===0)parts.push(['tail',0,-.37,-tip-3,.83,.74,1,'#eeffbc','glow']);
  if(i===1)parts.push(['body',0,-h*.74,-1.4,.32,h*.24,4,fin,'flat']);
  if(i===2)parts.push(['body',-1.12,-1.1,tip+1.3,.22,.22,2.8,fin,'glow',1]);
  if(i===3)for(let j=-2;j<=2;j++)parts.push(['body',0,h/2,j,.49,3-.35*Math.abs(j),.52,fin,'glow']);
  if(i===4)for(let j=-6;j<=6;j+=3)parts.push(['body',0,.29,j,w+.2,.46,.52,'#fffacd','glow']);
  return {id,name,cave:true,rare,hab:{},herd:[n,n],size:[.9,1.13],sp,run:sp*3,flee:2.6,
   zone:'top',roam:7,minD:2,wag:.47,freq:5+sp*2,spread:1.65,piv:-tip,parts}
 })
}

// Append-only picker order. Settings refer to numeric positions, whereas placed
// animals use stable string IDs. 30–34 remain reserved for non-egg creatures.
const FishEggs=(()=>{
 const first=35;
 const order=[
  'medaka','koi','nishiki','namazu','hanadai','aobudai','kasago','hirame','ryugu',
  'kakure','sorasuzume','chocho','nanyouhagi','hatatate','lacy','moon','pearl','prism','ribbon'
 ];
 const ids=order.map(id=>'fish-'+id);
 function append(species,models){
  order.forEach((id,i)=>{
   const f=models[id];
   // The same parts and tail pivot work with the existing manual swimmer rig.
   // An empty habitat prevents these from entering the natural creature lottery.
   species.push({id:ids[i],name:f.name,group:f.cave?'地底湖の魚':'群れの魚',
    cat:'water',move:'swim',rig:'fish',sc:1,sp:f.sp,run:f.run,h:f.h,r:Math.min(.5,f.rad),
    flee:f.flee,herd:[1,1],hab:{},size:f.size,parts:f.parts,
    bones:[['body','root',0,0,0],['tail','body',0,0,f.piv]]})
  })
 }
 return {first,ids,append}
})();
