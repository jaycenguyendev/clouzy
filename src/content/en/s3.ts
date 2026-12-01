import { BUCKET } from "@/sim/s3/engine";
import type { S3Content } from "../types";

export const s3Content: S3Content = {
  hook: {
    nontech:
      "The sandwich shop has food photos, a promo video and a menu that need to live somewhere. You take them to a practically bottomless storage room: hand something in, get a ticket back.",
    tech: "Your app has images, videos and PDFs to store. On AWS, you create an S3 bucket and upload each file into it as an object.",
  },
  steps: {
    nontech: {
      upload:
        "Drag an item into the storage room (or tap the item, then tap the storage room). For every item you hand in, you get a ticket with that item's exact name on it. Hand in at least 2 items with different names.",
      retrieve: "The storage room is holding your things. Press “Pick up” on a ticket to get that item back.",
      done: "Show the ticket and you get the right item. Try handing in more, or hand in a new item with the same name to see the old one get replaced.",
    },
    tech: {
      upload:
        "Drag a file onto the bucket (or tap the file, then tap the bucket). Each upload is stored by S3 as an object, and you get a card showing its key and URL. Upload at least 2 files with different keys.",
      retrieve: "The bucket has objects now. Press GET on a card to fetch that object by its key.",
      done: "You fetched an object by its key. Try uploading more, or upload a new file with the same key to see the old object get overwritten.",
    },
  },
  goals: {
    nontech: {
      upload: "Hand in 2 different items",
      retrieve: "Pick one up by ticket",
    },
    tech: {
      upload: "Upload 2 files, different keys",
      retrieve: "GET an object by key",
    },
  },
  hints: {
    nontech: {
      upload:
        "The storage room only has 1 item. Hand in another one with a different name: an item with the same name just replaces the old one instead of adding a new one.",
    },
    tech: {
      upload:
        "The bucket only has 1 object. Upload another file with a different key: uploading to the same key just overwrites the old object instead of creating a new one.",
    },
  },
  explanation: {
    nontech: [
      "The storage room doesn't care what you hand in: photos, videos or paperwork are all fine. You walk away with a ticket that has the item's exact name on it, and the storage room finds the item by that exact name.",
      "A name with a / in it, like photos/sandwich.jpg, is just one long name. There's no separate shelf called “photos”. Hand in something with the same name as an item already there, and the new one simply replaces the old one.",
      "The storage room keeps each item in several places, so things are very hard to lose, and you can keep handing things in, practically without limit. By default, what's in the storage room is yours alone: without your permission, having the address isn't enough to get anything out.",
    ],
    tech: [
      "Amazon S3 is an object storage service. You create a bucket (give it a name, choose a Region), then upload data into it as objects: an object is a file plus any metadata that describes the file. Each object has a key, the unique identifier for the object within the bucket, and an address of the form https://<bucket>.s3.<region>.amazonaws.com/<key>.",
      "General purpose buckets have a flat structure: the key photos/sandwich.jpg is a single object, and the / is just part of its name. The console uses prefixes and the / delimiter to show them as if they were folders. Versioning is not enabled on a bucket by default, so uploading to an existing key overwrites the old object; turn on S3 Versioning and S3 keeps older versions so you can restore them.",
      "S3 Standard is designed for 99.999999999% durability over a given year, storing objects redundantly on multiple devices across at least three Availability Zones. You can store any amount of data and any number of objects, so capacity is practically unlimited. By default, buckets and objects are private: a URL only works once you grant access (for example, with a bucket policy or an IAM policy).",
    ],
  },
  quiz: [
    {
      id: "find-by-key",
      prompt: {
        nontech: "To get back something you handed in, what do you give the storage room?",
        tech: "To get an object back from a bucket, what does S3 need to know?",
      },
      options: [
        { id: "order", label: { nontech: "The time you dropped it off", tech: "The order it was uploaded in" } },
        { id: "key", label: { nontech: "The ticket with the item's name", tech: "The object's key" } },
        { id: "size", label: { nontech: "A description of how big it is", tech: "The file size" } },
      ],
      correctId: "key",
      feedback: {
        correct: {
          nontech: "Right. The ticket has the item's name, and the storage room finds it by that name.",
          tech: "Right. The key is the object's unique identifier within the bucket.",
        },
        wrong: {
          nontech: "Not quite. The storage room finds things by the name on the ticket. Try again.",
          tech: "Not quite. S3 finds objects by key. Try again.",
        },
      },
    },
    {
      id: "same-key",
      prompt: {
        nontech:
          "The storage room is holding “photos/sandwich.jpg”. You hand in a new photo also named “photos/sandwich.jpg”. What happens?",
        tech: "A bucket without versioning already has the object photos/sandwich.jpg. What happens when you upload a new file with the same key?",
      },
      options: [
        {
          id: "replace",
          label: {
            nontech: "The new photo replaces the old one, and there's still only one item with that name",
            tech: "The new object overwrites the old one, and there's still only one object with that key",
          },
        },
        {
          id: "copy",
          label: {
            nontech: "The storage room renames it to photo number 2",
            tech: "S3 renames the key to photos/sandwich (1).jpg",
          },
        },
        {
          id: "reject",
          label: {
            nontech: "The storage room refuses it because the name is taken",
            tech: "S3 rejects it because the key already exists",
          },
        },
      ],
      correctId: "replace",
      feedback: {
        correct: {
          nontech: "Right. Same name, so the new item replaces the old one.",
          tech: "Right. Without versioning, uploading to the same key overwrites the old object.",
        },
        wrong: {
          nontech: "Not quite. The storage room goes by name, so with the same name the new item replaces the old one. Try again.",
          tech: "Not quite. The key identifies the object, so uploading to the same key overwrites it. Try again.",
        },
      },
    },
    {
      id: "private",
      prompt: {
        nontech: "You give a stranger the address of one of your items. Can they collect it?",
        tech: "Right after uploading, you send the object's URL to someone else. Can they open it?",
      },
      options: [
        {
          id: "open",
          label: { nontech: "Yes, the address is all they need", tech: "Yes, the URL is all they need" },
        },
        {
          id: "need-permission",
          label: {
            nontech: "No, by default your things are yours alone; they need your permission",
            tech: "No, objects are private by default; they need to be granted permission",
          },
        },
      ],
      correctId: "need-permission",
      feedback: {
        correct: {
          nontech: "Right. Having the address isn't enough; they need your permission.",
          tech: "Right. By default, buckets and objects are private and can be accessed only once permission is granted.",
        },
        wrong: {
          nontech: "Not quite. By default, what's in the storage room is yours alone. Try again.",
          tech: "Not quite. Objects are private by default, and the URL only works with permission. Try again.",
        },
      },
    },
  ],
  sources: [
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html",
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html",
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html",
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/upload-objects.html",
  ],
  success: {
    nontech: "You handed things in, got your tickets and picked up the right item!",
    tech: "You uploaded objects to a bucket and fetched one back by its key!",
  },
  ui: {
    files: [
      { id: "photo", key: "photos/sandwich.jpg", sizeKb: 800 },
      { id: "video", key: "videos/promo.mp4", sizeKb: 9000 },
      { id: "menu", key: "menu.pdf", sizeKb: 120 },
      { id: "photo-new", key: "photos/sandwich.jpg", sizeKb: 900 },
    ],
    fileName: {
      nontech: { photo: "Sandwich photo", video: "Promo video", menu: "Menu", "photo-new": "New sandwich photo" },
      tech: {
        photo: "photos/sandwich.jpg",
        video: "videos/promo.mp4",
        menu: "menu.pdf",
        "photo-new": "photos/sandwich.jpg (new)",
      },
    },
    trayLabel: { nontech: "Things to store", tech: "Files on your computer" },
    bucketName: { nontech: "Storage room", tech: BUCKET },
    bucketTarget: { nontech: "Hand in to the storage room", tech: "Upload to bucket" },
    ticketsLabel: { nontech: "Your tickets", tech: "Objects in the bucket" },
    noTickets: { nontech: "Nothing handed in yet.", tech: "The bucket is empty." },
    keyLabel: { nontech: "Name on ticket", tech: "Key" },
    urlLabel: { nontech: "Item address", tech: "URL" },
    privateNote: {
      nontech: "Only people you allow can collect things with this address.",
      tech: "Objects are private by default: this URL only works for requests that have permission.",
    },
    overwritten: {
      nontech: (n) => `Replaced with the new item (hand-in #${n})`,
      tech: (n) => `Overwritten (write #${n}); versioning is off, so the old copy is gone`,
    },
    retrieve: { nontech: (name) => `Pick up ${name}`, tech: (key) => `GET ${key}` },
    retrieved: { nontech: (name) => `You picked up: ${name}`, tech: (key) => `Downloaded ${key} to your computer with GET` },
    retrieveButton: { nontech: "Pick up", tech: "GET" },
    pickFileFirst: {
      nontech: "You haven't picked an item yet. Pick one first, then tap the storage room, or drag the item into the storage room.",
      tech: "You haven't picked a file yet. Pick one first, then tap the bucket, or drag the file onto the bucket.",
    },
    lockedTickets: {
      nontech: "Hand in 2 items with different names before picking anything up.",
      tech: "Upload 2 objects with different keys before you GET one.",
    },
  },
};
