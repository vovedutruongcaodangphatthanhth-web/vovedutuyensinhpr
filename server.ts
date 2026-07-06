import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Simple, modern path resolution using process.cwd() (100% Vercel-safe and bundling-compliant)
const APP_ROOT = process.cwd();

// Helper to escape HTML special characters to prevent Telegram API formatting syntax errors
function escapeHTML(str: string): string {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Robust Telegram helper using fetch + AbortController timeout (prevents Vercel serverless hangs)
async function sendTelegramNotification(botToken: string, chatId: string, text: string): Promise<void> {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  
  // Set a 5-second timeout to avoid hitting Vercel's execution limits
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: "HTML"
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const data = await response.json().catch(() => ({}));
    console.log("Telegram API Response Status:", response.status, data);

    if (!response.ok) {
      console.warn("Telegram API returned non-OK status:", response.status, data);
    }
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      console.error("Telegram API request timed out (5s limit reached)");
    } else {
      console.error("Telegram API Fetch error:", error);
    }
    // Swallow error so that registration itself is never blocked by Telegram failures
  }
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Database file path - On Vercel, the app root is read-only, so we use /tmp for data persistence
const DATA_DIR = process.env.VERCEL ? "/tmp" : path.join(APP_ROOT, "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

// Interfaces
interface Lead {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  highSchool: string;
  yearOfBirth: string;
  province: string;
  notes?: string;
  createdAt: string;
  status: "new" | "contacted" | "enrolled" | "cancelled";
}

// Memory fallback to ensure the app never crashes on disk failures or Serverless cold starts
let memoryLeads: Lead[] = [];

// Lazy helper to safely get leads
function getLeadsList(): Lead[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LEADS_FILE)) {
      fs.writeFileSync(LEADS_FILE, JSON.stringify([], null, 2));
    }
    const data = fs.readFileSync(LEADS_FILE, "utf-8");
    const leads = JSON.parse(data);
    memoryLeads = leads; // sync with memory
    return leads;
  } catch (error) {
    console.error("Error reading leads from disk, using memory storage:", error);
    return memoryLeads;
  }
}

// Lazy helper to safely save leads
function saveLeadsList(leads: Lead[]): boolean {
  memoryLeads = leads;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
    return true;
  } catch (error) {
    console.error("Error writing leads to disk:", error);
    return false;
  }
}

// Lazy Gemini Initialization
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY || 
                   process.env.GOOGLE_API_KEY || 
                   process.env.GEMINI_KEY || 
                   process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Không tìm thấy khóa API (GEMINI_API_KEY) trong môi trường. Vui lòng thiết lập biến môi trường này trong Vercel!");
    }
    aiClient = new GoogleGenAI({
      apiKey,
    });
  }
  return aiClient;
}

// API Routes

// Serve saved custom image settings fallback
app.get(["/api/image-settings", "/image-settings"], (req, res) => {
  try {
    const settingsPath = path.join(DATA_DIR, "image_settings.json");
    if (fs.existsSync(settingsPath)) {
      const data = fs.readFileSync(settingsPath, "utf-8");
      return res.json(JSON.parse(data));
    }
    return res.json({});
  } catch (error) {
    console.error("Error reading image settings:", error);
    return res.json({});
  }
});

// Save custom image settings directly into the App.tsx file to make them persistent across Vercel deployments!
app.post(["/api/save-image-settings", "/save-image-settings"], (req, res) => {
  const { settings } = req.body;
  if (!settings || typeof settings !== "object") {
    return res.status(400).json({ error: "Dữ liệu cấu hình không hợp lệ!" });
  }

  try {
    // 1. Save to JSON file as fallback
    const settingsPath = path.join(DATA_DIR, "image_settings.json");
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));

    // 2. Read and rewrite App.tsx to hardcode defaultSettings values
    const appPath = path.join(process.cwd(), "src", "App.tsx");
    if (fs.existsSync(appPath)) {
      let appContent = fs.readFileSync(appPath, "utf-8");
      
      const startMarker = "const defaultSettings = {";
      const endMarker = "};";
      
      const startIndex = appContent.indexOf(startMarker);
      if (startIndex !== -1) {
        const remaining = appContent.substring(startIndex);
        const endIndex = remaining.indexOf(endMarker);
        if (endIndex !== -1) {
          const oldBlock = remaining.substring(0, endIndex + endMarker.length);
          
          const formattedSettings = Object.entries(settings)
            .map(([key, val]) => `      ${key}: ${JSON.stringify(val)}`)
            .join(",\n");
          
          const newBlock = `const defaultSettings = {\n${formattedSettings}\n    };`;
          
          appContent = appContent.replace(oldBlock, newBlock);
          fs.writeFileSync(appPath, appContent, "utf-8");
          console.log("Successfully hardcoded imageSettings into App.tsx!");
        }
      }
    }

    return res.json({ success: true, message: "Lưu cấu hình ảnh vào mã nguồn thành công!" });
  } catch (error: any) {
    console.error("Error saving image settings:", error);
    return res.status(500).json({ error: error.message || "Failed to save settings" });
  }
});

// Chat endpoint (AI Assistant 'Anh' 24/7)
app.post(["/api/chat", "/chat"], async (req, res) => {
  const { messages } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid message history format" });
  }

  try {
    const ai = getGeminiClient();
    
    // System instruction detailing VOVedu and the PR program
    const systemInstruction = `Bạn là Trợ lý Tuyển sinh AI tên là "Anh" của ngành Quan hệ Công chúng (PR) - Trường Cao đẳng Phát thanh Truyền hình (VOVedu), trực thuộc Đài Tiếng nói Việt Nam (VOV).
Hãy tư vấn một cách nhiệt tình, trẻ trung, thân thiện và đầy khích lệ (sử dụng các biểu tượng cảm xúc Emoji phù hợp), đồng thời khẳng định uy tín vững chắc của thương hiệu VOV.

Thông tin tuyển sinh chính của ngành PR tại VOVedu để bạn tư vấn:
- Tên trường: Trường Cao đẳng Phát thanh Truyền hình (VOVedu).
- Ngành đào tạo: Quan hệ Công chúng (PR) - Hệ Cao đẳng Công lập.
- Thời gian đào tạo: Chỉ 2.5 năm (ra trường sớm, làm việc ngay, tích lũy kinh nghiệm nhanh).
- Ưu thế vượt trội:
  + Thương hiệu quốc gia: Trường trực thuộc Đài Tiếng nói Việt Nam (VOV) - Cơ quan truyền thông quốc gia hàng đầu. Sinh viên học tập và thực hành trực tiếp tại các studio, phòng thu, phòng phát thanh - truyền hình hiện đại của trường và Đài TNVN tại Hà Nội.
  + Chi phí hợp lý: Học phí công lập siêu rẻ chỉ từ 10 - 15 triệu/năm. Rẻ hơn 60-70% so với đại học tư thục (26-65 triệu/năm). Tiết kiệm chi phí sinh hoạt khi học gần nhà (khu vực Hà Nam, Ninh Bình, Nam Định).
  + Thực chiến 100%: Chương trình học tập trung thực hành, học đi đôi với hành. Được giảng dạy bởi đội ngũ giảng viên là nhà báo, chuyên gia PR nhiều kinh nghiệm thực chiến.
  + Đón đầu xu hướng: Đào tạo PR thời đại số kết hợp ứng dụng AI (sản xuất nội dung, làm video ngắn TikTok, YouTube Shorts, quản trị chiến dịch truyền thông tích hợp IMC, Content Creator, Digital PR).
- Chương trình Ưu đãi đặc biệt khi đăng ký qua Landing Page:
  + Đăng ký sớm trước 31/7: Miễn 100% học phí học kỳ đầu (tiết kiệm 50% năm học đầu).
  + Miễn phí 100% lệ phí xét tuyển (trị giá 500.000đ) khi đăng ký trực tiếp trên Form của Landing Page này.
  + Tặng Kit PR Tân sinh viên cao cấp (cẩm nang nghề nghiệp, tài khoản học khóa Google Digital Garage miễn phí).
  + Cơ hội nhận 5 suất học bổng VOV tài năng trị giá 100% học phí năm thứ nhất cho sinh viên xuất sắc.
- Phương thức xét tuyển: Xét tuyển học bạ THPT cực kỳ đơn giản và nhanh chóng, không lo rào cản điểm thi đại học quá cao (như AJC hay USSH).
- Cơ sở đào tạo: 136 Quy Lưu, Phủ Lý, Hà Nam.

Khi trả lời học sinh và phụ huynh:
1. Luôn giữ thái độ chào đón, tôn trọng, sử dụng ngôn ngữ gần gũi với Gen Z nhưng vẫn đủ trang trọng với phụ huynh.
2. Trả lời súc tích, rõ ràng, không viết quá dài dòng. Sử dụng gạch đầu dòng để dễ đọc trên điện thoại di động.
3. Nhắc nhở người dùng điền Form đăng ký giữ chỗ ngay trên trang để nhận ưu đãi miễn lệ phí xét tuyển và quà tặng sớm trước khi hết hạn (31/7).`;

    // Clean and alternate messages to guarantee compliance with Google GenAI API rules:
    // 1. The first message must be from the 'user'.
    // 2. Roles must strictly alternate between 'user' and 'model'.
    const formattedMessages: any[] = [];
    let lastRole: string | null = null;

    for (const m of messages) {
      const mappedRole = m.role === "assistant" ? "model" : "user";
      
      // Skip assistant/model messages if we haven't started with a user message yet
      if (formattedMessages.length === 0 && mappedRole !== "user") {
        continue;
      }

      if (mappedRole === lastRole) {
        // If consecutive same roles, combine their text
        const lastMsg = formattedMessages[formattedMessages.length - 1];
        lastMsg.parts[0].text += "\n" + m.content;
      } else {
        formattedMessages.push({
          role: mappedRole,
          parts: [{ text: m.content }]
        });
        lastRole = mappedRole;
      }
    }

    // Default to a simple greeting if no valid user message has been recorded yet
    if (formattedMessages.length === 0) {
      formattedMessages.push({
        role: "user",
        parts: [{ text: "Xin chào Trợ lý tuyển sinh VOVedu" }]
      });
    }

    let response;
    const modelsToTry = ["gemini-2.5-flash", "gemini-1.5-flash", "gemini-3.5-flash", "gemini-2.5-pro"];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting Gemini generation with model: ${modelName}`);
        const attemptResponse = await ai.models.generateContent({
          model: modelName,
          contents: formattedMessages,
          config: {
            systemInstruction,
            temperature: 0.7,
          }
        });
        if (attemptResponse && attemptResponse.text) {
          response = attemptResponse;
          break; // successfully generated
        }
      } catch (err: any) {
        console.warn(`Model ${modelName} failed:`, err.message || err);
        lastError = err;
      }
    }

    if (!response) {
      throw lastError || new Error("Tất cả các mô hình Gemini đều thất bại khi tạo nội dung.");
    }

    const replyText = response.text || "Xin lỗi, mình gặp một chút gián đoạn trong kết nối. Bạn có thể hỏi lại được không?";
    return res.json({ reply: replyText });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Check if error is related to API Key
    const errorString = error.message || String(error);
    const isApiKeyError = errorString.includes("GEMINI_API_KEY") || 
                        errorString.includes("API key") || 
                        errorString.includes("API_KEY") ||
                        errorString.includes("key is not defined") ||
                        errorString.includes("API_KEY_INVALID") ||
                        errorString.includes("unauthorized");

    const fallbackAnswers = [
      "Chào bạn! Rất vui được hỗ trợ bạn tìm hiểu về ngành PR của VOVedu. Hiện tại hệ thống AI đang bận một chút, nhưng bạn có thể điền thông tin vào Form Đăng Ký trên trang để Ban Tuyển Sinh liên hệ tư vấn trực tiếp 1-1 cho bạn ngay nhé! 🌟",
      "Chào phụ huynh/học sinh! Ngành PR của VOVedu có thời gian học 2.5 năm, thực hành tại Đài Tiếng nói Việt Nam (VOV) với học phí cực rẻ chỉ 10-15tr/năm. Đăng ký giữ chỗ hôm nay được miễn 100% lệ phí xét tuyển và có cơ hội nhận học bổng miễn học phí kỳ đầu tiên đó ạ! Đăng ký ngay trên Form nhé! ✨",
      "VOVedu xét tuyển học bạ cực đơn giản! Trợ lý AI đang bận tư vấn cho các bạn khác một chút, bạn hãy điền Form để giữ chỗ nhận ưu đãi học phí kỳ đầu nhé! Ban tuyển sinh sẽ gọi lại ngay để hướng dẫn hồ sơ cho bạn. 📝"
    ];
    const randomFallback = fallbackAnswers[Math.floor(Math.random() * fallbackAnswers.length)];
    
    // Detailed diagnostic note appended for easier user configuration on Vercel or locally
    const diagnosticNote = `\n\n*(Thông báo chẩn đoán: ${isApiKeyError ? "Thiếu hoặc chưa đúng khoá GEMINI_API_KEY trên cấu hình môi trường." : `Chi tiết lỗi: ${errorString.substring(0, 150)}`})*`;
    
    return res.json({ 
      reply: randomFallback + diagnosticNote, 
      error: errorString 
    });
  }
});

// Submit a new lead / registration
app.post(["/api/register", "/register"], async (req, res) => {
  const { fullName, phone, email, highSchool, yearOfBirth, province, notes } = req.body;

  if (!fullName || !phone || !highSchool || !province) {
    return res.status(400).json({ error: "Vui lòng điền đầy đủ thông tin bắt buộc!" });
  }

  try {
    const leads = getLeadsList();

    const newLead: Lead = {
      id: "lead_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      fullName,
      phone,
      email: email || "",
      highSchool,
      yearOfBirth: yearOfBirth || "2008",
      province,
      notes: notes || "",
      createdAt: new Date().toISOString(),
      status: "new"
    };

    leads.push(newLead);
    saveLeadsList(leads);

    // Telegram credentials with environment overrides and hardcoded fallbacks
    const botToken = process.env.TELEGRAM_BOT_TOKEN || "8753297968:AAEX9TI-D782Npq84bNmp15jgcMHirA0qQs";
    const chatId = process.env.TELEGRAM_CHAT_ID || "8509220178";

    if (botToken && chatId) {
      const timeStr = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
      const text = `🔔 <b>THÔNG BÁO ĐĂNG KÝ MỚI - VOVEDU PR</b>

👤 <b>Họ và tên:</b> ${escapeHTML(fullName)}
📞 <b>Số điện thoại:</b> <code>${escapeHTML(phone)}</code>
✉️ <b>Email:</b> ${escapeHTML(email || "Không có")}
🏫 <b>Trường đang học:</b> ${escapeHTML(highSchool)}
🎂 <b>Năm sinh:</b> ${escapeHTML(yearOfBirth)}
📍 <b>Tỉnh thành:</b> ${escapeHTML(province)}
📝 <b>Lời nhắn:</b> ${escapeHTML(notes || "Không có")}

⏰ <b>Thời gian:</b> ${timeStr}`;

      try {
        await sendTelegramNotification(botToken, chatId, text);
      } catch (tgError) {
        console.error("Error sending Telegram message:", tgError);
      }
    }

    return res.json({ success: true, lead: newLead, message: "Đăng ký thành công!" });
  } catch (error) {
    console.error("Error saving lead:", error);
    return res.status(500).json({ error: "Có lỗi xảy ra khi lưu thông tin đăng ký!" });
  }
});

// Retrieve leads and compile dashboard stats
app.get(["/api/leads", "/leads"], (req, res) => {
  try {
    const leads = getLeadsList();

    // Compute metrics
    const totalLeads = leads.length;
    const newCount = leads.filter(l => l.status === "new").length;
    const contactedCount = leads.filter(l => l.status === "contacted").length;
    const enrolledCount = leads.filter(l => l.status === "enrolled").length;
    const cancelledCount = leads.filter(l => l.status === "cancelled").length;

    // School breakdown (Top 5)
    const schoolMap: { [key: string]: number } = {};
    leads.forEach(l => {
      schoolMap[l.highSchool] = (schoolMap[l.highSchool] || 0) + 1;
    });
    const schoolBreakdown = Object.entries(schoolMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Province breakdown
    const provinceMap: { [key: string]: number } = {};
    leads.forEach(l => {
      provinceMap[l.province] = (provinceMap[l.province] || 0) + 1;
    });
    const provinceBreakdown = Object.entries(provinceMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Timeline registrations (Last 7 days)
    const timelineMap: { [key: string]: number } = {};
    // Seed last 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString("vi-VN", { month: "numeric", day: "numeric" });
      timelineMap[dateStr] = 0;
    }

    leads.forEach(l => {
      const dateStr = new Date(l.createdAt).toLocaleDateString("vi-VN", { month: "numeric", day: "numeric" });
      if (timelineMap[dateStr] !== undefined) {
        timelineMap[dateStr]++;
      } else {
        // Just in case we have older dates, keep them
        timelineMap[dateStr] = (timelineMap[dateStr] || 0) + 1;
      }
    });

    const timelineData = Object.entries(timelineMap).map(([date, count]) => ({
      date,
      count
    }));

    return res.json({
      leads,
      stats: {
        totalLeads,
        newCount,
        contactedCount,
        enrolledCount,
        cancelledCount,
        schoolBreakdown,
        provinceBreakdown,
        timelineData
      }
    });
  } catch (error) {
    console.error("Error reading leads:", error);
    return res.status(500).json({ error: "Có lỗi xảy ra khi đọc dữ liệu!" });
  }
});

// Update a lead status
app.patch(["/api/leads/:id", "/leads/:id"], (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !["new", "contacted", "enrolled", "cancelled"].includes(status)) {
    return res.status(400).json({ error: "Trạng thái không hợp lệ!" });
  }

  try {
    const leads = getLeadsList();

    const leadIndex = leads.findIndex(l => l.id === id);
    if (leadIndex === -1) {
      return res.status(404).json({ error: "Không tìm thấy Lead!" });
    }

    leads[leadIndex].status = status;
    saveLeadsList(leads);

    return res.json({ success: true, lead: leads[leadIndex], message: "Cập nhật trạng thái thành công!" });
  } catch (error) {
    console.error("Error updating lead:", error);
    return res.status(500).json({ error: "Có lỗi xảy ra khi cập nhật trạng thái!" });
  }
});

// Delete a lead
app.delete(["/api/leads/:id", "/leads/:id"], (req, res) => {
  const { id } = req.params;

  try {
    const leads = getLeadsList();

    const filteredLeads = leads.filter(l => l.id !== id);
    
    if (leads.length === filteredLeads.length) {
      return res.status(404).json({ error: "Không tìm thấy Lead!" });
    }

    saveLeadsList(filteredLeads);
    return res.json({ success: true, message: "Xóa Lead thành công!" });
  } catch (error) {
    console.error("Error deleting lead:", error);
    return res.status(500).json({ error: "Có lỗi xảy ra khi xóa Lead!" });
  }
});

// Vite Middleware & Static Serving Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VOVedu Server running on http://localhost:${PORT}`);
  });
}

// Only start listening when NOT running on Vercel (where the serverless engine handles listening)
if (!process.env.VERCEL) {
  startServer();
}

export default app;
