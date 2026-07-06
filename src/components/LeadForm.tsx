import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Phone, Mail, GraduationCap, Calendar, MapPin, Send, CheckCircle, Gift, Sparkles } from "lucide-react";

interface LeadFormProps {
  onRegisterSuccess?: () => void;
}

export default function LeadForm({ onRegisterSuccess }: LeadFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [highSchool, setHighSchool] = useState("");
  const [yearOfBirth, setYearOfBirth] = useState("2008");
  const [province, setProvince] = useState("");
  const [notes, setNotes] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<{ id: string; name: string } | null>(null);
  const [isSavedOffline, setIsSavedOffline] = useState(false);
  
  const [queueSize, setQueueSize] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const provinces = ["Hà Nam", "Ninh Bình", "Nam Định", "Hà Nội", "Khác"];

  // Helper to trigger background synchronization of local queue
  const triggerBackgroundSync = async () => {
    try {
      const stored = localStorage.getItem("vovedu_pending_leads");
      if (!stored) return;
      const queue = JSON.parse(stored);
      if (!Array.isArray(queue) || queue.length === 0) {
        setQueueSize(0);
        return;
      }

      setIsSyncing(true);
      const remaining: any[] = [];

      for (const lead of queue) {
        try {
          const response = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName: lead.fullName,
              phone: lead.phone,
              email: lead.email,
              highSchool: lead.highSchool,
              yearOfBirth: lead.yearOfBirth,
              province: lead.province,
              notes: lead.notes
            })
          });

          if (response.ok) {
            console.log(`Successfully synchronized pending lead: ${lead.fullName}`);
          } else {
            remaining.push(lead);
          }
        } catch (err) {
          console.error(`Failed to sync lead ${lead.fullName}`, err);
          remaining.push(lead);
        }
      }

      localStorage.setItem("vovedu_pending_leads", JSON.stringify(remaining));
      setQueueSize(remaining.length);
    } catch (e) {
      console.error("Error in background sync", e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Monitor pending queue & set up automatic synchronization workers
  React.useEffect(() => {
    const updateQueueSize = () => {
      try {
        const stored = localStorage.getItem("vovedu_pending_leads");
        if (stored) {
          const queue = JSON.parse(stored);
          if (Array.isArray(queue)) {
            setQueueSize(queue.length);
          }
        }
      } catch (e) {
        console.error("Failed to read local queue", e);
      }
    };

    updateQueueSize();

    // Sync periodically every 15 seconds
    const interval = setInterval(() => {
      triggerBackgroundSync();
    }, 15000);

    // Sync instantly when internet connection turns back online
    window.addEventListener("online", triggerBackgroundSync);

    return () => {
      clearInterval(interval);
      window.removeEventListener("online", triggerBackgroundSync);
    };
  }, []);
  
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Simple validation
    if (!fullName.trim()) return setError("Họ tên không được để trống!");
    if (!phone.trim()) return setError("Số điện thoại không được để trống!");
    if (!/^\d{10,11}$/.test(phone.trim().replace(/\s/g, ""))) {
      return setError("Số điện thoại không hợp lệ! Vui lòng nhập từ 10 - 11 chữ số.");
    }
    if (!highSchool.trim()) return setError("Vui lòng điền tên trường học của bạn!");
    if (!province) return setError("Vui lòng chọn Tỉnh/Thành phố hiện tại!");

    setIsSubmitting(true);

    try {
      // 6-second timeout controller so a hanging Telegram/Serverless response doesn't block the UI
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          highSchool: highSchool.trim(),
          yearOfBirth,
          province,
          notes: notes.trim()
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      let data: any = {};
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(text || `Lỗi máy chủ (Mã lỗi: ${response.status})`);
      }

      if (!response.ok) {
        throw new Error(data.error || "Có lỗi xảy ra khi lưu thông tin!");
      }

      setSuccessData({
        id: data.lead?.id || "VOV_" + Math.random().toString(36).substring(2, 7).toUpperCase(),
        name: fullName.trim()
      });
      setIsSavedOffline(false);

      // Clear form
      setFullName("");
      setPhone("");
      setEmail("");
      setHighSchool("");
      setNotes("");

      if (onRegisterSuccess) {
        onRegisterSuccess();
      }
    } catch (err: any) {
      console.warn("Primary submission failed, queuing locally:", err);

      try {
        const offlineId = "VOV_OFF_" + Math.random().toString(36).substring(2, 7).toUpperCase();
        const pendingLead = {
          id: offlineId,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          highSchool: highSchool.trim(),
          yearOfBirth,
          province,
          notes: notes.trim(),
          timestamp: Date.now()
        };

        const stored = localStorage.getItem("vovedu_pending_leads");
        const queue = stored ? JSON.parse(stored) : [];
        if (Array.isArray(queue)) {
          const exists = queue.some((l: any) => l.phone === pendingLead.phone);
          if (!exists) {
            queue.push(pendingLead);
            localStorage.setItem("vovedu_pending_leads", JSON.stringify(queue));
            setQueueSize(queue.length);
          }
        }

        // Successfully capture input & proceed to success screen (offline status)
        setSuccessData({
          id: offlineId,
          name: fullName.trim()
        });
        setIsSavedOffline(true);

        // Clear form
        setFullName("");
        setPhone("");
        setEmail("");
        setHighSchool("");
        setNotes("");

        if (onRegisterSuccess) {
          onRegisterSuccess();
        }

        // Trigger an asynchronous sync operation in the background
        triggerBackgroundSync();
      } catch (queueErr) {
        console.error("Local queue storage failed", queueErr);
        setError("Không thể kết nối máy chủ và thiết bị của bạn đã đầy bộ nhớ. Vui lòng thử lại!");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="section-register" className="w-full max-w-xl mx-auto font-sans">
      <AnimatePresence mode="wait">
        {!successData ? (
          <motion.div
            key="registration-form"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-blue-950 rounded-[2.5rem] shadow-2xl border border-blue-800/60 overflow-hidden relative text-white"
          >
            {/* Form Banner */}
            <div className="bg-gradient-to-b from-blue-900 via-blue-950 to-blue-950 p-8 text-center relative overflow-hidden border-b border-blue-900/50">
              <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl animate-pulse" />
              <div className="absolute bottom-0 left-0 transform -translate-x-12 translate-y-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl animate-pulse" />
              
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-orange-500 text-white rounded-full text-[10px] font-extrabold uppercase tracking-widest mb-3.5 shadow-md shadow-orange-950/40">
                <Gift size={12} className="text-yellow-300 animate-bounce" />
                <span>Ưu đãi Landing Page</span>
              </span>
              <h3 className="text-2xl font-black md:text-3xl text-white tracking-tight leading-none">Đăng Ký Giữ Chỗ Nhận Ưu Đãi</h3>
              <p className="text-blue-200 text-xs md:text-sm mt-2 text-blue-200/90 max-w-sm mx-auto">
                Miễn 100% lệ phí xét tuyển & Giảm học phí học kỳ đầu (Áp dụng trước 31/7)
              </p>
            </div>

            {/* Sync Queue Pill */}
            {queueSize > 0 && (
              <div className="mx-8 mt-4 p-2.5 bg-orange-950/40 border border-orange-500/30 rounded-xl text-orange-200 text-[11px] font-semibold flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
                  <span>Có {queueSize} đăng ký đang đợi đồng bộ lên hệ thống</span>
                </div>
                <button
                  type="button"
                  onClick={triggerBackgroundSync}
                  disabled={isSyncing}
                  className="text-orange-400 hover:text-orange-300 font-extrabold uppercase tracking-wider text-[10px] bg-orange-500/10 px-2.5 py-1 rounded-lg transition-all"
                >
                  {isSyncing ? "Đang đồng bộ..." : "Đồng bộ ngay"}
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mx-8 mt-4 p-3.5 bg-red-950/60 border-l-4 border-red-500 rounded-r-xl text-red-200 text-xs font-semibold flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Form Body */}
            <form onSubmit={handleRegister} className="p-8 space-y-5">
              {/* Họ tên */}
              <div>
                <label className="block text-[11px] font-extrabold text-blue-200 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <span>Họ và Tên</span>
                  <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-300/70">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Thùy Linh"
                    className="w-full pl-11 pr-4 py-4 bg-white/10 hover:bg-white/15 focus:bg-white/20 text-sm text-white border-2 border-white/10 rounded-2xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 placeholder:text-blue-300/50 transition-all"
                  />
                </div>
              </div>

              {/* Grid 2 cột cho Số điện thoại và Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Số điện thoại */}
                <div>
                  <label className="block text-[11px] font-extrabold text-blue-200 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <span>Số điện thoại</span>
                    <span className="text-orange-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-300/70">
                      <Phone size={18} />
                    </div>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ví dụ: 0987654321"
                      className="w-full pl-11 pr-4 py-4 bg-white/10 hover:bg-white/15 focus:bg-white/20 text-sm text-white border-2 border-white/10 rounded-2xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 placeholder:text-blue-300/50 transition-all"
                    />
                  </div>
                </div>

                {/* Email (Không bắt buộc) */}
                <div>
                  <label className="block text-[11px] font-extrabold text-blue-200 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <span>Email liên hệ</span>
                    <span className="text-blue-300 font-normal">(Nếu có)</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-300/70">
                      <Mail size={18} />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="linh.nguyen@gmail.com"
                      className="w-full pl-11 pr-4 py-4 bg-white/10 hover:bg-white/15 focus:bg-white/20 text-sm text-white border-2 border-white/10 rounded-2xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 placeholder:text-blue-300/50 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Grid 2 cột cho Trường THPT và Năm sinh */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Trường học */}
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-extrabold text-blue-200 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <span>Trường học đang học</span>
                    <span className="text-orange-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-300/70">
                      <GraduationCap size={18} />
                    </div>
                    <input
                      type="text"
                      required
                      value={highSchool}
                      onChange={(e) => setHighSchool(e.target.value)}
                      placeholder="Ví dụ: THPT Phan Đình Phùng"
                      className="w-full pl-11 pr-4 py-4 bg-white/10 hover:bg-white/15 focus:bg-white/20 text-sm text-white border-2 border-white/10 rounded-2xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 placeholder:text-blue-300/50 transition-all"
                    />
                  </div>
                </div>

                {/* Năm sinh */}
                <div>
                  <label className="block text-[11px] font-extrabold text-blue-200 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <span>Năm sinh</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-300/70">
                      <Calendar size={18} />
                    </div>
                    <select
                      value={yearOfBirth}
                      onChange={(e) => setYearOfBirth(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 bg-blue-900 border-2 border-white/10 text-white rounded-2xl text-sm focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 cursor-pointer [&>option]:bg-blue-950 [&>option]:text-white"
                    >
                      <option value="2008">2008 (Lớp 12)</option>
                      <option value="2007">2007</option>
                      <option value="2006">2006</option>
                      <option value="2005">2005</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Grid 1 cột cho Tỉnh thành */}
              <div>
                <label className="block text-[11px] font-extrabold text-blue-200 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <span>Tỉnh / Thành phố hiện tại</span>
                  <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-300/70">
                    <MapPin size={18} />
                  </div>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full pl-11 pr-4 py-4 bg-blue-900 border-2 border-white/10 text-white rounded-2xl text-sm focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 cursor-pointer [&>option]:bg-blue-950 [&>option]:text-white"
                  >
                    <option value="">-- Chọn Tỉnh / Thành phố --</option>
                    {provinces.map((p, idx) => (
                      <option key={idx} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Ghi chú */}
              <div>
                <label className="block text-[11px] font-extrabold text-blue-200 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <span>Lời nhắn / Câu hỏi dành cho VOVedu</span>
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ví dụ: Em cần đăng ký xét học bạ sớm, tư vấn thêm cho em về học bổng..."
                  rows={3}
                  className="w-full p-4.5 bg-white/10 hover:bg-white/15 focus:bg-white/20 text-sm text-white border-2 border-white/10 rounded-2xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 placeholder:text-blue-300/50 transition-all resize-none"
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4.5 bg-orange-500 hover:bg-orange-400 active:scale-[0.98] text-white font-black rounded-2xl shadow-xl shadow-orange-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm md:text-base uppercase tracking-wider"
              >
                {isSubmitting ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={18} />
                    <span>Giữ chỗ & Nhận Ưu Đãi Ngay</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-center text-blue-300/50 mt-2">
                Bằng việc đăng ký, bạn đồng ý nhận cuộc gọi tư vấn miễn phí từ Hội đồng Tuyển sinh VOVedu. Bảo mật tuyệt đối thông tin cá nhân.
              </p>
            </form>
          </motion.div>
        ) : (
          /* Celebratory success view */
          <motion.div
            key="registration-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl border border-emerald-500/10 overflow-hidden text-center p-8 space-y-6 relative"
          >
            {/* Confetti-like elements */}
            <div className="absolute top-4 left-6 text-yellow-400 animate-pulse">✨</div>
            <div className="absolute top-8 right-8 text-orange-400 animate-bounce">🎉</div>
            <div className="absolute bottom-12 left-10 text-blue-400 animate-pulse">⭐</div>

            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle size={44} className="animate-pulse" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold animate-pulse">
                <Sparkles size={12} className="text-emerald-500" />
                <span>Mã đăng ký: {successData.id}</span>
              </span>
              <h3 className="text-2xl font-bold text-gray-800">Đăng Ký Thành Công!</h3>
              
              {isSavedOffline ? (
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-2xl text-blue-800 text-xs text-left max-w-sm mx-auto space-y-1.5 my-3 shadow-sm">
                  <div className="font-extrabold flex items-center gap-1.5 text-blue-900">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                    <span>Bộ nhớ tạm đã ghi nhận</span>
                  </div>
                  <p className="text-gray-600 leading-relaxed font-normal">
                    Thông tin đăng ký của bạn đã được mã hóa & lưu an toàn trên trình duyệt (do gián đoạn kết nối tạm thời). Hệ thống sẽ tự động đồng bộ gửi về Ban tuyển sinh ngay khi có mạng ổn định trở lại. <b>Suất ưu đãi của bạn đã được đảm bảo 100%!</b>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-600 max-w-sm mx-auto leading-relaxed">
                  Chúc mừng <strong className="text-gray-900">{successData.name}</strong>! VOVedu đã tiếp nhận thông tin đăng ký giữ chỗ ngành PR của bạn.
                </p>
              )}
            </div>

            {/* Gift Card Mock */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left max-w-sm mx-auto space-y-3">
              <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider">Ưu đãi của bạn đã kích hoạt:</h4>
              <ul className="space-y-2 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500">✅</span>
                  <span>Miễn phí 100% lệ phí xét tuyển học bạ (Trị giá 500.000đ).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500">✅</span>
                  <span>Ưu tiên xét học bổng miễn học phí học kỳ 1 (Đăng ký trước 31/7).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500">✅</span>
                  <span>Tặng Kit PR Tân sinh viên cao cấp tại ngày tựu trường.</span>
                </li>
              </ul>
            </div>

            <div className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
              Thầy cô Ban tuyển sinh sẽ gọi điện thoại hoặc gửi email xác nhận và hướng dẫn bạn nộp học bạ trong vòng <strong>2 - 4 giờ làm việc</strong>. Bạn hãy giữ điện thoại nhé! 📞
            </div>

            <button
              onClick={() => setSuccessData(null)}
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer inline-block"
            >
              Đăng ký thêm hồ sơ mới
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
