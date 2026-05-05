let capture;
let facemesh;
let predictions = [];

function setup() {
  // 建立全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  // 擷取攝影機影像並隱藏原始 HTML 元素
  capture = createCapture(VIDEO);
  capture.hide();

  // 初始化 ml5.facemesh 模型
  facemesh = ml5.facemesh(capture, () => console.log('Facemesh model ready!'));
  facemesh.on('predict', results => {
    predictions = results; // 當偵測到臉部時，將結果儲存
  });

  // 設定圖片繪製基準點為中心
  imageMode(CENTER);
}

function draw() {
  // 背景也統一改為與遮罩相同的顏色
  background('#fdf0d5');

  push();
  // 將座標原點移至畫布中心，並設定左右顛倒
  translate(width / 2, height / 2);
  scale(-1, 1);
  // 繪製影像，寬高設為畫布的 50%
  image(capture, 0, 0, width * 0.5, height * 0.5);

  // 若偵測到臉部，則將指定編號的點位用 line 串接
  if (predictions.length > 0 && capture.width > 0) {
    let points = predictions[0].scaledMesh;
    
    // 定義各部位要連線的點位群組
    let lipsOuter = [409, 270, 269, 267, 0, 37, 39, 40, 185, 61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291];
    let lipsInner = [76, 77, 90, 180, 85, 16, 315, 404, 320, 307, 306, 408, 304, 303, 302, 11, 72, 73, 74, 184];
    
    let rightEyeOuter = [130, 25, 110, 24, 23, 22, 26, 112, 243, 190, 56, 28, 27, 29, 30, 247]; // 包含 247 的外圍
    let rightEyeInner = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]; // 包含 246 的內圈
    
    let leftEyeOuter = [463, 341, 256, 252, 253, 254, 339, 255, 263, 467, 260, 259, 257, 258, 286, 414];
    let leftEyeInner = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];
    
    let faceSilhouette = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

    // 繪製充滿整個輪廓外的背景遮罩 (fdf0d5)
    fill('#fdf0d5');
    noStroke();
    beginShape();
    // 外圍頂點：覆蓋整個畫布
    vertex(-width / 2, -height / 2);
    vertex(width / 2, -height / 2);
    vertex(width / 2, height / 2);
    vertex(-width / 2, height / 2);
    // 內部挖空：臉部輪廓 (以反向迴圈繪製來達成挖空效果)
    beginContour();
    for (let i = faceSilhouette.length - 1; i >= 0; i--) {
      let pt = points[faceSilhouette[i]];
      let x = map(pt[0], 0, capture.width, -width * 0.25, width * 0.25);
      let y = map(pt[1], 0, capture.height, -height * 0.25, height * 0.25);
      vertex(x, y);
    }
    endContour();
    endShape(CLOSE);

    // 將所有特徵部位放入陣列中，方便統一處理顏色與粗細
    let features = [
      { points: lipsOuter, color: [255, 0, 0], weight: 1 },
      { points: lipsInner, color: [255, 0, 0], weight: 1 },
      { points: rightEyeOuter, color: [50, 50, 50], weight: 15 }, // 右眼黑眼圈
      { points: rightEyeInner, color: [255, 0, 0], weight: 1 },
      { points: leftEyeOuter, color: [50, 50, 50], weight: 15 }, // 左眼黑眼圈
      { points: leftEyeInner, color: [255, 0, 0], weight: 1 },
      { points: faceSilhouette, color: [0, 255, 255], weight: 2 } // 臉部輪廓改為螢光藍色
    ];
    
    // 依序畫出每個臉部特徵
    for (let feature of features) {
      stroke(feature.color[0], feature.color[1], feature.color[2]);
      strokeWeight(feature.weight);
      
      let shape = feature.points;
      for (let i = 0; i < shape.length; i++) {
        let pt1 = points[shape[i]];
        // 使用 % 取餘數讓最後一個點連回第一個點，形成閉合形狀
        let pt2 = points[shape[(i + 1) % shape.length]];
        
        // 將座標對應到畫布中央所縮放的 50% 範圍
        let x1 = map(pt1[0], 0, capture.width, -width * 0.25, width * 0.25);
        let y1 = map(pt1[1], 0, capture.height, -height * 0.25, height * 0.25);
        let x2 = map(pt2[0], 0, capture.width, -width * 0.25, width * 0.25);
        let y2 = map(pt2[1], 0, capture.height, -height * 0.25, height * 0.25);
        
        line(x1, y1, x2, y2);
      }
    }
  }
  pop();

  // 在畫布上方繪製置中文字（移到 pop 之後，確保顯示在最上層不被背景遮罩覆蓋）
  textAlign(CENTER, CENTER);
  textSize(32);
  fill(0);
  // 文字 X 座標為畫布一半，Y 座標放在畫布高度的 12.5% 處
  text('教科414730498', width / 2, height * 0.125);
}

// 當視窗縮放時，維持全螢幕畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
