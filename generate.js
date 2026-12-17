const fs = require("fs");
const path = require("path");

const paintingsDir = path.join(__dirname, "assets", "paintings");
const videosDir = path.join(__dirname, "assets", "previews");
const extraVideosFile = path.join(__dirname, "videos.json"); // 可选：存放 B站/YouTube 嵌入视频

const imageExts = /\.(webp|jpg|jpeg|png|gif)$/i;
const videoExts = /\.(mp4|webm)$/i;

const works = [];

// 1. 自动扫描 assets/paintings 里的所有图片（支持中文、空格、任意后缀）
if (fs.existsSync(paintingsDir)) {
  const files = fs.readdirSync(paintingsDir).filter((f) => imageExts.test(f));
  files.forEach((file, index) => {
    const title = path.parse(file).name; // 直接用文件名作为作品标题
    const urlPath = `./assets/paintings/${encodeURIComponent(file)}`;
    works.push({
      id: `p-${index + 1}`,
      type: "painting",
      title,
      year: new Date().getFullYear().toString(),
      category: "绘画",
      thumb: urlPath,
      src: urlPath,
      desc: ""
    });
  });
}

// 2. 自动扫描 assets/previews 里的本地短视频（可选）
if (fs.existsSync(videosDir)) {
  const files = fs.readdirSync(videosDir).filter((f) => videoExts.test(f));
  files.forEach((file, index) => {
    const title = path.parse(file).name;
    works.push({
      id: `v-local-${index + 1}`,
      type: "video",
      title,
      year: new Date().getFullYear().toString(),
      category: "影像",
      thumb: "", // 本地视频若无封面图，会显示深灰底色 + 播放按钮
      videoSrc: `./assets/previews/${encodeURIComponent(file)}`,
      desc: ""
    });
  });
}

// 3. 如果有 videos.json（用于放 B站/YouTube 链接），自动合并进来
if (fs.existsSync(extraVideosFile)) {
  try {
    const extra = JSON.parse(fs.readFileSync(extraVideosFile, "utf-8"));
    if (Array.isArray(extra)) works.push(...extra);
  } catch (e) {
    console.warn("videos.json 解析失败，已跳过：", e.message);
  }
}

// 4. 自动覆盖生成 works.json
fs.writeFileSync(
  path.join(__dirname, "works.json"),
  JSON.stringify(works, null, 2),
  "utf-8"
);

console.log(`已自动生成 works.json，共收录 ${works.length} 件作品。`);
