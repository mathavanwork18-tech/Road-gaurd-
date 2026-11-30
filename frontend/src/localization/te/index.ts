import { en } from '../en/index';

export const te: typeof en = {
  ...en,
  app_name: 'రోడ్‌గార్డ్ ఇండియా',
  tagline: 'రహదారి భద్రత & ప్రమాదాల నివారణ',
  mission: 'పౌరుల నివేదికలు, ప్రమాదాల హెచ్చరికలు మరియు పోలీసు సమీక్ష ద్వారా రోడ్డు ప్రమాదాలను నివారించండి.',

  splash: {
    ...en.splash,
    tagline: 'రహదారి భద్రత & ప్రమాదాల నివారణ',
    initializing: 'రోడ్‌గార్డ్ ప్లాట్‌ఫారమ్ ప్రారంభించబడుతోంది...',
    tap_to_skip: 'కొనసాగించడానికి ఎక్కడైనా నొక్కండి',
  },

  welcome: {
    ...en.welcome,
    live_demo_badge: 'ప్రత్యక్ష డెమో',
    headline: 'భారతదేశం కోసం పౌర ఆధారిత రహదారి భద్రత',
    subheadline: 'ట్రాఫిక్ ఉల్లంఘనలను సురక్షితంగా నివేదించండి, రహదారి ప్రమాదాలను ఫ్లాగ్ చేయండి మరియు పోలీసు అధికారులకు సహాయం చేయండి.',
    continue_public: 'పౌర వినియోగదారుగా కొనసాగండి',
    continue_police: 'పోలీస్ / అధికారిక లాగిన్',
    quick_demo_note: 'డెమో మోడ్ యాక్టివ్‌గా ఉంది — తక్షణ యాక్సెస్ ప్రారంభించబడింది',
  },

  nav: {
    ...en.nav,
    home: 'హోమ్',
    dashboard: 'డాష్‌బోర్డ్',
    report_violation: 'ఉల్లంఘన నివేదిక',
    report_hazard: 'ప్రమాదం నివేదిక',
    my_reports: 'నా నివేదికలు',
    risk_map: 'ప్రమాద మ్యాప్',
    community: 'ప్రమాద హెచ్చరికలు',
    notifications: 'నోటిఫికేషన్‌లు',
    profile: 'ప్రొఫైల్ & సెట్టింగ్‌లు',
    police_portal: 'పోలీస్ పోర్టల్',
    report: 'నివేదిక',
    profile_short: 'ప్రొఫైల్',
    action_sheet_title: 'నివేదిక సృష్టించండి',
    action_sheet_subtitle: 'మీరు నివేదించాలనుకుంటున్న సమస్యను ఎంచుకోండి',
    report_violation_card_title: 'ట్రాఫిక్ ఉల్లంఘన',
    report_hazard_card_title: 'రహదారి ప్రమాదం',
  },

  dashboard: {
    ...en.dashboard,
    welcome_user: 'రోడ్‌గార్డ్ ఇండియాకు స్వాగతం',
    subtitle: 'సురక్షితమైన మరియు ప్రమాద రహిత భారతీయ రహదారుల కోసం కలిసి పనిచేద్దాం',
    quick_actions: 'త్వరిత చర్యలు',
    stat_violations: 'ట్రాఫిక్ నివేదికలు',
    stat_hazards: 'రహదారి ప్రమాదాలు',
    stat_verified: 'ధృవీకరించబడిన చర్యలు',
    stat_hotspots: 'ప్రమాద హాట్‌స్పాట్‌లు',
  },

  risk_map: {
    ...en.risk_map,
    title: 'ప్రత్యక్ష రహదారి ప్రమాద మ్యాప్',
    subtitle: 'నిజ-సమయ ప్రమాద హెచ్చరికలు, గుంతలు మరియు రహదారి సమస్యలను పర్యవేక్షించండి',
  },

  profile: {
    ...en.profile,
    title: 'పౌర ప్రొఫైల్',
    language_title: 'భాష ప్రాధాన్యత',
    language_sub: 'యాప్ ప్రదర్శన భాషను ఎంచుకోండి',
  },
};
