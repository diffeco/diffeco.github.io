'use strict';

// Add a public storefront URL to publish its download link across the site.
const stores = {
  catlife: { 'App Store': 'https://apps.apple.com/tw/app/catlife-%E5%A4%A2%E6%83%B3%E8%B2%93%E5%B1%8B/id6848633104', 'Google Play': null },
  taxi: { 'App Store': 'https://apps.apple.com/tw/app/%E8%A8%88%E7%A8%8B%E8%BB%8A%E8%A8%98%E5%B8%B3/id6842838779', 'Google Play': null },
  cozy: { 'App Store': 'https://apps.apple.com/tw/app/%E6%97%A5%E5%B8%B8%E8%A8%98%E5%B8%B3/id6842840183', 'Google Play': null },
  veylune: { 'App Store': 'https://apps.apple.com/tw/app/%E7%A7%81%E5%AF%86%E7%9B%B8%E7%B0%BF-veylune/id6846321274' }
};

for (const status of document.querySelectorAll('.store-status')) {
  const platforms = stores[status.dataset.product];
  const entries = Object.entries(platforms);
  if (entries.every(([, url]) => !url)) continue;

  const segments = entries.map(([name, url]) => {
    if (!url) return document.createTextNode(name + ' — ' + status.dataset.coming);
    const link = document.createElement('a');
    link.href = url;
    link.textContent = name;
    return link;
  });
  status.replaceChildren();
  segments.forEach((segment, index) => {
    if (index > 0) status.append(' · ');
    status.append(segment);
  });
}
