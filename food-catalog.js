// Sıra kayıtların parçası. Yeni ürünleri yalnızca sona ekle.
// Fotoğraf | ad | 100 g/ml için yaklaşık kcal, protein, karbonhidrat, yağ | örnek porsiyon | kaşık | arama
const extraFoods={},extraGroups={}
function loadExtraFoods(){
 let group
 for(const line of `#7 Fast Food ve Tost
0|Pizza Margherita|266 11 33 10|105 dilim
1|Pizza karışık|270 12 30 11|120 dilim
2|Pizza sucuklu|290 12 30 13|110 dilim
3|Pizza pepperoni|298 12 32 13|110 dilim
4|Pizza dört peynirli|295 14 29 14|105 dilim
5|Pizza sebzeli|235 10 32 7|115 dilim
6|Pizza tavuklu|248 14 29 8|120 dilim
7|Hamburger klasik|254 13 25 12|150 hamburger
8|Cheeseburger (peynirli hamburger)|303 15 26 15|170 hamburger
9|Double cheeseburger (çift köfteli hamburger)|282 19 18 15|230 hamburger
10|Çıtır tavuk burger|260 13 26 12|190 burger
11|Izgara tavuk burger|205 16 24 5|180 burger
12|Vegan burger|210 10 29 6|180 burger
13|Kaşarlı tost|300 13 33 13|130 tost
14|Sucuklu kaşarlı karışık tost|325 15 29 17|160 tost
15|Beyaz peynirli tost|250 11 32 9|130 tost
16|Hindi fümeli kaşarlı tost|260 16 28 9|150 tost
17|Ayvalık tostu|275 12 25 14|280 tost
18|Kumru sandviç|290 14 28 14|220 sandviç
19|Sosisli sandviç|290 10 23 18|140 sandviç|10|hot dog
20|Patates kızartması|312 3.4 41 15|120 porsiyon
21|Soğan halkası kızartması|332 4 37 19|20 halka
22|Tavuk nugget|296 15 16 19|20 nugget
23|Çıtır tavuk şeritleri|271 20 17 13|45 parça|10|tenders
24|Tavuk döner dürüm|210 14 23 7|230 dürüm
25|Et döner dürüm|245 14 22 11|240 dürüm
26|Tavuk tantuni dürüm|215 13 23 8|200 dürüm
27|Et tantuni dürüm|240 13 22 11|200 dürüm
28|Çiğ köfte dürüm|185 5 32 4|180 dürüm|12|çiğköfte
29|Falafel dürüm|230 8 30 9|230 dürüm
30|Yarım ekmek arası köfte|244 13 27 9|250 sandviç
31|Yarım ekmek arası tavuk döner|218 14 27 6|220 sandviç
32|Balık ekmek|205 14 23 6|250 sandviç
33|Kumpir karışık|165 5 20 7|400 porsiyon
34|Taco kıymalı|226 10 20 12|100 taco
35|Burrito tavuklu|185 11 23 5|300 dürüm
#8 Ana Yemekler
36|Lahmacun|148 6.5 21.51 3.7|150 lahmacun
37|Kıymalı pide|248 12 32 8|260 pide
38|Kaşarlı pide|275 12 32 11|250 pide
39|Kuşbaşılı pide|236 14 29 7|270 pide
40|Etli ekmek|235 12 31 7|250 porsiyon
41|Adana kebap|273 21 1 20|150 şiş
42|Urfa kebap|260 20 2 19|150 şiş
43|İskender kebap|190 11 14 10|350 porsiyon
44|Et döner (sade)|238 23 1 16|120 porsiyon
45|Tavuk döner (sade)|197 23 2 11|120 porsiyon
46|Tavuk şiş|165 26 1 6|100 şiş
47|Kuzu şiş|230 25 0 14.5|100 şiş
48|Izgara köfte|250 19 6 16.5|35 köfte
49|İnegöl köfte|245 18 4 17|30 köfte
50|Dana kavurma|285 25 0 20.5|120 porsiyon
51|Et sote|160 15 4 9|200 porsiyon|18
52|Tavuk sote|135 16 4 6|200 porsiyon|18
53|Köri soslu tavuk|175 17 5 9.5|200 porsiyon|18
54|Tavuklu pilav|175 10 23 4.8|280 porsiyon|15
55|Nohutlu pilav|165 4 28 4|200 porsiyon|15
56|Etli kuru fasulye yemeği|140 9 15 5|220 porsiyon|18
57|Nohut yemeği|148 6 19 5.3|220 porsiyon|18
58|Zeytinyağlı taze fasulye|75 2 7 4.3|200 porsiyon|18
59|Zeytinyağlı barbunya pilaki|130 5 16 5|180 porsiyon|18
60|Kıymalı ıspanak yemeği|95 6 5 5.7|200 porsiyon|18
61|Sebzeli bezelye yemeği|105 4 14 3.7|200 porsiyon|18
62|Karnıyarık|145 7 7 10|200 porsiyon
63|İmam bayıldı|110 2 9 7.3|200 porsiyon
64|Etli biber dolması|125 6 14 5|130 dolma
65|Zeytinyağlı yaprak sarma|175 3 25 7|25 sarma
66|Mantı (yoğurtlu)|170 8 24 4.7|250 porsiyon|16
67|Spagetti bolonez|154 8 20 4.7|280 porsiyon|15
68|Domates soslu makarna|145 4.5 25 3|230 porsiyon|15
69|Kremalı mantarlı makarna|205 6 25 9|250 porsiyon|15
70|Pesto soslu makarna|215 7 26 9.2|250 porsiyon|15
71|Lazanya kıymalı|165 10 16 6.8|200 dilim
72|Sushi California roll|140 5 24 2.7|30 parça
73|Sebzeli noodle|155 5 24 4.3|250 porsiyon
#9 Çorbalar ve Salatalar
74|Mercimek çorbası|65 3 9 1.9|250 kase|15
75|Ezogelin çorbası|56 2.5 8 1.6|250 kase|15
76|Tarhana çorbası|50 1.5 7 1.8|250 kase|15
77|Yayla çorbası|65 2 8 2.8|250 kase|15
78|Domates çorbası|48 1.4 6 2|250 kase|15
79|Tavuk suyu şehriye çorbası|45 3 5 1.4|250 kase|15
80|Kremalı mantar çorbası|78 2 6 5.1|250 kase|15
81|Sebze çorbası|38 1.5 5 1.3|250 kase|15
82|Çoban salata (yağsız)|22 1 4 .2|180 kase|12
83|Mevsim salata (zeytinyağlı)|65 1.4 5 4.4|180 kase|12
84|Tavuklu Sezar salata|165 11 7 10.3|300 kase|14
85|Ton balıklı salata|110 11 5 5|250 kase|14
86|Gavurdağı salatası|115 2.5 8 8|180 kase|14
87|Kısır|165 4 25 5.4|160 porsiyon|15
88|Rus salatası|185 3 14 13|120 porsiyon|18
89|Cacık|42 2.5 3.5 2|200 kase|15
90|Humus|166 8 14 9.6|100 porsiyon|15
91|Haydari|145 7 5 10.8|100 porsiyon|15
92|Mercimek köftesi|155 5 23 4.8|30 köfte
93|Etsiz çiğ köfte|180 5 32 3.6|25 sıkım|12|çiğköfte
94|Falafel|333 13 32 18|25 top
#10 Kahvaltı ve Süt Ürünleri
95|Beyaz peynir tam yağlı|289 16 2 24|30 dilim
96|Beyaz peynir az yağlı|160 19 3 8|30 dilim
97|Ezine peyniri|309 17 2 26|30 dilim
98|Taze kaşar peyniri|350 25 2 27|25 dilim
99|Eski kaşar peyniri|404 28 1 32|25 dilim
100|Tulum peyniri|360 22 2 29|30 dilim
101|Çeçil peyniri|290 25 2 20|30 porsiyon
102|Dil peyniri|294 24 2 21|30 dilim
103|Hellim peyniri|320 22 2 25|35 dilim
104|Mozzarella peyniri|280 28 3 17|25 dilim
105|Cheddar peyniri|403 23 3 33|20 dilim
106|Parmesan peyniri|431 38 4 29|20 porsiyon|5
107|Labne peyniri|210 5 5 19|20 porsiyon|15
108|Krem peynir|250 6 4 23|20 porsiyon|15
109|Yağsız lor peyniri|85 17 3 .5|50 porsiyon|15
110|Süzme yoğurt|112 6 4 8|180 kase|15
111|Yağsız yoğurt|56 5.7 7.7 .2|200 kase|15
112|Yüksek proteinli yoğurt sade|63 10 4 .8|150 kase|15
113|Manda yoğurdu|105 4 5 7.7|200 kase|15
114|Kaymak|585 3 3 62|25 porsiyon|15
115|Tereyağı|717 .9 .1 81|10 porsiyon|14
116|Yeşil zeytin|145 1 4 15|5 zeytin
117|Siyah zeytin|116 .8 6 11|4 zeytin
118|Yumurta beyazı|52 11 .7 .2|33 yumurta
119|Yumurta sarısı|322 16 3.6 27|17 yumurta
120|Sahanda yumurta|196 14 1 15|55 yumurta
121|Omlet sade|154 11 1 12|120 porsiyon
122|Peynirli omlet|204 14 2 15.5|150 porsiyon
123|Menemen|105 5 4 7.7|200 porsiyon|18
124|Sucuklu yumurta|230 14 2 18.4|150 porsiyon
125|Dana sucuk|450 22 3 39|10 dilim
126|Dana pastırma|250 30 2 13.5|10 dilim
127|Dana salam|270 12 4 23|15 dilim
128|Tavuk füme|105 19 2 2.3|25 dilim
129|Dana sosis|280 12 3 24|50 sosis
130|Tahin|595 17 21 54|30 porsiyon|15
131|Üzüm pekmezi|290 1 71 0|20 porsiyon|20
132|Çilek reçeli|250 .4 62 .1|20 porsiyon|20
133|Kakaolu fındık kreması|539 6.3 57.5 31|20 porsiyon|18
#11 Ekmek ve Hamur İşi
134|Beyaz ekmek|266 9 49 3.3|25 dilim
135|Çavdar ekmeği|259 8.5 48 3.3|30 dilim
136|Kepekli ekmek|247 13 41 3.4|25 dilim
137|Ekşi mayalı ekmek|260 9 51 1.5|35 dilim
138|Tost ekmeği|270 9 50 4|25 dilim
139|Lavaş ekmeği|285 9 56 3|65 lavaş
140|Tam buğday tortilla|295 9 48 7.5|60 tortilla
141|Ramazan pidesi|265 9 51 2.8|60 dilim
142|Simit susamlı|365 11 52 12.5|100 simit
143|Açma sade|380 8 42 20|100 açma
144|Poğaça peynirli|345 9 39 17|90 poğaça
145|Poğaça zeytinli|360 7 43 18|90 poğaça
146|Kruvasan sade|406 8 46 21|60 kruvasan
147|Su böreği|270 10 28 13|150 dilim
148|Peynirli börek|285 9 31 14|120 dilim
149|Ispanaklı börek|240 7 30 10|120 dilim
150|Patatesli börek|264 6 36 10.7|120 dilim
151|Sigara böreği|325 10 31 18|35 börek
152|Peynirli gözleme|250 10 31 10|200 gözleme
153|Patatesli gözleme|235 6 37 7|200 gözleme
154|Krep sade|224 6 28 9.7|65 krep
155|Pankek sade|227 6.4 28 9.7|50 pankek
#12 Meyveler
156|Portakal|47 .9 12 .1|150 portakal
157|Mandalina|53 .8 13 .3|90 mandalina
158|Greyfurt|42 .8 11 .1|230 greyfurt
159|Armut|57 .4 15 .1|170 armut
160|Şeftali|39 .9 9.5 .3|150 şeftali
161|Nektarin|44 1 11 .3|140 nektarin
162|Kayısı|48 1.4 11 .4|35 kayısı
163|Kiraz|63 1 16 .2|8 kiraz
164|Vişne|50 1 12 .3|5 vişne
165|Üzüm|69 .7 18 .2|5 tane
166|Karpuz|30 .6 7.6 .2|200 dilim
167|Kavun|34 .8 8 .2|180 dilim
168|Kivi|61 1.1 15 .5|75 kivi
169|Ananas|50 .5 13 .1|85 dilim
170|Mango|60 .8 15 .4|200 mango
171|Ahududu (frambuaz)|52 1.2 12 .7|4 tane
172|Böğürtlen|43 1.4 10 .5|5 tane
173|Erik|46 .7 11 .3|50 erik
174|Nar taneleri|83 1.7 19 1.2|100 porsiyon|12
175|Limon|29 1.1 9 .3|60 limon
176|Taze incir|74 .8 19 .3|50 incir
#13 Ara Öğün ve Kuruyemiş
177|Çiğ fındık|628 15 17 61|1.3 tane
178|Kaju|553 18 30 44|1.6 tane
179|Antep fıstığı içi|560 20 27 45|.6 tane
180|Yer fıstığı kavrulmuş|587 24 21 50|1 tane
181|Sarı leblebi|364 19 61 6|30 avuç
182|Kabak çekirdeği içi|559 30 11 49|25 avuç
183|Ay çekirdeği içi|584 21 20 51|25 avuç
184|Keten tohumu|534 18 29 42|15 porsiyon|10
185|Susam|573 18 23 50|10 porsiyon|9
186|Kestane közlenmiş|245 3 53 2|15 kestane
187|Hurma kuru|282 2.5 75 .4|8 hurma
188|Medjoul hurma|277 1.8 75 .2|24 hurma
189|Kuru kayısı|241 3.4 63 .5|8 kayısı
190|Kuru incir|249 3.3 64 .9|20 incir
191|Kuru üzüm|299 3.1 79 .5|30 avuç
192|Kuru erik|240 2.2 64 .4|10 erik
193|Granola fındıklı|455 10 60 19|45 porsiyon|10
194|Müsli meyveli|370 10 66 7|45 porsiyon|10
195|Mısır gevreği|357 7.5 84 .4|30 porsiyon|4
196|Pirinç patlağı|387 8 82 2.8|9 adet
197|Mısır patlağı|381 8 82 2|8 adet
198|Patlamış mısır yağsız|387 13 78 4.5|25 kase|2
199|Çubuk kraker|390 10 75 5.5|40 paket
200|Galeta|390 11 74 5.5|15 galeta
201|Yulaflı bisküvi|460 7 66 19|12 bisküvi
202|Sütlü çikolata|535 7.7 59 30|5 kare
203|Protein puding çikolatalı|76 10 6 1.3|200 kase|15
204|Protein puding vanilyalı|73 10 5 1.4|200 kase|15
205|Yulaf bar|390 7 65 11|35 bar
206|Badem ezmesi|614 21 19 56|20 porsiyon|16
#14 İçecekler
207|Ayran|36 2 3 1.8|200 bardak
208|Kefir sade|55 3.3 4.5 2.6|200 bardak
209|Kefir çilekli|72 3 10 2.2|250 şişe
210|Süt yarım yağlı|46 3.3 4.8 1.5|200 bardak
211|Süt yağsız|34 3.4 5 .1|200 bardak
212|Süt laktozsuz|47 3.2 5 1.6|200 bardak
213|Badem sütü şekersiz|15 .5 .3 1.2|200 bardak
214|Yulaf sütü|46 1 7 1.5|200 bardak
215|Soya sütü şekersiz|33 3.3 .7 1.8|200 bardak
216|Türk kahvesi sade|3 .2 .4 .1|65 fincan
217|Filtre kahve sade|1 .1 0 0|240 kupa
218|Americano|2 .2 .2 0|240 kupa
219|Latte şekersiz|54 2.9 4.3 2.8|250 bardak
220|Cappuccino|42 2.4 3.4 2.1|180 fincan
221|Çay şekersiz|1 0 .2 0|100 bardak
222|Portakal suyu|45 .7 10 .2|200 bardak
223|Elma suyu|46 .1 11 .1|200 bardak
224|Kola|42 0 10.6 0|330 kutu
225|Kola şekersiz|0 0 0 0|330 kutu
226|Limonata|42 0 10.5 0|250 bardak
227|Soğuk çay şeftalili|29 0 7.2 0|330 kutu
228|Smoothie muzlu sütlü|85 3 14 1.9|300 bardak`.split('\n')){
  if(line.startsWith('#')){
   group=Number(line.slice(1,line.indexOf(' ')))
   extraGroups[group]=line.slice(line.indexOf(' ')+1)
   continue
  }
  const [photo,name,values,unit,sp,alias='']=line.split('|')
  const [size,label]=unit.split(' ')
  const id=foods.length
  extraFoods[id]={photo:Number(photo),alias,unit:[Number(size),label],basis:group===14?'ml':'g'}
  addVariant(72,group,name,[...values.split(' ').map(Number),Number(sp||(group===14?15:10))])
 }
}
loadExtraFoods()
function foodBasis(id){return extraFoods[id]?.basis||(packs[id]&&pics[id]===6?'ml':'g')}
function usualSize(id){return extraFoods[id]?.unit[0]??packs[id]?.[0]??100}
function extraOptions(){
 return Object.entries(extraGroups).map(([key,title])=>'<option value="'+key+'">'+title+'</option>').join('')
}
function inFoodGroup(id,g){
 if(groups[id]===g)return true
 const related={10:[0,2,4,5,6,25,29,34],11:[3],12:[7,8,23,31,32],13:[1,9,10,26,27,28,33,35]}
 return related[g]?.includes(id)||(g===13&&groups[id]===6)||(g===10&&groups[id]===6&&pics[id]===5)
}
