---
'@datocms/astro': patch
---

`<Image />` now sets the `width` and `height` attributes on the `<img>`, from the `width` and `height` of the `responsiveImage` data. The inline style of the component still sizes the image and wins over the attributes, so the layout stays the same where that style applies.

The attributes keep the size and the aspect ratio of the image when the inline style does not reach the browser, for example on a site with a Content Security Policy that blocks inline styles: there the image had no reserved space, and the page could jump when it loaded. On such a site, if your own CSS sets the width of the image, set `height: auto` too: without it, the image takes the height of the attribute.

The attributes are left out when `imgStyle` removes `width`, `height` or `aspectRatio` from the inline style with an empty value (`undefined`, `null` or `''`), so the image keeps the automatic size it had.
