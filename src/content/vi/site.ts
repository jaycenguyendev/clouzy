import type { SiteContent } from '../types';

export const siteContent: SiteContent = {
  siteName: 'Clouzy',
  description: 'Học cloud bằng cách chơi: kéo, thả và xem hệ thống phản ứng ngay trước mắt.',
  landing: {
    titleLead: 'Cloud,',
    titleHighlight: 'dễ như bán bánh mì',
    subtitle: 'Chọn cánh cửa của bạn. Đổi lại lúc nào cũng được.',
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
  },
  journey: {
    heading: 'Hành trình của bạn',
    comingSoon: 'Sắp có',
  },
  header: {
    changeTrack: 'Đổi lối vào',
  },
  chapter: {
    chooseTrack: 'Chọn lối vào của bạn',
    lensSwitch: 'Kiểu kỹ thuật',
    next: 'Chương tiếp theo',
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
