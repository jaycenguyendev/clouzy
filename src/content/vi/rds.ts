import type { RdsContent } from "../types";

const isNew = (id: string) => Number(id.slice(1) || "1") > 1;
const kitchen = (id: string) => `bếp ${id[0]}${isNew(id) ? " mới" : ""}`;
const Kitchen = (id: string) => `B${kitchen(id).slice(1)}`;

const ACTIONS = {
  nontech: { order: "Đặt món ở bếp A", lookup: "Tra đơn ở bếp B", replace: "Thay bếp A" },
  tech: { order: "Ghi đơn qua server A", lookup: "Đọc đơn từ server B", replace: "Thay server A" },
};

export const rdsContent: RdsContent = {
  hook: {
    nontech:
      "Quán có hai bếp, mỗi bếp ghi đơn vào một cuốn sổ riêng để ngay trên bếp. Khách đặt ở bếp này, lần sau hỏi bếp kia thì sao? Bếp bị dỡ đi thì cuốn sổ ra sao?",
    tech: "App của bạn chạy trên hai EC2 instance, mỗi instance tự lưu đơn hàng ngay trên chính nó. Chuyện gì xảy ra khi request sau rơi vào server khác, hoặc khi một instance bị thay?",
  },
  steps: {
    nontech: {
      local: `Mỗi bếp tự ghi đơn vào sổ riêng trên bếp. Bấm “${ACTIONS.nontech.order}”, rồi “${ACTIONS.nontech.lookup}”: bếp B có thấy đơn không? Sau đó bấm “${ACTIONS.nontech.replace}” (dỡ bếp cũ, dựng bếp mới) để xem sổ của bếp A ra sao.`,
      placeDb:
        "Sổ để trên bếp thì bếp khác không tra được, và bếp bị dỡ là mất sổ. Kéo “Sổ chung” thả vào ô trống (hoặc chạm “Sổ chung” rồi chạm ô trống). Các đơn còn trong sổ bếp sẽ được chép sang.",
      shared: `Giờ hai bếp cùng ghi vào một sổ chung. Lặp lại: bấm “${ACTIONS.nontech.order}”, “${ACTIONS.nontech.lookup}”, rồi “${ACTIONS.nontech.replace}”.`,
      done: "Bếp nào cũng tra được đơn, thay bếp cũng không mất đơn. Bếp chỉ lo nấu, sổ sách cất riêng.",
    },
    tech: {
      local: `Hai app server A và B, mỗi server lưu đơn hàng ngay trên instance của nó. Bấm “${ACTIONS.tech.order}”, rồi “${ACTIONS.tech.lookup}”: B có thấy đơn không? Sau đó bấm “${ACTIONS.tech.replace}” (terminate A, launch instance mới thay vào) để xem đơn A đang giữ ra sao.`,
      placeDb:
        "Dữ liệu nằm trên từng instance thì server khác không đọc được, và mất theo instance bị thay. Kéo “Amazon RDS” thả vào ô trống (hoặc chạm “Amazon RDS” rồi chạm ô trống). Đơn đang có trên các server sẽ được chuyển vào database.",
      shared: `Giờ cả hai server đọc ghi cùng một database. Lặp lại: bấm “${ACTIONS.tech.order}”, “${ACTIONS.tech.lookup}”, rồi “${ACTIONS.tech.replace}”.`,
      done: "Server không còn giữ dữ liệu (stateless): đọc ở server nào cũng thấy đơn, và thay server không mất đơn.",
    },
  },
  goals: {
    nontech: {
      local: "Thử sổ riêng của từng bếp",
      placeDb: "Đặt “Sổ chung” vào ô trống",
      shared: "Thử lại với sổ chung",
    },
    tech: {
      local: "Thử lưu đơn trên từng server",
      placeDb: "Đặt Amazon RDS vào ô trống",
      shared: "Thử lại với database chung",
    },
  },
  hints: {
    nontech: {
      placeDb: "Bạn chưa cầm sổ. Chạm “Sổ chung” trước rồi chạm ô trống, hoặc kéo “Sổ chung” thả vào ô.",
    },
    tech: {
      placeDb: "Bạn chưa chọn database. Chạm “Amazon RDS” trước rồi chạm ô trống, hoặc kéo “Amazon RDS” thả vào ô.",
    },
  },
  explanation: {
    nontech: [
      "Sổ để ngay trên bếp thì chỉ bếp đó đọc được. Khách đặt ở bếp A, lần sau hỏi bếp B thì bếp B không biết gì. Bếp A bị dỡ đi để dựng bếp mới thì cuốn sổ đi theo bếp cũ.",
      "Cách làm đúng là bếp chỉ lo nấu, không giữ sổ. Khi đó thêm bếp hay thay bếp lúc nào cũng được, vì bếp nào cũng tra cùng một cuốn sổ chung.",
      "Thuê người giữ sổ chung chuyên nghiệp thì họ lo luôn việc sao lưu sổ và sửa chữa. Nếu bạn muốn (tuỳ chọn), họ giữ thêm một cuốn sổ dự phòng ở toà nhà khác, luôn chép giống hệt cuốn chính: cuốn chính có chuyện thì họ tự chuyển sang cuốn dự phòng.",
    ],
    tech: [
      "Dữ liệu chỉ ghi trên một instance thì server khác không đọc được. Khi instance bị terminate, root EBS volume tạo lúc launch mặc định bị xoá theo (thuộc tính DeleteOnTermination), còn dữ liệu trên instance store bị xoá khi instance stop hoặc terminate. Stop một instance chạy bằng EBS thì dữ liệu trên EBS vẫn còn, nhưng Auto Scaling mặc định bỏ bớt hoặc thay instance bằng cách terminate chứ không stop.",
      "Vì vậy app server nên stateless: không giữ dữ liệu cần lâu dài trên chính nó. Khi đó Auto Scaling thêm instance, hoặc thay instance hỏng bằng instance mới, lúc nào cũng được, và request vào server nào cũng xử lý được vì mọi server cùng đọc ghi một database chung.",
      "Amazon RDS là dịch vụ database quan hệ được quản lý: RDS lo backup (có backup tự động), vá phần mềm database, tự phát hiện lỗi và khôi phục. Multi-AZ là tuỳ chọn: với Multi-AZ DB instance deployment, RDS giữ một standby đồng bộ ở Availability Zone khác và tự failover sang standby khi primary gặp sự cố; standby này chỉ để dự phòng, không dùng để đọc dữ liệu. Còn Multi-AZ DB cluster deployment có hai standby, và các standby đó vừa để failover vừa đọc được.",
    ],
  },
  quiz: [
    {
      id: "other-server",
      prompt: {
        nontech: "Khách đặt món ở bếp A, sổ để trên bếp A. Lần sau khách hỏi bếp B. Bếp B trả lời sao?",
        tech: "Đơn được lưu ngay trên instance của server A. Request đọc đơn rơi vào server B. Kết quả?",
      },
      options: [
        { id: "synced", label: { nontech: "Bếp B tự biết vì hai bếp cùng quán", tech: "B tự đồng bộ với A nên thấy đơn" } },
        {
          id: "miss",
          label: { nontech: "Bếp B không thấy đơn, vì sổ nằm ở bếp A", tech: "B không thấy đơn, vì dữ liệu chỉ nằm trên A" },
        },
        { id: "error", label: { nontech: "Bếp B đóng cửa luôn", tech: "Request bị từ chối vì sai server" } },
      ],
      correctId: "miss",
      feedback: {
        correct: {
          nontech: "Đúng. Sổ riêng của bếp nào thì chỉ bếp đó đọc được.",
          tech: "Đúng. Dữ liệu lưu trên một instance thì instance khác không đọc được.",
        },
        wrong: {
          nontech: "Chưa đúng. Sổ để trên bếp A thì bếp B không đọc được. Thử lại nhé.",
          tech: "Chưa đúng. Không có gì tự đồng bộ giữa hai instance cả. Thử lại nhé.",
        },
      },
    },
    {
      id: "replace",
      prompt: {
        nontech: "Bếp A bị dỡ để dựng bếp mới. Cuốn sổ để trên bếp A thì sao?",
        tech: "Auto Scaling thay một instance hỏng bằng instance mới. Đơn chỉ lưu trên root EBS volume (DeleteOnTermination để mặc định) của instance cũ thì sao?",
      },
      options: [
        { id: "moved", label: { nontech: "Tự chuyển sang bếp mới", tech: "Tự chuyển sang instance mới" } },
        { id: "backup", label: { nontech: "Quán tự chụp lại sổ trước khi dỡ", tech: "AWS tự tạo snapshot trước khi xoá" } },
        { id: "lost", label: { nontech: "Mất theo bếp cũ", tech: "Bị xoá cùng instance cũ" } },
      ],
      correctId: "lost",
      feedback: {
        correct: {
          nontech: "Đúng. Sổ để trên bếp thì đi theo bếp.",
          tech: "Đúng. Root volume tạo lúc launch mặc định bị xoá khi instance bị terminate.",
        },
        wrong: {
          nontech: "Chưa đúng. Không ai mang sổ sang bếp mới cả. Thử lại nhé.",
          tech: "Chưa đúng. Instance mới khởi động với ổ đĩa mới, còn root volume cũ bị xoá. Thử lại nhé.",
        },
      },
    },
    {
      id: "managed",
      prompt: {
        nontech: "Thuê người giữ sổ chung chuyên nghiệp, việc nào họ lo thay bạn?",
        tech: "Dùng Amazon RDS thay vì tự cài database trên EC2, việc nào RDS lo thay bạn?",
      },
      options: [
        {
          id: "ops",
          label: {
            nontech: "Sao lưu sổ, sửa chữa, và chuyển sang sổ dự phòng nếu bạn thuê thêm",
            tech: "Backup, vá phần mềm database, và failover sang standby nếu bật Multi-AZ",
          },
        },
        { id: "menu", label: { nontech: "Nghĩ món mới cho quán", tech: "Tối ưu các câu SQL của app" } },
        { id: "design", label: { nontech: "Quyết định sổ ghi những cột gì", tech: "Thiết kế bảng cho app" } },
      ],
      correctId: "ops",
      feedback: {
        correct: {
          nontech: "Đúng. Họ lo việc giữ sổ, bạn lo việc bán hàng.",
          tech: "Đúng. RDS lo phần vận hành database; câu SQL và thiết kế bảng vẫn là việc của bạn.",
        },
        wrong: {
          nontech: "Chưa đúng. Người giữ sổ lo việc giữ sổ, còn món ăn và cách ghi là việc của quán. Thử lại nhé.",
          tech: "Chưa đúng. Tối ưu câu SQL và thiết kế bảng vẫn là việc của bạn. Thử lại nhé.",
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
    nontech: "Sổ chung giữ đơn an toàn, bếp nào cũng tra được!",
    tech: "Server đã stateless, đơn nằm an toàn trong database chung!",
  },
  ui: {
    actions: ACTIONS,
    next: {
      nontech: {
        local: {
          order: `Bếp A đang không giữ đơn mới nhất. Bấm “${ACTIONS.nontech.order}”.`,
          lookup: `Bếp A đang giữ đơn mới nhất. Bấm “${ACTIONS.nontech.lookup}” xem bếp B có thấy không.`,
          replace: `Bếp B không thấy đơn của bếp A. Giờ bấm “${ACTIONS.nontech.replace}” xem sổ bếp A ra sao.`,
        },
        shared: {
          order: `Cần một đơn mới từ bếp A hiện tại. Bấm “${ACTIONS.nontech.order}”.`,
          lookup: `Đơn mới nhất đã nằm trong sổ chung. Bấm “${ACTIONS.nontech.lookup}”.`,
          replace: `Bếp B tra được đơn. Giờ bấm “${ACTIONS.nontech.replace}” xem đơn còn không.`,
        },
      },
      tech: {
        local: {
          order: `Server A đang không giữ đơn mới nhất. Bấm “${ACTIONS.tech.order}”.`,
          lookup: `Server A đang giữ đơn mới nhất. Bấm “${ACTIONS.tech.lookup}” xem B có thấy không.`,
          replace: `B không thấy đơn của A. Giờ bấm “${ACTIONS.tech.replace}” xem đơn trên A ra sao.`,
        },
        shared: {
          order: `Cần một đơn mới ghi qua server A hiện tại. Bấm “${ACTIONS.tech.order}”.`,
          lookup: `Đơn mới nhất đã nằm trong database. Bấm “${ACTIONS.tech.lookup}”.`,
          replace: `B đọc được đơn. Giờ bấm “${ACTIONS.tech.replace}” xem đơn còn không.`,
        },
      },
    },
    goals: {
      nontech: {
        local: ["Bếp B không thấy đơn đặt ở bếp A", "Thay bếp A thì mất sổ của bếp A"],
        shared: ["Bếp B tra được đơn đặt ở bếp A", "Thay bếp A mà đơn vẫn còn"],
      },
      tech: {
        local: ["Server B không thấy đơn ghi qua A", "Thay server A thì mất đơn A đang giữ"],
        shared: ["Server B đọc được đơn ghi qua A", "Thay server A mà đơn vẫn còn"],
      },
    },
    trayLabel: { nontech: "Cất sổ ra khỏi bếp", tech: "Thêm database dùng chung" },
    paletteLabel: { nontech: "Sổ chung", tech: "Amazon RDS" },
    slotLabel: { nontech: "Ô đặt sổ chung", tech: "Ô cho database" },
    clients: { nontech: "Khách", tech: "Users" },
    serverName: {
      nontech: (slot, generation) => `Bếp ${slot}${generation > 1 ? " mới" : ""}`,
      tech: (slot, generation) => `server ${slot}${generation > 1 ? ` (${slot}${generation})` : ""}`,
    },
    localBook: { nontech: (n) => `Sổ bếp: ${n} đơn`, tech: (n) => `local: ${n} đơn` },
    stateless: { nontech: "Không giữ sổ", tech: "stateless" },
    databaseName: { nontech: "Sổ chung", tech: "Amazon RDS" },
    databaseBook: { nontech: (n) => `${n} đơn`, tech: (n) => `primary · ${n} đơn` },
    standby: { nontech: ["Sổ dự phòng", "(tuỳ chọn)"], tech: ["standby Multi-AZ", "(tuỳ chọn)"] },
    orderName: { nontech: (id) => `đơn số ${id.slice(4)}`, tech: (id) => id },
    event: {
      placed: {
        nontech: (server, order, shared) =>
          shared ? `${Kitchen(server)} ghi ${order} vào sổ chung.` : `${Kitchen(server)} ghi ${order} vào sổ riêng của mình.`,
        tech: (server, order, shared) =>
          shared ? `POST qua server ${server}: ${order} ghi vào database.` : `POST qua server ${server}: ${order} lưu trên chính instance ${server}.`,
      },
      found: {
        nontech: (server, order) => `${Kitchen(server)} tra sổ: thấy ${order}.`,
        tech: (server, order) => `GET từ server ${server}: thấy ${order}.`,
      },
      missing: {
        nontech: (server, order) => `${Kitchen(server)} tra sổ: không thấy ${order}.`,
        tech: (server, order) => `GET từ server ${server}: không thấy ${order}.`,
      },
      replaced: {
        nontech: (oldServer, _newServer, lost) =>
          `Đã dỡ ${kitchen(oldServer)}, dựng bếp mới thay vào. ${lost > 0 ? `${lost} đơn trong sổ bếp cũ mất theo.` : "Không mất đơn nào."}`,
        tech: (oldServer, newServer, lost) =>
          `Đã terminate server ${oldServer}, launch ${newServer} thay vào. ${lost > 0 ? `${lost} đơn chỉ nằm trên ${oldServer} đã mất.` : "Không mất đơn nào."}`,
      },
      moved: {
        nontech: (n) => `Đã chép ${n} đơn sang sổ chung.`,
        tech: (n) => `Đã chuyển ${n} đơn từ các server vào database.`,
      },
    },
  },
};
