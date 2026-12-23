import React from 'react';
import {
  HiOutlineShoppingBag, HiOutlineFilm, HiOutlineAcademicCap, HiOutlineGlobeAlt,
  HiOutlineBriefcase, HiOutlineTag, HiOutlineBuildingOffice, HiOutlineCurrencyDollar,
  HiOutlineComputerDesktop, HiOutlineHeart, HiOutlineHome, HiOutlineReceiptPercent,
} from 'react-icons/hi2';
import { MdOutlineFastfood, MdOutlineLocalHospital, MdOutlineDirectionsCar, MdOutlineReceiptLong } from 'react-icons/md';

const ICON_MAP = {
  utensils: MdOutlineFastfood, food: MdOutlineFastfood,
  'shopping-bag': HiOutlineShoppingBag, shopping: HiOutlineShoppingBag,
  car: MdOutlineDirectionsCar, transportation: MdOutlineDirectionsCar, transport: MdOutlineDirectionsCar,
  'file-text': MdOutlineReceiptLong, bills: MdOutlineReceiptLong,
  film: HiOutlineFilm, entertainment: HiOutlineFilm,
  activity: MdOutlineLocalHospital, healthcare: MdOutlineLocalHospital, health: MdOutlineLocalHospital,
  'book-open': HiOutlineAcademicCap, education: HiOutlineAcademicCap,
  'map-pin': HiOutlineGlobeAlt, travel: HiOutlineGlobeAlt,
  briefcase: HiOutlineBriefcase, salary: HiOutlineBriefcase,
  laptop: HiOutlineComputerDesktop, freelance: HiOutlineComputerDesktop,
  'trending-up': HiOutlineReceiptPercent, business: HiOutlineBuildingOffice,
  'dollar-sign': HiOutlineCurrencyDollar, investment: HiOutlineCurrencyDollar,
  heart: HiOutlineHeart, home: HiOutlineHome, tag: HiOutlineTag,
};

export const CategoryIcon = ({ icon, className = 'w-5 h-5' }) => {
  const Icon = ICON_MAP[(icon || 'tag').toLowerCase().trim()] || HiOutlineTag;
  return <Icon className={className} />;
};

export default CategoryIcon;
