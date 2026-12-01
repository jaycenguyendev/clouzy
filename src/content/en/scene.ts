import type { SceneContent } from '../types';

export const nodeLabels: SceneContent = {
  nontech: {
    clients: 'Customers',
    loadBalancer: 'Doorman',
    instance: (id) => `Kitchen ${id.replace('i-', '')}`,
    pending: 'Setting up the kitchen…',
    overloaded: 'Overloaded!',
    draining: 'Closing soon',
    load: (percent) => `${percent}% busy`,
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
