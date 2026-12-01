import type { SiteContent } from '../types';

export const siteContent: SiteContent = {
  siteName: 'Clouzy',
  description: 'Learn the cloud by playing: drag, drop and watch the system react right in front of you.',
  landing: {
    titleLead: 'Cloud,',
    titleHighlight: 'as easy as making bánh mì',
    subtitle: 'Pick your door. You can switch any time.',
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
  },
  journey: {
    heading: 'Your journey',
    comingSoon: 'Coming soon',
  },
  header: {
    changeTrack: 'Switch door',
  },
  chapter: {
    chooseTrack: 'Pick your door',
    lensSwitch: 'Technical view',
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
