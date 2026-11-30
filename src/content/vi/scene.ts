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
