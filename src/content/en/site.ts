import type { SiteContent } from '../types';

export const siteContent: SiteContent = {
  siteName: 'Clouzy',
  description: 'Learn the cloud by playing: drag, drop and watch the system react right in front of you.',
  landing: {
    titleLead: 'Cloud,',
    titleHighlight: 'as easy as making bánh\u00a0mì',
    eyebrow: 'Learn AWS by playing',
    lead: 'Six short, hands-on chapters: drag, drop and watch the system react in real time. Nothing to memorize, just bring your curiosity.',
    cta: 'Start the journey',
    quote: 'Play to understand, not to memorize.',
    quoteSmall: 'Pick the story that suits you. Switch any time and the simulation keeps running.',
    continueLink: 'Continue your journey',
    doors: {
      nontech: {
        title: "🏠 I'm not technical",
        description: 'Your own Vietnamese bánh mì shop explains the cloud through everyday life.',
      },
      tech: {
        title: "💻 I'm a developer",
        description: 'Take your app from a single server to thousands of users.',
      },
    },
    doorsSub: {
      nontech: 'Your bánh mì shop',
      tech: 'Your app on AWS',
    },
    scrollHint: 'Scroll to explore',
    footnote: '6 chapters · 2 ways to learn · EN / VI',
    ghostWord: 'Cloud bánh mì',
  },
  journey: {
    heading: 'Your journey',
    comingSoon: 'Coming soon',
  },
  header: {
    changeTrack: 'Pick another door',
  },
  languageSwitch: { label: 'Language', names: { en: 'English', vi: 'Vietnamese' } },
  chapter: {
    chooseTrack: 'Pick your door',
    lensSwitch: 'Technical view',
    lensNames: { nontech: 'Everyday', tech: 'Technical' },
    eyebrow: 'Chapter',
    next: 'Next chapter',
  },
  viBanner: {
    text: 'View in Vietnamese →',
    dismiss: 'Close',
  },
  notFound: {
    title: 'Page not found',
    body: "This page doesn't exist or has moved.",
    home: 'Back to home',
    vietnamese: 'Vietnamese version',
  },
};
