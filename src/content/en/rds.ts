import type { RdsContent } from "../types";

const isNew = (id: string) => Number(id.slice(1) || "1") > 1;
const kitchen = (id: string) => `${isNew(id) ? "the new " : ""}kitchen ${id[0]}`;
const Kitchen = (id: string) => kitchen(id).charAt(0).toUpperCase() + kitchen(id).slice(1);
const orders = (n: number) => `${n} order${n === 1 ? "" : "s"}`;

const ACTIONS = {
  nontech: { order: "Order at kitchen A", lookup: "Check at kitchen B", replace: "Replace kitchen A" },
  tech: { order: "Write order via server A", lookup: "Read order from server B", replace: "Replace server A" },
};

export const rdsContent: RdsContent = {
  hook: {
    nontech:
      "The shop has two kitchens, and each one writes its orders in its own book, kept right on the stove. What happens when a customer orders at one kitchen and later asks the other? And what happens to the book when a kitchen is torn down?",
    tech: "Your app runs on two EC2 instances, and each one stores orders on itself. What happens when the next request lands on the other server, or when an instance gets replaced?",
  },
  steps: {
    nontech: {
      local: `Each kitchen writes orders in its own book on the stove. Press “${ACTIONS.nontech.order}”, then “${ACTIONS.nontech.lookup}”: can kitchen B see the order? Then press “${ACTIONS.nontech.replace}” (tear down the old kitchen, build a new one) to see what happens to kitchen A's book.`,
      placeDb:
        "A book kept on the stove can't be read by the other kitchen, and it's lost when that kitchen is torn down. Drag “Shared book” onto the empty slot (or tap “Shared book”, then tap the slot). Orders already in the kitchen books will be copied over.",
      shared: `Now both kitchens write in one shared book. Try again: press “${ACTIONS.nontech.order}”, “${ACTIONS.nontech.lookup}”, then “${ACTIONS.nontech.replace}”.`,
      done: "Every kitchen can find every order, and replacing a kitchen loses nothing. The kitchens just cook; the books are kept somewhere else.",
    },
    tech: {
      local: `App servers A and B each store orders on their own instance. Press “${ACTIONS.tech.order}”, then “${ACTIONS.tech.lookup}”: can B see the order? Then press “${ACTIONS.tech.replace}” (terminate A and launch a new instance in its place) to see what happens to the orders A was holding.`,
      placeDb:
        "When data lives on each instance, other servers can't read it, and it disappears with the instance that gets replaced. Drag “Amazon RDS” onto the empty slot (or tap “Amazon RDS”, then tap the slot). Orders already on the servers will move into the database.",
      shared: `Now both servers read and write the same database. Try again: press “${ACTIONS.tech.order}”, “${ACTIONS.tech.lookup}”, then “${ACTIONS.tech.replace}”.`,
      done: "The servers no longer hold data (they're stateless): any server can read every order, and replacing a server loses nothing.",
    },
  },
  goals: {
    nontech: {
      local: "Test each kitchen's own book",
      placeDb: "Place the “Shared book”",
      shared: "Try again with the shared book",
    },
    tech: {
      local: "Test orders kept per server",
      placeDb: "Place Amazon RDS in the slot",
      shared: "Try again with the database",
    },
  },
  hints: {
    nontech: {
      placeDb: "You haven't picked up the book yet. Tap “Shared book” first, then tap the empty slot, or drag “Shared book” onto it.",
    },
    tech: {
      placeDb: "You haven't picked a database yet. Tap “Amazon RDS” first, then tap the empty slot, or drag “Amazon RDS” onto it.",
    },
  },
  explanation: {
    nontech: [
      "A book kept on a kitchen's stove can only be read by that kitchen. A customer orders at kitchen A, later asks kitchen B, and kitchen B knows nothing about it. When kitchen A is torn down to make room for a new one, the book goes with the old kitchen.",
      "The better way is for kitchens to just cook and keep no books. Then you can add or replace a kitchen at any time, because every kitchen checks the same shared book.",
      "Hire a professional bookkeeper for the shared book and they also take care of backups and repairs. If you want (it's optional), they keep a backup copy in another building that always matches the main book: if something happens to the main one, they switch to the backup for you.",
    ],
    tech: [
      "Data written to one instance can't be read by other servers. When an instance is terminated, the root EBS volume created at launch is deleted by default (the DeleteOnTermination attribute), and data on instance store volumes is lost when the instance is stopped or terminated. If you stop an EBS-backed instance, the data on EBS persists, but by default Auto Scaling terminates the instances it removes or replaces rather than stopping them.",
      "That's why app servers should be stateless: they don't keep long-lived data on themselves. Then Auto Scaling can add instances, or swap an unhealthy one for a new one, at any time, and any server can handle any request because every server reads and writes the same shared database.",
      "Amazon RDS is a managed relational database service: it handles backups (including automated backups), database software patching, automatic failure detection and recovery. Multi-AZ is optional: in a Multi-AZ DB instance deployment, RDS keeps one standby in a different Availability Zone, replicated synchronously, and fails over to it automatically when the primary has a problem; that standby is only there for failover and is not used for reads. A Multi-AZ DB cluster deployment has two standbys, which provide failover and can also be read from.",
    ],
  },
  quiz: [
    {
      id: "other-server",
      prompt: {
        nontech: "A customer orders at kitchen A, and the book sits on kitchen A's stove. Later the customer asks kitchen B. What does kitchen B say?",
        tech: "An order is stored on server A's instance. The request to read it lands on server B. What happens?",
      },
      options: [
        {
          id: "synced",
          label: { nontech: "Kitchen B just knows, since both kitchens are in the same shop", tech: "B syncs with A on its own, so it sees the order" },
        },
        {
          id: "miss",
          label: {
            nontech: "Kitchen B can't find the order, because the book is at kitchen A",
            tech: "B can't find the order, because the data only lives on A",
          },
        },
        { id: "error", label: { nontech: "Kitchen B shuts down", tech: "The request is rejected for hitting the wrong server" } },
      ],
      correctId: "miss",
      feedback: {
        correct: {
          nontech: "Right. A kitchen's own book can only be read by that kitchen.",
          tech: "Right. Data stored on one instance can't be read by another.",
        },
        wrong: {
          nontech: "Not quite. The book is on kitchen A's stove, so kitchen B can't read it. Try again.",
          tech: "Not quite. Nothing syncs between the two instances on its own. Try again.",
        },
      },
    },
    {
      id: "replace",
      prompt: {
        nontech: "Kitchen A is torn down to build a new one. What happens to the book on kitchen A's stove?",
        tech: "Auto Scaling replaces an unhealthy instance with a new one. What happens to orders stored only on the old instance's root EBS volume (DeleteOnTermination left at its default)?",
      },
      options: [
        { id: "moved", label: { nontech: "It moves to the new kitchen by itself", tech: "They move to the new instance automatically" } },
        { id: "backup", label: { nontech: "The shop copies the book before tearing down", tech: "AWS takes a snapshot before deleting the volume" } },
        { id: "lost", label: { nontech: "It goes with the old kitchen", tech: "They're deleted along with the old instance" } },
      ],
      correctId: "lost",
      feedback: {
        correct: {
          nontech: "Right. A book kept on the stove goes wherever the stove goes.",
          tech: "Right. By default, the root volume created at launch is deleted when the instance is terminated.",
        },
        wrong: {
          nontech: "Not quite. Nobody carries the book over to the new kitchen. Try again.",
          tech: "Not quite. The new instance boots with a fresh volume, and the old root volume is deleted. Try again.",
        },
      },
    },
    {
      id: "managed",
      prompt: {
        nontech: "You hire a professional bookkeeper for the shared book. What do they take off your hands?",
        tech: "You use Amazon RDS instead of installing a database on EC2 yourself. What does RDS take off your hands?",
      },
      options: [
        {
          id: "ops",
          label: {
            nontech: "Backing up the book, repairs, and switching to a backup book if you pay for one",
            tech: "Backups, database software patching, and failover to a standby if Multi-AZ is on",
          },
        },
        { id: "menu", label: { nontech: "Coming up with new dishes", tech: "Tuning your app's SQL queries" } },
        { id: "design", label: { nontech: "Deciding which columns the book has", tech: "Designing your app's tables" } },
      ],
      correctId: "ops",
      feedback: {
        correct: {
          nontech: "Right. They keep the books; you run the shop.",
          tech: "Right. RDS handles running the database; your SQL queries and table design are still yours.",
        },
        wrong: {
          nontech: "Not quite. The bookkeeper keeps the books; the food and what gets written down are up to the shop. Try again.",
          tech: "Not quite. Tuning SQL and designing tables are still your job. Try again.",
        },
      },
    },
  ],
  sources: [
    "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html",
    "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html",
    "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html",
    "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html",
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html",
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/preserving-volumes-on-termination.html",
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html",
    "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/how-ec2-instance-stop-start-works.html",
    "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html",
    "https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-benefits.html",
    "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_stateless.html",
  ],
  success: {
    nontech: "The shared book keeps every order safe, and any kitchen can find it!",
    tech: "The servers are stateless, and orders sit safely in a shared database!",
  },
  ui: {
    actions: ACTIONS,
    next: {
      nontech: {
        local: {
          order: `Kitchen A isn't holding the latest order. Press “${ACTIONS.nontech.order}”.`,
          lookup: `Kitchen A has the latest order. Press “${ACTIONS.nontech.lookup}” to see if kitchen B can find it.`,
          replace: `Kitchen B can't see kitchen A's order. Now press “${ACTIONS.nontech.replace}” to see what happens to kitchen A's book.`,
        },
        shared: {
          order: `You need a new order from the current kitchen A. Press “${ACTIONS.nontech.order}”.`,
          lookup: `The latest order is in the shared book. Press “${ACTIONS.nontech.lookup}”.`,
          replace: `Kitchen B found the order. Now press “${ACTIONS.nontech.replace}” to see if the order survives.`,
        },
      },
      tech: {
        local: {
          order: `Server A isn't holding the latest order. Press “${ACTIONS.tech.order}”.`,
          lookup: `Server A holds the latest order. Press “${ACTIONS.tech.lookup}” to see if B can find it.`,
          replace: `B can't see A's order. Now press “${ACTIONS.tech.replace}” to see what happens to the orders on A.`,
        },
        shared: {
          order: `You need a new order written through the current server A. Press “${ACTIONS.tech.order}”.`,
          lookup: `The latest order is in the database. Press “${ACTIONS.tech.lookup}”.`,
          replace: `B read the order. Now press “${ACTIONS.tech.replace}” to see if the order survives.`,
        },
      },
    },
    goals: {
      nontech: {
        local: ["Kitchen B can't see an order placed at kitchen A", "Replacing kitchen A loses kitchen A's book"],
        shared: ["Kitchen B finds an order placed at kitchen A", "Kitchen A is replaced and the order is still there"],
      },
      tech: {
        local: ["Server B can't see an order written via A", "Replacing server A loses the orders A held"],
        shared: ["Server B reads an order written via A", "Server A is replaced and the order is still there"],
      },
    },
    trayLabel: { nontech: "Move the book out of the kitchen", tech: "Add a shared database" },
    paletteLabel: { nontech: "Shared book", tech: "Amazon RDS" },
    slotLabel: { nontech: "Slot for the shared book", tech: "Slot for the database" },
    clients: { nontech: "Customers", tech: "Users" },
    serverName: {
      nontech: (slot, generation) => `${generation > 1 ? "New k" : "K"}itchen ${slot}`,
      tech: (slot, generation) => `server ${slot}${generation > 1 ? ` (${slot}${generation})` : ""}`,
    },
    localBook: { nontech: (n) => `Book: ${orders(n)}`, tech: (n) => `local: ${orders(n)}` },
    stateless: { nontech: "Keeps no book", tech: "stateless" },
    databaseName: { nontech: "Shared book", tech: "Amazon RDS" },
    databaseBook: { nontech: (n) => orders(n), tech: (n) => `primary · ${orders(n)}` },
    standby: { nontech: ["Backup book", "(optional)"], tech: ["Multi-AZ standby", "(optional)"] },
    orderName: { nontech: (id) => `order #${id.slice(4)}`, tech: (id) => id },
    event: {
      placed: {
        nontech: (server, order, shared) =>
          shared ? `${Kitchen(server)} wrote ${order} in the shared book.` : `${Kitchen(server)} wrote ${order} in its own book.`,
        tech: (server, order, shared) =>
          shared ? `POST via server ${server}: ${order} written to the database.` : `POST via server ${server}: ${order} stored on instance ${server} itself.`,
      },
      found: {
        nontech: (server, order) => `${Kitchen(server)} checked the book: found ${order}.`,
        tech: (server, order) => `GET from server ${server}: found ${order}.`,
      },
      missing: {
        nontech: (server, order) => `${Kitchen(server)} checked the book: ${order} not found.`,
        tech: (server, order) => `GET from server ${server}: ${order} not found.`,
      },
      replaced: {
        nontech: (oldServer, _newServer, lost) =>
          `Tore down ${kitchen(oldServer)} and built a new one in its place. ${lost > 0 ? `${orders(lost)} in the old kitchen's book went with it.` : "No orders were lost."}`,
        tech: (oldServer, newServer, lost) =>
          `Terminated server ${oldServer} and launched ${newServer} in its place. ${lost > 0 ? `${orders(lost)} stored only on ${oldServer} ${lost === 1 ? "is" : "are"} gone.` : "No orders were lost."}`,
      },
      moved: {
        nontech: (n) => `Copied ${orders(n)} into the shared book.`,
        tech: (n) => `Moved ${orders(n)} from the servers into the database.`,
      },
    },
  },
};
