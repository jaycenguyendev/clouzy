import type { PerLens } from '@/content/types';

export interface SummaryContent {
  heading: PerLens<string>;
  intro: PerLens<string>;
  loading: string;
  congrats: PerLens<string>;
  hostingLine: string;
  journeyLink: string;
  parts: {
    users: PerLens<string>;
    region: PerLens<string>;
    zone: PerLens<{ a: string; b: string }>;
    loadBalancer: PerLens<string>;
    autoScaling: PerLens<string>;
    instance: PerLens<string>;
    dbPrimary: PerLens<string>;
    dbStandby: PerLens<string>;
    storage: PerLens<string>;
  };
}

export const summaryContent: SummaryContent = {
  heading: { nontech: 'Chuỗi quán bánh mì của bạn', tech: 'Kiến trúc app của bạn' },
  intro: {
    nontech: 'Mỗi phần sáng lên khi bạn học xong chương tương ứng.',
    tech: 'Mỗi thành phần sáng lên khi bạn học xong chương tương ứng.',
  },
  loading: 'Đang tải tiến độ…',
  congrats: {
    nontech: 'Chúc mừng! Bạn đã dựng xong cả chuỗi quán, từ bếp thuê tới nhiều toà nhà.',
    tech: 'Chúc mừng! Bạn đã đi hết hành trình, từ một server tới kiến trúc nhiều AZ.',
  },
  // Phase 3 switches this to present tense ("đang chạy") once the site is deployed.
  hostingLine: 'Trang này sẽ được chạy trên S3 + CloudFront',
  journeyLink: 'Xem sơ đồ tổng kết',
  parts: {
    users: { nontech: 'Khách', tech: 'Users' },
    region: { nontech: 'Một thành phố', tech: 'Region ap-southeast-1' },
    zone: { nontech: { a: 'Toà A', b: 'Toà B' }, tech: { a: 'AZ-a', b: 'AZ-b' } },
    loadBalancer: { nontech: 'Người điều phối', tech: 'ALB' },
    autoScaling: { nontech: 'Khách đông thì thêm bếp', tech: 'Auto Scaling group' },
    instance: { nontech: 'Bếp thuê', tech: 'EC2' },
    dbPrimary: { nontech: 'Sổ đơn', tech: 'RDS primary' },
    dbStandby: { nontech: 'Sổ dự phòng', tech: 'RDS standby' },
    storage: { nontech: 'Kho gửi đồ', tech: 'S3 bucket' },
  },
};
