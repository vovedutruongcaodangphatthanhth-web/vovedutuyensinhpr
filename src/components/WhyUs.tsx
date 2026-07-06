import React from "react";
import { motion } from "motion/react";
import { Award, DollarSign, Radio, Hourglass, CheckSquare, Sparkles } from "lucide-react";

interface BenefitCard {
  title: string;
  description: string;
  detail: string;
  icon: React.ReactNode;
  bgClass: string;
  borderClass: string;
  iconBg: string;
  iconText: string;
}

export default function WhyUs() {
  const benefits: BenefitCard[] = [
    {
      title: "Thương hiệu Đài Quốc Gia VOV",
      description: "Lợi thế độc quyền duy nhất",
      detail: "VOVedu là trường cao đẳng công lập trực thuộc Đài Tiếng nói Việt Nam (VOV). Sinh viên được bảo chứng danh tiếng thương hiệu quốc gia và ưu tiên tuyển dụng rộng mở.",
      icon: <Award size={24} />,
      bgClass: "bg-white hover:bg-slate-50/50",
      borderClass: "border-blue-100/60 shadow-xl shadow-blue-100/40",
      iconBg: "bg-blue-50 text-blue-600",
      iconText: "text-blue-600"
    },
    {
      title: "Học Phí Công Lập Siêu Rẻ",
      description: "Tiết kiệm lên tới 70% chi phí",
      detail: "Học phí công lập chỉ từ 10 - 15 triệu/năm, cam kết không phát sinh. Tiết kiệm tài chính tối đa cho gia đình so với các đại học tư thục đắt đỏ (26-65tr/năm).",
      icon: <DollarSign size={24} />,
      bgClass: "bg-white hover:bg-slate-50/50",
      borderClass: "border-orange-100/60 shadow-xl shadow-blue-100/40",
      iconBg: "bg-orange-50 text-orange-600",
      iconText: "text-orange-600"
    },
    {
      title: "Học Thực Chiến - Thực Tập Thật",
      description: "Tác nghiệp tại phòng thu & studio",
      detail: "Thực hành ngay từ học kỳ đầu tiên tại phòng thu, studio hiện đại của VOVedu và Đài TNVN. Học với nhà báo và chuyên gia truyền thông thực chiến hàng đầu.",
      icon: <Radio size={24} />,
      bgClass: "bg-white hover:bg-slate-50/50",
      borderClass: "border-indigo-100/60 shadow-xl shadow-blue-100/40",
      iconBg: "bg-indigo-50 text-indigo-600",
      iconText: "text-indigo-600"
    },
    {
      title: "Lộ Trình Tinh Gọn 2.5 Năm",
      description: "Ra trường sớm, đi làm ngay",
      detail: "Chương trình học tập trung tối đa vào kỹ năng nghề nghiệp thực tế. Sinh viên nhận bằng cao đẳng quốc gia, sẵn sàng đi làm kiếm thu nhập sớm hơn bạn bè 1.5 năm.",
      icon: <Hourglass size={24} />,
      bgClass: "bg-white hover:bg-slate-50/50",
      borderClass: "border-emerald-100/60 shadow-xl shadow-blue-100/30",
      iconBg: "bg-emerald-50 text-emerald-600",
      iconText: "text-emerald-600"
    },
    {
      title: "Xét Học Bạ Rộng Mở",
      description: "Không rào cản điểm số áp lực",
      detail: "Phương thức xét tuyển học bạ đơn giản, nhanh chóng. Rộng mở cơ hội theo đuổi đam mê ngành PR cho mọi học sinh năng động, sáng tạo không lo điểm sàn đại học.",
      icon: <CheckSquare size={24} />,
      bgClass: "bg-white hover:bg-slate-50/50",
      borderClass: "border-rose-100/60 shadow-xl shadow-blue-100/30",
      iconBg: "bg-rose-50 text-rose-600",
      iconText: "text-rose-600"
    }
  ];

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div className="space-y-12 font-sans">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="bg-blue-600 text-white text-[10px] font-bold uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full w-fit mb-4 inline-flex items-center gap-1.5 shadow-sm shadow-blue-200">
          <Sparkles size={12} />
          <span>Giá Trị Khác Biệt Tại VOVedu</span>
        </span>
        <h2 className="text-3xl md:text-5xl font-black leading-[1.1] text-blue-900 tracking-tight">
          Tại sao học sinh chọn <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500">VOVedu Ngành PR?</span>
        </h2>
        <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl mx-auto">
          Chúng tôi mang đến môi trường giáo dục công lập thực chiến đẳng cấp quốc gia, giải quyết bài toán chi phí đắt đỏ và rút ngắn con đường tiến tới sự nghiệp mơ ước.
        </p>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {benefits.slice(0, 3).map((b, idx) => (
          <motion.div
            key={idx}
            variants={itemVariants}
            className={`p-8 rounded-[2rem] border ${b.borderClass} ${b.bgClass} transition-all duration-300 flex flex-col justify-between hover:-translate-y-1.5 group relative overflow-hidden`}
          >
            <div className="space-y-4">
              <div className={`w-14 h-14 rounded-2xl ${b.iconBg} flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300 text-xl`}>
                {b.icon}
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-orange-500 block mb-1">{b.description}</span>
                <h3 className="text-xl font-black text-blue-900 tracking-tight">{b.title}</h3>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">{b.detail}</p>
            </div>
          </motion.div>
        ))}

        {/* Dynamic Bento-Grid Layout on Bottom: Span full 2 columns */}
        {benefits.slice(3).map((b, idx) => (
          <motion.div
            key={idx + 3}
            variants={itemVariants}
            className={`p-8 rounded-[2rem] border ${b.borderClass} ${b.bgClass} transition-all duration-300 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between hover:-translate-y-1.5 group col-span-1 md:col-span-1 lg:col-span-1`}
          >
            <div className="flex gap-5 items-start">
              <div className={`w-14 h-14 rounded-2xl ${b.iconBg} flex items-center justify-center shadow-inner group-hover:scale-110 shrink-0 transition-transform duration-300 text-xl`}>
                {b.icon}
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-orange-500 block mb-1">{b.description}</span>
                <h3 className="text-lg font-black text-blue-900 tracking-tight">{b.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{b.detail}</p>
              </div>
            </div>
          </motion.div>
        ))}
        
        {/* Call to action card - Rich Bento style */}
        <motion.div
          variants={itemVariants}
          className="p-8 rounded-[2rem] bg-gradient-to-tr from-blue-950 via-blue-900 to-indigo-900 text-white flex flex-col justify-between shadow-2xl hover:-translate-y-1.5 col-span-1 md:col-span-1 lg:col-span-1 relative overflow-hidden group"
        >
          {/* Subtle decoration lines like the design spec */}
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <div className="w-32 h-32 border-2 border-white rounded-full"></div>
          </div>
          
          <div className="space-y-3.5 relative z-10">
            <span className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-orange-400 block">Cam kết đầu ra vững chắc</span>
            <h3 className="text-xl font-black tracking-tight leading-snug">Sẵn sàng gia nhập mạng lưới đối tác truyền thông lớn</h3>
            <p className="text-blue-200 text-sm leading-relaxed">
              100% sinh viên đạt chuẩn kiến thức kỹ năng được hỗ trợ thực tập tại Đài TNVN và giới thiệu tới hàng loạt agency truyền thông, báo chí lớn trên cả nước.
            </p>
          </div>
          <a
            href="#section-register"
            className="mt-6 inline-flex items-center justify-center gap-1.5 bg-orange-500 hover:bg-orange-400 text-white font-black px-5 py-3 rounded-2xl text-xs shadow-lg shadow-orange-900/40 transition-all focus:outline-none focus:ring-2 focus:ring-orange-400 active:scale-95"
          >
            <span>Nhận lộ trình tư vấn 🚀</span>
          </a>
        </motion.div>
      </motion.div>
    </div>
  );
}
