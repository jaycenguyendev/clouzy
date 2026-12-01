import { GOAL_RPS } from "@/sim/ec2/constants";
import type { Ec2Content } from "../types";

const PRICING_URL = "https://aws.amazon.com/ec2/pricing/on-demand/";

export const ec2Content: Ec2Content = {
  hook: {
    nontech:
      "The sandwich shop needs a kitchen. You rent one by the hour: pick small, medium or large, then open the doors to customers.",
    tech: "Your app needs a server to run on. On AWS, you launch an EC2 instance and choose an instance type: small, medium or large.",
  },
  steps: {
    nontech: {
      choose: "The small kitchen is already selected. Press “Rent kitchen” to get started.",
      launch: "The kitchen is being cleaned and set up. You're not charged until it starts cooking.",
      traffic: `The kitchen is cooking, and the meter is running. Now drag the crowd up to ${GOAL_RPS} or more.`,
      resize:
        "This kitchen can't keep up with that many customers, so people are walking away. To change the kitchen size you have to close it first: press “Close kitchen”, wait until it's closed, pick a bigger kitchen, then press “Reopen kitchen”.",
      done: "The new kitchen is keeping up with every customer. Keep dragging the crowd to see how many each kitchen size can handle.",
    },
    tech: {
      choose: "m5.large (2 vCPU, 8 GiB) is already selected. Press Launch to start the instance.",
      launch:
        "The instance is pending: AWS is getting it ready. You're not billed until the instance enters the running state.",
      traffic: `The instance is running, and per-second billing has started. Now push traffic up to ${GOAL_RPS} req/s or more.`,
      resize:
        "The current instance type can't handle this traffic, so requests are being dropped. To change the type you must stop the instance first: press Stop, wait for stopped, choose a bigger type, then press Start.",
      done: "The new instance is running and serving all the traffic. Keep dragging traffic to see how much each type can handle.",
    },
  },
  goals: {
    nontech: {
      choose: "Press “Rent kitchen”",
      launch: "Wait until it's cooking",
      traffic: `Drag the crowd to ${GOAL_RPS}`,
      resize: "Close, pick bigger, reopen",
    },
    tech: {
      choose: "Press Launch",
      launch: "Wait for running",
      traffic: `Push traffic to ${GOAL_RPS} req/s`,
      resize: "Stop, pick bigger type, Start",
    },
  },
  hints: {
    nontech: {
      traffic: `Not busy enough yet. Drag the crowd up to ${GOAL_RPS} or more.`,
      resize:
        "You can't change the size while the kitchen is cooking or being set up: close it before you change sizes. Press “Close kitchen” and wait until it's closed before picking a new size.",
    },
    tech: {
      traffic: `Traffic hasn't reached ${GOAL_RPS} yet. Drag the traffic slider up to ${GOAL_RPS} req/s or more.`,
      resize:
        "You can't change the type while an EBS-backed instance is running or starting: you have to stop it (Stop) before resizing. Wait for stopped, then choose the new type.",
    },
  },
  explanation: {
    nontech: [
      "Rented kitchens come in several sizes. A bigger kitchen has more cooks and more shelf space, so it can serve more customers, and the rent is higher too: here, each step up doubles the cooking power and roughly doubles the rent.",
      "After you rent one, there's a short wait while the kitchen is set up, and you only pay once it starts cooking. Close the kitchen and the rent stops.",
      "To switch to a different size, you close the kitchen, change the size, then reopen. The shop is shut in the meantime, so picking the right size from the start saves you the trouble.",
    ],
    tech: [
      "An EC2 instance is a virtual server in the AWS Cloud. The instance type determines its hardware: a name like m5.large is made of an instance family (m5: m is the general purpose series, 5 is the generation) and an instance size (large). In the m5 family, each step from large → xlarge → 2xlarge doubles the vCPUs and memory (2 → 4 → 8 vCPU, 8 → 16 → 32 GiB), and the On-Demand price roughly doubles too.",
      "When you launch an instance, it enters the pending state, then moves to running once it's ready. Instance usage is billed only from running, per second for most operating systems, such as Linux and Windows (with a one-minute minimum), even if the instance sits idle. When you stop it, the instance goes through stopping to stopped and instance usage is no longer billed, but its EBS volumes still incur storage charges.",
      "To change the instance type of an EBS-backed instance, you must stop it first, change the type, then start it again, so plan for downtime. The prices in this simulation are illustrative ratios only (×1, ×2, ×4); for real prices, see the EC2 On-Demand Pricing page.",
    ],
  },
  quiz: [
    {
      id: "resize-running",
      prompt: {
        nontech: "The small kitchen is cooking, but there are too many customers. How do you switch to the medium kitchen?",
        tech: "An m5.large instance (EBS-backed) is running. What do you do to change it to m5.xlarge?",
      },
      options: [
        {
          id: "live",
          label: { nontech: "Change the size while it's still cooking", tech: "Change the type while it's running" },
        },
        {
          id: "stop-change-start",
          label: { nontech: "Close the kitchen, change the size, then reopen", tech: "Stop, change the instance type, then Start" },
        },
        {
          id: "never",
          label: {
            nontech: "You can't; you're stuck with the small kitchen",
            tech: "You can never change the type after launch",
          },
        },
      ],
      correctId: "stop-change-start",
      feedback: {
        correct: {
          nontech: "Right. Close the kitchen first, then you can change its size.",
          tech: "Right. An EBS-backed instance must be stopped before you change its instance type.",
        },
        wrong: {
          nontech: "Not quite. You can change the size, but you have to close the kitchen first. Try again.",
          tech: "Not quite. You can change the type, but you have to stop the instance first. Try again.",
        },
      },
    },
    {
      id: "size-step",
      prompt: {
        nontech: "How does the medium kitchen compare with the small one?",
        tech: "How does m5.xlarge compare with m5.large?",
      },
      options: [
        {
          id: "same",
          label: { nontech: "They're the same, only the name differs", tech: "They're the same, only the name differs" },
        },
        {
          id: "double-same-price",
          label: { nontech: "Twice the cooking for the same rent", tech: "Twice the vCPUs for the same price" },
        },
        {
          id: "double",
          label: {
            nontech: "Twice the cooking, and roughly twice the rent",
            tech: "Double the vCPUs and memory, and roughly double the On-Demand price",
          },
        },
      ],
      correctId: "double",
      feedback: {
        correct: {
          nontech: "Right. A bigger size is more powerful and costs more.",
          tech: "Right. From m5.large to m5.xlarge (and on to m5.2xlarge), vCPUs and memory double, and the On-Demand price roughly doubles.",
        },
        wrong: {
          nontech: "Not quite. A bigger kitchen can cook more, but it costs more too. Try again.",
          tech: "Not quite. A larger size has more vCPUs and memory, and a higher price too. Try again.",
        },
      },
    },
    {
      id: "billing-start",
      prompt: {
        nontech: "When does the kitchen rent start?",
        tech: "When does instance usage billing start?",
      },
      options: [
        {
          id: "click",
          label: {
            nontech: "As soon as you press rent, while the kitchen is still being set up",
            tech: "As soon as you press Launch, while it's still pending",
          },
        },
        {
          id: "running",
          label: { nontech: "When the kitchen starts cooking", tech: "When the instance enters running" },
        },
      ],
      correctId: "running",
      feedback: {
        correct: {
          nontech: "Right. Setting up the kitchen isn't charged.",
          tech: "Right. pending isn't billed; billing starts at running, per second.",
        },
        wrong: {
          nontech: "Not quite. You're not charged while the kitchen is still being set up. Try again.",
          tech: "Not quite. Instance usage isn't billed while it's pending. Try again.",
        },
      },
    },
  ],
  sources: [
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html",
    "https://docs.aws.amazon.com/ec2/latest/instancetypes/instance-type-names.html",
    "https://docs.aws.amazon.com/ec2/latest/instancetypes/gp.html",
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html",
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-resize.html",
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/change-instance-type-of-ebs-backed-instance.html",
    PRICING_URL,
  ],
  success: {
    nontech: "You rented a kitchen big enough for the crowd!",
    tech: "You launched an instance and picked an instance type that can handle the traffic!",
  },
  ui: {
    sizePickerLabel: { nontech: "Kitchen size", tech: "Instance type" },
    sizeName: {
      nontech: { "m5.large": "Small kitchen", "m5.xlarge": "Medium kitchen", "m5.2xlarge": "Large kitchen" },
      tech: { "m5.large": "m5.large", "m5.xlarge": "m5.xlarge", "m5.2xlarge": "m5.2xlarge" },
    },
    vcpu: { nontech: (n) => `${n} cooks`, tech: (n) => `${n} vCPU` },
    memory: { nontech: (n) => `${n} shelves`, tech: (n) => `${n} GiB` },
    relativePrice: { nontech: (n) => `relative price ×${n}`, tech: (n) => `relative price ×${n}` },
    actions: {
      nontech: { launch: "Rent kitchen", stop: "Close kitchen", start: "Reopen kitchen" },
      tech: { launch: "Launch", stop: "Stop", start: "Start" },
    },
    statusLabel: { nontech: "Status", tech: "Instance state" },
    status: {
      nontech: {
        none: "Not rented",
        pending: "Setting up…",
        running: "Cooking",
        stopping: "Closing…",
        stopped: "Closed",
      },
      tech: { none: "not launched", pending: "pending", running: "running", stopping: "stopping", stopped: "stopped" },
    },
    trafficLabel: { nontech: "Customers", tech: "Traffic (requests/second)" },
    costLabel: {
      nontech: "Relative cost (not real money)",
      tech: "Relative cost (illustrative, not AWS prices)",
    },
    pricingLink: { nontech: "See real rental prices on AWS", tech: "EC2 On-Demand Pricing" },
    pricingUrl: PRICING_URL,
    clients: { nontech: "Customers", tech: "Users" },
    emptySlot: { nontech: "No kitchen yet", tech: "No instance yet" },
    served: { nontech: (n) => `${n} served`, tech: (n) => `${n} req/s served` },
    dropped: { nontech: (n) => `${n} walked away`, tech: (n) => `${n} req/s dropped` },
    remaining: { nontech: (s) => `about ${s} seconds left`, tech: (s) => `~${s}s left` },
    needBigger: {
      nontech: (t, c) =>
        `This kitchen can only keep up with ${c} customers, and ${t} are here. Close it, pick a bigger kitchen and reopen${c >= GOAL_RPS ? `, or drag the crowd down to ${c} or fewer` : ""}.`,
      tech: (t, c) =>
        `This type handles only ${c} req/s, and traffic is at ${t}. Press Stop, choose a bigger type, then Start${c >= GOAL_RPS ? `, or drag traffic down to ${c} or less` : ""}.`,
    },
    resizeNeutral: {
      nontech: `To change the kitchen size you have to close it first: press “Close kitchen”, wait until it's closed, pick a size, then press “Reopen kitchen”. The goal is still to keep up with ${GOAL_RPS} customers or more.`,
      tech: `To change the instance type you must stop the instance first: press Stop, wait for stopped, choose a type, then press Start. The goal is still to serve all traffic at ${GOAL_RPS} req/s or more.`,
    },
    pickBigger: {
      nontech: "The size you picked still can't keep up with that many customers. Once the kitchen is closed, pick a bigger one before you reopen.",
      tech: "The selected type still can't handle this traffic. Once the instance is stopped, choose a bigger type before you press Start.",
    },
    tooMuchTraffic: {
      nontech: (max) =>
        `Beyond ${max} customers, even the largest kitchen here can't keep up. Drag the crowd back to somewhere between ${GOAL_RPS} and ${max}.`,
      tech: (max) =>
        `Above ${max} req/s, even the largest type here can't handle the traffic. Drag traffic back to somewhere between ${GOAL_RPS} and ${max} req/s.`,
    },
    oversized: {
      nontech: `The large kitchen works, but it costs twice as much as the medium one, and the medium kitchen is already enough for ${GOAL_RPS} customers.`,
      tech: `m5.2xlarge works, but it costs twice as much as m5.xlarge, and m5.xlarge is already enough for ${GOAL_RPS} req/s.`,
    },
  },
};
