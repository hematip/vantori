// Set to true when Vantori Goods launches. Applies to every page.
const showGoods = false;
if (showGoods) {
  document.documentElement.classList.add('goods-live');
} else {
  // Remove from the rendered page before scroll measurements and event binding.
  document.querySelectorAll('#goods, .scene-goods, a[href$="#goods"], [data-goods-only], option[value="goods"]')
    .forEach(element => element.remove());
  const counter = document.querySelector('.cinema-count');
  if (counter) counter.textContent = '01 — 02';
}
