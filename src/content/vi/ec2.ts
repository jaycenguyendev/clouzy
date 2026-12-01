import { GOAL_RPS } from "@/sim/ec2/constants";
import type { Ec2Content } from "../types";

const PRICING_URL = "https://aws.amazon.com/ec2/pricing/on-demand/";

export const ec2Content: Ec2Content = {
  hook: {
    nontech: "Quán bánh mì cần một căn bếp. Bạn thuê bếp theo giờ: chọn cỡ nhỏ, vừa hay lớn, rồi mở cửa đón khách.",
    tech: "App của bạn cần một server để chạy. Trên AWS, bạn launch một EC2 instance và chọn instance type: cỡ nhỏ, vừa hay lớn.",
  },
  steps: {
    nontech: {
      choose: "Bếp nhỏ đã được chọn sẵn. Bấm “Thuê bếp” để bắt đầu.",
      launch: "Bếp đang được dọn dẹp, chuẩn bị. Chưa tính tiền cho tới khi bếp bắt đầu nấu.",
      traffic: `Bếp đã nấu được và bắt đầu tính tiền. Giờ kéo lượng khách lên ${GOAL_RPS} trở lên.`,
      resize:
        "Bếp này không nấu kịp cho chừng ấy khách, khách bỏ về. Muốn đổi cỡ bếp thì phải đóng bếp trước: bấm “Đóng bếp”, chờ đóng xong, chọn bếp lớn hơn rồi bấm “Mở lại bếp”.",
      done: "Bếp mới đã nấu kịp cho mọi khách. Kéo lượng khách tiếp để xem mỗi cỡ bếp chịu được bao nhiêu.",
    },
    tech: {
      choose: "m5.large (2 vCPU, 8 GiB) đã được chọn sẵn. Bấm Launch để khởi động instance.",
      launch: "Instance đang ở trạng thái pending: AWS đang chuẩn bị máy. Chưa tính tiền cho tới khi instance sang running.",
      traffic: `Instance đã running và bắt đầu tính tiền theo giây. Giờ đẩy traffic lên ${GOAL_RPS} req/s trở lên.`,
      resize:
        "Instance type hiện tại không chịu nổi traffic này nên đang rớt request. Muốn đổi type thì phải dừng instance trước: bấm Stop, chờ sang stopped, chọn type lớn hơn rồi bấm Start.",
      done: "Instance mới đã running và phục vụ hết traffic. Kéo traffic tiếp để xem mỗi type chịu được bao nhiêu.",
    },
  },
  goals: {
    nontech: {
      choose: "Bấm “Thuê bếp”",
      launch: "Chờ bếp sẵn sàng",
      traffic: `Kéo lượng khách lên ${GOAL_RPS}`,
      resize: "Đóng bếp, đổi bếp lớn hơn",
    },
    tech: {
      choose: "Bấm Launch",
      launch: "Chờ instance sang running",
      traffic: `Đẩy traffic lên ${GOAL_RPS} req/s`,
      resize: "Stop, đổi type lớn hơn, Start",
    },
  },
  hints: {
    nontech: {
      traffic: `Khách chưa đủ đông. Kéo lượng khách lên ${GOAL_RPS} trở lên.`,
      resize:
        "Không đổi được cỡ khi bếp đang nấu hoặc đang dọn: phải đóng bếp trước khi đổi cỡ. Bấm “Đóng bếp”, chờ đóng xong rồi mới chọn cỡ mới.",
    },
    tech: {
      traffic: `Traffic chưa tới ${GOAL_RPS}. Kéo thanh traffic lên ${GOAL_RPS} req/s trở lên.`,
      resize:
        "Không đổi được type khi instance (EBS-backed) đang chạy hoặc đang khởi động: phải dừng instance (Stop) trước khi đổi cỡ. Chờ sang stopped rồi mới chọn type mới.",
    },
  },
  explanation: {
    nontech: [
      "Thuê bếp thì có nhiều cỡ. Bếp lớn hơn có nhiều người nấu và nhiều chỗ để đồ hơn, nấu được cho nhiều khách hơn, và tiền thuê cũng cao hơn: ở đây mỗi bậc cỡ gấp đôi sức nấu và gần gấp đôi tiền thuê.",
      "Bấm thuê xong phải chờ một lúc để dọn bếp, và chỉ khi bếp bắt đầu nấu mới tính tiền. Đóng bếp thì thôi tính tiền thuê bếp.",
      "Muốn đổi sang bếp cỡ khác thì phải đóng bếp trước, đổi cỡ, rồi mở lại. Trong lúc đó quán tạm nghỉ, nên chọn cỡ vừa đủ ngay từ đầu sẽ đỡ phiền.",
    ],
    tech: [
      "Một EC2 instance là một virtual server trên AWS Cloud. Instance type quyết định phần cứng: tên như m5.large gồm instance family (m5: m là dòng general purpose, 5 là thế hệ) và instance size (large). Với dòng m5, mỗi bậc large → xlarge → 2xlarge gấp đôi vCPU và bộ nhớ (2 → 4 → 8 vCPU, 8 → 16 → 32 GiB), và giá On-Demand cũng xấp xỉ gấp đôi.",
      "Khi launch, instance vào trạng thái pending, sẵn sàng thì sang running. Tiền sử dụng instance chỉ tính từ lúc running, theo giây với hầu hết hệ điều hành như Linux và Windows (tối thiểu một phút), kể cả khi instance ngồi không. Khi stop, instance qua stopping rồi stopped và không còn tính tiền sử dụng instance, nhưng ổ EBS vẫn tính phí lưu trữ.",
      "Muốn đổi instance type của một instance EBS-backed, bạn phải dừng (stop) nó trước, đổi type, rồi start lại, nên cần tính trước thời gian downtime. Giá trong mô phỏng chỉ là tỉ lệ minh hoạ ×1, ×2, ×4; giá thật xem ở trang EC2 On-Demand Pricing.",
    ],
  },
  quiz: [
    {
      id: "resize-running",
      prompt: {
        nontech: "Bếp nhỏ đang nấu mà khách quá đông. Muốn đổi sang bếp vừa thì làm sao?",
        tech: "Instance m5.large (EBS-backed) đang running. Muốn đổi sang m5.xlarge thì làm gì?",
      },
      options: [
        {
          id: "live",
          label: { nontech: "Đổi cỡ ngay trong lúc đang nấu", tech: "Đổi type ngay khi đang running" },
        },
        {
          id: "stop-change-start",
          label: { nontech: "Đóng bếp, đổi cỡ, rồi mở lại", tech: "Stop, đổi instance type, rồi Start" },
        },
        {
          id: "never",
          label: { nontech: "Không bao giờ đổi được, phải giữ bếp nhỏ", tech: "Không bao giờ đổi được type sau khi launch" },
        },
      ],
      correctId: "stop-change-start",
      feedback: {
        correct: {
          nontech: "Đúng. Đóng bếp trước rồi mới đổi cỡ được.",
          tech: "Đúng. Instance EBS-backed phải stop trước khi đổi instance type.",
        },
        wrong: {
          nontech: "Chưa đúng. Đổi cỡ được, nhưng phải đóng bếp trước. Thử lại nhé.",
          tech: "Chưa đúng. Đổi type được, nhưng phải stop instance trước. Thử lại nhé.",
        },
      },
    },
    {
      id: "size-step",
      prompt: {
        nontech: "Bếp vừa so với bếp nhỏ thì sao?",
        tech: "m5.xlarge so với m5.large thì sao?",
      },
      options: [
        {
          id: "same",
          label: { nontech: "Như nhau, chỉ khác tên", tech: "Như nhau, chỉ khác tên" },
        },
        {
          id: "double-same-price",
          label: { nontech: "Nấu gấp đôi mà giá vẫn vậy", tech: "Gấp đôi vCPU mà giá vẫn như cũ" },
        },
        {
          id: "double",
          label: {
            nontech: "Nấu được gấp đôi, tiền thuê cũng gần gấp đôi",
            tech: "Gấp đôi vCPU và bộ nhớ, giá On-Demand xấp xỉ gấp đôi",
          },
        },
      ],
      correctId: "double",
      feedback: {
        correct: {
          nontech: "Đúng. Cỡ to hơn thì mạnh hơn và đắt hơn.",
          tech: "Đúng. Từ m5.large lên m5.xlarge (và lên m5.2xlarge), vCPU và bộ nhớ gấp đôi, giá On-Demand xấp xỉ gấp đôi.",
        },
        wrong: {
          nontech: "Chưa đúng. Bếp to hơn nấu được nhiều hơn nhưng cũng tốn hơn. Thử lại nhé.",
          tech: "Chưa đúng. Size lớn hơn có nhiều vCPU và bộ nhớ hơn, và giá cũng cao hơn. Thử lại nhé.",
        },
      },
    },
    {
      id: "billing-start",
      prompt: {
        nontech: "Tiền thuê bếp bắt đầu tính từ lúc nào?",
        tech: "Tiền sử dụng instance bắt đầu tính từ lúc nào?",
      },
      options: [
        {
          id: "click",
          label: { nontech: "Ngay khi bấm thuê, lúc bếp còn đang dọn", tech: "Ngay khi bấm Launch, lúc còn pending" },
        },
        {
          id: "running",
          label: { nontech: "Khi bếp bắt đầu nấu", tech: "Khi instance sang running" },
        },
      ],
      correctId: "running",
      feedback: {
        correct: {
          nontech: "Đúng. Lúc dọn bếp chưa tính tiền.",
          tech: "Đúng. pending chưa tính tiền, running mới tính, theo giây.",
        },
        wrong: {
          nontech: "Chưa đúng. Lúc bếp còn đang dọn thì chưa tính tiền. Thử lại nhé.",
          tech: "Chưa đúng. Lúc pending chưa tính tiền sử dụng instance. Thử lại nhé.",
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
    nontech: "Bạn đã thuê được căn bếp đủ cỡ cho lượng khách!",
    tech: "Bạn đã launch instance và chọn được instance type đủ sức cho traffic!",
  },
  ui: {
    sizePickerLabel: { nontech: "Chọn cỡ bếp", tech: "Instance type" },
    sizeName: {
      nontech: { "m5.large": "Bếp nhỏ", "m5.xlarge": "Bếp vừa", "m5.2xlarge": "Bếp lớn" },
      tech: { "m5.large": "m5.large", "m5.xlarge": "m5.xlarge", "m5.2xlarge": "m5.2xlarge" },
    },
    vcpu: { nontech: (n) => `${n} người nấu`, tech: (n) => `${n} vCPU` },
    memory: { nontech: (n) => `${n} ngăn kệ`, tech: (n) => `${n} GiB` },
    relativePrice: { nontech: (n) => `giá tương đối ×${n}`, tech: (n) => `giá tương đối ×${n}` },
    actions: {
      nontech: { launch: "Thuê bếp", stop: "Đóng bếp", start: "Mở lại bếp" },
      tech: { launch: "Launch", stop: "Stop", start: "Start" },
    },
    statusLabel: { nontech: "Trạng thái", tech: "Instance state" },
    status: {
      nontech: {
        none: "Chưa thuê",
        pending: "Đang dọn bếp…",
        running: "Đang nấu",
        stopping: "Đang đóng bếp…",
        stopped: "Đã đóng bếp",
      },
      tech: { none: "chưa launch", pending: "pending", running: "running", stopping: "stopping", stopped: "stopped" },
    },
    trafficLabel: { nontech: "Lượng khách", tech: "Traffic (request/giây)" },
    costLabel: {
      nontech: "Chi phí tương đối (không phải tiền thật)",
      tech: "Chi phí tương đối (giá minh hoạ, không phải giá AWS)",
    },
    pricingLink: { nontech: "Xem giá thuê thật trên AWS", tech: "Bảng giá EC2 On-Demand" },
    pricingUrl: PRICING_URL,
    clients: { nontech: "Khách", tech: "Users" },
    emptySlot: { nontech: "Chưa thuê bếp", tech: "Chưa có instance" },
    served: { nontech: (n) => `phục vụ ${n} khách`, tech: (n) => `${n} req/s served` },
    dropped: { nontech: (n) => `${n} khách bỏ về`, tech: (n) => `${n} req/s dropped` },
    remaining: { nontech: (s) => `còn khoảng ${s} giây`, tech: (s) => `còn ~${s}s` },
    needBigger: {
      nontech: (t, c) =>
        `Bếp này chỉ nấu kịp cho ${c} khách, mà đang có ${t} khách. Đóng bếp, chọn bếp lớn hơn rồi mở lại${c >= GOAL_RPS ? `, hoặc kéo lượng khách về ${c} trở xuống` : ""}.`,
      tech: (t, c) =>
        `Type này chỉ chịu được ${c} req/s, traffic đang là ${t}. Bấm Stop, chọn type lớn hơn rồi Start${c >= GOAL_RPS ? `, hoặc kéo traffic về ${c} trở xuống` : ""}.`,
    },
    resizeNeutral: {
      nontech: `Muốn đổi cỡ bếp thì phải đóng bếp trước: bấm “Đóng bếp”, chờ đóng xong, chọn cỡ bếp rồi bấm “Mở lại bếp”. Mục tiêu vẫn là nấu kịp cho ${GOAL_RPS} khách trở lên.`,
      tech: `Muốn đổi instance type thì phải dừng instance trước: bấm Stop, chờ sang stopped, chọn type rồi bấm Start. Mục tiêu vẫn là phục vụ hết traffic từ ${GOAL_RPS} req/s trở lên.`,
    },
    pickBigger: {
      nontech: "Cỡ bếp đang chọn vẫn không nấu kịp cho chừng ấy khách. Khi bếp đã đóng xong, chọn bếp lớn hơn rồi mới mở lại.",
      tech: "Type đang chọn vẫn không chịu nổi traffic này. Khi instance đã stopped, chọn type lớn hơn rồi mới bấm Start.",
    },
    tooMuchTraffic: {
      nontech: (max) => `Hơn ${max} khách thì bếp lớn nhất ở đây cũng không nấu kịp. Kéo lượng khách về khoảng ${GOAL_RPS} đến ${max}.`,
      tech: (max) => `Traffic hơn ${max} req/s thì type lớn nhất ở đây cũng không chịu nổi. Kéo traffic về khoảng ${GOAL_RPS} đến ${max} req/s.`,
    },
    oversized: {
      nontech: `Bếp lớn chạy được, nhưng tiền thuê gấp đôi bếp vừa, trong khi bếp vừa đã đủ cho ${GOAL_RPS} khách.`,
      tech: `m5.2xlarge chạy được, nhưng giá gấp đôi m5.xlarge, trong khi m5.xlarge đã đủ cho ${GOAL_RPS} req/s.`,
    },
  },
};
