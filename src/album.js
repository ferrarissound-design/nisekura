'use strict';

// Two characters per RGB444 pixel, fixed length, no external image URLs.
const PhotoAlbum = (() => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const side = 96, limit = 8, maxFrames = 64;
  function encode(bytes) {
    let data = '';
    for (let i = 0; i < bytes.length; i += 4) {
      const rgb = ((bytes[i] >> 4) << 8) | (bytes[i+1] & 240) | (bytes[i+2] >> 4);
      data += alphabet[rgb >> 6] + alphabet[rgb & 63];
    }
    return data;
  }
  function capture(source, createCanvas) {
    const canvas = createCanvas();
    canvas.width = canvas.height = side;
    const ctx = canvas.getContext('2d'), n = Math.min(source.width, source.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source,(source.width-n)/2,(source.height-n)/2,n,n,0,0,side,side);
    return encode(ctx.getImageData(0,0,side,side).data);
  }
  function pixel(data,i) {
    return alphabet.indexOf(data[2*i])*64 + alphabet.indexOf(data[2*i+1]);
  }
  function preview(data,canvas) {
    canvas.width = canvas.height = side;
    const ctx = canvas.getContext('2d'), image = ctx.createImageData(side,side);
    for (let i=0;i<side*side;i++) {
      const color=pixel(data,i);
      image.data.set([(color>>8)*17,((color>>4)&15)*17,(color&15)*17,255],4*i);
    }
    ctx.putImageData(image,0,0);
  }
  // Merge adjacent pixels into strips before submitting the wall art.
  function strips(data,size) {
    const step=side/size, rows=[];
    for(let y=0;y<size;y++){
      let last=-1;
      for(let x=0;x<size;x++){
        const color=pixel(data,(y*side+x)*step);
        if(color===last) rows[rows.length-1].width++;
        else rows.push({x,y,width:1,color:[(color>>8)/15,((color>>4)&15)/15,(color&15)/15]});
        last=color;
      }
    }
    return rows;
  }
  function valid(album,blocks,isPainting) {
    if (!album || !Number.isSafeInteger(album.serial) || album.serial<0 ||
        !Array.isArray(album.photos) || album.photos.length>limit ||
        !Array.isArray(album.frames) || album.frames.length>maxFrames) return false;
    const ids=new Set(), keys=new Set();
    for(const photo of album.photos){
      if(!Array.isArray(photo)||photo.length!==2)return false;
      const [id,data]=photo;
      if(!Number.isSafeInteger(id)||id<1||id>album.serial||ids.has(id)||
         typeof data!=='string'||data.length!==2*side*side||/[^A-Za-z0-9_-]/.test(data))return false;
      ids.add(id);
    }
    for(const pair of album.frames){
      if(!Array.isArray(pair)||pair.length!==2)return false;
      const [key,id]=pair;
      if(!isPainting(blocks.get(key))||keys.has(key)||!ids.has(id))return false;
      keys.add(key);
    }
    return true;
  }
  return {limit,maxFrames,capture,encode,preview,strips,valid};
})();
