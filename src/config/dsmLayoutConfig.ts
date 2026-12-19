import { SidebarPlacementMode } from '../types';

export const VNA_ASSETS = {
  // Logos & Brand Identity
  VNA_FULL_LOGO: 'https://www.vietnamairlines.com/content/dam/vna/logos/vna-logo.svg',
  VNA_COLLAPSED_LOGO: 'https://www.vietnamairlines.com/content/dam/vna/logos/logo-vna-collapsed.png',
  LOTUSMILES_LOGO: 'https://www.vietnamairlines.com/content/dam/vna/logos/lotusmiles-logo.png',
  BSV_CARDS_IMG:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/card-bsv.png',
  NEO_AVATAR:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/vietnam-airlines-virtual-assistant/NEO%20Avatar.png',
  VN_FLAG: 'https://www.vietnamairlines.com/content/dam/vna/icons/languagenav/vn.svg',
  EXPERIENCE_BAR_LOGO_MARK:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/logo_mark.svg',
  EXPERIENCE_BAR_LOGO_TEXT:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/logo_text.svg',

  // Sidebar Icons
  ICON_KHAM_PHA:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/kham-pha.svg',
  ICON_MUA_VE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/mua-ve.svg',
  ICON_DICH_VU:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/device-message-white.svg',
  ICON_HANH_TRINH:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/hanh-trinh.svg',
  ICON_TRAI_NGHIEM:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/dich-vu.svg',
  ICON_LOTUSMILES:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/lotus-mile.svg',
  ICON_TRO_GIUP:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/tro-giup.svg',
  ARROW_LEFT:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/arrow-left.svg',
  CLOSE_BLACK:
    'https://www.vietnamairlines.com/content/dam/vna/icons/close-black.svg',
  USER_AVATAR:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/header-left/User.png',
  WELCOME_NIGHT:
    'https://www.vietnamairlines.com/content/dam/vna/icons/Night.png',
  ECONOMY_NEXT_BTN:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/economy_next_btn.svg',
  MUTE_ICON:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/mute.svg',
  PLAY_VIDEO_ICON:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/playVideo.svg',
  CART_SOLID_ICON:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/cart-shopping-solid-full.svg',

  // Booking Form Icons
  PLANE_UP: 'https://www.vietnamairlines.com/content/dam/vna/icons/booking-form-icon/plane_up.svg',
  TRANS_ARROW:
    'https://www.vietnamairlines.com/content/dam/vna/icons/booking-form-icon/trans-arrow.svg',
  PLANE_DOWN:
    'https://www.vietnamairlines.com/content/dam/vna/icons/booking-form-icon/plane_down.svg',
  CALENDAR_ICON:
    'https://www.vietnamairlines.com/content/dam/vna/icons/booking-form-icon/calendar.svg',

  // Ancillary Icons (5-icon strip)
  ANC_BAGGAGE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/navigationpanel/bag-2.svg',
  ANC_UPGRADE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/navigationpanel/Seat%20Upgrade.svg',
  ANC_SHOPPING:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/navigationpanel/shopping-bag.svg',
  ANC_INSURANCE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/navigationpanel/heart-tick.png',
  ANC_OTHER:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/header/navigationpanel/menu.png',

  // 5 Official Desktop Hero Banners
  HERO_1:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/Herobanner/Desktop/RQ414-2150X1135_Banner-Sinh-Nha%CC%A3%CC%82t-Website.jpg',
  HERO_2:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/Herobanner/Desktop/RQ428-2150X1135_SG-CM.jpg',
  HERO_3:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/Herobanner/Desktop/RQ331-Hero-web.jpg',
  HERO_4:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/Herobanner/Desktop/RQ400-2150x1135.jpg',
  HERO_5:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/Herobanner/Desktop/Desktop_Newsafezone_To%CC%82%CC%89ng-ho%CC%9B%CC%A3p-u%CC%9Bu-%C4%91a%CC%83i-%C4%91o%CC%82%CC%81i-ta%CC%81c-2.jpg',

  // Experience & Heritage Photos
  EXP_CHECKIN_ONLINE:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Check-in/Overview/Lamthutuc_online_Thumb.jpg',
  EXP_CHECKIN_KIOSK:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Check-in/Page/Lamthutuc_Kios.jpg',
  EXP_CHECKIN_AIRPORT:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Check-in/Overview/Lamthutuc_taisanbay_Thumb.jpg',
  EXP_BAGGAGE_CALC:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Images/VNANew/BaggageLookup/Tracuuhanhly_313x218.jpg',
  EXP_BAGGAGE_HAND:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Baggage/Page/hanhly_xachtay.jpg',
  EXP_BAGGAGE_CHECKED:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Baggage/Page/hanhly_kygui_miencuoc.jpg',
  EXP_AIRPORT_GUIDE:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Airport-Transit/Page/airport_thongtin_sanbay.jpg',
  EXP_AIRPORT_MAP:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Airport-Transit/Overview/airport_Bando_sanbay_Thumb.jpg',
  EXP_GUIDE_ID:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Travel-guide/Overview/TravelGuide_Giaytotuythan_Thumb.jpg',
  EXP_GUIDE_VISA:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Travel%20Information/Travel-guide/Page/TravelGuide_Visa.jpg',
  HERITAGE_KINH_BAC:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/additional-services/VIE.jpg',

  // LotuSociety Official Card & Detail Images
  LOTUSOCIATES_IMG:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/ContentImage/Lotusmiles/299208-px.jpg',
  LOTUSTUDENTS_IMG:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/ContentImage/Lotusmiles/299x208px-2.jpg',
  LOTUSYOUTH_IMG:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/LotusYouth%20384x216.jpg',

  // Footer Official Badges
  AWARD_WTA:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/world-travel-awards-mobile.png',
  AWARD_CAPA:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/2018-aviation-awards.png',
  AWARD_TRIPADVISOR:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/trip-advisor.svg',
  AWARD_SKYTRAX:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/4-star-airline-skypax.png',
  FOOTER_GROUP_LOGOS:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/logo.png',
  FOOTER_SKYTEAM:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/skyteam-logo.png',
  FOOTER_APP_DOWNLOAD:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/app-download-container-vi.png',
  FOOTER_BCT_1:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/payment-method-icon.png',
  FOOTER_BCT_2:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/payment-method-icon-1.png',
  FOOTER_PCI:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/payment-method-icon-2.png',
  SOCIAL_YOUTUBE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/youtube.svg',
  SOCIAL_INSTAGRAM:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/intagram.svg',
  SOCIAL_FACEBOOK:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/facebook.svg',
  SOCIAL_TIKTOK:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/tiktok.svg',
  SOCIAL_ZALO:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/zalo.svg',
  SOCIAL_X:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/footer/x-social.svg',

  // Lotusmiles My Account & LotuSociety Official Assets
  LM_NAV_BANNER:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile_navigationpanel_V1.jpg',
  CARD_R_BG:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/card-R-background.png',
  ICON_COPY_WHITE:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/icon_copy_white.svg',
  CARD_SILVER:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/card-silver.png',
  CARD_TITAN:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/card-titan.png',
  CARD_GOLD:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/card-gold.png',
  CARD_PLAT:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/card-plat.png',
  CARD_MM:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/card-mm.png',
  COIN_ICON:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/coin.png',
  BENEFIT_FLIGHT:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile-functional/dashboard/ve-may-bay1.svg',
  BENEFIT_BAG:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile-functional/dashboard/hanh-ly1.svg',
  BENEFIT_FAMILY:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile-functional/dashboard/tang-dam1.svg',
  ACHIEVE_MEDAL:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile-functional/dashboard/huy-chuong.svg',
  ACHIEVE_LOTUS_BG:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/personal-achieve-lotus.svg',
  SHARE_ICON:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/share.svg',
  PROMO_CONNECT:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile-functional/dashboard/ketnoihoivien.png',
  PROMO_FAMILY:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile-functional/dashboard/taikhoangiading.png',
  PROMO_FRIDAY:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/lotusmile-functional/dashboard/fridaysmiles.png',
  FEEDBACK_1_GRAY:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/1-star-gray.png',
  FEEDBACK_2_GRAY:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/2-star-gray.png',
  FEEDBACK_3_GRAY:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/3-star-gray.png',
  FEEDBACK_4_GRAY:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/4-star-gray.png',
  FEEDBACK_5_GRAY:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/5-star-gray.png',
  FEEDBACK_1_COLOR:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/1-star.png',
  FEEDBACK_2_COLOR:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/2-star.png',
  FEEDBACK_3_COLOR:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/3-star.png',
  FEEDBACK_4_COLOR:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/4-star.png',
  FEEDBACK_5_COLOR:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/feedback-form/5-star.png',
  LOGO_LOTUSOCIETY:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/local/viet-nam/images/lotusociates/lotusociety/logo_lotusociety.png',
  LS_ICON_PEOPLE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/local/viet-nam/images/lotusociates/lotusociety/people.png',
  LS_ICON_AIRPLANE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/local/viet-nam/images/lotusociates/lotusociety/airplane.png',
  LS_ICON_CLOCK:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/local/viet-nam/images/lotusociates/lotusociety/clock.png',
  LS_ICON_EDIT:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/local/viet-nam/images/lotusociates/lotusociety/edit-profile.png',

  // Booking Engine & LotuSociety Portal Assets
  PORTAL_LOGO: 'https://lotusociety.vietnamairlines.com/images/vna-logo.svg',
  PORTAL_BG_SUNSET:
    'https://lotusociety.vietnamairlines.com/static/media/background.f5adba33.png',
  BOOKING_SKY_BG: 'https://lotusociety.vietnamairlines.com/images/default_bg.jpg',
  AIRLINE_VN_LOTUS: 'https://lotusociety.vietnamairlines.com/images/airlines/VN.png',
  BOOKING_LOADING_IMG: 'https://lotusociety.vietnamairlines.com/images/loading.png',
  FARE_ICON_CHANGE: 'https://lotusociety.vietnamairlines.com/images/fare-rule/change.svg',
  FARE_ICON_REFUND: 'https://lotusociety.vietnamairlines.com/images/fare-rule/refund.svg',
  FARE_ICON_CHECKBAG: 'https://lotusociety.vietnamairlines.com/images/fare-rule/checkbag.svg',
  FARE_ICON_HANDBAG: 'https://lotusociety.vietnamairlines.com/images/fare-rule/handbag.svg',
  FARE_ICON_MILES: 'https://lotusociety.vietnamairlines.com/images/fare-rule/miles.svg',
  CABIN_EXP_SEAT:
    'https://lotusociety.vietnamairlines.com/live/fare-rule/upload-images//2025/12/16/croppedf6219a96-5a2d-41d9-bb7a-582f7239aea2_20251216T115543.jpg',
  CABIN_EXP_IFE:
    'https://lotusociety.vietnamairlines.com/live/fare-rule/upload-images//2025/12/16/cropped5b71cafa-9fbd-4376-84eb-4e0ee171837d_20251216T115543.jpg',
  CABIN_EXP_MEAL:
    'https://lotusociety.vietnamairlines.com/live/fare-rule/upload-images//2025/12/16/cropped52019017-0b01-4742-82e9-fd5c82ab785e_20251216T115543.jpg',
  PORTAL_SC_DEP:
    'https://lotusociety.vietnamairlines.com/images/searchConditions/departure.svg',
  PORTAL_SC_ARR:
    'https://lotusociety.vietnamairlines.com/images/searchConditions/arrival.svg',
  PORTAL_SC_CAL:
    'https://lotusociety.vietnamairlines.com/images/searchConditions/calendar.svg',
  PORTAL_SC_PROFILE:
    'https://lotusociety.vietnamairlines.com/images/searchConditions/profile.svg',
  PORTAL_SC_MEDAL:
    'https://lotusociety.vietnamairlines.com/images/searchConditions/medal-star.svg',
  PORTAL_SC_GIFT:
    'https://lotusociety.vietnamairlines.com/images/searchConditions/gift.svg',
  PORTAL_AWARD_1: 'https://lotusociety.vietnamairlines.com/images/img-logo-partner.png',
  PORTAL_AWARD_2: 'https://lotusociety.vietnamairlines.com/images/img-logo-partner-2.png',
  PORTAL_AWARD_3: 'https://lotusociety.vietnamairlines.com/images/img-logo-partner-3.png',
  PORTAL_SKYTEAM: 'https://lotusociety.vietnamairlines.com/images/skyteam-logo.png',
  PORTAL_FB: 'https://lotusociety.vietnamairlines.com/images/icon-facebook.png',
  PORTAL_YT: 'https://lotusociety.vietnamairlines.com/images/icon_youtube.png',
  PORTAL_IG: 'https://lotusociety.vietnamairlines.com/images/icon-instagram.png',

  // Official Card & Book-Tickets & Normal Booking Engine Assets
  CARD_REGISTER:
    'https://www.vietnamairlines.com/etc.clientlibs/vna/clientlibs/clientlib-site/resources/images/card-register.svg',
  BOOK_GUIDE_ONLINE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/638x444_huongdan-muave.jpg',
  BOOK_GUIDE_PAYMENT:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Buy%20Tickets%20and%20Other%20Products/How%20to/Overview/Huongdan_Thanhtoan_Thumb.jpg',
  BOOK_GUIDE_VAT:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/Files/VNANewPage-Images/Buy%20Tickets%20and%20Other%20Products/How%20to/Overview/Xuathoadon_Thumb.jpg',
  BOOK_GUIDE_HELP:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/Thong%20tin%20tro%20giup.png.jpg',
  BOOK_GUIDE_REFUND:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/mi%E1%BB%85n%20ph%C3%AD%20ho%C3%A0n%20v%C3%A9-1.png',
  NORMAL_BOOKING_LOGO:
    'https://booking.vietnamairlines.com/vn/statics/booking/content/1.0.440/assets/img/vn-logo.svg',
  NORMAL_BOOKING_SKYLINE_SGN:
    'https://booking.vietnamairlines.com/vn/statics/booking/content/1.0.440/assets/img/background/SGN/small.jpg',
  NORMAL_AIRLINE_VN:
    'https://booking.vietnamairlines.com/vn/statics/booking/content/1.0.440/assets/img/airlines/icon-VN.svg',
  NORMAL_AIRLINE_BL:
    'https://booking.vietnamairlines.com/vn/statics/booking/content/1.0.440/assets/img/airlines/icon-BL.svg',

  // Official Senior Citizen Offer Page Assets (vietnamairlines.com)
  SENIOR_HERO_IMG:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/trang-ng%C6%B0%E1%BB%9Di-cao-tu%E1%BB%95i/Gemini_Generated_Image_vzvl27vzvl27vzvl.png',
  SENIOR_DISCOUNT_IMG:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/trang-ng%C6%B0%E1%BB%9Di-cao-tu%E1%BB%95i/viber_image_2026-04-15_16-56-53-448.jpg',
  SENIOR_CABIN_BIZ:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/in-flight-service-center/m31.png',
  SENIOR_CABIN_PE:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/trang-ng%C6%B0%E1%BB%9Di-cao-tu%E1%BB%95i/h%E1%BA%A1ng%20PT%20%C4%91%E1%BA%B7c%20bi%E1%BB%87t-%20copy.png',
  SENIOR_CABIN_ECO:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/content-page/trang-ng%C6%B0%E1%BB%9Di-cao-tu%E1%BB%95i/Hang%20pho%20thongTi%E1%BB%87n%20nghi%20gh%E1%BA%BF%20ng%E1%BB%93i1.png',
  SENIOR_LM_FAMILY:
    'https://www.vietnamairlines.com/content/dam/vna/vna-assets/global/images/templates/family-account/t%C3%A0i-kho%E1%BA%A3n-gia-%C4%91%C3%ACnh/01cb866cdb651a7dd9113193f5484bd52dadc749.jpg',
  SENIOR_LM_LOUNGE:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/ContentImage/trai-nghiem-bay/Hang%20thuong%20giaPho%CC%80ng%20kha%CC%81ch%20bo%CC%82ng%20sen-min.png',
  SENIOR_LM_UPGRADE:
    'https://www.vietnamairlines.com/content/dam/legacy-site-assets/ContentImage/About%20Us/Gia%20h%E1%BA%A1n%20v%C3%A0%20n%C3%A2mg%20h%E1%BA%A1ng_638x444.jpg',
} as const;

const VNA_SUPPORTED_SKYLINE_CODES = new Set([
  'HAN',
  'SGN',
  'DAD',
  'PQC',
  'CXR',
  'DLI',
  'HUI',
  'HPH',
  'VCA',
  'NRT',
  'ICN',
  'SIN',
  'BKK',
  'SYD',
]);

export function getVnaDestinationImageUrl(
  code: string,
  size: 'small' | 'large' = 'large'
): string {
  const safeCode = VNA_SUPPORTED_SKYLINE_CODES.has(code?.toUpperCase())
    ? code.toUpperCase()
    : 'SGN';
  return `https://booking.vietnamairlines.com/vn/statics/booking/content/1.0.440/assets/img/background/${safeCode}/${size}.jpg`;
}

export const VNA_HERO_SLIDES = [
  {
    id: '01',
    eyebrow: 'ĐẠI TIỆC SINH NHẬT',
    title: 'NGÀN QUÀ HẤP DẪN',
    cta: 'Khám phá ngay',
    to: '/lotusociety',
    imageUrl: VNA_ASSETS.HERO_1,
  },
  {
    id: '02',
    eyebrow: 'Bay thẳng Tp. Hồ Chí Minh - Cà Mau',
    title: 'Chỉ từ 850.000 VND/chặng',
    cta: 'Xem ngay',
    to: '/booking/availability/0',
    imageUrl: VNA_ASSETS.HERO_2,
  },
  {
    id: '03',
    eyebrow: 'Giá vé ưu đãi - Vạn dặm sum vầy',
    title: 'Tết Đinh Mùi 2027',
    cta: 'Xem ngay',
    to: '/booking/availability/0',
    imageUrl: VNA_ASSETS.HERO_3,
  },
  {
    id: '04',
    eyebrow: 'BAY THẲNG ĐÀ NẴNG - SINGAPORE',
    title: 'BAY THÊM VUI, ƯU ĐÃI THÊM HỜI',
    cta: 'Khám phá ngay',
    to: '/lotusociety/lotustudents',
    imageUrl: VNA_ASSETS.HERO_4,
  },
  {
    id: '05',
    eyebrow: 'Ưu đãi tổng hợp',
    title: 'Deal hời khám phá muôn nơi',
    cta: 'Khám phá ngay',
    to: '/lotusociety',
    imageUrl: VNA_ASSETS.HERO_5,
  },
] as const;

export type HomepageSectionId =
  | 'ancillary_strip'
  | 'flash_news'
  | 'popular_flights'
  | 'lotusociety_spotlight'
  | 'experience_showcase'
  | 'brand_story'
  | 'heritage_banner'
  | 'enewsletter';

export type DsmPresetId =
  | 'VNA_CURRENT'
  | 'DSM_OPTIMIZED_NEW'
  | 'DSM_OPTIMIZED_V2'
  | 'DSM_PROPOSAL_A'
  | 'DSM_PROPOSAL_B'
  | 'CUSTOM';

export interface DsmPlacements {
  lotuSocietyInSidebar: boolean;
  sidebarPlacementMode: SidebarPlacementMode;
  lotuSocietyAsBookingTab: boolean;
  lotuSocietyInlineToggle: boolean;
  bookingAlwaysExpanded: boolean;
  showTopPromoStrip: boolean;
  showHeroValueBanner: boolean;
  enableQuickReserveRegister: boolean;
  showNotificationCenter: boolean;
  enableSmartSessionRecovery: boolean;
  enableClientImageCheck: boolean;
  enableUnifiedDualPrice: boolean;
  enableInlinePassengerVerify: boolean;
  enableConditionalPnrHold: boolean;
}

export interface HomepageSectionConfig {
  id: HomepageSectionId;
  label: string;
  enabled: boolean;
}

export interface DsmLayoutState {
  activePreset: DsmPresetId;
  sidebarCollapsed: boolean;
  placements: DsmPlacements;
  homepageSections: HomepageSectionConfig[];
}

export const DSM_PRESETS: Record<Exclude<DsmPresetId, 'CUSTOM'>, DsmLayoutState> = {
  VNA_CURRENT: {
    activePreset: 'VNA_CURRENT',
    sidebarCollapsed: false,
    placements: {
      lotuSocietyInSidebar: false,
      sidebarPlacementMode: 'HIDDEN_L3',
      lotuSocietyAsBookingTab: false,
      lotuSocietyInlineToggle: false,
      bookingAlwaysExpanded: false,
      showTopPromoStrip: false,
      showHeroValueBanner: false,
      enableQuickReserveRegister: false,
      showNotificationCenter: false,
      enableSmartSessionRecovery: false,
      enableClientImageCheck: false,
      enableUnifiedDualPrice: false,
      enableInlinePassengerVerify: false,
      enableConditionalPnrHold: false,
    },
    homepageSections: [
      { id: 'ancillary_strip', label: 'Dải 5 icon Dịch vụ bổ trợ', enabled: true },
      { id: 'flash_news', label: 'Thanh Tin nhanh', enabled: true },
      { id: 'popular_flights', label: 'Các Chuyến Bay Được Ưa Thích Nhất', enabled: true },
      { id: 'lotusociety_spotlight', label: 'Khối Spotlight LotuSociety & 60+', enabled: false },
      { id: 'experience_showcase', label: 'Trọn vẹn trải nghiệm', enabled: true },
      { id: 'brand_story', label: 'Lan tỏa bản sắc Việt', enabled: true },
      { id: 'heritage_banner', label: 'Banner Dòng chảy Di sản Kinh Bắc', enabled: true },
      { id: 'enewsletter', label: 'Đăng ký E-Newsletter', enabled: true },
    ],
  },
  DSM_OPTIMIZED_NEW: {
    activePreset: 'DSM_OPTIMIZED_NEW',
    sidebarCollapsed: false,
    placements: {
      lotuSocietyInSidebar: false,
      sidebarPlacementMode: 'LOTUSMILES_SUBMENU',
      lotuSocietyAsBookingTab: false,
      lotuSocietyInlineToggle: true,
      bookingAlwaysExpanded: true,
      showTopPromoStrip: false,
      showHeroValueBanner: false,
      enableQuickReserveRegister: true,
      showNotificationCenter: true,
      enableSmartSessionRecovery: true,
      enableClientImageCheck: true,
      enableUnifiedDualPrice: false,
      enableInlinePassengerVerify: false,
      enableConditionalPnrHold: false,
    },
    homepageSections: [
      { id: 'ancillary_strip', label: 'Dải 5 icon Dịch vụ bổ trợ', enabled: true },
      { id: 'lotusociety_spotlight', label: 'Khối Spotlight LotuSociety & 60+', enabled: false },
      { id: 'flash_news', label: 'Thanh Tin nhanh', enabled: true },
      { id: 'popular_flights', label: 'Các Chuyến Bay Được Ưa Thích Nhất', enabled: true },
      { id: 'experience_showcase', label: 'Trọn vẹn trải nghiệm', enabled: true },
      { id: 'brand_story', label: 'Lan tỏa bản sắc Việt', enabled: true },
      { id: 'heritage_banner', label: 'Banner Dòng chảy Di sản Kinh Bắc', enabled: true },
      { id: 'enewsletter', label: 'Đăng ký E-Newsletter', enabled: true },
    ],
  },
  DSM_OPTIMIZED_V2: {
    activePreset: 'DSM_OPTIMIZED_V2',
    sidebarCollapsed: false,
    placements: {
      lotuSocietyInSidebar: false,
      sidebarPlacementMode: 'LOTUSMILES_SUBMENU',
      lotuSocietyAsBookingTab: false,
      lotuSocietyInlineToggle: true,
      bookingAlwaysExpanded: true,
      showTopPromoStrip: false,
      showHeroValueBanner: false,
      enableQuickReserveRegister: true,
      showNotificationCenter: true,
      enableSmartSessionRecovery: true,
      enableClientImageCheck: true,
      enableUnifiedDualPrice: true,
      enableInlinePassengerVerify: true,
      enableConditionalPnrHold: true,
    },
    homepageSections: [
      { id: 'ancillary_strip', label: 'Dải 5 icon Dịch vụ bổ trợ', enabled: true },
      { id: 'lotusociety_spotlight', label: 'Khối Spotlight LotuSociety & 60+', enabled: false },
      { id: 'flash_news', label: 'Thanh Tin nhanh', enabled: true },
      { id: 'popular_flights', label: 'Các Chuyến Bay Được Ưa Thích Nhất', enabled: true },
      { id: 'experience_showcase', label: 'Trọn vẹn trải nghiệm', enabled: true },
      { id: 'brand_story', label: 'Lan tỏa bản sắc Việt', enabled: true },
      { id: 'heritage_banner', label: 'Banner Dòng chảy Di sản Kinh Bắc', enabled: true },
      { id: 'enewsletter', label: 'Đăng ký E-Newsletter', enabled: true },
    ],
  },
  DSM_PROPOSAL_A: {
    activePreset: 'DSM_PROPOSAL_A',
    sidebarCollapsed: false,
    placements: {
      lotuSocietyInSidebar: false,
      sidebarPlacementMode: 'LOTUSMILES_SUBMENU',
      lotuSocietyAsBookingTab: false,
      lotuSocietyInlineToggle: true,
      bookingAlwaysExpanded: true,
      showTopPromoStrip: false,
      showHeroValueBanner: false,
      enableQuickReserveRegister: false,
      showNotificationCenter: false,
      enableSmartSessionRecovery: false,
      enableClientImageCheck: false,
      enableUnifiedDualPrice: false,
      enableInlinePassengerVerify: false,
      enableConditionalPnrHold: false,
    },
    homepageSections: [
      { id: 'ancillary_strip', label: 'Dải 5 icon Dịch vụ bổ trợ', enabled: true },
      { id: 'lotusociety_spotlight', label: 'Khối Spotlight LotuSociety & 60+', enabled: false },
      { id: 'flash_news', label: 'Thanh Tin nhanh', enabled: true },
      { id: 'popular_flights', label: 'Các Chuyến Bay Được Ưa Thích Nhất', enabled: true },
      { id: 'experience_showcase', label: 'Trọn vẹn trải nghiệm', enabled: true },
      { id: 'brand_story', label: 'Lan tỏa bản sắc Việt', enabled: true },
      { id: 'heritage_banner', label: 'Banner Dòng chảy Di sản Kinh Bắc', enabled: true },
      { id: 'enewsletter', label: 'Đăng ký E-Newsletter', enabled: true },
    ],
  },
  DSM_PROPOSAL_B: {
    activePreset: 'DSM_PROPOSAL_B',
    sidebarCollapsed: false,
    placements: {
      lotuSocietyInSidebar: true,
      sidebarPlacementMode: 'BELOW_LOTUSMILES',
      lotuSocietyAsBookingTab: true,
      lotuSocietyInlineToggle: true,
      bookingAlwaysExpanded: true,
      showTopPromoStrip: true,
      showHeroValueBanner: true,
      enableQuickReserveRegister: true,
      showNotificationCenter: true,
      enableSmartSessionRecovery: true,
      enableClientImageCheck: true,
      enableUnifiedDualPrice: false,
      enableInlinePassengerVerify: false,
      enableConditionalPnrHold: false,
    },
    homepageSections: [
      { id: 'lotusociety_spotlight', label: 'Khối Spotlight LotuSociety & 60+', enabled: true },
      { id: 'ancillary_strip', label: 'Dải 5 icon Dịch vụ bổ trợ', enabled: true },
      { id: 'flash_news', label: 'Thanh Tin nhanh', enabled: true },
      { id: 'popular_flights', label: 'Các Chuyến Bay Được Ưa Thích Nhất', enabled: true },
      { id: 'experience_showcase', label: 'Trọn vẹn trải nghiệm', enabled: true },
      { id: 'brand_story', label: 'Lan tỏa bản sắc Việt', enabled: true },
      { id: 'heritage_banner', label: 'Banner Dòng chảy Di sản Kinh Bắc', enabled: true },
      { id: 'enewsletter', label: 'Đăng ký E-Newsletter', enabled: true },
    ],
  },
};
