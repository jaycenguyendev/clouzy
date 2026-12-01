import type { CloudContent } from "../types";

export const cloudContent: CloudContent = {
  hook: {
    nontech: "Bạn sắp mở quán bánh mì. Tự xây một căn bếp thật to, hay thuê bếp và trả theo số chỗ đang dùng?",
    tech: "App của bạn sắp lên production. Mua server đặt ở nhà (on-premises), hay thuê trên cloud và trả theo mức dùng?",
  },
  steps: {
    nontech: {
      quiet: "Kéo lượng khách xuống thấp (15 trở xuống). Nhìn bếp tự xây: chỗ trống bỏ không, mà tiền bếp vẫn chạy y như lúc đông.",
      busy: "Giờ kéo lượng khách lên cao (70 trở lên) rồi chờ một lúc. Bếp tự xây chỉ phục vụ được tới sức chứa đã xây, khách dư bỏ về. Bếp thuê nới rộng ra, nhưng phải mất một lúc.",
      done: "Bếp thuê đã nới đủ chỗ cho khách. Kéo lên xuống tiếp và so hai đồng hồ chi phí: khách đông đều cả ngày thì bếp thuê chưa chắc đã rẻ hơn.",
    },
    tech: {
      quiet: "Kéo traffic xuống thấp (15 trở xuống). Server on-premises vẫn chạy đủ công suất đã mua: phần thừa ngồi không, chi phí vẫn tính.",
      busy: "Giờ đẩy traffic lên cao (70 trở lên) rồi chờ. Server on-premises chỉ chịu được công suất đã mua, phần dư bị rớt. Bên cloud tăng capacity theo nhu cầu, nhưng mất vài phút.",
      done: "Capacity bên cloud đã theo kịp nhu cầu. Kéo lên xuống tiếp và so hai đồng hồ chi phí: cloud trả theo mức dùng, nhưng tải đầy và đều thì chưa chắc rẻ hơn.",
    },
  },
  goals: {
    nontech: {
      quiet: "Kéo lượng khách xuống thấp",
      busy: "Kéo lượng khách lên cao",
    },
    tech: {
      quiet: "Kéo traffic xuống thấp",
      busy: "Đẩy traffic lên cao",
    },
  },
  hints: {
    nontech: {
      quiet: "Vẫn còn khá đông. Kéo xuống thấp hơn nữa (15 trở xuống) để thấy bếp tự xây bỏ trống bao nhiêu chỗ.",
      busy: "Khách chưa đủ đông. Kéo lên cao hơn nữa (70 trở lên) để thấy rõ bếp tự xây bỏ lỡ bao nhiêu khách.",
    },
    tech: {
      quiet: "Traffic vẫn chưa đủ thấp. Kéo xuống thấp hơn nữa (15 trở xuống) để thấy server on-premises ngồi không bao nhiêu.",
      busy: "Traffic chưa đủ cao. Đẩy lên cao hơn nữa (70 trở lên) để thấy rõ server on-premises rớt bao nhiêu request.",
    },
  },
  explanation: {
    nontech: [
      "Tự xây bếp thì phải chọn cỡ bếp từ trước, khi chưa biết khách đông cỡ nào. Xây nhỏ thì ngày đông khách phải bỏ về, xây to thì ngày vắng chỗ trống bỏ không mà vẫn tốn tiền.",
      "Thuê bếp thì trả theo số chỗ đang dùng: vắng khách thu bếp lại, đông khách thì nới ra. Nhưng nới bếp vẫn cần một lúc để chuẩn bị, không phải bấm cái là có.",
      "Thuê cũng không phải lúc nào cũng lợi. Trong ví dụ này, mỗi chỗ thuê đắt hơn một chút so với chỗ tự xây, nên nếu quán đông đều kín chỗ cả ngày thì bếp tự xây lại tốn ít hơn. Thuê bếp lợi nhất khi lượng khách lên xuống thất thường.",
    ],
    tech: [
      "Với on-premises, bạn phải đầu tư mua server trước khi biết sẽ dùng thế nào, và phải đoán trước capacity. Đoán dư thì trả tiền cho tài nguyên ngồi không, đoán thiếu thì bị giới hạn capacity và rớt request.",
      "Cloud tính tiền theo mức dùng (pay-as-you-go): chỉ trả khi dùng tài nguyên, dùng bao nhiêu trả bấy nhiêu. Khoản đầu tư trả trước được đổi thành chi phí biến đổi, và bạn không còn phải đoán capacity: tăng hay giảm theo nhu cầu, nhưng cần vài phút chứ không có sẵn ngay khi bấm.",
      "Cloud không phải lúc nào cũng rẻ hơn. Với giá minh hoạ trong mô phỏng này, mỗi đơn vị capacity trên cloud đắt hơn một chút, nên tải đầy và đều suốt ngày thì tự sở hữu server lại tốn ít hơn. Cloud có lợi rõ nhất khi tải lên xuống khó đoán.",
    ],
  },
  quiz: [
    {
      id: "idle-cost",
      prompt: {
        nontech: "Ngày vắng khách, bếp tự xây tốn tiền thế nào?",
        tech: "Khi traffic thấp, server on-premises tốn chi phí thế nào?",
      },
      options: [
        {
          id: "near-zero",
          label: {
            nontech: "Gần như không tốn gì vì không có khách",
            tech: "Gần như bằng 0 vì không có request",
          },
        },
        {
          id: "same",
          label: {
            nontech: "Vẫn tốn như ngày đông, vì bếp đã xây sẵn cho cỡ đó",
            tech: "Vẫn như lúc đông, vì bạn đã trả trước cho capacity đó",
          },
        },
      ],
      correctId: "same",
      feedback: {
        correct: {
          nontech: "Đúng. Chỗ trống bỏ không vẫn là tiền đã bỏ ra.",
          tech: "Đúng. Capacity đã mua thì vẫn tốn chi phí dù đang ngồi không.",
        },
        wrong: {
          nontech: "Chưa đúng. Bếp đã xây rồi thì vắng khách vẫn tốn tiền. Thử lại nhé.",
          tech: "Chưa đúng. Server đã mua thì traffic thấp vẫn tốn chi phí. Thử lại nhé.",
        },
      },
    },
    {
      id: "always-cheaper",
      prompt: {
        nontech: "Thuê bếp có phải lúc nào cũng rẻ hơn tự xây không?",
        tech: "Cloud có phải lúc nào cũng rẻ hơn server on-premises không?",
      },
      options: [
        {
          id: "yes",
          label: {
            nontech: "Có, thuê bao giờ cũng tiết kiệm hơn",
            tech: "Có, trong mọi trường hợp",
          },
        },
        {
          id: "depends",
          label: {
            nontech: "Không hẳn. Lượng khách lên xuống thì thuê lợi; đông đều kín chỗ cả ngày thì tự xây có thể rẻ hơn",
            tech: "Không hẳn. Tải lên xuống thì cloud lợi; tải đầy và đều suốt ngày thì tự sở hữu có thể rẻ hơn",
          },
        },
        {
          id: "instant",
          label: {
            nontech: "Có, và bếp thuê nới ra ngay khi khách tới",
            tech: "Có, và capacity mới có ngay khi bấm",
          },
        },
      ],
      correctId: "depends",
      feedback: {
        correct: {
          nontech: "Đúng. Thuê bếp lợi ở chỗ trả theo số chỗ đang dùng, không phải ở chỗ lúc nào cũng rẻ.",
          tech: "Đúng. Lợi thế là trả theo mức dùng và không phải đoán capacity, không phải lúc nào cũng rẻ hơn.",
        },
        wrong: {
          nontech: "Chưa đúng. Đông đều cả ngày thì tự xây có thể rẻ hơn, và nới bếp thuê cũng cần một lúc. Thử lại nhé.",
          tech: "Chưa đúng. Tải đầy và đều thì tự sở hữu có thể rẻ hơn, và tăng capacity cũng mất vài phút. Thử lại nhé.",
        },
      },
    },
  ],
  sources: ["https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html"],
  success: {
    nontech: "Bạn đã thấy khác biệt giữa tự xây bếp và thuê bếp!",
    tech: "Bạn đã thấy khác biệt giữa on-premises và cloud!",
  },
  ui: {
    demandLabel: { nontech: "Lượng khách", tech: "Traffic (request/giây)" },
    costLabel: {
      nontech: "Chi phí tương đối (không phải tiền thật)",
      tech: "Chi phí tương đối (giá minh hoạ, không phải giá AWS)",
    },
    sideTitle: {
      nontech: { onprem: "Tự xây bếp", cloud: "Thuê bếp" },
      tech: { onprem: "On-premises server", cloud: "Cloud / EC2" },
    },
    clients: { nontech: "Khách", tech: "Users" },
    capacity: { nontech: (n) => `Sức chứa ${n}`, tech: (n) => `capacity ${n}` },
    idle: { nontech: (n) => `${n} chỗ bỏ trống`, tech: (n) => `${n} idle` },
    dropped: { nontech: (n) => `${n} khách bỏ về`, tech: (n) => `${n} req/s dropped` },
    adjusting: { nontech: "Bếp thuê đang nới chỗ…", tech: "Đang điều chỉnh capacity…" },
    meter: { nontech: "Chi phí", tech: "Cost" },
  },
};
