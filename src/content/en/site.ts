import type { SiteContent } from '../types';

export const siteContent: SiteContent = {
  siteName: 'Clouzy',
  description: 'Learn the cloud by playing: drag, drop and watch the system react right in front of you.',
  landing: {
    titleLead: 'Cloud,',
    titleHighlight: 'as easy as making a\u00a0sandwich',
    eyebrow: 'Learn AWS by playing',
    lead: 'Six short, hands-on chapters: drag, drop and watch the system react in real time. Nothing to memorize, just bring your curiosity.',
    cta: 'Start the journey',
    quote: 'Play to understand, not to memorize.',
    quoteSmall: 'Pick the story that suits you. Switch any time and the simulation keeps running.',
    continueLink: 'Continue your journey',
    doors: {
      nontech: {
        title: "🏠 I'm not technical",
        description: 'Your own sandwich shop explains the cloud through everyday life.',
      },
      tech: {
        title: "💻 I'm a developer",
        description: 'Take your app from a single server to thousands of users.',
      },
    },
    doorsSub: {
      nontech: 'Your sandwich shop',
      tech: 'Your app on AWS',
    },
    scrollHint: 'Scroll to explore',
    footnote: '6 chapters · 2 ways to learn · EN / VI',
    ghostWord: 'Cloud',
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
    nextChapter: (order, title) => `Next chapter: ${String(order).padStart(2, '0')} · ${title}`,
    toSummary: 'See the summary',
    backToJourney: 'Back to the journey',
    quizPrompt: 'Answer the questions below to finish the chapter.',
    progress: (step, total) => `Step ${step} of ${total}`,
    progressTitle: 'Progress',
    locked: {
      title: (questions) => `Explanation + ${questions} quick questions`,
      body: () => 'Finish the steps below to unlock it.',
      quizGoal: (questions) => `Answer ${questions} questions`,
    },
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
