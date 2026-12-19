import {nutrition} from './nutrition.mjs';
import {can} from './prebiotic.mjs';

export function guide(products,pack){
  const item=p=>`<a href="#${p.id}"><span class="guide-art">${pack(p,'guide')}</span>${p.short} ↘</a>`;
  const soon=(id,name)=>`<div><span class="guide-art">${can(id,'guide','../assets/')}</span>${name}<small>Coming Soon · 330 ml</small></div>`;
  return `<section class="guide" id="families">
    <h1>The Vantori ranges</h1>
    <div class="guide-group"><h2><a href="#original">Vitamin C ↘</a></h2>
      <p>Four blends · 250 ml glass bottles</p>
      <div class="guide-row">${products.slice(0,4).map(item).join('')}</div>
    </div>
    <div class="guide-group"><h2><a href="#prebiotic">Prebiotic Soda ↘</a></h2>
      <p>Soda Water · 250 ml can</p>
      <div class="guide-row">${item(products[4])}${soon('mango','Pineapple Mango')}${soon('strawberry','Strawberry')}${soon('lemon','Lemon')}</div>
    </div>
  </section>`;
}
export function panel(p){
  const {basis,rows,ingredients,warning}=nutrition[p.id];
  return `<div class="label-body">
      <h3>Nutrition Facts</h3>
      <table><caption>${basis}</caption><tbody>${rows.map(([k,v])=>`<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>
      ${p.family==='soda'?'<p>Daily values are based on a 2,000 calorie diet.</p>':''}
      <h3>Ingredients</h3><p>${ingredients}</p>
      ${warning?`<h3>Pack warning</h3><p>${warning}</p>`:''}
    </div>
`;
}
