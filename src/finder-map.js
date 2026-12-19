(()=>{
 'use strict';
 const root=document.querySelector('.map-finder');if(!root)return;
 const $=s=>root.querySelector(s),buttons=[...root.querySelectorAll('[data-map-retailer]')],filters=[...root.querySelectorAll('[data-map-filter]')];
 const stores={carrefour:{name:'Carrefour',query:'Carrefour'},lulu:{name:'LuLu Hypermarket',query:'Lulu Hypermarket'},union:{name:'Union Coop',query:'Union Coop'},adnoc:{name:'ADNOC Oasis',query:'ADNOC Oasis'},zoom:{name:'ZOOM',query:'ZOOM convenience store'}};
 const city=$('#store-city'),frame=$('#map-frame');let selected=buttons[0],filter='all',lastQuery='Carrefour Dubai United Arab Emirates';
 function showStore(button){
  selected=button;const store=stores[button.dataset.mapRetailer],cityName=city.selectedOptions[0].textContent;
  const query=store.query+' '+(city.value==='United Arab Emirates'?city.value:city.value+' United Arab Emirates');
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('#map-partner-title').textContent=store.name;$('#map-category').textContent=button.dataset.kind==='go'?'ON THE GO':'SUPERMARKET';$('#map-index').textContent=button.querySelector('.map-number').textContent;
  $('#map-city-label').textContent=cityName;$('#map-status').textContent=store.name+' stores · '+cityName;
  $('#map-open').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
  frame.title='Map of '+store.name+' stores in '+cityName;
  if(query!==lastQuery){frame.src='https://maps.google.com/maps?q='+encodeURIComponent(query)+'&output=embed&hl=en';lastQuery=query;}
 }
 buttons.forEach(button=>button.addEventListener('click',()=>showStore(button)));
 city.addEventListener('change',()=>showStore(selected));
 filters.forEach(button=>button.addEventListener('click',()=>{
  filter=button.dataset.mapFilter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  buttons.forEach(b=>b.hidden=filter!=='all'&&b.dataset.kind!==filter);
  const visible=buttons.filter(b=>!b.hidden);$('#map-count').textContent=String(visible.length).padStart(2,'0');
  if(selected.hidden)showStore(visible[0]);
  window.ScrollTrigger?.refresh();
 }));
})();
