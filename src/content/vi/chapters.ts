import type { ChaptersContent } from "../types";

export const chapters: ChaptersContent = [
  { slug: "cloud", order: 1, available: true, title: { nontech: "Tự xây bếp hay thuê bếp?", tech: "Server ở nhà hay thuê cloud?" }, titleAccent: { nontech: "thuê bếp?", tech: "thuê cloud?" } },
  { slug: "ec2", order: 2, available: true, title: { nontech: "Thuê một căn bếp", tech: "EC2: launch một instance" }, titleAccent: { nontech: "một căn bếp", tech: "launch một instance" } },
  { slug: "s3", order: 3, available: true, title: { nontech: "Kho gửi đồ không đáy", tech: "S3: bucket và object" }, titleAccent: { nontech: "không đáy", tech: "bucket và object" } },
  { slug: "rds", order: 4, available: true, title: { nontech: "Cất sổ sách riêng", tech: "RDS: database được quản lý" }, titleAccent: { nontech: "sổ sách riêng", tech: "được quản lý" } },
  { slug: "scaling", order: 5, available: true, title: { nontech: "Khách đông thì thêm bếp", tech: "Load Balancer và Auto Scaling" }, titleAccent: { nontech: "thêm bếp", tech: "Auto Scaling" } },
  { slug: "az", order: 6, available: true, title: { nontech: "Nhiều bếp ở nhiều toà nhà", tech: "Availability Zone và Region" }, titleAccent: { nontech: "nhiều toà nhà", tech: "Region" } },
];
