import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Image, Maximize2, X, Calendar, MapPin, Tag } from "lucide-react";

interface HighlightPhoto {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  defaultUrl: string;
  configKey: "dauAnUrl1" | "dauAnUrl2" | "dauAnUrl3" | "dauAnUrl4" | "dauAnUrl5" | "dauAnUrl6";
  size: "large" | "medium" | "small" | "wide";
  location: string;
  date: string;
}

interface SocialProofProps {
  imageUrls?: {
    dauAnUrl1?: string;
    dauAnUrl2?: string;
    dauAnUrl3?: string;
    dauAnUrl4?: string;
    dauAnUrl5?: string;
    dauAnUrl6?: string;
  };
}

export default function SocialProof({ imageUrls }: SocialProofProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<HighlightPhoto | null>(null);

  const photos: HighlightPhoto[] = [
    {
      id: 1,
      category: "SỰ KIỆN TRUYỀN THÔNG",
      title: "Chiến dịch PR & Event Bùng Nổ",
      subtitle: "Tự tay sinh viên lên kịch bản, thiết kế và tổ chức",
      description: "Đồ án thực chiến quy mô lớn của sinh viên năm 2 ngành Quan hệ công chúng. Các bạn tự vận hành mọi khâu từ xin tài trợ, thiết kế nhận diện thương hiệu, truyền thông đa nền tảng cho đến điều phối chương trình trực tiếp thu hút hàng trăm người tham gia.",
      defaultUrl: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop",
      configKey: "dauAnUrl1",
      size: "large",
      location: "Hội trường Lớn VOVedu",
      date: "Tháng 05/2026"
    },
    {
      id: 2,
      category: "KẾT NỐI DOANH NGHIỆP",
      title: "Giao Lưu Cùng Chuyên Gia PR",
      subtitle: "Workshop chuyên sâu định kỳ hàng tháng",
      description: "Sinh viên đối thoại trực tiếp cùng Giám đốc truyền thông các tập đoàn lớn như VCCorp, Golden Pen... để cập nhật xu hướng AI Marketing, khủng hoảng truyền thông và cơ hội việc làm thực tế mới nhất.",
      defaultUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&auto=format&fit=crop",
      configKey: "dauAnUrl2",
      size: "small",
      location: "Phòng Hội thảo Quốc tế",
      date: "Tháng 04/2026"
    },
    {
      id: 3,
      category: "THỰC HÀNH CÔNG NGHỆ",
      title: "Sản Xuất Podcast & Talkshow",
      subtitle: "Trải nghiệm hệ thống thu âm chuẩn kỹ thuật số",
      description: "Thực hành thiết kế âm thanh, làm kịch bản âm thanh và trực tiếp làm MC/Khách mời trong phòng thu hiện đại. Sinh viên sở hữu hàng loạt sản phẩm âm thanh, bản tin radio, podcast cá nhân đăng tải trên Spotify ngay khi học.",
      defaultUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=600&auto=format&fit=crop",
      configKey: "dauAnUrl3",
      size: "medium",
      location: "Studio Phòng thu VOVedu",
      date: "Tháng 03/2026"
    },
    {
      id: 4,
      category: "TRẢI NGHIỆM THỰC TẾ",
      title: "Kiến Tập Tại Đài Truyền Hình",
      subtitle: "Nhúng mình vào guồng quay báo chí quốc gia",
      description: "Chuyến tham quan, tìm hiểu thực tế tại Tổng khống chế và các trường quay trực tiếp của Đài Tiếng nói Việt Nam (VOV) giúp sinh viên định hình rõ nét quy trình sản xuất tin tức và quan hệ báo chí (Media Relations).",
      defaultUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=600&auto=format&fit=crop",
      configKey: "dauAnUrl4",
      size: "small",
      location: "Trụ sở Đài Tiếng nói Việt Nam",
      date: "Tháng 02/2026"
    },
    {
      id: 5,
      category: "ĐỜI SỐNG SINH VIÊN",
      title: "CLB Truyền Thông Năng Động",
      subtitle: "Nơi gắn kết đam mê sáng tạo nội dung",
      description: "Hoạt động đầy màu sắc của câu lạc bộ truyền thông sinh viên. Đây là sân chơi tự do giúp các bạn kết nối, chia sẻ kinh nghiệm thiết kế Canva, Photoshop, dựng video ngắn TikTok và tổ chức các buổi dã ngoại gắn kết.",
      defaultUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=600&auto=format&fit=crop",
      configKey: "dauAnUrl5",
      size: "medium",
      location: "Không gian Sáng tạo Sinh viên",
      date: "Tháng 01/2026"
    }
  ];

  return (
    <div className="space-y-12 font-sans py-4" id="section-dau-an">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="bg-orange-500 text-white text-[10px] font-bold uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full w-fit mb-4 inline-flex items-center gap-1.5 shadow-sm shadow-orange-200">
          <Sparkles size={12} className="text-orange-300 animate-pulse" />
          <span>HÀNH TRÌNH TỰ HÀO & BỨT PHÁ</span>
        </span>
        <h2 className="text-3xl md:text-5xl font-black leading-[1.1] text-blue-900 tracking-tight">
          Dấu Ấn Sinh Viên <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500">Ngành PR VOVedu</span>
        </h2>
        <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl mx-auto">
          Những lát cắt chân thực, sinh động về hành trình rèn luyện, trải nghiệm thực tế và trưởng thành vượt bậc của sinh viên Quan hệ công chúng.
        </p>
      </div>

      {/* Grid Gallery Collage */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[220px] md:auto-rows-[250px]">
        {photos.map((photo, index) => {
          const customUrl = imageUrls?.[photo.configKey];
          const displayUrl = customUrl || photo.defaultUrl;

          // Determine grid span classes based on index to perfectly fill the grid structure with no gaps
          let gridSpanClass = "";
          if (index === 0) {
            // First item spans 2 rows tall on larger screens to look like a premium editorial cover story
            gridSpanClass = "sm:col-span-1 sm:row-span-2 lg:col-span-1 lg:row-span-2";
          } else {
            // Other items are standard 1x1 cells
            gridSpanClass = "sm:col-span-1 sm:row-span-1 lg:col-span-1 lg:row-span-1";
          }

          return (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              onClick={() => setSelectedPhoto(photo)}
              className={`${gridSpanClass} group relative rounded-[2rem] overflow-hidden border border-blue-100/50 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-slate-900 cursor-pointer`}
            >
              {/* Image element with safety referrerPolicy */}
              <img
                src={displayUrl}
                alt={photo.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-all duration-500 ease-out"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/10 group-hover:via-slate-950/50 transition-colors duration-300" />

              {/* Tag Badge Top Right */}
              <div className="absolute top-4 right-4 z-10">
                <span className="text-[9px] font-black tracking-wider text-white bg-blue-600/90 backdrop-blur-md px-2.5 py-1 rounded-lg uppercase shadow-sm">
                  {photo.category}
                </span>
              </div>

              {/* Photo Caption & Text Bottom */}
              <div className="absolute bottom-0 left-0 right-0 p-6 z-10 text-white space-y-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                <div className="flex items-center gap-1.5 text-[9px] font-bold text-orange-400 uppercase tracking-widest">
                  <span>{photo.subtitle}</span>
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-black tracking-tight leading-tight group-hover:text-orange-300 transition-colors">
                  {photo.title}
                </h3>
                <p className="text-xs text-slate-300/90 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
                  {photo.description}
                </p>

                {/* Micro info bar */}
                <div className="flex items-center gap-3 pt-2 text-[10px] text-slate-400/90 border-t border-white/10 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                  <span className="flex items-center gap-1">
                    <MapPin size={10} className="text-orange-500" />
                    {photo.location}
                  </span>
                  <span>•</span>
                  <span>{photo.date}</span>
                </div>
              </div>

              {/* Quick view icon overlay on top */}
              <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20 hover:bg-white/35 p-2 rounded-xl text-white backdrop-blur-sm">
                <Maximize2 size={14} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Lightbox zoomed modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-4xl w-full bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-200/50"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-20 bg-slate-900/80 hover:bg-slate-900 text-white p-2.5 rounded-full transition-colors cursor-pointer shadow-md"
                title="Đóng"
              >
                <X size={18} />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Photo frame */}
                <div className="md:col-span-7 bg-slate-950 aspect-video md:aspect-auto md:min-h-[420px] relative">
                  <img
                    src={imageUrls?.[selectedPhoto.configKey] || selectedPhoto.defaultUrl}
                    alt={selectedPhoto.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-4 left-4 z-10">
                    <span className="text-[10px] font-black text-white bg-orange-500 px-3 py-1.5 rounded-xl uppercase tracking-wider shadow">
                      {selectedPhoto.category}
                    </span>
                  </div>
                </div>

                {/* Details text side */}
                <div className="md:col-span-5 p-8 flex flex-col justify-between space-y-6 bg-slate-50">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest block">
                        {selectedPhoto.subtitle}
                      </span>
                      <h2 className="text-xl md:text-2xl font-black text-blue-900 tracking-tight leading-snug">
                        {selectedPhoto.title}
                      </h2>
                    </div>

                    <p className="text-slate-600 text-xs md:text-sm leading-relaxed">
                      {selectedPhoto.description}
                    </p>
                  </div>

                  <div className="space-y-3.5 pt-4 border-t border-slate-200/60">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <MapPin size={14} className="text-orange-500 shrink-0" />
                      <span className="font-semibold text-slate-700">{selectedPhoto.location}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar size={14} className="text-blue-500 shrink-0" />
                      <span className="font-semibold text-slate-700">Thời gian: {selectedPhoto.date}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Tag size={14} className="text-emerald-500 shrink-0" />
                      <span className="font-semibold text-slate-700">Độc quyền ngành PR VOVedu</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trust Callout Stats Banner - Redesigned to fit Photo Journey style */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-[2.5rem] shadow-xl p-8 md:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-2 text-center lg:text-left relative z-10 max-w-xl">
          <span className="text-[9px] font-black tracking-widest text-orange-400 uppercase bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-lg">
            CHẤT LƯỢNG ĐÀO TẠO THỰC CHIẾN
          </span>
          <h4 className="font-black text-white text-xl md:text-2xl tracking-tight pt-1">
            VOVedu - Nơi Chắp Cánh Những Đam Mê Sáng Tạo
          </h4>
          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            Học tập qua dự án thực tế, tích lũy hồ sơ năng lực xịn sò ngay tại giảng đường. Chúng tôi cam kết mang đến hành trình bứt phá rực rỡ nhất cho tương lai của bạn.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 text-center relative z-10 shrink-0">
          <div className="bg-white/5 border border-white/10 backdrop-blur-md px-5 py-4 rounded-2xl shadow-sm shrink-0 min-w-32">
            <div className="text-2xl font-black text-orange-400">100%</div>
            <div className="text-[10px] text-slate-300 font-extrabold uppercase tracking-wider mt-1">Học thực hành</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-md px-5 py-4 rounded-2xl shadow-sm shrink-0 min-w-32">
            <div className="text-2xl font-black text-blue-400">2.5 Năm</div>
            <div className="text-[10px] text-slate-300 font-extrabold uppercase tracking-wider mt-1">Đào tạo chuẩn</div>
          </div>
          <div className="bg-white/5 border border-white/10 backdrop-blur-md px-5 py-4 rounded-2xl shadow-sm shrink-0 min-w-32">
            <div className="text-2xl font-black text-emerald-400">&lt; 15 Tr</div>
            <div className="text-[10px] text-slate-300 font-extrabold uppercase tracking-wider mt-1">Học phí công lập</div>
          </div>
        </div>
      </div>
    </div>
  );
}
