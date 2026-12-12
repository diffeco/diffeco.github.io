'use strict';

// Add a public storefront URL to publish its download link across the site.
const stores = {
  taxi: { 'App Store': null, 'Google Play': null },
  cozy: { 'App Store': null, 'Google Play': null },
  veylune: { 'App Store': null }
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
