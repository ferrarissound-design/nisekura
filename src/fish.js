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
