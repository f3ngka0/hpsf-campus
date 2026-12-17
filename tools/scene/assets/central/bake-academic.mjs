// UV atlas for the seven strips, two weathered roof surfaces and the office parapet.
// Source coordinates use the displayed survey width, with y measured from the top.
import {chromium} from "playwright-core";
import {readFileSync,writeFileSync} from "node:fs";
const root=new URL("../../../../标注整理/未标记/",import.meta.url);
const sources=[
  ["DJI_0961_f1_00h00m02s.jpg",844],["DJI_0961_f3_00h00m11s.jpg",1408],
  ["DJI_0957_f1_00h00m04s.jpg",1408],["DJI_0964_f5_00h00m24s.jpg",844]
].map(([name,w])=>[readFileSync(new URL(name,root)).toString("base64"),w]);
const browser=await chromium.launch({channel:"msedge",headless:true});
try{
  const page=await browser.newPage();
  const jpg=await page.evaluate(async sources=>{
    const images=await Promise.all(sources.map(async ([data,w])=>{
      const image=new Image();
      image.src="data:image/jpeg;base64,"+data;
      await image.decode();
      const c=document.createElement("canvas");
      c.width=image.width;c.height=image.height;
      const g=c.getContext("2d");g.drawImage(image,0,0);
      return {pixels:g.getImageData(0,0,c.width,c.height).data,width:c.width,scale:c.width/w};
    }));
    // Resample each strip between its surveyed left and right edges. Duplicate
    // edge texels into the gutters so distant mip levels don't pick up white walls.
    function bake(name,width,height,patches){
      const c=document.createElement("canvas");
      c.width=width;c.height=height;
      const g=c.getContext("2d"),out=g.createImageData(width,height);
      for(const [id,row,x0,y0,x1,y1,H] of patches){
        const img=images[id],stride=height/patches.length,pad=patches.length===1?0:8;
        for(let y=0;y<stride;y++)for(let x=0;x<width;x++){
          const u=(x+0.5)/width,v=Math.max(0,Math.min(1,(y+0.5-pad)/(stride-2*pad)));
          const sx=Math.floor((x0+(x1-x0)*u)*img.scale);
          const sy=Math.floor((y0+(y1-y0)*u+v*H)*img.scale);
          const src=4*(sy*img.width+sx);
          out.data.set(img.pixels.subarray(src,src+4),4*((row*stride+y)*width+x));
        }
      }
      g.putImageData(out,0,0);
      return [name,c.toDataURL("image/jpeg",0.95).split(",")[1]];
    }
    return [
      bake("t2-cloth",1024,448,[
        [0,0,335,105,735,99,19],[1,1,495,140,1180,129,34],
        [0,2,340,347,721,345,20],[1,3,509,560,1161,554,31],
        [0,4,346,463,716,460,12],[2,5,639,458,794,457,7],[2,6,800,458,960,457,7]
      ]),
      bake("office-tiles",768,96,[[3,0,100,65,322,63,26]]),
      bake("office-rail",768,96,[[3,0,170,233,402,232,26]]),
      bake("t1-roof",512,192,[[2,0,375,594,603,594,98]])
    ];
  },sources);
  for(const [name,data] of jpg)writeFileSync(new URL(name+".jpg",import.meta.url),Buffer.from(data,"base64"));
}finally{await browser.close();}
