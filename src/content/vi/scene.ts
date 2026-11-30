import type { Lens } from '@/lib/types';

export interface NodeLabels {
  clients: string;
  loadBalancer: string;
  instance(id: string): string;
  pending: string;
  overloaded: string;
  draining: string;
  load(percent: number): string;
}

export const nodeLabels: Record<Lens, NodeLabels> = {
  nontech: {
    clients: 'Khách',
    loadBalancer: 'Người đứng cửa',
    instance: (id) => `Bếp ${id.replace('i-', '')}`,
    pending: 'Đang dựng bếp…',
    overloaded: 'Quá tải!',
    draining: 'Sắp đóng bếp',
    load: (percent) => `${percent}% công suất`,
  },
  tech: {
    clients: 'Users',
    loadBalancer: 'ALB',
    instance: (id) => `EC2 ${id}`,
    pending: 'pending',
    overloaded: 'dropping requests',
    draining: 'draining',
    load: (percent) => `${percent}% CPU`,
  },
};

export const slotLabels: Record<Lens, Record<'loadBalancer' | 'instance', string>> = {
  nontech: {
    loadBalancer: 'Đặt người đứng cửa vào đây',
    instance: 'Đặt thêm một căn bếp vào đây',
  },
  tech: {
    loadBalancer: 'Đặt Load Balancer vào đây',
    instance: 'Đặt thêm một EC2 instance vào đây',
  },
};
