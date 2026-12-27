import { nutrition } from './nutrition.mjs';

export function shotPanel(product, full = false) {
  const { id, name, headline, description, highlight, pack, sugar, detail } = product;
  const label = nutrition[id];
  const base = full ? '../' : '';
  const cta = full ? '../#find' : 'drinks/#' + id;
  const action = full ? 'Find Vantori' : 'Explore ' + name.split(' ')[0];
  return `<article id="${id}" class="shot-panel ${id}" aria-labelledby="${id}-title">
    <div class="shot-view" data-reveal>
      <div class="shot-art" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i>
        <img src="${base}assets/${id}.webp" alt="" class="shot-glass">
      </div>
      <div class="shot-copy">
        <p class="range-tag">Functional shots · ${pack}</p>
        <h2 id="${id}-title">${name.replace(' ', ' <br>')}</h2>
        <p class="shot-line">${headline}</p>
        <p class="shot-facts">${highlight} · ${sugar} · ${detail}</p>
        <a class="range-link" href="${cta}">${action} <svg aria-hidden="true"><use href="${base}assets/icons.svg#arrow-up-right"/></svg></a>
      </div>
    </div>
${full ? `<div class="shot-info">
      <div>
        <h3>Inside the bottle</h3>
        <p>${description}</p>
        <p>Available in a single 150 ml glass bottle or a pack of six.</p>
        <img class="shot-pack" src="${base}assets/${id}-pack.webp" alt="${name} six-pack" width="887" height="887" loading="lazy">
        <details><summary>Ingredients</summary><p>${label.ingredients}</p></details>
        <details><summary>Nutrition facts</summary>
          <table><caption>${label.basis}</caption>${label.rows.map(([key,value]) =>
            `<tr><th scope="row">${key}</th><td>${value}</td></tr>`).join('')}</table>
        </details>
      </div>
      <div>
        <h3>Before you sip</h3>
        <p>Contains caffeine and sweeteners. Not recommended for anyone under 16, people sensitive to caffeine, people with heart disease or high blood pressure, or athletes during exercise.</p>
        <p>Drinking more than one bottle a day may affect your health. Contains erythritol and sucralose. Excess consumption may have a laxative effect. ${label.warning}</p>
        <p>Store in a cool, dry place away from direct sunlight, at or below 25°C.</p>
        <a href="mailto:info@vantori.com?subject=${encodeURIComponent('Ask about ' + name)}">Ask about ${name}</a>
      </div>
    </div>` : ''}
  </article>`;
}
