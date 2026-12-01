import type { SceneContent } from '../types';

export const nodeLabels: SceneContent = {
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
