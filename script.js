// Sample sales dataset (replace with real data for further analysis)
const sales = [
  {date:'2026-01-05',category:'Electronics',product:'Headphones',units:3,price:1800},
  {date:'2026-01-12',category:'Clothing',product:'T-Shirt',units:8,price:450},
  {date:'2026-01-20',category:'Grocery',product:'Rice',units:12,price:700},
  {date:'2026-02-03',category:'Electronics',product:'Keyboard',units:4,price:1200},
  {date:'2026-02-15',category:'Clothing',product:'Jeans',units:5,price:1400},
  {date:'2026-02-21',category:'Grocery',product:'Oil',units:10,price:160},
  {date:'2026-03-02',category:'Electronics',product:'Mouse',units:7,price:650},
  {date:'2026-03-14',category:'Clothing',product:'Jacket',units:3,price:2200},
  {date:'2026-03-27',category:'Grocery',product:'Coffee',units:9,price:350},
  {date:'2026-04-04',category:'Electronics',product:'Smart Watch',units:2,price:4200},
  {date:'2026-04-17',category:'Clothing',product:'Shoes',units:4,price:1900},
  {date:'2026-04-25',category:'Grocery',product:'Snacks',units:15,price:120},
  {date:'2026-05-06',category:'Electronics',product:'Speaker',units:3,price:2600},
  {date:'2026-05-19',category:'Clothing',product:'T-Shirt',units:10,price:450},
  {date:'2026-05-28',category:'Grocery',product:'Tea',units:11,price:280},
  {date:'2026-06-08',category:'Electronics',product:'Monitor',units:2,price:8500},
  {date:'2026-06-16',category:'Clothing',product:'Jeans',units:6,price:1400},
  {date:'2026-06-29',category:'Grocery',product:'Rice',units:14,price:700}
];
const $ = id => document.getElementById(id);
const categories = [...new Set(sales.map(row => row.category))];
categories.forEach(category => $('categoryFilter').add(new Option(category, category)));
const revenueOf = row => row.units * row.price;
const money = amount => '₹' + amount.toLocaleString('en-IN');

function filteredSales(){
  const selected = $('categoryFilter').value;
  return selected === 'All' ? sales : sales.filter(row => row.category === selected);
}
function drawBarChart(canvasId, labels, values, color, moneyLabels=false){
  const canvas=$(canvasId),ctx=canvas.getContext('2d');
  const width=canvas.clientWidth||500,height=250,ratio=window.devicePixelRatio||1;
  canvas.width=width*ratio;canvas.height=height*ratio;ctx.scale(ratio,ratio);
  ctx.clearRect(0,0,width,height);
  if(!values.length){ctx.fillStyle='#8793a5';ctx.fillText('No data',width/2,height/2);return;}
  const max=Math.max(...values,1),left=36,bottom=height-35,top=20,chartW=width-left-10,chartH=bottom-top;
  ctx.strokeStyle='#e8edf4';ctx.fillStyle='#7d899b';ctx.font='11px Arial';
  for(let i=0;i<4;i++){let y=top+chartH*i/3;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(width-8,y);ctx.stroke();}
  const slot=chartW/values.length,barW=Math.min(35,slot*.58);
  values.forEach((value,i)=>{
    const barH=value/max*(chartH-8),x=left+i*slot+(slot-barW)/2,y=bottom-barH;
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,barW,barH,5);ctx.fill();
    ctx.fillStyle='#7d899b';ctx.textAlign='center';ctx.fillText(labels[i],x+barW/2,bottom+18);
    if(values.length<=6){ctx.fillStyle='#26364e';ctx.fillText(moneyLabels?Math.round(value/1000)+'k':value,x+barW/2,y-6);}
  });
}
function update(){
  const rows=filteredSales(),total=rows.reduce((sum,row)=>sum+revenueOf(row),0),units=rows.reduce((sum,row)=>sum+row.units,0);
  const totals={};rows.forEach(row=>totals[row.category]=(totals[row.category]||0)+revenueOf(row));
  const top=Object.entries(totals).sort((a,b)=>b[1]-a[1])[0];
  $('revenue').textContent=money(total);$('orders').textContent=rows.length.toLocaleString('en-IN');$('units').textContent=units.toLocaleString('en-IN');$('topCategory').textContent=top?top[0]:'—';
  const monthly={};rows.forEach(row=>{const month=new Date(row.date).toLocaleString('en-US',{month:'short'});monthly[month]=(monthly[month]||0)+revenueOf(row);});
  const monthOrder=['Jan','Feb','Mar','Apr','May','Jun'];
  const months=monthOrder.filter(m=>monthly[m]!==undefined);
  drawBarChart('monthlyChart',months,months.map(m=>monthly[m]),'#4285f4',true);
  const catNames=Object.keys(totals);drawBarChart('categoryChart',catNames,catNames.map(c=>totals[c]),'#18a999',true);
  const bestMonth=months.sort((a,b)=>monthly[b]-monthly[a])[0];
  $('insights').textContent=rows.length?`The dashboard analyzed ${rows.length} transactions and ${units} units. ${top[0]} generated the highest category revenue (${money(top[1])}). ${bestMonth?bestMonth+' had the highest monthly revenue ('+money(monthly[bestMonth])+').':''} Use the category filter to compare product groups.`:'No transactions match this filter.'};

$('categoryFilter').addEventListener('change',update);
$('downloadBtn').addEventListener('click',()=>{
  const header='Date,Category,Product,Units,Unit Price,Revenue';
  const lines=sales.map(r=>`${r.date},${r.category},${r.product},${r.units},${r.price},${revenueOf(r)}`);
  const blob=new Blob([[header,...lines].join('\n')],{type:'text/csv'}),url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='sales_data.csv';a.click();URL.revokeObjectURL(url);
});
window.addEventListener('resize',update);update();
