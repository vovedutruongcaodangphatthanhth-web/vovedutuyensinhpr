import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Award, Sparkles, Phone, Mail, MapPin, Radio, Calendar, 
  Gift, Eye, CheckCircle, GraduationCap, ArrowRight,
  Users, MessageSquare, ChevronDown, Menu, X, Image, Settings, Save, RotateCcw
} from "lucide-react";

// Sub-components
import WhyUs from "./components/WhyUs";
import SocialProof from "./components/SocialProof";
import VisualGallery from "./components/VisualGallery";
import LeadForm from "./components/LeadForm";
import AiChatbot from "./components/AiChatbot";

const defaultSettings = {
      logoUrl: "https://i.postimg.cc/wB1qPhcy/Capture.png",
      heroUrl: "https://i.postimg.cc/bYLZk54r/1783312951318-2074044646378298811-8414016855830935991-496752423fc40241103f6194c75f8cad.jpg",
      galleryUrl1: "https://i.postimg.cc/43jfTmBv/1783328837379-2074044646378298811-8414016855830935991-88ef31c46f1536885e966857871b6169.jpg",
      galleryUrl2: "https://i.postimg.cc/6QNHnTGV/1783314611839-2074044646378298811-8414016855830935991-775754a4d3e6d79e59154e19e6107415.jpg",
      galleryUrl3: "https://i.postimg.cc/qBQNyFWy/1783312951341-2074044646378298811-8414016855830935991-91c2f446a04f8a82201eb02734c4a459.jpg",
      avatarUrl1: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
      avatarUrl2: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      avatarUrl3: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      dauAnUrl1: "https://i.postimg.cc/hvFzrK6F/1783331385490-2074044646378298811-8414016855830935991-d1a0e8233e508e018909a6a95a661450.jpg",
      dauAnUrl2: "https://i.postimg.cc/zvmbjqMQ/1783331412684-2074044646378298811-8414016855830935991-8b7ace4e2bfcdcc16e759990ae718012.jpg",
      dauAnUrl3: "https://i.postimg.cc/sxFQc38q/1783331472968-2074044646378298811-8414016855830935991-d5f3a118bceb6909369bf086b7c74708.jpg",
      dauAnUrl4: "https://i.postimg.cc/jq84zfdH/1783330329698-2074044646378298811-8414016855830935991-2513d219c19cfa623f21319967ea1268.jpg",
      dauAnUrl5: "https://i.postimg.cc/6QFWNyYf/1783328837346-2074044646378298811-8414016855830935991-c595c98f88182da3bd235d8a79f767bb.jpg",
      dauAnUrl6: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop"
    };

export default function App() {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80; // Height of the sticky header
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
      
      // Update hash in address bar silently
      window.history.pushState(null, "", `#${id}`);
    }
  };
  
  const [imageSettings, setImageSettings] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vovedu_image_settings");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return { ...defaultSettings, ...parsed };
        } catch (e) {
          console.error("Error reading saved images:", e);
        }
      }
    }
    return defaultSettings;
  });

  const [hasLocalStorageSettings, setHasLocalStorageSettings] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vovedu_image_settings");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return Object.keys(parsed).length > 0;
        } catch (e) {
          return false;
        }
      }
    }
    return false;
  });

  const [isAdminMode, setIsAdminMode] = useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "true" || params.get("edit") === "true") {
        setIsAdminMode(true);
      }
    }
  }, []);

  const [isSavingToCode, setIsSavingToCode] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState("");

  const handleSaveToCode = async (customSettings = imageSettings) => {
    setIsSavingToCode(true);
    try {
      const response = await fetch("/api/save-image-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: customSettings })
      });
      let data: any = {};
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(text || `Lỗi máy chủ (Mã lỗi: ${response.status})`);
      }
      if (data.success) {
        setSaveSuccessMessage("Đã lưu và khóa cứng ảnh vào mã nguồn thành công!");
        setHasLocalStorageSettings(false);
        // Clear local storage so they don't see the recovery banner anymore, since it's hardcoded
        localStorage.removeItem("vovedu_image_settings");
        setTimeout(() => setSaveSuccessMessage(""), 5000);
      } else {
        alert("Lỗi khi lưu ảnh vào mã nguồn: " + data.error);
      }
    } catch (err: any) {
      console.error(err);
      alert("Không thể kết nối đến máy chủ để lưu ảnh vào mã nguồn!");
    } finally {
      setIsSavingToCode(false);
    }
  };

  // Auto-sync custom settings to backend on component mount
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vovedu_image_settings");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && Object.keys(parsed).length > 0) {
            handleSaveToCode(parsed);
          }
        } catch (e) {
          console.error("Error auto-syncing images to code:", e);
        }
      }
    }
  }, []);

  const [showConfigExporter, setShowConfigExporter] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const [showImageManager, setShowImageManager] = useState(false);
  const [tempImageSettings, setTempImageSettings] = useState(() => ({ ...imageSettings }));

  const openImageManager = () => {
    setTempImageSettings({ ...imageSettings });
    setShowImageManager(true);
  };

  const handleUpdateImageField = (key: string, value: string) => {
    setTempImageSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleApplyPreview = () => {
    setImageSettings(tempImageSettings);
    localStorage.setItem("vovedu_image_settings", JSON.stringify(tempImageSettings));
    setHasLocalStorageSettings(true);
    alert("Đã áp dụng xem trước thành công! Bạn có thể xem thay đổi ngay trên giao diện.");
  };

  const handleResetToOriginalDefault = () => {
    const originalDefaults = {
      logoUrl: "https://i.postimg.cc/wB1qPhcy/Capture.png",
      heroUrl: "https://i.postimg.cc/bYLZk54r/1783312951318-2074044646378298811-8414016855830935991-496752423fc40241103f6194c75f8cad.jpg",
      galleryUrl1: "https://i.postimg.cc/43jfTmBv/1783328837379-2074044646378298811-8414016855830935991-88ef31c46f1536885e966857871b6169.jpg",
      galleryUrl2: "https://i.postimg.cc/6QNHnTGV/1783314611839-2074044646378298811-8414016855830935991-775754a4d3e6d79e59154e19e6107415.jpg",
      galleryUrl3: "https://i.postimg.cc/qBQNyFWy/1783312951341-2074044646378298811-8414016855830935991-91c2f446a04f8a82201eb02734c4a459.jpg",
      avatarUrl1: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
      avatarUrl2: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      avatarUrl3: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      dauAnUrl1: "https://i.postimg.cc/hvFzrK6F/1783331385490-2074044646378298811-8414016855830935991-d1a0e8233e508e018909a6a95a661450.jpg",
      dauAnUrl2: "https://i.postimg.cc/zvmbjqMQ/1783331412684-2074044646378298811-8414016855830935991-8b7ace4e2bfcdcc16e759990ae718012.jpg",
      dauAnUrl3: "https://i.postimg.cc/sxFQc38q/1783331472968-2074044646378298811-8414016855830935991-d5f3a118bceb6909369bf086b7c74708.jpg",
      dauAnUrl4: "https://i.postimg.cc/jq84zfdH/1783330329698-2074044646378298811-8414016855830935991-2513d219c19cfa623f21319967ea1268.jpg",
      dauAnUrl5: "https://i.postimg.cc/6QFWNyYf/1783328837346-2074044646378298811-8414016855830935991-c595c98f88182da3bd235d8a79f767bb.jpg",
      dauAnUrl6: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop"
    };
    if (confirm("Bạn có chắc chắn muốn khôi phục toàn bộ ảnh trong form về mặc định ban đầu không? (Hãy bấm tiếp 'Khóa cứng ảnh' để lưu lại hoàn toàn)")) {
      setTempImageSettings(originalDefaults);
    }
  };

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(imageSettings, null, 2));
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 3000);
  };

  const isWideLogo = imageSettings.logoUrl === "https://i.postimg.cc/wB1qPhcy/Capture.png" || 
    imageSettings.logoUrl?.includes("Capture.png") || 
    imageSettings.logoUrl?.includes("wB1qPhcy");

  const toggleFaq = (index: number) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  const faqs = [
    {
      q: "Ngành PR của VOVedu tuyển sinh theo phương thức nào?",
      a: "VOVedu xét tuyển học bạ THPT cực kỳ đơn giản và nhanh chóng. Bạn chỉ cần nộp bản chụp học bạ kỳ 1, 2 lớp 11 và kỳ 1 lớp 12 (hoặc cả năm lớp 12) là đã có cơ hội trúng tuyển giữ chỗ sớm, không cần lo lắng về điểm số thi đại học quá cao."
    },
    {
      q: "Học phí cao đẳng công lập của trường có phát sinh thêm không?",
      a: "Học phí tại VOVedu là học phí công lập theo đúng quy định của Nhà nước, chỉ khoảng từ 10 - 15 triệu/năm học và cam kết KHÔNG phát sinh thêm bất cứ khoản phụ phí nào khác trong suốt quá trình đào tạo 2.5 năm."
    },
    {
      q: "Cơ hội thực hành trực tiếp tại Đài Tiếng nói Việt Nam (VOV) ra sao?",
      a: "Là trường trực thuộc Đài TNVN, sinh viên VOVedu được ưu tiên kiến tập, thực tập thực tế tại các đơn vị báo chí, phát thanh và truyền hình của VOV tại Hà Nội và khu vực lân cận. Các bạn được trực tiếp vận hành máy móc, ghi hình phát sóng thật dưới sự hướng dẫn của các nhà báo gạo cội."
    },
    {
      q: "Làm sao để nhận ưu đãi miễn 100% lệ phí xét tuyển học bạ?",
      a: "Bạn chỉ cần điền đầy đủ thông tin vào Form Đăng Ký trên Landing Page này. Mã hồ sơ của bạn sẽ tự động được áp dụng ưu đãi miễn phí lệ phí xét tuyển trị giá 500.000đ khi nộp học bạ chính thức."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-tr from-blue-50 via-white to-orange-50/40 text-slate-800 flex flex-col selection:bg-orange-500 selection:text-white relative font-sans">
      
      {/* Recovery Banner */}
      {isAdminMode && (hasLocalStorageSettings || saveSuccessMessage) && (
        <div className={`text-white text-xs font-semibold px-4 py-3 relative z-50 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md border-b ${saveSuccessMessage ? 'bg-emerald-500 border-emerald-600' : 'bg-orange-500 border-orange-600'}`}>
          <div className="flex items-center gap-2">
            <span className="text-sm">{saveSuccessMessage ? "✅" : "🎉"}</span>
            <span>
              {saveSuccessMessage || (
                <>
                  Phát hiện ảnh tùy chỉnh của bạn! Hãy bấm <strong className="underline">"Khóa cứng ảnh vào mã nguồn"</strong> hoặc mở <strong className="underline">"Quản lý ảnh"</strong> để cập nhật thủ công.
                </>
              )}
            </span>
          </div>
          <div className="flex gap-2 shrink-0">
            {!saveSuccessMessage && (
              <>
                <button
                  onClick={() => handleSaveToCode()}
                  disabled={isSavingToCode}
                  className="bg-white text-blue-900 px-3 py-1.5 rounded-lg font-bold hover:bg-blue-50 transition-all cursor-pointer shadow-sm text-[11px] disabled:opacity-50"
                >
                  {isSavingToCode ? "⏳ Đang khóa..." : "Khóa cứng ảnh vào mã nguồn"}
                </button>
                <button
                  onClick={openImageManager}
                  className="bg-white/15 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-white/25 transition-all cursor-pointer text-[11px]"
                >
                  ⚙️ Quản lý ảnh trực tiếp
                </button>
              </>
            )}
            <button
              onClick={() => {
                setHasLocalStorageSettings(false);
                setSaveSuccessMessage("");
              }}
              className={`${saveSuccessMessage ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-orange-600 hover:bg-orange-700'} text-white px-2.5 py-1.5 rounded-lg transition-all cursor-pointer text-[11px]`}
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Code Exporter Modal */}
      <AnimatePresence>
        {showConfigExporter && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfigExporter(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-white rounded-3xl p-6 shadow-2xl z-50 border border-slate-100 flex flex-col gap-4 font-sans text-slate-800"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="font-extrabold text-blue-900 text-sm tracking-tight uppercase">Mã cấu hình ảnh của bạn</h3>
                <button
                  onClick={() => setShowConfigExporter(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Hãy sao chép toàn bộ mã JSON dưới đây và gửi trực tiếp vào chat cho tôi. Tôi sẽ lập tức thay thế toàn bộ ảnh mẫu bằng ảnh thật này và khóa cứng vào code cho bạn!
              </p>
              <textarea
                readOnly
                value={JSON.stringify(imageSettings, null, 2)}
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                className="w-full h-48 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-mono text-slate-600 focus:outline-none"
              />
              <div className="flex gap-2.5">
                <button
                  onClick={handleCopyConfig}
                  className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                >
                  {copiedText ? "✓ Đã sao chép thành công!" : "Sao chép mã JSON"}
                </button>
                <button
                  onClick={() => setShowConfigExporter(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </>
        )}

        {showImageManager && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowImageManager(false)}
              className="fixed inset-0 bg-black/80 z-[100] cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 md:inset-x-auto top-1/2 -translate-y-1/2 md:left-1/2 md:-translate-x-1/2 max-w-2xl w-full mx-auto bg-white rounded-3xl p-6 shadow-2xl z-[101] border border-slate-100 flex flex-col gap-4 font-sans text-slate-800 h-[85vh] max-h-[700px]"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-2">
                  <Image className="w-5 h-5 text-blue-600" />
                  <h3 className="font-extrabold text-blue-900 text-sm tracking-tight uppercase">Quản lý Ảnh Landing Page</h3>
                </div>
                <button
                  onClick={() => setShowImageManager(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer p-1 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-blue-50 text-blue-950 text-[11px] p-3 rounded-2xl leading-relaxed shrink-0 flex flex-col gap-1">
                <p className="font-bold text-blue-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Hướng dẫn thêm ảnh thủ công & Khóa cứng:
                </p>
                <p>1. Copy link ảnh của bạn (đã tải lên Postimg, Imgur...) rồi dán vào các ô bên dưới.</p>
                <p>2. Bấm <strong className="underline">"Áp dụng Xem trước"</strong> để kiểm tra hiển thị tức thì bên ngoài giao diện.</p>
                <p>3. Bấm <strong className="underline">"Khóa cứng vào mã nguồn"</strong> để lưu vĩnh viễn thẳng vào file code của Server. Kể cả khi Vercel hay Render reload cũng không bao giờ mất!</p>
              </div>

              {/* Tabs list */}
              <div className="flex border-b border-slate-100 shrink-0 text-[11px] font-semibold gap-1 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveTab("general")}
                  className={`px-3 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeTab === "general" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  Logo & Bìa Hero
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("gallery")}
                  className={`px-3 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeTab === "gallery" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  Thư viện (3 ảnh)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("dauAn")}
                  className={`px-3 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeTab === "dauAn" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  Dấu ấn & Sự kiện (6 ảnh)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("avatars")}
                  className={`px-3 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${activeTab === "avatars" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  Đại sứ Sinh viên (3 ảnh)
                </button>
              </div>

              {/* Fields Container */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 py-2">
                {activeTab === "general" && (
                  <div className="space-y-4">
                    {/* logoUrl */}
                    <div className="flex flex-col sm:flex-row gap-4 items-start bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                        {tempImageSettings.logoUrl ? (
                          <img src={tempImageSettings.logoUrl} alt="Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-[10px] text-slate-400">Không ảnh</span>
                        )}
                      </div>
                      <div className="flex-1 w-full space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Logo Trường (Phía trên cùng)</label>
                        <input
                          type="text"
                          value={tempImageSettings.logoUrl || ""}
                          onChange={(e) => handleUpdateImageField("logoUrl", e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-600 focus:outline-none focus:border-blue-500"
                          placeholder="https://..."
                        />
                      </div>
                    </div>

                    {/* heroUrl */}
                    <div className="flex flex-col sm:flex-row gap-4 items-start bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                        {tempImageSettings.heroUrl ? (
                          <img src={tempImageSettings.heroUrl} alt="Hero" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-[10px] text-slate-400">Không ảnh</span>
                        )}
                      </div>
                      <div className="flex-1 w-full space-y-1.5">
                        <label className="text-xs font-bold text-slate-700">Ảnh bìa chính Hero (Background phía sau hoặc Banner chính)</label>
                        <input
                          type="text"
                          value={tempImageSettings.heroUrl || ""}
                          onChange={(e) => handleUpdateImageField("heroUrl", e.target.value)}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-600 focus:outline-none focus:border-blue-500"
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "gallery" && (
                  <div className="space-y-4">
                    {["galleryUrl1", "galleryUrl2", "galleryUrl3"].map((key, idx) => (
                      <div key={key} className="flex flex-col sm:flex-row gap-4 items-start bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                          {tempImageSettings[key as keyof typeof tempImageSettings] ? (
                            <img src={tempImageSettings[key as keyof typeof tempImageSettings]} alt={`Thư viện ${idx + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="text-[10px] text-slate-400">Không ảnh</span>
                          )}
                        </div>
                        <div className="flex-1 w-full space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Ảnh Thư viện Nghệ thuật {idx + 1}</label>
                          <input
                            type="text"
                            value={tempImageSettings[key as keyof typeof tempImageSettings] || ""}
                            onChange={(e) => handleUpdateImageField(key, e.target.value)}
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-600 focus:outline-none focus:border-blue-500"
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "dauAn" && (
                  <div className="space-y-4">
                    {["dauAnUrl1", "dauAnUrl2", "dauAnUrl3", "dauAnUrl4", "dauAnUrl5", "dauAnUrl6"].map((key, idx) => (
                      <div key={key} className="flex flex-col sm:flex-row gap-4 items-start bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                          {tempImageSettings[key as keyof typeof tempImageSettings] ? (
                            <img src={tempImageSettings[key as keyof typeof tempImageSettings]} alt={`Dấu ấn ${idx + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="text-[10px] text-slate-400">Không ảnh</span>
                          )}
                        </div>
                        <div className="flex-1 w-full space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Ảnh Dấu ấn Hoạt động, Dự án Sinh viên {idx + 1}</label>
                          <input
                            type="text"
                            value={tempImageSettings[key as keyof typeof tempImageSettings] || ""}
                            onChange={(e) => handleUpdateImageField(key, e.target.value)}
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-600 focus:outline-none focus:border-blue-500"
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "avatars" && (
                  <div className="space-y-4">
                    {["avatarUrl1", "avatarUrl2", "avatarUrl3"].map((key, idx) => (
                      <div key={key} className="flex flex-col sm:flex-row gap-4 items-start bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <div className="w-16 h-16 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                          {tempImageSettings[key as keyof typeof tempImageSettings] ? (
                            <img src={tempImageSettings[key as keyof typeof tempImageSettings]} alt={`Đại sứ ${idx + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="text-[10px] text-slate-400">Không ảnh</span>
                          )}
                        </div>
                        <div className="flex-1 w-full space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Ảnh đại diện Đại sứ Sinh viên {idx + 1}</label>
                          <input
                            type="text"
                            value={tempImageSettings[key as keyof typeof tempImageSettings] || ""}
                            onChange={(e) => handleUpdateImageField(key, e.target.value)}
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-600 focus:outline-none focus:border-blue-500"
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action buttons at bottom */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleApplyPreview}
                  className="flex-1 min-w-[120px] py-3 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  Áp dụng Xem trước
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveToCode(tempImageSettings)}
                  disabled={isSavingToCode}
                  className="flex-1 min-w-[150px] py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-md shadow-emerald-100"
                >
                  <Save className="w-4 h-4" />
                  {isSavingToCode ? "⏳ Đang khóa cứng..." : "Khóa cứng vào mã nguồn"}
                </button>
                <button
                  type="button"
                  onClick={handleResetToOriginalDefault}
                  title="Khôi phục ảnh mẫu mặc định ban đầu"
                  className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowImageManager(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Dynamic Background Accents */}
      <div className="absolute top-0 left-0 right-0 h-[800px] bg-gradient-to-b from-blue-100/20 via-orange-100/10 to-transparent pointer-events-none z-0" />

      {/* Header Sticky / Glassmorphism Bar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-blue-100/80 shadow-sm shadow-blue-100/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-22 md:h-24 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isWideLogo ? (
              <div className="relative cursor-pointer">
                <div className="relative rounded-xl bg-white/50 hover:bg-white transition-colors">
                  {imageSettings.logoUrl ? (
                    <img 
                      src={imageSettings.logoUrl} 
                      alt="VOVedu Logo" 
                      referrerPolicy="no-referrer"
                      className="h-14 sm:h-16 md:h-18 w-auto object-contain max-w-[220px] sm:max-w-[280px] md:max-w-[360px] block" 
                    />
                  ) : (
                    <div className="h-12 px-4 rounded-lg bg-slate-900 text-white flex items-center justify-center font-black">
                      VOVedu
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="relative cursor-pointer">
                  {/* Simple and clean logo container without flashy colors */}
                  <div className="relative rounded-xl border border-slate-200/80 p-1 bg-white shadow-sm hover:border-slate-300 transition-colors">
                    {imageSettings.logoUrl ? (
                      <img 
                        src={imageSettings.logoUrl} 
                        alt="VOVedu Logo" 
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover block" 
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                        <Radio size={20} className="text-white" />
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-blue-900 tracking-tight text-xl">VOVedu</span>
                    <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded font-extrabold uppercase tracking-wider">PR</span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest mt-0.5">Cao đẳng Phát thanh Truyền hình</p>
                </div>
              </>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-[11px] font-extrabold tracking-widest uppercase text-slate-500">
            <a 
              href="#section-why-us" 
              onClick={(e) => handleSmoothScroll(e, "section-why-us")}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Ưu thế
            </a>
            <a 
              href="#section-visuals" 
              onClick={(e) => handleSmoothScroll(e, "section-visuals")}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Ý tưởng hình ảnh
            </a>
            <a 
              href="#section-dau-an" 
              onClick={(e) => handleSmoothScroll(e, "section-dau-an")}
              className="hover:text-blue-600 transition-colors text-orange-600 flex items-center gap-1.5 font-black cursor-pointer"
            >
              <Sparkles size={12} className="animate-pulse" />
              <span>Dấu ấn VOVedu</span>
            </a>
            <a 
              href="#section-register" 
              onClick={(e) => handleSmoothScroll(e, "section-register")}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Đăng ký giữ chỗ
            </a>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex md:hidden p-2 text-slate-600 hover:text-blue-600 focus:outline-none transition-colors rounded-xl hover:bg-slate-50 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="md:hidden bg-white border-t border-blue-100 overflow-hidden"
            >
              <div className="px-6 py-4 space-y-1.5 flex flex-col text-[11px] font-extrabold tracking-widest uppercase text-slate-500">
                <a 
                  href="#section-why-us" 
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    handleSmoothScroll(e, "section-why-us");
                  }}
                  className="hover:text-blue-600 py-3 px-3 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Ưu thế
                </a>
                <a 
                  href="#section-visuals" 
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    handleSmoothScroll(e, "section-visuals");
                  }}
                  className="hover:text-blue-600 py-3 px-3 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Ý tưởng hình ảnh
                </a>
                <a 
                  href="#section-dau-an" 
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    handleSmoothScroll(e, "section-dau-an");
                  }}
                  className="hover:text-blue-600 py-3 px-3 rounded-xl hover:bg-slate-50 text-orange-600 flex items-center gap-1.5 font-black"
                >
                  <Sparkles size={12} className="animate-pulse" />
                  <span>Dấu ấn VOVedu</span>
                </a>
                <a 
                  href="#section-register" 
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    handleSmoothScroll(e, "section-register");
                  }}
                  className="hover:text-blue-600 py-3 px-3 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Đăng ký giữ chỗ
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Container */}
      <main className="flex-1 relative z-10">
        <div className="space-y-20 pb-20">
              {/* HERO SECTION */}
              <section id="section-hero" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-24 pb-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                  
                  {/* Left Column Copywriting */}
                  <div className="lg:col-span-7 space-y-8 text-center lg:text-left relative z-10">
                    <span className="bg-blue-600 text-white text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-2 rounded-full w-fit mb-4 inline-flex items-center gap-1.5 shadow-md shadow-blue-200">
                      <Gift size={12} className="text-white animate-bounce" />
                      <span>Học phí công lập cực rẻ • Xét học bạ dễ trúng tuyển</span>
                    </span>

                    <motion.h1 
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: {
                            staggerChildren: 0.2,
                          }
                        }
                      }}
                      className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-blue-900 leading-[1.1] tracking-tight"
                    >
                      <motion.span 
                        variants={{
                          hidden: { opacity: 0, y: 30 },
                          visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80, damping: 12 } }
                        }}
                        className="block"
                      >
                        2.5 Năm Làm Chủ
                      </motion.span>
                      <motion.span 
                        variants={{
                          hidden: { opacity: 0, y: 40 },
                          visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80, damping: 12 } }
                        }}
                        className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 italic font-black block mt-2 pb-1"
                      >
                        Không Gian <br />Truyền Thông Số
                      </motion.span>
                    </motion.h1>

                    <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
                      Cơ hội trở thành Content Creator, Video Producer, Chuyên viên Digital PR chuyên nghiệp cùng 
                      <strong> VOVedu Ngành PR</strong>. Trực thuộc Đài Tiếng nói Việt Nam (VOV), thực hành 100% tại hệ thống phòng thu đẳng cấp và các cơ quan truyền thông quốc gia.
                    </p>

                    {/* Quick benefits icons in hero */}
                    <div className="grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0 py-2">
                      <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-1">
                        <span className="text-2xl font-black text-blue-600">2.5 Năm</span>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Nhận bằng quốc gia</span>
                      </div>
                      <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-1">
                        <span className="text-2xl font-black text-indigo-600">10-15tr</span>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Học phí / năm học</span>
                      </div>
                      <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-1">
                        <span className="text-2xl font-black text-orange-600">100%</span>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Thực hành tác nghiệp</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                      <a
                        id="btn-hero-register-cta"
                        href="#section-register"
                        onClick={(e) => handleSmoothScroll(e, "section-register")}
                        className="w-full sm:w-auto px-10 py-5 bg-orange-500 hover:bg-orange-400 text-white font-black rounded-2xl shadow-xl shadow-orange-900/20 active:scale-95 transition-all text-center text-base cursor-pointer tracking-wider uppercase"
                      >
                        Giữ chỗ ngay nhận quà sớm 🚀
                      </a>
                      <a
                        id="btn-hero-explore-cta"
                        href="#section-why-us"
                        onClick={(e) => handleSmoothScroll(e, "section-why-us")}
                        className="w-full sm:w-auto px-10 py-5 bg-white hover:bg-slate-50 border border-blue-100 text-slate-700 font-black rounded-2xl shadow-xl shadow-blue-100/30 active:scale-95 transition-all text-center text-base cursor-pointer flex items-center justify-center gap-2"
                      >
                        <span>Khám phá lộ trình</span>
                        <ArrowRight size={18} />
                      </a>
                    </div>
                  </div>

                  {/* Right Column - Beautiful Photo Concept description Card representing the main Hero image */}
                  <div className="lg:col-span-5 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-tr from-blue-500/15 to-orange-500/20 rounded-full blur-3xl -z-10" />
                    
                    <div className="relative rounded-[2.5rem] overflow-hidden border border-blue-800 shadow-2xl bg-slate-900 group aspect-[4/5] sm:aspect-auto sm:h-[480px]">
                      {imageSettings.heroUrl ? (
                        <div className="absolute inset-0 w-full h-full">
                          <img 
                            src={imageSettings.heroUrl} 
                            alt="VOVedu PR Recording Studio" 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                          />
                          {/* Deep overlay to maintain text readability and contrast */}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950" />
                      )}
                      
                      <div className="absolute inset-0 p-8 flex flex-col justify-end z-10">

                        <div className="space-y-4">
                          <div className="w-12 h-12 rounded-2xl bg-white/10 text-orange-400 flex items-center justify-center shadow-inner backdrop-blur-md">
                            <Sparkles size={20} className="animate-spin" style={{ animationDuration: "12s" }} />
                          </div>
                          <h4 className="text-lg md:text-xl font-black text-white tracking-tight leading-snug">
                            Lễ Trao Chứng Chỉ & Tốt Nghiệp VOVedu <br />
                            <span className="text-xs text-blue-400 font-extrabold uppercase tracking-widest block mt-1">VOVEDU GRADUATION & SUCCESS</span>
                          </h4>
                          
                          <div className="bg-black/35 backdrop-blur-md border border-white/5 p-4 rounded-2xl text-slate-200 text-xs leading-relaxed space-y-1">
                            <p className="italic">
                              "Tập thể giảng viên cùng sinh viên ngành PR rạng rỡ và tự hào trong ngày nhận chứng chỉ đào tạo thực chiến dưới mái trường VOVedu (Đài Tiếng nói Việt Nam)."
                            </p>
                          </div>

                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </section>

              {/* CORE BENEFITS / WHY US SECTION */}
              <section id="section-why-us" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <WhyUs />
              </section>

              {/* INTERACTIVE VISUAL GALLERY SECTION */}
              <section id="section-visuals" className="bg-gradient-to-b from-blue-50/20 via-blue-50/40 to-blue-50/20 border-y border-blue-100/40 py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <VisualGallery imageUrls={imageSettings} />
                </div>
              </section>

              {/* DẤU ẤN GALLERY SECTION */}
              <section id="section-dau-an" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SocialProof imageUrls={imageSettings} />
              </section>

              {/* REGISTRATION FORM SECTION (SPLIT LAYOUT FOR CRO OPTIMIZATION) */}
              <section id="section-register" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center bg-white p-8 sm:p-12 md:p-16 rounded-[2.5rem] border border-blue-100/60 shadow-2xl shadow-blue-100/40 relative overflow-hidden">
                  <div className="absolute -top-12 -left-12 w-48 h-48 bg-blue-100/30 rounded-full blur-2xl pointer-events-none" />
                  
                  {/* Left Column Information */}
                  <div className="lg:col-span-6 space-y-8 text-slate-700 relative z-10">
                    <div>
                      <span className="text-xs font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full">Cơ hội tốt nhất cho bạn</span>
                      <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-blue-900 tracking-tight mt-3 leading-tight">
                        Bắt đầu sự nghiệp truyền thông của bạn <span className="text-orange-500 italic">tại đây.</span>
                      </h2>
                    </div>

                    <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                      Đừng bỏ lỡ thời điểm vàng! Ngành Quan hệ công chúng (PR) VOVedu áp dụng phương thức xét tuyển học bạ cực đơn giản để giúp bạn chạm tới giấc mơ. Đăng ký sớm để nhận hàng loạt ưu đãi có 1-0-2.
                    </p>

                    <div className="space-y-5">
                      <h4 className="font-extrabold text-[11px] text-slate-400 uppercase tracking-widest">Hành trình 3 bước nhận giữ chỗ:</h4>
                      
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 font-black text-sm flex items-center justify-center shrink-0 shadow-sm border border-blue-200/50">
                          1
                        </div>
                        <div className="space-y-1">
                          <h5 className="font-black text-blue-900 text-sm sm:text-base">Hoàn thành Form đăng ký</h5>
                          <p className="text-xs text-slate-500">Điền nhanh 5 thông tin cơ bản nhất trên di động trong 1 phút.</p>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 font-black text-sm flex items-center justify-center shrink-0 shadow-sm border border-orange-200/50">
                          2
                        </div>
                        <div className="space-y-1">
                          <h5 className="font-black text-blue-900 text-sm sm:text-base">Hội đồng gọi điện tư vấn</h5>
                          <p className="text-xs text-slate-500">Xác nhận mã số đăng ký giữ chỗ và ưu tiên học bổng.</p>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 font-black text-sm flex items-center justify-center shrink-0 shadow-sm border border-emerald-200/50">
                          3
                        </div>
                        <div className="space-y-1">
                          <h5 className="font-black text-blue-900 text-sm sm:text-base">Nộp học bạ trúng tuyển</h5>
                          <p className="text-xs text-slate-500">Hoàn thành hồ sơ đơn giản, rạng rỡ nhập học VOVedu.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column Lead Form */}
                  <div className="lg:col-span-6 relative z-10">
                    <LeadForm />
                  </div>

                </div>
              </section>

              {/* FAQ SECTION */}
              <section id="section-faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <div className="text-center space-y-3 mb-12">
                  <h2 className="text-3xl md:text-4xl font-black text-blue-900 tracking-tight">Giải Đáp Thắc Mắc Thường Gặp</h2>
                  <p className="text-slate-500 text-xs md:text-sm max-w-lg mx-auto">Hội đồng tuyển sinh trả lời nhanh các câu hỏi được phụ huynh quan tâm nhiều nhất.</p>
                </div>

                <div className="space-y-4">
                  {faqs.map((faq, idx) => (
                    <div 
                      key={idx} 
                      className="bg-white rounded-3xl border border-blue-50 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-blue-100/30"
                    >
                      <button
                        onClick={() => toggleFaq(idx)}
                        className="w-full px-7 py-5 text-left flex items-center justify-between font-black text-sm md:text-base text-blue-900 hover:text-blue-600 focus:outline-none transition-colors"
                      >
                        <span className="pr-4">{faq.q}</span>
                        <ChevronDown 
                          size={20} 
                          className={`text-slate-400 transition-transform duration-300 shrink-0 ml-2 ${faqOpen === idx ? "rotate-180 text-blue-600" : ""}`} 
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {faqOpen === idx && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="overflow-hidden border-t border-blue-50"
                          >
                            <div className="px-7 py-5 text-xs md:text-sm text-slate-600 leading-relaxed bg-gradient-to-b from-blue-50/10 to-blue-50/20">
                              {faq.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </section>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 border-b border-slate-800 pb-8 mb-8">
            
            {/* School Info Column */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2 text-white">
                <span className="font-extrabold text-base tracking-wider uppercase border-b-2 border-orange-500 pb-1">VOVedu Ngành PR</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Trường Cao đẳng Phát thanh Truyền hình - Đơn vị sự nghiệp công lập trực thuộc Đài Tiếng nói Việt Nam (VOV). Môi trường giáo dục hiện đại, năng động, bứt phá sự nghiệp truyền thông tương lai.
              </p>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-orange-500 shrink-0" />
                  <span>Cơ sở Hà Nam: 136 Quy Lưu, Phủ Lý, Hà Nam.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-blue-500 shrink-0" />
                  <span>Điện thoại tuyển sinh: 0922 222 377 - Hotline 24/7.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-indigo-500 shrink-0" />
                  <span>Email: tuyensinh@vovedu.edu.vn</span>
                </div>
              </div>
            </div>

             {/* Quick Links Column */}
            <div className="md:col-span-3 space-y-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Danh mục tuyển sinh</h4>
              <ul className="space-y-2 text-xs text-slate-500">
                <li>
                  <a 
                    href="#section-why-us" 
                    onClick={(e) => handleSmoothScroll(e, "section-why-us")}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Ưu thế vượt trội
                  </a>
                </li>
                <li>
                  <a 
                    href="#section-visuals" 
                    onClick={(e) => handleSmoothScroll(e, "section-visuals")}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Tác phẩm nhiếp ảnh ý tưởng
                  </a>
                </li>
                <li>
                  <a 
                    href="#section-dau-an" 
                    onClick={(e) => handleSmoothScroll(e, "section-dau-an")}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Dấu ấn sinh viên PR
                  </a>
                </li>
                <li>
                  <a 
                    href="#section-register" 
                    onClick={(e) => handleSmoothScroll(e, "section-register")}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Biểu mẫu đăng ký giữ chỗ
                  </a>
                </li>
              </ul>
            </div>

            {/* Admissions Call to Action footer */}
            <div className="md:col-span-4 space-y-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider whitespace-normal break-words leading-snug">Hội đồng Tuyển sinh VOVedu</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đăng ký ngay hôm nay để nhận quyền lợi ưu tiên và không bỏ lỡ các suất học bổng VOV Tài năng truyền thông vô cùng giá trị.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href="#section-register"
                  onClick={(e) => handleSmoothScroll(e, "section-register")}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs text-center cursor-pointer transition-all shadow-sm"
                >
                  Gửi hồ sơ học bạ ngay
                </a>
              </div>
            </div>

          </div>

          {/* Credits and Legals */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-600 gap-4">
            <p>© 2026 VOVedu. Bảo lưu mọi quyền. Đào tạo chính quy cấp Cao đẳng công lập.</p>
            <p>Thiết kế bởi Chuyên gia UI/UX & CRO Tuyển sinh Đại học VOV.</p>
          </div>
        </div>
      </footer>



      {/* FLOATING IMAGE CONFIGURATION BUTTON FOR QUICK MANUAL CHANGES */}
      {isAdminMode && (
        <div className="fixed bottom-6 left-6 z-40 flex flex-col gap-2">
          <button
            type="button"
            onClick={openImageManager}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all border border-slate-700/50 cursor-pointer active:scale-95 group"
          >
            <Settings className="w-4 h-4 group-hover:rotate-45 transition-transform" />
            <span>Quản lý ảnh Landing Page</span>
          </button>
        </div>
      )}

      {/* FLOATING AI ASSISTANT WIDGET (Always present across both views for counselor help) */}
      <AiChatbot />

    </div>
  );
}
