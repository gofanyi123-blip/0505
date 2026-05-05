let capture;

function setup() {
  // 建立全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  // 擷取攝影機影像並隱藏原始 HTML 元素
  capture = createCapture(VIDEO);
  capture.hide();
  // 設定圖片繪製基準點為中心
  imageMode(CENTER);
}

function draw() {
  background('#e7c6ff');
  
  push();
  // 將座標原點移至畫布中心，並設定左右顛倒
  translate(width / 2, height / 2);
  scale(-1, 1);
  // 繪製影像，寬高設為畫布的 50%
  image(capture, 0, 0, width * 0.5, height * 0.5);
  pop();
}

// 當視窗縮放時，維持全螢幕畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
