// Öğün ekleme akışı
function entryFood(x){return x.product||foods[x.id]}
function entryImage(x){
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
 entries.push({...data,i})
 foldedMeals.delete(i)
 let ok=false
 save(()=>{ok=true;modal.close();render()})
 if(!ok)entries.pop()
}
function foodList(i,photo='',suggestions=[]){
 mealWindow(photo?'Tabaktaki Besin':'Besin Seç',
 (photo?'<img class="platePreview miniPlate" src="'+photo+'" alt="Tabak"><small>'+(suggestions.length?'Olası eşleşmeler üstte. Doğru besini ve pişirme durumunu seç.':'Fotoğraftaki besini seç.')+'</small>':'')+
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
  const rank=id=>suggestions.includes(pics[id])?suggestions.indexOf(pics[id]):!group.value&&!search.value&&[25,26,27].includes(id)?id:100+pics[id]
  ids.sort((a,b)=>rank(a)-rank(b))
  list.innerHTML=ids.map(id=>'<button data-id="'+id+'">'+thumb(id)+'<span class="grow">'+esc(foods[id][0])+'<small>'+foods[id][1]+' kcal / 100 g</small></span>›</button>').join('')||'<p>Besin bulunamadı.</p>'
  list.scrollTop=0
 }
 search.oninput=group.onchange=refresh
 list.onclick=e=>{
  const b=e.target.closest('[data-id]')
  if(!b)return
  const item={id:+b.dataset.id}
  if(photo)item.photo=resizePhoto(modal.querySelector('img'),160)
  portionPage(i,item,()=>{foodList(i,photo,suggestions);$('findFood').value=search.value;$('foodGroup').value=group.value;$('findFood').oninput()})
 }
 refresh()
}
function portionPage(i,item,back){
 const f=entryFood(item),id=item.id,pack=!!item.product,weight=pack?item.basis:'g'
 mealWindow('Miktar',row(entryImage(item),'<div class="grow">'+esc(f[0])+'<small>'+fmt(f[1])+' kcal / 100 '+weight+'</small></div>')+
 '<form id="portionForm">'+row(field('Miktar','q',100,num(.1,5000,.1)),
 '<label style="flex:1.5">Birim<select name="unit"><option value="gram">'+(weight==='ml'?'Mililitre':'Gram')+'</option>'+(pack?'':'<option value="spoon">Yemek Kaşığı</option>')+'<option value="piece">Adet</option></select></label>')+
 '<label id="oneRow" hidden>1 '+(pack?'adet':piece(id)[1])+' kaç '+weight+'?<input required disabled name="pieceWeight" type="number" min="0.1" max="5000" step="0.1" value="'+(pack?'':piece(id)[0])+'"></label><small id="conversion"></small><div id="calc" aria-live="polite"></div>'+submit('Öğüne Ekle')+'</form>','void 0')
 modal.querySelector('button').onclick=back
 const form=$('portionForm'),{q,unit,pieceWeight:w}=form.elements
 function update(){
  w.disabled=$('oneRow').hidden=unit.value!=='piece'
  $('conversion').textContent=unit.value==='spoon'?'1 silme yemek kaşığı ≈ '+fmt(spoon[id])+' g':''
  const g=portion(id,+q.value,unit.value,w.value)
  $('calc').innerHTML=q.validity.valid&&(w.disabled||w.validity.valid)?'<div>'+fmt(g)+' '+weight+' · <b>'+fmt(g*f[1]/100)+' kcal</b></div>'+row(...macro.map((name,j)=>'<span>'+name+' '+fmt(g*f[j+2]/100)+' g</span>')):'Miktarı kontrol et.'
  return g
 }
 unit.onchange=()=>{q.value=unit.value==='gram'?100:1;update()}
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
let decoder
async function readCode(img){
 if(window.BarcodeDetector){
  try{
   const results=await new BarcodeDetector().detect(img)
   const hit=results.find(x=>/^\d{8,14}$/.test(x.rawValue))
   if(hit)return hit.rawValue
  }catch{}
 }
 if(!window.ZXing)await new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'
  script.onload=resolve;script.onerror=reject;document.head.append(script)
 })
 decoder??=new window.ZXing.BrowserMultiFormatReader()
 return (await decoder.decodeFromImageElement(img)).getText()
}
function barcodePage(i){
 mealWindow('Barkod Tara','<p>Barkodu yakından, çizgilerin tamamı görünecek şekilde çek.</p>'+cameraControls()+
 '<form id="lookup">'+field('Barkod Numarası','code','','type="text" inputmode="numeric" pattern="[0-9]{8,14}" maxlength="14" placeholder="Örn. 869…"')+submit('Ürünü Bul')+'</form>'+
 '<small>Yalnızca barkod numarası <a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Food Facts</a> veritabanına gönderilir. Ürün verileri ODbL lisanslıdır.</small>'+btn('Etiketten Gir','labelPage('+i+')'),'addFood('+i+')')
 const form=$('lookup'),note=$('cameraNote'),code=form.elements.code
 onCapture(async(img,note,current)=>{
  try{
   const result=await readCode(img)
   if(!current())return
   if(!/^\d{8,14}$/.test(result))throw Error()
   code.value=result;form.requestSubmit()
  }catch{if(current())note.textContent='Barkod okunamadı. Numarayı yazabilir veya tekrar çekebilirsin.'}
 })
 let request=0
 form.onsubmit=async e=>{
  e.preventDefault()
  const id=code.value,seq=++request
  note.textContent='Ürün aranıyor…'
  const controller=new AbortController(),clock=setTimeout(()=>controller.abort(),12000)
  try{
   const res=await fetch('https://world.openfoodfacts.org/api/v2/product/'+id+'.json?fields=product_name,product_name_tr,nutriments,product_quantity_unit',{signal:controller.signal,credentials:'omit'})
   if(!res.ok&&res.status!==404)throw Error()
   const data=res.ok?await res.json():{}
   if(seq!==request||!form.isConnected||!modal.open)return
   labelPage(i,data.product,id)
  }catch{if(seq===request)note.textContent='Bağlantı kurulamadı. Tekrar dene veya etiketten gir.'}
  finally{clearTimeout(clock)}
 }
}
function productData(p){
 const n=p?.nutriments||{}
 return [p?.product_name_tr||p?.product_name||'',...['energy-kcal','proteins','carbohydrates','fat'].map(k=>{
  const v=n[k+'_100g']
  return v!==''&&v!=null&&Number.isFinite(+v)&&+v>=0?round(+v*100)/100:''
 })]
}
function labelPage(i,p,barcode=''){
 const [name,k,pr,c,f]=productData(p)
 const amount=(title,key,v,max=100)=>field(title,key,v,num(0,max,.01))
 mealWindow('Ürün Etiketi','<p>'+(p?'Ürün bilgilerini ambalajla karşılaştır ve eksikleri tamamla.':barcode?'Ürün bulunamadı. Etiketteki değerleri girebilirsin.':'Ambalajdaki besin değerlerini gir.')+'</p><form id="productForm">'+
 field('Ürün Adı','foodName',name,'type="text" maxlength="180" pattern=".*\\S.*"')+
 '<label>Değerler<select name="basis"><option value="g">100 g için</option><option value="ml" '+(p?.product_quantity_unit==='ml'?'selected':'')+'>100 ml için</option></select></label>'+
 row(amount('Kalori (kcal)','k',k,1000),amount('Protein (g)','pr',pr))+row(amount('Karbonhidrat (g)','c',c),amount('Yağ (g)','f',f))+submit('Miktarı Seç')+'</form>','barcodePage('+i+')')
 $('productForm').onsubmit=e=>{
  e.preventDefault()
  const x=Object.fromEntries(new FormData(e.target))
  portionPage(i,{product:[x.foodName.trim(),+x.k,+x.pr,+x.c,+x.f],basis:x.basis,barcode},()=>labelPage(i,{product_name:x.foodName,product_quantity_unit:x.basis,nutriments:{'energy-kcal_100g':x.k,proteins_100g:x.pr,carbohydrates_100g:x.c,fat_100g:x.f}},barcode))
 }
}
const visualFoods='boiled eggs|rolled oats|feta cheese|whole wheat bread|olives|yogurt|milk|banana|apple|almonds|walnuts|chicken breast|white rice|bulgur|pasta|beef steak|salmon|lentils|chickpeas|tomatoes|cucumber|potatoes|olive oil|avocado|broccoli|smoked turkey slices|protein bar|whey powder|peanut butter|cottage cheese|canned tuna|strawberries|blueberries|chia seeds|honey|dark chocolate|chicken thigh|chicken drumstick|chicken wings|roast turkey|ground beef|lamb chops|sea bass|anchovies|trout|shrimp|tuna steak|sardines|red lentils|white beans|kidney beans|black eyed peas|green peas|mung beans|brown rice|basmati rice|whole wheat pasta|orzo|quinoa|couscous|spinach|carrot|zucchini|eggplant|cauliflower|red bell pepper|mushrooms|onions|green beans|cabbage|corn|lettuce'.split('|')
let classifier
async function loadClassifier(){
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
 env.allowLocalModels=false
 env.backends.onnx.wasm.numThreads=1
 return pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{dtype:'q8',device:'wasm'})
}
function platePage(i){
 mealWindow('Tabak Fotoğrafı','<p>Besini seçip miktarını doğrula. Fotoğrafın küçük bir kopyası bu tarayıcıda saklanır.</p>'+cameraControls()+'<div id="plateBox"></div>','addFood('+i+')')
 onCapture((img,note)=>{
  const photo=resizePhoto(img,640)
  note.textContent=''
  $('plateBox').innerHTML='<img id="mealPhotoPreview" class="platePreview" alt="Seçilen tabak" src="'+photo+'"><button class="primary" id="guess">Besin Önerilerini Getir</button><small id="guessNote">İsteğe bağlı · İlk kullanımda büyük bir model indirilir. Fotoğraf cihazda analiz edilir. Porsiyonu sen belirlersin.</small><button id="skipGuess" class="soft">Kendim Seçeyim</button>'
  const guess=$('guess'),status=$('guessNote')
  $('skipGuess').onclick=()=>foodList(i,photo)
  guess.onclick=async()=>{
   guess.disabled=true
   status.textContent='Model hazırlanıyor. İlk kullanım birkaç dakika sürebilir.'
   try{
    const predict=await (classifier??=loadClassifier())
    if(!guess.isConnected||!modal.open)return
    status.textContent='Fotoğraf inceleniyor…'
    const output=await predict(photo,visualFoods)
    if(guess.isConnected&&modal.open)foodList(i,photo,output.slice(0,4).map(x=>visualFoods.indexOf(x.label)))
   }catch{
    classifier=null;guess.disabled=false
    status.textContent='Öneri alınamadı. Besini kendin seçerek devam edebilirsin.'
   }
  }
 })
}
