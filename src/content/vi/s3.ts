import { BUCKET } from "@/sim/s3/engine";
import type { S3Content } from "../types";

export const s3Content: S3Content = {
  hook: {
    nontech:
      "Quán bánh mì có ảnh món, video quảng cáo và thực đơn cần cất ở đâu đó. Bạn mang tới một kho gửi đồ gần như không đáy: gửi đồ, nhận vé.",
    tech: "App của bạn có ảnh, video và file PDF cần lưu. Trên AWS, bạn tạo một S3 bucket rồi upload từng file vào đó thành object.",
  },
  steps: {
    nontech: {
      upload:
        "Kéo một món đồ thả vào kho (hoặc chạm món đồ rồi chạm kho). Mỗi món gửi vào, bạn nhận một tấm vé ghi đúng tên món đồ. Gửi ít nhất 2 món có tên khác nhau.",
      retrieve: "Kho đang giữ đồ cho bạn. Bấm “Lấy lại” trên một tấm vé để nhận lại món đồ đó.",
      done: "Đưa vé là lấy đúng món. Thử gửi thêm, hoặc gửi một món mới trùng tên để xem món cũ bị thay.",
    },
    tech: {
      upload:
        "Kéo một file thả vào bucket (hoặc chạm file rồi chạm bucket). Mỗi lần upload, S3 lưu file thành một object và bạn nhận một thẻ ghi key và URL. Upload ít nhất 2 file có key khác nhau.",
      retrieve: "Bucket đã có object. Bấm GET trên một thẻ để lấy object về theo key của nó.",
      done: "Bạn đã lấy object về bằng key. Thử upload thêm, hoặc upload file mới trùng key để xem object cũ bị ghi đè.",
    },
  },
  goals: {
    nontech: {
      upload: "Gửi 2 món khác tên",
      retrieve: "Lấy lại một món bằng vé",
    },
    tech: {
      upload: "Upload 2 file khác key",
      retrieve: "GET một object theo key",
    },
  },
  hints: {
    nontech: {
      upload: "Kho mới giữ 1 món. Gửi thêm một món có tên khác: gửi món trùng tên chỉ thay món cũ, không thêm món mới.",
    },
    tech: {
      upload: "Bucket mới có 1 object. Upload thêm một file có key khác: upload trùng key chỉ ghi đè object cũ, không tạo object mới.",
    },
  },
  explanation: {
    nontech: [
      "Kho gửi đồ không hỏi món đồ là gì: ảnh, video hay giấy tờ đều nhận. Gửi xong bạn cầm một tấm vé ghi đúng tên món đồ, và kho tìm món đồ theo đúng cái tên đó.",
      "Tên có dấu / như anh/banh-mi.jpg chỉ là một cái tên dài, không có ngăn tủ riêng nào tên “anh”. Gửi một món trùng tên với món đang có thì món mới thay luôn món cũ.",
      "Kho cất mỗi món ở nhiều nơi nên rất khó thất lạc, và gửi thêm bao nhiêu cũng được, gần như không đáy. Đồ trong kho mặc định là của riêng bạn: chưa được bạn cho phép thì cầm địa chỉ cũng không lấy được.",
    ],
    tech: [
      "Amazon S3 là dịch vụ lưu trữ object. Bạn tạo một bucket (đặt tên, chọn Region) rồi upload dữ liệu vào bucket thành object: object là file cùng metadata mô tả file. Mỗi object có một key, là định danh duy nhất của object trong bucket, và có địa chỉ dạng https://<bucket>.s3.<region>.amazonaws.com/<key>.",
      "General purpose bucket có cấu trúc phẳng: key anh/banh-mi.jpg là một object duy nhất, dấu / chỉ là một phần của tên. Console dựa vào prefix và dấu / để hiển thị giống folder. Bucket mặc định chưa bật versioning, nên upload trùng key sẽ ghi đè object cũ; bật S3 Versioning thì S3 giữ các phiên bản cũ để khôi phục.",
      "S3 Standard được thiết kế cho độ bền 99.999999999% mỗi năm, lưu dư thừa trên nhiều thiết bị ở ít nhất ba Availability Zone. Bạn lưu được lượng dữ liệu và số object tuỳ ý, nên trên thực tế dung lượng gần như không giới hạn. Mặc định bucket và object là private: URL chỉ mở được khi bạn cấp quyền (ví dụ bằng bucket policy hoặc IAM policy).",
    ],
  },
  quiz: [
    {
      id: "find-by-key",
      prompt: {
        nontech: "Muốn lấy lại món đồ đã gửi, bạn đưa gì cho kho?",
        tech: "Muốn lấy lại một object trong bucket, S3 cần biết gì?",
      },
      options: [
        { id: "order", label: { nontech: "Kể lại mình gửi lúc mấy giờ", tech: "Thứ tự lúc upload" } },
        { id: "key", label: { nontech: "Tấm vé ghi tên món đồ", tech: "Key của object" } },
        { id: "size", label: { nontech: "Tả món đồ to hay nhỏ", tech: "Kích thước file" } },
      ],
      correctId: "key",
      feedback: {
        correct: {
          nontech: "Đúng. Vé ghi tên món đồ, kho tìm theo đúng tên đó.",
          tech: "Đúng. Key là định danh duy nhất của object trong bucket.",
        },
        wrong: {
          nontech: "Chưa đúng. Kho tìm đồ theo tên ghi trên vé. Thử lại nhé.",
          tech: "Chưa đúng. S3 tìm object theo key. Thử lại nhé.",
        },
      },
    },
    {
      id: "same-key",
      prompt: {
        nontech: "Kho đang giữ “anh/banh-mi.jpg”. Bạn gửi một tấm ảnh mới cũng tên “anh/banh-mi.jpg”. Chuyện gì xảy ra?",
        tech: "Bucket chưa bật versioning đã có object anh/banh-mi.jpg. Upload file mới cùng key thì sao?",
      },
      options: [
        {
          id: "replace",
          label: {
            nontech: "Ảnh mới thay ảnh cũ, kho vẫn chỉ có một món tên đó",
            tech: "Object mới ghi đè object cũ, vẫn chỉ có một object với key đó",
          },
        },
        {
          id: "copy",
          label: { nontech: "Kho tự đổi tên thành ảnh số 2", tech: "S3 tự đổi key thành anh/banh-mi (1).jpg" },
        },
        {
          id: "reject",
          label: { nontech: "Kho không nhận vì trùng tên", tech: "S3 từ chối vì key đã tồn tại" },
        },
      ],
      correctId: "replace",
      feedback: {
        correct: {
          nontech: "Đúng. Trùng tên thì món mới thay món cũ.",
          tech: "Đúng. Không bật versioning thì upload trùng key sẽ ghi đè object cũ.",
        },
        wrong: {
          nontech: "Chưa đúng. Kho tìm đồ theo tên, nên trùng tên thì món mới thay món cũ. Thử lại nhé.",
          tech: "Chưa đúng. Key là định danh của object, upload trùng key sẽ ghi đè. Thử lại nhé.",
        },
      },
    },
    {
      id: "private",
      prompt: {
        nontech: "Bạn đưa địa chỉ món đồ cho một người lạ. Họ lấy được đồ của bạn không?",
        tech: "Vừa upload xong, bạn gửi URL của object cho người khác. Họ mở được không?",
      },
      options: [
        {
          id: "open",
          label: { nontech: "Được, cứ có địa chỉ là lấy được", tech: "Được, có URL là mở được" },
        },
        {
          id: "need-permission",
          label: {
            nontech: "Không, đồ trong kho mặc định chỉ của bạn, phải được bạn cho phép",
            tech: "Không, object mặc định là private, phải được cấp quyền",
          },
        },
      ],
      correctId: "need-permission",
      feedback: {
        correct: {
          nontech: "Đúng. Có địa chỉ thôi chưa đủ, phải được bạn cho phép.",
          tech: "Đúng. Mặc định bucket và object là private, chỉ truy cập được khi được cấp quyền.",
        },
        wrong: {
          nontech: "Chưa đúng. Đồ trong kho mặc định là của riêng bạn. Thử lại nhé.",
          tech: "Chưa đúng. Object mặc định là private, URL chỉ mở được khi có quyền. Thử lại nhé.",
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
    nontech: "Bạn đã gửi đồ, nhận vé và lấy lại đúng món!",
    tech: "Bạn đã upload object vào bucket và lấy lại object bằng key!",
  },
  ui: {
    files: [
      { id: "photo", key: "anh/banh-mi.jpg", sizeKb: 800 },
      { id: "video", key: "video/quang-cao.mp4", sizeKb: 9000 },
      { id: "menu", key: "menu.pdf", sizeKb: 120 },
      { id: "photo-new", key: "anh/banh-mi.jpg", sizeKb: 900 },
    ],
    fileName: {
      nontech: { photo: "Ảnh bánh mì", video: "Video quảng cáo", menu: "Thực đơn", "photo-new": "Ảnh bánh mì mới" },
      tech: {
        photo: "anh/banh-mi.jpg",
        video: "video/quang-cao.mp4",
        menu: "menu.pdf",
        "photo-new": "anh/banh-mi.jpg (bản mới)",
      },
    },
    trayLabel: { nontech: "Đồ cần gửi", tech: "File trên máy bạn" },
    bucketName: { nontech: "Kho gửi đồ", tech: BUCKET },
    bucketTarget: { nontech: "Gửi vào kho", tech: "Upload vào bucket" },
    ticketsLabel: { nontech: "Vé gửi đồ", tech: "Object trong bucket" },
    noTickets: { nontech: "Chưa gửi món nào.", tech: "Bucket đang trống." },
    keyLabel: { nontech: "Tên trên vé", tech: "Key" },
    urlLabel: { nontech: "Địa chỉ món đồ", tech: "URL" },
    privateNote: {
      nontech: "Chỉ người được bạn cho phép mới lấy được đồ bằng địa chỉ này.",
      tech: "Object mặc định là private: URL này chỉ mở được khi request có quyền.",
    },
    overwritten: {
      nontech: (n) => `Đã thay bằng món mới (lần gửi thứ ${n})`,
      tech: (n) => `Đã ghi đè (lần ghi thứ ${n}), versioning tắt nên bản cũ không còn`,
    },
    retrieve: { nontech: (name) => `Lấy lại ${name}`, tech: (key) => `GET ${key}` },
    retrieved: { nontech: (name) => `Kho đã trả lại: ${name}`, tech: (key) => `Đã GET object ${key} về máy bạn` },
    retrieveButton: { nontech: "Lấy lại", tech: "GET" },
    pickFileFirst: {
      nontech: "Bạn chưa chọn món đồ. Chọn một món đồ trước rồi chạm kho, hoặc kéo món đồ thả vào kho.",
      tech: "Bạn chưa chọn file. Chọn một file trước rồi chạm bucket, hoặc kéo file thả vào bucket.",
    },
    lockedTickets: { nontech: "Gửi đủ 2 món khác tên rồi mới lấy lại.", tech: "Upload đủ 2 object khác key rồi mới GET." },
  },
};
