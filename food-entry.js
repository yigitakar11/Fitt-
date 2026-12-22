// Öğün ekleme akışı
function entryFood(x){return x.product||foods[x.id]}
function validPackageURL(url){
 return typeof url==='string'&&/^https:\/\/images\.openfoodfacts\.org\/images\/products\/[\w./-]+$/i.test(url)
}
function entryImage(x){
 if(validPackageURL(x.packageURL))return '<img class="thumb" style="object-fit:contain;background:white" referrerpolicy="no-referrer" alt="Ürün" src="'+esc(x.packageURL)+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden class="packIcon">▥</span>'
 if(x.photo?.startsWith('data:image/jpeg;base64,'))return '<img class="thumb plateThumb" alt="Tabak" src="'+esc(x.photo)+'">'
 return x.product?'<span class="packIcon">▥</span>':thumb(x.id)
}
function mealWindow(title,body,back){
 modal.innerHTML=row(back?btn('←',back):'', '<h2 class="grow">'+esc(title)+'</h2>',btn('✕','modal.close()'))+body
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function addFood(i){
 const option=(icon,name,desc,action)=>btn('<span class="packIcon">'+icon+'</span><span class="grow">'+name+'<small>'+desc+'</small></span>›',action,'foodOption')
 mealWindow(meals[i],'<p>Nasıl eklemek istersin?</p>'+
 option('☷','Besin Seç','Listeden seç, miktarını belirle','foodList('+i+')')+
 option('▥','Barkod Tara','Ambalajlı ürünleri bul','barcodePage('+i+')')+
 option('📷','Tabak Fotoğrafı','Fotoğraf çek veya galeriden seç','platePage('+i+')'))
}
function saveEntry(i,data){
 if(when<today()){modal.close();render();return}
 const entries=s.logs[when]??=[]
 const start=entries.length
 for(const item of Array.isArray(data)?data:[data])entries.push({...item,i})
 foldedMeals.delete(i)
 let ok=false
 save(()=>{ok=true;modal.close();render()})
 if(!ok)entries.splice(start)
}
function foodList(i){
 mealWindow('Besin Seç',
 '<input type="search" id="findFood" aria-label="Besin ara" placeholder="Besin ara">'+
 '<select aria-label="Besin grubu" id="foodGroup"><option value="">Tüm Besinler</option><option value="1">Et ve Tavuk</option><option value="2">Balık ve Deniz Ürünleri</option><option value="3">Baklagiller</option><option value="4">Tahıl, Makarna ve Pilav</option><option value="5">Sebzeler</option><option value="0">Diğer Besinler</option></select><div id="results"></div>','addFood('+i+')')
 const search=$('findFood'),group=$('foodGroup'),list=$('results')
 function refresh(){
  const terms=normalizeFood(search.value).split(/\s+/)
  const ids=foods.map((_,id)=>id).filter(id=>{
   if(group.value!==''&&groups[id]!==+group.value)return false
   let n=normalizeFood(foods[id][0])
   if(n.includes('(haslanmis)'))n+=' pismis'
   if(n.includes('(kuru)'))n+=' cig'
   if(groups[id]===2)n+=' balik'
   return terms.every(t=>n.includes(t))
  })
  const rank=id=>!group.value&&!search.value&&[25,26,27].includes(id)?id:100+pics[id]
  ids.sort((a,b)=>rank(a)-rank(b))
  list.innerHTML=ids.map(id=>'<button data-id="'+id+'">'+thumb(id)+'<span class="grow">'+esc(foods[id][0])+'<small>'+foods[id][1]+' kcal / 100 g</small></span>›</button>').join('')||'<p>Besin bulunamadı.</p>'
  list.scrollTop=0
 }
 search.oninput=group.onchange=refresh
 list.onclick=e=>{
  const b=e.target.closest('[data-id]')
  if(!b)return
  const item={id:+b.dataset.id}
  portionPage(i,item,()=>{foodList(i);$('findFood').value=search.value;$('foodGroup').value=group.value;$('findFood').oninput()})
 }
 refresh()
}
function portionShortcuts(item){
 const chip=(label,n)=>'<button type="button" data-grams="'+n+'">'+label+'<small>'+fmt(n)+' '+item.basis+'</small></button>'
 const net=item.net,serv=item.serving
 return '<div class="packChoices">'+(net?chip('Tam Paket',net)+(net>=.02?chip('Yarım Paket',round(net*50)/100):''):'')+(serv&&serv!==net?chip('1 Porsiyon',serv):'')+'</div>'
}
function portionPage(i,item,back){
 const f=entryFood(item),id=item.id,pack=!!item.product,weight=pack?item.basis:'g'
 mealWindow('Miktar',row(entryImage(item),'<div class="grow">'+esc(f[0])+'<small>'+fmt(f[1])+' kcal / 100 '+weight+'</small></div>')+
 '<form id="portionForm">'+(pack?portionShortcuts(item):'')+row(field(pack?'Tüketilen':'Miktar','q',pack?(item.net||item.serving||''):100,num(.01,5000,.01)),
 '<label style="flex:1.5">Birim<select name="unit"><option value="gram">'+(weight==='ml'?'Mililitre':'Gram')+'</option>'+(pack?'':'<option value="spoon">Yemek Kaşığı</option>')+'<option value="piece">Adet</option></select></label>')+
 '<label id="oneRow" hidden>1 '+(pack?'adet':piece(id)[1])+' kaç '+weight+'?<input required disabled name="pieceWeight" type="number" min="0.1" max="5000" step="0.1" value="'+(pack?'':piece(id)[0])+'"></label><small id="conversion"></small><div id="calc" aria-live="polite"></div>'+submit('Öğüne Ekle')+'</form>','void 0')
 modal.querySelector('button').onclick=back
 const form=$('portionForm'),{q,unit,pieceWeight:w}=form.elements
 function update(){
  w.disabled=$('oneRow').hidden=unit.value!=='piece'
  form.querySelectorAll('[data-grams]').forEach(button=>button.setAttribute('aria-pressed',String(unit.value==='gram'&&+q.value===+button.dataset.grams)))
  $('conversion').textContent=unit.value==='spoon'?'1 silme yemek kaşığı ≈ '+fmt(spoon[id])+' g':''
  const g=portion(id,+q.value,unit.value,w.value)
  $('calc').innerHTML=q.validity.valid&&(w.disabled||w.validity.valid)?'<div>'+fmt(g)+' '+weight+' · <b>'+fmt(g*f[1]/100)+' kcal</b></div>'+row(...macro.map((name,j)=>'<span>'+name+' '+fmt(g*f[j+2]/100)+' g</span>')):'Miktarı kontrol et.'
  return g
 }
 form.querySelectorAll('[data-grams]').forEach(button=>button.onclick=()=>{unit.value='gram';q.value=button.dataset.grams;update()})
 unit.onchange=()=>{q.value=unit.value==='gram'?(pack?item.net||item.serving||'':100):1;update()}
 form.oninput=update
 form.onsubmit=e=>{e.preventDefault();saveEntry(i,{...item,q:q.value,unit:unit.value,label:pack?'adet':piece(id)[1],g:update()})}
 update()
}
function cameraControls(){
 return '<div class="row"><label class="snap">📷 Fotoğraf Çek<input id="snap" type="file" accept="image/*" capture="environment"></label><label class="snap">Galeriden Seç<input id="upload" type="file" accept="image/*"></label></div><p id="cameraNote" role="status"></p>'
}
function resizePhoto(img,max){
 const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight))
 const c=document.createElement('canvas')
 c.width=Math.max(1,round(img.naturalWidth*scale));c.height=Math.max(1,round(img.naturalHeight*scale))
 c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',.8)
}
function onCapture(callback){
 const note=$('cameraNote')
 let version=0
 $('snap').onchange=$('upload').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  const v=++version,url=URL.createObjectURL(file),img=new Image()
  e.target.value=''
  note.textContent='Görüntü okunuyor…'
  try{
   img.src=url;await img.decode()
   if(v===version&&note.isConnected&&modal.open)await callback(img,note,()=>v===version&&note.isConnected&&modal.open)
  }catch{if(v===version)note.textContent='Görüntü okunamadı. Daha net bir fotoğraf dene.'}
  finally{URL.revokeObjectURL(url)}
 }
}
function validBarcode(code){
 if(!/^(?:\d{8}|\d{12,14})$/.test(code))return false
 return [...code].reverse().reduce((sum,d,i)=>sum+Number(d)*(i%2?3:1),0)%10===0
}
let decoder
async function readCode(img){
 if(window.BarcodeDetector){
  try{
   const results=await new BarcodeDetector().detect(img)
   const hit=results.find(x=>validBarcode(x.rawValue))
   if(hit)return hit.rawValue
  }catch{}
 }
 if(!window.ZXing)await new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'
  script.onload=resolve;script.onerror=reject;document.head.append(script)
 })
 const z=window.ZXing
 const hints=new Map([[z.DecodeHintType.TRY_HARDER,true],[z.DecodeHintType.POSSIBLE_FORMATS,[z.BarcodeFormat.EAN_13,z.BarcodeFormat.EAN_8,z.BarcodeFormat.UPC_A,z.BarcodeFormat.ITF]]])
 decoder??=new z.BrowserMultiFormatReader(hints)
 const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight))
 const width=Math.round(img.naturalWidth*scale),height=Math.round(img.naturalHeight*scale)
 for(const angle of [0,90,-12,12]){
  const canvas=document.createElement('canvas')
  canvas.width=angle===90?height:width
  canvas.height=angle===90?width:height
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.translate(canvas.width/2,canvas.height/2)
  ctx.rotate(angle*Math.PI/180)
  if(angle)ctx.filter='grayscale(1) contrast(140%)'
  ctx.drawImage(img,-width/2,-height/2,width,height)
  try{
   const frame=new Image()
   frame.src=canvas.toDataURL()
   await frame.decode()
   const code=(await decoder.decodeFromImageElement(frame)).getText()
   if(validBarcode(code))return code
  }catch{}
 }
 throw Error('barcode')
}
function barcodePage(i){
 mealWindow('Barkod Tara','<p>Barkodu yakından, çizgilerin tamamı görünecek şekilde çek.</p>'+cameraControls()+
 '<form id="lookup">'+field('Barkod Numarası','code','','type="text" inputmode="numeric" maxlength="24" placeholder="Örn. 869…"')+submit('Ürünü Bul')+'</form>'+
 '<small>Yalnızca barkod numarası <a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Food Facts</a> veritabanına gönderilir. Ürün verileri ODbL lisanslıdır.</small>'+btn('Etiketten Gir','labelPage('+i+')'),'addFood('+i+')')
 const form=$('lookup'),note=$('cameraNote'),code=form.elements.code
 onCapture(async(img,note,current)=>{
  const attempt=++request
  try{
   const result=await readCode(img)
   if(!current()||attempt!==request)return
   if(!/^\d{8,14}$/.test(result))throw Error()
   code.value=result;form.requestSubmit()
  }catch{if(current()&&attempt===request)note.textContent='Barkod okunamadı. Numarayı yazabilir veya tekrar çekebilirsin.'}
 })
 let request=0
 code.oninput=()=>{code.value=code.value.replace(/[\s-]/g,'');request++}
 form.onsubmit=async e=>{
  e.preventDefault()
  const id=code.value,seq=++request
  if(!validBarcode(id)){note.textContent='Barkod numarasını kontrol et. Rakam sayısı veya son kontrol rakamı hatalı.';return}
  note.textContent='Ürün aranıyor…'
  const controller=new AbortController(),clock=setTimeout(()=>controller.abort(),12000)
  try{
   const res=await fetch('https://world.openfoodfacts.org/api/v2/product/'+id+'.json?fields=product_name,product_name_tr,nutriments,product_quantity,product_quantity_unit,quantity,serving_size,serving_quantity,serving_quantity_unit,image_front_small_url,image_small_url,image_front_thumb_url',{signal:controller.signal,credentials:'omit'})
   if(!res.ok&&res.status!==404)throw Error()
   const data=res.ok?await res.json():{}
   if(seq!==request||!form.isConnected||!modal.open)return
   labelPage(i,data.product,id)
  }catch{if(seq===request)note.textContent='Bağlantı kurulamadı. Tekrar dene veya etiketten gir.'}
  finally{clearTimeout(clock)}
 }
}
function nutritionValues(p){
 const n=p?.nutriments||{}
 const read=key=>{
  const v=n[key]
  return v!==''&&v!=null&&Number.isFinite(+v)&&+v>=0?+v:null
 }
 function values(suffix){
  const kj=read('energy-kj'+suffix)??read('energy'+suffix)
  const kcal=read('energy-kcal'+suffix)??(kj===null?null:kj/4.184)
  return [kcal,...['proteins','carbohydrates','fat'].map(k=>read(k+suffix))].map(v=>v===null?'':round(v*100)/100)
 }
 const normal=values('_100g'),prepared=values('_prepared_100g')
 const usePrepared=normal.every(v=>v==='')&&prepared.some(v=>v!=='')
 return {prepared:usePrepared,values:usePrepared?prepared:normal}
}
function productData(p){
 return [p?.product_name_tr||p?.product_name||'',...nutritionValues(p).values]
}
function measure(value,unit,text){
 const units={g:['g',1],kg:['g',1000],mg:['g',.001],ml:['ml',1],cl:['ml',10],l:['ml',1000]}
 const parse=(v,u)=>{
  const pair=units[String(u).trim().toLowerCase()]
  const n=pair&&round(Number(String(v).replace(',','.'))*pair[1]*100)/100
  return n>0&&n<=5000?{value:n,unit:pair[0]}:null
 }
 const match=String(text||'').trim().match(/^(\d+(?:[.,]\d+)?)\s*(kg|mg|g|ml|cl|l)\s*℮?e?$/i)
 return parse(value,unit)||(match&&parse(match[1],match[2]))||{}
}
function labelPage(i,p,barcode='',edited){
 const [name,k,pr,c,f]=productData(p)
 const nutrition=nutritionValues(p)
 const missing=nutrition.values.map((v,j)=>v===''?['kalori','protein','karbonhidrat','yağ'][j]:'').filter(Boolean)
 const info=nutrition.prepared?'Veritabanında hazırlanmış ürün değerleri var. Paketinle karşılaştır.':'Paket miktarını ve etiketi kontrol et.'
 const net=measure(p?.product_quantity,p?.product_quantity_unit,p?.quantity)
 const serving=measure(p?.serving_quantity,p?.serving_quantity_unit,p?.serving_size)
 const x=edited||{foodName:name,k,pr,c,f,basis:net.unit||serving.unit||'g',net:net.value||'',ref:100}
 const packageURL=[p?.image_front_small_url,p?.image_small_url,p?.image_front_thumb_url].find(validPackageURL)
 const amount=(title,key,max)=>field(title,key,x[key],num(0,max,.01))
 mealWindow('Ürün Etiketi',(packageURL?row(entryImage({packageURL}),'<div class="grow">'+esc(name)+'<small>Open Food Facts</small></div>'):'')+
 '<p>'+(p?info+(missing.length?' Eksik veri: '+missing.join(', ')+'.':''):barcode?'Ürün bulunamadı. Etiketteki değerleri gir.':'Ambalajdaki değerleri gir.')+'</p><form id="productForm">'+
 field('Ürün Adı','foodName',x.foodName,'type="text" maxlength="180" pattern=".*\\S.*"')+
 row(field('Net Paket Miktarı','net',x.net,num(.01,5000,.01)+' placeholder="Örn. 30"').replace('input required','input'),
 '<label>Birim<select name="basis"><option value="g">Gram</option><option value="ml" '+(x.basis==='ml'?'selected':'')+'>Mililitre</option></select></label>')+
 '<small id="refNote"></small><details id="nutritionDetails"><summary>Etiket Değerlerini Düzenle</summary>'+
 field('Etiketteki değerler kaç g/ml için?','ref',x.ref,num(.01,5000,.01))+
 row(amount('Kalori (kcal)','k',50000),amount('Protein (g)','pr',5000))+row(amount('Karbonhidrat (g)','c',5000),amount('Yağ (g)','f',5000))+'</details>'+submit('Miktarı Seç')+'</form>','barcodePage('+i+')')
 const form=$('productForm'),el=form.elements
 $('nutritionDetails').open=!p||[x.k,x.pr,x.c,x.f].includes('')||!!edited
 function sync(){
  const ref=+el.ref.value
  for(const n of ['pr','c','f'])el[n].max=ref||5000
  el.k.max=ref?round(ref*1000)/100:50000
  $('refNote').textContent=ref&&el.k.value!==''?fmt(ref)+' '+el.basis.value+' için '+fmt(+el.k.value)+' kcal':'Etiketteki eksik değerleri tamamla.'
 }
 form.oninput=sync
 form.addEventListener('invalid',e=>{if(e.target.closest('details'))$('nutritionDetails').open=true},true)
 sync()
 form.onsubmit=e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(form))
  const product=[data.foodName.trim(),...[data.k,data.pr,data.c,data.f].map(v=>Number(v)*100/Number(data.ref))]
  const item={product,basis:data.basis,barcode,packageURL,net:+data.net,serving:serving.unit===data.basis?serving.value:0}
  portionPage(i,item,()=>labelPage(i,p,barcode,data))
 }
}
// FoodSeg103 sınıf sırası. Örnek porsiyon (g), yaklaşık kcal, protein, karbonhidrat, yağ (100 g için).
const plateFoods=[null,
 ['Şekerleme',20,390,0,97,0],['Yumurtalı tart',70,290,6,32,15],['Patates kızartması',120,312,3.4,41,15],
 ['Çikolata',25,535,7.7,59,30],['Bisküvi',30,460,6,70,17],['Patlamış mısır',30,387,13,78,4.5],
 ['Puding',150,130,3,22,3.5],['Dondurma',80,207,3.5,24,11],['Peynir',30,265,14,4,21],
 ['Kek',90,350,5,50,14],['Şarap',150,85,.1,2.6,0],['Milkshake',250,112,3.9,18,3],
 ['Sade kahve',150,2,.2,0,0],['Meyve suyu',200,45,.7,10,.2],['Süt',200,61,3.2,4.8,3.3],
 ['Şekersiz çay',150,1,0,.3,0],['Badem',25,579,21,22,50],['Kırmızı fasulye',120,127,8.7,23,.5],
 ['Kaju',25,553,18,30,44],['Kuru turna yemişi',25,325,.1,83,1],['Soya fasulyesi',100,172,18,8,9],
 ['Ceviz',25,654,15,14,65],['Yer fıstığı',25,567,26,16,49],['Yumurta',50,155,13,1,11],
 ['Elma',150,52,.3,14,.2],['Hurma',25,282,2.5,75,.4],['Kayısı',70,48,1.4,11,.4],
 ['Avokado',75,160,2,9,15],['Muz',120,89,1.1,23,.3],['Çilek',100,32,.7,8,.3],
 ['Kiraz',100,63,1,16,.2],['Yaban mersini',60,57,.7,14,.3],['Ahududu',60,52,1.2,12,.7],
 ['Mango',120,60,.8,15,.4],['Zeytin',25,145,1,4,15],['Şeftali',150,39,.9,10,.3],
 ['Limon',20,29,1,9,.3],['Armut',150,57,.4,15,.1],['İncir',80,74,.8,19,.3],
 ['Ananas',120,50,.5,13,.1],['Üzüm',100,69,.7,18,.2],['Kivi',75,61,1.1,15,.5],
 ['Kavun',150,34,.8,8,.2],['Portakal',150,47,.9,12,.1],['Karpuz',200,30,.6,8,.2],
 ['Biftek',150,250,26,0,15],['Domuz eti',150,242,27,0,14],['Tavuk / ördek',150,190,28,0,8],
 ['Sosis',70,300,12,3,27],['Kızarmış et',120,280,22,10,17],['Kuzu eti',150,294,25,0,21],
 ['Sos',20,150,1,15,10],['Yengeç',100,97,19,0,1.5],['Balık',150,160,24,0,7],
 ['Kabuklu deniz ürünü',100,110,18,4,2],['Karides',100,99,24,.2,.3],['Çorba',250,65,3,9,2],
 ['Ekmek',40,265,9,49,3],['Mısır',90,96,3.4,21,1.5],['Hamburger',200,260,13,26,12],
 ['Pizza',120,266,11,33,10],['Buharda çörek',80,225,7,42,3],['Mantı',180,190,8,27,6],
 ['Makarna',180,158,6,31,1],['Erişte',180,150,5,27,2.5],['Pirinç pilavı',150,166,2.6,27,5],
 ['Turta',110,280,4,38,13],['Tofu',100,100,11,2,5],['Patlıcan',100,35,.8,9,.2],
 ['Patates',150,87,2,20,.1],['Sarımsak',5,149,6,33,.5],['Karnabahar',100,23,1.8,4,.5],
 ['Domates',100,18,.9,4,.2],['Deniz yosunu',40,43,1.7,10,.6],['Yosun',30,35,5,5,.3],
 ['Taze soğan',15,32,1.8,7,.2],['Yeşil yapraklı sebze',70,25,2,4,.4],['Zencefil',5,80,1.8,18,.8],
 ['Bamya',100,33,1.9,7,.2],['Marul',50,15,1.4,3,.2],['Balkabağı',100,26,1,6,.1],
 ['Salatalık',80,15,.7,4,.1],['Beyaz turp',50,18,.6,4,.1],['Havuç',60,41,.9,10,.2],
 ['Kuşkonmaz',80,22,2.4,4,.2],['Bambu filizi',50,27,2.6,5,.3],['Brokoli',100,35,2.4,7,.4],
 ['Kereviz sapı',50,14,.7,3,.2],['Taze otlar',5,30,3,5,.5],['Bezelye',80,84,5,16,.2],
 ['Lahana',80,25,1.3,6,.1],['Fasulye filizi',50,30,3,6,.2],['Soğan',40,40,1,9,.1],
 ['Biber',50,31,1,6,.3],['Yeşil fasulye',100,35,1.9,8,.3],['Taze fasulye',100,35,1.9,8,.3],
 ['Kral mantarı',70,33,3,6,.4],['Şitake mantarı',70,34,2,7,.5],['Enoki mantarı',70,37,2.7,8,.3],
 ['İstiridye mantarı',70,33,3,6,.4],['Kültür mantarı',70,28,3.6,5,.5],['Salata',120,25,1.3,4,.5],null]
function reviewPlate(i,items,photo){
 mealWindow('Tabak Tahmini','<img class="platePreview miniPlate" alt="Tabak" src="'+photo+'"><p>Gramlar standart porsiyondur. Aynı besin tek satırda gösterilir. Besin adını ve toplam gramı kontrol et. Yağ ve soslar eksik kalabilir.</p><form id="plateReview">'+
 items.map((x,j)=>'<div class="plateItem"><hr>'+row('<label>Besin<select name="name'+j+'">'+plateFoods.map((food,k)=>food?'<option value="'+k+'" '+(food[0]===x.product[0]?'selected':'')+'>'+esc(food[0])+'</option>':'').join('')+'</select></label>',btn('Çıkar','void 0'))+
 row(field('Gram','g'+j,x.g,num(1,5000,1)),'<div class="grow" id="itemKcal'+j+'"></div>')+'</div>').join('')+
 '<div id="calc" aria-live="polite"></div>'+submit('Öğüne Ekle')+'</form>','platePage('+i+')')
 const form=$('plateReview'),blocks=[...form.querySelectorAll('.plateItem')]
 form.onchange=update
 function update(){
  const rows=[]
  blocks.forEach((block,j)=>{
   if(!block.isConnected)return
   const name=form.elements['name'+j],g=+form.elements['g'+j].value
   const [title,,...values]=plateFoods[+name.value]
   const x={...items[j],g,product:[title,...values]}
   rows.push(x)
   $('itemKcal'+j).textContent='≈ '+round(x.product[1]*g/100)+' kcal'
  })
  const sum=total(rows)
  $('calc').innerHTML=rows.length?'<b>≈ '+round(sum[0])+' kcal</b>'+row(...macro.map((name,j)=>'<span>'+name+' '+fmt(round(sum[j+1]*10)/10)+' g</span>')):'Besin kalmadı. Yeni fotoğraf için geri dön.'
  form.querySelector('.primary').disabled=!rows.length
  return rows
 }
 blocks.forEach(block=>block.querySelector('button').onclick=()=>{block.remove();update()})
 form.oninput=update
 form.onsubmit=e=>{
  e.preventDefault()
  const rows=update()
  if(!rows.length||!form.reportValidity())return
  rows[0].photo=photo
  saveEntry(i,rows)
 }
 update()
}
// FoodSeg103 model: https://huggingface.co/magnusdtd/yolov8-foodseg103
const ortPath='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/'
const plateModel='https://huggingface.co/magnusdtd/yolov8-foodseg103/resolve/cd5730d1f55638b304a9ec249931301e069d3f88/yolov8_foodseg103.onnx'
let localSession
async function initVision(){
 if(!window.ort)await new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src=ortPath+'ort.wasm.min.js'
  tag.onload=resolve
  tag.onerror=()=>reject(Error('runtime'))
  document.head.append(tag)
 })
 ort.env.wasm.numThreads=1
 ort.env.wasm.wasmPaths=ortPath
 const res=await fetch(plateModel,{credentials:'omit',cache:'force-cache',signal:AbortSignal.timeout?.(90000)})
 if(!res.ok)throw Error('model '+res.status)
 const bytes=await res.arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
 if(hash!=='d81ba2e44c45cead8c20581f2185928fa1a33fbf0e8643fbce4bdf476df201c5')throw Error('integrity')
 return ort.InferenceSession.create(bytes,{executionProviders:['wasm']})
}
function plateItems(tensor){
 const [,channels,count]=tensor.dims,data=tensor.data
 if(channels!==140)throw Error('shape '+tensor.dims)
 const candidates=[]
 for(let j=0;j<count;j++){
  let best=0,score=0
  for(let c=0;c<104;c++){
   const value=data[(c+4)*count+j]
   if(value>score){score=value;best=c}
  }
  if(score<.3||!plateFoods[best])continue
  const w=data[2*count+j],h=data[3*count+j]
  const x=data[j]-w/2,y=data[count+j]-h/2
  candidates.push({x,y,w,h,best,score})
 }
 const kept=[]
 for(const a of candidates.sort((a,b)=>b.score-a.score)){
  if(kept.some(b=>{
   if(a.best===b.best)return true
   const intersection=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
   return intersection>.55*(a.w*a.h+b.w*b.h-intersection)
  }))continue
  kept.push(a)
  if(kept.length>=10)break
 }
 return kept.map(({best})=>{
  const [name,g,...nutrients]=plateFoods[best]
  return {product:[name,...nutrients],g,basis:'g',unit:'gram',estimated:true}
 })
}
async function scanMeal(img,current){
 const session=await (localSession??=initVision().catch(e=>{localSession=null;throw e}))
 if(!current())return []
 const size=768,n=size*size,c=document.createElement('canvas')
 c.width=c.height=size
 const ctx=c.getContext('2d')
 ctx.fillStyle='#727272';ctx.fillRect(0,0,size,size)
 const scale=size/Math.max(img.naturalWidth,img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale
 ctx.drawImage(img,(size-w)/2,(size-h)/2,w,h)
 const rgba=ctx.getImageData(0,0,size,size).data,buffer=new Float32Array(3*n)
 for(let i=0;i<n;i++)for(let channel=0;channel<3;channel++)buffer[i+n*channel]=rgba[i*4+channel]/255
 const input=new ort.Tensor('float32',buffer,[1,3,size,size])
 let result
 try{
  result=await session.run({[session.inputNames[0]]:input})
  return plateItems(result.output0)
 }finally{
  input.dispose()
  if(result)Object.values(result).forEach(t=>t.dispose())
 }
}
function platePage(i){
 mealWindow('Tabak Fotoğrafı','<p>Fotoğraf seçince analiz otomatik başlar. Görüntü cihazında kalır. İlk kullanımda model ve çalışma dosyaları indirilir.</p>'+cameraControls()+'<div id="plateBox"></div>','addFood('+i+')')
 onCapture(async(img,note,current)=>{
  const thumb=resizePhoto(img,240)
  note.textContent=''
  $('plateBox').innerHTML='<img class="platePreview" alt="Tabak" src="'+thumb+'"><p role="status" id="visionState"></p>'+btn('Besini Kendim Seçeyim','foodList('+i+')','soft')
  const status=$('visionState')
  async function run(){
   status.textContent=localSession?'Tabak inceleniyor…':'Cihazda analiz hazırlanıyor. İlk açılış biraz sürebilir…'
   try{
    const items=await scanMeal(img,current)
    if(!current())return
    if(items.length)reviewPlate(i,items,thumb)
    else status.textContent='Yiyecek ayırt edilemedi. Tabağı iyi ışıkta biraz daha yakından çek.'
   }catch(err){
    if(!current())return
    console.warn('Yerel analiz',err.message)
    status.textContent='Analiz başlatılamadı. Bağlantını kontrol et veya güncel bir tarayıcı kullan.'
    const retry=document.createElement('button')
    retry.textContent='Tekrar Dene'
    retry.onclick=run
    status.append(retry)
   }
  }
  await run()
 })
}
