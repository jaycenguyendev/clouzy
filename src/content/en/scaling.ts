import type { ScalingContent } from "../types";

export const scalingContent: ScalingContent = {
  hook: {
    nontech: "Your sandwich shop just went viral on TikTok. Customers are pouring in, and you only have one kitchen.",
    tech: "Your app just got shared everywhere. Traffic is spiking, and only one instance is running.",
  },
  steps: {
    nontech: {
      single: "Slowly drag the customer slider up. When the kitchen can't keep up, customers walk out: those are the dropped dots.",
      placeLb: "Put a doorman in the empty slot. They don't cook; they just send each customer to a kitchen.",
      addInstance: "Rent a second kitchen and put it in the empty slot. Now the doorman has two kitchens to share customers between.",
      autoscale: "Turn on auto-add kitchens, then push customers up high (60 or more). The shop has to see a crowd for a while before it opens another kitchen, and a new kitchen needs time to set up and fire up the stove.",
      done: "Customers only go to a new kitchen once it's ready. When the crowd thins out, the shop closes kitchens gradually.",
    },
    tech: {
      single: "Raise traffic until the only instance is overloaded and starts dropping requests.",
      placeLb: "Put an Application Load Balancer in the empty slot. It accepts requests from clients and routes them to the targets in a target group.",
      addInstance: "Add a second instance to the target group. The ALB spreads requests across the healthy targets.",
      autoscale: "Turn on an Auto Scaling group with a target tracking scaling policy, then push traffic high (60 requests/sec or more). Wait for the metric to cross the target, then for the new instance to launch, boot and pass the ALB health check before it gets requests.",
      done: "Once a new instance passes its health check, it starts receiving requests. When traffic drops, Auto Scaling removes instances, more gradually than it added them.",
    },
  },
  explanation: {
    nontech: [
      "The doorman doesn't cook and doesn't rent new kitchens. Their job is to send customers to the kitchens that are working, and skip any kitchen that's broken or not ready yet.",
      "To add kitchens on its own when it gets busy, the shop needs a rule: keep every kitchen comfortably busy, never swamped. Busier than that, add a kitchen; quieter, close one.",
      "But adding a kitchen isn't instant. The shop has to see the crowd for long enough to decide, and a new kitchen needs a few minutes to set up and fire up the stove, so a sudden rush still sends some customers away. When things quiet down, the shop closes kitchens slowly, just to be safe.",
    ],
    tech: [
      "An Application Load Balancer periodically sends health checks to every registered target in a target group and routes requests only to healthy targets. It only distributes requests; it never creates instances.",
      "An Auto Scaling group with a target tracking scaling policy keeps a metric (for example average CPU, or request count per target) close to a target value. Auto Scaling creates and manages the CloudWatch alarms for you: when the metric goes above the target it adds instances, and when it drops below it removes them. An Auto Scaling group also works without a load balancer; here we use the two together. New instances can be given a warmup time, during which their metrics aren't counted toward the group's aggregated metrics.",
      "This is not instant. The metric has to be collected (EC2 publishes metrics every 5 minutes by default, or every 1 minute with detailed monitoring), the alarm has to fire, and the new instance has to launch, boot, register with the target group and pass its first health check before it gets any requests. The whole chain takes a few minutes, so a sudden spike still drops some requests. Scale-in is deliberately more gradual, to prioritize availability.",
    ],
  },
  quiz: [
    {
      id: "why-drop",
      prompt: {
        nontech: "You just turned on auto-add kitchens, but customers still walked out for a while. Why?",
        tech: "You just turned on Auto Scaling, but requests still dropped for a while. Why?",
      },
      options: [
        {
          id: "instant",
          label: {
            nontech: "The new kitchen was ready right away; customers just didn't know yet",
            tech: "New instances take requests the moment they're created; the display is just lagging",
          },
        },
        {
          id: "takes-time",
          label: {
            nontech: "The shop has to see a crowd for long enough, then the new kitchen needs time to set up before it can serve anyone",
            tech: "The metric has to cross the target, then the new instance has to launch, boot and pass a health check before it gets requests",
          },
        },
        {
          id: "doorman-builds",
          label: {
            nontech: "The doorman was busy building a new kitchen",
            tech: "The load balancer was busy creating a new instance",
          },
        },
      ],
      correctId: "takes-time",
      feedback: {
        correct: {
          nontech: "Right. Adding a kitchen isn't instant: it takes a while to notice the crowd, then more time to get ready.",
          tech: "Right. There's a delay before the spike is detected, then the instance still has to launch, boot and pass a health check, which usually takes a few minutes.",
        },
        wrong: {
          nontech: "Not quite. A new kitchen needs time to get ready, and the doorman only sends customers in; they don't build kitchens. Try again.",
          tech: "Not quite. A new instance needs time to launch, boot and pass a health check, and the load balancer only distributes requests; it doesn't create instances. Try again.",
        },
      },
    },
    {
      id: "what-lb-does",
      prompt: {
        nontech: "What does the doorman do?",
        tech: "What does an Application Load Balancer do?",
      },
      options: [
        {
          id: "create",
          label: {
            nontech: "Rents new kitchens when it gets busy",
            tech: "Creates new instances when traffic rises",
          },
        },
        {
          id: "distribute",
          label: {
            nontech: "Sends customers to the kitchens that are working",
            tech: "Distributes requests across the healthy targets in a target group",
          },
        },
      ],
      correctId: "distribute",
      feedback: {
        correct: {
          nontech: "Right. The doorman only sends customers in. Adding kitchens is the job of the auto-add rule.",
          tech: "Right. The ALB only distributes requests. Adding instances is the Auto Scaling group's job.",
        },
        wrong: {
          nontech: "Not quite. The doorman only sends customers in; they don't rent kitchens. Try again.",
          tech: "Not quite. The ALB only distributes requests and doesn't create instances; that's the Auto Scaling group's job. Try again.",
        },
      },
    },
  ],
  sources: [
    "https://docs.aws.amazon.com/autoscaling/ec2/userguide/autoscaling-load-balancer.html",
    "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html",
    "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html",
    "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html",
  ],
  success: {
    nontech: "Your shop can handle the rush now!",
    tech: "Your system now scales with traffic!",
  },
  goals: {
    nontech: {
      single: "Overload the only kitchen",
      placeLb: "Place the doorman",
      addInstance: "Add a second kitchen",
      autoscale: "Turn on auto-add, bring crowds",
    },
    tech: {
      single: "Overload the single instance",
      placeLb: "Place the load balancer",
      addInstance: "Add a second instance",
      autoscale: "Enable Auto Scaling, push traffic",
    },
  },
  hints: {
    nontech: {
      autoscale: "There aren't many customers yet, and two kitchens can keep up, so the shop doesn't need another one. Try pushing customers even higher.",
    },
    tech: {
      autoscale: "Traffic is still low: the metric hasn't crossed the target, so Auto Scaling isn't adding instances yet. Try pushing traffic even higher.",
    },
  },
  ui: {
    trafficLabel: { nontech: "Customers", tech: "Traffic (requests/sec)" },
    autoScalingLabel: { nontech: "Auto-add kitchens", tech: "Auto Scaling" },
    paletteLb: { nontech: "Doorman", tech: "Load Balancer" },
    paletteInstance: { nontech: "Add a kitchen", tech: "Add an instance" },
    slotLabels: {
      nontech: {
        loadBalancer: "Put the doorman here",
        instance: "Put another kitchen here",
      },
      tech: {
        loadBalancer: "Put the Load Balancer here",
        instance: "Put another EC2 instance here",
      },
    },
  },
};
