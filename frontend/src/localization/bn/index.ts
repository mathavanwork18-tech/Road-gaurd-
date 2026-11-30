import { en } from '../en/index';

export const bn: typeof en = {
  ...en,
  app_name: 'রোডগার্ড ইন্ডিয়া',
  tagline: 'সড়ক নিরাপত্তা ও দুর্ঘটনা প্রতিরোধ',
  mission: 'নাগরিকদের রিপোর্ট, বিপদের সতর্কতা এবং পুলিশ পর্যালোচনার মাধ্যমে সড়ক দুর্ঘটনা প্রতিরোধে সহায়তা করুন।',

  splash: {
    ...en.splash,
    tagline: 'সড়ক নিরাপত্তা ও দুর্ঘটনা প্রতিরোধ',
    initializing: 'রোডগার্ড প্ল্যাটফর্ম শুরু হচ্ছে...',
    tap_to_skip: 'চালিয়ে যেতে যেকোনো জায়গায় স্পর্শ করুন',
  },

  welcome: {
    ...en.welcome,
    live_demo_badge: 'লাইভ ডেমো',
    headline: 'ভারতের জন্য নাগরিক-চালিত সড়ক নিরাপত্তা',
    subheadline: 'ট্র্যাফিক লঙ্ঘন রিপোর্ট করুন, বিপজ্জনক রাস্তার অবস্থা চিহ্নিত করুন এবং পুলিশ প্রশাসনকে সহায়তা করুন।',
    continue_public: 'নাগরিক হিসেবে প্রবেশ করুন',
    continue_police: 'পুলিশ / অফিসিয়াল লগইন',
    quick_demo_note: 'ডেমো মোড সক্রিয় — তাৎক্ষণিক অ্যাক্সেস',
  },

  nav: {
    ...en.nav,
    home: 'হোম',
    dashboard: 'ড্যাশবোর্ড',
    report_violation: 'নিয়ম লঙ্ঘন রিপোর্ট',
    report_hazard: 'বিপদ রিপোর্ট',
    my_reports: 'আমার রিপোর্ট',
    risk_map: 'ঝুঁকি মানচিত্র',
    community: 'বিপদ সতর্কতা',
    notifications: 'বিজ্ঞপ্তি',
    profile: 'প্রোফাইল ও সেটিংস',
    police_portal: 'পুলিশ পোর্টাল',
    report: 'রিপোর্ট',
    profile_short: 'প্রোফাইল',
    action_sheet_title: 'একটি রিপোর্ট তৈরি করুন',
    action_sheet_subtitle: 'আপনি যে ধরনের সমস্যা রিপোর্ট করতে চান তা নির্বাচন করুন',
    report_violation_card_title: 'ট্র্যাফিক লঙ্ঘন',
    report_hazard_card_title: 'সড়ক বিপদ',
  },

  dashboard: {
    ...en.dashboard,
    welcome_user: 'রোডগার্ড ইন্ডিয়ায় স্বাগতম',
    subtitle: 'নিরাপদ ভারতীয় সড়কের জন্য একসাথে কাজ করি',
    quick_actions: 'দ্রুত পদক্ষেপ',
    stat_violations: 'ট্র্যাফিক রিপোর্ট',
    stat_hazards: 'সড়ক বিপদ',
    stat_verified: 'যাচাইকৃত পদক্ষেপ',
    stat_hotspots: 'ঝুঁকিপূর্ণ স্থান',
  },

  risk_map: {
    ...en.risk_map,
    title: 'লাইভ সড়ক বিপদ মানচিত্র',
    subtitle: 'রিয়েল-টাইম বিপদ সতর্কতা এবং রাস্তার সমস্যা পর্যবেক্ষণ করুন',
  },

  profile: {
    ...en.profile,
    title: 'নাগরিক প্রোফাইল',
    language_title: 'ভাষা পছন্দ',
    language_sub: 'অ্যাপ প্রদর্শনের ভাষা নির্বাচন করুন',
  },
};
