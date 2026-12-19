// Crop the supplied artwork in SVG coordinates. The three early mockups
// share the 250 ml placeholder, so set the final volume as live type.
const line = {
  mango: { x: 190, ml: 330 },
  strawberry: { x: 524, ml: 330 },
  lemon: { x: 857, ml: 330 },
  water: { x: 1189, ml: 250 }
};
export function can(flavour, context, base = 'assets/', className = 'soda-pack') {
  const { x, ml } = line[flavour];
  const id = 'can-' + context + '-' + flavour;
  return `<svg class="${className}" viewBox="0 0 232 646" style="stroke:none" aria-hidden="true">
  <defs>
    <clipPath id="${id}"><path d="M4 20V10 Q5 1 116 1 Q227 1 228 10 V20 L225 21 L231 45 V616 Q231 620 221 627 L220 637 Q210 646 116 646 Q20 646 12 637 L11 627 L1 619 L1 45 L7 21Z"/></clipPath>
  </defs>
  <image href="${base}prebiotic-line.jpg" x="-${x}" y="-173" width="1600" height="900" clip-path="url(#${id})"/>
${ml === 330 ? `<rect x="81" y="583" width="70" height="26" rx="8" fill="#f3f3f3"/>
  <text x="116" y="602" fill="#11275e" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="17">${ml} ml</text>` : ''}
</svg>`;
}
