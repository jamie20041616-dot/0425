let particles = [];

function setup() {
  // 建立全螢幕畫布
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0);
  canvas.style('z-index', '-1');
  
  // 產生背景的互動粒子
  for (let i = 0; i < 80; i++) {
    particles.push(new Particle());
  }
}

function draw() {
  // 使用繪圖技巧畫一個帶有神祕感的漸層或深色背景
  background(20, 30, 50);
  
  // 更新並繪製所有粒子
  for (let p of particles) {
    p.update();
    p.display();
  }
}

// 當視窗調整大小時，動態更新畫布
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 建立漂浮粒子的 Class
class Particle {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.vx = random(-1, 1);
    this.vy = random(-1, 1);
    this.size = random(5, 15);
    this.alpha = random(100, 255);
    this.angle = random(TWO_PI); // 粒子旋轉角度
    this.spin = random(-0.05, 0.05); // 粒子旋轉速度
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.angle += this.spin; // 讓粒子持續旋轉
    
    // 邊界判定：從一端消失會從另一端出現
    if (this.x < 0) this.x = width;
    if (this.x > width) this.x = 0;
    if (this.y < 0) this.y = height;
    if (this.y > height) this.y = 0;
  }
  
  display() {
    noStroke();
    // 搭配游標位置稍微改變粒子顏色，增強互動感
    let d = dist(mouseX, mouseY, this.x, this.y);
    let r = map(this.x, 0, width, 100, 255);
    let b = map(this.y, 0, height, 150, 255);
    
    if (d < 150) {
      fill(255, 100, 150, this.alpha); // 游標靠近時變色
    } else {
      fill(r, 150, b, this.alpha);
    }
    
    // 【整合性與展示性展現】: 運用 vertex 與 for 迴圈繪製動態星形
    push();
    translate(this.x, this.y);
    rotate(this.angle);
    beginShape();
    let points = 5; // 五角星
    for (let i = 0; i < TWO_PI; i += TWO_PI / points) {
      // 外側頂點
      let sx = cos(i) * this.size;
      let sy = sin(i) * this.size;
      vertex(sx, sy);
      // 內側頂點 (營造星形的凹陷感)
      let sxInner = cos(i + PI / points) * (this.size / 2);
      let syInner = sin(i + PI / points) * (this.size / 2);
      vertex(sxInner, syInner);
    }
    endShape(CLOSE);
    pop();
  }
}

let works = [
  { 
    name: '作品01', 
    content: `<h2>作品01 - 互動黑色畫布</h2>
<p>將游標移至下方黑色區域內，會出現跟隨游標走動的方塊：</p>
<div style="position: relative; width: 100%; height: 500px; background-color: #000000; border-radius: 8px; overflow: hidden; cursor: none;" contenteditable="false" onmousemove="handleBoxMouseMove(event, this)" onmouseleave="handleBoxMouseLeave(this)">
  <div id="tracking-square" style="position: absolute; width: 60px; height: 60px; background-color: #00ffcc; pointer-events: none; display: none; z-index: 10; transform: translate(-50%, -50%); box-shadow: 0 0 20px #00ffcc;"></div>
</div><p><br></p>` 
  },
  { 
    name: '作品02', 
    content: `<h2>作品02 - 水草與水泡特效</h2>
<p>這是一個擁有半透明特效背景與 iframe 互動網頁的展示區：</p>
<div id="work02-wrapper" style="position: relative; width: 100%; height: 600px; border-radius: 8px; overflow: hidden;" contenteditable="false">
  <iframe src="https://www.et.tku.edu.tw" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; z-index: 1;"></iframe>
  <div id="work02-p5-container" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none;"></div>
</div><p><br></p>` 
  },
  { 
    name: '作品03', 
    content: `<h2>作品03 - 視訊攝影機馬賽克與泡泡特效</h2>
<p>允許瀏覽器使用攝影機後，畫面將呈現黑白馬賽克與泡泡特效。</p>
<div style="margin-bottom: 10px;" contenteditable="false">
  <button onclick="saveWork03Image()" style="padding: 8px 15px; font-size: 14px; background: #9b5de5; color: white; border-radius: 5px; cursor: pointer; border: none; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">儲存視訊截圖 (JPG)</button>
</div>
<div id="work03-p5-container" style="position: relative; width: 100%; height: 600px; border-radius: 8px; overflow: hidden;" contenteditable="false"></div><p><br></p>` 
  }
];
let currentMode = 'normal'; // 分為 'normal', 'delete', 'edit' 三種模式
let currentWorkIndex = -1; // 記錄目前正在編輯的作品索引

// 頁面載入時初始化渲染作品列表
window.addEventListener('DOMContentLoaded', () => {
  loadFromLocal();
  renderWorks();
});

function renderWorks() {
  const list = document.getElementById('work-list');
  if (!list) return;
  list.innerHTML = ''; // 清空現有列表
  
  works.forEach((work, index) => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'work-item';
    
    const btn = document.createElement('button');
    btn.textContent = work.name;
    
    // 根據不同模式給予不同視覺提示
    if (currentMode === 'delete') {
      btn.style.backgroundColor = '#ffcccc';
      btn.textContent = '🗑️ ' + btn.textContent;
    } else if (currentMode === 'edit') {
      btn.style.backgroundColor = '#cce5ff';
      btn.textContent = '✏️ ' + btn.textContent;
    }
    
    btn.onclick = () => handleWorkClick(index);
    itemDiv.appendChild(btn);
    
    // 編輯模式下，顯示上下移動按鈕來調整順序
    if (currentMode === 'edit') {
      const upBtn = document.createElement('button');
      upBtn.textContent = '↑';
      upBtn.className = 'move-btn';
      upBtn.onclick = (e) => { e.stopPropagation(); moveWork(index, -1); };
      
      const downBtn = document.createElement('button');
      downBtn.textContent = '↓';
      downBtn.className = 'move-btn';
      downBtn.onclick = (e) => { e.stopPropagation(); moveWork(index, 1); };
      
      itemDiv.appendChild(upBtn);
      itemDiv.appendChild(downBtn);
    }
    
    list.appendChild(itemDiv);
  });
  
  // 更新上方控制面板的按鈕狀態（選中時變色）
  const btnDelete = document.getElementById('btn-delete');
  const btnEdit = document.getElementById('btn-edit');
  if(btnDelete) btnDelete.style.backgroundColor = currentMode === 'delete' ? '#ff9999' : '';
  if(btnEdit) btnEdit.style.backgroundColor = currentMode === 'edit' ? '#99ccff' : '';
}

function handleWorkClick(index) {
  if (currentMode === 'delete') {
    // 刪除模式：確認後移除
    if (confirm(`確定要刪除「${works[index].name}」嗎？`)) {
      works.splice(index, 1);
      // 若刪除的是目前正在編輯的作品，則清空編輯器畫面
      if (currentWorkIndex === index) {
        document.getElementById('content-editor').innerHTML = '請點擊左側作品來開始編輯內容...';
        currentWorkIndex = -1;
        checkAndInitWork02(); // 清除可能存在的 p5 特效
        checkAndInitWork03(); // 清除可能存在的攝影機特效
      } else if (currentWorkIndex > index) {
        currentWorkIndex--; // 若刪除的作品在當前作品的上方，需更新陣列索引
      }
      renderWorks();
    }
  } else if (currentMode === 'edit') {
    // 編輯模式：跳出視窗更改名稱
    const newName = prompt('請輸入新的作品名稱:', works[index].name);
    if (newName !== null && newName.trim() !== '') {
      works[index].name = newName.trim();
      renderWorks();
    }
  } else {
    // 正常模式：將右側編輯器內容載入為該作品內容
    currentWorkIndex = index;
    document.getElementById('content-editor').innerHTML = works[index].content;
    setTimeout(() => {
      checkAndInitWork02(); // 啟動水草特效
      checkAndInitWork03(); // 啟動攝影機特效
    }, 50);
  }
}

function addWork() {
  // 智慧評估下一個作品編號：掃描現有陣列，尋找最大的數字
  let maxNum = 0;
  works.forEach(w => {
    let match = w.name.match(/作品(\d+)/);
    if (match) {
      let num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  const nextNum = maxNum + 1;
  const formattedNum = String(nextNum).padStart(2, '0');
  
  works.push({
    name: `作品${formattedNum}`,
    content: `<h2>作品${formattedNum}</h2><p>這是新增加的作品內容，開始編輯吧！</p>`
  });
  currentMode = 'normal'; // 新增後自動切換回正常模式
  renderWorks();
}

function toggleDeleteMode() {
  currentMode = currentMode === 'delete' ? 'normal' : 'delete';
  renderWorks();
}

function toggleEditMode() {
  currentMode = currentMode === 'edit' ? 'normal' : 'edit';
  renderWorks();
}

function moveWork(index, direction) {
  const newIndex = index + direction;
  // 確保沒有超出陣列範圍
  if (newIndex < 0 || newIndex >= works.length) return;
  
  // 交換陣列中的元素位置 (調整順序)
  const temp = works[index];
  works[index] = works[newIndex];
  works[newIndex] = temp;
  
  // 確保正在編輯的作品索引在調整順序後能對應到正確的位置
  if (currentWorkIndex === index) {
    currentWorkIndex = newIndex;
  } else if (currentWorkIndex === newIndex) {
    currentWorkIndex = index;
  }
  renderWorks();
}

// 即時儲存編輯器內容到作品陣列中
function saveCurrentWork() {
  if (currentWorkIndex >= 0 && currentWorkIndex < works.length) {
    let clone = document.getElementById('content-editor').cloneNode(true);
    let p5Container = clone.querySelector('#work02-p5-container');
    if (p5Container) {
      p5Container.innerHTML = ''; // 清除內部產生的 canvas 標籤以免被存檔污染
    }
    let p5Container03 = clone.querySelector('#work03-p5-container');
    if (p5Container03) {
      p5Container03.innerHTML = ''; // 清除內部產生的 canvas 標籤以免被存檔污染
    }
    works[currentWorkIndex].content = clone.innerHTML;
  }
}

// 給上方 Word 工具列按鈕呼叫的文字格式化函式
function formatText(command) {
  document.execCommand(command, false, null); // 使用瀏覽器原生的文件編輯指令
  document.getElementById('content-editor').focus();
  saveCurrentWork();
}

// 從 LocalStorage 載入資料
function loadFromLocal() {
  const savedData = localStorage.getItem('myWorksData');
  if (savedData) {
    try {
      works = JSON.parse(savedData); // 將 JSON 字串還原為陣列
    } catch (e) {
      console.error("讀取存檔發生錯誤:", e);
    }
  }
}

// 將目前所有設定與內容儲存至 LocalStorage
function saveAllToLocal() {
  if (confirm("確定儲存?")) {
    saveCurrentWork(); // 先確保正在編輯的白板內容已被寫入陣列中
    localStorage.setItem('myWorksData', JSON.stringify(works)); // 轉換成 JSON 字串後儲存
  }
}

// --- 游標跟隨方塊的互動邏輯 ---
function handleBoxMouseMove(event, container) {
  let sq = container.querySelector('#tracking-square');
  if (sq) {
    sq.style.display = 'block'; // 顯示方塊
    let rect = container.getBoundingClientRect(); // 取得黑色區域在畫面中的相對位置
    sq.style.left = (event.clientX - rect.left) + 'px'; 
    sq.style.top = (event.clientY - rect.top) + 'px';
  }
}

function handleBoxMouseLeave(container) {
  let sq = container.querySelector('#tracking-square');
  if (sq) {
    sq.style.display = 'none'; // 滑鼠離開黑色區域時隱藏方塊
  }
}

// --- 處理 作品02 專屬的水草與水泡特效 ---
let work02P5 = null;

function checkAndInitWork02() {
  let wrapper = document.getElementById('work02-p5-container');
  if (wrapper) {
    if (!work02P5) {
      work02P5 = new p5(work02Sketch, wrapper);
    }
  } else {
    if (work02P5) {
      work02P5.remove();
      work02P5 = null;
    }
  }
}

const work02Sketch = (p) => {
  let weeds = [];
  let bubbles = [];
  let colors = ['#9b5de5', '#f15bb5', '#fee440', '#00bbf9', '#00f5d4'];
  
  p.setup = () => {
    let container = document.getElementById('work02-p5-container');
    let canvas = p.createCanvas(container.clientWidth, container.clientHeight);
    canvas.style('position', 'absolute');
    canvas.style('top', '0');
    canvas.style('left', '0');
    canvas.style('pointer-events', 'none'); // 確保滑鼠點擊可以穿透到後方的 iframe
    
    p.blendMode(p.BLEND);
    
    // 初始化 80 條水草
    for (let i = 0; i < 80; i++) {
      let c = p.color(p.random(colors));
      c.setAlpha(180); // 給予重疊時的透明海草效果
      weeds.push({
        x: p.random(p.width),
        h: p.random(p.height * 0.2, p.height * 0.45), // 高度 20% ~ 45%
        w: p.random(40, 50), // 粗細 40 ~ 50
        col: c,
        freq: p.random(0.01, 0.03), // 獨立的搖晃頻率
        offset: p.random(1000) // 獨立的 noise 偏移量
      });
    }
  };
  
  p.draw = () => {
    p.clear();
    // p5 產生動畫的背景需要產生透明的效果，背景顏色 #e3f2fd (RGB: 227, 242, 253) 透明度為 0.3
    p.background(227, 242, 253, 255 * 0.3);
    
    p.noFill();
    // 繪製水草
    for (let weed of weeds) {
      p.stroke(weed.col);
      p.strokeWeight(weed.w);
      p.beginShape();
      
      let startY = p.height;
      let endY = p.height - weed.h;
      
      let pts = [];
      for (let y = startY; y >= endY; y -= 20) {
        // 利用 map 與 noise 產生水草隨著水波搖晃，搖晃大一點 (-150, 150)
        let xOffset = p.map(p.noise(weed.offset + p.frameCount * weed.freq, y * 0.005), 0, 1, -150, 150);
        pts.push({ x: weed.x + xOffset, y: y });
      }
      
      // 使用 curveVertex 呈現圓弧線條
      if (pts.length > 0) {
        p.curveVertex(pts[0].x, pts[0].y); // p5.js curveVertex 需重複首尾作為控制點
        for (let pt of pts) {
          p.curveVertex(pt.x, pt.y);
        }
        p.curveVertex(pts[pts.length - 1].x, pts[pts.length - 1].y);
      }
      p.endShape();
    }
    
    // 產生水泡 (固定頻率產生)
    if (p.frameCount % 15 === 0) {
      bubbles.push({
        x: p.random(p.width),
        y: p.height,
        r: p.random(8, 20),
        popY: p.random(p.height * 0.1, p.height * 0.6), // 達到該高度時破掉
        popped: false,
        popTimer: 0
      });
    }
    
    // 更新並繪製水泡
    for (let i = bubbles.length - 1; i >= 0; i--) {
      let b = bubbles[i];
      if (!b.popped) {
        b.y -= 2.5; // 水泡往上升
        p.noStroke();
        p.fill(255, 255, 255, 255 * 0.5); // 白色透明度為 0.5
        p.ellipse(b.x, b.y, b.r * 2);
        
        p.fill(255, 255, 255, 255 * 0.8); // 左上角白色圓圈，透明度為 0.8
        p.ellipse(b.x - b.r * 0.4, b.y - b.r * 0.4, b.r * 0.6);
        
        if (b.y < b.popY) {
          b.popped = true;
          b.popTimer = 15; // 破掉動畫計時器
        }
      } else {
        // 水泡破掉的特效
        p.noFill();
        p.stroke(255, 255, 255, p.map(b.popTimer, 0, 15, 0, 255));
        p.strokeWeight(2);
        p.ellipse(b.x, b.y, b.r * 2 + (15 - b.popTimer) * 2); // 圓圈變大並淡出
        b.popTimer--;
        
        if (b.popTimer <= 0) bubbles.splice(i, 1);
      }
    }
  };
  
  p.windowResized = () => {
    let container = document.getElementById('work02-p5-container');
    if (container) {
      p.resizeCanvas(container.clientWidth, container.clientHeight);
    }
  };
};

// --- 處理 作品03 專屬的攝影機馬賽克與泡泡特效 ---
let work03P5 = null;

function checkAndInitWork03() {
  let wrapper = document.getElementById('work03-p5-container');
  if (wrapper) {
    if (!work03P5) {
      work03P5 = new p5(work03Sketch, wrapper);
    }
  } else {
    // 若已經離開 作品03 畫面，則關閉攝影機並清空實例
    if (work03P5) {
      if (work03P5.myVideo) {
        work03P5.myVideo.remove();
      }
      work03P5.remove();
      work03P5 = null;
    }
  }
}

const work03Sketch = (p) => {
  let video;
  let pg;
  let bubbles = [];

  p.setup = () => {
    let container = document.getElementById('work03-p5-container');
    p.createCanvas(container.clientWidth, container.clientHeight);
    
    // 擷取影像寬高為整個畫布寬高的 60%
    let vW = p.width * 0.6;
    let vH = p.height * 0.6;
    
    video = p.createCapture(p.VIDEO);
    video.size(vW, vH);
    video.hide();
    p.myVideo = video; // 綁定到 p 實例以利切換時關閉鏡頭
    
    // 產生一個與 video 畫面一樣寬高的圖層，用來放泡泡特效
    pg = p.createGraphics(vW, vH);
  };

  p.draw = () => {
    // 畫布背景顏色為 e7c6ff
    p.background('#e7c6ff');
    
    if (video.loadedmetadata) {
      // 計算置中的 X, Y 座標
      let cx = (p.width - video.width) / 2;
      let cy = (p.height - video.height) / 2;

      // -- 1. 處理馬賽克與左右顛倒 --
      video.loadPixels();
      if (video.pixels.length > 0) {
        p.push();
        // 為了將影像左右顛倒，我們先平移到影像的最右側，再做 scale(-1, 1) 翻轉
        p.translate(cx + video.width, cy);
        p.scale(-1, 1);
        p.noStroke();
        
        let step = 20; // 馬賽克單位 20x20
        for (let y = 0; y < video.height; y += step) {
          for (let x = 0; x < video.width; x += step) {
            let i = (y * video.width + x) * 4;
            let r = video.pixels[i];
            let g = video.pixels[i + 1];
            let b = video.pixels[i + 2];
            
            // (R+B+G)/3 取得灰階顏色數字
            let gray = (r + g + b) / 3;
            p.fill(gray);
            p.rect(x, y, step, step);
          }
        }
        p.pop();
      }

      // -- 2. 處理上方圖層的泡泡效果 --
      pg.clear();
      if (p.frameCount % 8 === 0) {
        bubbles.push({ x: p.random(pg.width), y: pg.height + 20, r: p.random(6, 15) });
      }
      
      pg.noStroke();
      for (let i = bubbles.length - 1; i >= 0; i--) {
        let b = bubbles[i];
        b.y -= 2.5; // 泡泡往上升
        pg.fill(255, 255, 255, 120);
        pg.ellipse(b.x, b.y, b.r * 2);
        pg.fill(255, 255, 255, 200); // 泡泡表面亮點
        pg.ellipse(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.6);
        if (b.y < -30) bubbles.splice(i, 1); // 超出邊界即移除
      }
      
      // 將 pg 圖層繪製在置中的視訊馬賽克上方
      p.image(pg, cx, cy);
    }
  };

  p.windowResized = () => {
    let container = document.getElementById('work03-p5-container');
    if (container) {
      p.resizeCanvas(container.clientWidth, container.clientHeight);
      // 同步更新視訊與圖層尺寸
      let vW = p.width * 0.6;
      let vH = p.height * 0.6;
      pg.resizeCanvas(vW, vH);
      video.size(vW, vH);
    }
  };

  // 將儲存按鈕函式註冊到 window 全域，方便 HTML 按鈕 onclick 呼叫
  window.saveWork03Image = () => {
    if (video && video.loadedmetadata) {
      let cx = (p.width - video.width) / 2;
      let cy = (p.height - video.height) / 2;
      // 使用 get() 獲取畫面中間特定寬高的像素資料作為截圖
      let region = p.get(cx, cy, video.width, video.height);
      region.save('mosaic_capture', 'jpg');
    } else {
      alert('攝影機載入中，請稍候再試！');
    }
  };
};