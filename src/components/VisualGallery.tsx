import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Eye, Camera, Heart, Film, Award } from "lucide-react";

interface ImageDesc {
  id: number;
  title: string;
  category: string;
  badge: string;
  summary: string;
  description: string;
  gradient: string;
  icon: React.ReactNode;
  goals: string[];
}

interface VisualGalleryProps {
  imageUrls?: {
    galleryUrl1: string;
    galleryUrl2: string;
    galleryUrl3: string;
  };
}

export default function VisualGallery({ imageUrls }: VisualGalleryProps) {
  const [activeTab, setActiveTab] = useState(1);

  const images: ImageDesc[] = [
    {
      id: 1,
      category: "Bức ảnh 1 - Ảnh Chủ Đạo Hero Section",
      title: "Thực Hành Tác Nghiệp Trường Quay Hiện Đại",
      badge: "STUDIO CLASSROOM & BROADCAST",
      summary: "Sinh viên ngành PR tự tin làm quen và vận hành trang thiết bị ghi hình chuyên nghiệp ngay từ năm nhất.",
      description: "Giờ học thực hành hào hứng của sinh viên ngành PR dưới sự hướng dẫn trực tiếp của giảng viên, trực tiếp làm quen với hệ thống camera truyền hình hiện đại của Đài Tiếng nói Việt Nam. Phòng học được trang bị bảng viết, các thiết bị kỹ thuật số chuyên dụng cùng bối cảnh tác nghiệp thực chiến giúp nâng cao kỹ năng nghề nghiệp.",
      gradient: "from-blue-600/25 via-indigo-950 to-slate-950",
      icon: <Camera size={20} className="text-blue-400" />,
      goals: [
        "Khẳng định lợi thế 'Thực học - Thực nghiệp', tiếp xúc trực tiếp trang thiết bị chuẩn đài truyền hình quốc gia.",
        "Xóa tan lo ngại học lý thuyết suông, chứng minh cơ sở vật chất giảng dạy studio hiện đại bậc nhất.",
        "Tạo sự hào hứng và nuôi dưỡng đam mê trở thành nhà báo, biên tập viên, MC truyền hình tương lai.",
        "Minh chứng sự hướng dẫn sát sao từ đội ngũ giảng viên giàu kinh nghiệm thực tế của VOVedu."
      ]
    },
    {
      id: 2,
      category: "Bức ảnh 2 - Ảnh Mục Why Us (Thực Chiến)",
      title: "Tác Nghiệp Phông Xanh - Sáng Tạo Vô Hạn",
      badge: "CHROMA KEY & DYNAMIC CREATIVE",
      summary: "Tập thể lớp PR đầy cá tính, đoàn kết và tự tin tạo dáng trước trường quay phông xanh.",
      description: "Khoảnh khắc vui tươi, gắn kết đầy kỷ niệm của tập thể sinh viên ngành PR trong đồng phục đỏ rực rỡ của trường. Các bạn đang cùng nhau thực hành sản xuất chương trình tại trường quay phông xanh (chroma key) hiện đại của VOVedu, sẵn sàng cho những kỹ thuật xử lý hậu kỳ và ghép cảnh kỹ xảo truyền hình tiên tiến nhất.",
      gradient: "from-orange-500/25 via-rose-950 to-slate-950",
      icon: <Film size={20} className="text-orange-400" />,
      goals: [
        "Lan tỏa tinh thần năng động, gắn kết và đầy sắc màu cá tính của tập thể sinh viên ngành PR.",
        "Minh họa thực tế phương pháp thực hành kỹ thuật số hiện đại và xử lý hậu kỳ sáng tạo vô hạn.",
        "Tăng mức độ chuyển đổi của học sinh Gen Z thích trải nghiệm, thích sáng tạo nội dung số xu hướng.",
        "Tạo độ phủ thương hiệu mạnh mẽ với hình ảnh đồng phục đỏ nổi bật, truyền cảm hứng tự hào."
      ]
    },
    {
      id: 3,
      category: "Bức ảnh 3 - Ảnh Mục Cơ Hội Việc Làm",
      title: "Hợp Tác Chiến Lược - Cam Kết Đầu Ra",
      badge: "STRATEGIC COOPERATION & CAREERS",
      summary: "Lễ ký kết hợp tác chiến lược giữa VOVedu và các doanh nghiệp, mở rộng cơ hội việc làm toàn cầu.",
      description: "Lễ ký kết hợp tác chiến lược đầy trang trọng giữa đại diện Ban Giám hiệu nhà trường Cao đẳng Phát thanh Truyền hình I (VOVedu) cùng các đối tác và tập đoàn giáo dục - truyền thông quốc tế. Sự kiện khẳng định cam kết mang lại hàng ngàn cơ hội thực tập thực tế và việc làm chất lượng cao cho sinh viên ngành PR ngay sau khi tốt nghiệp.",
      gradient: "from-emerald-600/25 via-teal-950 to-slate-950",
      icon: <Award size={20} className="text-emerald-400" />,
      goals: [
        "Khẳng định uy tín, vị thế vững chắc của trường công lập lớn với sự kết nối doanh nghiệp sâu rộng.",
        "Bảo chứng đầu ra thực tập thực tế có lương và việc làm ổn định sau tốt nghiệp cho sinh viên.",
        "Tạo niềm tin tuyệt đối cho quý phụ huynh và học sinh về định hướng tương lai vững vàng.",
        "Tối ưu tỷ lệ nộp hồ sơ bằng cách nhấn mạnh mạng lưới đối tác truyền thông quốc gia và quốc tế."
      ]
    }
  ];

  return (
    <div className="space-y-8 font-sans">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="bg-blue-600 text-white text-[10px] font-bold uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full w-fit mb-4 inline-flex items-center gap-1.5 shadow-sm shadow-blue-200">
          <Sparkles size={12} className="text-blue-500 animate-pulse" />
          <span>KHOẢNH KHẮC VOVEDU - HOẠT ĐỘNG THỰC TIỄN</span>
        </span>
        <h2 className="text-3xl md:text-5xl font-black leading-[1.1] text-blue-900 tracking-tight">
          Môi Trường Học Tập <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500">Thực Chiến & Hiện Đại</span>
        </h2>
        <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl mx-auto">
          Chiêm ngưỡng giảng đường hiện đại, các hoạt động thực hành sáng tạo, tác nghiệp truyền hình thực tế và những cột mốc phát triển đáng nhớ của sinh viên ngành PR tại VOVedu.
        </p>
      </div>

      {/* Selector Tabs */}
      <div className="flex flex-wrap justify-center gap-2 p-1.5 bg-slate-100/80 backdrop-blur-md rounded-2xl max-w-xl mx-auto border border-blue-50/50 shadow-inner">
        {images.map((img) => (
          <button
            key={img.id}
            onClick={() => setActiveTab(img.id)}
            className={`flex-1 px-5 py-3 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === img.id
                ? "bg-white text-blue-600 shadow-md shadow-blue-100"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {img.icon}
            <span className="hidden sm:inline">Ảnh {img.id}</span>
          </button>
        ))}
      </div>

      {/* Main Interactive Card */}
      <AnimatePresence mode="wait">
        {images.map((img) => img.id === activeTab && (
          <motion.div
            key={img.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-100/60 border border-blue-50 bg-white"
          >
            {/* Visual simulation representation using gradients and SVG effects */}
            <div className="lg:col-span-5 min-h-[300px] lg:min-h-[400px] p-8 flex flex-col justify-between relative overflow-hidden bg-slate-900">
              {(() => {
                const url = img.id === 1 
                  ? imageUrls?.galleryUrl1 
                  : img.id === 2 
                    ? imageUrls?.galleryUrl2 
                    : imageUrls?.galleryUrl3;
                if (url) {
                  return (
                    <div className="absolute inset-0 w-full h-full">
                      <img 
                        src={url} 
                        alt={img.title} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/20" />
                    </div>
                  );
                } else {
                  return (
                    <div className={`absolute inset-0 bg-gradient-to-br ${img.gradient}`}>
                      {/* Simulated bokeh background lights */}
                      <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-blue-400/25 blur-3xl animate-pulse" />
                      <div className="absolute bottom-1/4 right-1/4 w-36 h-36 rounded-full bg-orange-400/20 blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
                      <div className="absolute top-10 right-10 w-4 h-4 rounded-full bg-yellow-300/40 blur-sm animate-ping" />
                      <div className="absolute bottom-12 left-16 w-3 h-3 rounded-full bg-indigo-300/40 blur-xs" />
                    </div>
                  );
                }
              })()}

              <div className="z-10 space-y-2 mt-auto">
                <span className="text-[11px] text-orange-400 font-extrabold uppercase tracking-widest">{img.badge}</span>
                <h4 className="text-xl font-extrabold text-white tracking-tight">{img.title}</h4>
                <p className="text-slate-200 text-xs leading-relaxed font-semibold">{img.summary}</p>
              </div>
            </div>

            {/* Detailed Artistic & Copywriting Description */}
            <div className="lg:col-span-7 p-8 md:p-10 space-y-6 flex flex-col justify-center">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-orange-500 block mb-1">{img.category}</span>
                <h3 className="text-2xl font-black text-blue-900 tracking-tight mt-1">{img.title}</h3>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
                <p className="text-slate-700 text-sm leading-relaxed italic">
                  "{img.description}"
                </p>
              </div>

              <div className="space-y-3.5">
                <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Mục tiêu truyền thông (CRO):</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
                  {img.goals.map((goal, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-orange-500 font-bold text-sm">🎯</span>
                      <span>{goal}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
