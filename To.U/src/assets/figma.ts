/**
 * 피그마에서 내려받은 에셋 경로 모음 (public/figma/).
 * 파일명을 바꾸면 이 파일만 수정하면 됩니다.
 */
const path = (file: string) => `/figma/${file}`;

export const figma = {
  logoMask: path('logo-mask.png'),
  profile: path('home-profile.png'),
  iconPhotoBg: path('icon-photo-bg.svg'),
  iconPhoto: path('icon-photo.svg'),
  iconLinkBg: path('icon-link-bg.svg'),
  iconLink: path('icon-link.svg'),
  chevronRight: path('chevron-right.svg'),
  back: path('back.svg'),
  close: path('close.svg'),
  search: path('search.svg'),
  radioOff: path('radio-off.svg'),
  radioOn: path('radio-on.svg'),
  linkField: path('link-field.svg'),
  sparkle: path('sparkle.svg'),
  plus: path('plus.svg'),
  productSample: path('product-sample.png'),
  navHome: path('nav-home.svg'),
  navWishlist: path('nav-wishlist.svg'),
  navFriends: path('nav-friends.svg'),
  navCommunity: path('nav-community.svg'),
  avatarSohee: path('avatar-sohee.png'),
  avatarJeongin: path('avatar-jeongin.png'),
  avatarYujin: path('avatar-yujin.png'),
  avatarEunsu: path('avatar-eunsu.png'),
  avatarJimin: path('avatar-jimin.png'),
  avatarJiho: path('avatar-jiho.png'),
  tournamentYujinOngoing: path('tournament-yujin-ongoing.png'),
  tournamentYujinDone: path('tournament-yujin-done.png'),
  tournamentJiho: path('tournament-jiho.png'),
  tournamentJeongin: path('tournament-jeongin.png'),
} as const;
