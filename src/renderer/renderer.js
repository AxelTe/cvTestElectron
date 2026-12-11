// 1. Target the root element (<html>)
const root = document.documentElement;
// 2. Get the computed styles for that element
const styles = getComputedStyle(root);
// 3. Extract the specific variable value
const color1 = styles.getPropertyValue('--color1').trim();
const color2 = styles.getPropertyValue('--color2').trim();
const color3 = styles.getPropertyValue('--color3').trim();
const color4 = styles.getPropertyValue('--color4').trim();

const infoId = document.getElementById('info')
let cv = document.getElementById('incv');
let imgDisp = new imgdisp(cv); 

let ptimes = new Array(5);
for(let i=0; i<ptimes.length; i++){
  ptimes[i] = {min: 1000, max:0, val: 0};
}

let moc = new mouseOnCanvas(
  document.getElementById('mainFrame'), 
  cv, 
  document.getElementById('magnifier'),
  document.getElementById('gradientInfo'),
  document.getElementById('histograms'),
  imgDisp
);

//
// button function
//---------------------------------------------
//
let paramBtn = document.getElementById('parameterBtn');    
let paramSaveBtn = document.getElementById('saveMenuBtn');
let paramCloseBtn = document.getElementById('closeMenuBtn');
let paramSBar = document.getElementById('parameterSBar');
let inputBtn = document.getElementById('inputBtn');
let runBtn = document.getElementById('runBtn');
let lastBtn = document.getElementById('lastBtn');
let nextBtn = document.getElementById('nextBtn');

let run = 0;

paramBtn.addEventListener('click', async () => {
  paramSBar.classList.add('open');
  paramSBar.setAttribute('aria-hidden', 'false');
  //
  el = document.getElementById("mainFrame");
  el.style.width = "75%";
  el.style.left = "25%";
  //
});

paramSaveBtn.addEventListener('click', async () => {
  //
  let msg = {meaning: "saveParameters"};
  window.electronAPI.loadFromRoot(msg);
  //
});

paramCloseBtn.addEventListener('click', async () => {
  paramSBar.classList.remove('open');
  paramSBar.setAttribute('aria-hidden', 'true');
  //
  el = document.getElementById("mainFrame");
  el.style.width = "100%";
  el.style.left = "0%";
  //
});
    
inputBtn.addEventListener('click', async () => {
  // Ruft die Funktion aus dem Preload-Skript auf
  const paths = await window.electronAPI.selectFiles();
  console.log('Ausgewählte Dateien:', paths);
});

runBtn.addEventListener('click', async () => {
  // Ruft die Funktion aus dem Preload-Skript auf
  if (run === 0) {
    runBtn.style.backgroundColor = color3;
    runBtn.style.color = color1;
    runBtn.innerText = "\u23F8";
    run = 2;
    imgDisp.startDisplayQueue();
  } else {
    if (run === 2) {
      runBtn.style.backgroundColor = color4;
      runBtn.style.color = color1;
      runBtn.innerText = "\u25B6";
      run = 0;
      imgDisp.stopDisplayQueue();
    }
  }
});

lastBtn.addEventListener('click', async () => {
  // Ruft die Funktion aus dem Preload-Skript auf
  if (run === 2) {
    runBtn.style.backgroundColor = color4;
    runBtn.style.color = color1;
    runBtn.innerText = "\u25B6";
    run = 0;
    imgDisp.stopDisplayQueue();
  }
  imgDisp.id = imgDisp.id-2;
  if(imgDisp.id<0) imgDisp = 0;
  imgDisp.loadImgFrommRoot(run);
});

nextBtn.addEventListener('click', async () => {
  // Ruft die Funktion aus dem Preload-Skript auf
  if (run === 2) {
    runBtn.style.backgroundColor = color4;
    runBtn.style.color = color1;
    runBtn.innerText = "\u25B6";
    run = 0;
    imgDisp.stopDisplayQueue();
  }
  imgDisp.loadImgFrommRoot(run);
});

resetBtn.addEventListener('click', async () => {
  // Ruft die Funktion aus dem Preload-Skript auf
  if (run === 2) {
    runBtn.style.backgroundColor = color4;
    runBtn.style.color = color1;
    runBtn.innerText = "\u25B6";
    run = 0;
    imgDisp.stopDisplayQueue();
  }
  imgDisp.id = 0;
  imgDisp.loadImgFrommRoot(run);
});

//
// slider function
//---------------------------------------------
//
let gaussSigmaSlider = document.getElementById('gaussSigmaSlider');
let gradThSlider = document.getElementById('gradThSlider');
let curvBdSlider = document.getElementById('curvBdSlider');
let curvThSlider = document.getElementById('curvThSlider');
let lineThSlider = document.getElementById('lineThSlider');

gaussSigmaSlider.addEventListener('change', async (el) => {
  console.log("gaussSigmaSlider value change", el.target.value);
  let msg = {meaning: "newGaussSigma", value: el.target.value};
  let elem = document.getElementById("gaussSigma");
  elem.innerText = el.target.value;
  window.electronAPI.loadFromRoot(msg);
});

gradThSlider.addEventListener('change', async (el) => {
  console.log("gradThSlider value change", el.target.value);
  let msg = {meaning: "newGradThLow", value: el.target.value};
  let elem = document.getElementById("gradTh");
  elem.innerText = el.target.value;
  window.electronAPI.loadFromRoot(msg);
});

curvBdSlider.addEventListener('change', async (el) => {
  console.log("curvBdSlider value change", el.target.value);
  let msg = {meaning: "newCurvBd", value: el.target.value};
  let elem = document.getElementById("curvBd");
  elem.innerText = el.target.value;
  window.electronAPI.loadFromRoot(msg);
});

curvThSlider.addEventListener('change', async (el) => {
  console.log("curvThSlider value change", el.target.value);
  let msg = {meaning: "newCurvTh", value: el.target.value};
  let elem = document.getElementById("curvTh");
  elem.innerText = el.target.value;
  window.electronAPI.loadFromRoot(msg);
});

lineThSlider.addEventListener('change', async (el) => {
  console.log("lineThSlider value change", el.target.value);
  let msg = {meaning: "newLineThLow", value: el.target.value};
  let elem = document.getElementById("lineTh");
  elem.innerText = el.target.value;
  window.electronAPI.loadFromRoot(msg);
});

//
//
//---------------------------------------------
//

window.electronAPI.onFehler((meldung) => {
  alert("Achtung: " + meldung);
  // Oder zeige einen schicken Toast-Banner
});

window.electronAPI.onInfo((msg) => {
  if (msg.hasOwnProperty("seqinfo")) {
    console.log("seqInfo")
    let el = document.getElementById("DispBar");
    el.min = msg.seqinfo.start;
    el.max = msg.seqinfo.end;
    imgDisp.seqInfo(msg.seqinfo);
  }

  if (msg.hasOwnProperty("loadTime")) {
    console.log(Date.now(),"loadTime");
    let tt = msg.loadTime;
    ptimes[0].min = ptimes[0].min > tt ? tt : ptimes[0].min;
    ptimes[0].max = ptimes[0].max < tt ? tt : ptimes[0].max;
    ptimes[0].val = tt;
  }

  if (msg.hasOwnProperty("processTime")) {
    console.log(Date.now(),"processTime");
    let tt = msg.processTime;
    ptimes[1].min = ptimes[1].min > tt ? tt : ptimes[1].min;
    ptimes[1].max = ptimes[1].max < tt ? tt : ptimes[1].max;
    ptimes[1].val = tt;
  }

  if (msg.hasOwnProperty("seqname")) {
    console.log("seqname");
    const el = document.getElementById("footCenter");
    el.innerText = msg.seqname;
  }

  if (msg.hasOwnProperty("img")) {
    console.log(Date.now(), "img");
    let el = document.getElementById("DispBar");
    el.value = imgDisp.id;
    let img = msg.img;
    let rows = msg.rows;
    let cols = msg.cols;
    let channels = msg.channels;
    el = document.getElementById("footLeft");
    el.innerText = "rows: "+rows+", cols: "+cols;
    imgDisp.dispImg(img, rows, cols, ptimes);
  }

  if (msg.hasOwnProperty("histEdges")) {
    console.log("histEdges", msg.histEdges.slice(0,30));
  }
  if (msg.hasOwnProperty("gradientInfo")) {
    console.log("gradientInfo", msg);
    moc.displayGradientInfo(msg.gradientInfo, msg.x0, msg.y0)
  }
  if (msg.hasOwnProperty("edgeData")) {
    console.log(Date.now(), "edgeData");
    imgDisp.edgeData = msg.edgeData;
    switch(imgDisp.config.edgeMode){
      case 4: 
        imgDisp.circles();
        break;
      case 3: 
        imgDisp.lines();
        break;
      case 2:
        imgDisp.directions();
        break;
      case 1:
        imgDisp.curvature();
        break;
      default:
        imgDisp.edges();
        break;
    }
  }
  if (msg.hasOwnProperty("dispConfig")) {
    console.log("dispConfig");
    imgDisp.config = msg.dispConfig;
  }
  if (msg.hasOwnProperty("processing")) {
    console.log("processing");
    //
    document.getElementById("gradTh").innerText = msg.processing.gradThLow;
    document.getElementById("gradThSlider").value = msg.processing.gradThLow;
    //
    document.getElementById("curvBd").innerText = msg.processing.curvBd;
    document.getElementById("curvBdSlider").value = msg.processing.curvBd;
    //
    document.getElementById("curvTh").innerText = msg.processing.curvTh;
    document.getElementById("curvThSlider").value = msg.processing.curvTh;
    //
    document.getElementById("lineTh").innerText = msg.processing.lineTh;
    document.getElementById("lineThSlider").value = msg.processing.lineTh;
  }
});

/**
 * 
 */
cv.addEventListener('imgDispError', (e) => {
  alert('imgDispError:' + " " + e.detail.msg);
});

cv.addEventListener('loadFromRoot', (e) => {
  // console.log('loadFromRoot'+" "+e.detail.msg);
  let msg = e.detail.msg;
  msg.meaning = "loadFromRoot";
  window.electronAPI.loadFromRoot(msg);
});
//

