import {nutrition} from './nutrition.mjs';
import {can} from './prebiotic.mjs';

export function guide(products,pack){
  const arrow = '<svg aria-hidden="true" viewBox="0 0 116 58" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5Q42 69 109 26M86 20L111 25L103 49"/></svg>';
  return `<section id="families" aria-labelledby="drinks-title">
    <img class="splash" src="../assets/drinks-splash.webp" alt="" fetchpriority="high">
    <h1 id="drinks-title">Find your <em>fizz.</em></h1>
    <div class="duet">
      <a href="#original" class="bottle">
        ${pack(products[0],'intro')}
        <span>Vitamin C<small>Four sparkling blends</small>${arrow}</span>
      </a>
      <a href="#prebiotic" class="soda">
        ${pack(products[4],'intro')}
        <span>Prebiotic Soda<small>With inulin fibre</small>${arrow}</span>
      </a>
    </div>
    <div class="scroll-hint" aria-hidden="true"><svg class="link-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 7h10v10M7 17 17 7" transform="rotate(135 12 12)"/></svg></div>
  </section>`;
}
export function upcoming(){
  const flavours=[['mango','Pineapple Mango'],['strawberry','Strawberry'],['lemon','Lemon']];
  return `<section id="coming-soon" aria-labelledby="soon-title">
    <p class="kicker">Prebiotic Soda</p>
    <h2 id="soon-title">Coming soon</h2>
    <div class="upcoming">${flavours.map(([id,name])=>`<figure class="${id}">
      ${can(id,'soon','../assets/')}
      <figcaption>${name}<small>330 ml can</small></figcaption>
    </figure>`).join('')}</div>
  </section>`;
}

export function panel(p){
  const {basis,rows}=nutrition[p.id];
  const split=Math.ceil(rows.length/2);
  return `<div class="nutrition">
    <h3>Nutrition Facts</h3>
    <p class="basis">${basis}</p>
    <div class="columns">${[rows.slice(0,split),rows.slice(split)].map((part,i)=>`<table>
      <caption class="sr-only">${p.name} · ${basis}${i?' continued':''}</caption>
      <tbody>${part.map(([k,v])=>`<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('\n      ')}</tbody>
    </table>`).join('')}</div>
    ${p.family==='soda'?'<p class="note">Daily values are based on a 2,000 calorie diet.</p>':''}
  </div>`;
}
