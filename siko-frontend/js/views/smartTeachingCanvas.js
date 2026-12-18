/**
 * SIKO SMART TEACHING CANVAS — first integrated foundation
 *
 * This is an additive, self-contained classroom module. It deliberately keeps
 * the existing classroom/Jitsi implementation intact. The first release
 * provides working local SVG teaching demonstrations; persistence, realtime
 * collaboration and server-backed AI are separate integration milestones.
 */
const SUBJECTS = {
  Mathematics: [
    ['triangle', 'Triangle construction'], ['bisector', 'Perpendicular bisector'],
    ['circle', 'Circle & tangent'], ['graph', 'Function graph']
  ],
  Physics: [
    ['incline', 'Inclined plane / forces'], ['projectile', 'Projectile motion'],
    ['circuit', 'Electric circuit'], ['lens', 'Lens ray diagram']
  ],
  Chemistry: [
    ['atom', 'Atomic structure'], ['molecule', 'Molecular structure'],
    ['periodic', 'Periodic table'], ['bond', 'Ionic bonding']
  ],
  Biology: [
    ['heart', 'Human heart'], ['cell', 'Cell structure'],
    ['neuron', 'Neuron'], ['photosynthesis', 'Photosynthesis']
  ],
  Geography: [
    ['worldmap', 'World map workspace'], ['india', 'India map workspace'],
    ['climate', 'Climate zones'], ['contour', 'Contour lines']
  ]
};

const boardState = { subject: 'Physics', activeTool: 'select', current: 'incline', undo: [], redo: [] };

function ensureStyles() {
  if (document.getElementById('siko-smart-canvas-styles')) return;
  const style = document.createElement('style');
  style.id = 'siko-smart-canvas-styles';
  style.textContent = `
    .siko-smart-canvas{height:100%;min-height:0;display:flex;flex-direction:column;background:#f8fafc;color:#0f172a;font-family:Inter,system-ui,sans-serif;overflow:hidden}
    .siko-sc-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;background:#fff;border-bottom:1px solid #e2e8f0;flex-wrap:wrap}
    .siko-sc-title{font-weight:800;font-size:15px}.siko-sc-sub{font-size:11px;color:#64748b;margin-top:2px}
    .siko-sc-btn{border:1px solid #dbe3ef;background:#fff;color:#334155;border-radius:9px;padding:8px 11px;font-size:12px;font-weight:700;cursor:pointer}
    .siko-sc-btn:hover{background:#eff6ff;border-color:#93c5fd}.siko-sc-btn.primary{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
    .siko-sc-btn.active{background:#dbeafe;border-color:#60a5fa;color:#1e40af}
    .siko-sc-ai{display:flex;gap:8px;padding:10px 14px;background:#eef2ff;border-bottom:1px solid #dbeafe;align-items:center}
    .siko-sc-ai input{flex:1;min-width:120px;border:1px solid #c7d2fe;border-radius:9px;padding:9px 11px;background:#fff;color:#0f172a;font-size:12px}
    .siko-sc-subjects{display:flex;gap:7px;padding:10px 14px;overflow:auto;background:#fff;border-bottom:1px solid #e2e8f0}
    .siko-sc-layout{display:grid;grid-template-columns:190px minmax(0,1fr);gap:0;flex:1;min-height:0}
    .siko-sc-tools{background:#fff;border-right:1px solid #e2e8f0;padding:12px;overflow:auto}
    .siko-sc-tools h4{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin:3px 0 10px}
    .siko-sc-tool{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:10px;border:1px solid transparent;background:transparent;border-radius:9px;color:#334155;font-size:12px;font-weight:650;cursor:pointer;margin-bottom:4px}
    .siko-sc-tool:hover,.siko-sc-tool.active{background:#eff6ff;border-color:#bfdbfe;color:#1d4ed8}
    .siko-sc-stage{display:flex;flex-direction:column;min-width:0;min-height:0;padding:12px;gap:9px}
    .siko-sc-stagebar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    .siko-sc-board{background:#fff;border:1px solid #dbe3ef;border-radius:13px;box-shadow:0 2px 12px #0f172a0a;flex:1;min-height:240px;width:100%;height:100%}
    .siko-sc-hint{font-size:11px;color:#64748b;line-height:1.5}
    .siko-sc-status{font-size:11px;color:#475569;background:#fff;border:1px solid #e2e8f0;border-radius:9px;padding:7px 10px}
    @media(max-width:700px){.siko-sc-layout{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.siko-sc-tools{display:flex;gap:6px;overflow:auto;border-right:0;border-bottom:1px solid #e2e8f0;padding:8px}.siko-sc-tools h4{display:none}.siko-sc-tool{white-space:nowrap;width:auto;margin:0;padding:8px}.siko-sc-stage{padding:8px}.siko-sc-ai{flex-wrap:wrap}}
  `;
  document.head.appendChild(style);
}

function svgBase(content, title) {
  return '<svg id="sikoSmartBoardSvg" class="siko-sc-board" viewBox="0 0 1000 620" role="img" aria-label="' + title + '" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><pattern id="sikoGrid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#e8eef7" stroke-width="1"/></pattern><marker id="sikoArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="#2563eb"/></marker></defs>' +
    '<rect width="1000" height="620" fill="url(#sikoGrid)"/>' + content + '</svg>';
}

function label(x, y, text, color) {
  return '<text x="' + x + '" y="' + y + '" fill="' + (color || '#334155') + '" font-size="19" font-weight="650">' + text + '</text>';
}

function diagramFor(key) {
  const blue = '#2563eb', teal = '#0f766e', amber = '#d97706', dark = '#1e293b';
  switch (key) {
    case 'triangle':
      return svgBase('<path d="M230 470 L760 470 L510 105 Z" fill="#dbeafe" fill-opacity=".5" stroke="' + blue + '" stroke-width="5"/><path d="M510 105 L510 470" stroke="' + teal + '" stroke-width="3" stroke-dasharray="9 7"/><path d="M510 450 L530 450 L530 470" fill="none" stroke="' + teal + '" stroke-width="3"/>' + label(205,495,'A') + label(770,495,'B') + label(505,85,'C') + label(530,300,'Altitude',teal) + label(435,505,'Base') , 'Triangle construction');
    case 'bisector':
      return svgBase('<path d="M180 330H820" stroke="' + dark + '" stroke-width="5"/><path d="M500 105V545" stroke="' + blue + '" stroke-width="4" stroke-dasharray="10 7"/><path d="M500 330L500 310L520 310L520 330" fill="none" stroke="' + teal + '" stroke-width="3"/><path d="M500 330L350 145M500 330L650 145" stroke="' + amber + '" stroke-width="2" stroke-dasharray="6 6"/>' + label(160,365,'A') + label(830,365,'B') + label(485,85,'P') + label(540,520,'Perpendicular bisector',blue), 'Perpendicular bisector');
    case 'circle':
      return svgBase('<circle cx="500" cy="310" r="190" fill="#dbeafe" fill-opacity=".25" stroke="' + blue + '" stroke-width="5"/><path d="M310 310H690" stroke="' + dark + '" stroke-width="3"/><path d="M500 310L640 182" stroke="' + teal + '" stroke-width="4"/><path d="M640 182L690 310" stroke="' + amber + '" stroke-width="3"/><circle cx="500" cy="310" r="6" fill="' + dark + '"/>' + label(515,300,'O') + label(690,335,'Diameter') + label(570,220,'Radius',teal), 'Circle geometry');
    case 'graph':
      let curve = '';
      for (let x=-8; x<=8; x+=0.2) { const px=500+x*48, py=310-(x*x-2)*15; curve += (x===-8?'M':'L')+px.toFixed(1)+' '+py.toFixed(1)+' '; }
      return svgBase('<path d="M80 310H920M500 65V560" stroke="' + dark + '" stroke-width="3"/><path d="' + curve + '" fill="none" stroke="' + blue + '" stroke-width="5"/>' + label(900,295,'x') + label(520,85,'y') + label(690,145,'y = x² − 2',blue), 'Quadratic graph');
    case 'incline':
      return svgBase('<path d="M170 500L820 500L820 170Z" fill="#fef3c7" fill-opacity=".65" stroke="' + dark + '" stroke-width="4"/><g transform="translate(520 330) rotate(-27)"><rect x="-70" y="-75" width="140" height="75" rx="9" fill="#bfdbfe" stroke="' + blue + '" stroke-width="4"/><text x="0" y="-30" text-anchor="middle" font-size="22" fill="' + dark + '" font-weight="700">m</text></g><path d="M520 330V115" stroke="' + amber + '" stroke-width="4" marker-end="url(#sikoArrow)"/><path d="M520 330L660 260" stroke="' + teal + '" stroke-width="4" marker-end="url(#sikoArrow)"/><path d="M520 330L380 405" stroke="' + blue + '" stroke-width="4" marker-end="url(#sikoArrow)"/>' + label(545,130,'mg',amber) + label(675,260,'N',teal) + label(340,425,'f',blue) + label(790,525,'θ'), 'Inclined plane free-body diagram');
    case 'projectile':
      return svgBase('<path d="M100 500H900" stroke="' + dark + '" stroke-width="3"/><path d="M150 490 Q480 -20 850 490" fill="none" stroke="' + blue + '" stroke-width="5"/><path d="M150 490L275 385" stroke="' + teal + '" stroke-width="4" marker-end="url(#sikoArrow)"/><path d="M150 490H330" stroke="' + amber + '" stroke-width="3" stroke-dasharray="7 6"/>' + label(365,120,'Trajectory',blue) + label(300,420,'u',teal) + label(835,525,'Range'), 'Projectile motion');
    case 'circuit':
      return svgBase('<path d="M250 180H750V455H250Z" fill="none" stroke="' + dark + '" stroke-width="5"/><path d="M250 280H330M330 240V320M350 255V305M350 280H500M500 280V455M500 455H250" stroke="' + blue + '" stroke-width="5" fill="none"/><rect x="600" y="220" width="90" height="120" rx="8" fill="#dbeafe" stroke="' + teal + '" stroke-width="4"/>' + label(365,260,'Battery',blue) + label(615,205,'Resistor',teal) + label(770,180,'Simple circuit'), 'Electric circuit');
    case 'lens':
      return svgBase('<path d="M500 100Q370 310 500 520Q630 310 500 100Z" fill="#bfdbfe" fill-opacity=".55" stroke="' + blue + '" stroke-width="4"/><path d="M130 310H880" stroke="' + dark + '" stroke-width="2" stroke-dasharray="8 6"/><path d="M160 180L500 310L820 445M160 440L500 310L820 175" fill="none" stroke="' + amber + '" stroke-width="4"/>' + label(520,90,'Convex lens',blue) + label(155,160,'Object') + label(820,470,'Image'), 'Convex lens ray diagram');
    case 'atom':
      return svgBase('<circle cx="500" cy="310" r="35" fill="#fbbf24" stroke="' + amber + '" stroke-width="3"/><ellipse cx="500" cy="310" rx="260" ry="105" fill="none" stroke="' + blue + '" stroke-width="4"/><ellipse cx="500" cy="310" rx="260" ry="105" fill="none" stroke="' + teal + '" stroke-width="4" transform="rotate(60 500 310)"/><ellipse cx="500" cy="310" rx="260" ry="105" fill="none" stroke="#9333ea" stroke-width="4" transform="rotate(120 500 310)"/><circle cx="760" cy="310" r="11" fill="' + blue + '"/><circle cx="370" cy="205" r="11" fill="' + teal + '"/>' + label(540,320,'Nucleus',amber) + label(790,310,'Electron',blue), 'Atomic structure');
    case 'molecule':
      return svgBase('<path d="M340 300L500 200L660 300L580 440H420Z" fill="none" stroke="' + teal + '" stroke-width="12" stroke-linejoin="round"/><g fill="#bfdbfe" stroke="' + blue + '" stroke-width="4"><circle cx="340" cy="300" r="48"/><circle cx="500" cy="200" r="48"/><circle cx="660" cy="300" r="48"/><circle cx="580" cy="440" r="48"/><circle cx="420" cy="440" r="48"/></g>' + label(500,90,'Molecular model') + label(324,307,'C',dark) + label(484,207,'C',dark), 'Molecular structure');
    case 'periodic':
      let cells=''; for(let i=0;i<18;i++){const x=80+(i%9)*95,y=150+Math.floor(i/9)*115;cells+='<rect x="'+x+'" y="'+y+'" width="78" height="82" rx="8" fill="#eff6ff" stroke="#93c5fd"/><text x="'+(x+39)+'" y="'+(y+34)+'" text-anchor="middle" font-size="22" font-weight="800" fill="#1d4ed8">'+['H','He','Li','Be','B','C','N','O','F','Na','Mg','Al','Si','P','S','Cl','Ar'][i]+'</text><text x="'+(x+39)+'" y="'+(y+60)+'" text-anchor="middle" font-size="11" fill="#475569">'+(i+1)+'</text>';} return svgBase(cells+label(80,90,'Periodic table — illustrative first elements'), 'Periodic table');
    case 'bond':
      return svgBase('<circle cx="360" cy="310" r="85" fill="#fee2e2" stroke="#dc2626" stroke-width="4"/><circle cx="640" cy="310" r="85" fill="#dbeafe" stroke="' + blue + '" stroke-width="4"/><path d="M445 310H555" stroke="' + amber + '" stroke-width="7" stroke-dasharray="9 6"/>' + label(325,320,'Na⁺','#991b1b') + label(605,320,'Cl⁻',blue) + label(450,230,'Electron transfer',amber), 'Ionic bonding');
    case 'heart':
      return svgBase('<path d="M500 480C420 410 235 290 310 190C375 100 470 160 500 225C530 160 625 100 690 190C765 290 580 410 500 480Z" fill="#fecaca" stroke="#dc2626" stroke-width="6"/><path d="M500 220V440M400 210Q450 265 500 280Q550 265 600 210" fill="none" stroke="#991b1b" stroke-width="5"/>' + label(110,120,'Human heart — schematic', '#991b1b') + label(650,500,'Right / left chambers'), 'Human heart schematic');
    case 'cell':
      return svgBase('<ellipse cx="500" cy="310" rx="330" ry="190" fill="#dcfce7" stroke="#15803d" stroke-width="6"/><ellipse cx="500" cy="310" rx="90" ry="75" fill="#c4b5fd" stroke="#7c3aed" stroke-width="4"/><g fill="#86efac" stroke="#15803d" stroke-width="3"><ellipse cx="300" cy="270" rx="35" ry="17"/><ellipse cx="680" cy="350" rx="35" ry="17"/><ellipse cx="420" cy="420" rx="35" ry="17"/></g>' + label(470,315,'Nucleus','#5b21b6') + label(200,100,'Cell membrane') + label(690,430,'Organelles'), 'Cell structure schematic');
    case 'neuron':
      return svgBase('<circle cx="360" cy="310" r="65" fill="#fef3c7" stroke="' + amber + '" stroke-width="4"/><path d="M300 270L210 180M300 310L170 310M300 350L210 445M420 310Q560 260 760 310" fill="none" stroke="' + blue + '" stroke-width="6"/><path d="M760 310L835 275M760 310L835 345" stroke="' + blue + '" stroke-width="5"/>' + label(325,320,'Cell') + label(600,245,'Axon') + label(100,145,'Dendrites'), 'Neuron schematic');
    case 'photosynthesis':
      return svgBase('<circle cx="180" cy="150" r="55" fill="#fde68a" stroke="#d97706" stroke-width="3"/><path d="M500 500V250M500 320Q320 180 270 300Q360 390 500 320M500 390Q680 240 760 350Q660 450 500 390" fill="#bbf7d0" stroke="#15803d" stroke-width="5"/><path d="M250 150L370 240M750 150L620 240" stroke="' + amber + '" stroke-width="4" marker-end="url(#sikoArrow)"/>' + label(110,80,'Sunlight',amber) + label(590,520,'Photosynthesis',teal), 'Photosynthesis schematic');
    case 'worldmap':
    case 'india':
    case 'climate':
    case 'contour':
      return svgBase('<rect x="105" y="100" width="790" height="420" rx="18" fill="#eff6ff" stroke="#93c5fd" stroke-width="3"/><path d="M180 210Q260 120 350 190T520 200T680 175T830 240M180 360Q310 290 410 365T630 350T820 410" fill="none" stroke="' + teal + '" stroke-width="5"/><path d="M250 150L320 470M450 130L500 480M650 140L700 470" stroke="#bfdbfe" stroke-width="2" stroke-dasharray="7 7"/>' + label(140,80,key==='india'?'India map workspace':key==='worldmap'?'World map workspace':key==='climate'?'Climate zones workspace':'Topographic contour workspace',blue) + label(160,560,'Map layer preview — connect licensed/open geodata tiles for production',dark), 'Geography map workspace');
    default:
      return svgBase(label(100,120,'Choose a teaching tool from the left panel.'), 'Teaching canvas');
  }
}

function draw(key, pushHistory) {
  const svg = document.getElementById('sikoSmartBoardSvg');
  if (!svg) return;
  if (pushHistory !== false) {
    boardState.undo.push(boardState.current);
    boardState.redo = [];
  }
  boardState.current = key;
  const next = diagramFor(key);
  const wrap = document.getElementById('sikoSmartBoardWrap');
  if (wrap) wrap.innerHTML = next;
  const status = document.getElementById('sikoSmartBoardStatus');
  if (status) status.textContent = 'Showing: ' + (SUBJECTS[boardState.subject].find(x => x[0]===key)?.[1] || key) + ' · Editable teaching canvas preview';
  document.querySelectorAll('.siko-sc-tool').forEach(b=>b.classList.toggle('active',b.dataset.tool===key));
}

function selectSubject(subject) {
  if (!SUBJECTS[subject]) return;
  boardState.subject = subject;
  const tools = document.getElementById('sikoSmartTools');
  if (tools) tools.innerHTML = '<h4>' + subject + ' tools</h4>' + SUBJECTS[subject].map(t=>'<button class="siko-sc-tool" data-tool="'+t[0]+'" onclick="window.sikoSmartCanvas.draw(\''+t[0]+'\')"><span>✦</span>'+t[1]+'</button>').join('');
  draw(SUBJECTS[subject][0][0], false);
  document.querySelectorAll('.siko-sc-subject').forEach(b=>b.classList.toggle('active',b.dataset.subject===subject));
}

function runQuickBuild() {
  const input=document.getElementById('sikoSmartPrompt');
  const q=(input?.value||'').toLowerCase();
  let subject=boardState.subject, key=SUBJECTS[subject][0][0];
  if (/triangle|bisector|circle|graph|parabola|geometry|equation/.test(q)){subject='Mathematics';key=/bisector|perpendicular/.test(q)?'bisector':/circle/.test(q)?'circle':/graph|parabola|equation/.test(q)?'graph':'triangle';}
  else if (/heart|cell|neuron|photosynthesis|biology/.test(q)){subject='Biology';key=/cell/.test(q)?'cell':/neuron/.test(q)?'neuron':/photo/.test(q)?'photosynthesis':'heart';}
  else if (/atom|molecule|bond|periodic|chemical/.test(q)){subject='Chemistry';key=/molecule/.test(q)?'molecule':/periodic/.test(q)?'periodic':/bond|sodium|chloride/.test(q)?'bond':'atom';}
  else if (/map|geography|climate|contour|india/.test(q)){subject='Geography';key=/india/.test(q)?'india':/climate/.test(q)?'climate':/contour/.test(q)?'contour':'worldmap';}
  else if (/physics|force|incline|projectile|circuit|lens|light/.test(q)){subject='Physics';key=/projectile/.test(q)?'projectile':/circuit|electric/.test(q)?'circuit':/lens|light/.test(q)?'lens':'incline';}
  selectSubject(subject);
  draw(key);
  const status=document.getElementById('sikoSmartBoardStatus');
  if(status) status.textContent='Quick-build template: '+key+' · This preview uses local templates; live AI generation is a later backend integration.';
}

function undo() { const prev=boardState.undo.pop(); if(!prev)return; boardState.redo.push(boardState.current); draw(prev,false); }
function redo() { const next=boardState.redo.pop(); if(!next)return; boardState.undo.push(boardState.current); draw(next,false); }
function exportSvg() {
  const svg=document.getElementById('sikoSmartBoardSvg'); if(!svg)return;
  const source=new XMLSerializer().serializeToString(svg);
  const blob=new Blob([source],{type:'image/svg+xml;charset=utf-8'});
  const url=URL.createObjectURL(blob); const a=document.createElement('a');
  a.href=url;a.download='siko-teaching-board.svg';a.click();URL.revokeObjectURL(url);
}

export function renderSmartTeachingCanvas() {
  ensureStyles();
  const subject=boardState.subject;
  const html = '<section class="siko-smart-canvas">' +
    '<div class="siko-sc-head"><div><div class="siko-sc-title">✦ SIKO Smart Teaching Canvas</div><div class="siko-sc-sub">Subject-aware visual teaching tools · teacher-controlled workspace</div></div>' +
    '<div style="display:flex;gap:7px;flex-wrap:wrap"><button class="siko-sc-btn" onclick="window.setClassroomMode(\'jitsi\')">← Back to live class</button><button class="siko-sc-btn" onclick="window.sikoSmartCanvas.undo()">Undo</button><button class="siko-sc-btn" onclick="window.sikoSmartCanvas.redo()">Redo</button><button class="siko-sc-btn primary" onclick="window.sikoSmartCanvas.exportSvg()">Export board</button></div></div>' +
    '<div class="siko-sc-ai"><strong style="font-size:12px;color:#3730a3;white-space:nowrap">Quick build</strong><input id="sikoSmartPrompt" placeholder="Try: construct a perpendicular bisector, show a heart, explain a circuit..." /><button class="siko-sc-btn primary" onclick="window.sikoSmartCanvas.runQuickBuild()">Create</button></div>' +
    '<div class="siko-sc-subjects">' + Object.keys(SUBJECTS).map(s=>'<button class="siko-sc-btn siko-sc-subject '+(s===subject?'active':'')+'" data-subject="'+s+'" onclick="window.sikoSmartCanvas.selectSubject(\''+s+'\')">'+s+'</button>').join('') + '</div>' +
    '<div class="siko-sc-layout"><aside class="siko-sc-tools" id="sikoSmartTools"><h4>'+subject+' tools</h4>'+SUBJECTS[subject].map(t=>'<button class="siko-sc-tool '+(t[0]===boardState.current?'active':'')+'" data-tool="'+t[0]+'" onclick="window.sikoSmartCanvas.draw(\''+t[0]+'\')"><span>✦</span>'+t[1]+'</button>').join('')+'</aside>' +
    '<div class="siko-sc-stage"><div class="siko-sc-stagebar"><span class="siko-sc-hint">Choose a subject, then select a ready-to-teach visual. Teacher remains in control.</span><button class="siko-sc-btn" onclick="window.sikoSmartCanvas.reset()">Reset board</button></div><div id="sikoSmartBoardWrap" style="display:flex;flex:1;min-height:0">'+diagramFor(boardState.current)+'</div><div id="sikoSmartBoardStatus" class="siko-sc-status">Ready · '+subject+'</div></div></div>' +
    '</section>';
  window.sikoSmartCanvas = { draw, selectSubject, runQuickBuild, undo, redo, exportSvg, reset:()=>draw(SUBJECTS[boardState.subject][0][0]) };
  return html;
}
