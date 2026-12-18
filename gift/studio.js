import {one,deferPhotos} from './shared.js';
import {mountOrder,preparePage} from './widget.js';

preparePage();
deferPhotos(one('.room-view'),'a[href="#about"]',96);
const order=mountOrder(one('[data-order]'));
const {gsap,ScrollTrigger}=window;

if(gsap && ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  const scene=one('.showcase');
  const media=gsap.matchMedia();
  // Read the original angle, avoiding a round-trip through the rounded CSS matrix.
  const alignPrints=()=>gsap.set('.print',{rotation:(_,print)=>parseFloat(getComputedStyle(print).getPropertyValue('--tilt'))});
  const respectMotion='(prefers-reduced-motion:no-preference)';
  // Static DOM order is already complete. Only link the layers on tall screens.
  media.add('(min-width:761px) and (min-height:661px) and (aspect-ratio > 5/6) and '+respectMotion,()=>{
    alignPrints();
    const rail=one('.stage'),card=one('.live-preview'),stack=one('.art-stack');
    // Place the card between the prints and the front flap. Never dissolve two faces into each other.
    one('.ev-front').before(card);
    scene.classList.add('in-motion');
    const timeline=gsap.timeline({
      defaults:{ease:'none'},
      scrollTrigger:{trigger:scene,start:'top top',endTrigger:'#gift',end:'top 11%',scrub:true,invalidateOnRefresh:true}
    });
    const shell=['.ev-back','.ev-inside','.cast-shadow'];
    timeline
      .fromTo(card,{autoAlpha:0,xPercent:-50,yPercent:2,scale:.34,rotation:4},
                    {autoAlpha:1,duration:.035},.07)
      .to(card,{yPercent:-60,rotation:8,scale:.92,duration:.52,ease:'power1.inOut'},.07)
      .to(card,{yPercent:-50,rotation:-1,scale:1,duration:.41,ease:'power1.out'},.59)
      .to('.pair-shot',{xPercent:-9,yPercent:-5,rotation:-15,duration:.4,ease:'sine.out'},0)
      .to('.solo-shot',{xPercent:8,yPercent:-5,rotation:19,duration:.4,ease:'sine.out'},0)
      .to('.pair-shot',{xPercent:33,yPercent:16,scale:.8,rotation:0,duration:.39,ease:'power1.inOut'},.4)
      .to('.solo-shot',{xPercent:-36,yPercent:9,scale:.8,rotation:6,duration:.39,ease:'power1.inOut'},.4)
      .to(['.print','.gift-insert'],{autoAlpha:0,duration:.13},.7)
      .to([...shell,'.ev-front'],{y:()=>stack.offsetHeight*.31,duration:.82,ease:'power1.in'},0)
      .to(shell,{autoAlpha:0,duration:.15},.54)
      .to('.ev-front',{autoAlpha:0,duration:.24},.6);
    return ()=>{rail.append(card);scene.classList.remove('in-motion');};
  });
  media.add('(max-width:760px) and '+respectMotion+', (max-aspect-ratio:5/6) and '+respectMotion,()=>{
    alignPrints();
    gsap.timeline({
      defaults:{ease:'none'},
      scrollTrigger:{trigger:'.art-stack',start:'top 24%',end:'bottom top',scrub:true}
    })
    .to('.pair-shot',{xPercent:-6,yPercent:-7,rotation:-13,duration:1},0)
    .to('.solo-shot',{xPercent:4,yPercent:-5,rotation:17,duration:1},0);
  });
  Promise.all([document.fonts.ready,order.started]).then(()=>ScrollTrigger.refresh());
}
