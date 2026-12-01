import type { ZoneId } from "@/sim/az/types";
import type { AzContent } from "../types";

const ZONE_NAME = {
  nontech: { a: "Toà A", b: "Toà B", c: "Toà C" },
  tech: { a: "AZ-a", b: "AZ-b", c: "AZ-c" },
};

const ACTIONS = {
  nontech: { fail: "Cúp điện Toà A", restore: "Có điện lại Toà A" },
  tech: { fail: "Sập AZ-a", restore: "Khôi phục AZ-a" },
};

const ACK = { nontech: "Đã hiểu", tech: "Đã hiểu" };

const instanceName = {
  nontech: (id: string) => `Bếp ${id.slice(2)}`,
  tech: (id: string) => id,
};

const zoneSteps = {
  nontech: {
    failAgain: (zone: ZoneId) =>
      `Một bếp ở ${ZONE_NAME.nontech.a}, một bếp ở ${ZONE_NAME.nontech[zone]}. Bấm “${ACTIONS.nontech.fail}” lần nữa.`,
    region: (zone: ZoneId) =>
      `Quán vẫn bán nhờ bếp ở ${ZONE_NAME.nontech[zone]}, nhưng chỉ còn một bếp nên phục vụ được 20 trên 30 khách mỗi lượt. Bên dưới là vài thành phố có thể mở thêm quán. Xem xong bấm “${ACK.nontech}”.`,
  },
  tech: {
    failAgain: (zone: ZoneId) =>
      `Một instance ở ${ZONE_NAME.tech.a}, một ở ${ZONE_NAME.tech[zone]}. Bấm “${ACTIONS.tech.fail}” lần nữa.`,
    region: (zone: ZoneId) =>
      `App vẫn chạy nhờ instance ở ${ZONE_NAME.tech[zone]}, nhưng chỉ còn một instance nên phục vụ 20 trên 30 request/giây. Nếu dùng Auto Scaling trên nhiều AZ, nó có thể launch instance mới ở AZ còn sống để bù. Bên dưới là vài Region trên thế giới. Xem xong bấm “${ACK.tech}”.`,
  },
};

export const azContent: AzContent = {
  hook: {
    nontech:
      "Quán đã có hai bếp, nhưng cả hai nằm chung một toà nhà. Nếu toà đó cúp điện thì sao? Thử xem, rồi chia bếp sang toà khác trong cùng thành phố.",
    tech: "App của bạn có hai EC2 instance sau một Application Load Balancer, nhưng cả hai cùng nằm trong một Availability Zone. Nếu AZ đó gặp sự cố thì sao? Thử xem, rồi trải instance ra nhiều AZ.",
  },
  steps: {
    nontech: {
      concentrated: `Hai bếp đều ở ${ZONE_NAME.nontech.a}. Bấm “${ACTIONS.nontech.fail}” xem quán ra sao, rồi bấm “${ACTIONS.nontech.restore}”.`,
      spread: `Giờ chia bếp ra hai toà. Chạm “${instanceName.nontech("i-2")}” rồi chạm ô trống trong ${ZONE_NAME.nontech.b} (hoặc kéo “${instanceName.nontech("i-2")}” thả vào ô đó).`,
      failAgain: zoneSteps.nontech.failAgain("b"),
      region: zoneSteps.nontech.region("b"),
      done: "Bếp nằm ở nhiều toà: một toà cúp điện, quán vẫn mở cửa.",
    },
    tech: {
      concentrated: `Hai instance đều nằm trong ${ZONE_NAME.tech.a}. Bấm “${ACTIONS.tech.fail}” xem app ra sao, rồi bấm “${ACTIONS.tech.restore}”.`,
      spread: `Giờ trải instance ra hai AZ. Chạm “${instanceName.tech("i-2")}” rồi chạm ô trống trong ${ZONE_NAME.tech.b} (hoặc kéo “${instanceName.tech("i-2")}” thả vào ô đó).`,
      failAgain: zoneSteps.tech.failAgain("b"),
      region: zoneSteps.tech.region("b"),
      done: "App chạy trên nhiều AZ: một AZ sập, load balancer vẫn gửi request tới instance còn khoẻ.",
    },
  },
  goals: {
    nontech: {
      concentrated: "Cúp điện Toà A, bật lại",
      spread: "Chuyển một bếp sang toà khác",
      failAgain: "Cúp điện Toà A lần nữa",
      region: "Xem các thành phố khác",
    },
    tech: {
      concentrated: "Sập AZ-a, rồi khôi phục",
      spread: "Chuyển một instance sang AZ khác",
      failAgain: "Sập AZ-a lần nữa",
      region: "Xem các Region khác",
    },
  },
  hints: { nontech: {}, tech: {} },
  explanation: {
    nontech: [
      "Một thành phố có nhiều toà nhà, mỗi toà có đường điện, nước và dây mạng riêng, lại cách nhau đủ xa. Vì vậy một toà cúp điện thì các toà khác vẫn nấu bình thường.",
      "Người điều phối chỉ gửi khách tới bếp còn nấu được. Nếu mọi bếp nằm chung một toà, toà đó cúp điện là cả quán đóng cửa. Chia bếp ra nhiều toà thì quán vẫn bán, chỉ là còn ít bếp hơn nên phục vụ được ít khách hơn, cho tới khi dựng thêm bếp ở toà còn điện.",
      "Mở quán ở thành phố khác là chuyện lớn hơn nhiều: gần khách ở xa hơn, và vẫn còn quán nếu cả thành phố gặp chuyện. Nhưng không ai tự chuyển khách sang đó giúp bạn: bạn phải tự dựng bếp ở thành phố kia và tự sắp xếp việc đưa khách sang.",
    ],
    tech: [
      "Region là một vùng địa lý riêng biệt, ví dụ ap-southeast-1 ở Singapore. Mỗi Region có nhiều Availability Zone (AZ) tách biệt nhau, ít nhất ba AZ. Mỗi AZ gồm một hoặc nhiều data center riêng biệt, có nguồn điện, mạng và kết nối độc lập và dự phòng; các AZ trong một Region cách nhau đủ xa để một sự cố như mất điện, cháy hay lũ khó ảnh hưởng nhiều AZ cùng lúc.",
      "Load balancer theo dõi sức khoẻ các target và chỉ gửi traffic tới target khoẻ. Khi một AZ không dùng được, load balancer gửi traffic tới target khoẻ ở AZ khác mà nó đã bật. Vì thế đặt instance ở nhiều AZ giữ cho app chạy tiếp khi một AZ gặp sự cố; đặt hết vào một AZ thì AZ đó sập là cả app sập. Sức chứa vẫn giảm theo số instance còn lại (trong mô phỏng chỉ còn 20 trên 30 request/giây); Auto Scaling trải trên nhiều AZ có thể launch instance ở AZ khác để bù.",
      "Region thì khác: các Region tách biệt nhau và AWS không tự sao chép tài nguyên sang Region khác. Chuyển traffic sang Region khác không tự động: bạn phải tự chạy app ở Region đó và tự thiết lập việc chuyển, ví dụ health check và DNS failover của Route 53. Chọn Region gần người dùng giúp giảm độ trễ, hoặc để đáp ứng yêu cầu pháp lý.",
    ],
  },
  quiz: [
    {
      id: "what-az",
      prompt: {
        nontech: "Vì sao chia bếp sang toà nhà khác trong cùng thành phố lại an toàn hơn?",
        tech: "Một Availability Zone là gì?",
      },
      options: [
        {
          id: "one-room",
          label: { nontech: "Vì toà mới có bếp trưởng giỏi hơn", tech: "Đúng một phòng máy duy nhất trong một toà nhà" },
        },
        {
          id: "isolated",
          label: {
            nontech: "Vì mỗi toà có điện, nước, mạng riêng nên ít khi gặp sự cố cùng lúc",
            tech: "Một hoặc nhiều data center riêng biệt, có điện, mạng và kết nối độc lập trong một Region",
          },
        },
        { id: "country", label: { nontech: "Vì toà mới ở nước khác", tech: "Một quốc gia nơi AWS có văn phòng" } },
      ],
      correctId: "isolated",
      feedback: {
        correct: {
          nontech: "Đúng. Các toà tách biệt nên một toà cúp điện không kéo theo toà khác.",
          tech: "Đúng. AZ gồm một hoặc nhiều data center, tách biệt với các AZ khác trong cùng Region.",
        },
        wrong: {
          nontech: "Chưa đúng. Điều quan trọng là các toà không dùng chung điện, nước, mạng. Thử lại nhé.",
          tech: "Chưa đúng. AZ có thể gồm nhiều data center, và nằm trong một Region. Thử lại nhé.",
        },
      },
    },
    {
      id: "all-in-one",
      prompt: {
        nontech: "Cả hai bếp ở chung Toà A, và Toà A cúp điện. Chuyện gì xảy ra?",
        tech: "Cả hai instance ở AZ-a sau một load balancer, và AZ-a gặp sự cố. Chuyện gì xảy ra?",
      },
      options: [
        { id: "auto-move", label: { nontech: "Bếp tự dọn sang toà khác", tech: "AWS tự dời hai instance sang AZ khác ngay lập tức" } },
        {
          id: "other-region",
          label: { nontech: "Khách tự được chuyển sang quán ở thành phố khác", tech: "Load balancer tự chuyển traffic sang Region khác" },
        },
        { id: "down", label: { nontech: "Quán đóng cửa, không còn bếp nào nấu được", tech: "App ngừng phục vụ vì không còn target khoẻ" } },
      ],
      correctId: "down",
      feedback: {
        correct: {
          nontech: "Đúng. Mọi bếp chung một toà thì toà đó cúp điện là hết bếp.",
          tech: "Đúng. Load balancer chỉ gửi tới target khoẻ, mà cả hai đều nằm trong AZ đang sập.",
        },
        wrong: {
          nontech: "Chưa đúng. Không ai tự dời bếp hay chuyển khách giúp bạn. Thử lại nhé.",
          tech: "Chưa đúng. Không có gì tự dời instance hay tự chuyển sang Region khác. Thử lại nhé.",
        },
      },
    },
    {
      id: "region-failover",
      prompt: {
        nontech: "Cả thành phố gặp sự cố. Khách có tự được đưa sang quán ở thành phố khác không?",
        tech: "Cả Region ap-southeast-1 gặp sự cố. Traffic có tự chuyển sang Tokyo (ap-northeast-1) không?",
      },
      options: [
        {
          id: "you-set-up",
          label: {
            nontech: "Không, bạn phải tự mở quán ở đó và tự sắp xếp việc đưa khách sang",
            tech: "Không, bạn phải tự chạy app ở Region kia và tự thiết lập, ví dụ DNS failover của Route 53",
          },
        },
        { id: "always", label: { nontech: "Có, việc này luôn tự xảy ra", tech: "Có, AWS luôn tự chuyển giữa các Region" } },
        { id: "never", label: { nontech: "Không, và cũng không có cách nào làm được", tech: "Không, và cũng không có cách nào làm được" } },
      ],
      correctId: "you-set-up",
      feedback: {
        correct: {
          nontech: "Đúng. Mở ở thành phố khác là việc bạn tự lên kế hoạch.",
          tech: "Đúng. Các Region tách biệt; chuyển giữa Region là thứ bạn tự dựng và tự cấu hình.",
        },
        wrong: {
          nontech: "Chưa đúng. Làm được, nhưng bạn phải tự chuẩn bị. Thử lại nhé.",
          tech: "Chưa đúng. Chuyển giữa Region không tự động, nhưng bạn có thể tự thiết lập. Thử lại nhé.",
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
    nontech: "Một toà cúp điện, quán vẫn mở cửa!",
    tech: "Multi-AZ: mất một AZ, app vẫn chạy!",
  },
  ui: {
    actions: ACTIONS,
    acknowledge: ACK,
    trayLabel: { nontech: "Chọn bếp muốn dời", tech: "Chọn instance muốn dời" },
    hints: {
      nontech: {
        restore: `Toà A đang cúp điện. Bấm “${ACTIONS.nontech.restore}” để đi tiếp.`,
        pickFirst: `Bạn chưa chọn bếp. Chạm “${instanceName.nontech("i-2")}” trước rồi chạm ô trống, hoặc kéo nó thả vào ô.`,
        oneZone: `Hai bếp vẫn chung một toà. Đặt “${instanceName.nontech("i-2")}” vào ô trống trong ${ZONE_NAME.nontech.b}.`,
      },
      tech: {
        restore: `AZ-a đang sập. Bấm “${ACTIONS.tech.restore}” để đi tiếp.`,
        pickFirst: `Bạn chưa chọn instance. Chạm “${instanceName.tech("i-2")}” trước rồi chạm ô trống, hoặc kéo nó thả vào ô.`,
        oneZone: `Hai instance vẫn chung một AZ. Đặt “${instanceName.tech("i-2")}” vào ô trống trong ${ZONE_NAME.tech.b}.`,
      },
    },
    goals: {
      nontech: ["Thấy quán đóng cửa khi mọi bếp chung một toà", "Thấy quán vẫn bán khi bếp ở hai toà"],
      tech: ["Thấy app sập khi mọi instance chung một AZ", "Thấy app vẫn chạy khi instance ở hai AZ"],
    },
    slotLabel: {
      nontech: { a: "Ô trống trong Toà A", b: "Ô trống trong Toà B", c: "Ô trống trong Toà C" },
      tech: { a: "Ô trống trong AZ-a", b: "Ô trống trong AZ-b", c: "Ô trống trong AZ-c" },
    },
    zoneName: ZONE_NAME,
    zoneSteps,
    instanceName,
    zoneDown: { nontech: "Cúp điện", tech: "down" },
    regionName: { nontech: "Một thành phố", tech: "Region ap-southeast-1" },
    lbName: { nontech: "Người điều phối", tech: "ALB" },
    flow: {
      nontech: (served, total) => `Phục vụ ${served}/${total} khách mỗi lượt`,
      tech: (served, total) => `${served}/${total} request/giây được phục vụ`,
    },
    event: {
      failed: {
        nontech: (zone, served, total) =>
          served === 0
            ? `${ZONE_NAME.nontech[zone]} cúp điện: không còn bếp nào nấu, ${served}/${total} khách được phục vụ.`
            : `${ZONE_NAME.nontech[zone]} cúp điện: khách được đưa sang bếp còn lại, ${served}/${total} khách được phục vụ.`,
        tech: (zone, served, total) =>
          served === 0
            ? `${ZONE_NAME.tech[zone]} sập: không còn target khoẻ, ${served}/${total} request/giây được phục vụ.`
            : `${ZONE_NAME.tech[zone]} sập: ALB gửi request sang target khoẻ còn lại, ${served}/${total} request/giây được phục vụ.`,
      },
      restored: {
        nontech: (zone) => `${ZONE_NAME.nontech[zone]} có điện lại, các bếp nấu tiếp.`,
        tech: (zone) => `${ZONE_NAME.tech[zone]} hoạt động lại, instance khoẻ trở lại.`,
      },
      moved: {
        nontech: (id, zone) => `${instanceName.nontech(id)} đã dời sang ${ZONE_NAME.nontech[zone]}.`,
        tech: (id, zone) => `${instanceName.tech(id)} giờ chạy trong ${ZONE_NAME.tech[zone]}.`,
      },
      sameZone: {
        nontech: (id, zone) => `${instanceName.nontech(id)} vẫn ở ${ZONE_NAME.nontech[zone]}.`,
        tech: (id, zone) => `${instanceName.tech(id)} vẫn ở ${ZONE_NAME.tech[zone]}.`,
      },
    },
    regionMap: {
      title: { nontech: "Quán ở các thành phố khác", tech: "Vài Region của AWS" },
      note: {
        nontech:
          "Mỗi chấm là một thành phố có thể mở quán. Đưa khách sang thành phố khác không tự xảy ra: bạn phải tự mở bếp ở đó và tự sắp xếp.",
        tech: "Mỗi chấm là một Region riêng, bên trong có nhiều AZ. Chuyển traffic giữa các Region không tự động: bạn phải tự chạy app ở Region kia và tự thiết lập, ví dụ DNS failover của Route 53.",
      },
      here: { nontech: "Quán bạn ở đây", tech: "App đang chạy ở đây" },
      regions: [
        { code: "ap-southeast-1", name: { nontech: "Singapore", tech: "Asia Pacific (Singapore)" } },
        { code: "ap-northeast-1", name: { nontech: "Tokyo", tech: "Asia Pacific (Tokyo)" } },
        { code: "eu-central-1", name: { nontech: "Frankfurt", tech: "Europe (Frankfurt)" } },
        { code: "us-east-1", name: { nontech: "Virginia", tech: "US East (N. Virginia)" } },
      ],
    },
  },
};
