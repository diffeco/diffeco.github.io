'use strict';

// Add a public storefront URL to publish its download link across the site.
const stores = {
  "outbreak": {"App Store": null, "Google Play": null},
  "catlife": {
    "App Store": "https://apps.apple.com/tw/app/catlife-%E5%A4%A2%E6%83%B3%E8%B2%93%E5%B1%8B/id6848633104",
    "Google Play": null
  },
  "primal": {
    "App Store": null,
    "Google Play": null
  },
  "taxi": {
    "App Store": "https://apps.apple.com/tw/app/%E8%A8%88%E7%A8%8B%E8%BB%8A%E8%A8%98%E5%B8%B3/id6842838779",
    "Google Play": "https://play.google.com/store/apps/details?id=tw.taxiledger.taxi_ledger&hl=zh-TW&gl=TW"
  },
  "cozy": {
    "App Store": "https://apps.apple.com/tw/app/%E6%97%A5%E5%B8%B8%E8%A8%98%E5%B8%B3-cozy-tally/id6842840183",
    "Google Play": "https://play.google.com/store/apps/details?id=app.generalledger.mobile&hl=zh-TW&gl=TW"
  },
  "veylune": {
    "App Store": "https://apps.apple.com/tw/app/%E7%A7%81%E5%AF%86%E7%9B%B8%E7%B0%BF-veylune/id6846321274",
    "Google Play": null
  }
};

// Static copies in the markup also work without JavaScript.
for (const status of document.querySelectorAll('.store-status')) {
  const language = document.documentElement.lang === 'zh-Hant' ? 'tw' : 'en';
  const buttons = Object.entries(stores[status.dataset.product]).map(([name, url]) => {
    if (!url) {
      const label = document.createElement('span');
      label.className = 'pending';
      const platform = document.createElement('b');
      platform.textContent = name;
      label.append(platform, ' ', status.dataset.coming);
      return label;
    }
    const link = document.createElement('a');
    link.className = 'badge';
    link.href = url;
    const image = new Image();
    image.src = '/assets/badges/' + (name === 'App Store' ? 'apple-' + language + '.svg' : 'play-' + language + '.png');
    image.alt = name;
    link.append(image);
    return link;
  });
  status.replaceChildren(...buttons);
}

// A public URL replaces its platform's pre-launch label. Remove the review
// notice as soon as either storefront is live.
if(Object.values(stores.outbreak).some(Boolean)) {
  document.querySelectorAll('[data-availability]').forEach(node=>node.hidden=true);
}
