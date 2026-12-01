import type { CloudContent } from "../types";

export const cloudContent: CloudContent = {
  hook: {
    nontech:
      "You're about to open a sandwich shop. Do you build one big kitchen of your own, or rent kitchen space and pay only for the seats you use?",
    tech: "Your app is about to go to production. Do you buy servers and run them yourself (on-premises), or rent capacity in the cloud and pay for what you use?",
  },
  steps: {
    nontech: {
      quiet:
        "Drag the crowd down low (15 or fewer). Look at the kitchen you built: empty seats sit idle, yet it costs exactly what it does on a busy day.",
      busy: "Now drag the crowd up high (70 or more) and wait a moment. The kitchen you built can only serve as many people as it was built for, so the rest walk away. The rented kitchen expands, but that takes a little while.",
      done: "The rented kitchen now has room for everyone. Keep dragging up and down and compare the two cost meters: if the shop is busy all day, renting isn't necessarily the cheaper option.",
    },
    tech: {
      quiet:
        "Drag traffic down low (15 or less). The on-premises server still runs at the full capacity you bought: the extra sits idle, and you still pay for it.",
      busy: "Now push traffic up high (70 or more) and wait. The on-premises server can only handle the capacity you bought, so the excess is dropped. The cloud side adds capacity to match demand, but that takes a few minutes.",
      done: "Cloud capacity has caught up with demand. Keep dragging up and down and compare the two cost meters: the cloud is pay-as-you-go, but under a full, steady load it isn't necessarily cheaper.",
    },
  },
  goals: {
    nontech: {
      quiet: "Drag the crowd down low",
      busy: "Drag the crowd up high",
    },
    tech: {
      quiet: "Drag traffic down low",
      busy: "Push traffic up high",
    },
  },
  hints: {
    nontech: {
      quiet: "Still fairly busy. Drag it lower (15 or fewer) to see how many seats your own kitchen leaves empty.",
      busy: "Not busy enough yet. Drag it higher (70 or more) to see how many customers your own kitchen turns away.",
    },
    tech: {
      quiet: "Traffic isn't low enough yet. Drag it lower (15 or less) to see how much of the on-premises server sits idle.",
      busy: "Traffic isn't high enough yet. Push it higher (70 or more) to see how many requests the on-premises server drops.",
    },
  },
  explanation: {
    nontech: [
      "Building your own kitchen means picking its size up front, before you know how busy you'll be. Build it small and customers walk away on busy days; build it big and empty seats still cost money on quiet days.",
      "Renting means paying for the seats you're using: fewer customers, you scale the kitchen down; more customers, you scale it up. But expanding still takes a little while to set up. It doesn't happen at the push of a button.",
      "Renting doesn't always win, either. In this example, each rented seat costs a bit more than a seat you built yourself, so if the shop is packed evenly all day, your own kitchen ends up costing less. Renting pays off most when the crowd rises and falls unpredictably.",
    ],
    tech: [
      "On-premises, you invest in servers before you know how you'll use them, and you have to guess capacity in advance. Guess high and you pay for idle resources; guess low and you hit limited capacity and drop requests.",
      "The cloud is pay-as-you-go: you pay only when you consume resources, and only for how much you consume. Upfront investment becomes a variable expense, and you stop guessing capacity: you scale up or down as demand changes, but with a few minutes' notice, not the moment you click.",
      "The cloud isn't cheaper in every case. With the illustrative prices in this simulation, each unit of cloud capacity costs a little more, so under a full, steady load all day, owning the servers costs less. The cloud pays off most when load rises and falls in ways that are hard to predict.",
    ],
  },
  quiz: [
    {
      id: "idle-cost",
      prompt: {
        nontech: "On a quiet day, what does the kitchen you built cost you?",
        tech: "When traffic is low, what does the on-premises server cost you?",
      },
      options: [
        {
          id: "near-zero",
          label: {
            nontech: "Almost nothing, since there are no customers",
            tech: "Close to zero, since there are no requests",
          },
        },
        {
          id: "same",
          label: {
            nontech: "The same as a busy day, because it was built for that size",
            tech: "The same as at peak, because you already paid for that capacity",
          },
        },
      ],
      correctId: "same",
      feedback: {
        correct: {
          nontech: "Right. Empty seats are still money already spent.",
          tech: "Right. Capacity you've bought still costs money while it sits idle.",
        },
        wrong: {
          nontech: "Not quite. Once the kitchen is built, it costs money even when it's empty. Try again.",
          tech: "Not quite. A server you've bought still costs money when traffic is low. Try again.",
        },
      },
    },
    {
      id: "always-cheaper",
      prompt: {
        nontech: "Is renting a kitchen cheaper than building one, no matter what?",
        tech: "Is the cloud cheaper than on-premises servers, no matter what?",
      },
      options: [
        {
          id: "yes",
          label: {
            nontech: "Yes, renting saves money every time",
            tech: "Yes, in every case",
          },
        },
        {
          id: "depends",
          label: {
            nontech:
              "Not necessarily. Renting wins when the crowd rises and falls; if the shop is full all day, building your own can cost less",
            tech: "Not necessarily. The cloud wins when load rises and falls; under a full, steady load all day, owning can cost less",
          },
        },
        {
          id: "instant",
          label: {
            nontech: "Yes, and the rented kitchen expands the second customers arrive",
            tech: "Yes, and new capacity is there the moment you click",
          },
        },
      ],
      correctId: "depends",
      feedback: {
        correct: {
          nontech: "Right. The win with renting is paying for the seats you use, not that it's cheaper every time.",
          tech: "Right. The advantage is paying for what you use and not having to guess capacity, not being cheaper in every case.",
        },
        wrong: {
          nontech:
            "Not quite. If the shop is busy all day, building your own can cost less, and expanding a rented kitchen takes a little while too. Try again.",
          tech: "Not quite. Under a full, steady load, owning can cost less, and adding capacity takes a few minutes too. Try again.",
        },
      },
    },
  ],
  sources: ["https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html"],
  success: {
    nontech: "You've seen the difference between building a kitchen and renting one!",
    tech: "You've seen the difference between on-premises and the cloud!",
  },
  ui: {
    demandLabel: { nontech: "Customers", tech: "Traffic (requests/second)" },
    costLabel: {
      nontech: "Relative cost (not real money)",
      tech: "Relative cost (illustrative, not AWS prices)",
    },
    sideTitle: {
      nontech: { onprem: "Build your own", cloud: "Rent a kitchen" },
      tech: { onprem: "On-premises server", cloud: "Cloud / EC2" },
    },
    clients: { nontech: "Customers", tech: "Users" },
    capacity: { nontech: (n) => `Room for ${n}`, tech: (n) => `capacity ${n}` },
    idle: { nontech: (n) => `${n} empty ${n === 1 ? "seat" : "seats"}`, tech: (n) => `${n} idle` },
    dropped: { nontech: (n) => `${n} walked away`, tech: (n) => `${n} req/s dropped` },
    adjusting: { nontech: "Expanding the rented kitchen…", tech: "Adjusting capacity…" },
    meter: { nontech: "Cost", tech: "Cost" },
  },
};
