import {guide,panel} from './drink-guide.mjs';
import {can} from './prebiotic.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {header} from './header.mjs';
import {products} from './products-data.mjs';
const patternCircle=readFileSync(new URL('./brand-pattern-circle.svg',import.meta.url),'utf8');
const patternLayer=name=>patternCircle.replace('class="pattern-circle"',`class="pattern-circle pattern-${name}"`).replaceAll(/id="brand-ring-(blue|cyan|lime|slate)"/g,(_,band)=>`data-pattern-band="${band}" id="brand-${name}-ring-${band}"`).replaceAll('url(#brand-ring-',`url(#brand-${name}-ring-`);
const source=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
const bottles=[...source.matchAll(/<svg class="product-bottle"[\s\S]*?<\/svg>|<img class="product-bottle"[^>]*>/g)].map(m=>m[0]);
if(bottles.length!==4) throw new Error('Expected the four approved bottle artworks');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
function pack(p,context){
  if(p.id==='prebiotic')return can('water',context,'../assets/','packshot');
  return bottles[products.indexOf(p)].replace('class="product-bottle"','class="packshot"').replaceAll('href="assets/','href="../assets/').replaceAll('src="assets/','src="../assets/').replaceAll(/clip-(original|ginger)/g,`clip-${context}-$1`);
}
const mail=p=>`mailto:info@vantori.com?subject=${encodeURIComponent('Vantori Drinks — '+p.name+' product information')}`;
const feature=(p,i)=>`<article class="hero-feature${i===0?' is-active':''}" id="${p.id}" data-drink="${p.id}" aria-labelledby="${p.id}-title">
  <div class="hero-name"><p class="eyebrow">${p.number} / 05 — ${p.family==='vitamin'?'VITAMIN COLLECTION':'SODA WATER'}</p><h2 id="${p.id}-title">${p.name}</h2><p class="hero-taste">${p.taste}.</p><div class="drink-intro"><p class="product-lead">${p.description}</p><ul class="highlight-list">${p.highlights.map(h=>`<li>${h}</li>`).join('')}</ul></div></div>
  <div class="hero-specification"><div class="hero-spec-content"><div class="hero-spec-body" data-lenis-prevent tabindex="0" role="region" aria-label="${esc(p.name)} complete product details">
    ${panel(p)}
    <div class="drink-intro"><p class="spec-product-name">${p.name}</p><p class="eyebrow">${p.headline}</p><p class="product-lead">${p.description}</p><ul class="highlight-list">${p.highlights.map(h=>`<li>${h}</li>`).join('')}</ul></div>
    <dl class="product-facts"><div><dt>Taste</dt><dd>${p.taste}</dd></div><div><dt>Sweetness</dt><dd>${p.sweetness}</dd></div><div><dt>Sugar</dt><dd>${p.sugar}</dd></div><div><dt>Format</dt><dd>${p.pack}</dd></div></dl>
    <details class="specification"><summary>Inside the ${p.id==='prebiotic'?'can':'bottle'} <span aria-hidden="true">+</span></summary><div><p>${p.ingredientNote}</p>${p.id==='prebiotic'?'<a class="small-link" href="../#coming-soon">Coming Soon · Three new 330 ml flavours ↗</a>':''}<p>Check your pack for allergen information.</p><a class="small-link" href="${mail(p)}">Request product details ↗</a></div></details>
    <details class="specification"><summary>Make a moment of it <span aria-hidden="true">+</span></summary><div><p>${p.moment}</p><p>${p.serve}</p></div></details>
    </div>
  </div></div>
</article>`;
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vantori Drinks — Take your pick</title><meta name="description" content="Meet the Vantori range: Original with Honey, Zero Sugar, Magnesium, Vitamin C & Ginger and Prebiotic Soda Water. Explore flavours, label highlights and formats."><meta name="theme-color" content="#fff1c8"><link rel="icon" href="../assets/logo-navy.png"><link rel="preload" href="../assets/barlow-condensed.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="../assets/dm-sans.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../assets/lenis.css"><link rel="stylesheet" href="drinks.css"><link rel="stylesheet" href="guide.css?v=inline"><link rel="stylesheet" href="../components/site-header.css?v=goods-1"><script src="../components/goods.js" defer></script><script src="../assets/gsap.min.js" defer></script><script src="../assets/ScrollTrigger.min.js" defer></script><script src="../assets/lenis.min.js" defer></script><script src="../components/site-header.js" defer></script><script src="drinks.js?v=inline" defer></script></head><body>
<a class="skip" href="#original">Skip to product information</a>${header('products')}
<main id="main">
  ${guide(products,pack)}
  <section class="range-hero" aria-labelledby="range-title"><div class="range-hero-stage">
    <div class="hero-pattern" aria-hidden="true">
      ${patternLayer('corner')}
      ${patternLayer('back')}
      ${patternLayer('front')}
    </div>
    <div class="hero-topline"><p class="eyebrow">TASTY SMART REFRESHMENT.</p></div>
    <h2 class="hero-heading" id="range-title">TAKE YOUR<br>PICK.</h2>
    <div class="hero-focus-anchor" aria-hidden="true"></div>
    <div class="hero-shelf" aria-hidden="true">${[0,1,2,3].map(i=>`<div class="hero-slot" data-slot="${i}"><div class="hero-slot-anchor"></div></div>`).join('')}</div>
    <div class="hero-family" aria-label="Choose a Vantori drink">${products.map((p,i)=>`<a class="hero-object hero-${p.id}${i===0?' is-active':''}" href="#${p.id}" data-choose="${i}" style="--slot:${Math.max(0,i-1)}" aria-label="Show ${esc(p.name)} and product details"${i===0?' aria-current="true"':''}><div class="hero-pack">${pack(p,'hero')}</div><span class="hero-object-label"><span>${p.number}</span>${p.short}</span></a>`).join('')}</div>
    <div class="hero-information">${products.map(feature).join('')}</div>
    <div class="hero-bottom"><p class="hero-scroll-hint"><span aria-hidden="true">↓</span><span class="hero-hint-text">SCROLL TO FIND YOUR KIND OF COLD</span></p><div class="hero-pagination" aria-label="Choose a featured drink">${products.map((p,i)=>`<a href="#${p.id}" data-step="${i}" aria-label="${p.number} — ${esc(p.name)}"${i===0?' aria-current="true"':''}>${p.number}</a>`).join('')}</div></div>
  </div></section>
</main>

<footer class="site-footer wrap"><a class="footer-brand" href="../" aria-label="Vantori home"><img src="../assets/logo-navy.png" alt="Vantori" width="1979" height="958"></a><p>Tasty Smart Refreshment.</p><nav aria-label="Drinks footer"><a href="#top">The drinks</a><a href="../world/">Vantori World</a><a href="../#find">Find Vantori</a></nav><div class="footer-bottom"><span>© 2026 Vantori</span><a href="mailto:info@vantori.com">info@vantori.com</a><a href="https://www.instagram.com/vantori_me/" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="#top">Back to top ↑</a></div></footer>
<button class="motion-toggle" type="button" aria-pressed="false" hidden>Reduce page motion</button>
</body></html>`;
const dir=new URL('../src/drinks/',import.meta.url);mkdirSync(dir,{recursive:true});writeFileSync(new URL('index.html',dir),html);
console.log('Built Vantori Drinks: five complete specifications in the product exchange hero.');
