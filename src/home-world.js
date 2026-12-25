(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

// Both ranges are visible; product links retain the Vitamin collection controls.
$$('[data-product-link]').forEach(link=>link.addEventListener('click',e=>{
  const control=$(`[data-product="${link.dataset.productLink}"]`);
  control.click();
  if(!reduced.matches&&!document.documentElement.classList.contains('text-zoom')&&window.ScrollTrigger){
    e.preventDefault();e.stopPropagation();history.replaceState(null,'','#drinks');
    control.focus({preventScroll:true});
  }
}));

$$('[data-goods]').forEach(button=>button.addEventListener('click',()=>{
  $$('[data-goods]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.goods===button.dataset.goods)));
  const link=$('#goods-contact');
  link.href='mailto:info@vantori.com?subject='+encodeURIComponent('Vantori Goods — '+button.dataset.goods);
  link.replaceChildren(document.createTextNode('Ask about '+button.dataset.goods+' '));
  const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.innerHTML='<svg class="link-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 7h10v10M7 17 17 7" transform="rotate(0 12 12)"/></svg>';link.append(arrow);
  const notes={Headwear:'For sunny plans and everyday outings.',Bags:'For what you take along, wherever the day goes.',Apparel:'A little Vantori in your everyday rotation.',Drinkware:'For the drink you bring and the pause you make.'};
  $('.goods-selection').textContent=notes[button.dataset.goods];
}));

const activityContent={
  play:{title:'For the social side of sport.',copy:'Padel with friends. A kickabout after work. If you bring people together through play, let’s talk.',subject:'Vantori sport collaboration'},
  music:{title:'Give your city a little volume.',copy:'Music, makers and fresh ideas. Have a creative gathering or a pop-up in mind? We’d love to hear about it.',subject:'Vantori creative collaboration'},
  community:{title:'Good things start with your people.',copy:'A shared interest. A neighbourhood plan. If your idea brings people together, let’s find a place for Vantori.',subject:'Vantori community collaboration'}
};
$$('[data-activity]').forEach(button=>button.addEventListener('click',()=>{
  const content=activityContent[button.dataset.activity];
  $$('[data-activity]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('.activity-detail-title h3').textContent=content.title;
  $('.activity-detail-copy').textContent=content.copy;
  const link=$('#activity-contact');
  link.href='mailto:info@vantori.com?subject='+encodeURIComponent(content.subject);
}));
// Disclosure content changes page length; keep the existing pinned scenes measured.
$$('.world-section details').forEach(detail=>detail.addEventListener('toggle',()=>window.ScrollTrigger?.refresh()));
})();
