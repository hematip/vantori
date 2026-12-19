/* First-sip orb (2026-09-28): the can opens as you scroll.
   Drawn from a pre-cut frame sequence on a canvas instead of seeking a <video>:
   constant video seeking while scrolling back up blacked out the browser on some machines.
   Holds on the closed can until most of the circle is in view. Reduced motion: poster still only. */
(()=>{
  const canvas=document.querySelector('.taste-orb-canvas');
  if(!canvas)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(reduce.matches||!window.ScrollTrigger){canvas.remove();return;}
  const N=+canvas.dataset.frames||61, base=canvas.dataset.base||'assets/first-sip-can/';
  const ctx=canvas.getContext('2d');
  const frames=new Array(N);
  let requested=false,target=0,current=0,drawn=-1,running=false;
  const src=i=>base+'f'+String(i+1).padStart(3,'0')+'.webp';
  const load=()=>{
    if(requested)return;requested=true;
    for(let i=0;i<N;i++){
      const img=new Image();img.decoding='async';
      img.onload=()=>{frames[i]=img;if(i===0||Math.abs(i-Math.round(current*(N-1)))<3){drawn=-1;schedule();}};
      img.src=src(i);
    }
  };
  const nearest=i=>{for(let d=0;d<N;d++){if(frames[i-d])return i-d;if(frames[i+d])return i+d;}return -1;};
  const draw=()=>{
    const want=Math.round(current*(N-1)), i=nearest(want);
    if(i<0||i===drawn)return;
    ctx.drawImage(frames[i],0,0,canvas.width,canvas.height);
    drawn=i;canvas.classList.add('is-ready');
  };
  const tick=()=>{
    running=false;
    const diff=target-current;
    current=Math.abs(diff)<0.002?target:current+diff*0.2;
    draw();
    if(current!==target)schedule();
  };
  const schedule=()=>{if(!running){running=true;requestAnimationFrame(tick);}};
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){load();io.disconnect();}},{rootMargin:'1200px 0px'});
    io.observe(canvas);
  }else load();
  window.ScrollTrigger.create({
    id:'taste-can',trigger:'.taste-art',start:'center 85%',end:'center 50%',invalidateOnRefresh:true,
    onUpdate:self=>{load();target=self.progress;schedule();}
  });
})();
