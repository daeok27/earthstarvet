# 지구별 동물병원 · Jigu Animal Hospital

A warm, responsive Korean static homepage. No framework, dependency, build step, analytics, remote fonts, tracking, music, or audio. The clinic exterior/interior SVG hero remains unchanged and explicitly marked as concept artwork. The special-animal photo banner uses original AI-generated brand imagery, explicitly not actual clinic patients.

## Preview

Open index.html directly in a browser. CSS, images, configuration, navigation, mobile menu, manual image switching, and FAQ work without a server or network. Alternatively serve this folder with any existing static server. No installation required. Intended widths: 360, 390, 768, 1440px. Parent handles browser QA and deployment.

## Deploy to Vercel

Upload these flat root files to the repository root. Import repository into Vercel with Framework Preset **Other**, no install command, no build command, and Output Directory **.** (project root). No SPA rewrite is required. vercel.json provides security and noindex response headers. Include all assets and scripts.

## Files

- index.html: Korean semantic page with skip link, anchor navigation, FAQs and contact placeholders
- styles.css: responsive cream/sage/forest styling, reduced-motion support, safe-area mobile contact bar
- app.js: mobile navigation, separate manual clinic-space and special-animal image selectors, and safe contact activation
- config.js: window.JIGU_CONFIG, centralized title, phone, address, directions, channel URLs, hero image settings, and exoticImages asset configuration
- exterior.svg: original exterior concept illustration with 지구별 sign
- interior.svg: original plant-filled interior concept illustration
- exotic-rabbit.webp, exotic-rabbit-960.webp, exotic-rabbit-640.webp: original AI rabbit brand image and responsive variants
- exotic-parrot.webp, exotic-parrot-960.webp, exotic-parrot-640.webp: original AI parrot brand image and responsive variants
- exotic-tortoise.webp, exotic-tortoise-960.webp, exotic-tortoise-640.webp: original AI tortoise brand image and responsive variants
- favicon.svg: original botanical globe brand mark
- vercel.json: static deployment security and noindex headers
- README.md: this guide

## Configuration

Edit config.js only after verifying each value with the clinic. No phone, address, URL, team identity, business hours, review, clinical case, or credential has been fabricated. Empty phone and channel values keep links visibly unavailable and without href. Only valid HTTPS channel URLs activate; phone numbers must contain 8–15 digits after punctuation removal. Link text and addresses use textContent. External links get noopener/noreferrer. Social slots stay PREPARING until URLs are provided. No domain is assumed or canonical link set.

Contact fields: phone (display-format phone string), address, directions (parking/public transit), kakaoUrl, naverUrl, mapUrl. Social fields: youtubeUrl, blogUrl, instagramUrl. The title field updates the document title; visible brand wording lives in index.html and SVG sign lettering. The clinic address does not create a map: mapUrl safely links to a verified external map. The abstract map placeholder is clearly labeled and makes no location claim.

images.exterior and images.interior support src, alt, isIllustration. To replace artwork, add licensed clinic photos in this same root folder, update src and descriptive alt, and set isIllustration:false. The hero label changes automatically. Also replace the separate hospital-introduction image in index.html and its adjacent illustration label. Update the footer illustration disclosure once all images are verified photos. Use a similar 3:2 aspect ratio; CSS crops responsively. Never label an illustration as a real photograph.

## Go-live checklist

- [ ] Verify hospital name, representative-director 365-day work statement and business details.
- [ ] Enter phone/address/contact channels and test real phone and HTTPS targets.
- [ ] Verify the address, map, parking and transit directions.
- [ ] Replace pending hours with verified operating hours, breaks, appointment rules and any closure details in index.html. 365-day director work does NOT imply 24-hour care.
- [ ] Confirm actual services, examination scope, species accepted and special-animal availability. Species on this page are examples, not a promise of care.
- [ ] Publish only verified medical-director name and credentials with authorization. No invented biography is included.
- [ ] Replace both concept images with licensed actual clinic photos if desired, updating all labels as above.
- [ ] Add verified social channels; publish real care notes only when ready.
- [ ] Add legally required business/operator information and any privacy disclosures needed by future data collection. This static page collects no form data.
- [ ] QA at 360 / 390 / 768 / 1440 px, keyboard focus and Escape menu closing, FAQ toggling, image switching, no overflow, and contact activation. Confirm mobile safe-area bar never hides footer content.
- [ ] Set detailsPending:false as an editorial readiness flag. It deliberately does NOT auto-remove noindex.
- [ ] When ALL actual information is ready, manually remove the robots noindex meta tag in index.html AND the X-Robots-Tag entry in vercel.json. Both currently prevent production indexing. Do not remove only one.
- [ ] Set a canonical URL only after a real domain is registered and connected, then update metadata and indexing settings if appropriate.

## Accessibility / behavior notes

Mobile menu uses aria-expanded and aria-controls, closes on link selection or Escape, and returns focus to its button on Escape. The image choices are semantic pressed-state buttons, manual only. FAQ uses native details/summary. Pending contact placeholders have aria-disabled and no href. No autoplay, carousel timer, missing external assets, or modal dialog is used. Primary action targets are at least 44px. CSS honors prefers-reduced-motion. Header and footer disclose pending details rather than implying active booking or unverified care.

## Special-animal photo banner

The wide photo banner sits inside #friends above the existing species cards. It is independent of the clinic exterior/interior hero, which is unchanged. The three category buttons (토끼·소형포유류 / 조류 / 파충류) manually update one image, descriptive alt text, category label and explanatory copy. Buttons use aria-pressed and a politely announced text region. No timers, autoplay, image animation or motion loops are added. Existing availability disclaimers remain in place: category images are examples, not a claim that a species is accepted for treatment. The visible disclosure reads “AI 생성 브랜드 이미지 · 실제 환자 사진이 아닙니다”.

Asset handoff: supply all nine WebP files listed above in the same flat root folder before browser QA or upload. The banner references these assets but does not generate or upload them. config.exoticImages centralizes src, srcset, width, height, objectPosition, optional objectFit, alt, label and description for each category. Exact native dimensions are rabbit 1752×897 (1752w), parrot 1672×941 (1672w), and tortoise 1536×1024 (1536w). Initial HTML intrinsic dimensions are the rabbit’s 1752×897; switching updates width/height to the selected asset. If final dimensions change, update descriptors and dimensions together. The srcset includes 640w and 960w variants; sizes matches the existing responsive container. Loading is lazy and decoding asynchronous. There are no external image URLs or new libraries.

Desktop: a solid cream editorial text panel takes 34% of the banner, with a distinct large photographic panel on the right (66%). Text is never overlaid on photography, and the composition does not depend on negative space. At 1000px and below, copy is above a 16:10 image, never on an animal’s face. The fixed photo wrapper prevents layout shifts as image dimensions change. Rabbit uses object-position:75% center, parrot 35% center, and tortoise 50% center. Rabbit and tortoise use object-fit:cover; parrot uses contain so its head and full tail are never cropped (subtle sage matte may appear). The banner has no image transitions, and the existing reduced-motion rules are preserved.

QA handoff: at 360 / 390 / 768 / 1440px confirm no horizontal overflow, legible copy, full 44px button targets, animal framing and no face overlap. Test all three choices with pointer and keyboard, aria-pressed state, text announcements, responsive candidate loading, and lazy-load behavior. Recheck existing mobile menu, FAQ, contact placeholders, hero switches and noindex without changing them.
