import type { ChapterMeta } from "../types";

export const chapters: ChapterMeta[] = [
  { slug: "cloud", order: 1, available: false, title: { nontech: "Tự xây bếp hay thuê bếp?", tech: "Server ở nhà hay thuê cloud?" } },
  { slug: "ec2", order: 2, available: false, title: { nontech: "Thuê một căn bếp", tech: "EC2: launch một instance" } },
  { slug: "s3", order: 3, available: false, title: { nontech: "Kho gửi đồ không đáy", tech: "S3: bucket và object" } },
  { slug: "rds", order: 4, available: false, title: { nontech: "Cất sổ sách riêng", tech: "RDS: database được quản lý" } },
  { slug: "scaling", order: 5, available: true, title: { nontech: "Khách đông thì thêm bếp", tech: "Load Balancer và Auto Scaling" } },
  { slug: "az", order: 6, available: false, title: { nontech: "Nhiều bếp ở nhiều toà nhà", tech: "Availability Zone và Region" } },
];
