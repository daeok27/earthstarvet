# 지구별 동물병원 · Earth Star Animal Hospital

A warm, responsive Korean static homepage. No framework, dependency, build step, analytics, remote fonts, tracking, music, or audio. The clinic exterior/interior SVG geometry remains unchanged, with only English sign lettering updated, and the hero is explicitly marked as concept artwork. The dedicated dog/cat photo cards and retained special-animal photo banner use original AI-generated brand imagery, explicitly not actual clinic patients.

## Brand and deployment targets

- English brand: **EARTH STAR / Earth Star Animal Hospital**. Korean clinic name remains **지구별 동물병원**.
- Target repository: https://github.com/daeok27/earthstarvet
- Expected Vercel project: https://vercel.com/tt-family/earthstarvet
- Expected preview URL: https://earthstarvet.vercel.app
- Candidate domain: **earthstarvet.com**. It has **not been purchased or connected**. These target URLs do not assert completed remote renaming, deployment, or domain ownership; the parent handles remote operations and verification. No canonical URL is set.

## Preview

Open index.html directly in a browser. CSS, images, configuration, navigation, mobile menu, manual image switching, and FAQ work without a server or network. Alternatively serve this folder with any existing static server. No installation required. Intended widths: 360, 390, 768, 1024, 1100, 1101, 1440px. Parent handles browser QA and deployment.

## Deploy to Vercel

Upload these flat root files to the repository root. Import repository into Vercel with Framework Preset **Other**, no install command, no build command, and Output Directory **.** (project root). No SPA rewrite is required. vercel.json provides security and noindex response headers. Include all assets and scripts.

## Files

- index.html: Korean semantic page with skip link, anchor navigation, FAQs and contact placeholders
- styles.css: responsive cream/sage/forest styling, reduced-motion support, safe-area mobile contact bar
- app.js: desktop flyouts, modal mobile drawer and accordion navigation, separate manual clinic-space and special-animal image selectors, and safe contact activation
- config.js: window.EARTHSTAR_CONFIG, unchanged Korean clinic name, phone, address, directions, channel URLs, hero image settings, companionImages, and exoticImages asset configuration
- exterior.svg: original exterior concept illustration with 지구별 sign
- interior.svg: original plant-filled interior concept illustration
- companion-dog.webp, companion-dog-960.webp, companion-dog-640.webp: original AI garden-dog brand photo and responsive variants
- companion-cat.webp, companion-cat-960.webp, companion-cat-640.webp: original AI sunny-window cat brand photo and responsive variants
- exotic-rabbit.webp, exotic-rabbit-960.webp, exotic-rabbit-640.webp: original AI rabbit brand image and responsive variants
- exotic-parrot.webp, exotic-parrot-960.webp, exotic-parrot-640.webp: original AI parrot brand image and responsive variants
- exotic-tortoise.webp, exotic-tortoise-960.webp, exotic-tortoise-640.webp: original AI tortoise brand image and responsive variants
- favicon.svg: original botanical globe brand mark
- vercel.json: static deployment security and noindex headers
- README.md: this guide

## Configuration

Edit config.js only after verifying each value with the clinic. No phone, address, URL, team identity, business hours, review, clinical case, or credential has been fabricated. Empty phone and channel values keep links visibly unavailable and without href. Only valid HTTPS channel URLs activate; phone numbers must contain 8–15 digits after punctuation removal. Link text and addresses use textContent. External links get noopener/noreferrer. Social slots stay PREPARING until URLs are provided. No domain is assumed or canonical link set.

Contact fields: phone (display-format phone string), address, directions (parking/public transit), kakaoUrl, naverUrl, mapUrl. Social fields: youtubeUrl, blogUrl, instagramUrl. The browser title is fixed to `지구별 동물병원 | EARTH STAR` in index.html and app.js; the configuration title field retains the unchanged Korean clinic name; visible brand wording lives in index.html and SVG sign lettering. The clinic address does not create a map: mapUrl safely links to a verified external map. The abstract map placeholder is clearly labeled and makes no location claim.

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

Navigation uses real disclosure buttons with aria-expanded/aria-controls. See the left-navigation behavior section below. The image choices are semantic pressed-state buttons, manual only. FAQ uses native details/summary. Pending contact placeholders have aria-disabled and no href. No autoplay, carousel timer, missing external assets or external navigation library is used. The mobile navigation is a modal drawer. Primary action targets are at least 44px. CSS honors prefers-reduced-motion. Header and footer disclose pending details rather than implying active booking or unverified care.

## Special-animal photo banner

The wide photo banner sits inside #friends above the existing species cards. It is independent of the clinic exterior/interior hero, which is unchanged. The three category buttons (토끼·소형포유류 / 조류 / 파충류) manually update one image, descriptive alt text, category label and explanatory copy. Buttons use aria-pressed and a politely announced text region. No timers, autoplay, image animation or motion loops are added. Existing availability disclaimers remain in place: category images are examples, not a claim that a species is accepted for treatment. The visible disclosure reads “AI 생성 브랜드 이미지 · 실제 환자 사진이 아닙니다”.

Asset handoff: supply all nine WebP files listed above in the same flat root folder before browser QA or upload. The banner references these assets but does not generate or upload them. config.exoticImages centralizes src, srcset, width, height, objectPosition, optional objectFit, alt, label and description for each category. Exact native dimensions are rabbit 1752×897 (1752w), parrot 1672×941 (1672w), and tortoise 1536×1024 (1536w). Initial HTML intrinsic dimensions are the rabbit’s 1752×897; switching updates width/height to the selected asset. If final dimensions change, update descriptors and dimensions together. The srcset includes 640w and 960w variants; sizes matches the existing responsive container. Loading is lazy and decoding asynchronous. There are no external image URLs or new libraries.

Desktop: a solid cream editorial text panel takes 34% of the banner, with a distinct large photographic panel on the right (66%). Text is never overlaid on photography, and the composition does not depend on negative space. At 1000px and below, copy is above a 16:10 image, never on an animal’s face. The fixed photo wrapper prevents layout shifts as image dimensions change. Rabbit uses object-position:75% center, parrot 35% center, and tortoise 50% center. Rabbit and tortoise use object-fit:cover; parrot uses contain so its head and full tail are never cropped (subtle sage matte may appear). The banner has no image transitions, and the existing reduced-motion rules are preserved.

QA handoff: at 360 / 390 / 768 / 1440px confirm no horizontal overflow, legible copy, full 44px button targets, animal framing and no face overlap. Test all three choices with pointer and keyboard, aria-pressed state, text announcements, responsive candidate loading, and lazy-load behavior. Recheck existing mobile menu, FAQ, contact placeholders, hero switches and noindex without changing them.

## Balanced companion-first structure

Page order: original clinic-space hero → dedicated #companions dog/cat section → #care general visit-preparation/service guide → #friends small/exotic species banner and three categories → hospital introduction, notes, FAQ, directions. The clinic-space hero artwork and two manual controls are unchanged. The large exotic banner and its three manual choices remain intact; its tiny duplicate dog/cat cards are removed. #friends now has exactly three equally sized desktop categories: small mammals, birds, reptiles.

The navigation has only four primary disclosure groups: 병원소개 / 진료안내 / 케어노트 / 오시는 길. Their sublinks point to existing visible sections; no medical content is hidden behind navigation tabs. The separate 가족별 안내 links in #companions remain ordinary anchors to #dogs, #cats, #friends. Native anchor targets account for the desktop rail or compact mobile header.

Two equal #companions cards show landscape images above independent dog/cat copy, with no overlay. They are two columns above 600px, one column on mobile. Each uses centered object-fit:contain in a 16:10 frame so animal heads and bodies are not cropped. Text only suggests preparing observations (dog age/activity/appetite; cat temperament/movement/appetite), never diagnoses or unverified treatments. Both plain visit-preparation links lead to #reservation. AI-brand-image disclosure and pending clinic-information notes remain visible.

companionImages.dog / companionImages.cat in config.js support src, srcset, sizes, width, height, alt. HTML contains matching no-JavaScript fallback markup. Both native photos are 1586×992, with a matching 1586w native srcset descriptor in BOTH config.js and index.html. Keep these synchronized if assets are replaced. The 640w and 960w files must have those exact pixel widths. Sizes match half of the content width minus half of the 24px column gap, max 628px; mobile uses content width minus 36px. At 1101px and wider the estimate also subtracts the 220px rail. The parent provided the original generated assets. No image generation, upload, deploy, domain, or external dependency change was performed by this editing agent.

Parent QA: confirm all six companion image files are present, exact dimensions match, images frame animals fully, and responsive currentSrc selects appropriately at 360/390/768/1440px. Recheck the four-link mobile menu, family jump links, visit links, original hero and exotic manual selectors, FAQ, disabled contacts/social links, noindex, horizontal overflow, and minimum 44px interactive targets. Informational mobile copy is at least 12px; decorative wordmark/overline exceptions are not medical or contact information.

## Left navigation and responsive layout

At 1101px and wider, a fixed 220px cream sidebar contains the existing brand, four primary group buttons and the verified/pending contact footer. The right-side page (including the top strip, main and footer) is offset once by body padding. Opening a group overlays a 230px dark forest-green (#173f31) full-height panel alongside the sidebar; it never pushes content again. The sidebar list and flyout scroll independently on short viewports. Menus start closed. Pointer hover (fine-pointer devices only), keyboard focus and click open one group at a time. The pointer can pass directly into the adjacent flyout; a short leave delay avoids accidental dismissal. Escape closes the panel and returns focus to its trigger without reopening it. Clicking outside or following a sublink closes the panel. Standard Tab/Shift+Tab follows button/link DOM order; this is ordinary website navigation, not an application menubar.

At 1100px and below, the rail is replaced by a compact sticky header and menu toggle. Its left-edge drawer is a modal dialog with a visible close button, dimmed backdrop, focus containment and inert background content. The four group buttons expand dark inline accordion panels (one at a time); there is no horizontal flyout on touch layouts. Closed panels use hidden; the closed drawer is hidden and inert. Escape, backdrop click and link selection close the drawer. Escape/close/backdrop restore focus to the toggle. Links move focus to the actual destination and keep native anchor scrolling. Changing the responsive breakpoint clears open state and restores nonmodal desktop behavior. Body scroll is locked only while the mobile drawer is open. All primary and submenu controls have at least 44px targets, visible focus states and reduced-motion support.

Existing-content anchors: 병원소개 #about / 공간안내 #home / 첫방문안내 #faq; 강아지 #dogs / 고양이 #cats / 특수동물 #friends / 건강검진·방문준비 #care; 케어노트 #notes / SNS 채널 #social; 위치·주차 #visit / 진료시간 #hours / 상담·예약 #reservation. #faq, #social and #hours were added to the existing FAQ section, social container and pending-hours definition row, not empty/new sections. No actual phone, address, hours, service promise or social URL was introduced.

Image sizes: HTML and companionImages sizes are synchronized for the 220px desktop rail. The exotic photo sizes also accounts for its 66% desktop photo column and stacked layout at 1000px and below. Hero imagery, medical copy, page order, image selectors, FAQ and noindex remain unchanged.

Editing-agent validation: app.js and config.js JavaScript syntax parsing; unique IDs; all internal anchors and aria-controls resolve; exactly four primary groups and 12 submenu links; preserved nonnavigation content except the three existing-content IDs and responsive sizes. Parent must run actual browser QA at 360/390/768/1024/1100/1101/1440px, including no overflow, short-height scrolling, keyboard focus and Escape, hover transit, click/outside close, mobile modal/inert/focus behavior, all image choices, FAQ, inactive contacts/social and noindex. No upload, deployment, domain or other project files were touched.
