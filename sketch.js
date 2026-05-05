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
  background('#e7c6ff');
  
  // 在畫布上方（背景之上、影像之外）繪製置中文字
  textAlign(CENTER, CENTER);
  textSize(32); // 設定文字大小
  fill(0);      // 設定文字顏色為黑色 (可自行更改)
  // 文字 X 座標為畫布一半，Y 座標放在畫布高度的 12.5% 處（剛好在影像上方）
  text('教科414730498', width / 2, height * 0.125);

  push();
  // 將座標原點移至畫布中心，並設定左右顛倒
  translate(width / 2, height / 2);
  scale(-1, 1);
  // 繪製影像，寬高設為畫布的 50%
  image(capture, 0, 0, width * 0.5, height * 0.5);

  // 若偵測到臉部，則將指定編號的點位用 line 串接
  if (predictions.length > 0 && capture.width > 0) {
    let points = predictions[0].scaledMesh;
    
    // 定義要連線的點位群組（分別為嘴唇外輪廓與內輪廓）
    let shapes = [
      [409, 270, 269, 267, 0, 37, 39, 40, 185, 61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291],
      [76, 77, 90, 180, 85, 16, 315, 404, 320, 307, 306, 408, 304, 303, 302, 11, 72, 73, 74, 184]
    ];
    
    stroke(255, 0, 0); // 設定線條為紅色
    strokeWeight(1);   // 設定線條粗細為 1
    
    // 利用 line 指令畫出各個點之間的連線
    for (let shape of shapes) {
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
}

// 當視窗縮放時，維持全螢幕畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
