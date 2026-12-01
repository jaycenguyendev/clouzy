import type { ScalingContent } from "../types";

export const scalingContent: ScalingContent = {
  hook: {
    nontech: "Quán bánh mì của bạn vừa lên TikTok. Khách kéo tới gấp nhiều lần, mà bếp chỉ có một.",
    tech: "App của bạn vừa được chia sẻ rộng rãi. Traffic tăng vọt, mà chỉ có một instance đang chạy.",
  },
  steps: {
    nontech: {
      single: "Kéo thanh khách lên từ từ. Khi bếp làm không kịp, khách bỏ về: đó là những chấm bị rớt.",
      placeLb: "Đặt một người đứng cửa vào ô trống. Họ không nấu ăn, chỉ chia khách cho các bếp.",
      addInstance: "Thuê thêm một bếp nữa và đặt vào ô trống. Giờ người đứng cửa có hai bếp để chia khách.",
      autoscale: "Bật chế độ tự thêm bếp, rồi kéo lượng khách lên thật cao (60 trở lên). Quán phải thấy khách đông một lúc mới gọi thêm bếp, và bếp mới cần thời gian dọn dẹp, nhóm lửa.",
      done: "Bếp mới sẵn sàng thì khách mới được chia sang. Khách vắng đi, quán từ từ đóng bớt bếp.",
    },
    tech: {
      single: "Tăng traffic cho tới khi instance duy nhất quá tải và bắt đầu rớt request.",
      placeLb: "Đặt Application Load Balancer vào ô trống. Nó nhận request từ client và chuyển cho các target trong target group.",
      addInstance: "Thêm instance thứ hai vào target group. ALB chia request cho các target đang healthy.",
      autoscale: "Bật Auto Scaling group với target tracking scaling policy, rồi đẩy traffic lên cao (60 request/giây trở lên). Chờ metric vượt mục tiêu, instance mới launch, boot, qua health check của ALB rồi mới nhận request.",
      done: "Instance mới qua health check thì bắt đầu nhận request. Khi traffic giảm, Auto Scaling bớt instance, chậm hơn lúc thêm.",
    },
  },
  explanation: {
    nontech: [
      "Người đứng cửa không nấu ăn và cũng không tự thuê thêm bếp. Việc của họ là chia khách cho những bếp đang làm việc được, và bỏ qua bếp đang hỏng hay chưa sẵn sàng.",
      "Muốn tự thêm bếp khi khách đông, quán cần một quy tắc: giữ cho mỗi bếp bận vừa phải, không quá tải. Khi bếp bận hơn mức đó thì thêm bếp, vắng khách thì bớt bếp.",
      "Nhưng thêm bếp không tức thì. Quán phải thấy khách đông đủ lâu mới quyết định, bếp mới cần vài phút để dọn dẹp và nhóm lửa, nên lúc khách ùa vào đột ngột vẫn có khách phải bỏ về. Lúc vắng khách, quán đóng bếp từ từ cho chắc ăn.",
    ],
    tech: [
      "Application Load Balancer gửi health check định kỳ tới từng target trong target group và chỉ chuyển request cho target healthy. Nó chỉ chia request, không tự tạo instance.",
      "Auto Scaling group với target tracking scaling policy giữ một metric (ví dụ CPU trung bình, hoặc số request mỗi target) gần giá trị mục tiêu. Auto Scaling tự tạo và quản lý các CloudWatch alarm: metric vượt mục tiêu thì thêm instance, thấp hơn thì bớt. Auto Scaling group cũng chạy được mà không cần load balancer; ở đây ta dùng hai thứ cùng nhau. Instance mới có thể được cấu hình thời gian warmup, trong lúc đó metric của nó chưa được tính vào số liệu chung của group.",
      "Việc này không tức thì. Metric phải được thu thập (metric EC2 mặc định 5 phút một điểm, bật detailed monitoring thì 1 phút), alarm phải báo, rồi instance mới phải launch, boot, được đăng ký vào target group và qua health check đầu tiên mới nhận được request. Cả chuỗi mất vài phút, nên khi traffic tăng đột ngột vẫn rớt một số request. Scale-in thì chậm hơn có chủ đích, để ưu tiên tính sẵn sàng.",
    ],
  },
  quiz: [
    {
      id: "why-drop",
      prompt: {
        nontech: "Bạn vừa bật chế độ tự thêm bếp, nhưng khách vẫn bị rớt một lúc. Vì sao?",
        tech: "Bạn vừa bật Auto Scaling, nhưng vẫn rớt request một lúc. Vì sao?",
      },
      options: [
        {
          id: "instant",
          label: {
            nontech: "Bếp mới có ngay, chỉ là khách chưa biết",
            tech: "Instance mới nhận request ngay khi được tạo, chỉ là hiển thị chậm",
          },
        },
        {
          id: "takes-time",
          label: {
            nontech: "Quán phải thấy khách đông đủ lâu, rồi bếp mới cần thời gian dọn dẹp, nhóm lửa mới nhận được khách",
            tech: "Metric phải vượt mục tiêu, rồi instance mới phải launch, boot và qua health check mới nhận được request",
          },
        },
        {
          id: "doorman-builds",
          label: {
            nontech: "Người đứng cửa đang xây bếp mới",
            tech: "Load balancer đang tạo instance mới",
          },
        },
      ],
      correctId: "takes-time",
      feedback: {
        correct: {
          nontech: "Đúng. Thêm bếp không tức thì: có độ trễ lúc nhận ra, rồi lại thêm thời gian chuẩn bị.",
          tech: "Đúng. Có độ trễ lúc phát hiện, rồi instance còn phải launch, boot và qua health check, thường mất vài phút.",
        },
        wrong: {
          nontech: "Chưa đúng. Bếp mới cần thời gian chuẩn bị, và người đứng cửa chỉ chia khách chứ không xây bếp. Thử lại nhé.",
          tech: "Chưa đúng. Instance mới cần thời gian launch, boot và qua health check, và load balancer chỉ chia request chứ không tạo instance. Thử lại nhé.",
        },
      },
    },
    {
      id: "what-lb-does",
      prompt: {
        nontech: "Người đứng cửa làm gì?",
        tech: "Application Load Balancer làm gì?",
      },
      options: [
        {
          id: "create",
          label: {
            nontech: "Thuê thêm bếp mới khi khách đông",
            tech: "Tạo instance mới khi traffic tăng",
          },
        },
        {
          id: "distribute",
          label: {
            nontech: "Chia khách cho những bếp đang làm việc được",
            tech: "Chia request cho các target healthy trong target group",
          },
        },
      ],
      correctId: "distribute",
      feedback: {
        correct: {
          nontech: "Đúng. Người đứng cửa chỉ chia khách. Việc thêm bếp là của quy tắc tự thêm bếp.",
          tech: "Đúng. ALB chỉ chia request. Việc thêm instance là của Auto Scaling group.",
        },
        wrong: {
          nontech: "Chưa đúng. Người đứng cửa chỉ chia khách, không tự thuê bếp. Thử lại nhé.",
          tech: "Chưa đúng. ALB chỉ chia request, không tạo instance; đó là việc của Auto Scaling group. Thử lại nhé.",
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
    nontech: "Quán đã chịu được khách đông rồi!",
    tech: "Hệ thống đã co giãn theo traffic!",
  },
  goals: {
    nontech: {
      single: "Kéo khách tới khi quá tải",
      placeLb: "Đặt người đứng cửa",
      addInstance: "Thêm một bếp nữa",
      autoscale: "Bật tự thêm bếp, kéo khách",
    },
    tech: {
      single: "Tăng traffic tới khi quá tải",
      placeLb: "Đặt Load Balancer vào ô",
      addInstance: "Thêm instance thứ hai",
      autoscale: "Bật Auto Scaling, đẩy traffic",
    },
  },
  hints: {
    nontech: {
      autoscale: "Khách đang ít, hai bếp vẫn làm kịp nên quán chưa cần thêm bếp. Kéo lượng khách lên cao hơn nữa xem.",
    },
    tech: {
      autoscale: "Traffic còn thấp: metric chưa vượt mục tiêu nên Auto Scaling chưa thêm instance. Đẩy traffic lên cao hơn nữa xem.",
    },
  },
  ui: {
    trafficLabel: { nontech: "Lượng khách", tech: "Traffic (request/giây)" },
    autoScalingLabel: { nontech: "Tự thêm bếp", tech: "Auto Scaling" },
    paletteLb: { nontech: "Người đứng cửa", tech: "Load Balancer" },
    paletteInstance: { nontech: "Thêm một bếp", tech: "Thêm một instance" },
    slotLabels: {
      nontech: {
        loadBalancer: "Đặt người đứng cửa vào đây",
        instance: "Đặt thêm một căn bếp vào đây",
      },
      tech: {
        loadBalancer: "Đặt Load Balancer vào đây",
        instance: "Đặt thêm một EC2 instance vào đây",
      },
    },
  },
};
