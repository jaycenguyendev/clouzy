import type { ZoneId } from "@/sim/az/types";
import type { AzContent } from "../types";

const ZONE_NAME = {
  nontech: { a: "Building A", b: "Building B", c: "Building C" },
  tech: { a: "AZ-a", b: "AZ-b", c: "AZ-c" },
};

const ACTIONS = {
  nontech: { fail: "Cut power to Building A", restore: "Restore power to Building A" },
  tech: { fail: "Fail AZ-a", restore: "Restore AZ-a" },
};

const ACK = { nontech: "Got it", tech: "Got it" };

const instanceName = {
  nontech: (id: string) => `Kitchen ${id.slice(2)}`,
  tech: (id: string) => id,
};

const zoneSteps = {
  nontech: {
    failAgain: (zone: ZoneId) =>
      `One kitchen is in ${ZONE_NAME.nontech.a}, the other in ${ZONE_NAME.nontech[zone]}. Press “${ACTIONS.nontech.fail}” again.`,
    region: (zone: ZoneId) =>
      `The shop stays open thanks to the kitchen in ${ZONE_NAME.nontech[zone]}, but with only one kitchen left it serves 20 of 30 customers per round. Below are a few cities where you could open another shop. When you're done, press “${ACK.nontech}”.`,
  },
  tech: {
    failAgain: (zone: ZoneId) =>
      `One instance is in ${ZONE_NAME.tech.a}, the other in ${ZONE_NAME.tech[zone]}. Press “${ACTIONS.tech.fail}” again.`,
    region: (zone: ZoneId) =>
      `The app keeps running on the instance in ${ZONE_NAME.tech[zone]}, but with one instance left it serves 20 of 30 requests per second. If you use Auto Scaling across several AZs, it can launch a new instance in a healthy AZ to make up the difference. Below are a few Regions around the world. When you're done, press “${ACK.tech}”.`,
  },
};

export const azContent: AzContent = {
  hook: {
    nontech:
      "The shop has two kitchens now, but both are in the same building. What happens if that building loses power? Try it, then move a kitchen to another building in the same city.",
    tech: "Your app runs on two EC2 instances behind an Application Load Balancer, but both are in the same Availability Zone. What happens if that AZ has an outage? Try it, then spread the instances across AZs.",
  },
  steps: {
    nontech: {
      concentrated: `Both kitchens are in ${ZONE_NAME.nontech.a}. Press “${ACTIONS.nontech.fail}” to see what happens to the shop, then press “${ACTIONS.nontech.restore}”.`,
      spread: `Now split the kitchens across two buildings. Tap “${instanceName.nontech("i-2")}”, then tap the empty slot in ${ZONE_NAME.nontech.b} (or drag “${instanceName.nontech("i-2")}” onto it).`,
      failAgain: zoneSteps.nontech.failAgain("b"),
      region: zoneSteps.nontech.region("b"),
      done: "The kitchens are in different buildings: when one loses power, the shop stays open.",
    },
    tech: {
      concentrated: `Both instances are in ${ZONE_NAME.tech.a}. Press “${ACTIONS.tech.fail}” to see what happens to the app, then press “${ACTIONS.tech.restore}”.`,
      spread: `Now spread the instances across two AZs. Tap “${instanceName.tech("i-2")}”, then tap the empty slot in ${ZONE_NAME.tech.b} (or drag “${instanceName.tech("i-2")}” onto it).`,
      failAgain: zoneSteps.tech.failAgain("b"),
      region: zoneSteps.tech.region("b"),
      done: "The app runs in several AZs: when one AZ goes down, the load balancer keeps sending requests to the healthy instances.",
    },
  },
  goals: {
    nontech: {
      concentrated: "Cut power to Building A, restore",
      spread: "Move a kitchen to another building",
      failAgain: "Cut Building A's power again",
      region: "Look at other cities",
    },
    tech: {
      concentrated: "Fail AZ-a, then restore it",
      spread: "Move an instance to another AZ",
      failAgain: "Fail AZ-a again",
      region: "Look at other Regions",
    },
  },
  hints: { nontech: {}, tech: {} },
  explanation: {
    nontech: [
      "A city has many buildings, each with its own power, water and network lines, and they're far enough apart that when one building loses power, the others keep cooking as usual.",
      "The doorman only sends customers to kitchens that can still cook. If every kitchen is in the same building, a power cut there closes the whole shop. Spread the kitchens across buildings and the shop keeps selling, just with fewer kitchens serving fewer customers, until you add another kitchen in a building that still has power.",
      "Opening a shop in another city is a much bigger step: you're closer to faraway customers, and you still have a shop if the whole city runs into trouble. But nobody moves your customers there for you: you have to set up kitchens in that city and arrange to send customers over yourself.",
    ],
    tech: [
      "A Region is a separate geographic area, for example ap-southeast-1 in Singapore. Each Region has multiple isolated Availability Zones (AZs), at least three. Each AZ is one or more discrete data centers with independent and redundant power, networking and connectivity; the AZs in a Region are far enough apart that an event such as a power outage, fire or flood is unlikely to hit several of them at once.",
      "A load balancer monitors the health of its targets and routes traffic only to healthy ones. When an AZ becomes unavailable, the load balancer routes traffic to healthy targets in the other AZs you've enabled for it. That's why placing instances in several AZs keeps the app running when one AZ has a problem; put them all in one AZ, and when it goes down, the whole app goes down. Capacity still drops with the number of instances left (in the simulation, only 20 of 30 requests per second); Auto Scaling spread across several AZs can launch instances in another AZ to make up for it.",
      "Regions are a different story: they're isolated from each other, and AWS doesn't replicate your resources across Regions for you. Failing traffic over to another Region is not automatic: you have to run the app in that Region yourself and set up the switch, for example with Route 53 health checks and DNS failover. Choosing a Region close to your users lowers latency, and can also help you meet legal requirements.",
    ],
  },
  quiz: [
    {
      id: "what-az",
      prompt: {
        nontech: "Why is it safer to split the kitchens across different buildings in the same city?",
        tech: "What is an Availability Zone?",
      },
      options: [
        {
          id: "one-room",
          label: { nontech: "Because the new building has a better head chef", tech: "Exactly one server room in a single building" },
        },
        {
          id: "isolated",
          label: {
            nontech: "Because each building has its own power, water and network, so they rarely fail at the same time",
            tech: "One or more discrete data centers with independent power, networking and connectivity in a Region",
          },
        },
        { id: "country", label: { nontech: "Because the new building is in another country", tech: "A country where AWS has an office" } },
      ],
      correctId: "isolated",
      feedback: {
        correct: {
          nontech: "Right. The buildings are separate, so a power cut in one doesn't take down the others.",
          tech: "Right. An AZ is one or more data centers, isolated from the other AZs in the same Region.",
        },
        wrong: {
          nontech: "Not quite. What matters is that the buildings don't share power, water or network. Try again.",
          tech: "Not quite. An AZ can be made up of several data centers, and it sits inside a Region. Try again.",
        },
      },
    },
    {
      id: "all-in-one",
      prompt: {
        nontech: "Both kitchens are in Building A, and Building A loses power. What happens?",
        tech: "Both instances are in AZ-a behind a load balancer, and AZ-a has an outage. What happens?",
      },
      options: [
        { id: "auto-move", label: { nontech: "The kitchens move to another building on their own", tech: "AWS immediately moves both instances to another AZ" } },
        {
          id: "other-region",
          label: { nontech: "Customers are sent to a shop in another city on their own", tech: "The load balancer shifts traffic to another Region on its own" },
        },
        { id: "down", label: { nontech: "The shop closes, since no kitchen can cook", tech: "The app stops serving, since no healthy targets are left" } },
      ],
      correctId: "down",
      feedback: {
        correct: {
          nontech: "Right. With every kitchen in one building, a power cut there leaves no kitchen at all.",
          tech: "Right. The load balancer only sends traffic to healthy targets, and both are in the AZ that's down.",
        },
        wrong: {
          nontech: "Not quite. Nobody moves the kitchens or the customers for you. Try again.",
          tech: "Not quite. Nothing moves the instances or switches to another Region on its own. Try again.",
        },
      },
    },
    {
      id: "region-failover",
      prompt: {
        nontech: "The whole city runs into trouble. Are customers sent to a shop in another city on their own?",
        tech: "The entire ap-southeast-1 Region has an outage. Does traffic switch to Tokyo (ap-northeast-1) on its own?",
      },
      options: [
        {
          id: "you-set-up",
          label: {
            nontech: "No, you have to open a shop there and arrange to send customers over yourself",
            tech: "No, you have to run the app in the other Region and set it up yourself, for example with Route 53 DNS failover",
          },
        },
        { id: "always", label: { nontech: "Yes, that always happens on its own", tech: "Yes, AWS always switches between Regions for you" } },
        { id: "never", label: { nontech: "No, and there's no way to make it happen", tech: "No, and there's no way to make it happen" } },
      ],
      correctId: "you-set-up",
      feedback: {
        correct: {
          nontech: "Right. Opening in another city is something you plan yourself.",
          tech: "Right. Regions are isolated; failing over between them is something you build and configure yourself.",
        },
        wrong: {
          nontech: "Not quite. It can be done, but you have to prepare it yourself. Try again.",
          tech: "Not quite. Cross-Region failover is not automatic, but you can set it up yourself. Try again.",
        },
      },
    },
  ],
  sources: [
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html",
    "https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/availability-zones.html",
    "https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-availability-zones.html",
    "https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html",
    "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html",
    "https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-benefits.html",
    "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-availability-zone-balanced.html",
    "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-configuring.html",
  ],
  success: {
    nontech: "A building lost power, and the shop stayed open!",
    tech: "Multi-AZ: lose an AZ, and the app keeps running!",
  },
  ui: {
    actions: ACTIONS,
    acknowledge: ACK,
    trayLabel: { nontech: "Pick a kitchen to move", tech: "Pick an instance to move" },
    hints: {
      nontech: {
        restore: `Building A has no power. Press “${ACTIONS.nontech.restore}” to continue.`,
        pickFirst: `You haven't picked a kitchen yet. Tap “${instanceName.nontech("i-2")}” first, then tap an empty slot, or drag it onto the slot.`,
        oneZone: `Both kitchens are still in the same building. Put “${instanceName.nontech("i-2")}” in the empty slot in ${ZONE_NAME.nontech.b}.`,
      },
      tech: {
        restore: `AZ-a is down. Press “${ACTIONS.tech.restore}” to continue.`,
        pickFirst: `You haven't picked an instance yet. Tap “${instanceName.tech("i-2")}” first, then tap an empty slot, or drag it onto the slot.`,
        oneZone: `Both instances are still in the same AZ. Put “${instanceName.tech("i-2")}” in the empty slot in ${ZONE_NAME.tech.b}.`,
      },
    },
    goals: {
      nontech: ["See the shop close when every kitchen is in one building", "See the shop stay open with kitchens in two buildings"],
      tech: ["See the app go down when every instance is in one AZ", "See the app keep running with instances in two AZs"],
    },
    slotLabel: {
      nontech: { a: "Empty slot in Building A", b: "Empty slot in Building B", c: "Empty slot in Building C" },
      tech: { a: "Empty slot in AZ-a", b: "Empty slot in AZ-b", c: "Empty slot in AZ-c" },
    },
    zoneName: ZONE_NAME,
    zoneSteps,
    instanceName,
    zoneDown: { nontech: "No power", tech: "down" },
    regionName: { nontech: "One city", tech: "Region ap-southeast-1" },
    lbName: { nontech: "Doorman", tech: "ALB" },
    flow: {
      nontech: (served, total) => `Serving ${served}/${total} customers per round`,
      tech: (served, total) => `${served}/${total} requests/sec served`,
    },
    event: {
      failed: {
        nontech: (zone, served, total) =>
          served === 0
            ? `${ZONE_NAME.nontech[zone]} lost power: no kitchen can cook, ${served}/${total} customers served.`
            : `${ZONE_NAME.nontech[zone]} lost power: customers go to the remaining kitchen, ${served}/${total} customers served.`,
        tech: (zone, served, total) =>
          served === 0
            ? `${ZONE_NAME.tech[zone]} is down: no healthy targets left, ${served}/${total} requests/sec served.`
            : `${ZONE_NAME.tech[zone]} is down: the ALB sends requests to the remaining healthy target, ${served}/${total} requests/sec served.`,
      },
      restored: {
        nontech: (zone) => `${ZONE_NAME.nontech[zone]} has power again, and its kitchens are cooking.`,
        tech: (zone) => `${ZONE_NAME.tech[zone]} is back up, and its instances are healthy again.`,
      },
      moved: {
        nontech: (id, zone) => `${instanceName.nontech(id)} moved to ${ZONE_NAME.nontech[zone]}.`,
        tech: (id, zone) => `${instanceName.tech(id)} now runs in ${ZONE_NAME.tech[zone]}.`,
      },
      sameZone: {
        nontech: (id, zone) => `${instanceName.nontech(id)} is still in ${ZONE_NAME.nontech[zone]}.`,
        tech: (id, zone) => `${instanceName.tech(id)} is still in ${ZONE_NAME.tech[zone]}.`,
      },
    },
    regionMap: {
      title: { nontech: "Shops in other cities", tech: "A few AWS Regions" },
      note: {
        nontech:
          "Each dot is a city where you could open a shop. Customers don't get sent to another city on their own: you have to open kitchens there and arrange it yourself.",
        tech: "Each dot is a separate Region with several AZs inside. Moving traffic between Regions is not automatic: you have to run the app in the other Region and set it up yourself, for example with Route 53 DNS failover.",
      },
      here: { nontech: "Your shop is here", tech: "Your app runs here" },
      regions: [
        { code: "ap-southeast-1", name: { nontech: "Singapore", tech: "Asia Pacific (Singapore)" } },
        { code: "ap-northeast-1", name: { nontech: "Tokyo", tech: "Asia Pacific (Tokyo)" } },
        { code: "eu-central-1", name: { nontech: "Frankfurt", tech: "Europe (Frankfurt)" } },
        { code: "us-east-1", name: { nontech: "Virginia", tech: "US East (N. Virginia)" } },
      ],
    },
  },
};
