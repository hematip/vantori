import {nutrition} from './nutrition.mjs';
import {guide,panel,upcoming} from './drink-guide.mjs';
import {can} from './prebiotic.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {header} from './header.mjs';
import {products} from './products-data.mjs';
const source=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
const bottles=[...source.matchAll(/<svg class="product-bottle"[\s\S]*?<\/svg>|<img class="product-bottle"[^>]*>/g)].map(m=>m[0]);
if(bottles.length!==4) throw new Error('Expected the four approved bottle artworks');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
function pack(p,context){
  if(p.id==='prebiotic')return can('water',context,'../assets/','packshot');
  return bottles[products.indexOf(p)].replace('class="product-bottle"','class="packshot"').replaceAll('href="assets/','href="../assets/').replaceAll('src="assets/','src="../assets/').replaceAll(/clip-(original|ginger)/g,`clip-${context}-$1`);
}
const mail=p=>`mailto:info@vantori.com?subject=${encodeURIComponent('Vantori Drinks — '+p.name+' product information')}`;
const headlines = {
  original:'Original <em>with honey</em>',
  zero:'Zero <em>sugar</em>',
  magnesium:'Magnesium',
  ginger:'Vitamin C <em>&amp; ginger</em>',
  prebiotic:'Prebiotic <em>soda water</em>'
};
const notes = {
  original:'Golden & crisp', zero:'Light & bubbly', magnesium:'With zinc', ginger:'A little zing', prebiotic:'Just two ingredients'
};
const ringArtwork = readFileSync(new URL('./brand-pattern-circle.svg',import.meta.url),'utf8');
function productPattern(product) {
  if(product.family !== 'vitamin') return '';
  const id = 'drink-ring-' + product.id;
  const [,gradients,shapes] = ringArtwork.match(/<defs>([\s\S]*?)<\/defs>([\s\S]*?)<\/svg>/);
  return '<svg class="drink-pattern" viewBox="248 0 120 368" aria-hidden="true" focusable="false"><defs>'
    + gradients.replaceAll('brand-ring',id).replace(/id="[^"]+-(blue|cyan|lime|slate)"/g,(match,band)=>match+' data-pattern-band="'+band+'"')
    + '</defs>' + shapes.replaceAll('brand-ring',id) + '</svg>';
}
// Reuse the outer three inks of the matching label. Overlap the fills so
// fractional viewport widths never expose seams between adjacent bands.
function labelArch(product) {
  if (product.family !== 'vitamin') return '';
  const inks = ['blue','cyan','lime'].map(band => 'url(#drink-ring-' + product.id + '-' + band + ')');
  const layers = inks.map((fill,i) =>
    '<path class="arch-band" transform="translate(0 ' + (18*i) + ')" fill="' + fill + '" d="M0 120 C280 -40 1160 -40 1440 120 V139 C1160 -21 280 -21 0 139Z"/>'
  );
  return '<svg class="label-arch" viewBox="0 0 1440 174" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + '<path fill="var(--paper)" d="M0 120 C280 -40 1160 -40 1440 120 V176 H0Z"/>' + layers.join('') + '</svg>';
}
const feature = p => `<article class="drink" id="${p.id}" aria-labelledby="${p.id}-name">
  ${labelArch(p)}
  <div class="story">
    ${productPattern(p)}
    <div class="float" aria-hidden="true">
      ${p.family === 'soda' ? '<div class="aura"></div>' : ''}
      ${pack(p,'detail')}
      <span class="scribble">${notes[p.id]}</span>
    </div>
    <div class="voice">
      <p class="kicker">${p.family==='soda'?'Prebiotic Soda':'Vitamin C'} &nbsp; &middot; &nbsp; ${p.pack}</p>
      <h2 id="${p.id}-name">${headlines[p.id]}</h2>
      <p class="lead">${description[p.id]}</p>
      <p class="serve">${p.serve}</p>
    </div>
  </div>
  <div class="fineprint">
    ${panel(p)}
    <div class="recipe">
      <h3>Ingredients</h3><p>${nutrition[p.id].ingredients}</p>
      <p class="note">Check your pack for allergen information.</p>
      ${nutrition[p.id].warning?`<h3>Pack warning</h3><p>${nutrition[p.id].warning}</p>`:''}
      <a class="contact" href="${mail(p)}">Ask about ${esc(p.short)} <svg class="link-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 7h10v10M7 17 17 7" transform="rotate(0 12 12)"/></svg></a>
    </div>
  </div>
</article>`;

const description = {
  original:'A crisp, golden blend of honey and sparkling fruit flavours, with vitamins C and D3.',
  zero:'All the fizz of the original, with vitamins C and D3, sweeteners, zero sugar and zero calories.',
  magnesium:'A honey-sweetened blend with 25 mg of magnesium, 1.5 mg of zinc and 100 mg of vitamin C in every bottle.',
  ginger:'A lively ginger finish with vitamins C and D3. Sweetened without sugar.',
  prebiotic:'Sparkling water with inulin, a soluble prebiotic fibre. Just two ingredients, with no added flavour or sweeteners.'
};

const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vantori Drinks — Vitamin C &amp; Prebiotic Soda</title><meta name="description" content="Meet the Vantori range: Original with Honey, Zero Sugar, Magnesium, Vitamin C & Ginger and Prebiotic Soda Water. Explore flavours, label highlights and formats."><meta name="theme-color" content="#0189ed"><link rel="icon" href="../assets/logo-navy.png"><link rel="preload" href="../assets/barlow-condensed.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="../assets/dm-sans.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="drinks.css?v=label-curl"><link rel="stylesheet" href="guide.css?v=label-curl"><link rel="stylesheet" href="../components/site-header.css?v=goods-1"><script src="../components/goods.js" defer></script><script src="../assets/gsap.min.js" defer></script><script src="../assets/ScrollTrigger.min.js" defer></script><script src="../components/site-header.js" defer></script><script src="drinks.js?v=label-edge" defer></script></head><body>
<a class="skip" href="#original">Skip to product information</a>${header('products')}
<main id="main">
  ${guide(products,pack)}
  ${products.slice(0,4).map(feature).join('\n')}
  <div class="pop" aria-hidden="true">
    <img src="../assets/first-sip-can/f001.webp" width="900" height="900" alt="" loading="lazy">
    <span>Crack<br>it open.</span>
  </div>
  ${feature(products[4])}
  ${upcoming()}
</main>
<footer class="site-footer wrap"><a class="footer-brand" href="../" aria-label="Vantori home"><img src="../assets/logo-navy.png" alt="Vantori" width="1979" height="958"></a><p>Tasty Smart Refreshment.</p><nav aria-label="Drinks footer"><a href="#top">The drinks</a><a href="../world/">Vantori World</a><a href="../#find">Find Vantori</a></nav><div class="footer-bottom"><span>© 2026 Vantori</span><a href="mailto:info@vantori.com">info@vantori.com</a><a href="https://www.instagram.com/vantori_me/" target="_blank" rel="noopener noreferrer">Instagram <svg class="link-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 7h10v10M7 17 17 7" transform="rotate(0 12 12)"/></svg></a><a href="#top">Back to top <svg class="link-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 7h10v10M7 17 17 7" transform="rotate(-45 12 12)"/></svg></a></div></footer>
<button class="motion-toggle" type="button" aria-pressed="false" hidden>Reduce page motion</button>
</body></html>`;
const dir=new URL('../src/drinks/',import.meta.url);mkdirSync(dir,{recursive:true});writeFileSync(new URL('index.html',dir),html.replace(/[ \t]+$/gm,''));
console.log('Built Drinks with '+products.length+' product profiles.');
