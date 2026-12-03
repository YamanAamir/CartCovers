// Utility to preload all website images into browser cache so they don't stutter/pop in front of the user

// Brand assets
import clubCarLogo from '../assets/ClubCar-logo.webp';
import ezgoLogo from '../assets/Ezgo-logo.webp';
import yamahaLogo from '../assets/yamaha-logo.webp';
import evolutionLogo from '../assets/evolution-logo.svg';
import iconLogo from '../assets/icon-logo.svg';
import cart1 from '../assets/cart1.webp';
import cart2 from '../assets/cart2.webp';
import cart3 from '../assets/cart3.webp';
import cart4 from '../assets/cart4.webp';
import cart5 from '../assets/cart5.webp';
import cart6 from '../assets/cart6.jpg';
import golfCart1 from '../assets/golf-cart1.webp';
import golfCart2 from '../assets/golf-cart2.webp';
import golfCart3 from '../assets/golf-cart3.webp';
import golfCart4 from '../assets/golf-cart4.webp';
import golfCart5 from '../assets/golf-cart5.webp';
import frontPageBg from '../assets/frontPageBg.webp';
import mainPageBgImg from '../assets/mainPageBgImg.webp';
import mainPageBgImgMob from '../assets/mainPageBgImgMob.webp';
import brandPageBgImage from '../assets/brandPageBgImage.webp';
import bottomLeftEffect from '../assets/bottomLeftEffect.svg';

// Main UI assets
import mainLogo from '../assets/mainLogo.webp';
import mainLogoOld from '../assets/mainLogoOld.webp';
import cartCoversIcon from '../assets/Icon.webp';
import cart01 from '../assets/cart01.webp';
import iframeDummyImg from '../assets/iframeDummyImg.webp';
import golfCourseBg from '../assets/golf-course-bg.jpg';
import cartIcon from '../assets/cartIcon.webp';
import envWhite from '../assets/EnvWhite.webp';
import studioWhite from '../assets/StudioWhite.webp';
import checkoutImg1 from '../assets/checkoutImg1.webp';
import checkoutImg2 from '../assets/checkoutImg2.webp';

// Enclosure assets
import cartEnclosure from '../assets/cart-enclosure.jpg';
import clubCarEnclosure from '../assets/ClubCar-enclosure.webp';
import ezgoEnclosure from '../assets/ezgo-enclosure.webp';
import libertyEnclosure from '../assets/liberty-enclosure.jpg';
import yamahaEnclosure from '../assets/yamaha-enclosure.webp';

// Category overlays & upgrades
import cartColorsPreview from '../assets/Cart_Colors.jpg';
import enclosuresPreview from '../assets/Enclosures.jpg';
import enclosureColorsPreview from '../assets/Enclosure_Colors.jpg';
import cartCover from '../assets/cart_cover.jpg';
import tireCover from '../assets/tire_cover.jpg';
import wheelAndTires from '../assets/wheel_and_tires.webp';
import xCompXt from '../assets/x_comp_xt.png';
import xCompAt from '../assets/x_comp_at.png';
import xCompHt from '../assets/x_comp_ht.png';
import gladiatorAp from '../assets/gladiator_ap.png';
import seats from '../assets/Seats.webp';
import audio from '../assets/Audio.webp';
import lithiumBatteries from '../assets/lithium_batteries.webp';
import liftKit from '../assets/Lift_Kit.webp';
import acKits from '../assets/AC_Kits.webp';
import bodyKits from '../assets/Body_kits.webp';
import cables from '../assets/Cables.webp';
import chargers from '../assets/Chargers.webp';

// Enclosure patterns
import decorativePlaid from '../assets/TrueTimber_Camo/webp/decorative_plaid_style_background_design_2809.webp';
import midnightPattern from '../assets/TrueTimber_Camo/webp/MIDNIGHT_Pattern.webp';
import riftPattern from '../assets/TrueTimber_Camo/webp/Rift_Pattern.webp';
import strataPattern from '../assets/TrueTimber_Camo/webp/Strata_Pattern.webp';

// Tab icons
import tab03 from '../assets/tab03.webp';
import tab04 from '../assets/tab04.webp';
import tabCartColor from '../assets/tab_cart_color.svg';
import tabEnclosures from '../assets/tab_enclosures.svg';
import tabEncloColor from '../assets/tab_enclo_color.svg';
import tabWheels from '../assets/tab_wheels.svg';
import tabSeats from '../assets/tab_seats.svg';
import tabAudio from '../assets/tab_audio.svg';
import tabLithium from '../assets/tab_lithium.svg';
import tabLiftKit from '../assets/tab_lift_kit.svg';
import tabAcKit from '../assets/tab_ac_kit.svg';
import tabBodyKit from '../assets/tab_body_kit.svg';
import tabCables from '../assets/tab_cables.svg';
import tabChargers from '../assets/tab_chargers.svg';

export const ALL_PRELOAD_IMAGES: string[] = [
  // Landing Page & Hero
  mainPageBgImg,
  mainPageBgImgMob,
  brandPageBgImage,
  bottomLeftEffect,

  // Brand selection & Hero
  clubCarLogo,
  ezgoLogo,
  yamahaLogo,
  evolutionLogo,
  iconLogo,
  cart1,
  cart2,
  cart3,
  cart4,
  cart5,
  cart6,
  golfCart1,
  golfCart2,
  golfCart3,
  golfCart4,
  golfCart5,
  frontPageBg,

  // Main UI
  mainLogo,
  mainLogoOld,
  cartCoversIcon,
  cart01,
  iframeDummyImg,
  golfCourseBg,
  cartIcon,
  envWhite,
  studioWhite,
  checkoutImg1,
  checkoutImg2,

  // Enclosures
  cartEnclosure,
  clubCarEnclosure,
  ezgoEnclosure,
  libertyEnclosure,
  yamahaEnclosure,

  // Categories & Upgrades
  cartColorsPreview,
  enclosuresPreview,
  enclosureColorsPreview,
  cartCover,
  tireCover,
  wheelAndTires,
  xCompXt,
  xCompAt,
  xCompHt,
  gladiatorAp,
  seats,
  audio,
  lithiumBatteries,
  liftKit,
  acKits,
  bodyKits,
  cables,
  chargers,

  // Camo patterns
  decorativePlaid,
  midnightPattern,
  riftPattern,
  strataPattern,

  // Tab icons
  tab03,
  tab04,
  tabCartColor,
  tabEnclosures,
  tabEncloColor,
  tabWheels,
  tabSeats,
  tabAudio,
  tabLithium,
  tabLiftKit,
  tabAcKit,
  tabBodyKit,
  tabCables,
  tabChargers,
];

let hasPreloaded = false;

/**
 * Preloads all application images into browser cache.
 * Returns a Promise that resolves when all images have either loaded or errored.
 */
export function preloadAllImages(): Promise<void[]> {
  if (typeof window === 'undefined') return Promise.resolve([]);
  if (hasPreloaded) return Promise.resolve([]);
  hasPreloaded = true;

  const promises = ALL_PRELOAD_IMAGES.map((src) => {
    return new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = src;
    });
  });

  return Promise.all(promises);
}
