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

const dialog=$('#story-dialog'),storyContent=$('#story-content');let storyOpener;
$$('[data-story]').forEach(button=>button.addEventListener('click',()=>{
  storyOpener=button;storyContent.replaceChildren($(`#story-${button.dataset.story}`).content.cloneNode(true));
  dialog.showModal();dialog.scrollTop=0;document.documentElement.classList.add('dialog-open');
  $('.dialog-close').focus();
}));
function closeStory(restoreFocus=true){dialog.close();document.documentElement.classList.remove('dialog-open');if(restoreFocus)storyOpener?.focus({preventScroll:true});}
$('.dialog-close').addEventListener('click',()=>closeStory());
dialog.addEventListener('cancel',e=>{e.preventDefault();closeStory();});
dialog.addEventListener('click',e=>{
  if(e.target.closest('[data-close-story]')){closeStory(false);return;}
  if(e.target===dialog){const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeStory();}
});

$$('[data-goods]').forEach(button=>button.addEventListener('click',()=>{
  $$('[data-goods]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.goods===button.dataset.goods)));
  const link=$('#goods-contact');
  link.href='mailto:info@vantori.com?subject='+encodeURIComponent('Vantori Goods — '+button.dataset.goods);
  link.replaceChildren(document.createTextNode('Ask about '+button.dataset.goods+' '));
  const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';link.append(arrow);
  const notes={Headwear:'For sunny plans and everyday outings.',Bags:'For what you take along, wherever the day goes.',Apparel:'A little Vantori in your everyday rotation.',Drinkware:'For the drink you bring and the pause you make.'};
  $('.goods-selection').textContent=notes[button.dataset.goods];
}));

const activityContent={
  play:{title:'For the social side of sport.',copy:'Padel with friends. A kickabout after work. If you bring people together through play, let’s talk.',cta:'Bring Vantori to your community',subject:'Vantori sport collaboration'},
  music:{title:'Give your city a little volume.',copy:'Music, makers and fresh ideas. Have a creative gathering or a pop-up in mind? We’d love to hear about it.',cta:'Tell us your idea',subject:'Vantori creative collaboration'},
  community:{title:'Good things start with your people.',copy:'A shared interest. A neighbourhood plan. If your idea brings people together, let’s find a place for Vantori.',cta:'Start a conversation',subject:'Vantori community collaboration'}
};
$$('[data-activity]').forEach(button=>button.addEventListener('click',()=>{
  const content=activityContent[button.dataset.activity];
  $$('[data-activity]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('.activity-detail-title h3').textContent=content.title;
  $('.activity-detail-copy').textContent=content.copy;
  const link=$('#activity-contact');
  link.href='mailto:info@vantori.com?subject='+encodeURIComponent(content.subject);
  link.replaceChildren(document.createTextNode(content.cta+' '));
  const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';link.append(arrow);
}));
// Disclosure content changes page length; keep the existing pinned scenes measured.
$$('.world-section details').forEach(detail=>detail.addEventListener('toggle',()=>window.ScrollTrigger?.refresh()));
})();
