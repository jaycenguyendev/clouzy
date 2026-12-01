import type { ChaptersContent } from "../types";

export const chapters: ChaptersContent = [
  { slug: "cloud", order: 1, available: true, title: { nontech: "Build a kitchen or rent one?", tech: "Your own server or the cloud?" }, titleAccent: { nontech: "rent one?", tech: "the cloud?" } },
  { slug: "ec2", order: 2, available: true, title: { nontech: "Rent a kitchen", tech: "EC2: launch an instance" }, titleAccent: { nontech: "a kitchen", tech: "launch an instance" } },
  { slug: "s3", order: 3, available: true, title: { nontech: "A storage room that never fills up", tech: "S3: buckets and objects" }, titleAccent: { nontech: "never fills up", tech: "buckets and objects" } },
  { slug: "rds", order: 4, available: true, title: { nontech: "Keep the order book safe", tech: "RDS: a managed database" }, titleAccent: { nontech: "the order book", tech: "a managed database" } },
  { slug: "scaling", order: 5, available: true, title: { nontech: "More customers, more kitchens", tech: "Load Balancer and Auto Scaling" }, titleAccent: { nontech: "more kitchens", tech: "Auto Scaling" } },
  { slug: "az", order: 6, available: true, title: { nontech: "Kitchens in several buildings", tech: "Availability Zones and Regions" }, titleAccent: { nontech: "several buildings", tech: "Regions" } },
];
