/* Only publish verified clinic information. Empty values keep contact actions unavailable.
   Replace exterior.svg/interior.svg with licensed clinic photos, update imageAlt and isIllustration. */
window.JIGU_CONFIG = {
  title: '지구별 동물병원',
  contact: { phone: '', address: '', directions: '', kakaoUrl: '', naverUrl: '', mapUrl: '' },
  social: { youtubeUrl: '', blogUrl: '', instagramUrl: '' },
  images: {
    exterior: { src: 'exterior.svg', alt: '지구별 동물병원 외관을 상상해 그린 건축 일러스트', isIllustration: true },
    interior: { src: 'interior.svg', alt: '식물과 따뜻한 채광이 있는 대기 공간 콘셉트 일러스트', isIllustration: true }
  },
  /* Keep true until verified clinic details and imagery are ready. See README. */
  detailsPending: true
};
