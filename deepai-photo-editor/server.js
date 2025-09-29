const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const fetch = require("node-fetch");
const FormData = require("form-data");

const app = express();
const upload = multer({ dest: "uploads/" });

const DEEPAI_API_KEY = process.env.DEEPAI_API_KEY || "YOUR_DEEPAI_KEY_HERE";

app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// API chỉnh sửa ảnh bằng DeepAI
app.post("/edit", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    const filePath = path.join(__dirname, req.file.path);
    const formData = new FormData();
    formData.append("image", fs.createReadStream(filePath));

    const response = await fetch("https://api.deepai.org/api/image-editor", {
      method: "POST",
      headers: { "api-key": DEEPAI_API_KEY },
      body: formData
    });

    const data = await response.json();

    res.json({ output_url: data.output_url });

    fs.unlinkSync(filePath); // xóa file tạm sau khi xử lý
  } catch (err) {
    console.error("DeepAI error:", err);
    res.status(500).json({ error: "Failed to process image" });
  }
});

// Chạy server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));
