// Static HTML is generated for every page; links remain usable without JavaScript.
export function header(page) {
  const home = page === 'home';
  const base = home ? '' : '../';
  const homeHref = home ? '#top' : '../';
  const worldHref = page === 'world' ? './' : `${base}world/`;
  const drinksHref = page === 'products' ? './' : `${base}drinks/`;
  const section = id => home ? `#${id}` : `../#${id}`;
  const worldSection = id => page === 'world' ? `#${id}` : `${base}world/#${id}`;
  const links = `<a href="${homeHref}"${home ? ' aria-current="page"' : ''}>Home</a><a href="${drinksHref}"${page === 'products' ? ' aria-current="page"' : ''}>Drinks</a><a href="${worldHref}"${page === 'world' ? ' aria-current="page"' : ''}>Vantori World</a><a href="${section('story')}">Our story</a>`;
  return `<header class="site-header" id="top" data-site-header>
    <a class="brand" href="${homeHref}" aria-label="Vantori home"><img src="${base}assets/logo-navy.png" alt="Vantori" width="1979" height="958"></a>
    <nav class="main-nav" aria-label="Main navigation">${links}</nav>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="compact-nav" aria-label="Open menu">Menu <span aria-hidden="true">+</span></button>
    <nav id="compact-nav" class="compact-nav" aria-label="Compact navigation" hidden>${links}<div class="compact-world" aria-label="World chapters"><a href="${worldSection('life')}">Life</a><a href="${worldSection('activities')}">Activities</a><a href="${worldSection('goods')}">Goods</a><a href="${worldSection('join')}">Join in</a></div></nav>
  </header>`;
}
