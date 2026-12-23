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
 option('▥','Barkod Tara','Ambalajlı ürünleri bul','barcodePage('+i+')'))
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
 '<select aria-label="Besin grubu" id="foodGroup"><option value="">Tüm Besinler</option>'+extraOptions()+'<option value="6">Paketli Ürünler</option><option value="1">Et ve Tavuk</option><option value="2">Balık ve Deniz Ürünleri</option><option value="3">Baklagiller</option><option value="4">Tahıl, Makarna ve Pilav</option><option value="5">Sebzeler</option><option value="0">Diğer Besinler</option></select><div id="results"></div>','addFood('+i+')')
 const search=$('findFood'),group=$('foodGroup'),list=$('results')
 function refresh(){
  const terms=normalizeFood(search.value).split(/\s+/)
  const ids=foods.map((_,id)=>id).filter(id=>{
   if(group.value!==''&&!inFoodGroup(id,+group.value))return false
   let n=normalizeFood(foods[id][0]+' '+(extraFoods[id]?.alias||''))
   if(groups[id]===7)n+=' fastfood fast food'
   if(n.includes('burger'))n+=' hamburger'
   n+=' '+n.replaceAll(' ','')
   if(n.includes('(haslanmis)'))n+=' pismis'
   if(n.includes('(kuru)'))n+=' cig'
   if(packs[id]&&pics[id]===5)n+=' meyveli'
   if(groups[id]===2)n+=' balik'
   return terms.every(t=>n.includes(t))
  })
  const rank=id=>!group.value&&!search.value&&[25,26,27].includes(id)?id:100+pics[id]
  ids.sort((a,b)=>rank(a)-rank(b))
  list.innerHTML=ids.map(id=>'<button data-id="'+id+'">'+thumb(id)+'<span class="grow">'+esc(foods[id][0])+'<small>'+foods[id][1]+' kcal / 100 '+foodBasis(id)+'</small></span>›</button>').join('')||'<p>Besin bulunamadı.</p>'
  list.scrollTop=0
 }
 search.oninput=group.onchange=refresh
 list.onclick=e=>{
  const b=e.target.closest('[data-id]')
  if(!b)return
  const id=+b.dataset.id,item={id}
  item.basis=foodBasis(id)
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
 const f=entryFood(item),id=item.id,pack=!!item.product,weight=item.basis||'g'
 mealWindow('Miktar',row(entryImage(item),'<div class="grow">'+esc(f[0])+'<small>'+fmt(f[1])+' kcal / 100 '+weight+'</small></div>')+
 (extraFoods[id]?'<small>Yaklaşık değerler · 1 '+piece(id)[1]+' ≈ '+fmt(usualSize(id))+' '+weight+'</small>':'')+
 '<form id="portionForm">'+(pack?portionShortcuts(item):'')+row(field(pack?'Tüketilen':'Miktar','q',pack?(item.net||item.serving||''):usualSize(id),num(.01,5000,.01)),
 '<label style="flex:1.5">Birim<select name="unit"><option value="gram">'+(weight==='ml'?'Mililitre':'Gram')+'</option><option value="spoon">Yemek Kaşığı</option><option value="piece">'+(extraFoods[id]?'Adet · '+piece(id)[1]:'Adet')+'</option></select></label>')+
 '<label id="oneRow" hidden>1 '+(pack?'adet':piece(id)[1])+' kaç '+weight+'?<input required disabled name="pieceWeight" type="number" min="0.1" max="5000" step="0.1" value="'+(pack?'':piece(id)[0])+'"></label>'+
 (pack?'<label id="spoonRow" hidden>1 yemek kaşığı kaç '+weight+'?<input required disabled name="spoonWeight" type="number" min="0.1" max="5000" step="0.1" value="'+(weight==='ml'?15:'')+'"></label>':'')+
 '<small id="conversion"></small><div id="calc" aria-live="polite"></div>'+submit('Öğüne Ekle')+'</form>','void 0')
 modal.querySelector('button').onclick=back
 const form=$('portionForm'),{q,unit,pieceWeight:w}=form.elements
 function update(){
  const customSpoon=pack&&unit.value==='spoon'
  const spoonWeight=form.elements.spoonWeight
  if(pack)spoonWeight.disabled=document.getElementById('spoonRow').hidden=!customSpoon
  w.disabled=$('oneRow').hidden=unit.value!=='piece'
  form.querySelectorAll('[data-grams]').forEach(button=>button.setAttribute('aria-pressed',String(unit.value==='gram'&&+q.value===+button.dataset.grams)))
  $('conversion').textContent=!pack&&unit.value==='spoon'?'1 silme yemek kaşığı ≈ '+fmt(spoon[id])+' '+weight:''
  if(customSpoon&&!spoonWeight.validity.valid){
   document.getElementById('calc').textContent='Bir kaşığın karşılığını gir.'
   return
  }
  const g=customSpoon?Number((q.value*spoonWeight.value).toFixed(2)):portion(id,+q.value,unit.value,w.value)
  $('calc').innerHTML=q.validity.valid&&(w.disabled||w.validity.valid)?'<div>'+fmt(g)+' '+weight+' · <b>'+fmt(g*f[1]/100)+' kcal</b></div>'+row(...macro.map((name,j)=>'<span>'+name+' '+fmt(g*f[j+2]/100)+' g</span>')):'Miktarı kontrol et.'
  return g
 }
 form.querySelectorAll('[data-grams]').forEach(button=>button.onclick=()=>{unit.value='gram';q.value=button.dataset.grams;update()})
 unit.onchange=()=>{q.value=unit.value==='gram'?(pack?item.net||item.serving||'':usualSize(id)):1;update()}
 form.oninput=update
 form.onsubmit=e=>{e.preventDefault();saveEntry(i,{...item,q:q.value,unit:unit.value,label:pack?'adet':piece(id)[1],g:update()})}
 update()
}
function cameraControls(){
 return '<div class="row"><label class="snap">Barkodu Çek<input id="snap" type="file" accept="image/*" capture="environment"></label><label class="snap">Galeriden Seç<input id="upload" type="file" accept="image/*"></label></div><p id="cameraNote" role="status"></p>'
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
