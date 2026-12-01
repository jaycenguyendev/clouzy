import type { SiteContent } from '../types';

export const siteContent: SiteContent = {
  siteName: 'Clouzy',
  description: 'Học cloud bằng cách chơi: kéo, thả và xem hệ thống phản ứng ngay trước mắt.',
  landing: {
    titleLead: 'Cloud,',
    titleHighlight: 'dễ như bán bánh\u00a0mì',
    eyebrow: 'Học AWS bằng cách chơi',
    lead: 'Sáu màn chơi nhỏ: kéo, thả và nhìn hệ thống phản ứng ngay trước mắt. Không thuộc lòng, chỉ cần tò mò.',
    cta: 'Bắt đầu hành trình',
    quote: 'Chơi để hiểu, không phải học thuộc.',
    quoteSmall: 'Chọn cách kể hợp với bạn. Đổi qua lại lúc nào cũng được, mô phỏng vẫn chạy tiếp.',
    continueLink: 'Tiếp tục hành trình',
    doors: {
      nontech: {
        title: '🏠 Tôi không làm kỹ thuật',
        description: 'Quán bánh mì của bạn sẽ giải thích cloud bằng chuyện đời thường.',
      },
      tech: {
        title: '💻 Tôi là dev',
        description: 'App của bạn đi từ 1 server tới hàng nghìn người dùng.',
      },
    },
    doorsSub: {
      nontech: 'Quán bánh mì của bạn',
      tech: 'App của bạn trên AWS',
    },
    scrollHint: 'Cuộn để xem',
    footnote: '6 chương · 2 cách kể · EN / VI',
    ghostWord: 'Cloud bánh mì',
  },
  journey: {
    heading: 'Hành trình của bạn',
    comingSoon: 'Sắp có',
  },
  header: {
    changeTrack: 'Đổi lối vào',
  },
  languageSwitch: { label: 'Ngôn ngữ', names: { en: 'Tiếng Anh', vi: 'Tiếng Việt' } },
  chapter: {
    chooseTrack: 'Chọn lối vào của bạn',
    lensSwitch: 'Kiểu kỹ thuật',
    lensNames: { nontech: 'Đời thường', tech: 'Kỹ thuật' },
    eyebrow: 'Chương',
    nextChapter: (order, title) => `Chương tiếp theo: ${String(order).padStart(2, '0')} · ${title}`,
    toSummary: 'Xem sơ đồ tổng kết',
    backToJourney: 'Về bản đồ hành trình',
    quizPrompt: 'Trả lời đúng các câu dưới đây để hoàn thành chương.',
    progress: (step, total) => `Bước ${step}/${total}`,
    progressTitle: 'Tiến độ',
    locked: {
      title: (questions) => `Giải thích + ${questions} câu hỏi nhanh`,
      body: () => 'Làm xong các bước bên dưới để mở khoá.',
      quizGoal: (questions) => `Trả lời ${questions} câu hỏi`,
    },
  },
  viBanner: {
    text: 'Xem bằng tiếng Việt →',
    dismiss: 'Đóng',
  },
  notFound: {
    title: 'Không tìm thấy trang',
    body: 'Trang này không tồn tại hoặc đã được chuyển đi.',
    home: 'Về trang chủ',
    vietnamese: 'Bản tiếng Việt',
  },
};
