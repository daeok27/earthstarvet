/* Only publish verified clinic information. Empty values keep contact actions unavailable.
   Replace exterior.svg/interior.svg with licensed clinic photos, update imageAlt and isIllustration. */
window.EARTHSTAR_CONFIG = {
  title: '지구별 동물병원',
  contact: { phone: '', address: '', directions: '', kakaoUrl: '', naverUrl: '', mapUrl: '' },
  social: { youtubeUrl: '', blogUrl: '', instagramUrl: '' },
  images: {
    exterior: { src: 'exterior.svg', alt: '지구별 동물병원 외관을 상상해 그린 건축 일러스트', isIllustration: true },
    interior: { src: 'interior.svg', alt: '식물과 따뜻한 채광이 있는 대기 공간 콘셉트 일러스트', isIllustration: true }
  },
  /* Original AI brand imagery, not actual patients. Native photos are 1586 × 992.
     Keep width/height and srcset widths synchronized in config + HTML. */
  companionImages: {
    dog: { src: 'companion-dog.webp', width: 1586, height: 992,
      srcset: 'companion-dog-640.webp 640w, companion-dog-960.webp 960w, companion-dog.webp 1586w',
      sizes: '(max-width: 600px) calc(100vw - 36px), (max-width: 850px) calc(50vw - 36px), (max-width: 1100px) calc(50vw - 44px), (max-width: 1612px) calc(50vw - 178px), 628px',
      alt: '초록 정원에서 편안히 쉬는 강아지의 AI 생성 브랜드 이미지' },
    cat: { src: 'companion-cat.webp', width: 1586, height: 992,
      srcset: 'companion-cat-640.webp 640w, companion-cat-960.webp 960w, companion-cat.webp 1586w',
      sizes: '(max-width: 600px) calc(100vw - 36px), (max-width: 850px) calc(50vw - 36px), (max-width: 1100px) calc(50vw - 44px), (max-width: 1612px) calc(50vw - 178px), 628px',
      alt: '따뜻한 햇살이 드는 실내 창가에 앉은 고양이의 AI 생성 브랜드 이미지' }
  },
  /* Original AI brand imagery, never actual clinic patients or proof of care availability.
     Keep native/960/640 variants together in the flat root folder. */
  exoticImages: {
    rabbit: {
      src: 'exotic-rabbit.webp', width: 1752, height: 897, objectPosition: '75% center',
      srcset: 'exotic-rabbit-640.webp 640w, exotic-rabbit-960.webp 960w, exotic-rabbit.webp 1752w',
      alt: '크림빛 배경 오른쪽에 앉아 있는 토끼의 AI 생성 브랜드 이미지',
      label: '토끼·소형포유류',
      description: '종마다 먹이와 생활 환경이 달라요. 정확한 동물종과 평소 식습관을 알려 주세요.'
    },
    parrot: {
      src: 'exotic-parrot.webp', width: 1672, height: 941, objectPosition: '35% center', objectFit: 'contain',
      srcset: 'exotic-parrot-640.webp 640w, exotic-parrot-960.webp 960w, exotic-parrot.webp 1672w',
      alt: '하늘빛 창가의 나뭇가지에 앉은 파란 앵무새의 AI 생성 브랜드 이미지',
      label: '조류',
      description: '새마다 생활 리듬과 먹이가 달라요. 정확한 종과 평소 먹이, 사육 환경을 알려 주세요.'
    },
    tortoise: {
      src: 'exotic-tortoise.webp', width: 1536, height: 1024, objectPosition: '50% center',
      srcset: 'exotic-tortoise-640.webp 640w, exotic-tortoise-960.webp 960w, exotic-tortoise.webp 1536w',
      alt: '햇살이 드는 초록 풀밭을 걷는 육지거북의 AI 생성 브랜드 이미지',
      label: '파충류',
      description: '종에 맞는 온도와 빛, 먹이가 중요해요. 정확한 종과 온·습도, 조명 환경을 알려 주세요.'
    }
  },
  /* Keep true until verified clinic details and imagery are ready. See README. */
  detailsPending: true
};
