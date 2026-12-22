const $=id=>document.getElementById(id);
const APP_VERSION='3.1.0';
let storageAvailable=true;
const defaultState={level:'Начинающий',xp:0,completed:[],lang:'ru',games:0,favorites:[],review:[],attempts:0,correctAnswers:0,totalAnswers:0,read:[],corrections:[],editorQueue:[],reviewedWords:[],textSize:'normal',lessonDrafts:{},dailyDays:[],studyDays:[],reviewSchedule:{},wordSets:[],activity:{},dailyGoal:5,wordStats:{},dialectPreference:'both',studyLanguage:'krc',latinHints:false,rootsCompleted:[],rootsIntroDismissed:false};
// Keep the existing key and legacy JSON format; recovery uses a separate checkpoint.
const PROGRESS_KEY='alan-progress', PROGRESS_CHECKPOINT='alan-progress-last-good-v31';
let state, lastProgressRaw=null, progressRecovered=false, progressConflict=false;
function decodeStoredProgress(raw){if(raw===null||raw==='')return {};const value=JSON.parse(raw);if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid progress');return value}
try{lastProgressRaw=localStorage.getItem(PROGRESS_KEY);state={...defaultState,...decodeStoredProgress(lastProgressRaw)}}
catch{storageAvailable=false;try{const checkpoint=localStorage.getItem(PROGRESS_CHECKPOINT);if(!checkpoint)throw Error('No checkpoint');state={...defaultState,...decodeStoredProgress(checkpoint)};progressRecovered=true}catch{state={...defaultState}}}

function dayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function dayNumber(key){const [y,m,d]=key.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/86400000)}
function cleanDays(raw){return Array.isArray(raw)?[...new Set(raw.filter(x=>typeof x==='string'&&/^20\d\d-\d\d-\d\d$/.test(x)&&Number.isFinite(dayNumber(x))&&new Date(dayNumber(x)*86400000).toISOString().slice(0,10)===x))].sort().slice(-36600):[]}
state.dailyDays=cleanDays(state.dailyDays);
function refreshProgressUI(){$('xp').textContent='✦ '+state.xp+' XP';const box=$('storage-notice');if(box){box.hidden=storageAvailable&&!progressRecovered;const message=$('storage-message');if(message)message.textContent=progressConflict?ui('Прогресс изменён в другой вкладке. Скачай текущий прогресс перед перезагрузкой.','İlerleme başka sekmede değişti. Yenilemeden önce ilerlemeyi indir.','Progress changed in another tab. Download your progress before reloading.'):progressRecovered?ui('Восстановлена последняя локальная копия. Скачай прогресс.','Son yerel yedek geri yüklendi. İlerlemeyi indir.','Recovered the last local backup. Download your progress.'):ui('Не удалось сохранить данные на устройстве.','Veriler cihaza kaydedilemedi.','Could not save data on this device.')}}
function save(){try{
 const current=localStorage.getItem(PROGRESS_KEY);
 // Do not silently overwrite a different tab's newer progress.
 if(current!==lastProgressRaw){progressConflict=true;throw Error('Progress changed in another tab')}
 const next=JSON.stringify(state);
 if(current){let readable=true;try{decodeStoredProgress(current)}catch{readable=false}
 if(!readable){localStorage.setItem('alan-progress-unreadable-v31',current)}
 else if(!progressRecovered){try{localStorage.setItem(PROGRESS_CHECKPOINT,current)}catch{}}
 }
 localStorage.setItem(PROGRESS_KEY,next);lastProgressRaw=next;storageAvailable=true;progressRecovered=false;progressConflict=false;
 }catch{storageAvailable=false}refreshProgressUI()}
const nav=[['home','⌂','Главная','Баш бет'],['language','А','Язык','Тил'],['dictionary','▤','Словарь','Сёзлюк'],['translator','⇄','Переводчик','Тилмач'],['history','◷','История','Тарых'],['culture','◇','Культура','Маданият'],['epic','✧','Эпос','Эпос'],['games','▦','Игры','Оюнла'],['daily','☀','Практика дня','Практика дня'],['review','↻','Повторение','Повторение'],['phrases','◌','Разговорник','Разговорник'],['heroes','✷','Герои народа','Герои народа'],['progress','✦','Прогресс','Прогресс'],['install','↓','Установка','Установка'],['news','◉','Связь и новости','Связь и новости'],['about','ⓘ','О приложении','Проект']];
const data=[['салам','привет'],['тау','гора'],['суу','вода'],['кюн','солнце'],['тил','язык'],['бала','ребёнок'],['къол','рука'],['бал','мёд'],['кёл','озеро'],['ахшы','хороший'],['ата','отец'],['ана','мать'],['юй','дом'],['ётмек','хлеб'],['сют','молоко'],['китап','книга'],['ат','лошадь'],['ит','собака'],['чыпчыкъ','птица'],['кёз','глаз'],['баш','голова'],['аякъ','нога'],['бир','один'],['эки','два'],['юч','три'],['тёрт','четыре'],['беш','пять'],['он','десять'],['бюгюн','сегодня'],['тамбла','завтра'],['кече','ночь'],['джол','дорога'],['акъ','белый'],['къара','чёрный'],['къызыл','красный'],['сары','жёлтый'],['узун','длинный'],['къысха','короткий'],['мен','я'],['сен','ты'],['биз','мы'],['сиз','вы'],['ол','он / она'],['ала','они'],['таула','горы'],['балала','дети'],['китапла','книги'],['юйле','дома'],['таугъа','к горе'],['юйге','к дому'],['тауда','в горах / на горе'],['юйде','дома / в доме'],['мени','меня'],['сени','тебя'],['гырджын','хлеб'],['къуш','орёл / коршун']];
const courseLevels=['Начинающий','Средний','Продвинутый'];
const lessons=[
{title:'Первые слова',desc:'Приветствие и простые слова',words:[0,4,5,9],level:0,theory:'Начни с четырёх слов. Читай их целиком, не заменяя къ обычной к.'},
{title:'Горы и природа',desc:'Минги-Тау и окружающий мир',words:[1,2,3,8],level:0,theory:'Обрати внимание на у и ю, о и ё: эти различия важны для чтения.'},
{title:'Семья и повседневность',desc:'Базовая лексика',words:[10,11,6,7],level:0,theory:'Запоминай слова парами: ата и ана. Къ в слове къол записывается двумя буквами.'},
{title:'В доме',desc:'Предметы и еда',words:[12,13,14,15,54],level:0,theory:'Ётмек и гырджын — варианты слова «хлеб». Запоминай оба варианта.'},
{title:'Животные',desc:'Животные и птицы',words:[16,17,18,55],level:0,theory:'Сравни ат и ит. Чыпчыкъ — птица, а къуш — орёл или коршун (по уточнению носителя).'},
{title:'Части тела',desc:'Основные названия',words:[6,19,20,21],level:0,theory:'Сопоставляй каждое слово с его значением и проверяй написание.'},
{title:'Счёт',desc:'Числа от одного до пяти и десять',words:[22,23,24,25,26,27],level:0,theory:'Произнеси числа по порядку, затем выучи их вразброс.'},
{title:'Время и путь',desc:'Повседневные ориентиры',words:[28,29,30,31],level:1,theory:'Слово джол может встречаться в варианте жол. В упражнениях допускаются оба написания.'},
{title:'Цвета и признаки',desc:'Прилагательные',words:[32,33,34,35,36,37],level:1,theory:'Учись описывать предметы. Здесь тренируем отдельные прилагательные, не готовые предложения.'},
{title:'Личные местоимения',desc:'Я, ты, мы, вы',words:[38,39,40,41,42,43],level:1,theory:'Карачаево-балкарское ол может обозначать человека или предмет без различия рода. Местоимение третьего лица во множественном числе — ала («они»).'},
{title:'Множественное число',desc:'От одного предмета к нескольким',words:[44,45,46,47],level:1,theory:'В этих примерах множественное число образуется с помощью -ла или -ле: тау → таула, юй → юйле. Форму окончания выбирают с учётом гармонии гласных.'},
{title:'Куда? Где?',desc:'Формы места и направления',words:[48,49,50,51],level:2,theory:'В этих примерах окончания -гъа/-ге выражают направление, -да/-де — место. Сравни: таугъа — к горе, тауда — на горе.'},
{title:'Местоимения в контексте',desc:'Формы мен и сен',words:[52,53,38,39],level:2,theory:'Сравни исходные формы мен и сен и формы мени и сени. Смысл зависит от роли слова в предложении.'},
{title:'Повторение форм',desc:'Множественное число, место и направление',words:[44,47,48,49,50,51],level:2,theory:'Вспомни формы слова тау: таула — горы, таугъа — к горе, тауда — на горе. Сравни формы юй.'}
];
const categories=['Общение','Природа','Природа','Природа','Общение','Люди','Части тела','Еда','Природа','Признаки','Люди','Люди','Дом','Еда','Еда','Общение','Животные','Животные','Животные','Части тела','Части тела','Части тела','Числа','Числа','Числа','Числа','Числа','Числа','Время','Время','Время','Природа','Признаки','Признаки','Признаки','Признаки','Признаки','Признаки','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Грамматика','Еда','Животные'];
for(const [title,cat,level,theory,entries] of extraGroups){let words=[];for(const entry of entries.split(';')){words.push(data.length);data.push(entry.split('|'));categories.push(cat)}lessons.push({title,desc:cat,level,theory,words})}
// Editorial review (first 150 entries, 2026-12-21). Preserve IDs for progress and drafts.
const legacyData=data.map(w=>[...w]);
const reviewedCorrections=[
 [9,['ахшы','хороший'],['иги','хороший']],
 [15,['китап','книга'],['китаб','книга']],
 [100,['агъач','дерево / лес'],['агъач','дерево / древесина / деревянный предмет']],
 [700,['чегет','горный лес'],['чегет','лес / горный лес']]
];
for(const [id,before,after] of reviewedCorrections){
 if(JSON.stringify(data[id])!==JSON.stringify(before))throw new Error('Review ID mismatch: '+id);
 data[id]=[...after];
}
// Extra entry, appended after the reviewed legacy lexicon. Never renumber existing IDs.
const TULPAR_ID=legacyData.length;
data.push(['тулпар','храбрый человек / сильный человек / крепкий человек / силач']);
categories.push('Сохраняем наследие');
const wordNotes={
 4:['В начальном курсе используется значение «язык» как средство общения. Другие значения требуют отдельной проверки.','Başlangıç kursunda iletişim aracı olarak “dil” anlamı kullanılır. Diğer anlamlar ayrıca incelenmelidir.','The starter course uses “language” in the sense of communication. Other meanings require separate review.'],
 6:['Русское «рука» может означать кисть или всю руку. В курсе используется подсказка hand / el; точные границы значения требуют проверки.','Rusça “рука” hem eli hem kolu ifade edebilir. Kursta el karşılığı kullanılır; anlamın kapsamı henüz incelenmelidir.','The Russian gloss “рука” may mean hand or arm. The course uses “hand”; the exact scope needs review.'],
 21:['Русское «нога» может означать стопу или всю ногу. В курсе используется подсказка leg / bacak; точные границы значения требуют проверки.','Rusça “нога” hem ayağı hem bacağı ifade edebilir. Kursta bacak karşılığı kullanılır; anlamın kapsamı henüz incelenmelidir.','The Russian gloss “нога” may mean foot or leg. The course uses “leg”; the exact scope needs review.'],
 [TULPAR_ID]:['Уважительное обращение старших к сыновьям, внукам и племянникам, которым выражают гордость за младших. Значение предоставлено пользователем; независимая словарная сверка ещё не проведена.','Büyüklerin oğullarına, torunlarına ve yeğenlerine gurur ve saygıyla hitap etmesi. Anlam kullanıcı tarafından sağlandı; bağımsız sözlük kontrolü henüz yapılmadı.','A respectful form of address used by elders for sons, grandsons and nephews, expressing pride in the younger generation. Meaning supplied by the user; independent dictionary review is pending.']
};
const allCategories=[...new Set(categories)].sort((a,b)=>a.localeCompare(b,'ru'));
const variants={'джол':['жол'],'секзан':['сексен'],'джангур':['жауун'],'къарнаш':['къарындаш'],'сют баш':['къаймакъ'],'бышлакъ':['бишлакъ'],'джау':['май'],'чабакъ':['балыкъ'],'уа':['хау'],'къарт ата':['уллу ата','аппа'],'къарт ана':['уллу ана','амма'],'къарнашла':['къарындашла']};
// Verified in Современный карачаево-балкарский язык (КБИГИ, Нальчик, 2016), ч. I, с. 9, 11.
const legacyVariants=JSON.parse(JSON.stringify(variants));
variants['джол'].push('зол');
variants['юч']=['юц'];
variants['джаз']=['жаз'];
variants['ачы']=['ацы'];
// Former headwords remain accepted to protect existing learning and regional usage.
variants['иги']=['ахшы'];
variants['китаб']=['китап'];
const dialectLabels={
 'зол':'ц/з-диалект','юц':'ц/з-диалект','ацы':'ц/з-диалект','жаз':'региональный вариант',
 'джангур':'карачаевский вариант','жауун':'балкарский вариант',
 'къарнаш':'карачаевский вариант','къарындаш':'балкарский вариант',
 'сексен':'словарная форма','секзан':'вариант по уточнению носителя',
 'сют баш':'литературная форма','къаймакъ':'региональный вариант',
 'бышлакъ':'карачаевский вариант','бишлакъ':'балкарский вариант',
 'уллу ата':'словарный вариант','аппа':'словарный вариант','уллу ана':'словарный вариант','амма':'словарный вариант','май':'другой словарный вариант','балыкъ':'другой словарный вариант'
};
function forms(w){return [w,...(variants[w]||[])]}
// The preference is a display order, never a restriction on acceptable answers.
const DIALECT_MODES=['both','karachay','balkar'];
state.dialectPreference=DIALECT_MODES.includes(state.dialectPreference)?state.dialectPreference:'both';
function preferredForms(values){
 const list=[...new Set(values)],wanted=state.dialectPreference==='karachay'?'карачаевский вариант':state.dialectPreference==='balkar'?'балкарский вариант':'';
 return wanted?list.sort((a,b)=>Number(dialectLabels[b]===wanted)-Number(dialectLabels[a]===wanted)):list;
}
function formText(w){return preferredForms(forms(w)).join(' / ')}
function dialectSettings(){
 const choices=[['both','Оба диалекта'],['karachay','Карачаевский'],['balkar','Балкарский']];
 return '<section class="card dialect17"><h3>Язык обучения</h3><label for="study-language">Выбор языка</label><select class="search study-language" id="study-language"><option value="krc" selected>Карачаево-балкарский</option></select><h3 class="dialect-heading">Предпочтительный диалект</h3><div class="filterrow" role="group" aria-label="Предпочтительный диалект">'+choices.map(([id,label])=>'<button class="level '+(id===state.dialectPreference?'active':'')+'" aria-pressed="'+(id===state.dialectPreference)+'" onclick="setDialectPreference(\''+id+'\')">'+label+'</button>').join('')+'</div><p class="sub">Выбор диалекта влияет на порядок известных форм. В упражнениях принимаются правильные ответы обоих диалектов, если они есть в словаре. Диалектные данные ещё уточняются.</p><button class="secondary" onclick="practiceDialectVariants()">Потренировать варианты</button><details><summary>Известные диалектные и словарные варианты</summary><div class="dialect17-list">'+Object.keys(variants).map(w=>'<div class="wordrow"><div>'+formHTML(w)+'</div><span>'+escape(data.find(x=>x[0]===w)?.[1]||'')+'</span></div>').join('')+'</div></details></section>'
}
function practiceDialectVariants(){
 const ids=Object.keys(variants).map(w=>data.findIndex(x=>x[0]===w)).filter(i=>i>=0);
 if(!ids.length)return;
 const questions=shuffle(ids).map(i=>({q:data[i][1],correct:data[i][0],choices:[],allowed:matchingForms(data[i][1]),typed:true,reverse:true,wordIndex:i,context:categories[i]}));
 quiz={type:'practice',title:'Варианты языка',pos:0,correct:0,questions,missed:[],answered:false};quizView();window.scrollTo(0,0)
}
function setDialectPreference(value){if(!DIALECT_MODES.includes(value))return;state.dialectPreference=value;save();render()}

function formHTML(w){return preferredForms(forms(w)).map(x=>'<span class="dialect-form"><b>'+escape(x)+'</b>' +latinHTML(x)+(dialectLabels[x]?'<small>'+escape(dialectLabels[x])+'</small>':'')+'</span>').join('')}

for(const key of ['favorites','review','read','completed','corrections','editorQueue','reviewedWords'])if(!Array.isArray(state[key]))state[key]=[];
for(const [key,max] of Object.entries({favorites:data.length,review:data.length,completed:lessons.length,reviewedWords:data.length}))state[key]=[...new Set(state[key].filter(i=>Number.isInteger(i)&&i>=0&&i<max))];
for(const key of ['xp','games','attempts','correctAnswers','totalAnswers'])if(!Number.isSafeInteger(state[key])||state[key]<0||state[key]>1000000000)state[key]=0;
state.correctAnswers=Math.min(state.correctAnswers,state.totalAnswers);if(!courseLevels.includes(state.level))state.level=defaultState.level;if(!['ru','kb','tr','en'].includes(state.lang))state.lang='ru';state.studyLanguage='krc';state.latinHints=state.latinHints===true;if(!['normal','large'].includes(state.textSize))state.textSize='normal';
const alphabet=['А','Б','В','Г','Гъ','Д','Дж','Е','Ё','Ж','З','И','Й','К','Къ','Л','М','Н','Нг','О','П','Р','С','Т','У','Ф','Х','Ц','Ч','Ш','Щ','Ъ','Ы','Э','Ю','Я'];
const sources='<details class="course-source"><summary>Источники и проверка курса</summary><p>Учебная структура и упражнения составлены специально для проекта. Лексика и правила требуют редакторской проверки носителем; варианты произношения пока не озвучены.</p><p><a class="source" href="https://bezengi.ru/ru/node/338" target="_blank" rel="noopener noreferrer">Карачаево-балкарский словарный материал</a></p><p><a class="source" href="https://cdn-1.aki.kg/st_bilimlib/5/92b23ba59d5fd6ec93d9eaf001fad6e7304ace29.pdf#page=120" target="_blank" rel="noopener noreferrer">Справочный материал об алфавите</a></p><p><a class="source" href="https://www.gramota.net/article/phil20160640/pdf" target="_blank" rel="noopener noreferrer">Е. А. и С. М. Лепшоковы — исследование местоимений</a></p><p><a class="source" href="https://minlang.iling-ran.ru/en/node/185" target="_blank" rel="noopener noreferrer">Институт языкознания РАН — описание языка</a></p><p><a class="source" href="https://www.kbigi.ru/?page_id=7919" target="_blank" rel="noopener noreferrer">Академический словарь (2024)</a></p><p><a class="source" href="https://karachai.ucoz.ru/publ/m/obshhie_1/znakomstvo/28-1-0-2042" target="_blank" rel="noopener noreferrer">А. К. Аппоев: разговорник, знакомство</a></p><p><a class="source" href="https://www.kbncran.ru/wp-content/uploads/2020/11/Makh-9.pdf#page=3" target="_blank" rel="noopener noreferrer">Карачаевские и балкарские регионализмы (2020)</a></p><p><a class="source" href="https://elbrusoid.org/upload/iblock/d1c/1le80bm3xjmi9srsqs5prtxkon04dc4o.pdf#page=49" target="_blank" rel="noopener noreferrer">Русско-карачаево-балкарский словарь: брат</a></p><p><a class="source" href="https://karachay.com/words/seksen/" target="_blank" rel="noopener noreferrer">Словарная форма числительного восемьдесят</a></p><p><a class="source" href="https://karachay.com/banks/clothing/" target="_blank" rel="noopener noreferrer">Справочная лексика: одежда</a> · <a class="source" href="https://karachay.com/banks/animals/" target="_blank" rel="noopener noreferrer">животные</a> · <a class="source" href="https://karachay.com/banks/family/" target="_blank" rel="noopener noreferrer">семья</a></p><p><a class="source" href="https://karachai.ucoz.ru/publ/m/obshhie_1/slova_i_vyrazhenija/28-1-0-2139" target="_blank" rel="noopener noreferrer">Справочный разговорник: слова и выражения</a></p><p><a class="source" href="https://karachay.com/banks/pronouns/" target="_blank" rel="noopener noreferrer">Справочник местоимений</a> · <a class="source" href="https://karachay.com/banks/directions/" target="_blank" rel="noopener noreferrer">ориентиры</a> · <a class="source" href="https://karachay.com/banks/time-words/" target="_blank" rel="noopener noreferrer">время</a> · <a class="source" href="https://karachay.com/banks/kitchen-tableware/" target="_blank" rel="noopener noreferrer">бытовая лексика</a></p><p><a class="source" href="https://kbsu.ru/wp-content/uploads/2024/03/23_alikaev_unatlokov.pdf#page=17" target="_blank" rel="noopener noreferrer">Кавказология (2024): сют баш</a></p><p><a class="source" href="https://www.kbigi.ru/fmedia/Вестник-233.pdf#page=73" target="_blank" rel="noopener noreferrer">Вестник ИГИ КБНЦ РАН: варианты слова сыр</a></p><p><a class="source" href="https://speak.tatar/ru/dict/rus-krc/maslo/" target="_blank" rel="noopener noreferrer">Словарь: масло</a> · <a class="source" href="https://www.mtss.ru/?page=kb-r-t" target="_blank" rel="noopener noreferrer">Словарь: рыба</a></p><p>Новые темы v0.7: <a class="source" href="https://karachay.com/banks/common-verbs/" target="_blank" rel="noopener noreferrer">глаголы</a> · <a class="source" href="https://karachay.com/banks/nature/" target="_blank" rel="noopener noreferrer">природа</a> · <a class="source" href="https://karachay.com/banks/plants/" target="_blank" rel="noopener noreferrer">растения</a> · <a class="source" href="https://karachay.com/banks/learning-science/" target="_blank" rel="noopener noreferrer">учёба</a> · <a class="source" href="https://karachay.com/banks/horse/" target="_blank" rel="noopener noreferrer">коневодство</a> · <a class="source" href="https://karachay.com/banks/village-market/" target="_blank" rel="noopener noreferrer">село и быт</a>. Учебные сочетания составлены для приложения; все новые записи требуют вычитки.</p><p>Грамматика: <a class="source" href="https://langworld-db.iling-ran.ru/ru/doculect/karachay_balkar" target="_blank" rel="noopener noreferrer">База «Языки мира», ИЯз РАН</a> · <a class="source" href="https://elbrusoid.org/upload/iblock/796/796f38b87b90f0b630c06bc1c49aea4e.pdf" target="_blank" rel="noopener noreferrer">Спряжение глагола в карачаево-балкарском языке</a>. Дополнительная лексика: <a class="source" href="https://www.mtss.ru/?page=kb-r-t" target="_blank" rel="noopener noreferrer">русско-карачаево-балкарско-татарский словарь</a>.</p><p>v0.9: <a class="source" href="https://www.kbigi.ru/fmedia/Вестник-237-2.pdf#page=72" target="_blank" rel="noopener noreferrer">Вестник КБИГИ: термины родства</a> · <a class="source" href="https://karachay.com/banks/place-postpositions/" target="_blank" rel="noopener noreferrer">послелоги</a> · <a class="source" href="https://karachay.com/banks/herding/" target="_blank" rel="noopener noreferrer">скотоводство</a> · <a class="source" href="https://museumkchr.ru/news/639-ornamentalnoe-iskusstvo-gorskih-narodov.html" target="_blank" rel="noopener noreferrer">музейный материал о кийизах</a>. Учебные формы по-прежнему нуждаются в проверке.</p><p>v0.10: <a class="source" href="https://minlang.iling-ran.ru/en/node/425" target="_blank" rel="noopener noreferrer">ИЯз РАН: грамматика</a> · <a class="source" href="https://karachay.com/banks/food/" target="_blank" rel="noopener noreferrer">еда</a> · <a class="source" href="https://karachay.com/banks/birds/" target="_blank" rel="noopener noreferrer">птицы</a> · <a class="source" href="https://karachay.com/banks/colors/" target="_blank" rel="noopener noreferrer">цвета</a> · <a class="source" href="https://cdn-1.aki.kg/st_bilimlib/5/92b23ba59d5fd6ec93d9eaf001fad6e7304ace29.pdf#page=183" target="_blank" rel="noopener noreferrer">словарный справочник</a>. Сочетания составлены для курса.</p><p>Разные значения одного написания: <a class="source" href="https://dergipark.org.tr/tr/download/article-file/288346#page=4" target="_blank" rel="noopener noreferrer">Т. С. Гелястанова, исследование лексики (кёк)</a> · <a class="source" href="https://ural-altai.at.ispras.ru/userfiles/files/magazine/ua2017_26.pdf#page=180" target="_blank" rel="noopener noreferrer">исследование лексики (къара)</a>. Остальные совпадения требуют вычитки.</p></details>';
const articles=historyExtended,culture=cultureExtended,epic=epicExtended;
state.lessonDrafts=cleanDrafts(state.lessonDrafts);
state.read=[...new Set(state.read.filter(i=>Number.isInteger(i)&&i>=0&&i<articles.length))];
let quiz=null, game=null;
function label(n){return state.lang==='kb'?n[3]:n[2]}
// Keep legacy route IDs; navigation selects the parent section of nested pages.
const primaryRoutes=[
 ['language','А','Курс','Курс'],['dictionary','▤','Словарь','Сёзлюк'],
 ['games','▦','Игры','Оюнла'],['heritage','◇','Наследие','Мирас'],
 ['profile','◉','Профиль','Профиль']
];
const routeGroups={language:['language','roots','plan','daily','review','trainer','practice15','phrases'],dictionary:['dictionary','translator','sets'],games:['games'],heritage:['heritage','history','culture','epic','heroes'],profile:['profile','progress','install','news','about','more']};
function sectionFor(r){return Object.keys(routeGroups).find(k=>routeGroups[k].includes(r))||null}
function navHtml(items){return items.map(n=>'<a class="navlink '+(sectionFor(route())===n[0]?'active':'')+'" '+(route()===n[0]?'aria-current="page"':'')+' href="#'+n[0]+'" onclick="if(route()===\''+n[0]+'\')render()"><span class="navicon" aria-hidden="true">'+n[1]+'</span><span>'+translateUI(label(n))+'</span></a>').join('')}
function route(){return location.hash.slice(1).split('/')[0]||'home'}
function escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const t=(ru,kb)=>state.lang==='kb'?kb:ru;
function heading(title,sub){return '<h1 class="page-title">'+contentHTML(title)+'</h1><p class="sub">'+contentHTML(sub)+'</p>'}
function tile(id,icon,title,desc){return '<a class="card tile" href="#'+id+'"><span class="symbol" aria-hidden="true">'+icon+'</span><div><h3>'+title+'</h3>'+(desc?'<p>'+desc+'</p>':'')+'</div></a>'}
const note='<div class="note">Черновик для проверки носителем языка. Переводы и диалектные различия ещё уточняются.</div>';
const mobileRoutes=primaryRoutes.map(n=>n[0]);
function render(){applyTextSize();const view=$('view');if(!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)view.animate?.([{opacity:0.65,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:210,easing:'cubic-bezier(.22,.65,.3,1)'});const r=route();$('nav').innerHTML=navHtml(primaryRoutes);$('bottom').innerHTML=navHtml(primaryRoutes);$('crumb').textContent=translateUI(r==='more'?'Профиль':label([...primaryRoutes,...nav].find(n=>n[0]===r)||nav[0]));$('lang').textContent=UI_CODES[state.lang]||'RU';refreshProgressUI();window.scrollTo(0,0);if(r==='home')home();else if(r==='language')language();else if(r==='plan')planView();else if(r==='sets')setsView();else if(r==='trainer')trainerView();else if(r==='practice15')practice15View();else if(r==='dictionary')dictionary();else if(r==='translator')translator();else if(r==='history')historyView();else if(r==='culture')collection('Культура','Традиции и культурное наследие',culture);else if(r==='epic')collection('Эпос','Нартские сказания и народная память',epic);else if(r==='phrases')phrases();else if(r==='heroes')heroes();else if(r==='heritage')heritageHub();else if(r==='profile'||r==='more')profileHub();else if(r==='games')games();else if(r==='daily')dailyView();else if(r==='review')smartReviewView();else if(r==='progress')progress();else if(r==='install')installView();else if(r==='news')newsView();else if(r==='about')aboutView();else if(r==='roots')rootsView();else home()}
function home(){
 const done=state.completed.length,st=streakStats(),pending=recentDraftId();
 $('view').innerHTML='<section class="hero hero14 home31-hero"><div class="herotext"><h1>'+ui('Открой свои корни','Köklerini keşfet','Discover your roots')+'</h1><p>'+ui('Карачаево-балкарский язык, история и культура.','Karaçay-Balkar dili, tarihi ve kültürü.','Karachay-Balkar language, history and culture.')+'</p><a class="primary home31-course" href="#language">'+ui('Курс карачаево-балкарского языка','Karaçay-Balkar dili kursu','Karachay-Balkar language course')+'</a>'+(pending!==null?'<p class="home31-pending">'+ui('Продолжить урок','Derse devam et','Resume lesson')+' · '+translateUI(draftLabel(pending))+'</p>':'')+'</div><img class="hero-guide" src="characters/azamat.webp" alt="" width="300" height="420" fetchpriority="high"></section>'+ 
 '<div class="grid home31-grid">'+
 tile('dictionary','▤',ui('Словарь','Sözlük','Dictionary'),ui('Слова и переводчик','Kelimeler ve çeviri','Words and translator'))+
 tile('games','▦',ui('Игры','Oyunlar','Games'),ui('Практика в мини-играх','Mini oyunlarla alıştırma','Practise with mini-games'))+
 tile('heritage','◇',ui('Наследие','Miras','Heritage'),ui('История, культура, герои, эпос','Tarih, kültür, şahsiyetler, destanlar','History, culture, figures, epics'))+
 tile('profile','◉',ui('Профиль','Profil','Profile'),ui('Прогресс и настройки','İlerleme ve ayarlar','Progress and settings'))+'</div>'+
 '<section class="card home31-status"><h2>'+ui('Твой прогресс','İlerlemen','Your progress')+'</h2><div class="home-metrics"><div class="metric"><span>'+ui('Серия занятий','Çalışma serisi','Study streak')+'</span><strong>'+st.current+' '+ui('дн.','gün','days')+'</strong></div><div class="metric"><span>'+ui('Пройдено уроков','Tamamlanan dersler','Lessons completed')+'</span><strong>'+done+' / '+lessons.length+'</strong></div><div class="metric"><span>'+ui('К повторению','Tekrar edilecek','To review')+'</span><strong>'+dueWords().length+'</strong></div></div></section>';
}
function heritageHub(){
 $('view').innerHTML=heading(ui('Наследие','Miras','Heritage'),ui('История, культура и люди.','Tarih, kültür ve insanlar.','History, culture and people.'))+
 guideBanner('ismail',ui('Исмаил','İsmail','Ismail'),ui('Выбери тему, чтобы познакомиться с наследием.','Mirası keşfetmek için bir konu seç.','Choose a topic to explore your heritage.'))+
 '<div class="grid home31-grid">'+tile('history','◷',ui('История','Tarih','History'),ui('Статьи и источники','Makaleler ve kaynaklar','Articles and sources'))+tile('culture','◇',ui('Культура','Kültür','Culture'),ui('Традиции и наследие','Gelenekler ve miras','Traditions and heritage'))+tile('heroes','✷',ui('Герои народа','Önemli şahsiyetler','Notable figures'),ui('Личности и биографии','Şahsiyetler ve biyografiler','People and biographies'))+tile('epic','✧',ui('Эпос','Destanlar','Epics'),ui('Нартские сказания','Nart destanları','Nart tales'))+'</div>'+rootShortcut();
}
function profileHub(){
 $('view').innerHTML=heading(ui('Профиль','Profil','Profile'),ui('Локальные данные и настройки приложения.','Yerel veriler ve uygulama ayarları.','Local data and app settings.'))+
 '<div class="grid home31-grid">'+tile('progress','✦',ui('Мой прогресс','İlerlemem','My progress'),ui('Статистика, достижения и резервная копия','İstatistikler, başarılar ve yedekleme','Statistics, achievements and backup'))+tile('install','↓',ui('Установка','Kurulum','Install'),ui('Добавить приложение на телефон','Uygulamayı telefona ekle','Add the app to your phone'))+tile('news','◉',ui('Связь и новости','Haberler ve geri bildirim','News and feedback'),'')+tile('about','ⓘ',ui('О приложении','Uygulama hakkında','About the app'),'')+'</div>'+interfaceSettings()+dialectSettings()+textSettings();
}
function courseShortcuts(){
 return '<div class="grid course31-links">'+tile('roots','◇',ui('Мои корни','Köklerim','My roots'),ui('11 вводных занятий RU / TR / EN','11 başlangıç dersi RU / TR / EN','11 starter lessons RU / TR / EN'))+tile('plan','◎',ui('Мой маршрут','Rotam','My plan'),'')+tile('daily','☀',ui('Практика дня','Günün alıştırması','Daily practice'),'')+tile('review','↻',ui('Повторение','Tekrar','Review'),'')+tile('trainer','▤',ui('Тренажёр слов','Kelime alıştırmaları','Word trainer'),'')+tile('phrases','◌',ui('Разговорник','Konuşma kılavuzu','Phrasebook'),'')+tile('practice15','◌',ui('Разговорная практика','Konuşma alıştırması','Conversation practice'),'')+'</div>';
}

function dailyWordIndex(key=dayKey()){return (((dayNumber(key)*307)%legacyData.length)+legacyData.length)%legacyData.length}
function dailyPool(key=dayKey()){
 const first=dailyWordIndex(key), result=[first];
 for(let k=1;result.length<5;k++){const i=(first+k*191)%legacyData.length;if(!result.includes(i))result.push(i)}
 return result
}
function dailyCardHTML(key=dayKey()){
 const i=dailyWordIndex(key),w=data[i],marked=state.favorites.includes(i),done=state.dailyDays.includes(key);
 return '<div class="daily-card card"><div class="daily-word"><span class="sub daily-caption">Слово дня</span><strong>'+formHTML(w[0])+'</strong><p>'+escape(rootGloss(i))+(state.lang==='en'||state.lang==='tr'?(INTERNATIONAL_GLOSSES.has(i)?(' <small class="gloss-draft">'+ui('Черновик','Taslak','Draft')+'</small>'):' <small lang="ru">(RU)</small>'):'')+'</p><small>'+escape(translateUI(categories[i]))+'</small></div><button class="favorite '+(marked?'marked':'')+'" aria-label="'+(marked?'Удалить слово дня из избранного':'Добавить слово дня в избранное')+'" aria-pressed="'+marked+'" onclick="favoriteDaily('+i+',this)">'+(marked?'★':'☆')+'</button><div class="daily-action"><div><b>'+(done?'Практика на сегодня завершена':'5 вопросов на сегодня')+'</b><p>'+(done?'Можно продолжить обычные уроки.':'Короткое занятие на основе словаря.')+'</p></div>'+(route()==='daily'?'':'<a class="primary" href="#daily">'+(done?'Посмотреть':'Начать')+'</a>')+'</div></div>'
}
function dailyHomeHTML(){return '<div class="sectionhead"><h2>Практика дня</h2><a class="sub" href="#daily">Подробнее</a></div>'+dailyCardHTML()}
function favoriteDaily(i,button){
 if(!data[i])return;
 state.favorites=state.favorites.includes(i)?state.favorites.filter(x=>x!==i):[...state.favorites,i];save();
 const marked=state.favorites.includes(i);if(button){button.textContent=marked?'★':'☆';button.classList.toggle('marked',marked);button.setAttribute('aria-pressed',String(marked));button.setAttribute('aria-label',marked?'Удалить слово дня из избранного':'Добавить слово дня в избранное')}
 // The home quick action count must remain consistent.
 if(route()==='home')home();else if(route()==='daily')dailyView();
}
function dailyView(){
 const key=dayKey(),done=state.dailyDays.includes(key);
 $('view').innerHTML=heading('Практика дня','Небольшое занятие в удобном темпе.')+streakHTML()+dailyCardHTML(key)+'<div class="card daily-task"><h3>Задание</h3><p>Пять вопросов на основе существующего словаря. Каждый день — новый набор.</p><div class="actionline">'+(done?'<span class="daily-complete">✓ Задание выполнено</span><a class="secondary" href="#language">К урокам</a>':'<button class="primary" onclick="startDaily()">Начать задание</button>')+'<a class="secondary" href="#progress">Мои достижения</a></div></div>'+achievementHTML()
}
function startDaily(){
 const key=dayKey();if(state.dailyDays.includes(key)){dailyView();return}
 quiz={type:'daily',day:key,title:'Практика дня',pos:0,correct:0,questions:makeQuestions(dailyPool(key)),missed:[],answered:false};quizView()
}
function achievementHTML(){
 const metrics=[
 ['Первые шаги','Пройти первый урок',state.completed.length,1],
 ['Знаток языка','Пройти 10 уроков',state.completed.length,10],
 ['Исследователь','Пройти 50 уроков',state.completed.length,50],
 ['Практик','Дать 50 правильных ответов',state.correctAnswers,50],
 ['Любитель игр','Завершить 5 игр',state.games,5],
 ['Первое задание','Завершить практику дня',state.dailyDays.length,1],
 ['7 дней практики','Завершить практику в 7 разных дней',state.dailyDays.length,7]
 ];
 const count=metrics.filter(x=>x[2]>=x[3]).length;
 return '<div class="sectionhead"><h2>Достижения</h2><span class="sub">'+count+' из '+metrics.length+'</span></div><div class="achievement-grid">'+metrics.map(([title,desc,n,target])=>'<article class="card achievement '+(n>=target?'earned':'')+'"><span class="achievement-icon" aria-hidden="true">'+(n>=target?'✓':'◇')+'</span><div><h3>'+title+'</h3><p>'+desc+'</p><div class="bar" role="progressbar" aria-label="'+title+'" aria-valuemin="0" aria-valuemax="'+target+'" aria-valuenow="'+Math.min(n,target)+'"><span style="width:'+Math.min(100,n/target*100)+'%"></span></div><small>'+(n>=target?'Получено':Math.min(n,target)+' / '+target)+'</small></div></article>').join('')+'</div>'
}

function openDictionarySearch(q){dictionaryQuery=String(q).trim();dictionaryFilter='Все';dictionaryPage=0;if(route()==='dictionary')dictionary();else location.hash='dictionary'}
function openFavorites(){dictionaryQuery='';dictionaryFilter='Избранное';dictionaryPage=0;if(route()==='dictionary')dictionary();else location.hash='dictionary'}
let lessonQuery='',lessonStatus='Все',lessonPage=0;const LESSON_PAGE_SIZE=15;const lessonSearchIndex=lessons.map(l=>russianKey(l.title+' '+l.desc));
function language(){let idx=Math.max(0,courseLevels.indexOf(state.level));let list=lessons.map((l,i)=>({...l,i})).filter(l=>l.level===idx),done=list.filter(l=>state.completed.includes(l.i)).length;$('view').innerHTML=heading('Изучение языка','Выбери уровень и учись в своём темпе.')+(state.lang==='en'||state.lang==='tr'?'<p class="note">'+ui('Основной курс использует русский язык перевода.','Ana kurs Rusça anlamları kullanır. Başlangıç için Köklerim bölümünü seç.','The main course uses Russian meanings. Choose My roots for the localized starter course.')+'</p>':'')+'<section class="card course31-start"><h2>'+ui('Продолжить обучение','Öğrenmeye devam et','Continue learning')+'</h2><p class="sub">'+(nextLessonIndex()<0?ui('Курс завершён','Kurs tamamlandı','Course complete'):contentHTML(lessons[nextLessonIndex()].title))+'</p><button class="primary" onclick="continueCourse()">'+ui('К следующему уроку','Sonraki derse git','Go to next lesson')+'</button></section>'+courseShortcuts()+'<details class="card course31-settings"><summary>'+ui('Настройки курса','Kurs ayarları','Course settings')+'</summary>'+interfaceSettings()+dialectSettings()+'</details>'+note+'<div class="levels">'+courseLevels.map((x,i)=>'<button class="level '+(idx===i?'active':'')+'" onclick="level(courseLevels['+i+'])">'+x+'</button>').join('')+'</div><div class="card course-progress"><div><h3>'+courseLevels[idx]+'</h3><p>'+done+' из '+list.length+' уроков пройдено</p></div><div class="bar"><span style="width:'+done/list.length*100+'%"></span></div></div><div class="quick-actions"><button class="secondary" onclick="alphabetView()">Алфавит</button><button class="secondary" onclick="grammarView()">Грамматика</button></div>'+guidedStudyHTML()+'<div class="sectionhead"><h2>Уроки</h2></div><input class="search" id="lesson-search" aria-label="Поиск уроков" placeholder="Найди тему урока" value="'+escape(lessonQuery)+'"><div class="filterrow">'+['Все','Не пройдены','Пройдены','Начатые'].map((x,i)=>'<button class="level '+(lessonStatus===x?'active':'')+'" onclick="filterLessons('+i+')">'+x+'</button>').join('')+'</div><p class="sub" id="lesson-count"></p><div class="list" id="lesson-results"></div>'+sources;$('lesson-search').addEventListener('input',()=>{lessonQuery=$('lesson-search').value;lessonPage=0;lessonResults()});lessonResults()}
const GUIDED_STUDY=[['Общение','Общение и семья','İletişim ve aile','Communication and family',['Общение','Люди']],['Природа','Мир вокруг','Çevremiz','The world around us',['Природа','Животные']],['Еда','Повседневная жизнь','Günlük yaşam','Everyday life',['Еда','Дом']]];
function guidedStudyHTML(){return '<div class="sectionhead"><h2>'+ui('Тематические занятия','Tematik alıştırmalar','Themed sessions')+'</h2></div><div class="guided-study">'+GUIDED_STUDY.map((r,i)=>'<button class="card guided-study-card" onclick="startGuidedStudy('+i+')"><strong>'+ui(r[1],r[2],r[3])+'</strong><span>'+ui('10 вопросов · знакомые слова','10 soru · bilinen kelimeler','10 questions · familiar words')+'</span></button>').join('')+'</div><p class="sub">'+ui('Используем существующий словарь; переводы в заданиях пока на русском.','Mevcut sözlüğü kullanır; alıştırmalarda çeviriler şimdilik Rusçadır.','Uses the existing dictionary; exercise translations are currently in Russian.')+'</p>'}
function startGuidedStudy(i){const r=GUIDED_STUDY[i];if(!r)return;startPractice(data.map((w,j)=>j).filter(j=>r[4].includes(categories[j])),ui(r[1],r[2],r[3]))}
function filterLessons(i){lessonStatus=['Все','Не пройдены','Пройдены','Начатые'][i];lessonPage=0;language()}
function lessonResults(){let idx=Math.max(0,courseLevels.indexOf(state.level)),q=normalAnswer(lessonQuery);let list=lessons.map((l,i)=>({...l,i})).filter(l=>l.level===idx&&(lessonStatus==='Все'||(lessonStatus==='Начатые'?!!draftFor(l.i):(lessonStatus==='Пройдены')===state.completed.includes(l.i)))&&q.split(' ').every(t=>(lessonSearchIndex[l.i]+' '+russianKey(contentText(l.title)+' '+contentText(l.desc))).includes(russianKey(t))));let pages=Math.max(1,Math.ceil(list.length/LESSON_PAGE_SIZE));lessonPage=Math.max(0,Math.min(lessonPage,pages-1));$('lesson-count').textContent='Найдено: '+list.length;$('lesson-results').innerHTML=list.length?list.slice(lessonPage*LESSON_PAGE_SIZE,(lessonPage+1)*LESSON_PAGE_SIZE).map(l=>'<div class="card lesson"><div class="number">'+(state.completed.includes(l.i)?'✓':'А')+'</div><div class="details"><h3>'+contentHTML(l.title)+'</h3><p>'+contentHTML(l.desc)+' · '+l.words.length+' слов и форм'+(draftFor(l.i)?' · '+draftLabel(l.i):'')+'</p></div><button class="primary" onclick="previewLesson('+l.i+')">'+(draftFor(l.i)?'Продолжить':state.completed.includes(l.i)?'Повторить':'Начать')+'</button></div>').join('')+(pages>1?pager('turnLesson',lessonPage,pages):''):'<div class="card"><p>Уроков по этим условиям нет.</p><button class="secondary" onclick="clearLessonFilters()">Сбросить фильтры</button></div>'}
function pager(fn,page,total){return '<div class="page-controls"><button class="secondary" onclick="'+fn+'(-1)" '+(page===0?'disabled':'')+'>Назад</button><span>Страница '+(page+1)+' из '+total+'</span><button class="secondary" onclick="'+fn+'(1)" '+(page+1>=total?'disabled':'')+'>Дальше</button></div>'}
function turnLesson(delta){lessonPage+=delta;lessonResults();$('lesson-count').scrollIntoView?.({block:'start'})}
function clearLessonFilters(){lessonQuery='';lessonStatus='Все';lessonPage=0;language()}
function level(v){lessonPage=0;lessonQuery='';lessonStatus='Все';state.level=v;save();language()}
function alphabetView(){ $('view').innerHTML=heading('Алфавит','Нажми на букву, чтобы посмотреть пример.')+note+'<div class="card"><div class="alphabet-grid">'+alphabet.map((x,i)=>'<button class="letter alphabet-btn" onclick="alphabetSelect('+i+')">'+x+'</button>').join('')+'</div><div class="alphabet-example" id="alphabet-example" aria-live="polite">Выбери букву</div><p>В курсе региональные формы одного слова объединены; оба варианта подходят в заданиях с вводом ответа.</p><p>Гъ, дж, къ, нг записываются сочетаниями букв. В балкарских вариантах написания может использоваться ж вместо дж. Мягкий знак (ь) в основной сетке не показан: по уточнению носителя, он используется в русских заимствованиях. Формальный состав алфавита ещё проверяем.</p></div><div class="actionline"><button class="secondary" onclick="language()">К курсу</button></div>'+sources}
function alphabetSelect(i){const x=alphabet[i],w=data.find(w=>w[0].startsWith(x.toLowerCase()));$('alphabet-example').innerHTML='<strong>'+escape(x)+'</strong><span>'+(w?escape(w[0])+' — '+escape(w[1]):'Пример пока не добавлен')+'</span>';document.querySelectorAll('.alphabet-btn').forEach((el,j)=>el.classList.toggle('selected',j===i))}
function grammarView(){$('view').innerHTML=heading('Грамматика','Правила с примерами и упражнениями на отдельные темы.')+note+'<div class="grid heritage-grid">'+grammarModules.map((m,i)=>'<article class="card"><h3>'+contentHTML(m.title)+'</h3><p>'+contentHTML(m.desc)+'</p><button class="secondary" onclick="grammarModule('+i+')">Изучить</button></article>').join('')+'</div><div class="actionline"><button class="secondary" onclick="language()">К курсу</button></div>'+sources}
function grammarModule(i){const m=grammarModules[i];$('view').innerHTML=heading(m.title,m.desc)+note+'<div class="card"><p>'+contentHTML(m.explanation)+'</p><div class="sectionhead"><h3>Примеры</h3></div>'+m.questions.map(q=>'<div class="wordrow"><b>'+escape(q[1])+'</b><span>'+contentHTML(q[0])+'</span></div>').join('')+'</div><div class="actionline"><button class="primary" onclick="startGrammar('+i+')">Проверить себя</button><button class="secondary" onclick="grammarView()">К темам</button></div>'}
function startGrammar(i){let m=grammarModules[i];quiz={type:'grammar',title:m.title,module:i,pos:0,correct:0,missed:[],answered:false,questions:m.questions.map(([q,correct,...rest])=>({q,correct,choices:shuffle([correct,...rest.slice(0,3)]),explanation:rest[3]}))};quizView()}
let dictionaryFilter='Все',dictionaryQuery='',dictionaryPage=0;
const PAGE_SIZE=40;
const NEW_LEXICON_START=1388;
let readingScope='new',readingPos=0;
function reviewIndices(){return data.map((w,i)=>i).filter(i=>(readingScope!=='new'||i>=NEW_LEXICON_START)&&(readingScope!=='remaining'||!state.reviewedWords.includes(i)))}
function openWordReview(){readingScope='new';readingPos=0;wordReviewView();window.scrollTo(0,0)}
function setReadingScope(value){readingScope=value;readingPos=0;wordReviewView()}
function wordReviewView(){
 const ids=reviewIndices();readingPos=Math.max(0,Math.min(readingPos,ids.length-1));let i=ids[readingPos],w=data[i],checked=state.reviewedWords.filter(n=>n>=NEW_LEXICON_START).length;
 $('view').innerHTML=heading('Вычитка словаря','Локальная проверка слов, вариантов и переводов.')+'<div class="note">Отметка означает, что запись просмотрена на этом устройстве. Она не публикует и не изменяет официальный словарь. Новые записи всё ещё являются рабочей лексикой.</div><div class="card"><h3>Новые записи: '+checked+' из '+(data.length-NEW_LEXICON_START)+' просмотрено</h3><div class="bar"><span style="width:'+checked/(data.length-NEW_LEXICON_START)*100+'%"></span></div><label for="reading-scope">Набор записей</label><select class="search" id="reading-scope" onchange="setReadingScope(this.value)"><option value="new">Новые записи v0.10</option><option value="remaining">Все непросмотренные</option><option value="all">Весь словарь</option></select></div>'+(!w?'<div class="card"><p>Все записи этого набора просмотрены.</p></div>':'<div class="card"><p class="sub">Запись '+(readingPos+1)+' из '+ids.length+' · '+escape(categories[i])+'</p><div class="quizword word-review-heading">'+escape(formText(w[0]))+'</div><p class="word-review-translation">'+escape(w[1])+'</p><p class="sub">'+(state.reviewedWords.includes(i)?'Просмотрено':'Ещё не просмотрено')+(state.corrections.some(c=>c.index===i)?' · Есть замечание':'')+'</p><div class="actionline"><button class="primary" onclick="markReviewed('+i+',true)">Отметить и дальше</button><button class="secondary" onclick="correctionForm('+i+',true)">Предложить исправление</button>'+(state.reviewedWords.includes(i)?'<button class="secondary" onclick="markReviewed('+i+',false)">Снять отметку</button>':'')+'</div><div class="page-controls"><button class="secondary" onclick="turnReview(-1)" '+(readingPos===0?'disabled':'')+'>Назад</button><button class="secondary" onclick="turnReview(1)" '+(readingPos>=ids.length-1?'disabled':'')+'>Пропустить</button></div></div>')+'<div class="actionline"><button class="secondary" onclick="exportReviewReport()">Скачать отчёт вычитки</button><button class="secondary" onclick="correctionsView()">Мои замечания</button><button class="secondary" onclick="dictionary()">К словарю</button></div>'+sources;
 $('reading-scope').value=readingScope
}
function turnReview(delta){readingPos+=delta;wordReviewView()}
function markReviewed(i,checked){if(!data[i])return;let exists=state.reviewedWords.includes(i);if(checked&&!exists)state.reviewedWords.push(i);if(!checked)state.reviewedWords=state.reviewedWords.filter(n=>n!==i);if(checked&&readingScope!=='remaining')readingPos++;save();wordReviewView()}
function exportReviewReport(){let report={version:APP_VERSION,reviewed:state.reviewedWords.filter(i=>data[i]).map(i=>({index:i,word:data[i][0],translation:data[i][1]})),corrections:state.corrections};const b=new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='alan-halk-review.json';a.click();URL.revokeObjectURL(a.href)}

// International interface. Content identifiers, grading and Russian source data are unchanged.
const UI_LANGS=['ru','tr','en','kb'];
const UI_CODES={ru:'RU',tr:'TR',en:'EN',kb:'КБ'};
const UI_NAMES={ru:'Русский',tr:'Türkçe',en:'English',kb:'Къарачай-малкъар (бета)'};
function ui(ru,tr,en){return state.lang==='tr'?tr:state.lang==='en'?en:ru}
const UI_STRINGS=Object.fromEntries(`
Сохраняем наследие|Mirası koruyoruz|Preserving heritage
Тематические занятия|Tematik dersler|Topic-based practice
Историческая библиотека|Tarih kütüphanesi|History library
Название, событие, источник|Başlık, olay, kaynak|Title, event, source
Поиск по истории|Tarihte ara|Search history
Только непрочитанные|Yalnızca okunmamışlar|Unread only
Добавить слово дня в избранное|Günün kelimesini favorilere ekle|Add word of the day to favorites
Удалить слово дня из избранного|Günün kelimesini favorilerden çıkar|Remove word of the day from favorites
Где ты?|Neredesin?|Where are you?
Приветствие|Selamlaşma|Greeting
Что это?|Bu nedir?|What is this?
История, культура и языки|Tarih, kültür ve diller|History, culture and languages
Личный маршрут и практика фраз|Kişisel öğrenme yolu ve ifade alıştırmaları|Personal learning path and phrase practice
Например, какую функцию улучшить|Örneğin, hangi özellik geliştirilmeli|For example, which feature to improve
Расстояние не отменяет корни|Mesafeler köklerini yok etmez|Distance does not erase your roots
Связь и новости проекта|Proje haberleri ve geri bildirim|Project news and feedback
Учёба с героями|Karakterlerle öğren|Learn with characters
Выбери тему|Bir konu seç|Choose a topic
Закрепи слова|Kelimeleri pekiştir|Reinforce vocabulary
Собирай фразы|İfadeler oluştur|Build phrases
Учись по своему списку|Kendi listenle öğren|Learn with your own list
Цель дня|Günlük hedef|Daily goal
Например, Слова на каждый день|Örneğin, günlük kelimeler|For example, Everyday words
Главная|Ana sayfa|Home
Курс|Kurs|Course
Наследие|Miras|Heritage
Профиль|Profil|Profile
Язык|Dil|Language
Словарь|Sözlük|Dictionary
Переводчик|Çeviri|Translator
Перевод|Çeviri|Translate
История|Tarih|History
Культура|Kültür|Culture
Эпос|Destanlar|Epics
Игры|Oyunlar|Games
Мини-игры|Mini oyunlar|Mini-games
Практика дня|Günün alıştırması|Daily practice
Повторение|Tekrar|Review
Разговорник|Konuşma kılavuzu|Phrasebook
Герои народа|Önemli şahsiyetler|Notable figures
Прогресс|İlerleme|Progress
Мой прогресс|İlerlemem|My progress
Установка|Kurulum|Install
Связь и новости|Haberler ve geri bildirim|News and feedback
О приложении|Uygulama hakkında|About the app
Тренажёр слов|Kelime alıştırmaları|Word trainer
Все разделы|Tüm bölümler|All sections
Ещё|Diğer|More
Мои корни|Köklerim|My roots
Язык · наследие · культура|Dil · miras · kültür|Language · heritage · culture
К содержанию|İçeriğe geç|Skip to content
Версия 3.1.0 · бета|Sürüm 3.1.0 · beta|Version 3.1.0 · beta
Без регистрации · локальный прогресс|Kayıt gerekmez · ilerleme cihazda saklanır|No account · progress stored on device
О проекте и конфиденциальности|Proje ve gizlilik|Project and privacy
Основное меню|Ana menü|Main menu
Быстрая навигация|Hızlı gezinme|Quick navigation
Переключить язык интерфейса|Arayüz dilini seç|Choose interface language
Закрыть|Kapat|Close
Открой свои|Köklerini|Discover your
корни|keşfet|roots
Карачаево-балкарский язык, история и культура.|Karaçay-Malkar dili, tarihi ve kültürü.|Karachay-Balkar language, history and culture.
Начать обучение|Öğrenmeye başla|Start learning
Продолжить обучение|Öğrenmeye devam et|Continue learning
Продолжить урок|Derse devam et|Resume lesson
Серия занятий|Çalışma serisi|Study streak
К повторению|Tekrar edilecek|Due for review
Пройдено уроков|Tamamlanan dersler|Lessons completed
Все уроки|Tüm dersler|All lessons
Все уроки пройдены|Tüm dersler tamamlandı|All lessons completed
Курс завершён|Kurs tamamlandı|Course completed
Продолжить|Devam et|Continue
Найти слово или перевод|Kelime veya çeviri bul|Find a word or translation
тау или гора|tau veya тау|tau or тау
Найти|Bul|Find
Избранное|Favoriler|Favorites
Учись с героями|Kahramanlarla öğren|Learn with characters
Азамат|Azamat|Azamat
Исмаил|İsmail|Ismail
Фатима|Fatima|Fatima
Мурат|Murat|Murat
Уроки языка|Dil dersleri|Language lessons
История и наследие|Tarih ve miras|History and heritage
Повторение слов|Kelime tekrarı|Vocabulary review
Открой для себя|Keşfet|Discover
Уроки и грамматика|Dersler ve dil bilgisi|Lessons and grammar
Слова и выражения|Kelimeler ve ifadeler|Words and phrases
Статьи и источники|Makaleler ve kaynaklar|Articles and sources
Традиции и наследие|Gelenekler ve miras|Traditions and heritage
Нартские сказания|Nart destanları|Nart sagas
Личности и наследие|Şahsiyetler ve miras|People and heritage
Диалоги и практика|Diyaloglar ve alıştırma|Dialogues and practice
Установить на телефон|Telefona yükle|Install on phone
Изучение языка|Dil öğrenimi|Language learning
Выбери уровень и учись в своём темпе.|Seviyeni seç ve kendi hızında öğren.|Choose a level and learn at your own pace.
Язык обучения|Öğrenilen dil|Language being studied
Выбор языка|Dil seçimi|Choose language
Карачаево-балкарский|Karaçay-Malkar Türkçesi|Karachay-Balkar
Предпочтительный диалект|Tercih edilen lehçe|Preferred dialect
Оба диалекта|Her iki lehçe|Both dialects
Карачаевский|Karaçay|Karachay
Балкарский|Malkar|Balkar
Оба варианта|Her iki biçim|Both variants
Не указано|Belirtilmedi|Not specified
Выбор диалекта влияет на порядок известных форм. В упражнениях принимаются правильные ответы обоих диалектов, если они есть в словаре. Диалектные данные ещё уточняются.|Lehçe tercihi bilinen biçimlerin sırasını değiştirir. Sözlükteki her iki lehçenin doğru cevapları kabul edilir. Lehçe verileri inceleniyor.|The dialect preference changes the order of known forms. Correct answers from both dialects are accepted when listed in the dictionary. Dialect data is still under review.
Потренировать варианты|Lehçeleri çalış|Practice variants
Известные диалектные и словарные варианты|Bilinen lehçe ve sözlük biçimleri|Known dialect and dictionary variants
Начинающий|Başlangıç|Beginner
Средний|Orta|Intermediate
Продвинутый|İleri|Advanced
Алфавит|Alfabe|Alphabet
Грамматика|Dil bilgisi|Grammar
Следующий урок|Sonraki ders|Next lesson
Уроки|Dersler|Lessons
Найди тему урока|Ders konusu ara|Find a lesson topic
Поиск уроков|Ders ara|Search lessons
Все|Tümü|All
Не пройдены|Tamamlanmadı|Incomplete
Пройдены|Tamamlandı|Completed
Начатые|Başlananlar|Started
Начать|Başla|Start
Повторить|Tekrarla|Review
Назад|Geri|Back
Дальше|İleri|Next
К курсу|Kursa dön|Back to course
Изучить|Öğren|Study
Проверить|Kontrol et|Check
Выбери букву|Bir harf seç|Choose a letter
Нажми на букву, чтобы посмотреть пример.|Örnek görmek için bir harfe dokun.|Select a letter to see an example.
Первые слова|İlk kelimeler|First words
Горы и природа|Dağlar ve doğa|Mountains and nature
Семья и повседневность|Aile ve günlük yaşam|Family and everyday life
В доме|Evde|At home
Животные|Hayvanlar|Animals
Части тела|Vücudun bölümleri|Body parts
Счёт|Sayılar|Counting
Время и путь|Zaman ve yol|Time and directions
Цвета и признаки|Renkler ve özellikler|Colors and features
Личные местоимения|Kişi zamirleri|Personal pronouns
Множественное число|Çoğul|Plural
Куда? Где?|Nereye? Nerede?|Where to? Where?
Черновик для проверки носителем языка. Переводы и диалектные различия ещё уточняются.|Ana dil konuşurları tarafından incelenecek taslak. Çeviriler ve lehçe farklılıkları henüz doğrulanıyor.|Draft for native-speaker review. Translations and dialect differences are still being checked.
Переводы и региональные варианты ещё проверяются.|Çeviriler ve bölgesel biçimler inceleniyor.|Translations and regional forms are still being reviewed.
Поиск слов|Kelime ara|Search words
Очистить|Temizle|Clear
Тема|Konu|Topic
Все темы|Tüm konular|All topics
Карточки слов|Kelime kartları|Flashcards
Учить избранное|Favorileri öğren|Study favorites
Мои подборки|Listelerim|My word sets
Новые записи|Yeni kayıtlar|New entries
Проверка словаря и замечания|Sözlük inceleme ve notlar|Dictionary review and feedback
Источники и проверка курса|Kaynaklar ve kurs incelemesi|Sources and course review
Вычитка словаря|Sözlük incelemesi|Review dictionary
Мои замечания|Notlarım|My feedback
Добавить в избранное|Favorilere ekle|Add to favorites
Удалить из избранного|Favorilerden çıkar|Remove from favorites
Добавить в подборку|Listeye ekle|Add to word set
Предложить исправление|Düzeltme öner|Suggest a correction
Все слова|Tüm kelimeler|All words
Сбросить фильтры|Filtreleri sıfırla|Reset filters
Возможно, ты искал:|Aradığın şu olabilir:|Did you mean:
Общение|İletişim|Communication
Природа|Doğa|Nature
Люди|İnsanlar|People
Еда|Yiyecek|Food
Дом|Ev|Home
Числа|Sayılar|Numbers
Время|Zaman|Time
Признаки|Özellikler|Features
Направление перевода|Çeviri yönü|Translation direction
Карачаево-балкарский → Русский|Karaçay-Malkar → Rusça|Karachay-Balkar → Russian
Русский → Карачаево-балкарский|Rusça → Karaçay-Malkar|Russian → Karachay-Balkar
Поменять направление|Yönü değiştir|Switch direction
Текст для перевода|Çevrilecek metin|Text to translate
Например: сау бол|Örneğin: сау бол|For example: сау бол
Перевести|Çevir|Translate
Словарный перевод|Sözlük çevirisi|Dictionary translation
Разбор по словарю|Sözlük çözümlemesi|Dictionary breakdown
Нет в словаре|Sözlükte yok|Not in dictionary
Точного совпадения пока нет.|Tam eşleşme bulunamadı.|No exact match yet.
Возможно, имелось в виду|Şu kastedilmiş olabilir|Did you mean
Открыть справочный словарь|Başvuru sözlüğünü aç|Open reference dictionary
Выбери перевод на русском|Rusça çeviriyi seç|Choose the Russian translation
Выбери перевод на карачаево-балкарском|Karaçay-Malkar çevirisini seç|Choose the Karachay-Balkar translation
Напиши перевод на карачаево-балкарском|Karaçay-Malkar çevirisini yaz|Type the Karachay-Balkar translation
Выбери правильный ответ|Doğru cevabı seç|Choose the correct answer
Подойдут оба известных варианта языка.|Bilinen her iki biçim de kabul edilir.|Both known variants are accepted.
Твой перевод|Çevirin|Your translation
Напиши ответ|Cevabı yaz|Type your answer
Буквы и сочетания|Harfler ve birleşimler|Letters and combinations
Предложить вариант ответа|Başka cevap öner|Suggest an answer variant
Твой вариант|Senin önerin|Your variant
Вариант языка|Dil biçimi|Language variant
Сохранить замечание|Notu kaydet|Save feedback
Выйти и сохранить|Çık ve kaydet|Save and exit
Выйти|Çık|Exit
Правильно!|Doğru!|Correct!
Результат|Sonuç|Result
Разбор ошибок|Hata incelemesi|Review mistakes
Если твоего варианта нет в словаре, предложи его для вычитки.|Önerdiğin biçim sözlükte yoksa incelenmesi için bir not bırak.|If your variant is not in the dictionary, suggest it for review.
Не указывай личные данные. Замечание сохраняется только на устройстве, его можно выгрузить из словаря («Мои замечания»). Ответ не становится автоматически правильным.|Kişisel bilgi verme. Not yalnızca cihazında saklanır ve sözlükten (Notlarım) dışa aktarılabilir. Cevap otomatik olarak doğru kabul edilmez.|Do not include personal data. Feedback is saved only on your device and can be exported from the dictionary (My feedback). The answer does not automatically become correct.
К практике дня|Günlük alıştırmaya dön|Back to daily practice
Повторить урок|Dersi tekrarla|Repeat lesson
К играм|Oyunlara dön|Back to games
К грамматике|Dil bilgisine dön|Back to grammar
К тренажёру|Alıştırmalara dön|Back to trainer
Ещё тренировка|Bir alıştırma daha|More practice
Тренировка по ошибкам|Hataları çalış|Practice mistakes
Найди пару|Eşini bul|Find a pair
Новая игра|Yeni oyun|New game
Выбери слово слева, затем его перевод справа.|Soldaki kelimeyi, sonra sağdaki çevirisini seç.|Choose a word on the left, then its translation on the right.
Набор слов|Kelime grubu|Word set
Карачаево-балкарский → русский|Karaçay-Malkar → Rusça|Karachay-Balkar → Russian
Русский → карачаево-балкарский|Rusça → Karaçay-Malkar|Russian → Karachay-Balkar
Показать ответ|Cevabı göster|Show answer
Знаю|Biliyorum|I know it
Не знаю|Bilmiyorum|I don't know
Словарный тренажёр|Kelime alıştırmaları|Vocabulary practice
Практикуй слова по темам и уделяй внимание ошибкам.|Kelimeleri konularına göre çalış ve hatalara odaklan.|Practice words by topic and focus on mistakes.
Размер занятия|Alıştırma uzunluğu|Session length
Список слов|Kelime listesi|Word list
Учить|Öğren|Study
Нет статистики|İstatistik yok|No statistics
Новые|Yeni|New
Изученные|Öğrenilen|Learned
Ошибки|Hatalar|Mistakes
Достижения|Başarılar|Achievements
Опыт|Deneyim|Experience
Точность новых заданий|Yeni alıştırma doğruluğu|Accuracy on recent exercises
Статьи прочитаны|Okunan makaleler|Articles read
Дней ежедневных заданий|Günlük görev günleri|Daily task days
Прогресс по уровням|Seviyelere göre ilerleme|Progress by level
Повторение и настройки|Tekrar ve ayarlar|Review and settings
Повторить ошибки|Hataları tekrarla|Review mistakes
Скачать прогресс|İlerlemeyi indir|Download progress
Восстановить из копии|Yedekten geri yükle|Restore backup
Установка на телефон|Telefona yükleme|Install on phone
Сбросить|Sıfırla|Reset
Размер текста|Yazı boyutu|Text size
Обычный|Normal|Normal
Крупный|Büyük|Large
Результаты сохраняются только на этом устройстве.|Sonuçlar yalnızca bu cihazda saklanır.|Results are stored on this device only.
Объединить прогресс|İlerlemeyi birleştir|Merge progress
Восстановление прогресса|İlerlemeyi geri yükle|Restore progress
Официальный сайт|Resmî site|Official website
Данные и конфиденциальность|Veriler ve gizlilik|Data and privacy
Язык, история и культура|Dil, tarih ve kültür|Language, history and culture
Обновить|Güncelle|Update
Обратная связь|Geri bildirim|Feedback
Предложение|Öneri|Suggestion
Ошибка в приложении|Uygulama hatası|App error
Замечание к материалам|İçerik hakkında not|Content feedback
Скачать отзыв|Geri bildirimi indir|Download feedback
Сообщение (до 1000 символов)|Mesaj (en fazla 1000 karakter)|Message (up to 1000 characters)
Предложить исправление слова|Kelime düzeltmesi öner|Suggest a word correction
Официальный Telegram-канал|Resmî Telegram kanalı|Official Telegram channel
Новости, обновления, реклама и сотрудничество|Haberler, güncellemeler, reklam ve iş birliği|News, updates, advertising and cooperation
Официальный сайт|Resmî web sitesi|Official site
Резервная копия прогресса|İlerleme yedeği|Progress backup
Установка приложения|Uygulamayı yükle|Install the app
Установить приложение|Uygulamayı yükle|Install app
В браузере|Tarayıcıda|In browser
Язык интерфейса|Arayüz dili|Interface language
Латинская подсказка|Latin harfli ipucu|Latin-script hint
Показывать латинскую подсказку|Latin harfli ipucunu göster|Show Latin-script hint
Теория|Kuram|Theory
Начать заново|Baştan başla|Restart
Продолжить упражнение|Alıştırmaya devam et|Resume exercise
Вспомнил|Hatırladım|Remembered
Не вспомнил|Hatırlamadım|Didn't remember
Закончить занятие|Oturumu bitir|End session
Карточки завершены|Kartlar tamamlandı|Flashcards completed
Повторение завершено|Tekrar tamamlandı|Review completed
Новый набор|Yeni grup|New set
Вспомни перевод, прежде чем открыть ответ.|Cevabı açmadan önce çeviriyi hatırla.|Recall the translation before revealing the answer.
Можно добавить значок на главный экран без магазина приложений.|Uygulama mağazası olmadan ana ekrana simge ekleyebilirsin.|Add an icon to your home screen without an app store.
Приложение открыто в отдельном окне.|Uygulama ayrı bir pencerede açık.|The app is open in a standalone window.
Открой ссылку приложения в браузере.|Uygulama bağlantısını tarayıcıda aç.|Open the app link in your browser.
Открой меню Chrome (три точки).|Chrome menüsünü aç (üç nokta).|Open the Chrome menu (three dots).
Выбери «Добавить на главный экран» или «Установить приложение», если доступно.|Varsa Ana ekrana ekle veya Uygulamayı yükle seçeneğini seç.|Choose Add to Home Screen or Install app, if available.
Открой ссылку приложения в Safari.|Uygulama bağlantısını Safari’de aç.|Open the app link in Safari.
Нажми «Поделиться» и «На экран Домой».|Paylaş ve Ana Ekrana Ekle’ye dokun.|Tap Share and Add to Home Screen.
Если доступно, включи «Открыть как веб-приложение», затем нажми «Добавить».|Varsa Web uygulaması olarak aç seçeneğini etkinleştir ve Ekle’ye dokun.|If available, enable Open as Web App and tap Add.
Основные материалы подготовлены для автономной работы.|Temel materyaller çevrimdışı kullanım için hazırlandı.|Core materials are ready for offline use.
Офлайн-кэш ещё не подтверждён: открой приложение с интернетом и дождись готовности.|Çevrimdışı önbellek henüz doğrulanmadı: internetle aç ve hazır olmasını bekle.|Offline cache is not confirmed yet: open online and wait until ready.
Нет соединения с интернетом.|İnternet bağlantısı yok.|No internet connection.
Подключение к интернету доступно.|İnternet bağlantısı var.|Internet connection available.
Доступна новая версия. Текущий урок и прогресс сохранятся, незавершённая игра может начаться заново.|Yeni sürüm hazır. Dersin ve ilerlemen korunur; bitmemiş oyun yeniden başlayabilir.|A new version is available. Your lesson and progress are preserved; an unfinished game may restart.
Новая версия готова. Уроки и прогресс сохранены.|Yeni sürüm hazır. Dersler ve ilerleme korundu.|New version ready. Lessons and progress are preserved.
Устанавливаем обновление…|Güncelleme yükleniyor…|Installing update…
Не удалось сохранить данные на устройстве.|Veriler cihazda kaydedilemedi.|Could not save data on this device.
Регистрация внутри приложения не требуется. Синхронизация пока не подключена.|Uygulama kayıt gerektirmez. Eşitleme henüz yok.|No account is required. Sync is not available yet.
Пока нет слов для повторения.|Henüz tekrar edilecek kelime yok.|No words to review yet.
Ничего не найдено. Попробуй другое написание или сбрось фильтры.|Sonuç yok. Farklı yazımı dene veya filtreleri sıfırla.|No results. Try a different spelling or reset filters.
В избранном пока нет слов. Нажми звёздочку рядом со словом.|Favoriler boş. Kelimenin yanındaki yıldıza dokun.|No favorites yet. Tap the star next to a word.
Активность за 7 дней|Son 7 günün etkinliği|Activity over 7 days
7 дней практики|7 gün alıştırma|7 days of practice
Веб-приложение|Web uygulaması|Web app
Весь словарь|Tüm sözlük|Entire dictionary
Викторина|Bilgi yarışması|Quiz
Времена года|Mevsimler|Seasons
Все непросмотренные|İncelenmemiş tüm kayıtlar|All unreviewed
Вспоминай перевод самостоятельно, затем проверяй себя.|Çeviriyi hatırlamaya çalış, sonra kendini kontrol et.|Recall the translation on your own, then check yourself.
Выберите JSON-файл резервной копии|JSON yedek dosyasını seçin|Choose a JSON backup file
Выбирай свой темп и возвращайся к занятиям, когда удобно.|Kendi hızını seç ve uygun olduğunda çalışmaya dön.|Choose your pace and return whenever convenient.
Выбирай тему и закрепляй лексику|Konu seç ve kelimeleri pekiştir|Choose a topic and reinforce vocabulary
Глаголы|Fiiller|Verbs
До 15 карточек за занятие. Слова, которые не вспомнишь, попадут в повторение ошибок.|Oturum başına en fazla 15 kart. Hatırlayamadığın kelimeler tekrar listene eklenir.|Up to 15 cards per session. Words you cannot recall go into mistake review.
Добавить слова из словаря|Sözlükten kelime ekle|Add words from dictionary
Добавь Алан халкъ на главный экран смартфона.|Алан халкъ uygulamasını telefonunun ana ekranına ekle.|Add Алан халкъ to your phone home screen.
Древность|Antik çağ|Ancient history
Ещё не просмотрено|Henüz incelenmedi|Not yet reviewed
Заверши урок или практику, чтобы отметить день.|Günü işaretlemek için bir ders veya alıştırma tamamla.|Complete a lesson or practice to mark the day.
Задание|Alıştırma|Exercise
Закрепляй знакомые слова в удобном темпе.|Bildiğin kelimeleri kendi hızında pekiştir.|Reinforce familiar words at your own pace.
Закрепляются|Pekiştiriliyor|In practice
Знакомство|Tanışma|Introductions
Играть|Oyna|Play
Инструкция Apple|Apple kılavuzu|Apple instructions
Инструкция Google|Google kılavuzu|Google instructions
Исследования|Araştırmalar|Research
Источник|Kaynak|Source
Ищи слова, выражения и разбирай предложения по словарю.|Kelime ve ifade ara, cümleleri sözlükle çözümle.|Look up words and phrases and break sentences down with the dictionary.
К словарю|Sözlüğe dön|Back to dictionary
Как установить|Nasıl yüklenir|How to install
Календарь|Takvim|Calendar
Короткие фразы для повседневных ситуаций.|Günlük durumlar için kısa ifadeler.|Short phrases for everyday situations.
Личности, внёсшие вклад в язык, искусство и просвещение.|Dile, sanata ve eğitime katkıda bulunan kişiler.|People who contributed to language, art and education.
Международное обновление|Uluslararası güncelleme|International update
Местоимения|Zamirler|Pronouns
Мини-диалоги|Kısa diyaloglar|Mini-dialogues
Мини-диалоги и примеры|Kısa diyaloglar ve örnekler|Mini-dialogues and examples
Мои достижения|Başarılarım|My achievements
Мой маршрут|Öğrenme planım|My learning plan
На сегодня|Bugün için|For today
Набор для игр «Найди пару» и «Собери слово»|Eşini bul ve Kelime oluştur için kelime grubu|Word set for Find a pair and Build a word
Набор записей|Kayıt grubu|Entry set
Название подборки|Liste adı|Word set name
Направления|Yönler|Directions
Нартские сказания и народная память|Nart destanları ve halk hafızası|Nart tales and collective memory
Настроить|Ayarla|Configure
Начать задание|Alıştırmaya başla|Start exercise
Начать повторение|Tekrara başla|Start review
Начать упражнение|Alıştırmaya başla|Start exercise
Небольшое занятие в удобном темпе.|Kendi hızında kısa bir alıştırma.|A short session at your own pace.
Новое время|Yeni çağ|Modern history
Объедините сохранённую копию с текущим прогрессом.|Yedeği mevcut ilerlemeyle birleştirin.|Merge the saved backup with current progress.
Одежда|Giysi|Clothing
От древности до XX века. Источники и гипотезы.|Antik çağdan 20. yüzyıla. Kaynaklar ve varsayımlar.|From ancient times to the 20th century. Sources and hypotheses.
Открыть|Aç|Open
Открыть словарь|Sözlüğü aç|Open dictionary
Отметить и дальше|İşaretle ve ilerle|Mark and continue
Отметить прочитанным|Okundu olarak işaretle|Mark as read
Охват словаря|Sözlük kapsamı|Vocabulary coverage
Повторяй язык и культуру в своём темпе.|Dili ve kültürü kendi hızında tekrar et.|Review language and culture at your own pace.
Повторять|Tekrar et|Review
Подробнее|Daha fazla|Details
Подробный тренажёр|Ayrıntılı alıştırmalar|Detailed trainer
Правила с примерами и упражнениями на отдельные темы.|Konulara göre kurallar, örnekler ve alıştırmalar.|Rules with examples and exercises by topic.
Практика выражений|İfade alıştırmaları|Phrase practice
Практиковаться|Alıştırma yap|Practice
Приветствие и простые слова|Selamlaşma ve basit kelimeler|Greetings and simple words
Проверить обновления|Güncellemeleri kontrol et|Check for updates
Пропустить|Atla|Skip
Работа над ошибками|Hatalar üzerinde çalışma|Work on mistakes
Разговорная практика|Konuşma alıştırması|Conversation practice
Резервная копия|Yedek|Backup
Родной язык|Ana dil|Heritage language
Родной язык с нуля|Ana dili sıfırdan öğren|Start learning your heritage language from scratch
Семья и люди|Aile ve insanlar|Family and people
Скачать отчёт вычитки|İnceleme raporunu indir|Download review report
Следи за развитием проекта и предлагай улучшения.|Projenin gelişimini takip et ve iyileştirmeler öner.|Follow the project's development and suggest improvements.
Слова и формы|Kelimeler ve biçimler|Words and forms
Слова, которых ты уже коснулся в упражнениях|Alıştırmalarda karşılaştığın kelimeler|Words you have encountered in exercises
Словарь и замечания|Sözlük ve notlar|Dictionary and feedback
Слово дня|Günün kelimesi|Word of the day
Собери слово|Kelime oluştur|Build a word
Собери фразу|Cümle oluştur|Build a phrase
Собирай слова по темам и тренируй только нужные.|Kelimeleri konulara göre topla ve ihtiyaç duyduklarını çalış.|Collect words by topic and practice just what you need.
Собрать фразу|Cümle oluştur|Build a phrase
Создать|Oluştur|Create
Средневековье|Orta Çağ|Middle Ages
Традиции и культурное наследие|Gelenekler ve kültürel miras|Traditions and cultural heritage
Тренируй порядок слов и понимание знакомых выражений.|Kelime sırasını ve bilinen ifadeleri anlamayı çalış.|Practice word order and comprehension of familiar expressions.
Уровень обучения|Öğrenme seviyesi|Learning level
Цель на день|Günlük hedef|Daily goal
Цель можно менять в любое время. Пропущенные дни не уменьшают прогресс.|Hedefini istediğin zaman değiştirebilirsin. Kaçırılan günler ilerlemeyi azaltmaz.|Change your goal at any time. Missed days do not reduce progress.
Читать|Oku|Read
Читать источник|Kaynağı oku|Read source
Читать разговорник|Konuşma kılavuzunu oku|Read phrasebook
Что работает|Çalışan özellikler|Available features
Язык и диалект|Dil ve lehçe|Language and dialect
Карачаевский вариант|Karaçay biçimi|Karachay variant
карачаевский вариант|Karaçay biçimi|Karachay variant
балкарский вариант|Malkar biçimi|Balkar variant
словарная форма|Sözlük biçimi|Dictionary form
региональный вариант|Bölgesel biçim|Regional variant
`.trim().split('\n').map(l=>{const [key,tr,en]=l.split('|');return [key,[tr,en]]}));
Object.assign(UI_STRINGS,Object.fromEntries(`
ц/з-диалект|ts/z lehçesi|ts/z dialect
Быт|Gündelik yaşam|Everyday life
История и культура|Tarih ve kültür|History and culture
Новые|Yeni|New
В работе|Öğreniliyor|Learning
Закрепляются|Pekiştiriliyor|Consolidating
Ответов|Cevaplar|Answers
Точность|Doğruluk|Accuracy
дн.|gün|days
Начинающий|Başlangıç|Beginner
Средний|Orta|Intermediate
Продвинутый|İleri|Advanced
Последние 7 дней|Son 7 gün|Last 7 days
Первые шаги|İlk adımlar|First steps
Пройти первый урок|İlk dersi tamamla|Complete the first lesson
Знаток языка|Dil uzmanı|Language expert
Пройти 10 уроков|10 dersi tamamla|Complete 10 lessons
Исследователь|Araştırmacı|Explorer
Пройти 50 уроков|50 dersi tamamla|Complete 50 lessons
Практик|Uygulayıcı|Practitioner
Дать 50 правильных ответов|50 doğru cevap ver|Give 50 correct answers
Любитель игр|Oyun sever|Game enthusiast
Завершить 5 игр|5 oyun tamamla|Complete 5 games
Первое задание|İlk görev|First task
Завершить практику дня|Günün alıştırmasını tamamla|Complete daily practice
Завершить практику в 7 разных дней|7 farklı günde alıştırma yap|Practice on 7 different days
Получено|Kazanıldı|Earned
Ответы в упражнениях с версии 1.5. Прежняя общая статистика сохранена.|1.5 sürümünden sonraki cevaplar. Önceki genel istatistikler korundu.|Answers since version 1.5. Earlier overall statistics are preserved.
Вспоминай перевод и повторяй незнакомые слова.|Çeviriyi hatırla ve bilmediğin kelimeleri tekrarla.|Recall the meaning and review unfamiliar words.
Собери перевод из букв.|Çeviriyi harflerden oluştur.|Build the translation from letters.
Соедини до пяти слов с их переводами.|En fazla beş kelimeyi çevirileriyle eşleştir.|Match up to five words with their meanings.
Проверь, что запомнил.|Neler öğrendiğini kontrol et.|Check what you remember.
Выбери игру и закрепи знакомые слова.|Bir oyun seç ve bildiğin kelimeleri pekiştir.|Choose a game and review familiar words.
Сначала прочитай правило и слова. Затем проверь себя в задании.|Önce kuralı ve kelimeleri oku. Sonra alıştırmada kendini sına.|Read the rule and words first. Then test yourself.
Вспомни перевод, затем оцени себя. Сложные слова будут появляться чаще.|Çeviriyi hatırla, sonra kendini değerlendir. Zor kelimeler daha sık gösterilir.|Recall the meaning, then assess yourself. Difficult words appear more often.
Начни с небольшого набора. Проверяй себя, не торопясь.|Küçük bir grupla başla. Acele etmeden kendini sına.|Start with a small set. Test yourself without rushing.
Добавь слово в подборку прямо из словаря. Избранное остаётся отдельным списком.|Sözlükten doğrudan listene kelime ekle. Favoriler ayrı kalır.|Add a word directly from the dictionary. Favorites stay separate.
Сначала ищем точное совпадение. Если его нет, показываем словарный разбор, а не готовый перевод предложения. Учитывай контекст, падежи и диалектные различия.|Önce tam eşleşme aranır. Bulunmazsa hazır cümle çevirisi değil, sözlük çözümlemesi gösterilir. Bağlamı, hâlleri ve lehçeleri dikkate al.|We search for an exact match first. Otherwise, we show dictionary analysis, not a complete sentence translation. Consider context, cases and dialect differences.
словарная форма|sözlük biçimi|dictionary form
вариант по уточнению носителя|Konuşur açıklamasına göre biçim|Form suggested by a speaker
литературная форма|Edebî biçim|Literary form
словарный вариант|Sözlük varyantı|Dictionary variant
другой вариант|Diğer biçim|Other variant
Варианты языка в заданиях|Alıştırmalarda dil varyantları|Language variants in exercises
В курсе региональные формы одного слова объединены; оба варианта подходят в заданиях с вводом ответа.|Aynı kelimenin bölgesel biçimleri birlikte gösterilir; yazılı cevaplarda iki biçim de kabul edilir.|Regional forms of a word are grouped; both forms are accepted in typed answers.
Переводы и региональные варианты ещё проверяются.|Çeviriler ve bölgesel biçimler hâlâ inceleniyor.|Translations and regional forms are still being reviewed.
тау или гора|тау veya dağ|тау or mountain
Ничего не найдено. Попробуй другое написание или сбрось фильтры.|Sonuç yok. Farklı yazımı dene veya filtreleri sıfırla.|No results. Try a different spelling or reset filters.
В избранном пока нет слов. Нажми звёздочку рядом со словом.|Favoriler boş. Kelimenin yanındaki yıldıza dokun.|No favorites yet. Tap the star next to a word.
Возможно, ты искал:|Belki şunu aradın:|Did you mean:
Слов для повторения: 0|Tekrarlanacak kelime: 0|Words to review: 0
Для первого входа нужно подключение к интернету и разрешённый доступ. Оффлайн-режим зависит от браузера; сохранённые данные остаются на устройстве. Это не APK и не публикация в App Store.|İlk açılışta internet gerekir. Çevrimdışı kullanım tarayıcıya bağlıdır; veriler cihazda kalır. Bu bir APK veya App Store yayını değildir.|Internet is required for the first visit. Offline access depends on the browser; saved data stays on this device. This is not an APK or an App Store release.
Источники и проверка курса|Kaynaklar ve kurs incelemesi|Sources and course review
К словарю|Sözlüğe dön|Back to dictionary
Проверка словаря и замечания|Sözlük incelemesi ve öneriler|Dictionary review and feedback
Новые записи|Yeni kayıtlar|New entries
Вычитка словаря|Sözlük incelemesi|Dictionary review
Сохранить замечание|Öneriyi kaydet|Save feedback
Не указано|Belirtilmedi|Not specified
Предлагаемая форма или перевод|Önerilen biçim veya çeviri|Suggested form or translation
Региональный вариант|Bölgesel biçim|Regional variant
Напиши правильный вариант|Doğru biçimi yaz|Enter the correct form
Предложение не изменяет официальный словарь. Оно сохраняется только на этом устройстве; не указывай личные данные.|Öneri resmî sözlüğü değiştirmez. Yalnızca bu cihazda saklanır; kişisel bilgi verme.|Feedback does not change the official dictionary. It stays on this device; do not include personal data.
Ничего не выбрано|Seçim yok|Nothing selected
Сбросить локальный прогресс?|Yerel ilerleme sıfırlansın mı?|Reset local progress?
Проверка слова|Kelime incelemesi|Word review
Не удалось сохранить данные на устройстве.|Veriler cihaza kaydedilemedi.|Could not save data on this device.
Добро пожаловать|Hoş geldin|Welcome
Скачать замечания|Önerileri indir|Download feedback
Удалить|Sil|Delete
Редакторский материал|Editör içeriği|Editorial material
Биография и источник|Biyografi ve kaynak|Biography and source
`.trim().split('\n').map(l=>{const [key,tr,en]=l.split('|');return [key,[tr,en]]})));
Object.assign(UI_STRINGS,Object.fromEntries(`
Эмблема Алан халкъ|Алан халкъ amblemi|Алан халкъ emblem
На сегодня всё повторено. Можно учить новые слова.|Bugünkü tekrar tamamlandı. Yeni kelimeler öğrenebilirsin.|Today's review is complete. You can learn new words.
5 вопросов на сегодня|Bugün için 5 soru|5 questions today
Короткое занятие на основе словаря.|Sözlüğe dayalı kısa alıştırma.|A short dictionary-based session.
Пять вопросов на основе существующего словаря. Каждый день — новый набор.|Mevcut sözlükten beş soru. Her gün yeni bir grup.|Five questions from the existing dictionary. A new set every day.
Можно продолжить обычные уроки.|Normal derslere devam edebilirsin.|You can continue regular lessons.
Практика на сегодня завершена|Bugünkü alıştırma tamamlandı|Today's practice is complete
Закрепи слова|Kelimeleri pekiştir|Reinforce vocabulary
Собирай фразы|İfadeler oluştur|Build phrases
Учись по своему списку|Kendi listenle öğren|Learn with your own list
Начни с подходящего уровня. Если есть ошибки или незаконченный урок, маршрут подскажет следующий шаг.|Uygun seviyeden başla. Hatalar veya bitmemiş ders varsa rota sonraki adımı önerir.|Start at a suitable level. If you have mistakes or an unfinished lesson, the learning path suggests your next step.
Карачаево-балкарский язык и предпочтительный диалект теперь показаны отдельно. Данные и прогресс сохранены.|Karaçay-Malkar dili ve tercih edilen lehçe artık ayrı gösteriliyor. Veriler ve ilerleme korundu.|The Karachay-Balkar language and preferred dialect are now shown separately. Data and progress are preserved.
Выбор предпочтительного варианта, список допустимых ответов и замечания прямо из упражнения. Словарь продолжает проходить вычитку.|Tercih edilen biçim, kabul edilen cevaplar ve alıştırma içinden geri bildirim. Sözlük incelenmeye devam ediyor.|Preferred variant, accepted answers and feedback within exercises. Dictionary review continues.
Практика по темам, работа над ошибками и статистика по каждому слову. Прежние данные сохранены.|Konuya göre alıştırma, hataların tekrarı ve kelime istatistikleri. Önceki veriler korundu.|Themed practice, mistake review and per-word statistics. Previous data is preserved.
Подборки слов, цель на день, упражнения по разговорнику и статистика за неделю.|Kelime listeleri, günlük hedef, konuşma alıştırmaları ve haftalık istatistikler.|Word collections, daily goals, phrasebook exercises and weekly statistics.
Новый главный экран, интервальное повторение, серия занятий и четыре персонажа. Словарь и уроки сохранены.|Yeni ana ekran, aralıklı tekrar, çalışma serisi ve dört karakter. Sözlük ve dersler korundu.|New home screen, spaced repetition, practice streak and four characters. Dictionary and lessons are preserved.
Добавлена ссылка на официальный информационный канал проекта. Материалы, задания дня и достижения сохранены.|Projenin resmî haber kanalına bağlantı eklendi. Materyaller, günlük görevler ve başarılar korundu.|A link to the project's official news channel was added. Materials, daily tasks and achievements are preserved.
Версия 1.2: слово дня, ежедневная практика, достижения и мобильное меню.|Sürüm 1.2: günün kelimesi, günlük alıştırma, başarılar ve mobil menü.|Version 1.2: word of the day, daily practice, achievements and mobile menu.
Версия 1.4.0 · 20 декабря 2026|Sürüm 1.4.0 · 20 Aralık 2026|Version 1.4.0 · 20 December 2026
Версия 1.3.1 · 19 декабря 2026|Sürüm 1.3.1 · 19 Aralık 2026|Version 1.3.1 · 19 December 2026
Образовательный проект о карачаево-балкарском языке и наследии. Бесплатная версия 3.1.0 (бета). Учебные материалы остаются на этапе языковой вычитки.|Karaçay-Malkar dili ve mirası hakkında eğitim projesi. Ücretsiz sürüm 3.1.0 (beta). Öğrenme materyalleri dil açısından incelenmeye devam ediyor.|An educational project about the Karachay-Balkar language and heritage. Free version 3.1.0 (beta). Learning materials are still undergoing language review.
Русский, турецкий и английский интерфейсы; КБ — частичный перевод. Международный начальный курс, теории уроков и словарные подсказки доступны на трёх языках. Переводы предварительные; в отдельных заданиях используется русский оригинал.|Rusça, Türkçe ve İngilizce arayüzler; Karaçay-Malkarca kısmi çeviri. Uluslararası başlangıç kursu, ders teorileri ve sözlük karşılıkları üç dilde sunulur. Çeviriler taslak niteliğindedir; bazı alıştırmalarda Rusça kaynak metin kullanılır.|Russian, Turkish and English interfaces; partial Karachay-Balkar interface. The international starter course, lesson theory and dictionary glosses are available in three languages. Translations are preliminary; some exercises use the original Russian text.
Учебная структура и упражнения составлены специально для проекта. Лексика и правила требуют редакторской проверки носителем; варианты произношения пока не озвучены.|Ders yapısı ve alıştırmalar proje için hazırlandı. Kelimeler ve kurallar ana dil konuşuru tarafından incelenmelidir; telaffuz sesleri henüz yok.|The course structure and exercises were made for this project. Vocabulary and rules require native-speaker review; pronunciation audio is not yet available.
Словарь и уроки требуют вычитки носителем. Исторические материалы содержат ссылки на источники, а сказания представлены как эпос, не документальная история.|Sözlük ve dersler ana dil konuşuru tarafından incelenmelidir. Tarih içerikleri kaynaklara bağlantı verir; anlatılar belgesel tarih değil destan olarak sunulur.|The dictionary and lessons require native-speaker review. Historical materials link to sources, and legends are presented as epics, not documentary history.
Учебный прогресс, избранное и замечания сохраняются в браузере на устройстве. Приложение не отправляет их разработчику. Очистка данных браузера может удалить прогресс. За доступ к сайту отвечает платформа размещения.|İlerleme, favoriler ve notlar cihazın tarayıcısında saklanır. Uygulama bunları geliştiriciye göndermez. Tarayıcı verileri silinirse ilerleme kaybolabilir. Site erişimi barındırma platformuna bağlıdır.|Progress, favorites and feedback are stored in the device browser. The app does not send them to the developer. Clearing browser data may delete progress. Site availability depends on the hosting platform.
Не добавляй личные данные в замечания. Их можно скачать и передать редактору по своему выбору.|Notlara kişisel veri ekleme. Notları indirip seçtiğin editöre iletebilirsin.|Do not include personal data in feedback. You can download it and share it with an editor of your choice.
Озвучка, облачная синхронизация и публикация в магазинах приложений пока не подключены.|Seslendirme, bulut eşitlemesi ve uygulama mağazalarında yayın henüz yok.|Audio, cloud sync and app store publication are not available yet.
Как установить|Nasıl yüklenir|How to install
Опиши замечание или идею. Не указывай имя, контакты, адрес и другие личные данные. Файл можно скачать и передать доверенному редактору. Автоматическая отправка разработчику не подключена.|Önerini veya fikrini yaz. Ad, iletişim bilgisi, adres veya başka kişisel veri verme. Dosyayı indirip güvendiğin bir editöre iletebilirsin. Geliştiriciye otomatik gönderim yoktur.|Describe your feedback or idea. Do not include your name, contact details, address or other personal data. Download the file and share it with a trusted editor. It is not sent to the developer automatically.
Напиши сообщение до 1000 символов.|En fazla 1000 karakterlik bir mesaj yaz.|Enter a message up to 1000 characters.
Файл подготовлен к скачиванию. Отзыв не отправлен автоматически.|Dosya indirilmeye hazır. Geri bildirim otomatik gönderilmedi.|The file is ready to download. Feedback was not sent automatically.
Не удалось применить обновление. Закрой все окна приложения и открой снова.|Güncelleme uygulanamadı. Tüm uygulama pencerelerini kapatıp yeniden aç.|Could not apply the update. Close all app windows and reopen the app.
Нет статистики|İstatistik yok|No statistics
Убрать|Kaldır|Remove
В этом наборе пока нет слов. Выбери другой фильтр или тему.|Bu listede henüz kelime yok. Başka bir filtre veya konu seç.|No words in this set yet. Choose another filter or topic.
`.trim().split('\n').map(l=>{const [key,tr,en]=l.split('|');return [key,[tr,en]]})));
function translateUI(value){
 if(!['tr','en'].includes(state.lang))return value;
 const raw=String(value),key=raw.trim(),idx=state.lang==='tr'?0:1,hit=Object.hasOwn(UI_STRINGS,key)?UI_STRINGS[key]:null;
 if(hit)return raw.replace(key,hit[idx]);
 const contentHit=contentMap.get(key);if(contentHit)return raw.replace(key,contentHit[idx]);
 const rules=[
 [/^Словарь из (\d+) записей, (\d+) уроков, (\d+) модулей грамматики, переводчик по словарю, история, культура, эпос и игры\. Установка доступна через браузер\.$/,'$1 sözlük kaydı, $2 ders, $3 dil bilgisi modülü, sözlük tabanlı çeviri, tarih, kültür, destanlar ve oyunlar. Tarayıcıdan yüklenebilir.','$1 dictionary entries, $2 lessons, $3 grammar modules, dictionary-based translator, history, culture, epics and games. Install through your browser.'],
 [/^Тема: (.+)$/,(m,k)=>'Konu: '+translateUI(k),(m,k)=>'Topic: '+translateUI(k)],
 [/^В расписании: (\d+) · Интервалы после верных ответов: 1, 3, 7, 14 и 30 дней\.$/,'Planlanan: $1 · Doğru cevaplardan sonra 1, 3, 7, 14 ve 30 gün.','Scheduled: $1 · Intervals after correct answers: 1, 3, 7, 14 and 30 days.'],
 [/^(.+) · (\d+) из (\d+) ответов сегодня$/,(m,k,a,b)=>translateUI(k)+' · bugün '+a+' / '+b+' cevap',(m,k,a,b)=>translateUI(k)+' · '+a+' of '+b+' answers today'],
 [/^(\d+) из (\d+) подборок$/,'$1 / $2 liste','$1 of $2 collections'],
 [/^(\d+) сохранённых замечаний$/,'$1 kayıtlı öneri','$1 saved suggestions'],
 [/^Слов: (\d+)$/,'Kelime: $1','Words: $1'],
 [/^Слов в подборке: (\d+)$/,'Listedeki kelime: $1','Words in collection: $1'],
 [/^(\d+) \/ (\d+) верно$/,'$1 / $2 doğru','$1 / $2 correct'],
 [/^Вспомнил (\d+) из (\d+) слов\.$/,'$2 kelimeden $1 tanesini hatırladın.','Recalled $1 of $2 words.'],
 [/^Знакомые слова: (\d+) из (\d+)$/,'Bilinen kelimeler: $1 / $2','Known words: $1 of $2'],
 [/^К повторению сегодня: (\d+)$/,'Bugün tekrar: $1','To review today: $1'],
 [/^Слова, которые нужно повторить: (\d+)\.$/,'Tekrar edilecek kelimeler: $1.','Words to review: $1.'],
 [/^Отвечено (\d+) из (\d+)$/,'$1 / $2 yanıtlandı','$1 of $2 answered'],
 [/^(\d+) из (\d+)$/,'$1 / $2','$1 / $2'],
 [/^(\d+) слов в наборе$/,'Listede $1 kelime','$1 words in set'],
 [/^(\d+) слов для повторения\.$/,'Tekrar için $1 kelime.','$1 words to review.'],
 [/^Слов для повторения: (\d+)$/,'Tekrar edilecek kelime: $1','Words to review: $1'],
 [/^Ошибки: (\d+)\. Интервал повторения не означает полное владение словом\.$/,'Hatalar: $1. Tekrar aralığı tam öğrenme anlamına gelmez.','Mistakes: $1. Review intervals do not imply mastery.'],
 [/^(\d+) вопросов · знакомые слова$/,'$1 soru · bilinen kelimeler','$1 questions · familiar words'],
 [/^(\d+) слов и форм$/,'$1 kelime ve biçim','$1 words and forms'],
 [/^(.+) · (\d+) слов и форм$/,(m,k,n)=>translateUI(k)+' · '+n+' kelime ve biçim',(m,k,n)=>translateUI(k)+' · '+n+' words and forms'],
 [/^(20\d\d-\d\d-\d\d) — нет занятия$/,'$1 — alıştırma yok','$1 — no practice'],
 [/^(20\d\d-\d\d-\d\d) — занятие завершено$/,'$1 — alıştırma tamamlandı','$1 — practice complete'],
 [/^(20\d\d-\d\d-\d\d): (\d+) ответов$/,'$1: $2 cevap','$1: $2 answers'],
 [/^Уровень: (.+)$/,(m,k)=>'Seviye: '+translateUI(k),(m,k)=>'Level: '+translateUI(k)],

 [/^(\d+) ответов$/,'$1 cevap','$1 answers'],
 [/^(\d+) из (\d+) пар$/,'$1 / $2 eşleşme','$1 of $2 pairs'],
 [/^Начать · (\d+) слов$/,'Başla · $1 kelime','Start · $1 words'],
 [/^Лучшая серия: (\d+) дн\.$/,'En iyi seri: $1 gün','Best streak: $1 days'],
 [/^Найдено: (\d+)$/,'Bulunan: $1','Found: $1'],
 [/^Вопрос (\d+) из (\d+)$/,'Soru $1 / $2','Question $1 of $2'],
 [/^Страница (\d+) из (\d+)$/,'Sayfa $1 / $2','Page $1 of $2'],
 [/^(\d+) из (\d+) уроков пройдено$/,'$1 / $2 ders tamamlandı','$1 of $2 lessons completed'],
 [/^(\d+) слов, выражений и словоформ для практики\.$/,'Alıştırma için $1 kelime, ifade ve kelime biçimi.','$1 words, phrases and word forms for practice.'],
 [/^(\d+) слов$/,'$1 kelime','$1 words'],
 [/^(\d+) дн\.$/,'$1 gün','$1 days'],
 [/^Верный ответ: (.*)$/,'Doğru cevap: $1','Correct answer: $1'],
 [/^Допустимые ответы \((\d+)\)$/,'Kabul edilen cevaplar ($1)','Accepted answers ($1)'],
 [/^Избранное \((\d+)\)$/,'Favoriler ($1)','Favorites ($1)'],
 [/^Повторение \((\d+)\)$/,'Tekrar ($1)','Review ($1)'],
 [/^Мои замечания \((\d+)\)$/,'Notlarım ($1)','My feedback ($1)'],
 [/^Версия (\d+\.\d+\.\d+)$/,'Sürüm $1','Version $1'],
 [/^Алан халкъ · версия (.*)$/,'Алан халкъ · sürüm $1','Алан халкъ · version $1']
 ];
 for(const [re,tr,en] of rules)if(re.test(key))return raw.replace(key,key.replace(re,idx===0?tr:en));
 return raw;
}
// Deliberately approximate reading aid, not an official alphabet or pronunciation standard.
const LATIN_HINT_MAP={'къ':'q','гъ':'ğ','нг':'ñ','дж':'c','ч':'ç','ш':'ş','щ':'şç','ж':'j','х':'h','ц':'ts','ё':'ö','ю':'ü','я':'ya','э':'e','ы':'ı','й':'y','а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','з':'z','и':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','ъ':'’','ь':'ʹ'};
function latinHint(value){return String(value).normalize('NFC').replace(/къ|гъ|нг|дж|[а-яё]/giu,x=>{const y=LATIN_HINT_MAP[x.toLowerCase()]??x;return x[0]===x[0].toUpperCase()?y[0].toUpperCase()+y.slice(1):y})}
function latinHTML(w){return state.latinHints?'<small class="latin-hint" lang="und-Latn">'+escape(latinHint(w))+'</small>':''}
function setLatinHints(value){state.latinHints=!!value;save();render()}
function setUILanguage(value){if(!UI_LANGS.includes(value))return;state.lang=value;save();$('modal').close();render()}
function interfaceSettings(){
 return '<section class="card international-settings"><h3>'+ui('Язык интерфейса','Arayüz dili','Interface language')+'</h3><div class="filterrow" role="group" aria-label="'+ui('Язык интерфейса','Arayüz dili','Interface language')+'">'+UI_LANGS.map(v=>'<button type="button" class="level '+(state.lang===v?'active':'')+'" aria-pressed="'+(state.lang===v)+'" onclick="setUILanguage(\''+v+'\')">'+UI_NAMES[v]+'</button>').join('')+'</div><label class="latin-toggle"><input type="checkbox" '+(state.latinHints?'checked':'')+' onchange="setLatinHints(this.checked)"> '+ui('Показывать латинскую подсказку','Latin harfli ipucunu göster','Show Latin-script hint')+'</label><p class="sub">'+ui('Латиница — приблизительная подсказка для чтения, не официальный алфавит. Ответы проверяются по исходному написанию.','Latin harfleri yaklaşık bir okuma yardımcısıdır, resmî alfabe değildir. Cevaplar özgün yazımla kontrol edilir.','Latin script is an approximate reading aid, not an official alphabet. Answers are checked against the original spelling.')+'</p>'+(['tr','en'].includes(state.lang)?'<p class="note">'+ui('','Başlangıç kursu, ders teorileri ve sözlük anlamları Türkçe sunulur. Çeviriler ön incelemeden geçmiştir; bağımsız dil incelemesi gereklidir. Bazı bölümlerde Rusça kaynak metin gösterilebilir.','The starter course, lesson theory and dictionary glosses are available in English. Translations have had an initial editorial review; independent language review is still needed. Some sections may show the original Russian text.')+'</p>':'')+'</section>'
}
function languageMenu(){$('modalbody').innerHTML=interfaceSettings();$('modal').showModal()}
function rootShortcut(){return '<a class="card roots-shortcut" href="#roots"><span class="symbol" aria-hidden="true">◇</span><div><h3>'+ui('Мои корни','Köklerim','My roots')+'</h3><p>'+ui('Начни знакомство с языком, где бы ты ни жил.','Nerede yaşarsan yaşa, dilini keşfet.','Discover your heritage language wherever you live.')+'</p></div></a>'}
const ROOT_STARTER=[[0,'merhaba','hello'],[1,'dağ','mountain'],[2,'su','water'],[3,'güneş','sun'],[4,'dil','language'],[5,'çocuk','child'],[6,'el','hand'],[7,'bal','honey'],[10,'baba','father'],[11,'anne','mother'],[12,'ev','house / home'],[15,'kitap','book'], [13,'ekmek','bread'],[14,'süt','milk'],[16,'at','horse'],[17,'köpek','dog'],[19,'göz','eye'],[20,'baş','head'],[21,'bacak','leg'],[18,'kuş','bird'],[22,'bir','one'],[23,'iki','two'],[24,'üç','three'],[25,'dört','four'],[26,'beş','five'],[27,'on','ten'],[28,'bugün','today'],[29,'yarın','tomorrow'],[30,'gece','night'],[32,'beyaz','white'],[33,'siyah','black'],[34,'kırmızı','red'],[35,'sarı','yellow'],[38,'ben','I'],[39,'sen','you (singular)'],[40,'biz','we'],[41,'siz','you (plural / polite)'],[8,'göl','lake'],[94,'yıldız','star'],[95,'kar','snow'],[99,'taş','stone']];
// Draft translations of already reviewed Russian glosses, not new native-language claims.
const EXTRA_GLOSSES=[
 [9,'iyi','good'],[36,'uzun','long'],[37,'kısa','short'],[42,'o','he / she'],[43,'onlar','they'],
 [96,'buz','ice'],[98,'yağmur','rain'],[105,'erkek kardeş','brother'],[106,'kız kardeş','sister'],
 [107,'insan','person'],[110,'et','meat'],[111,'tuz','salt'],[112,'çay','tea'],[114,'elma','apple'],
 [128,'büyük','big'],[129,'küçük','small'],[130,'yeni','new'],[131,'eski','old'],[132,'sıcak','hot'],[133,'soğuk','cold'],
 [TULPAR_ID,'cesur kişi / güçlü, kuvvetli kişi / güçlü adam','brave person / strong, sturdy person / strongman']
];
const REVIEWED_RU_GLOSS_TRANSLATIONS=[[31,"yol","road"],[44,"dağlar","mountains"],[45,"çocuklar","children"],[46,"kitaplar","books"],[47,"evler","houses"],[48,"dağa","to the mountain"],[49,"eve","to the house"],[50,"dağlarda / dağda","in the mountains / on the mountain"],[51,"evde","at home / in the house"],[52,"beni","me"],[53,"seni","you (object)"],[54,"ekmek","bread"],[55,"kartal / çaylak","eagle / kite"],[56,"altı","six"],[57,"yedi","seven"],[58,"sekiz","eight"],[59,"dokuz","nine"],[60,"on bir","eleven"],[61,"on iki","twelve"],[62,"on beş","fifteen"],[63,"on dokuz","nineteen"],[64,"yirmi","twenty"],[65,"otuz","thirty"],[66,"kırk","forty"],[67,"elli","fifty"],[68,"altmış","sixty"],[69,"yetmiş","seventy"],[70,"seksen","eighty"],[71,"doksan","ninety"],[72,"yüz","one hundred"],[73,"bin","one thousand"],[74,"pazartesi","Monday"],[75,"salı","Tuesday"],[76,"çarşamba","Wednesday"],[77,"perşembe","Thursday"],[78,"cuma","Friday"],[79,"cumartesi","Saturday"],[80,"pazar","Sunday"],[81,"hafta","week"],[82,"yıl","year"],[83,"ilkbahar","spring"],[84,"yaz","summer"],[85,"sonbahar","autumn"],[86,"kış","winter"],[87,"ay","month / moon"],[88,"dün","yesterday"],[89,"sabah","morning"],[90,"akşam","evening"],[91,"zaman","time"],[92,"toprak / yer","earth / ground"],[93,"gökyüzü","sky"],[97,"rüzgâr","wind"],[100,"ağaç / odun / ahşap eşya","tree / wood / wooden object"],[101,"erkek","man"],[102,"kadın","woman"],[103,"erkek çocuk / oğul","boy / son"],[104,"kız / kız evlat","girl / daughter"],[108,"halk","people"],[109,"misafir","guest"],[113,"ot","grass"],[115,"ekşi krema","sour cream"],[116,"peynir","cheese"],[117,"yağ","butter / oil"],[118,"hıçın (geleneksel hamur işi)","khychin (traditional flatbread)"],[119,"koyun","sheep"],[120,"keçi","goat"],[121,"inek","cow"],[122,"ayı","bear"],[123,"kurt","wolf"],[124,"tilki","fox"],[125,"yaban tavşanı","hare"],[126,"balık","fish"],[127,"yılan","snake"],[134,"güzel","beautiful"],[135,"acı","bitter"],[136,"tatlı","sweet"],[137,"kim","who"],[138,"ne","what"],[139,"nerede","where"],[140,"ne zaman","when"],[141,"neden","why"],[142,"nasıl","how"],[143,"kaç / ne kadar","how many / how much"],[144,"hangi","which"],[145,"nereden","from where"],[146,"kelime","word"],[147,"sözlük","dictionary"],[148,"tercüman","interpreter / translator"],[149,"bilgi","knowledge"]];
const DRAFT_GLOSSES_31_ROUND2=[[150,"öğretmen","teacher"],[151,"harf","letter (alphabet)"],[152,"sayı","number"],[153,"cevap","answer"],[154,"soru","question"],[155,"al","take"],[156,"ver","give"],[157,"git","go"],[158,"gel","come"],[159,"bak","look"],[160,"bil","know"],[161,"oku","read"],[162,"yaz","write"],[163,"söyle","say"],[164,"iç","drink"],[165,"ye","eat"],[166,"ayağa kalk","stand up"],[167,"otur","sit down"],[168,"uzan","lie down"],[169,"aç","open"],[170,"kapat","close"],[171,"gül","laugh"],[172,"dinle","listen"],[173,"yere","to the ground"],[174,"yerde","on the ground"],[175,"göğe","toward the sky"],[176,"gökte","in the sky"],[177,"kitapta","in the book"],[178,"evden","from the house"],[179,"dağdan","from the mountain"],[180,"gölde","in the lake"],[181,"göle","to the lake"],[182,"atlar","horses"],[183,"köpekler","dogs"],[184,"koyunlar","sheep (plural)"],[185,"keçiler","goats"],[186,"taşlar","stones"],[187,"gözler","eyes"],[188,"eller","hands"],[189,"bacaklar / ayaklar","legs / feet"],[190,"kelimeler","words"],[191,"babam","my father"],[192,"annem","my mother"],[193,"evim","my house / home"],[194,"dilim","my tongue / language"],[195,"kitabım","my book"],[196,"elim","my hand"],[197,"gözüm","my eye"],[198,"başım","my head"],[199,"bacağım / ayağım","my leg / foot"],[200,"teşekkürler","thank you"],[201,"size teşekkür ederim","thank you (polite)"],[202,"hoş geldin","welcome"],[203,"nasılsın?","how are you?"],[204,"nasılsınız?","how are you? (polite)"],[205,"hoş geldiniz","welcome (polite)"],[206,"adın ne?","what is your name?"],[207,"günaydın","good morning"],[208,"iyi günler","good day"],[209,"iyi geceler","good night"],[210,"ben öğrenciyim","I am a student"],[211,"sağlıklıyım","I am healthy"],[212,"evdeyim","I am at home"],[213,"neredesin?","where are you?"],[214,"sen kimsin?","who are you?"],[215,"siz kimsiniz?","who are you? (polite)"],[216,"bu ne?","what is this?"],[217,"o kim?","who is he?"],[218,"ben de","me too"],[219,"sen de","you too"],[220,"evet","yes"],[221,"hayır","no"],[222,"bu","this"],[223,"orada","there"],[224,"burada","here"],[225,"böyle","like this"],[226,"öyle","in that way"],[227,"neredesin?","where are you?"],[228,"ne yapıyorsun?","what are you doing?"],[229,"ne zaman geleceksin?","when will you come?"],[230,"kulak","ear"],[231,"burun","nose"],[232,"ağız","mouth"],[233,"diş","tooth"],[234,"saç","hair"],[235,"yüz","face"],[236,"boyun","neck"],[237,"parmak","finger"],[238,"kalp","heart"],[239,"boynuz","horn"],[240,"kapı","door"],[241,"pencere","window"],[242,"ateş","fire"],[243,"odun","firewood"],[244,"beşik","cradle"],[245,"oda","room"],[246,"araba / kağnı","cart"],[247,"sürülmüş tarla","arable field"],[248,"bahçe","garden"],[249,"çuval","sack"],[250,"fasulye","bean"],[251,"meyve","fruit"],[252,"üzüm","grapes"],[253,"karpuz","watermelon"],[254,"kavun","melon"],[255,"armut","pear"],[256,"soğan","onion"],[257,"sarımsak","garlic"],[258,"buğday","wheat"],[259,"arpa","barley"],[260,"yeşil","green"],[261,"açık mavi","light blue"],[262,"derin","deep"],[263,"yüksek","high / tall"],[264,"alçak","low"],[265,"yumuşak","soft"],[266,"sert","hard"],[267,"dolu","full"],[268,"boş","empty"],[269,"temiz","clean"],[270,"tarla","field"],[271,"kum","sand"],[272,"toprak","soil"],[273,"kaya","rock"],[274,"ağaç","tree"],[275,"çiçek","flower"],[276,"yaprak","leaf"],[277,"kök","root"],[278,"damla","drop"],[279,"bulut","cloud"],[280,"on üç","thirteen"],[281,"on dört","fourteen"],[282,"on altı","sixteen"],[283,"on yedi","seventeen"],[284,"on sekiz","eighteen"],[285,"yirmi bir","twenty-one"],[286,"otuz iki","thirty-two"],[287,"iki yüz","two hundred"],[288,"üç yüz","three hundred"],[289,"iki bin","two thousand"],[290,"koş","run"],[291,"aşağı in","go down"],[292,"dışarı çık","go out"],[293,"içeri gir","come in"],[294,"geri dön","return"],[295,"bul","find"],[296,"ara","search"],[297,"koy","put"],[298,"bak","take a look"],[299,"oyna","play"],[300,"yerden","from the ground"],[301,"gölden","from the lake"],[302,"kitaptan","from the book"],[303,"bahçeden","from the garden"],[304,"odadan","from the room"],[305,"kayadan","from the rock"],[306,"elden","from the hand"],[307,"bugünden itibaren","from today onward"],[308,"geceden","from the night"],[309,"oradan","from there"],[310,"baban","your father"],[311,"annen","your mother"],[312,"evin","your house / home"],[313,"dilini","your tongue / language (accusative)"],[314,"kitabın","your book"],[315,"elin","your hand"],[316,"gözün","your eye"],[317,"başın","your head"],[318,"bacağın / ayağın","your leg / foot"],[319,"sözüm","my word"],[320,"giysi","clothing"],[321,"gömlek","shirt"],[322,"pantolon","trousers"],[323,"kürk manto","fur coat"],[324,"keçe kepenek","traditional felt cloak"],[325,"şapka","hat"],[326,"keçe şapka","felt hat"],[327,"ayakkabı","shoe"],[328,"çizme","boot"],[329,"düğme","button"]];
const DRAFT_GLOSSES_31_ROUND3=[[330,"eşarp / başörtüsü","scarf / headscarf"],[331,"eldiven","glove"],[332,"atkı","scarf"],[333,"bilezik","bracelet"],[334,"yüzük","ring"],[335,"küpe","earring"],[336,"yün","wool"],[337,"deri","skin / leather"],[338,"kumaş","fabric"],[339,"elbise","dress"],[340,"kedi","cat"],[341,"tavuk","hen"],[342,"eşek","donkey"],[343,"öküz","ox"],[344,"koç","ram"],[345,"boğa","bull"],[346,"buzağı","calf"],[347,"kuzu","lamb"],[348,"oğlak","kid (young goat)"],[349,"tay","foal"],[350,"fare","mouse"],[351,"kirpi","hedgehog"],[352,"porsuk","badger"],[353,"aslan","lion"],[354,"yaban domuzu","wild boar"],[355,"domuz","pig"],[356,"geyik","deer"],[357,"pars / leopar","leopard"],[358,"fil","elephant"],[359,"maymun","monkey"],[360,"kemik","bone"],[361,"kan","blood"],[362,"kanat","wing"],[363,"ense","back of the head"],[364,"çene","chin"],[365,"diz","knee"],[366,"el bileği","wrist"],[367,"ayak bileği","ankle"],[368,"göğüs","chest"],[369,"küçük dil / dilcik","uvula / little tongue"],[370,"demir","iron"],[371,"altın","gold"],[372,"gümüş","silver"],[373,"iğne","needle"],[374,"anahtar","key"],[375,"halı","carpet"],[376,"sepet","basket"],[377,"lamba","lamp"],[378,"usta","master craftsman"],[379,"demirci","blacksmith"],[380,"yemek","food"],[381,"besin","food / nourishment"],[382,"un","flour"],[383,"tuzlu","salty"],[384,"misafir ağırlayan ev sahibi","host"],[385,"çiftçi","farmer"],[386,"hayvan sürüsü / çiftlik hayvanları","livestock"],[387,"dükkân","shop"],[388,"ayran","ayran"],[389,"kazan","cauldron"],[390,"dede","grandfather"],[391,"nine / büyükanne","grandmother"],[392,"arkadaş","friend"],[393,"yoldaş","companion"],[394,"akraba","relative"],[395,"soy / soyadı","clan / surname"],[396,"aile","family"],[397,"büyük / kıdemli kişi","elder / senior"],[398,"küçük çocuk","small child"],[399,"gençlik","youth"],[400,"deniz","sea"],[401,"vadi","valley"],[402,"tepe","hill"],[403,"şehir","city"],[404,"köy","village"],[405,"yer","place"],[406,"geniş","wide"],[407,"dar","narrow"],[408,"uzak","distant"],[409,"yakın","near"],[410,"yaşam","life"],[411,"ruh","soul"],[412,"akıl","mind / reason"],[413,"fikir","opinion"],[414,"işaret","sign"],[415,"doğru","correct"],[416,"yalan","lie / falsehood"],[417,"yemin","oath"],[418,"iş","work"],[419,"umut","hope"],[420,"çok","much / many"],[421,"az","little / few"],[422,"çok","very"],[423,"ikişer","two each"],[424,"birer","one each"],[425,"her","each / every"],[426,"hepsi","all"],[427,"bütün","whole"],[428,"yarım","half"],[429,"en","most (superlative)"],[430,"anla","understand"],[431,"say","count"],[432,"öğren","learn"],[433,"öğret","teach"],[434,"hatırla / ezberle","remember / memorize"],[435,"unut","forget"],[436,"sor","ask"],[437,"seç","choose"],[438,"ekle","add"],[439,"çalış","work"],[440,"sevin","rejoice"],[441,"saygı göster","respect"],[442,"ol","be"],[443,"yap","do / make"],[444,"sakla","keep / preserve"],[445,"temizle","clean"],[446,"başla","start"],[447,"tut","hold"],[448,"kaldır","lift"],[449,"topla","gather"],[450,"gidiyorum","I am going"],[451,"gidiyorsun","you are going"],[452,"gidiyor","he is going"],[453,"gidiyoruz","we are going"],[454,"gidiyorsunuz","you are going (plural / polite)"],[455,"gidiyorlar","they are going"],[456,"geliyorum","I am coming"],[457,"geliyorsun","you are coming"],[458,"geliyor","he is coming"],[459,"geliyorlar","they are coming"],[460,"okuyorum","I am reading"],[461,"okuyorsun","you are reading"],[462,"okuyor","he is reading"],[463,"okuyoruz","we are reading"],[464,"okuyorsunuz","you are reading (plural / polite)"],[465,"okuyorlar","they are reading"],[466,"yazıyorum","I am writing"],[467,"yazıyorsun","you are writing"],[468,"yazıyor","he is writing"],[469,"yazıyoruz","we are writing"],[470,"gitmiyorum","I am not going"],[471,"gitmiyorsun","you are not going"],[472,"gitmiyor","he is not going"],[473,"gelmiyorum","I am not coming"],[474,"gelmiyorsun","you are not coming"],[475,"gelmiyor","he is not coming"],[476,"bilmiyorum","I do not know"],[477,"bilmiyorsun","you do not know"],[478,"bilmiyor","he does not know"],[479,"anlamıyorum","I do not understand"],[480,"anlıyorum","I understand"],[481,"biliyorum","I know"],[482,"biliyorsun","you know"],[483,"kitap okuyorum","I am reading a book"],[484,"bir kelime yazıyorum","I am writing a word"],[485,"dil öğreniyorum","I am learning a language"],[486,"bu bir kitap","this is a book"],[487,"bu bir kelime","this is a word"],[488,"bu bir dil","this is a language"],[489,"çok teşekkür ederim","thank you very much"],[490,"yirmi iki","twenty-two"],[491,"yirmi üç","twenty-three"],[492,"yirmi dört","twenty-four"],[493,"otuz bir","thirty-one"],[494,"kırk bir","forty-one"],[495,"elli iki","fifty-two"],[496,"altmış üç","sixty-three"],[497,"yetmiş dört","seventy-four"],[498,"doksan beş","ninety-five"],[499,"dört yüz","four hundred"],[500,"ile / ve","with / and"],[501,"de / da","too / also"],[502,"ve","and"],[503,"veya","or"],[504,"sonra","then"],[505,"için","for"],[506,"kadar","until / up to"],[507,"gibi","like / similar to"],[508,"birlikte","together"],[509,"yok","there is not / absent"],[510,"kuzey","north"],[511,"güney","south"],[512,"doğu","east"],[513,"batı","west"],[514,"yukarı","up"],[515,"aşağı","down"],[516,"sağa","to the right"],[517,"sola","to the left"],[518,"ileri","forward"],[519,"geri","backward"],[520,"bu yıl","this year"],[521,"geçen yıl","last year"],[522,"şafak","dawn"],[523,"öğle","noon"],[524,"akşam","evening"],[525,"şimdi","now"],[526,"tam şu anda","right now"],[527,"önceden","before / earlier"],[528,"daha sonra","later"],[529,"sonra","after"],[530,"saat","hour"],[531,"dakika","minute"],[532,"saniye","second"],[533,"kere","time (occasion)"],[534,"bir kere","once"],[535,"iki kere","twice"],[536,"üç kere","three times"],[537,"her gün","every day"],[538,"çok önce","long ago"],[539,"çok zaman","a lot of time"],[540,"masa","table"],[541,"sandalye","chair"],[542,"bank / oturak","bench"],[543,"yatak","bed / bedding"],[544,"battaniye","blanket"],[545,"sandık","chest (storage)"],[546,"ayna","mirror"],[547,"divan / sedir","daybed"],[548,"dolap","cupboard"],[549,"kanca","hook"],[550,"kaşık","spoon"],[551,"çatal","fork"],[552,"bıçak","knife"],[553,"tabak","plate"],[554,"leğen","basin"],[555,"sahan / tabak","dish"],[556,"kova","bucket"],[557,"elek","sieve"],[558,"şişe","bottle"],[559,"havan","mortar"],[560,"pişir","cook"],[561,"kaynat","boil"],[562,"kes","cut"],[563,"böl","divide"],[564,"karıştır","mix"],[565,"dök","pour"],[566,"sür","spread"],[567,"yıka","wash"],[568,"ısıt","heat"],[569,"soğut","cool"],[570,"karga","crow"],[571,"kırlangıç","swallow"],[572,"bülbül","nightingale"],[573,"kaz","goose"],[574,"turna","crane (bird)"],[575,"güvercin","pigeon / dove"],[576,"horoz","rooster"],[577,"bıldırcın","quail"],[578,"yuva","nest"],[579,"yumurta","egg"],[580,"sinek","fly"],[581,"sivrisinek","mosquito"],[582,"solucan","worm"],[583,"kurbağa","frog"],[584,"pire","flea"],[585,"örümcek","spider"],[586,"kelebek","butterfly"],[587,"karınca","ant"],[588,"kertenkele","lizard"],[589,"çok ayaklı","centipede / millipede"],[590,"aşçı","cook (person)"],[591,"çoban","shepherd"],[592,"çiftçi","farmer"],[593,"değirmenci","miller"],[594,"yazar","writer"],[595,"şarkıcı","singer"],[596,"ressam","painter / artist"],[597,"duvarcı","mason"],[598,"şair","poet"],[599,"doktor","doctor"],[600,"onun / onu","his / her"],[601,"bizi / bizim","us / our"],[602,"sizi / sizin","you / your (plural / polite)"],[603,"onların / onları","their / them"],[604,"benim adım","my name"],[605,"senin adın","your name"],[606,"onun adı","his name"],[607,"bizim köyümüz","our village"],[608,"sizin köyünüz","your village (plural / polite)"],[609,"onların evleri","their houses"],[610,"bana","to me"],[611,"sana","to you"],[612,"ona","to him / her"],[613,"bize","to us"],[614,"size","to you (plural / polite)"],[615,"onlara","to them"],[616,"bana ver","give me"],[617,"sana söylüyorum","I am telling you"],[618,"bize gel","come to us"],[619,"onlara söyle","tell them"],[620,"bende","with me / I have"],[621,"sende","with you / you have"],[622,"bizde","with us / we have"],[623,"sizde","with you / you have (plural / polite)"],[624,"onlarda","with them / they have"],[625,"bir kitabım var","I have a book"],[626,"suyun var","you have water"],[627,"çayımız var","we have tea"],[628,"atınız var","you have a horse (plural / polite)"],[629,"evleri var","they have a house"],[630,"benden","from me"],[631,"senden","from you"],[632,"bizden","from us"],[633,"sizden","from you (plural / polite)"],[634,"onlardan","from them"],[635,"buradan","from here"],[636,"benden al","take it from me"],[637,"bizden al","take it from us"],[638,"sizden geldi","he came from you"],[639,"bundan sonra","after this"],[640,"benimle","with me"],[641,"seninle","with you"],[642,"onunla","with him / her"],[643,"bizimle","with us"],[644,"sizinle","with you (plural / polite)"],[645,"onlarla","with them"],[646,"babam ve annem","my father and mother"],[647,"erkek kardeşimle","with my brother"],[648,"arkadaşımla","with my friend"],[649,"çocuklarla","with children"]];
const DRAFT_GLOSSES_31_ROUND4=[[650,"girin","come in (polite)"],[651,"oturun","sit down (polite)"],[652,"söyleyin","say (polite)"],[653,"verin","give (polite)"],[654,"gelin","come (polite)"],[655,"affedersiniz","excuse me"],[656,"bakın","look (polite)"],[657,"dinleyin","listen (polite)"],[658,"saklayın","keep / save (polite)"],[659,"okuyun","read (polite)"],[660,"beyaz kar","white snow"],[661,"siyah at","black horse"],[662,"büyük ev","big house"],[663,"küçük çocuk","small child"],[664,"yeni kitap","new book"],[665,"eski ev","old house"],[666,"sıcak çay","hot tea"],[667,"soğuk su","cold water"],[668,"tatlı elma","sweet apple"],[669,"yüksek dağ","high mountain"],[670,"ben gittim","I went"],[671,"sen gittin","you went (singular)"],[672,"o gitti","he went"],[673,"biz gittik","we went"],[674,"siz gittiniz","you went (plural / polite)"],[675,"onlar gittiler","they went"],[676,"ben geldim","I came"],[677,"sen geldin","you came (singular)"],[678,"o geldi","he came"],[679,"biz geldik","we came"],[680,"yirmi beş","twenty-five"],[681,"yirmi altı","twenty-six"],[682,"otuz beş","thirty-five"],[683,"kırk iki","forty-two"],[684,"elli üç","fifty-three"],[685,"altmış beş","sixty-five"],[686,"yetmiş altı","seventy-six"],[687,"doksan bir","ninety-one"],[688,"beş yüz","five hundred"],[689,"üç bin","three thousand"],[690,"âdet","custom"],[691,"onur","honor"],[692,"şarkı","song"],[693,"şiir","poem"],[694,"dağ halkı","mountain people"],[695,"kutlama","celebration"],[696,"müzik aleti","musical instrument"],[697,"dans","dance"],[698,"tarih","history"],[699,"kültür","culture"],[700,"orman / dağ ormanı","forest / mountain forest"],[701,"mağara","cave"],[702,"dağ geçidi","mountain pass"],[703,"dağ sırtı","mountain ridge"],[704,"bozkır","steppe"],[705,"buzul","glacier"],[706,"pınar","spring (water)"],[707,"dalga","wave"],[708,"kıyı","shore / bank"],[709,"ova","plain"],[710,"hava / hava durumu","air / weather"],[711,"kar fırtınası","blizzard"],[712,"sis","fog"],[713,"çiy","dew"],[714,"kırağı","hoarfrost"],[715,"yıldırım","lightning"],[716,"duman","smoke"],[717,"kül","ash"],[718,"çamur","mud"],[719,"doğa","nature"],[720,"bitki","plant"],[721,"tahıl tanesi","grain"],[722,"dal","branch"],[723,"ağaç kabuğu","bark"],[724,"meşe","oak"],[725,"huş","birch"],[726,"çam","pine"],[727,"söğüt","willow"],[728,"darı","millet"],[729,"kuru ot","hay"],[730,"yerleşim yeri","settlement"],[731,"mahalle","neighborhood"],[732,"sokak","street"],[733,"avlu","courtyard"],[734,"avlu kapısı","gate"],[735,"köprü","bridge"],[736,"meydan","square (public)"],[737,"kuyu","well"],[738,"değirmen","mill"],[739,"pazar","market"],[740,"duvar","wall"],[741,"merdiven","stairs / ladder"],[742,"köşe","corner"],[743,"eşik","threshold"],[744,"kapı kilidi","door lock"],[745,"sürgü","bolt (door)"],[746,"çatı arası","attic"],[747,"ocak","hearth"],[748,"sundurma / depo","shed"],[749,"çit","fence"],[750,"para","money"],[751,"fiyat","price"],[752,"borç","debt"],[753,"mağaza satıcısı","shop assistant"],[754,"yük","cargo / load"],[755,"eşya","thing / object"],[756,"top","ball"],[757,"kâğıt","paper"],[758,"kalem","pen"],[759,"ip / halat","rope"],[760,"komşu","neighbor"],[761,"yakın arkadaş","close friend"],[762,"dostluk","friendship"],[763,"topluluk","community"],[764,"aksakal / yaşlı önder","elder"],[765,"toplantı","meeting"],[766,"bayram","holiday / festival"],[767,"hayır duası","blessing"],[768,"itibar / hürmet","honor / esteem"],[769,"misafirlik","visiting as a guest"],[770,"saygı","respect"],[771,"sabır","patience"],[772,"insanlık / insaniyet","humanity / humaneness"],[773,"terbiye","good manners"],[774,"utanç / vicdan","shame / conscience"],[775,"sevinç","joy"],[776,"üzüntü","sadness"],[777,"öfke","anger"],[778,"korku","fear"],[779,"zevk","pleasure"],[780,"bilim","science"],[781,"bilim insanı","scholar / scientist"],[782,"araştırma","research"],[783,"sınama","trial / test"],[784,"hesap","calculation"],[785,"sayma","counting"],[786,"ders","lesson"],[787,"defter","notebook"],[788,"öğrenci","pupil / student"],[789,"eğitim","education"],[790,"yuvarlak","round"],[791,"kalın","thick (object)"],[792,"ince","thin (object)"],[793,"pürüzsüz","smooth"],[794,"kuru","dry"],[795,"ıslak","wet"],[796,"kirli","dirty"],[797,"aydınlık","light / bright"],[798,"karanlık","dark"],[799,"açık","open"],[800,"yanlış","incorrect"],[801,"gerçek","true"],[802,"benzer","similar"],[803,"biraz","a little"],[804,"uygun","suitable"],[805,"zor","difficult"],[806,"kolay","easy"],[807,"hazır","ready"],[808,"gerekli","necessary"],[809,"bilinen","known"],[810,"tat","taste"],[811,"lezzetli","tasty"],[812,"tuzsuz","unsalted"],[813,"tatsız","tasteless"],[814,"koku","smell"],[815,"hoş kokulu","fragrant"],[816,"çiğ","raw"],[817,"pişmiş","cooked"],[818,"çürük","rotten"],[819,"ılık","warm"],[820,"ölçü","measure"],[821,"terazi","scales"],[822,"adım","step"],[823,"karış","handspan"],[824,"arşın","arshin (historical unit)"],[825,"dilim","slice"],[826,"parça","piece"],[827,"pay","share / portion"],[828,"çift","pair"],[829,"avuç","handful"],[830,"aygır","stallion"],[831,"kısrak","mare"],[832,"at sürüsü","herd of horses"],[833,"doru","bay (horse)"],[834,"gri","gray"],[835,"alaca","piebald"],[836,"dizginli başlık / gem","bridle"],[837,"üzengi","stirrup"],[838,"yular","halter"],[839,"nal","horseshoe"],[840,"konuşmak / söylemek","to speak / say"],[841,"sormak","to ask"],[842,"bilmek","to know"],[843,"anlamak","to understand"],[844,"düşünmek","to reflect"],[845,"tanımak","to recognize"],[846,"görmek","to see"],[847,"duymak","to hear"],[848,"göstermek","to show"],[849,"anlatmak","to tell"],[850,"gitmek","to go / walk"],[851,"gelmek","to come"],[852,"adım atmak","to step"],[853,"gezmek","to walk / stroll"],[854,"taşınmak","to move (residence)"],[855,"girmek","to enter"],[856,"çıkmak","to exit"],[857,"yükselmek","to ascend"],[858,"durmak","to stop"],[859,"beklemek","to wait"],[860,"açmak","to open"],[861,"kapatmak","to close"],[862,"yıkamak","to wash"],[863,"yüzünü yıkamak","to wash one's face"],[864,"pişirmek","to cook"],[865,"yemek","to eat"],[866,"içmek","to drink"],[867,"uyumak","to sleep"],[868,"giyinmek","to get dressed"],[869,"kesmek","to cut"],[870,"okumak / öğrenim görmek","to read / study"],[871,"yazmak","to write"],[872,"çalışmak","to work"],[873,"emek vermek","to labor"],[874,"öğretmek","to teach"],[875,"öğrenmek","to learn"],[876,"büyümek","to grow"],[877,"yetiştirmek","to grow / raise"],[878,"düzeltmek","to correct"],[879,"bitmek","to end"],[880,"sevmek / istemek","to love / want"],[881,"gülmek","to laugh"],[882,"selamlaşmak","to greet"],[883,"buluşmak","to meet"],[884,"affetmek","to forgive"],[885,"anlaşmak","to agree"],[886,"yardım etmek","to help"],[887,"unutmak","to forget"],[888,"inanmak","to believe"],[889,"göndermek","to send"],[890,"almak / satın almak","to take / buy"],[891,"vermek","to give"],[892,"olmak","to be"],[893,"yapmak","to do / make"],[894,"bulmak","to find"],[895,"ödemek","to pay"],[896,"satmak","to sell"],[897,"saymak","to count"],[898,"şarkı söylemek","to sing"],[899,"dans etmek","to dance"],[900,"ağır","heavy"],[901,"hafif","light (weight)"],[902,"yavaş","slow"],[903,"hızlı","fast"],[904,"kaynar","boiling hot"],[905,"serin","cool"],[906,"pahalı","expensive"],[907,"ucuz","cheap"],[908,"şaşırtıcı","amazing"],[909,"harika","wonderful"],[910,"akıllı","smart"],[911,"neşeli","joyful"],[912,"mutlu","happy"],[913,"üzgün","sad"],[914,"sakin","calm"],[915,"cesur","brave"],[916,"saygın","respected"],[917,"iyi kalpli","kind"],[918,"cömert","generous"],[919,"özgür","free"],[920,"büyük kitap","big book"],[921,"küçük kitap","small book"],[922,"yeni defter","new notebook"],[923,"eski defter","old notebook"],[924,"zor ders","difficult lesson"],[925,"kolay ders","easy lesson"],[926,"kâğıt yaprakları","sheets of paper"],[927,"defterler","notebooks"],[928,"kalemler","pens"],[929,"sözlükler","dictionaries"],[930,"avluda","in the courtyard"],[931,"sokakta","in the street"],[932,"pazarda","at the market"],[933,"köyde","in the village"],[934,"şehirde","in the city"],[935,"değirmende","at the mill"],[936,"meydanda","in the square"],[937,"ormanda","in the forest"],[938,"kayada","on the rock"],[939,"depoda","in the shed"],[940,"köye","to the village"],[941,"köyden","from the village"],[942,"avluya","into the courtyard"],[943,"avludan","from the courtyard"],[944,"pazara","to the market"],[945,"pazardan","from the market"],[946,"şehre","to the city"],[947,"şehirden","from the city"],[948,"odaya","into the room"],[949,"ormandan","from the forest"],[950,"ilkbaharda","in spring"],[951,"yazın","in summer"],[952,"sonbaharda","in autumn"],[953,"kışın","in winter"],[954,"akşamleyin","in the evening"],[955,"geceleyin","at night"],[956,"sabahleyin","in the morning"],[957,"bu yıl","this year"],[958,"bu ay","this month"],[959,"bu hafta","this week"],[960,"defterim","my notebook"],[961,"kalemim","my pen"],[962,"adım / atım","my name / my horse"],[963,"erkek kardeşim","my brother"],[964,"kız kardeşim","my sister"],[965,"arkadaşım","my friend"],[966,"köyüm","my village"],[967,"yolum","my road"],[968,"sözlüğüm","my dictionary"],[969,"şarkım","my song"],[970,"bu ev","this house"],[971,"bu çocuk","this child"],[972,"bu kitap","this book"],[973,"bu dağ","this mountain"],[974,"bu at","this horse"],[975,"bu yol","this road"],[976,"bu kelime","this word"],[977,"bu gün","this day"],[978,"bu göl","this lake"],[979,"bu ağaç","this tree"],[980,"kitap oku","read a book"],[981,"kelime yaz","write a word"],[982,"su iç","drink water"],[983,"çay iç","drink tea"],[984,"kapıyı aç","open the door"],[985,"kapıyı kapat","close the door"],[986,"eve git","go home"],[987,"buraya gel","come here"],[988,"burada otur","sit here"],[989,"kelimeyi söyle","say the word"],[990,"birinci","first"],[991,"ikinci","second"],[992,"üçüncü","third"],[993,"dördüncü","fourth"],[994,"beşinci","fifth"],[995,"altıncı","sixth"],[996,"yedinci","seventh"],[997,"sekizinci","eighth"],[998,"dokuzuncu","ninth"],[999,"onuncu","tenth"]];
const DRAFT_GLOSSES_31_ROUND5=[[1000,"haber / hikâye","news / story"],[1001,"konuşma","conversation"],[1002,"sohbet","conversation / chat"],[1003,"ses","sound"],[1004,"zil","bell / ring"],[1005,"rica","request"],[1006,"bildirim","message / notification"],[1007,"tanışma","acquaintance / introduction"],[1008,"his","sensation"],[1009,"anlayış","understanding"],[1010,"hafıza","memory"],[1011,"anıt","monument"],[1012,"hata","mistake"],[1013,"başlangıç","beginning"],[1014,"örnek","example / model"],[1015,"anlam","meaning"],[1016,"önemli","important"],[1017,"ilginç","interesting"],[1018,"ilgi","interest"],[1019,"derece / seviye","degree / level"],[1020,"ustalık","mastery"],[1021,"maharet","skillfulness"],[1022,"meslek / faaliyet alanı","profession / field of activity"],[1023,"yaratıcılık","creativity"],[1024,"resim","picture / painting"],[1025,"sahne","stage"],[1026,"bayrak","flag"],[1027,"alfabe","alphabet"],[1028,"vatan","homeland"],[1029,"yeryüzü","earth / earthly world"],[1030,"gözlük","glasses"],[1031,"cep","pocket"],[1032,"sopa","stick"],[1033,"çadır","tent"],[1034,"kütüphane","library"],[1035,"bina","building"],[1036,"daire","apartment"],[1037,"sıra","queue"],[1038,"yol arkadaşı","companion"],[1039,"yolculuk","journey"],[1040,"durak","stop (place)"],[1041,"dinlenme","rest"],[1042,"ada","island"],[1043,"derinlik","depth"],[1044,"geniş alan","open space"],[1045,"boyut","size"],[1046,"akıntı","current / flow"],[1047,"toz","dust"],[1048,"konuşmak","to converse"],[1049,"tanışmak","to get acquainted"],[1050,"bildirmek","to inform"],[1051,"çağırmak","to call / summon"],[1052,"hissetmek","to feel"],[1053,"anlamak","to understand"],[1054,"işaretlemek","to mark / note"],[1055,"görünmek","to be visible"],[1056,"ikna etmek","to convince"],[1057,"aramak","to search"],[1058,"düzenlemek","to organize"],[1059,"kullanmak","to use"],[1060,"değiştirmek","to change (something)"],[1061,"değişmek","to change (oneself)"],[1062,"geri vermek","to return (something)"],[1063,"korumak","to protect / preserve"],[1064,"taşımak","to transfer / carry"],[1065,"yanılmak","to make a mistake"],[1066,"kalmak","to remain"],[1067,"dinlenmek","to rest"],[1068,"gitmek / ayrılmak","to leave"],[1069,"geçmek","to pass"],[1070,"zıplamak","to jump"],[1071,"taşımak","to carry"],[1072,"toplamak","to collect"],[1073,"bırakmak","to leave (something)"],[1074,"durdurmak","to stop (something)"],[1075,"acele etmek","to hurry"],[1076,"dayanmak","to endure"],[1077,"ayrı","separate"],[1078,"başka","other"],[1079,"gereksiz","unnecessary"],[1080,"kuru","dry"],[1081,"sakin","calm"],[1082,"keskin","sharp"],[1083,"saygın","respected"],[1084,"sorumlu","responsible"],[1085,"ünlü","famous"],[1086,"yöntem","method"],[1087,"imkân","possibility"],[1088,"mümkün","possibly"],[1089,"başka türlü","differently"],[1090,"aniden","suddenly"],[1091,"her yerde","everywhere"],[1092,"her zaman","always"],[1093,"bazen","sometimes"],[1094,"yine de","nevertheless"],[1095,"daha büyük","bigger"],[1096,"daha küçük","smaller"],[1097,"daha kısa","shorter"],[1098,"daha fazla","more (quantity)"],[1099,"daha yavaş","more slowly"],[1100,"babası","his father"],[1101,"annesi","his mother"],[1102,"evi","his house"],[1103,"dili","his language"],[1104,"kitabı","his book"],[1105,"eli","his hand"],[1106,"gözü","his eye"],[1107,"başı","his head"],[1108,"ayağı","his leg"],[1109,"sözü","his word"],[1110,"kitabım yok","I have no book"],[1111,"suyun yok","you have no water"],[1112,"çayımız yok","we have no tea"],[1113,"atınız yok","you have no horse (plural / polite)"],[1114,"evleri yok","they have no house"],[1115,"kitap var","there is a book"],[1116,"su var","there is water"],[1117,"çay var","there is tea"],[1118,"kitap yok","there is no book"],[1119,"su yok","there is no water"],[1120,"eve gidiyorum","I am going home"],[1121,"köye gidiyorsun","you are going to the village"],[1122,"şehre gidiyor","he is going to the city"],[1123,"pazara gidiyoruz","we are going to the market"],[1124,"buraya geliyorsunuz","you come here (plural / polite)"],[1125,"oraya gidiyorlar","they are going there"],[1126,"eve geldim","I came home"],[1127,"köye gittin","you went to the village"],[1128,"buraya geldi","he came here"],[1129,"eve geldik","we came home"],[1130,"su içiyorum","I am drinking water"],[1131,"çay içiyorsun","you are drinking tea"],[1132,"kitap okuyor","he is reading a book"],[1133,"kitap okuyoruz","we are reading a book"],[1134,"kelime yazıyorsunuz","you are writing a word (plural / polite)"],[1135,"kitap okuyorlar","they are reading a book"],[1136,"kelimeyi biliyorum","I know the word"],[1137,"dili biliyorsun","you know the language"],[1138,"bu kelimeyi anlıyorum","I understand this word"],[1139,"kelimeyi bilmiyor","he does not know the word"],[1140,"anne baba","parents"],[1141,"atalar","ancestors"],[1142,"erkek torun","grandson"],[1143,"gelin","daughter-in-law"],[1144,"damat","son-in-law"],[1145,"kayınpeder","father-in-law"],[1146,"üvey baba","stepfather"],[1147,"elti","sister-in-law (husband's brother's wife)"],[1148,"bacanak","co-brother-in-law (husband of wife's sister)"],[1149,"oğul / erkek çocuk","son / boy"],[1150,"babanın erkek kardeşi","father's brother"],[1151,"annenin erkek kardeşi","mother's brother"],[1152,"babanın kız kardeşi","father's sister"],[1153,"annenin kız kardeşi","mother's sister"],[1154,"amca","paternal uncle"],[1155,"dayı","maternal uncle"],[1156,"alın","forehead"],[1157,"kaş","eyebrow"],[1158,"kirpik","eyelash"],[1159,"dudak","lip"],[1160,"bıyık","mustache"],[1161,"sakal","beard"],[1162,"tırnak","fingernail"],[1163,"avuç içi","palm (hand)"],[1164,"koltuk altı","armpit"],[1165,"dirsek","elbow"],[1166,"omuz","shoulder"],[1167,"sırt","back"],[1168,"boğaz","throat"],[1169,"karın","belly / abdomen"],[1170,"bel","lower back"],[1171,"uyluk","thigh"],[1172,"ayak tabanı","sole (foot)"],[1173,"karaciğer","liver"],[1174,"akciğerler","lungs"],[1175,"böbrek","kidney"],[1176,"keçe","felt"],[1177,"alaca keçe","multicolored felt"],[1178,"dikilmiş desenli keçe","felt with a sewn-on pattern"],[1179,"kesilerek biçimlendirilmiş keçe","cut-pattern felt"],[1180,"desenli keçe","patterned felt"],[1181,"raf için keçe","felt for a shelf"],[1182,"yatay çubuk için keçe","felt for a crossbar"],[1183,"kumaş / bez","cloth / fabric"],[1184,"kurdele","ribbon"],[1185,"ayakkabıcı","shoemaker"],[1186,"kürek","shovel"],[1187,"çekiç","hammer"],[1188,"testere","saw"],[1189,"biz","awl"],[1190,"makas","scissors"],[1191,"dirgen","pitchfork"],[1192,"tırpan","scythe"],[1193,"eğe","file (tool)"],[1194,"tırmık","rake"],[1195,"keser","adze"],[1196,"büyükbaş hayvanlar","cattle"],[1197,"sürü","herd"],[1198,"koyun yetiştiricisi","sheep farmer"],[1199,"hayvan yetiştiricisi","livestock farmer"],[1200,"otlatma","grazing"],[1201,"uzak mera","remote pasture"],[1202,"ağıl / hayvan bölmesi","livestock pen"],[1203,"yazlık mera","summer pasture"],[1204,"kışlık mera","winter pasture"],[1205,"süt kabı","milk vessel"],[1206,"katır","mule"],[1207,"manda","buffalo"],[1208,"yabani hayvan","wild animal"],[1209,"sansar","marten"],[1210,"sincap (eskimiş)","squirrel (archaic)"],[1211,"vaşak","lynx"],[1212,"su samuru","otter"],[1213,"hayvan","animal"],[1214,"hayvan / çiftlik hayvanı","animal / livestock"],[1215,"bir yaşında koyun","yearling sheep"],[1216,"birkaç","several"],[1217,"hepsi","all of them"],[1218,"her (tekrar belirtir)","each / every (repetition)"],[1219,"bütünüyle","entirely"],[1220,"yarım","half"],[1221,"daha fazla","more"],[1222,"fazladan / fazla","extra / excess"],[1223,"daha az","less"],[1224,"biraz daha az","a little less"],[1225,"yeterince / tamamen","enough / completely"],[1226,"raf","shelf"],[1227,"otel","hotel"],[1228,"kale","fortress"],[1229,"kayık","boat"],[1230,"gemi","ship"],[1231,"taş çit","stone fence"],[1232,"deri tulum","hide bag"],[1233,"küçük kese","small pouch"],[1234,"oyuncak","toy"],[1235,"yatak","bed / bedding"],[1236,"fiil","verb"],[1237,"edebiyat","literature"],[1238,"okuryazar","literate"],[1239,"antik / eski","ancient"],[1240,"günlük","diary"],[1241,"çizgi / iz","line / trace"],[1242,"tavsiye","advice"],[1243,"karar","decision"],[1244,"düzen","order"],[1245,"kural","rule"],[1246,"işçi","worker"],[1247,"yardım","help"],[1248,"yardımcı","helper"],[1249,"eşitlik","equality"],[1250,"birlik","unity"],[1251,"kuşak","generation"],[1252,"gençlik","youth"],[1253,"barış / huzur","peace / tranquility"],[1254,"görev","task / errand"],[1255,"yetenek","ability"],[1256,"yerel","local"],[1257,"özel / kişisel","special / personal"],[1258,"yetenekli","capable / talented"],[1259,"uygun / elverişli","suitable / fit"],[1260,"yararlı","useful"],[1261,"anlaşılır","understandable"],[1262,"buzlu","icy"],[1263,"karlı","snowy"],[1264,"bugünkü","today's"],[1265,"yeniden","anew"],[1266,"hareket etmek","to move"],[1267,"uçmak","to fly"],[1268,"ata binmek","to mount a horse"],[1269,"ulaşmak","to reach"],[1270,"yaratmak / hoşuna gitmek","to create / appeal to"],[1271,"eklemek","to add"],[1272,"düşmek / inmek","to fall / descend"],[1273,"değişmek","to change"],[1274,"istemek / rica etmek","to ask for"],[1275,"dinlemek","to listen"],[1276,"tutmak","to hold"],[1277,"koymak","to put"],[1278,"yatmak","to lie down"],[1279,"oturmak","to sit"],[1280,"hazırlamak","to prepare"],[1281,"sağmak","to milk"],[1282,"biçmek","to mow"],[1283,"çıkarmak","to remove / take off"],[1284,"toplanmak","to gather / get ready"],[1285,"içinde","inside"],[1286,"içine","into"],[1287,"dışında","outside"],[1288,"yüzeyinde","on the surface"],[1289,"yüzeyine","onto the surface"],[1290,"önünde","in front of"],[1291,"önüne","forward towards something"],[1292,"arkasında","behind"],[1293,"yanında","beside"],[1294,"ortasında","in the middle"],[1295,"evin içinde","inside the house"],[1296,"evin dışında","outside the house"],[1297,"evin önünde","in front of the house"],[1298,"evin arkasında","behind the house"],[1299,"evin yanında","beside the house"],[1300,"masanın üstünde","on the table"],[1301,"masanın altında","under the table"],[1302,"köyün merkezinde","in the center of the village"],[1303,"babalar","fathers"],[1304,"anneler","mothers"],[1305,"kız kardeşler","sisters"],[1306,"erkek kardeşler","brothers"],[1307,"insanlar","people"],[1308,"öğretmenler","teachers"],[1309,"arkadaşlar","friends"],[1310,"misafirler","guests"],[1311,"erkek çocuklar","boys"],[1312,"kız çocuklar","girls"],[1313,"köyler","villages"],[1314,"şehirler","cities"],[1315,"sokaklar","streets"],[1316,"ağaçlar","trees"],[1317,"kapılar","doors"],[1318,"pencereler","windows"],[1319,"odalar","rooms"],[1320,"köprüler","bridges"],[1321,"göller","lakes"],[1322,"meydanlar","squares (public)"],[1323,"kurtlar","wolves"],[1324,"tilkiler","foxes"],[1325,"yaban tavşanları","hares"],[1326,"ayılar","bears"],[1327,"kuşlar","birds"],[1328,"yıldızlar","stars"],[1329,"bulutlar","clouds"],[1330,"çiçekler","flowers"],[1331,"kayalar","rocks"],[1332,"dallar","branches"],[1333,"masada","on the table"],[1334,"masadan","from the table"],[1335,"pencerede","at the window"],[1336,"pencereden","from the window"],[1337,"kapıda","at the door"],[1338,"kapıdan","from the door"],[1339,"rafta","on the shelf"],[1340,"raftan","from the shelf"],[1341,"avlular","courtyards"],[1342,"avlularda","in the courtyards"],[1343,"biliyor","he knows"],[1344,"biliyoruz","we know"],[1345,"biliyorsunuz","you know (plural / polite)"],[1346,"biliyorlar","they know"],[1347,"bilmiyoruz","we do not know"],[1348,"bilmiyorsunuz","you do not know (plural / polite)"],[1349,"bilmiyorlar","they do not know"],[1350,"yazıyorsunuz","you are writing (plural / polite)"],[1351,"yazıyorlar","they are writing"],[1352,"yazmıyorum","I am not writing"],[1353,"yazmıyorsun","you are not writing"],[1354,"yazmıyor","he is not writing"],[1355,"yazmıyoruz","we are not writing"],[1356,"yazmıyorsunuz","you are not writing (plural / polite)"],[1357,"yazmıyorlar","they are not writing"],[1358,"okumuyorum","I am not reading"],[1359,"okumuyorsun","you are not reading"],[1360,"okumuyor","he is not reading"],[1361,"okumuyoruz","we are not reading"],[1362,"okumuyorsunuz","you are not reading (plural / polite)"],[1363,"okumuyorlar","they are not reading"],[1364,"okudum","I read (past)"],[1365,"okudun","you read (past)"],[1366,"okudu","he read (past)"],[1367,"okuduk","we read (past)"],[1368,"okudunuz","you read (past, plural / polite)"],[1369,"okudular","they read (past)"],[1370,"bana bir kitap ver","give me a book"],[1371,"bana su ver","give me some water"],[1372,"bize söyle","tell us"],[1373,"kitabı aç","open the book"],[1374,"sözlüğü aç","open the dictionary"],[1375,"buraya bak","look here"],[1376,"bana sor","ask me"],[1377,"benimle gel","come with me"],[1378,"kırmızı elma","red apple"],[1379,"yeşil ağaç","green tree"],[1380,"beyaz çiçek","white flower"],[1381,"kara bulut","black cloud"],[1382,"uzun yol","long road"],[1383,"geniş sokak","wide street"],[1384,"derin göl","deep lake"],[1385,"ılık su","warm water"],[1386,"temiz su","clean water"],[1387,"tatlı bal","sweet honey"],[1388,"bektaşi üzümü","gooseberry"],[1389,"çakal eriği","blackthorn"],[1390,"gelincik / haşhaş","poppy"],[1391,"kartopu bitkisi","guelder rose / viburnum"],[1392,"akçaağaç","maple"],[1393,"ince dal","twig"],[1394,"armut","pear"],[1395,"guguk kuşu","cuckoo"],[1396,"saksağan","magpie"],[1397,"tarla kuşu","lark"],[1398,"kuğu","swan"],[1399,"atmaca","hawk"],[1400,"kuzgun","raven"],[1401,"doğan","falcon"],[1402,"ağaçkakan","woodpecker"],[1403,"hindi","turkey (bird)"],[1404,"mısır","corn / maize"],[1405,"patates","potato"],[1406,"lahana","cabbage"],[1407,"domates","tomato"],[1408,"salatalık","cucumber"],[1409,"biber","pepper"],[1410,"erik","plum"],[1411,"kayısı","apricot"],[1412,"meyveler / orman meyveleri","fruit / berries"],[1413,"şeker","sugar"],[1414,"sahanda yumurta","fried eggs"],[1415,"çorba","soup"],[1416,"içli küçük börek","small filled pastry"],[1417,"helva","halva"],[1418,"kahve","coffee"],[1419,"kızarmış hamur parçaları","fried pieces of dough"],[1420,"nişastalı meyve içeceği","kissel (thickened fruit drink)"],[1421,"haşlanmış mısır","boiled corn"],[1422,"böcek","beetle"],[1423,"kaplan","tiger"],[1424,"sincap","squirrel"],[1425,"Avrupa bizonu","European bison"],[1426,"eşek yavrusu","donkey foal"],[1427,"rahvan at","pacer (horse)"],[1428,"yele","mane"],[1429,"kıl / saç","hair"],[1430,"başlık / kapüşon","bashlyk / hood"],[1431,"paçavra","rag"],[1432,"cüzdan","wallet"],[1433,"sundurma","canopy / shelter"],[1434,"kutu","box"],[1435,"kepek","bran"],[1436,"gölge","shadow"],[1437,"hendek","ditch"],[1438,"boğaz","throat"],[1439,"başın tepesi","crown of the head"],[1440,"kahverengi","brown"],[1441,"mavi","blue"],[1442,"pembe","pink"],[1443,"mor","purple"],[1444,"biraz koyu","somewhat dark"],[1445,"açık mavi","light blue"],[1446,"sarı çiçek","yellow flower"],[1447,"kırmızı çiçek","red flower"],[1448,"mavi göl","blue lake"],[1449,"beyaz ekmek","white bread"],[1450,"siyah taş","black stone"],[1451,"yeşil ot","green grass"],[1452,"sarı ot","yellow grass"],[1453,"mavi su","blue water"],[1454,"küçük cüzdan","small wallet"],[1455,"büyük kutu","big box"],[1456,"küçük taş","small stone"],[1457,"büyük taş","big stone"],[1458,"uzun ince dal","long twig"],[1459,"kısa yol","short road"],[1460,"küçük göl","small lake"],[1461,"büyük göl","big lake"],[1462,"üç elma","three apples"],[1463,"dört elma","four apples"],[1464,"beş elma","five apples"],[1465,"on elma","ten apples"],[1466,"üç ağaç","three trees"],[1467,"dört ağaç","four trees"],[1468,"beş ağaç","five trees"],[1469,"on ağaç","ten trees"],[1470,"lahana başları","heads of cabbage"],[1471,"bektaşi üzümleri","gooseberries"],[1472,"armutlar","pears"],[1473,"erikler","plums"],[1474,"kayısılar","apricots"],[1475,"meyveler","fruits"],[1476,"ince dallar","twigs"],[1477,"kuğular","swans"],[1478,"tatlı şeker","sweet sugar"],[1479,"tatlı armut","sweet pear"],[1480,"tatlı erik","sweet plum"],[1481,"sıcak çorba","hot soup"],[1482,"sıcak süt","hot milk"],[1483,"soğuk süt","cold milk"],[1484,"soğuk çay","cold tea"],[1485,"sıcak kahve","hot coffee"],[1486,"ağaçta","on the tree"],[1487,"ağaçtan","from the tree"],[1488,"sundurmanın altında","under the canopy"],[1489,"sokaktan","from the street"],[1490,"kutuda","in the box"],[1491,"kutudan","from the box"],[1492,"cüzdanda","in the wallet"],[1493,"cüzdandan","from the wallet"],[1494,"üç kuş","three birds"],[1495,"beş kuş","five birds"],[1496,"üç tilki","three foxes"],[1497,"beş tilki","five foxes"],[1498,"üç kurt","three wolves"],[1499,"beş kurt","five wolves"]];
// Display-only bilingual editorial corrections, 22 December 2026. Russian/KB data remains authoritative.
const EDITORIAL_GLOSS_FIXES_31=[[148,"çevirmen / tercüman","translator / interpreter"],[363,"başın arkası","back of the head"],[589,"çok ayaklı hayvan","centipede / millipede"],[600,"onun / onu","his / her (possessive) / him / her (object)"],[836,"at başlığı / dizginli başlık","bridle"],[1006,"mesaj / bildirim","message / notification"],[1061,"değişmek","to change (intransitive)"],[1088,"belki / mümkün","possibly / possible"],[1108,"bacağı","his leg"],[1210,"sincap (KB sözcüğü eskimiş)","squirrel (Karachay-Balkar word is archaic)"],[1278,"yatmak","to lie / be lying"],[1422,"kın kanatlı böcek","beetle"]];
const INTERNATIONAL_GLOSSES=new Map([...DRAFT_GLOSSES_31_ROUND5,...DRAFT_GLOSSES_31_ROUND4,...DRAFT_GLOSSES_31_ROUND3,...DRAFT_GLOSSES_31_ROUND2,...REVIEWED_RU_GLOSS_TRANSLATIONS,...ROOT_STARTER,...EXTRA_GLOSSES,...EDITORIAL_GLOSS_FIXES_31].map(([i,tr,en])=>[i,[tr,en]]));
const ROOT_MODULES=[
 {title:['Первые слова','İlk kelimeler','First words'],ids:[0,4,5,6]},
 {title:['Горы и природа','Dağlar ve doğa','Mountains and nature'],ids:[1,2,3,7]},
 {title:['Семья и дом','Aile ve ev','Family and home'],ids:[10,11,12,15]},
 {title:['Еда и напитки','Yiyecek ve içecek','Food and drink'],ids:[13,14,2,7]},
 {title:['Животные','Hayvanlar','Animals'],ids:[16,17,18,5]},
 {title:['Части тела','Vücudun bölümleri','Body parts'],ids:[6,19,20,21]},
 {title:['Числа','Sayılar','Numbers'],ids:[22,23,24,25]},
 {title:['Время и счёт','Zaman ve sayılar','Time and numbers'],ids:[26,27,28,29]},
 {title:['Цвета','Renkler','Colours'],ids:[32,33,34,35]},
 {title:['Местоимения','Zamirler','Pronouns'],ids:[38,39,40,41]},
 {title:['Природа вокруг','Çevremizdeki doğa','Nature around us'],ids:[8,94,95,99]}
];
function cleanRoots(raw){return Array.isArray(raw)?[...new Set(raw.filter(i=>Number.isInteger(i)&&i>=0&&i<ROOT_MODULES.length))]:[]}
state.rootsCompleted=cleanRoots(state.rootsCompleted);
state.rootsIntroDismissed=state.rootsIntroDismissed===true;
function rootTitle(i){return ui(...ROOT_MODULES[i].title)}
function rootGloss(i){const r=INTERNATIONAL_GLOSSES.get(i);return r?ui(data[i][1],r[0],r[1]):data[i][1]}
function practiceGloss(i){return rootGloss(i)+(state.lang!=='ru'&&!INTERNATIONAL_GLOSSES.has(i)?' (RU)':'')}
function practiceMeaning(value){if(state.lang==='ru')return value;const matches=data.map((w,i)=>w[1]===value?i:-1).filter(i=>i>=0);const glosses=[...new Set(matches.filter(i=>INTERNATIONAL_GLOSSES.has(i)).map(rootGloss))];return glosses.length===1?glosses[0]:value+' (RU)'}
function rootsCaution(){return '<p class="note">'+ui('Тренировка использует существующие слова и переводы-подсказки. Материалы требуют вычитки носителем. Все записи словаря имеют предварительные подсказки TR / EN. В неоднозначных заданиях может показываться исходный русский вариант.','Alıştırmalar mevcut kelimeleri ve çeviri ipuçlarını kullanır. İçerik ana dil konuşurlarınca incelenmelidir. Tüm sözlük kayıtlarında ön Türkçe ve İngilizce karşılıklar vardır. Belirsiz sorularda Rusça kaynak anlamı gösterilebilir.','Practice uses existing words and glosses. The materials need native-speaker review. All dictionary entries have preliminary TR / EN glosses. Ambiguous exercises may show the original Russian meaning.')+'</p>'}
function rootWelcome(){
 if(state.rootsIntroDismissed||state.completed.length||state.rootsCompleted.length)return '';
 return '<section class="card roots-welcome"><div><h2>'+ui('Впервые здесь?','İlk kez mi buradasın?','New here?')+'</h2><p>'+ui('Выбери язык интерфейса и начни вводный курс.','Arayüz dilini seç ve başlangıç kursuna başla.','Choose your interface language and start the introductory course.')+'</p></div><div class="actionline"><a class="primary" href="#roots">'+ui('Мой первый шаг','İlk adımım','My first step')+'</a><button type="button" class="secondary" onclick="dismissRootsIntro()">'+ui('Не сейчас','Şimdi değil','Not now')+'</button></div></section>'
}
function dismissRootsIntro(){state.rootsIntroDismissed=true;save();render()}
function rootsPath(){
 const done=state.rootsCompleted.length,next=ROOT_MODULES.findIndex((_,i)=>!state.rootsCompleted.includes(i));
 return '<section class="card roots-path"><div class="sectionhead"><h2>'+ui('Твой первый маршрут','İlk öğrenme yolun','Your first learning path')+'</h2><span>'+done+' / '+ROOT_MODULES.length+'</span></div>'+(next>=0?'<a class="primary roots-continue" href="#roots/'+next+'">'+ui('Продолжить маршрут','Öğrenme yoluna devam et','Continue your path')+'</a>':'')+'<p class="sub">'+ui('Одиннадцать занятий с чтением и тестами. Прочитай слова, затем проверь себя.','On bir ders: kelimeleri oku, ardından kendini sına.','Eleven lessons with reading and quizzes. Read the words, then test yourself.')+'</p><div class="bar" role="progressbar" aria-label="'+ui('Вводный маршрут','Başlangıç yolu','Starter path')+'" aria-valuemin="0" aria-valuemax="'+ROOT_MODULES.length+'" aria-valuenow="'+done+'"><span style="width:'+done/ROOT_MODULES.length*100+'%"></span></div>'+ROOT_MODULES.map((m,i)=>'<a class="root-module" href="#roots/'+i+'"><span class="root-module-icon" aria-hidden="true">'+(state.rootsCompleted.includes(i)?'✓':i+1)+'</span><div><h3>'+rootTitle(i)+'</h3><p class="sub">'+(state.rootsCompleted.includes(i)?ui('Пройдено · повторить','Tamamlandı · tekrar et','Completed · review'):ui('4 слова · чтение и тест','4 kelime · okuma ve test','4 words · reading and quiz'))+'</p></div><span aria-hidden="true">›</span></a>').join('')+'</section>'
}
function rootWordRow(i){return '<div class="wordrow root-word"><div><b>'+escape(formText(data[i][0]))+'</b>'+latinHTML(data[i][0])+'</div><span>'+escape(rootGloss(i))+(wordNotes[i]?'<small class="word-context">'+escape(ui(...wordNotes[i]))+'</small>':'')+'</span></div>'}
let rootSession=null;
function rootsModuleView(i){
 rootSession=null;
 $('view').innerHTML=heading(rootTitle(i),ui('Читай в своём темпе.','Kendi hızında oku.','Read at your own pace.'))+
 '<section class="card"><h2>'+ui('Знакомство со словами','Kelimelerle tanış','Meet the words')+'</h2>'+ROOT_MODULES[i].ids.map(rootWordRow).join('')+'<div class="actionline"><button class="primary" onclick="startRootsQuiz('+i+')">'+ui('Проверить себя','Kendini sına','Test yourself')+'</button><button class="secondary" onclick="startRootsQuiz('+i+',true)">'+ui('Обратный перевод','Tersine çeviri','Reverse practice')+'</button><a class="secondary" href="#roots">'+ui('К маршруту','Öğrenme yoluna dön','Back to path')+'</a></div></section>'+rootsCaution()
}
function startRootsQuiz(i,reverse=false){
 if(!ROOT_MODULES[i])return;
 const ids=ROOT_MODULES[i].ids;
 rootSession={module:i,questions:shuffle([...ids]),pos:0,correct:0,picked:null,missed:[],reverse:reverse===true};
 rootsQuizView()
}
function rootsQuizView(){
 const s=rootSession;if(!s)return;
 const i=s.questions[s.pos], ids=ROOT_MODULES[s.module].ids;
 const options=s.options||(s.options=shuffle([...ids]));
 $('view').innerHTML=heading(rootTitle(s.module),ui('Вопрос','Soru','Question')+' '+(s.pos+1)+' / '+s.questions.length)+
 '<section class="card roots-quiz"><div class="bar"><span style="width:'+s.pos/s.questions.length*100+'%"></span></div><p>'+(s.reverse?ui('Выбери слово на родном языке','Karaçay-Malkarca kelimeyi seç','Choose the word in Karachay-Balkar'):ui('Выбери значение слова','Kelimenin anlamını seç','Choose the meaning'))+'</p><strong class="quizword">'+(s.reverse?escape(rootGloss(i)):escape(formText(data[i][0]))+latinHTML(data[i][0]))+'</strong><div class="choices">'+options.map(j=>'<button type="button" class="secondary root-option '+(s.picked!==null?(j===i?'root-correct':j===s.picked?'root-wrong':''):'')+'" '+(s.picked!==null?'disabled':'')+' onclick="answerRoots('+j+')">'+escape(s.reverse?formText(data[j][0]):rootGloss(j))+'</button>').join('')+'</div><p role="status" class="root-feedback">'+(s.picked===null?'':s.picked===i?ui('Верно!','Doğru!','Correct!'):ui('Правильный ответ: ','Doğru cevap: ','Correct answer: ')+escape(s.reverse?formText(data[i][0]):rootGloss(i)))+'</p><div class="actionline"><button class="primary" onclick="nextRootsQuestion()" '+(s.picked===null?'disabled':'')+'>'+ui('Дальше','İleri','Next')+'</button><a class="secondary" href="#roots">'+ui('Выйти','Çık','Exit')+'</a></div></section>'
}
function answerRoots(j){const s=rootSession;if(!s||s.picked!==null||!ROOT_MODULES[s.module].ids.includes(j))return;s.picked=j;if(j===s.questions[s.pos])s.correct++;else s.missed.push(s.questions[s.pos]);rootsQuizView()}
function nextRootsQuestion(){
 const s=rootSession;if(!s||s.picked===null)return;
 if(s.pos+1<s.questions.length){s.pos++;s.picked=null;s.options=null;rootsQuizView();return}
 const perfect=s.correct===s.questions.length;
 if(perfect&&!state.rootsCompleted.includes(s.module)){state.rootsCompleted=[...state.rootsCompleted,s.module];save()}
 const next=ROOT_MODULES.findIndex((_,i)=>!state.rootsCompleted.includes(i));
 $('view').innerHTML=heading(rootTitle(s.module),ui('Результат занятия','Ders sonucu','Lesson result'))+
 '<section class="card roots-result"><strong>'+s.correct+' / '+s.questions.length+'</strong><h2>'+ (perfect?ui('Отлично! Занятие пройдено.','Harika! Ders tamamlandı.','Great! Lesson complete.'):ui('Попробуй ещё раз','Tekrar dene','Try again'))+'</h2>'+
 (s.missed.length?'<div class="roots-missed"><h3>'+ui('Слова для повторения','Tekrar edilecek kelimeler','Words to review')+'</h3>'+s.missed.map(rootWordRow).join('')+'</div>':'')+
 '<p>'+ui('Результат вводного маршрута хранится отдельно от основного курса.','Başlangıç kursundaki ilerlemen ana kurstaki ilerlemeden ayrı saklanır.','Starter course progress is saved separately from the main course.')+'</p><div class="actionline">'+
 (perfect&&next>=0?'<a class="primary" href="#roots/'+next+'">'+ui('Следующее занятие','Sonraki ders','Next lesson')+'</a>':'')+
 (perfect?'':'<button class="primary" onclick="startRootsQuiz('+s.module+','+s.reverse+')">'+ui('Повторить тест','Testi tekrar et','Retry quiz')+'</button>')+
 '<a class="secondary" href="#roots">'+ui('К маршруту','Öğrenme yoluna dön','Back to path')+'</a><button class="secondary" onclick="rootsModuleView('+s.module+')">'+ui('Повторить занятие','Dersi tekrar et','Review lesson')+'</button></div></section>';rootSession=null
}

function rootsView(){
 const m=location.hash.match(/^#roots\/(\d+)$/);if(m&&ROOT_MODULES[Number(m[1])]){rootsModuleView(Number(m[1]));return}
 rootSession=null;
 $('view').innerHTML=heading(ui('Мои корни','Köklerim','My roots'),ui('Расстояние не отменяет корни.','Uzakta olmak köklerinden kopmak demek değildir.','Distance does not erase your roots.'))+
 '<section class="hero roots-hero"><div class="herotext"><h2>'+ui('Твой путь к наследию','Mirasına giden yol','Your path to heritage')+'</h2><p>'+ui('Человек не обязан жить на Кавказе или свободно говорить на языке своих предков, чтобы чувствовать связь со своим наследием.','İnsan, kültürel mirasıyla bağ kurmak için Kafkasya’da yaşamak ya da atalarının dilini akıcı bir şekilde konuşmak zorunda değildir.','You do not have to live in the Caucasus or speak your ancestors’ language fluently to feel connected to your heritage.')+'</p></div></section>'+interfaceSettings()+rootsPath()+
 '<section class="card"><h2>'+ui('Продолжить знакомство','Keşfetmeye devam et','Keep exploring')+'</h2><p>'+ui('Выбор языка обучения и диалекта не зависит от языка интерфейса.','Öğrenilecek dil ve lehçe, arayüz dilinden bağımsız olarak seçilir.','Choose your course language and dialect independently of your interface language.')+'</p><div class="actionline"><a class="primary" href="#language">'+ui('Все уроки и диалекты','Tüm dersler ve lehçeler','All lessons and dialects')+'</a><a class="secondary" href="#dictionary">'+ui('Открыть словарь','Sözlüğü aç','Open dictionary')+'</a></div></section>'+
 '<details class="card"><summary>'+ui('Слова вводного курса','Başlangıç kursunun kelimeleri','Introductory course vocabulary')+'</summary>'+ROOT_STARTER.map(([i])=>rootWordRow(i)).join('')+'</details>'+
 '<div class="grid home-grid">'+tile('history','◷',ui('История','Tarih','History'),ui('Познакомься с наследием','Mirası keşfet','Discover heritage'))+tile('culture','◇',ui('Культура','Kültür','Culture'),ui('Традиции','Gelenekler','Traditions'))+tile('phrases','◌',ui('Разговорник','Konuşma kılavuzu','Phrasebook'),ui('Практика общения','Konuşma alıştırması','Conversation practice'))+'</div>'+rootsCaution()
}
function setupInternationalUI(){
 if(typeof MutationObserver!=='function'||!document.body)return;
 const originals=new WeakMap(),attrs=new WeakMap();
 const allowed='button,a,h1,h2,h3,h4,label,summary,option,.sub,.note,.metric span,.stat span,.crumb,.sidefoot,.sidefoot small,.brand small,.page-controls span,.feedback,.trainer16-tag,.guide-grid p,.herotext p,.tile p,.dialect-form small,.tag,.card > p,.card ol li,.guide-banner p,.guide-banner strong,.achievement p,.achievement small,.activity15-summary span,.trainer16-stats span,.streak-number small,.dictrow small,.level-progress span,.progress-level span,.daily-action b,.daily-action p,.daily-word small,.review-overview p,.trainer16-row small,.trainer16-meta small,.course-source > p,#storage-message,footer';
 const protectedText='.local-lexicon-article,.quizword,.choices,.pair-grid,.pair-col,.pair-column,.root-word,.wordrow:not(.dictrow),.latin-hint,.course-source a,.heritage-grid article p,.dialogue,.review-record,.dictrow > span,.dictrow b,.dialect-form b,input,textarea';
 function localizeNode(n){
  const el=n.parentElement;if(!el||!el.closest(allowed)||(el.closest(protectedText)&&!el.closest('.review-record button,.wordrow button')))return;
  let v=n.nodeValue;let prev=originals.get(n);if(prev&&v===prev.translated)v=prev.original;
  const next=translateUI(v);originals.set(n,{original:v,translated:next});if(n.nodeValue!==next)n.nodeValue=next;
 }
 function localize(){
  document.documentElement.lang=state.lang==='kb'?'krc':state.lang;
  document.querySelectorAll('option:not([value])').forEach(el=>el.setAttribute('value',el.value));
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walker.nextNode())localizeNode(walker.currentNode);
  document.querySelectorAll('[aria-label],[placeholder],[title],[alt],option').forEach(el=>{
   if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',el.value);
   let record=attrs.get(el)||{};for(const k of ['aria-label','placeholder','title','alt'])if(el.hasAttribute(k)){let curr=el.getAttribute(k),old=record[k],src=old&&curr===old.translated?old.original:curr,next=translateUI(src);record[k]={original:src,translated:next};if(curr!==next)el.setAttribute(k,next)}attrs.set(el,record)
  });
 }
 let scheduled=false;const obs=new MutationObserver(()=>{if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;localize()})}});obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title','alt']});localize();
}

const dictionaryCategories=['Новые v0.10',...allCategories];
function turkishSearchKey(value){return normalAnswer(String(value).normalize('NFC').toLocaleLowerCase('tr'))}
const dictionaryIndex=data.map((w,i)=>({w,i,keys:[...forms(w[0]),...forms(w[0]).map(latinHint),w[1],...splitMeaning(w[1]),...(INTERNATIONAL_GLOSSES.get(i)||[]).flatMap(g=>[g,...splitMeaning(g)])].map(normalAnswer),ruKeys:[w[1],...splitMeaning(w[1])].map(russianKey),trKeys:INTERNATIONAL_GLOSSES.has(i)?[INTERNATIONAL_GLOSSES.get(i)[0],...splitMeaning(INTERNATIONAL_GLOSSES.get(i)[0])].map(turkishSearchKey):[]}));
let dictionaryGlossFilter31='all';
function dictionaryGlossControl31(){if(state.lang==='ru')return '';return '<section class="dictionary-gloss-filter"><div class="gloss-coverage"><strong>'+INTERNATIONAL_GLOSSES.size+' / '+data.length+'</strong><span>'+ui('Записи с переводом','Çevirisi olan kayıtlar','Entries with glosses')+'</span></div><div class="gloss-progress" role="progressbar" aria-valuenow="'+INTERNATIONAL_GLOSSES.size+'" aria-valuemax="'+data.length+'" aria-label="'+ui('Переводы','Çeviriler','Gloss coverage')+'"><span style="width:'+(100*INTERNATIONAL_GLOSSES.size/data.length)+'%"></span></div><label for="gloss-filter31">'+ui('Язык подсказки','Çeviri dili','Gloss language')+'</label><select class="search" id="gloss-filter31" onchange="setGlossFilter31(this.value)">'+[['all',ui('Все','Tümü','All')],['localized',ui('С переводом','Çevirisi olanlar','With gloss')],['ru',ui('Только русский','Yalnızca Rusça','Russian only')]].map(([v,l])=>'<option value="'+v+'" '+(v===dictionaryGlossFilter31?'selected':'')+'>'+escape(l)+'</option>').join('')+'</select></section>'}
function setGlossFilter31(value){dictionaryGlossFilter31=['all','localized','ru'].includes(value)?value:'all';dictionaryPage=0;dictionaryResults()}
function dictionary(){ $('view').innerHTML=heading('Словарь',ui('Записей для практики: ','Alıştırma için kayıt: ','Entries for practice: ')+data.length)+'<div class="card dict-search"><a class="secondary dictionary31-translate" href="#translator">'+ui('Переводчик','Çeviri','Translator')+'</a><div class="searchline"><input class="search" type="search" maxlength="160" id="search" placeholder="тау или гора" aria-label="Поиск слов" value="'+escape(dictionaryQuery)+'"><button class="secondary" onclick="clearDictionarySearch()">Очистить</button></div><div class="dict-filter-row"><div class="filterrow" id="filters">'+['Все','Избранное'].map((c,i)=>'<button class="level '+(c===dictionaryFilter?'active':'')+'" aria-pressed="'+(c===dictionaryFilter)+'" onclick="filterDictionary('+i+')">'+escape(c)+'</button>').join('')+'</div><label class="category-label" for="dict-category">Тема<select class="search" id="dict-category" onchange="filterDictionary(Number(this.value))"><option value="0">Все темы</option>'+dictionaryCategories.map((c,i)=>'<option value="'+(i+2)+'" '+(dictionaryFilter===c?'selected':'')+'>'+escape(c==='Новые v0.10'?'Новые записи':c)+'</option>').join('')+'</select></label></div>'+dictionaryGlossControl31()+'<div class="quick-actions"><button class="secondary" onclick="flashSetup()">Карточки слов</button><button class="secondary" onclick="favoritePractice()">Учить избранное</button><a class="secondary" href="#sets">Мои подборки</a><a class="secondary" href="#trainer">Тренажёр слов</a></div></div><p class="sub" id="dictionary-count" aria-live="polite"></p><p class="sub dict-caution">'+ui('Переводы и региональные варианты ещё проверяются.','Türkçe anlamlar ön incelemeden geçmiştir; bağımsız dil incelemesi tamamlanana kadar taslak niteliğindedir.','English glosses have had an initial editorial review and remain preliminary pending independent language review.')+'</p><div class="card" id="results"></div><details class="course-source"><summary>Проверка словаря и замечания</summary>'+note+'<div class="actionline"><button class="secondary" onclick="openWordReview()">Вычитка словаря</button><button class="secondary" id="correction-count" onclick="correctionsView()">Мои замечания ('+state.corrections.length+')</button></div></details>'+sources;$('search').addEventListener('input',()=>{dictionaryQuery=$('search').value;dictionaryPage=0;dictionaryResults()});dictionaryResults()}
function filterDictionary(i){dictionaryFilter=['Все','Избранное',...dictionaryCategories][i]||'Все';dictionaryPage=0;dictionary()}
function clearDictionarySearch(){dictionaryQuery='';dictionaryPage=0;$('search').value='';dictionaryResults();$('search').focus?.()}
function resetDictionaryFilters(){dictionaryQuery='';dictionaryPage=0;dictionaryFilter='Все';dictionaryGlossFilter31='all';dictionary()}
function dictionaryRows(){
 const q=normalAnswer(dictionaryQuery),ru=russianKey(q),tr=turkishSearchKey(dictionaryQuery),tokens=q.split(' ').filter(Boolean),favorites=new Set(state.favorites),ranked=[];
 for(const r of dictionaryIndex){
  const {i,keys,ruKeys,trKeys}=r;
  if(state.lang!=='ru'&&dictionaryGlossFilter31!=='all'&&(dictionaryGlossFilter31==='localized')!==INTERNATIONAL_GLOSSES.has(i))continue;
  if(dictionaryFilter!=='Все'&&(dictionaryFilter==='Избранное'?!favorites.has(i):dictionaryFilter==='Новые v0.10'?i<NEW_LEXICON_START:categories[i]!==dictionaryFilter))continue;
  if(!q){ranked.push([r,0]);continue}
  let rank=keys.includes(q)||ruKeys.includes(ru)||trKeys.includes(tr)?0:keys.some(x=>x.startsWith(q))||ruKeys.some(x=>x.startsWith(ru))||trKeys.some(x=>x.startsWith(tr))?1:keys.some(x=>x.includes(q))||ruKeys.some(x=>x.includes(ru))||trKeys.some(x=>x.includes(tr))?2:tokens.every(t=>keys.some(x=>x.includes(t))||ruKeys.some(x=>x.includes(russianKey(t))))?3:-1;
  if(rank>=0)ranked.push([r,rank]);
 }
 return (q?ranked.sort((a,b)=>a[1]-b[1]):ranked).map(x=>x[0])
}
let dictionaryHints=[];
function dictionaryHint(i){if(dictionaryHints[i]===undefined)return;dictionaryQuery=dictionaryHints[i];dictionaryPage=0;$('search').value=dictionaryQuery;dictionaryResults()}
function dictionaryResults(){dictionaryHints=[];if($('correction-count'))$('correction-count').textContent='Мои замечания ('+state.corrections.length+')';const rows=dictionaryRows();let count=Math.ceil(rows.length/PAGE_SIZE);dictionaryPage=Math.max(0,Math.min(dictionaryPage,count-1));$('dictionary-count').textContent='Найдено: '+rows.length;$('results').innerHTML=rows.length?rows.slice(dictionaryPage*PAGE_SIZE,(dictionaryPage+1)*PAGE_SIZE).map(({w,i})=>'<div class="wordrow dictrow"><div>'+formHTML(w[0])+'<small>'+escape(translateUI(categories[i]))+'</small></div><span>'+escape(INTERNATIONAL_GLOSSES.has(i)?rootGloss(i):w[1])+(state.lang==='en'||state.lang==='tr'?(INTERNATIONAL_GLOSSES.has(i)?(' <small class="gloss-draft">'+ui('Черновик','Taslak','Draft')+'</small>'):' <small lang="ru">(RU)</small>'):'')+(wordNotes[i]?'<small class="word-context">'+escape(ui(...wordNotes[i]))+'</small>':'')+'</span><div class="dict-actions"><button class="favorite '+(state.favorites.includes(i)?'marked':'')+'" aria-label="'+(state.favorites.includes(i)?'Удалить из избранного':'Добавить в избранное')+'" aria-pressed="'+state.favorites.includes(i)+'" onclick="toggleFavorite('+i+')">'+(state.favorites.includes(i)?'★':'☆')+'</button><button class="correct-btn" aria-label="Добавить в подборку" title="Добавить в подборку" onclick="addToSet('+i+')">＋</button><button class="correct-btn" aria-label="Предложить исправление" title="Предложить исправление" onclick="correctionForm('+i+')">✎</button></div></div>').join('')+(count>1?pager('dictionaryTurn',dictionaryPage,count):''):'<p>'+(dictionaryFilter==='Избранное'&&!dictionaryQuery?'В избранном пока нет слов. Нажми звёздочку рядом со словом.':'Ничего не найдено. Попробуй другое написание или сбрось фильтры.')+'</p><button class="secondary" onclick="resetDictionaryFilters()">Все слова</button>';if(!rows.length&&dictionaryQuery.trim().length>=3&&dictionaryQuery.length<=40&&dictionaryFilter==='Все'){dictionaryHints=[...new Set([...translationSuggestions(dictionaryQuery,0),...translationSuggestions(dictionaryQuery,1)])].slice(0,5);if(dictionaryHints.length)$('results').innerHTML+='<p class="sub">Возможно, ты искал:</p><div class="quick-actions">'+dictionaryHints.map((v,i)=>'<button class="secondary" onclick="dictionaryHint('+i+')">'+escape(v)+'</button>').join('')+'</div>'}}
function dictionaryTurn(direction){dictionaryPage+=direction;dictionaryResults();$('dictionary-count').scrollIntoView?.({block:'start',behavior:'smooth'})}
function correctionForm(i,fromReview=false){const w=data[i],prev=state.corrections.find(c=>c.index===i);$('modalbody').innerHTML='<h2>Проверка слова</h2><p>'+escape(formText(w[0]))+' — '+escape(w[1])+'</p><form id="correction-form"><label>Предлагаемая форма или перевод<textarea id="correction-value" class="search" maxlength="400" required placeholder="Напиши правильный вариант">'+escape(prev?.suggestion||'')+'</textarea></label><label>Региональный вариант<select id="correction-dialect" class="search"><option>Не указано</option><option>Карачаевский</option><option>Балкарский</option><option>Оба варианта</option></select></label><button class="primary" type="submit">Сохранить замечание</button></form><p class="sub">Предложение не изменяет официальный словарь. Оно сохраняется только на этом устройстве; не указывай личные данные.</p>';if(prev)$('correction-dialect').value=prev.dialect;$('correction-form').onsubmit=e=>{e.preventDefault();saveCorrection(i,$('correction-value').value,$('correction-dialect').value);$('modal').close();if(fromReview)wordReviewView();else dictionaryResults()};$('modal').showModal()}
function saveCorrection(i,value,dialect){if(!data[i]||!value.trim())return false;let record={index:i,word:data[i][0],translation:data[i][1],suggestion:value.trim().slice(0,400),dialect:['Карачаевский','Балкарский','Оба варианта'].includes(dialect)?dialect:'Не указано'};state.corrections=state.corrections.filter(x=>x.index!==i).concat(record);save();return true}
function correctionsView(){$('view').innerHTML=heading('Проверка слов',state.corrections.length+' сохранённых замечаний')+'<div class="note">Это предложения, а не утверждённые переводы. Официальные записи меняются только в новой проверенной версии приложения.</div><div class="card">'+(state.corrections.length?state.corrections.map((c,i)=>'<div class="review-record"><b>'+escape(c.word)+' — '+escape(c.translation)+'</b><p>'+escape(c.suggestion)+'</p><small>'+escape(c.dialect)+'</small><button class="secondary" onclick="removeCorrection('+i+')">Удалить</button></div>').join(''):'<p>Нажми на карандаш рядом со словом в словаре, чтобы предложить исправление.</p>')+'</div><div class="actionline"><button class="primary" onclick="exportCorrections()" '+(state.corrections.length?'':'disabled')+'>Скачать замечания</button><a class="secondary" href="#dictionary" onclick="setTimeout(dictionary,0)">К словарю</a></div>'}
function removeCorrection(i){state.corrections.splice(i,1);save();correctionsView()}
function exportCorrections(){const b=new Blob([JSON.stringify(state.corrections,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='alan-halk-corrections.json';a.click();URL.revokeObjectURL(a.href)}
// Редакторская очередь предназначена для локальной приватной проверки. Ни один импорт не меняет data/variants.
const editorStates=['На проверке','Одобрено для выпуска','Отклонено'];
state.corrections=state.corrections.map(cleanProposal).filter(Boolean).slice(0,2000);
state.editorQueue=state.editorQueue.map(cleanProposal).filter(Boolean).slice(0,500);
function cleanProposal(raw){if(!raw||typeof raw!=='object'||!Number.isInteger(raw.index)||raw.index<0||raw.index>=data.length)return null;const original=data[raw.index];if(raw.word!==original[0]||raw.translation!==original[1])return null;if(typeof raw.suggestion!=='string'||!raw.suggestion.trim()||raw.suggestion.length>400)return null;return {index:raw.index,word:original[0],translation:original[1],suggestion:raw.suggestion.trim(),dialect:['Карачаевский','Балкарский','Оба варианта'].includes(raw.dialect)?raw.dialect:'Не указано',status:editorStates[0]}}
function toggleFavorite(i){state.favorites=state.favorites.includes(i)?state.favorites.filter(x=>x!==i):[...state.favorites,i];save();dictionaryResults()}
function translationKey(s){return normalAnswer(String(s).normalize('NFC').replace(/[«»“”"]/g,'').replace(/[,;:!?…]+$/u,''))}
function russianKey(s){return translationKey(s).replace(/ё/g,'е')}
function lookupKey(s,d){return d===1?russianKey(s):translationKey(s)}
const translationIndex=[new Map(),new Map()];
for(let i=0;i<data.length;i++){let w=data[i];for(let d=0;d<2;d++){const keys=d===0?forms(w[0]):[w[1],...splitMeaning(w[1])];for(const k of keys){let key=lookupKey(k,d);if(!translationIndex[d].has(key))translationIndex[d].set(key,[]);let ids=translationIndex[d].get(key);if(!ids.includes(i))ids.push(i)}}}
function translateWord(q,d){let ids=translationIndex[d]?.get(lookupKey(q,d))||[];return d===1?preferredForms(ids.flatMap(i=>forms(data[i][0]))):[...new Set(ids.map(i=>data[i][1]))]}
function translationSegments(input,d){
 let tokens=(String(input).normalize('NFC').match(/[\p{L}\p{M}\p{N}-]+/gu)||[]).slice(0,100),parts=[];
 for(let i=0;i<tokens.length;){let match=null;
   for(let end=Math.min(tokens.length,i+12);end>i;end--){let text=tokens.slice(i,end).join(' '),ids=translationIndex[d].get(lookupKey(text,d));if(ids?.length){match={text,ids};i=end;break}}
   if(match)parts.push(match);else parts.push({text:tokens[i++],ids:[]});
 }
 return parts
}
function editDistance(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row}return prev[b.length]}
function translationSuggestions(q,d){
 q=lookupKey(q,d);if(!q||q.length>48)return [];
 return [...translationIndex[d].keys()].map(key=>({key,score:key.startsWith(q)?0:q.length>=3&&Math.abs(q.length-key.length)<=2?editDistance(q,key):99})).filter(x=>x.score<=Math.min(2,Math.floor(q.length/3))).sort((a,b)=>a.score-b.score||a.key.length-b.key.length||a.key.localeCompare(b.key,'ru')).slice(0,6).map(x=>x.key)
}
let translationDir=0,translationText='',translationAlternatives=[];
const localLexicon=typeof AlanLocalLexicon==='undefined'?null:AlanLocalLexicon.createSession(PROGRESS_KEY+'-local-lexicon-v1',(()=>{try{return globalThis.indexedDB||null}catch{return null}})());
const localLexiconErrors=['',''];
function localLexiconPanel(){
 if(!localLexicon)return '';
 const d=translationDir,name=AlanLocalLexicon.fileName(d);
 return '<section class="card local-lexicon-panel"><h3>'+ui('Расширенный словарь (локально)','Genişletilmiş sözlük (yerel)','Extended dictionary (local)')+'</h3><p class="sub">'+ui('Загрузи свою копию словарной базы. Файл остаётся в этом браузере и не отправляется на сервер. Словарь проекта имеет приоритет; права и значения дополнительных статей ещё проверяются.','Kendi sözlük dosyanı yükle. Dosya bu tarayıcıda kalır, sunucuya gönderilmez. Proje sözlüğü önceliklidir; ek maddelerin hakları ve anlamları henüz inceleniyor.','Import your own dictionary file. It stays in this browser and is not sent to a server. The project dictionary takes priority; rights and meanings of additional entries still require review.')+'</p><label for="local-lexicon-file">'+escape(name)+'</label><input id="local-lexicon-file" type="file" accept=".json,application/json" onchange="importLocalLexicon(this.files[0])"><p id="local-lexicon-status" class="sub" role="status"></p><button id="local-lexicon-remove" class="secondary" type="button" onclick="removeLocalLexicon()" hidden>'+ui('Удалить локальную базу','Yerel sözlüğü sil','Remove local dictionary')+'</button></section>';
}
function showLocalLexiconStatus(d){
 if(!localLexicon||d!==translationDir||route()!=='translator'||!$('local-lexicon-status'))return;
 const s=localLexicon.slot(d),count=s.index?.count||0;
 $('local-lexicon-file').disabled=s.busy||s.status==='loading';
 $('local-lexicon-remove').hidden=!count;$('local-lexicon-remove').disabled=!!s.busy;
 const status=s.busy||s.status==='loading'?ui('Загрузка…','Yükleniyor…','Loading…'):s.status==='ready'?ui('Статей на устройстве: ','Cihazdaki madde: ','Entries on device: ')+count:s.status==='session'?ui('Статей на эту сессию: ','Bu oturumdaki madde: ','Entries for this session: ')+count+' · '+ui('Браузер не сохранил файл.','Tarayıcı dosyayı saklamadı.','The browser could not persist the file.'):ui('Дополнительная база не подключена.','Ek sözlük bağlı değil.','No additional dictionary imported.');
 $('local-lexicon-status').textContent=status+(localLexiconErrors[d]?' · '+localLexiconErrors[d]:'');
}
async function refreshLocalLexicon(){
 if(!localLexicon)return;const d=translationDir;const pending=localLexicon.ensure(d);showLocalLexiconStatus(d);await pending;showLocalLexiconStatus(d);
 if(d===translationDir&&route()==='translator'&&$('answer')?.innerHTML&&$('query')?.value.trim())doTranslate();
}
async function importLocalLexicon(file){
 if(!localLexicon||!file)return;const d=translationDir;if(localLexicon.slot(d).busy)return;localLexiconErrors[d]='';
 try{const task=localLexicon.importFile(d,file);await Promise.resolve();showLocalLexiconStatus(d);await task}catch{localLexiconErrors[d]=ui('Не удалось импортировать. Выбери правильный JSON-файл; прежняя база сохранена.','İçe aktarılamadı. Doğru JSON dosyasını seç; önceki sözlük korundu.','Import failed. Choose the correct JSON file; the previous dictionary was kept.')}
 if(d===translationDir&&route()==='translator'){$('local-lexicon-file').value='';showLocalLexiconStatus(d);if($('query').value.trim())doTranslate()}
}
async function removeLocalLexicon(){
 if(!localLexicon)return;const d=translationDir;if(localLexicon.slot(d).busy)return;localLexiconErrors[d]='';
 try{const task=localLexicon.remove(d);await Promise.resolve();showLocalLexiconStatus(d);await task}catch{localLexiconErrors[d]=ui('Не удалось удалить сохранённую базу.','Saklanan sözlük silinemedi.','Could not remove the saved dictionary.')}
 if(d===translationDir&&route()==='translator'){showLocalLexiconStatus(d);if($('query').value.trim())doTranslate()}
}
function localLexiconRows(rows){
 if(!rows.length)return '';
 return '<div class="local-lexicon-results"><h3>'+ui('Дополнительные словарные статьи','Ek sözlük maddeleri','Additional dictionary entries')+'</h3><p class="sub">'+ui('Импортированные материалы · требуют проверки','İçe aktarılan materyal · inceleme gerekli','Imported material · review required')+'</p>'+rows.map(r=>'<details class="local-lexicon-article" open><summary>'+escape(r.word)+'</summary><div class="local-lexicon-body">'+AlanLocalLexicon.articleHTML(r.translate)+'</div></details>').join('')+'</div>';
}
function localLexiconSegments(input,d){
 const tokens=(String(input).normalize('NFC').match(/[\p{L}\p{M}\p{N}-]+/gu)||[]).slice(0,100),parts=[];
 for(let i=0;i<tokens.length;){let match=null;
  // Prefer entries from the approved learning dictionary before any external fragment.
  for(let end=Math.min(tokens.length,i+12);end>i;end--){const text=tokens.slice(i,end).join(' '),ids=translationIndex[d].get(lookupKey(text,d));if(ids?.length){match={text,ids,extra:[]};i=end;break}}
  if(!match)for(let end=Math.min(tokens.length,i+12);end>i;end--){const text=tokens.slice(i,end).join(' '),extra=localLexicon.lookup(text,d);if(extra.length){match={text,ids:[],extra};i=end;break}}
  parts.push(match||{text:tokens[i++],ids:[],extra:[]});
 }return parts;
}

function translator(){
 $('view').innerHTML=heading('Переводчик','Ищи слова, выражения и разбирай предложения по словарю.')+note+'<div class="card"><div class="translator-direction"><label for="dir">'+ui('Направление перевода','Çeviri yönü','Translation direction')+'</label><select id="dir" class="search" aria-label="Направление перевода"><option value="0">'+ui('КБ → РУ','KM → RU','KB → RU')+'</option><option value="1">'+ui('РУ → КБ','RU → KM','RU → KB')+'</option></select><button class="secondary" onclick="swapDirection()">Поменять направление</button><p class="sub direction-full" id="direction-full">'+escape(translateUI(translationDir===1?'Русский → Карачаево-балкарский':'Карачаево-балкарский → Русский'))+'</p></div><form id="translate-form"><label for="query">Текст для перевода</label><textarea id="query" rows="3" maxlength="800" class="search" placeholder="Например: сау бол" required>'+escape(translationText)+'</textarea><div class="actionline"><button class="primary" type="submit" id="translate">Перевести</button><button class="secondary" type="button" onclick="clearTranslation()">Очистить</button></div></form><div class="translation-result" id="answer" aria-live="polite"></div><p class="sub">Сначала ищем точное совпадение. Если его нет, показываем словарный разбор, а не готовый перевод предложения. Учитывай контекст, падежи и диалектные различия.</p><a class="source" href="https://www.elbrusoid.net/dictionary/" target="_blank" rel="noopener noreferrer">Открыть справочный словарь</a></div>';
 $('view').innerHTML+=localLexiconPanel();$('dir').value=String(translationDir);$('dir').addEventListener('change',()=>{translationText=$('query').value;translationDir=Number($('dir').value);$('answer').innerHTML='';if(localLexicon){translator()}});$('translate-form').onsubmit=e=>{e.preventDefault();doTranslate()};refreshLocalLexicon()
}
function translationRows(ids,d){
 return ids.map(i=>{let w=data[i],kb='<div class="translation-kb">'+formHTML(w[0])+'<small>'+escape(translateUI(categories[i]))+'</small></div>',ru='<div class="translation-ru">'+escape(w[1])+'</div>';return '<div class="wordrow dictrow translation-pair">'+(d===1?ru+kb:kb+ru)+'<button class="favorite '+(state.favorites.includes(i)?'marked':'')+'" aria-label="Избранное" aria-pressed="'+state.favorites.includes(i)+'" onclick="favoriteTranslation('+i+')">'+(state.favorites.includes(i)?'★':'☆')+'</button></div>'}).join('')
}
function favoriteTranslation(i){state.favorites=state.favorites.includes(i)?state.favorites.filter(x=>x!==i):state.favorites.concat(i);save();doTranslate()}
function doTranslate(){
 let q=$('query').value.trim(),d=Number($('dir').value)===1?1:0;translationText=q;translationDir=d;translationAlternatives=[];
 if(!q){$('answer').innerHTML='<p>Введи слово или выражение.</p>';return}
 let ids=translationIndex[d].get(lookupKey(q,d)),extra=localLexicon?.lookup(q,d)||[];
 if(ids?.length||extra.length){$('answer').innerHTML=(ids?.length?'<h3>Словарный перевод</h3>'+translationRows(ids,d):'')+localLexiconRows(extra);return}
 let parts=localLexicon?.slot(d).index?localLexiconSegments(q,d):translationSegments(q,d);let found=parts.filter(p=>p.ids.length||p.extra?.length).length;
 if(parts.length>1&&found){$('answer').innerHTML='<h3>Разбор по словарю</h3><p class="sub">Найдено '+found+' из '+parts.length+' фрагментов. Это не связный перевод.</p><div class="segment-list">'+parts.map(p=>'<div class="segment"><b>'+escape(p.text)+'</b><p>'+ (p.ids.length?escape([...new Set(p.ids.flatMap(i=>d===1?preferredForms(forms(data[i][0])):[data[i][1]]))].join(' · ')):p.extra?.length?'':'<span class="unknown-word">Нет в словаре</span>')+'</p>'+(!p.ids.length&&p.extra?.length?localLexiconRows(p.extra.slice(0,1)):'')+'</div>').join('')+'</div>';return}
 translationAlternatives=[...new Set([...translationSuggestions(q,d),...(localLexicon?.suggest(q,d)||[])])].slice(0,12);
 $('answer').innerHTML='<p>Точного совпадения пока нет.</p>'+(translationAlternatives.length?'<h3>Возможно, имелось в виду</h3><div class="filterrow">'+translationAlternatives.map((v,i)=>'<button class="level" onclick="useTranslationSuggestion('+i+')">'+escape(v)+'</button>').join('')+'</div>':'<p class="sub">Проверь написание или попробуй более короткое выражение.</p>')
}
function useTranslationSuggestion(i){if(translationAlternatives[i]===undefined)return;$('query').value=translationAlternatives[i];doTranslate()}
function swapDirection(){let d=Number($('dir').value)===1?1:0,q=$('query').value,v=translateWord(q,d);translationDir=1-d;$('dir').value=String(translationDir);if(v.length===1)$('query').value=v[0];translationText=$('query').value;$('answer').innerHTML='';if(localLexicon)translator()}
function clearTranslation(){$('query').value='';translationText='';translationAlternatives=[];$('answer').innerHTML=''}

let historyFilter='Все', historyQuery='', historyUnread=false;
// Chronological events first; source criticism and modern research are a separate section.
const HISTORY_ORDER_ANDROID=[0,11,3,8,18,14,15,5,6,7,16,9,10,4,13,1,2,19,12,17,20];
const HISTORY_ORDER_RANK=new Map(HISTORY_ORDER_ANDROID.map((id,rank)=>[id,rank]));
function historyExtraAndroid(a){
 const extra={
  18:()=>ui('Надпись 965 года также подтверждает присутствие митрополита Феодора. Это важная веха в восстановлении византийских церковных связей Алании в X веке.','965 tarihli kitabe Metropolit Theodoros’un varlığını da doğrular; Alanların 10. yüzyılda Bizans kilisesiyle yeniden bağ kurmasının önemli bir göstergesidir.','The 965 inscription also attests Metropolitan Theodore, an important milestone in the renewal of Alania’s Byzantine ecclesiastical links in the tenth century.'),
  5:()=>ui('В 1909 году В. Преле предложил латинский вариант алфавита; в 1916 году появился ещё один алфавит на арабской основе. В 1926 году перешли на латиницу, в 1938 — на кириллицу; в 1941 году утвердили алфавит из 40 букв.','1909’da V. Pröhle Latin temelli bir alfabe önerdi; 1916’da Arap temelli başka bir alfabe hazırlandı. 1926’da Latin, 1938’de Kiril yazısına geçildi; 1941’de 40 harfli alfabe onaylandı.','In 1909 V. Pröhle proposed a Latin alphabet; another Arabic-based alphabet followed in 1916. Latin script was adopted in 1926, Cyrillic in 1938, and a 40-letter alphabet was approved in 1941.')
 };
 const links={18:'https://www.cambridge.org/core/books/north-caucasian-kingdom-of-alania-8501240/power-of-the-foreign-and-the-political-economy-of-the-central-north-caucasus-in-the-tenth-century/7D0E6CADDB8F62C9573AC61B000ABA4E',5:'https://minlang.iling-ran.ru/lang/karachaevo-balkarskiy-yazyk'};
 return extra[a.i]?'<div class="heritage-extra"><p>'+escape(extra[a.i]())+'</p><a class="source" href="'+links[a.i]+'" target="_blank" rel="noopener noreferrer">'+ui('Дополнительный источник','Ek kaynak','Further source')+'</a></div>':'';
}
function historyIllustrationAndroid(){
 const milestones=[[ui('Первые века н. э.','MS ilk yüzyıllar','Early centuries CE'),ui('Свидетельства об аланах','Alanlara dair tanıklıklar','Accounts of the Alans')],['IX–X',ui('Аланское царство','Alan Krallığı','Kingdom of Alania')],['965',ui('Сентинская надпись','Senty kitabesi','Senty inscription')],['XIX',ui('Перемены и диаспора','Değişimler ve diaspora','Change and diaspora')],['1926 / 1938',ui('Латиница и кириллица','Latin ve Kiril yazısı','Latin and Cyrillic scripts')],['1943–1944 / 1957',ui('Депортации и возвращение','Sürgünler ve dönüş','Deportations and return')]];
 return '<figure class="card history-overview-figure"><figcaption><h3>'+ui('Хронология: ключевые вехи','Zaman çizelgesi: dönüm noktaları','Timeline: key milestones')+'</h3></figcaption><ol>'+milestones.map(([d,t])=>'<li><strong>'+escape(d)+'</strong><span>'+escape(t)+'</span></li>').join('')+'</ol><small class="sub">'+ui('Учебная схема по датам статей ниже; интервалы не пропорциональны времени.','Aşağıdaki yazılara dayalı öğretim şeması; aralıklar zamanla orantılı değildir.','Learning diagram based on the articles below; intervals are not to scale.')+'</small></figure>';
}
function cultureIllustrationAndroid(){
 const labels=[[ui('Узорный войлок','Desenli keçe','Patterned felt'),ui('Орнамент формируется на войлочной основе.','Desen keçe yüzeyinde oluşur.','The pattern is formed on the felt surface.')],[ui('Вырезной войлок','Kesme keçe','Cut-out felt'),ui('Узор составляют из вырезанных деталей.','Desen kesilmiş parçalardan oluşur.','The pattern is assembled from cut pieces.')],[ui('Ковёр-занавес','Perde halısı','Curtain carpet'),ui('Войлочное изделие для оформления пространства.','Mekânı düzenleyen keçe ürünü.','A felt textile used to furnish a space.')]];
 return '<figure class="card felt-figure"><figcaption><h3>'+ui('Три вида кийизов','Üç keçe halı türü','Three types of felt carpets')+'</h3></figcaption><div class="felt-types">'+labels.map(([t,d],i)=>'<div><div class="felt-sample felt-sample-'+i+'" aria-hidden="true"><i></i><i></i><i></i></div><strong>'+escape(t)+'</strong><p>'+escape(d)+'</p></div>').join('')+'</div><small class="sub">'+ui('Условные учебные схемы, не фотографии музейных предметов.','Eğitim amaçlı şemalar; müze nesnelerinin fotoğrafları değildir.','Illustrative diagrams, not photographs of museum objects.')+'</small><p><a class="source" href="https://museum-kbrglav.ru/expo/vojlok-tradicii-i-sovremennost" target="_blank" rel="noopener noreferrer">'+ui('Выставка Национального музея КБР, 2024','Kabardey-Balkar Ulusal Müzesi sergisi, 2024','National Museum of Kabardino-Balkaria exhibition, 2024')+'</a></p></figure>';
}

function evidenceLabel(a){return a.evidence==='primary'?ui('Первоисточник','Birincil kaynak','Primary source'):a.evidence==='research'?ui('Исследование','Araştırma','Research'):a.evidence==='method'?ui('Методика','Yöntem','Method'):ui('Обзор','Genel bakış','Overview')}
function historyItems(){const q=russianKey(historyQuery);return articles.map((a,i)=>({...a,i})).filter(a=>(historyFilter==='Все'||a.kind===historyFilter)&&(!historyUnread||!state.read.includes(a.i))&&q.split(/\s+/).every(t=>russianKey([a.title,a.text,a.period,contentText(a.title),contentText(a.text),a.sourceName||''].join(' ')).includes(t))).sort((a,b)=>(HISTORY_ORDER_RANK.get(a.i)??999)-(HISTORY_ORDER_RANK.get(b.i)??999))}
function historyResults(){const rows=historyItems();$('history-count').textContent=ui('Найдено: ','Bulunan: ','Found: ')+rows.length;
 $('history-results').innerHTML=rows.length?rows.map((a,j)=>(a.kind==='Исследования'&&(j===0||rows[j-1].kind!=='Исследования')?'<h2 class="history-section-label">'+ui('Исследования и гипотезы','Araştırmalar ve hipotezler','Research and hypotheses')+'</h2>':'')+'<article class="card history-article" data-history-id="'+a.i+'"><div class="history-tags"><span class="tag">'+contentHTML(a.period)+'</span><span class="evidence-tag">'+escape(evidenceLabel(a))+'</span></div><h3>'+contentHTML(a.title)+'</h3><p>'+contentHTML(a.text)+'</p>'+historyExtraAndroid(a)+'<div class="history-source">'+(a.sourceName?'<small>'+escape(a.sourceName)+'</small>':'')+'<div class="actionline"><a class="source" href="'+escape(a.url)+'" target="_blank" rel="noopener noreferrer">'+ui('Источник','Kaynak','Source')+'</a><button class="secondary" onclick="markRead('+a.i+')">'+(state.read.includes(a.i)?ui('✓ Прочитано','✓ Okundu','✓ Read'):ui('Отметить прочитанным','Okundu olarak işaretle','Mark as read'))+'</button></div></div></article>').join(''):'<div class="card">'+ui('Ничего не найдено. Измени запрос или фильтр.','Sonuç yok. Aramayı veya filtreyi değiştir.','No results. Change the search or filter.')+'</div>'}
function historyView(){ $('view').innerHTML=heading(ui('История','Tarih','History'),ui('От древности до современных исследований.','Antik Çağ’dan güncel araştırmalara.','From antiquity to modern research.'))+'<section class="history-cover"><div><h2>'+ui('Историческая библиотека','Tarih kütüphanesi','History library')+'</h2><p>'+ui('Аланы, история Карачая и Балкарии, диаспора и научные методы.','Alanlar, Karaçay ve Malkar tarihi, diaspora ve bilimsel yöntemler.','Alans, Karachay and Balkar history, diaspora and research methods.')+'</p><strong>'+state.read.filter(i=>articles[i]).length+' / '+articles.length+' '+ui('прочитано','okundu','read')+'</strong></div><div class="history-emblem" aria-hidden="true">◷</div></section>'+historyIllustrationAndroid()+'<div class="note">'+ui('Отличаем первоисточники, исследования и гипотезы. История языка, культуры и происхождения населения — разные вопросы.','Birincil kaynak, araştırma ve hipotezleri ayırıyoruz. Dil, kültür ve nüfus kökeni farklı konulardır.','Distinguish primary sources, research and hypotheses. Language, culture and population ancestry are different questions.')+'</div><section class="card history-controls"><label for="history-search">'+ui('Поиск по истории','Tarihte ara','Search history')+'</label><input class="search" id="history-search" type="search" value="'+escape(historyQuery)+'" placeholder="'+ui('Название, событие, источник','Başlık, olay, kaynak','Title, event, source')+'"><div class="filterrow">'+['Все','Древность','Средневековье','Новое время','Исследования'].map((x,i)=>'<button class="level '+(historyFilter===x?'active':'')+'" aria-pressed="'+(historyFilter===x)+'" onclick="filterHistory('+i+')">'+translateUI(x)+'</button>').join('')+'</div><button class="secondary" aria-pressed="'+historyUnread+'" onclick="historyUnread=!historyUnread;historyView()">'+(historyUnread?ui('✓ Только непрочитанные','✓ Yalnızca okunmamış','✓ Unread only'):ui('Только непрочитанные','Yalnızca okunmamış','Unread only'))+'</button></section><p id="history-count" class="sub" role="status"></p><div id="history-results" class="timeline"></div>'+heritageReading31('history')+heritageReadingRound3('history');
 $('history-search').addEventListener('input',()=>{historyQuery=$('history-search').value;historyResults()});historyResults()}
function filterHistory(i){historyFilter=['Все','Древность','Средневековье','Новое время','Исследования'][i];historyView()}
function markRead(i){if(!articles[i])return;if(!state.read.includes(i)){state.read.push(i);save()}historyView()}
function collection(title,sub,items){$('view').innerHTML=heading(title,sub)+(items===culture?cultureIllustrationAndroid():'')+'<div class="grid heritage-grid">'+items.map(a=>'<article class="card"><span class="symbol">'+(a.icon||'✧')+'</span><h3>'+contentHTML(a.title)+'</h3><p>'+contentHTML(a.text)+'</p>'+(a.url?'<a class="source" href="'+a.url+'" target="_blank" rel="noopener noreferrer">Читать источник</a>':'<small class="sub">Редакторский материал</small>')+'</article>').join('')+'</div>'+(items===culture?heritageReading31('culture'):'')}
const HERO_SOURCE_31='https://karachai.ucoz.ru/publ/ist/batchaev_sh_m/k_120_letiju_georgievskogo_kavalera_d_k_bajramukova_1894_1922/23-1-0-879';
const HERO_CATEGORIES_31=['literature','arts','education','history'];
const heroCategory31=(id)=>({literature:ui('Литература','Edebiyat','Literature'),arts:ui('Искусство','Sanat','Arts'),education:ui('Просвещение','Eğitim','Education'),history:ui('Исторические личности','Tarihî şahsiyetler','Historical figures')})[id];
const heroSupplement31={
 'Исмаил Семёнов':()=>ui('Согласно КЧГУ, поэт (1891–1981) родился в Учкулане, а с 1943 по 1957 год находился в Средней Азии в связи с депортацией. В 2025 году университет назвал в его честь центр языка и культуры.','KÇDU’ya göre şair (1891–1981) Uçkulan’da doğdu ve sürgün nedeniyle 1943–1957 yıllarında Orta Asya’da bulundu. Üniversite 2025’te dil ve kültür merkezine onun adını verdi.','According to KChSU, the poet (1891–1981) was born in Uchkulan and lived in Central Asia during the 1943–1957 deportation. In 2025 the university named its language and culture center after him.'),
 'Азрет Уртенов':()=>ui('Национальная библиотека КЧР сообщает, что в 1926 году он дебютировал в печати, затем собирал и издавал устное творчество. Библиотека хранит его прижизненные издания.','Karaçay-Çerkes Ulusal Kütüphanesine göre 1926’da ilk şiiri yayımlandı; daha sonra sözlü edebiyatı derledi ve yayımladı. Kütüphane sağlığında basılan eserlerini koruyor.','The KChR National Library notes that he made his publishing debut in 1926 and collected and published oral literature. The library preserves editions issued during his lifetime.'),
 'Умар Баблашевич Алиев':()=>ui('БРЭ отмечает его работу над грамматикой совместно с У. Д. Алиевым и руководство педагогическим институтом в 1962–1964 годах.','Büyük Rus Ansiklopedisi, U. D. Aliyev ile dil bilgisi çalışmalarını ve 1962–1964 yıllarında eğitim enstitüsünü yönettiğini belirtir.','The Great Russian Encyclopedia notes his grammar work with U. D. Aliev and leadership of the pedagogical institute in 1962–1964.'),

 'Кязим Мечиев':()=>ui('Его наследие объединяет поэзию и ремесло. Национальный музей Кабардино-Балкарии сохраняет память о поэте.','Mirası şiir ile zanaatı bir araya getirir. Kabardey-Balkar Ulusal Müzesi şairin anısını yaşatır.','His legacy brings poetry and craftsmanship together. The National Museum of Kabardino-Balkaria commemorates the poet.'),
 'Ислам Крымшамхалов':()=>ui('Музейные материалы описывают его работу в области образования и незавершённый проект азбуки на латинице. В Теберде сохранился его дом-музей.','Müze kaynakları eğitim çalışmalarını ve tamamlanmamış Latin alfabe projesini anlatır. Teberda’daki evi müze olarak korunmaktadır.','Museum sources describe his educational work and unfinished Latin alphabet project. His house in Teberda is preserved as a museum.'),
 'Кайсын Кулиев':()=>ui('В автобиографии поэт указывает, что родился 1 ноября 1917 года в Верхнем Чегеме. Его отец занимался скотоводством и охотой.','Şair otobiyografisinde 1 Kasım 1917’de Yukarı Çegem’de doğduğunu, babasının hayvancılık ve avcılıkla uğraştığını belirtir.','In his autobiography the poet states that he was born on 1 November 1917 in Upper Chegem. His father raised livestock and hunted.')
};
const HERO_PORTRAIT_31={
 'Кайсын Кулиев':{file:'kuliev.webp',credit:'M. Grebnev, 1978',source:'https://commons.wikimedia.org/wiki/File:Kaisyn_Kuliev_0041.jpg',license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/'},
 'Ислам Крымшамхалов':{file:'krymshamkhalov-group.webp',credit:'L. Rogozinsky (1864–1904)',source:'https://commons.wikimedia.org/wiki/File:Крымшамхаловы_Ислам_Пашаевич,_Айтек_Асланбекович,_Мырзакул_Пашаевич.jpg',license:'Public domain',licenseUrl:'https://creativecommons.org/publicdomain/mark/1.0/',group:true}
};
const HAMID_SOURCE_31='https://kchki.ru/content/батчаев-хамидт-хаджи-бекирович-знакомство-с-историей-издательства?page=6';
const HUBIEV_SOURCE_31='https://karachai.ucoz.ru/index/2_6/0-267';
function newProfiles31(){return [
 {id:'daut-efendi-batchaev',initials:'ДБ',category:'history',name:ui('Даут-эфенди Батчаев','Daut Efendi Batçayev','Daut Efendi Batchaev'),names:['Даут Хаджи Батчаев','Даут-эфенди Хаджаевич Батчаев','Daut Efendi Batçayev','Daut Efendi Batchaev'],years:ui('XX век · даты уточняются','20. yüzyıl · tarihler belirsiz','20th century · dates unknown'),field:ui('Религиозная и общественная история','Din ve toplum tarihi','Religious and social history'),text:ui('Т. И. Атаев и Р. М. Бегеулов в научной статье 2015 года упоминают Даут-эфенди Хаджаевича Батчаева среди духовных деятелей, подвергшихся репрессиям. Авторы сообщают о приговоре к пяти годам лагерей и ссылаются на архивное дело 128. Первичные документы и даты жизни пока не проверены.','T. İ. Atayev ve R. M. Begeulov, 2015 tarihli bilimsel makalede Daut Efendi Batçayev’i baskıya uğrayan din görevlileri arasında anar. Beş yıl kamp cezasını ve 128 numaralı arşiv dosyasını belirtirler. Birincil belgeler ve yaşam tarihleri henüz doğrulanmamıştır.','In a 2015 scholarly article T. I. Ataev and R. M. Begeulov mention Daut Efendi Khadzhaevich Batchaev among religious figures subjected to repression. They report a five-year camp sentence and cite archival file 128. Primary documents and life dates have not yet been verified.'),url:'https://www.gramota.net/article/hss20151605/pdf#page=4'},
 {id:'abdul-kerim-khasanov',initials:'АХ',category:'history',name:ui('Абдул-Керим Хасанов','Abdülkerim Hasanov','Abdul-Kerim Khasanov'),names:['Абукерим Хасанов','Абдул-Керим Хасанов','Abdülkerim Hasanov','Abdul-Kerim Khasanov'],years:ui('XX век · даты уточняются','20. yüzyıl · tarihler belirsiz','20th century · dates unknown'),field:ui('Общественная история','Toplum tarihi','Social history'),text:ui('В исследовании Т. И. Атаева и Р. М. Бегеулова (2015) Абдул-Керим Хасанов назван общественным и религиозным просветителем, связанным с событиями принудительной коллективизации 1930 года в Карачае. Это краткое историческое упоминание: полная биография и даты жизни требуют дополнительной сверки.','T. İ. Atayev ve R. M. Begeulov’un 2015 çalışmasında Abdülkerim Hasanov, Karaçay’da 1930 zorunlu kolektifleştirme olaylarıyla bağlantılı toplumsal ve dinî bir eğitimci olarak anılır. Bu kısa tarihsel kayıttır; tam biyografi ve yaşam tarihleri ayrıca incelenmelidir.','The 2015 study by T. I. Ataev and R. M. Begeulov describes Abdul-Kerim Khasanov as a social and religious educator associated with the events of forced collectivization in Karachay in 1930. This is a brief historical reference; his full biography and life dates require further verification.'),url:'https://www.gramota.net/article/hss20151605/pdf#page=4'},

 {id:'muhammad-efendi-khubiev',initials:'МХ',category:'history',name:ui('Мухаммад-Эфенди Хубиев','Muhammed Efendi Hubiyev','Muhammad Efendi Khubiev'),names:['Магомет-эфенди Хубиев','Мухаммад-Эфенди Хубиев','Muhammed Efendi Hubiyev','Muhammad Efendi Khubiev'],years:ui('XIX век','19. yüzyıl','19th century'),field:ui('Религиозная и общественная история','Din ve toplum tarihi','Religious and social history'),text:ui('Исторический обзор Карачая упоминает кадия Магомет-эфенди Хубиева (Кадох-улу) в связи с событиями 1855 года и его последующим возвращением на родину после амнистии. Даты рождения и смерти в этом источнике не установлены; сведения о ранней жизни и портрет требуют отдельной проверки.','Karaçay tarihine ilişkin bir inceleme kadı Magomet Efendi Hubiyev’i (Kadoh-ulu) 1855 olayları ve af sonrasında memleketine dönüşü ile ilişkilendirir. Kaynak doğum ve ölüm tarihlerini belirtmez; erken yaşamı ve portresi ayrıca doğrulanmalıdır.','A historical overview of Karachay mentions the qadi Magomet Efendi Khubiev (Kadokh-ulu) in connection with the events of 1855 and his subsequent return home after an amnesty. This source does not establish his birth or death dates; his early life and portrait require further verification.'),url:HUBIEV_SOURCE_31},
 {id:'hamid-batchaev-publisher',initials:'ХБ',category:'literature',name:ui('Хамид Батчаев','Hamid Batçayev','Hamid Batchaev'),names:['Хамид Батчаев','Hamid Batçayev','Hamid Batchaev'],years:'1904/1906–1988',field:ui('Писатель и издатель','Yazar ve yayıncı','Writer and publisher'),text:ui('По биографической справке Карачаево-Черкесского книжного издательства, Хамид Хаджи-Бекирович Батчаев занимался журналистикой и прозой, работал наборщиком карачаевских изданий арабским письмом, а в 1932–1941 годах возглавлял областное издательство. В справке приведены два варианта года рождения — 1904 и 1906. Это не Даут-Хаджи Батчаев из пользовательского видеоматериала.','Karaçay-Çerkes kitap yayınevinin biyografisine göre Hamid Hacı Bekiroviç Batçayev gazetecilik ve düzyazıyla uğraştı, Arap harfli Karaçay yayınlarında dizgici olarak çalıştı ve 1932–1941 yıllarında bölge yayınevini yönetti. Kaynak iki doğum yılı verir: 1904 ve 1906. Kullanıcı videosundaki Davut Hacı Batçayev ile aynı kişi değildir.','According to the Karachay-Cherkess book publishing house, Hamid Khadzhi-Bekirovich Batchaev was a journalist and prose writer, worked as a typesetter for Karachay publications in Arabic script, and headed the regional publisher in 1932–1941. The source gives two possible birth years, 1904 and 1906. He is not Daut Khadzhi Batchaev from the submitted video.'),url:HAMID_SOURCE_31}
]}
function heroPortrait31(h){const p=HERO_PORTRAIT_31[h.name];return p?'<img class="hero-portrait'+(p.group?' hero-group-photo':'')+'" src="portraits/'+p.file+'" alt="'+escape(p.group?ui('Групповая фотография: Ислам Крымшамхалов слева','Grup fotoğrafı: İslam Krımşamhalov solda','Group photograph: Islam Krymshamkhalov on the left'):contentText(h.name))+'" loading="lazy" width="104" height="130">':'<div class="profile-initials" aria-hidden="true">'+escape(h.initials)+'</div>'}
function heroPortraitCredit31(h){const p=HERO_PORTRAIT_31[h.name];return p?'<small>'+escape(p.credit)+' · <a href="'+escape(p.source)+'" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="'+escape(p.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+escape(p.license)+'</a> · WebP'+(p.group?' · '+ui('Ислам — слева, фото не обрезано','İslam solda, fotoğraf kırpılmadı','Islam is on the left; photo not cropped'):'')+'</small>':''}
function heroProfiles31(){return [...heroesExtended.map((h,i)=>({...h,id:'legacy-'+i,category:['literature','literature','arts','education','literature','literature','literature','education','history','arts','education'][i]})),{id:'dzhatday-bayramukov',initials:'ДБ',category:'history',name:ui('Джатдай Байрамуков','Catday Bayramukov','Dzhatday Bayramukov'),years:'1894–1922',field:ui('Военная история','Askerî tarih','Military history'),text:ui('По исследованию историка Ш. М. Батчаева, Джатдай Байрамуков родился в Хурзуке в 1894 году. В годы Первой мировой войны служил в армии, получил Георгиевские награды и помогал раненым товарищам. Автор ссылается на материалы РГВИА (ф. 3644, оп. 1, д. 4, л. 53–56); архивные листы редакцией приложения пока не проверены непосредственно.','Tarihçi Ş. M. Batçayev’in araştırmasına göre Catday Bayramukov 1894’te Hurzuk’ta doğdu. Birinci Dünya Savaşı’nda görev yaptı, Aziz Georgiy nişanları aldı ve yaralı arkadaşlarına yardım etti. Araştırmacı Rus askerî tarih arşivine atıfta bulunur (f. 3644, op. 1, d. 4, l. 53–56); belgeler uygulama ekibince doğrudan incelenmemiştir.','According to historian Sh. M. Batchaev, Dzhatday Bayramukov was born in Khurzuk in 1894. He served during World War I, received St George awards and helped wounded comrades. The historian cites the Russian State Military Historical Archive (f. 3644, op. 1, d. 4, ll. 53–56); the app editors have not directly inspected the archival pages.'),url:HERO_SOURCE_31},...newProfiles31()]}
let heroFilter31='all';
function heroResults31(){const q=russianKey($('hero-search31').value);const rows=heroProfiles31().filter(h=>(heroFilter31==='all'||heroFilter31===h.category)&&russianKey([h.name,contentText(h.name),h.field,heroCategory31(h.category),h.id,...(h.names||[])].join(' ')).includes(q));$('hero-count31').textContent=ui('Найдено: ','Bulunan: ','Found: ')+rows.length;$('hero-results31').innerHTML=rows.map(h=>'<article class="card hero-profile"><div class="hero-card-head">'+heroPortrait31(h)+'<div><span class="tag">'+escape(heroCategory31(h.category))+'</span><h3>'+contentHTML(h.name)+'</h3><p class="sub">'+contentHTML(h.years)+'</p></div></div><p>'+contentHTML(h.text)+'</p>'+(heroSupplement31[h.name]&&h.name!=='Умар Баблашевич Алиев'?'<p>'+escape(heroSupplement31[h.name]())+'</p>':'')+'<div class="hero-card-links"><a class="source" href="'+escape(h.url)+'" target="_blank" rel="noopener noreferrer">'+ui('Биография и источник','Biyografi ve kaynak','Biography and source')+'</a>'+(h.name==='Кайсын Кулиев'?'<a class="source" href="https://k-kuliev.ru/biography/" target="_blank" rel="noopener noreferrer">'+ui('Автобиография','Otobiyografi','Autobiography')+'</a>':'')+(h.name==='Кязим Мечиев'?'<a class="source" href="https://museum-kbrglav.ru/publications/sobyitiya/otkrytie-monumenta-kjazima-mechieva" target="_blank" rel="noopener noreferrer">'+ui('Музей','Müze','Museum')+'</a>':'')+(h.name==='Ислам Крымшамхалов'?'<a class="source" href="https://museumkchr.ru/branches/9-dom-muzej-i-kramshamhalova.html" target="_blank" rel="noopener noreferrer">'+ui('Дом-музей','Ev müzesi','House museum')+'</a>':'')+(h.name==='Исмаил Семёнов'?'<a class="source" href="https://kchgu.ru/118727-2/" target="_blank" rel="noopener noreferrer">'+ui('КЧГУ','KÇDU','KChSU')+'</a>':'')+(h.name==='Азрет Уртенов'?'<a class="source" href="https://biblioteka09.ru/vecherpamyati/urtenov-azret.html" target="_blank" rel="noopener noreferrer">'+ui('Национальная библиотека','Ulusal kütüphane','National Library')+'</a>':'')+(h.name==='Умар Баблашевич Алиев'?'<a class="source" href="https://old.bigenc.ru/literature/text/1813062" target="_blank" rel="noopener noreferrer">'+ui('БРЭ','Büyük Rus Ansiklopedisi','Great Russian Encyclopedia')+'</a>':'')+heroPortraitCredit31(h)+'</div></article>').join('')||'<p class="note">'+ui('Ничего не найдено','Sonuç yok','No results')+'</p>'}
function filterHeroes31(id){heroFilter31=id;document.querySelectorAll('[data-hero-category]').forEach(b=>{b.classList.toggle('active',b.dataset.heroCategory===id);b.setAttribute('aria-pressed',String(b.dataset.heroCategory===id))});heroResults31()}
function heroes(){$('view').innerHTML=heading(ui('Герои народа','Halkın kahramanları','Heroes of the people'),ui('Личности, внёсшие вклад в историю и культуру.','Tarih ve kültüre katkı sağlayan kişiler.','People who contributed to history and culture.'))+'<section class="card hero-toolbar"><label for="hero-search31">'+ui('Поиск по имени','İsme göre ara','Search by name')+'</label><input id="hero-search31" class="search" type="search"><div class="filterrow">'+['all',...HERO_CATEGORIES_31].map(id=>'<button class="level '+(id===heroFilter31?'active':'')+'" data-hero-category="'+id+'" aria-pressed="'+(id===heroFilter31)+'" onclick="filterHeroes31(this.dataset.heroCategory)">'+(id==='all'?ui('Все','Tümü','All'):escape(heroCategory31(id)))+'</button>').join('')+'</div></section><p id="hero-count31" class="sub" role="status"></p><div id="hero-results31" class="grid heritage-grid"></div><p class="sub">'+ui('Инициалы используются там, где право на портрет не подтверждено.','Portre izni doğrulanmamışsa baş harfler kullanılır.','Initials are used where portrait rights are not verified.')+'</p>';$('hero-search31').addEventListener('input',heroResults31);heroResults31()}
function heritageReadingRound3(kind){const historical=kind==='history';return historical?'<section class="card heritage-reading"><span class="tag">'+ui('Историческая справка','Tarih notu','Historical note')+'</span><h3>'+ui('Три графические системы','Üç yazı sistemi','Three writing systems')+'</h3><figure class="heritage-figure"><img src="heritage/scripts.png" width="1000" height="496" loading="lazy" alt="'+ui('Название языка кириллицей, латиницей и арабской графикой','Dilin Kiril, Latin ve Arap yazılarıyla adı','Language name in Cyrillic, Latin and Arabic scripts')+'"><figcaption>'+ui('Современная иллюстрация, не архивный документ.','Modern görsel, arşiv belgesi değildir.','Modern illustration, not an archival document.')+' ThatDohDude, 2023 · <a href="https://commons.wikimedia.org/wiki/File:Karachay-Balkar.png">Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></figcaption></figure><div class="heritage-mini-timeline"><div><strong>1916</strong><span>'+ui('Арабская основа алфавита Акбаева и Алиева','Akbayev ve Aliyev’in Arap temelli alfabesi','Arabic-based alphabet by Akbaev and Aliev')+'</span></div><div><strong>1926</strong><span>'+ui('Переход к латинской графике','Latin yazısına geçiş','Transition to Latin script')+'</span></div><div><strong>1938</strong><span>'+ui('Переход к кириллице','Kiril yazısına geçiş','Transition to Cyrillic')+'</span></div></div><a class="source" href="https://minlang.iling-ran.ru/lang/karachaevo-balkarskiy-yazyk" target="_blank" rel="noopener noreferrer">'+ui('Институт языкознания РАН','Rusya Bilimler Akademisi Dilbilim Enstitüsü','Russian Academy of Sciences Institute of Linguistics')+'</a></section>':'<section class="card heritage-reading"><span class="tag">'+ui('Музейные коллекции','Müze koleksiyonları','Museum collections')+'</span><h3>'+ui('Разновидности кийиза','Keçe halı türleri','Types of felt carpets')+'</h3><p>'+ui('Выставка Национального музея КБР 2024 года представляла узорные, вырезные и занавесные войлочные изделия. Музей подчёркивает связь современного ремесла с сохранением традиций.','Kabardey-Balkar Ulusal Müzesi’nin 2024 sergisi desenli, kesme ve perde tipi keçe ürünleri tanıttı. Müze çağdaş zanaatın gelenekleri sürdürmedeki rolünü vurgular.','The Kabardino-Balkarian National Museum’s 2024 exhibition presented patterned, cut-out and curtain-type felt works. The museum highlights how contemporary craft preserves traditions.')+'</p><a class="source" href="https://museum-kbrglav.ru/expo/vojlok-tradicii-i-sovremennost" target="_blank" rel="noopener noreferrer">'+ui('Музейная выставка','Müze sergisi','Museum exhibition')+'</a></section>'}
function heritageReading31(kind){const historical=kind==='history';return '<section class="card heritage-reading"><span class="tag">'+ui('Дополнительное чтение','Ek okuma','Further reading')+'</span><h3>'+(historical?ui('Биография и архив','Biyografi ve arşiv','Biography and archives'):ui('Культура в личных воспоминаниях','Kişisel anılarda kültür','Culture through personal memories'))+'</h3><p>'+(historical?ui('Биография Джатдая Байрамукова показывает, как историк связывает судьбу человека с документами эпохи. Архивная ссылка позволяет проверить сведения, но не заменяет чтение оригинала.','Catday Bayramukov’un biyografisi tarihçinin bir yaşamı dönem belgeleriyle nasıl ilişkilendirdiğini gösterir. Arşiv atfı özgün belgeyi okumanın yerini tutmaz.','Dzhatday Bayramukov’s biography illustrates how historians connect a life with contemporary documents. An archival citation does not replace reading the original.'):ui('Автобиография Кайсына Кулиева помогает познакомиться с семейным бытом, природой и языковой средой Верхнего Чегема глазами самого поэта. Личное воспоминание не следует обобщать на весь народ.','Kaysın Kuliyev’in otobiyografisi Yukarı Çegem’deki aile yaşamını, doğayı ve dil ortamını şairin gözünden tanıtır. Kişisel anılar tüm halka genellenmemelidir.','Kaisyn Kuliev’s autobiography introduces family life, nature and the linguistic setting of Upper Chegem through the poet’s eyes. Individual recollections should not be generalized to an entire people.'))+'</p><a class="source" href="'+(historical?HERO_SOURCE_31:'https://k-kuliev.ru/biography/')+'" target="_blank" rel="noopener noreferrer">'+ui('Читать источник','Kaynağı oku','Read source')+'</a></section><section class="card heritage-reading"><h3>'+(historical?ui('История письменности и издательств','Yazı ve yayıncılık tarihi','History of writing and publishing'):ui('Дом-музей в Теберде','Teberda ev müzesi','House museum in Teberda'))+'</h3><p>'+(historical?ui('Биографическая справка Хамида Батчаева знакомит с карачаевской печатью на арабской графике и работой областного издательства XX века.','Hamid Batçayev’in biyografisi Arap harfli Karaçay basını ve 20. yüzyıl bölge yayınevine ışık tutar.','Hamid Batchaev’s biography offers an introduction to Karachay printing in Arabic script and regional publishing in the 20th century.'):ui('Музей-заповедник рассказывает о доме Ислама Крымшамхалова, построенном в 1893 году. Это пример связи культурного наследия с конкретным местом и музейным собранием.','Müze, İslam Krımşamhalov’un 1893’te inşa edilen evini tanıtır. Kültürel mirasın bir yer ve müze koleksiyonuyla bağını gösterir.','The museum describes Islam Krymshamkhalov’s house, built in 1893. It connects cultural heritage with a specific place and museum collection.'))+'</p><a class="source" href="'+(historical?HAMID_SOURCE_31:'https://museumkchr.ru/branches/9-dom-muzej-i-kramshamhalova.html')+'" target="_blank" rel="noopener noreferrer">'+ui('Читать источник','Kaynağı oku','Read source')+'</a></section>'}

function phrases(){$('view').innerHTML=heading('Разговорник','Короткие фразы для повседневных ситуаций.')+note+'<div class="card"><h3>Практика выражений</h3><p>Проверь себя по словарю, повтори вопросы, приветствия и ответы.</p><button class="primary" onclick="phrasePractice()">Практиковаться</button><a class="secondary" href="#practice15">Собрать фразу</a></div><div class="sectionhead"><h2>Мини-диалоги и примеры</h2></div><div class="grid heritage-grid">'+conversationSets.map((c,i)=>'<article class="card"><h3>'+contentHTML(c.title)+'</h3><p>'+contentHTML(c.description)+'</p><button class="secondary" onclick="conversationView('+i+')">Читать</button></article>').join('')+'</div>'}
function conversationView(i){let c=conversationSets[i];$('view').innerHTML=heading(c.title,c.description)+note+'<div class="card dialogue">'+c.lines.map((l,j)=>'<div class="speech '+(j%2?'reply':'')+'"><b>'+escape(l[0])+'</b><details><summary>Перевод</summary><p>'+contentHTML(l[1])+'</p></details></div>').join('')+(c.source?'<p><a class="source" href="'+c.source+'" target="_blank" rel="noopener noreferrer">Справочный материал</a></p>':'')+'</div><div class="actionline"><button class="primary" onclick="phrasePractice()">Практика</button><button class="secondary" onclick="phrases()">К разговорнику</button></div>'}
function phrasePractice(){startPractice(data.map((w,i)=>i).filter(i=>categories[i]==='Разговорник'),'Разговорные выражения')}
function more(){profileHub()}
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function previewLesson(i){const l=lessons[i];$('view').innerHTML=heading(l.title,l.desc)+(state.lang==='tr'||state.lang==='en'?'<p class="note">'+ui('','Ders teorisi çevrilmiştir; anlamlar ön çeviridir. Belirsiz sorularda Rusça kaynak anlamı gösterilebilir.','Lesson theory is translated; glosses are preliminary. Ambiguous questions may show the original Russian meaning.')+'</p>':'')+guideBanner('ismail','Исмаил','Сначала прочитай правило и слова. Затем проверь себя в задании.')+note+'<div class="card"><span class="tag">Теория</span><p>'+contentHTML(l.theory)+'</p></div><div class="sectionhead"><h2>Слова и формы</h2></div><div class="card">'+l.words.map(j=>'<div class="wordrow"><div>'+formHTML(data[j][0])+'</div><span>'+escape(practiceGloss(j))+'</span></div>').join("")+'</div><div class="actionline"><button class="primary" onclick="startLesson('+i+')">'+(draftFor(i)?'Продолжить упражнение':'Начать упражнение')+'</button>'+(draftFor(i)?'<button class="secondary" onclick="restartLesson('+i+')">Начать заново</button>':'')+'<button class="secondary" onclick="language()">Назад</button></div>'}
function splitMeaning(s){return s.split(/\s*\/\s*/).map(normalAnswer)}
function matchingForms(prompt){return [...new Set(splitMeaning(prompt).flatMap(x=>translationIndex[1].get(russianKey(x))||[]).flatMap(i=>forms(data[i][0])))]}
// Check each explicitly registered spelling in both directions for ambiguity detection.
function equivalentFormKeys(word){
 const key=normalAnswer(word),result=new Set(forms(word).map(normalAnswer));
 for(const [base,alts] of Object.entries(variants))if(alts.some(x=>normalAnswer(x)===key)){result.add(normalAnswer(base));for(const a of alts)result.add(normalAnswer(a))}
 return result
}
function typedAnswerForms(q){return preferredForms([q.correct,...(q.allowed||[])])}
function isTypedAnswerCorrect(q,value){return typedAnswerForms(q).some(a=>normalAnswer(a)===normalAnswer(value))}

function overlap(a,b){return [...a].some(x=>b.has(x))}
function allMeanings(word){return [...new Set(forms(word).flatMap(x=>translationIndex[0].get(translationKey(x))||[]).map(i=>data[i][1]))]}
function meaningKeys(meaning){return new Set(splitMeaning(meaning).map(russianKey))}
function answerKeys(value,reverse){return reverse?equivalentFormKeys(value):meaningKeys(value)}
function makeQuestions(pool){return pool.map((j,k)=>{let typed=k%3===2,target=k%3===0?1:0,correct=data[j][target],prompt=data[j][1-target],reverse=target===0;let allowed=[...new Set(reverse?matchingForms(prompt):allMeanings(prompt))];if(!allowed.includes(correct))allowed.push(correct);let validKeys=new Set(allowed.flatMap(a=>[...answerKeys(a,reverse)])),usedKeys=new Set(answerKeys(correct,reverse)),options=[correct];let add=v=>{if(options.length>=4)return;let keys=answerKeys(v,reverse);if(!overlap(keys,validKeys)&&!overlap(keys,usedKeys)){options.push(v);for(const x of keys)usedKeys.add(x)}};for(const n of shuffle(pool.filter(n=>n!==j)))add(data[n][target]);if(options.length<4){for(let tries=0;tries<40&&options.length<4;tries++)add(data[Math.floor(Math.random()*data.length)][target]);if(options.length<4){const offset=Math.floor(Math.random()*data.length);for(let n=0;n<data.length&&options.length<4;n++)add(data[(offset+n)%data.length][target])}}return {q:prompt,correct,choices:shuffle(options),allowed,typed,reverse,wordIndex:j,context:categories[j],otherMeanings:!reverse?allowed.filter(x=>x!==correct):[]}})}
// A draft records only completed answers, not randomized choices or typed personal text.
function lessonSignature(i){let l=lessons[i];if(!l)return '';let raw=JSON.stringify(l.words.map(j=>[j,legacyData[j],[legacyData[j][0],...(legacyVariants[legacyData[j][0]]||[])]]));let hash=2166136261;for(let k=0;k<raw.length;k++){hash^=raw.charCodeAt(k);hash=Math.imul(hash,16777619)}return (hash>>>0).toString(16)}
function cleanDrafts(raw){let result={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;for(const [key,d] of Object.entries(raw)){let i=Number(key);if(!Number.isInteger(i)||String(i)!==key||!lessons[i]||!d||d.signature!==lessonSignature(i)||!Array.isArray(d.answers)||!d.answers.length||d.answers.length>lessons[i].words.length||d.answers.some(v=>typeof v!=='boolean')||!Number.isSafeInteger(d.updated)||d.updated<0)continue;result[i]={signature:d.signature,answers:[...d.answers],updated:d.updated}}return result}
function draftFor(i){return state.lessonDrafts[i]||null}
function recentDraftId(){let ids=Object.keys(state.lessonDrafts).map(Number);ids.sort((a,b)=>state.lessonDrafts[b].updated-state.lessonDrafts[a].updated);return ids[0]??null}
function draftLabel(i){const d=draftFor(i);return d?'Отвечено '+d.answers.length+' из '+lessons[i].words.length:''}
function startLesson(i){if(!lessons[i])return;const d=draftFor(i),questions=makeQuestions(lessons[i].words),answers=d?[...d.answers]:[];quiz={type:'lesson',id:i,pos:answers.length,correct:answers.filter(Boolean).length,questions,missed:answers.flatMap((ok,k)=>ok?[]:[quizReviewEntry(questions[k],'lesson')]),answered:false,answers};if(quiz.pos===questions.length){completeQuiz();return}quizView();window.scrollTo(0,0)}
function restartLesson(i){if(!lessons[i]||!confirm('Начать это упражнение заново? Отвеченные вопросы не будут восстановлены.'))return;delete state.lessonDrafts[i];save();startLesson(i)}
function leaveQuiz(){if(quiz?.type==='lesson'){if(route()==='language')language();else render()}else if(quiz?.trainer)trainerView();else render();window.scrollTo(0,0)}
function startPractice(pool,title){if(!pool.length){$('view').innerHTML=heading(title,'Пока нет слов для повторения.')+'<button class="secondary" onclick="render()">Назад</button>';return}quiz={type:'practice',title,pos:0,correct:0,questions:makeQuestions(shuffle(pool).slice(0,10)),missed:[],answered:false};quizView()}
function favoritePractice(){startPractice(state.favorites,'Избранные слова')}
function reviewPractice(){startPractice(state.review,'Повторение ошибок')}
function localizedMeaningKeys(value){return new Set(splitMeaning(value))}
function questionGlosses(q){
 const localized=q.choices?.map(practiceMeaning)||[];if(state.lang==='ru')return localized;
 const used=new Set();let collision=false;
 for(const label of localized){const keys=localizedMeaningKeys(label);if(overlap(keys,used))collision=true;for(const key of keys)used.add(key)}
 return collision?q.choices.map((c,i)=>localized[i]===c+' (RU)'?localized[i]:localized[i]+' · '+c+' (RU)'):localized
}
// For a reverse exercise, retain the original RU meaning beside a potentially ambiguous translated prompt.
// Native accepted answers and the persisted lesson signature are never changed.
const reverseGlossIndex31={tr:new Map(),en:new Map()};
for(const [id,gloss] of INTERNATIONAL_GLOSSES)for(const [locale,k] of [['tr',0],['en',1]])for(const key of localizedMeaningKeys(gloss[k])){
 const index=reverseGlossIndex31[locale];if(!index.has(key))index.set(key,[]);index.get(key).push(id)
}
function reverseQuestionGloss(q){
 const label=practiceGloss(q.wordIndex);if(state.lang==='ru'||!reverseGlossIndex31[state.lang])return label;
 const index=reverseGlossIndex31[state.lang],accepted=new Set((q.allowed||[]).flatMap(a=>[...equivalentFormKeys(a)]));
 for(const key of localizedMeaningKeys(label))for(const id of index.get(key)||[]){
  if(!overlap(equivalentFormKeys(data[id][0]),accepted))return label+' · '+q.q+' (RU)'
 }
 return label
}
// The UI labels are derived from the same raw question as the grading logic.
// Keep raw questions, accepted answers and draft signatures unchanged.
function quizPromptLabel(q,type){
 if(type==='history'||type==='grammar')return contentText(q.q);
 return q.reverse?reverseQuestionGloss(q):formText(q.q);
}
function quizCorrectLabel(q,type){
 if(q.reverse)return formText(q.correct);
 if(['lesson','practice','daily'].includes(type))return questionGlosses(q)[q.choices.indexOf(q.correct)]??q.correct;
 return type==='history'?contentText(q.correct):q.correct;
}
function quizReviewEntry(q,type,answer){
 const entry={q:q.q,correct:q.reverse?formText(q.correct):q.correct};
 if(answer!==undefined)entry.answer=answer;
 if(state.lang==='tr'||state.lang==='en'){
  entry.q=quizPromptLabel(q,type);entry.correct=quizCorrectLabel(q,type);
 }
 return entry;
}
function quizView(){let q=quiz.questions[quiz.pos];const wordQuiz=['lesson','practice','daily'].includes(quiz.type),labels=wordQuiz&&!q.reverse&&!q.typed?questionGlosses(q):q.choices;quiz.answered=false;$('view').innerHTML=heading(quiz.type==='lesson'?lessons[quiz.id].title:(quiz.title||'Историческая викторина'),'Вопрос '+(quiz.pos+1)+' из '+quiz.questions.length)+(wordQuiz&&(state.lang==='tr'||state.lang==='en')?'<p class="note quiz-draft-notice">'+ui('','Anlam çevirileri taslaktır. Belirsiz sorularda Rusça kaynak anlamı da gösterilebilir.','Glosses are drafts. Ambiguous questions may also show the original Russian meaning.')+'</p>':'')+'<div class="bar"><span style="width:'+quiz.pos/quiz.questions.length*100+'%"></span></div><div class="card"><p>'+(q.typed?'Напиши перевод на карачаево-балкарском':(quiz.type==='lesson'||quiz.type==='practice'||quiz.type==='daily')?(q.reverse?'Выбери перевод на карачаево-балкарском':ui('Выбери перевод на русском','Anlamı seç','Choose the meaning')):'Выбери правильный ответ')+'</p><div class="quizword">'+escape(quizPromptLabel(q,quiz.type))+(!q.reverse&&['lesson','practice','daily'].includes(quiz.type)?latinHTML(formText(q.q)):'')+'</div>'+((q.otherMeanings?.length)?'<p class="sub">Тема: '+escape(q.context)+'</p>':'')+(q.typed?'<form id="answer-form"><p class="sub">Подойдут оба известных варианта языка.</p><input class="search" id="answer" aria-label="Твой перевод" placeholder="Напиши ответ" autocomplete="off" required><div class="keypad" aria-label="Буквы и сочетания">'+['къ','гъ','нг','дж','ё','ю','ъ'].map((letter,i)=>'<button type="button" class="secondary" onclick="insertQuizLetter('+i+')">'+letter+'</button>').join('')+'</div><button class="secondary" type="submit" id="submit-answer">Проверить</button></form>':'<div class="choices">'+q.choices.map((c,i)=>'<button class="option" onclick="checkQuiz('+i+')">'+escape(q.reverse?formText(c):quiz.type==='history'?contentText(c):labels?.[i]??c)+'</button>').join('')+'</div>')+'<p class="feedback" aria-live="polite" id="feedback"></p><div id="dialect-answer-detail"></div><button class="primary" id="next" disabled onclick="nextQuiz()">Дальше</button> <button class="secondary" onclick="leaveQuiz()">'+(quiz.type==='lesson'?'Выйти и сохранить':'Выйти')+'</button></div>';if(q.typed)$('answer-form').onsubmit=e=>{e.preventDefault();checkTyped()}}
function normalAnswer(s){return String(s).normalize('NFC').toLowerCase().trim().replace(/[.!?…]+$/u,'').trim().replace(/\s+/g,' ')}
function insertQuizLetter(i){const el=$('answer'),letter=['къ','гъ','нг','дж','ё','ю','ъ'][i];if(!el||el.disabled||quiz?.answered||!letter)return;const start=el.selectionStart??el.value.length,end=el.selectionEnd??start;el.value=el.value.slice(0,start)+letter+el.value.slice(end);el.focus?.();el.setSelectionRange?.(start+letter.length,start+letter.length)}
function checkTyped(){let q=quiz.questions[quiz.pos],value=$('answer').value;if(!value.trim()||quiz.answered)return;$('answer').disabled=true;$('submit-answer').disabled=true;document.querySelectorAll('.keypad button').forEach(el=>el.disabled=true);finishAnswer(isTypedAnswerCorrect(q,value),value)}
function checkQuiz(i){if(!quiz||quiz.answered||!quiz.questions[quiz.pos]||!Number.isInteger(i)||i<0||i>=quiz.questions[quiz.pos].choices.length)return;let q=quiz.questions[quiz.pos],right=q.choices[i]===q.correct;document.querySelectorAll('.option').forEach((el,k)=>{el.disabled=true;if(q.choices[k]===q.correct)el.classList.add('correct');else if(k===i)el.classList.add('wrong')});finishAnswer(right,q.choices[i])}
function reportQuizVariant(){
 const q=quiz?.questions[quiz.pos];if(!quiz?.answered||!q?.typed||!Number.isInteger(q.wordIndex)||!quiz.lastTypedAnswer)return;
 const i=q.wordIndex,w=data[i];if(!w)return;
 $('modalbody').innerHTML='<h2>Предложить вариант ответа</h2><p>'+escape(state.lang==='tr'||state.lang==='en'?practiceGloss(i)+' · '+w[1]+' (RU)':w[1])+' — '+escape(formText(w[0]))+'</p><form id="variant17-form"><label for="variant17-value">Твой вариант</label><textarea class="search" id="variant17-value" maxlength="400" required>'+escape(quiz.lastTypedAnswer)+'</textarea><label for="variant17-dialect">Вариант языка</label><select class="search" id="variant17-dialect"><option>Не указано</option><option>Карачаевский</option><option>Балкарский</option><option>Оба варианта</option></select><p class="sub">Не указывай личные данные. Замечание сохраняется только на устройстве, его можно выгрузить из словаря («Мои замечания»). Ответ не становится автоматически правильным.</p><button class="primary" type="submit">Сохранить замечание</button></form>';
 $('variant17-form').onsubmit=e=>{e.preventDefault();if(saveCorrection(i,$('variant17-value').value,$('variant17-dialect').value)){$('modal').close();$('feedback').textContent+=' · '+ui('Замечание сохранено.','Not kaydedildi.','Feedback saved.')}};
 $('modal').showModal()
}
function finishAnswer(right,value){if(quiz.answered)return;quiz.answered=true;let q=quiz.questions[quiz.pos];trackAnswer(right);state.totalAnswers++;if(right){quiz.correct++;state.correctAnswers++;if(q.wordIndex!==undefined)state.review=state.review.filter(x=>x!==q.wordIndex)}else{if(q.wordIndex!==undefined&&!state.review.includes(q.wordIndex))state.review.push(q.wordIndex);(quiz.missed??=[]).push(quizReviewEntry(q,quiz.type,value))}if(q.wordIndex!==undefined)recordReview(q.wordIndex,right);if(quiz.type==='lesson'){quiz.answers.push(right);state.lessonDrafts[quiz.id]={signature:lessonSignature(quiz.id),answers:[...quiz.answers],updated:Date.now()}}save();$('feedback').classList.toggle('answer-ok',right);$('feedback').classList.toggle('answer-error',!right);$('feedback').textContent=right?ui('Правильно!','Doğru!','Correct!'):ui('Верный ответ: ','Doğru cevap: ','Correct answer: ')+quizCorrectLabel(q,quiz.type);if(q.otherMeanings?.length)$('feedback').textContent+=' '+ui('Другие значения в словаре: ','Sözlükteki diğer anlamlar: ','Other dictionary meanings: ')+q.otherMeanings.map(practiceMeaning).join(' / ')+'.';if(q.explanation)$('feedback').textContent+=' '+contentText(q.explanation);if(q.typed&&q.reverse&&Number.isInteger(q.wordIndex)){
 const detail=$('dialect-answer-detail');if(detail){const accepted=typedAnswerForms(q);detail.innerHTML='<details class="dialect17-answer"><summary>Допустимые ответы ('+accepted.length+')</summary><p>'+escape(accepted.join(' / '))+'</p></details>'+(!right?'<p class="sub">Если твоего варианта нет в словаре, предложи его для вычитки.</p><button class="secondary" type="button" onclick="reportQuizVariant()">Предложить вариант ответа</button>':'')}
 quiz.lastTypedAnswer=String(value).slice(0,400)
}$('next').disabled=false;$('next').focus?.();if(quiz.type==='lesson'&&storageAvailable)$('feedback').textContent+=' · '+ui('Ответ сохранён.','Cevap kaydedildi.','Answer saved.')}
function nextQuiz(){if(!quiz?.answered)return;quiz.pos++;if(quiz.pos<quiz.questions.length){quizView();return}completeQuiz()}
function completeQuiz(){if(!quiz||quiz.finished||quiz.pos!==quiz.questions.length)return;quiz.finished=true;let isLesson=quiz.type==='lesson';const passed=quiz.correct===quiz.questions.length,isDaily=quiz.type==='daily',alreadyDaily=isDaily&&state.dailyDays.includes(quiz.day),earned=alreadyDaily?0:passed?10:quiz.correct*2;if(isDaily&&!alreadyDaily)state.dailyDays=cleanDays([...state.dailyDays,quiz.day]);if(isLesson){delete state.lessonDrafts[quiz.id];if(passed&&!state.completed.includes(quiz.id))state.completed.push(quiz.id)}markStudyDay(isDaily?quiz.day:dayKey());state.xp+=earned;state.attempts++;if(!isLesson&&!isDaily)state.games++;save();const missed=quiz.missed||[];$('view').innerHTML=heading(ui('Результат','Sonuç','Result'),ui('Ты ответил правильно на '+quiz.correct+' из '+quiz.questions.length+' вопросов.',quiz.questions.length+' sorudan '+quiz.correct+' tanesini doğru cevapladın.','You answered '+quiz.correct+' of '+quiz.questions.length+' questions correctly.'))+'<div class="card"><div class="quizword">+'+earned+' XP</div><p>'+(isDaily?ui('Задание дня завершено.','Günlük görev tamamlandı.','Daily task complete.')+' '+(passed?ui('Отличная работа!','Harika iş!','Great work!'):ui('Ошибки доступны для повторения.','Hataları tekrar edebilirsin.','Mistakes are available for review.')):passed?ui('Отлично! Упражнение завершено.','Harika! Alıştırma tamamlandı.','Great! Exercise complete.'):ui('Повтори ошибки и попробуй снова.','Hataları tekrar et ve yeniden dene.','Review your mistakes and try again.'))+'</p>'+(missed.length?'<h3>Разбор ошибок</h3>'+missed.map(m=>'<div class="wordrow"><b>'+escape(m.q)+'</b><span>'+escape(m.correct)+'</span></div>').join(''):'')+'<div class="actionline">'+(isLesson?'<button class="secondary" onclick="previewLesson('+quiz.id+')">Повторить урок</button><button class="secondary" onclick="language()">К курсу</button>'+(passed&&nextLessonIndex()>=0?'<button class="primary" onclick="continueCourse()">Следующий урок</button>':''):isDaily?'<button class="primary" onclick="dailyView()">К практике дня</button><a class="secondary" href="#progress">Достижения</a>':quiz.type==='grammar'?'<button class="primary" onclick="grammarView()">К грамматике</button>':quiz.trainer?'<button class="primary" onclick="trainerView()">К тренажёру</button><button class="secondary" onclick="startTrainer16()">Ещё тренировка</button>':'<button class="primary" onclick="games()">К играм</button>')+'</div>'+(quiz.questions.some(q=>Number.isInteger(q.wordIndex)&&state.review.includes(q.wordIndex))?'<a class="secondary" href="#trainer" onclick="trainerMode=\'errors\';trainerCategory=-1;trainerPage=0;if(route()===\'trainer\')trainerView()">Тренировка по ошибкам</a>':'')+'</div>';quiz.answered=false}
let flash=null;
function flashSetup(){
  $('view').innerHTML=heading('Карточки слов','Вспоминай перевод самостоятельно, затем проверяй себя.')+note+'<div class="card"><label for="flash-source">Набор слов</label><select class="search" id="flash-source">'+['Все слова','Избранное','Ошибки',...allCategories].map((c,i)=>'<option value="'+i+'">'+escape(c)+'</option>').join('')+'</select><label for="flash-direction">Направление перевода</label><select class="search" id="flash-direction"><option value="0">'+ui('Карачаево-балкарский → русский','Karaçay-Malkar → Türkçe (RU yedek)','Karachay-Balkar → English (RU fallback)')+'</option><option value="1">'+ui('Русский → карачаево-балкарский','Türkçe → Karaçay-Malkar (RU yedek)','English → Karachay-Balkar (RU fallback)')+'</option></select><p class="sub">До 15 карточек за занятие. Слова, которые не вспомнишь, попадут в повторение ошибок.</p><div class="actionline"><button class="primary" onclick="startFlash()">Начать</button><button class="secondary" onclick="games()">К играм</button></div><p class="feedback" id="flash-error" aria-live="polite"></p></div>'
}
function startFlash(){
  let source=Number($('flash-source').value),dir=Number($('flash-direction').value)===1?1:0;
  let pool=data.map((w,i)=>i).filter(i=>source===0||(source===1?state.favorites.includes(i):source===2?state.review.includes(i):categories[i]===allCategories[source-3]));
  if(!pool.length){$('flash-error').textContent='В выбранном наборе пока нет слов.';return}
  flash={pool:shuffle(pool).slice(0,15),dir,pos:0,known:0,shown:false};flashView()
}
function flashView(){
  if(!flash)return flashSetup();
  if(flash.pos===flash.pool.length){
    if(flash.smart){$('view').innerHTML=heading('Повторение завершено','Вспомнил '+flash.known+' из '+flash.pool.length+' слов.')+guideBanner('fatima','Фатима','Хорошая работа! Сложные слова можно повторить сегодня, остальные ждут своей даты.')+'<div class="card"><p>К повторению сегодня: '+dueWords().length+'</p><div class="actionline"><button class="primary" onclick="smartReviewView()">К повторению</button><a class="secondary" href="#home">Главная</a></div></div>';return}
    $('view').innerHTML=heading('Карточки завершены','Знакомые слова: '+flash.known+' из '+flash.pool.length)+ '<div class="card"><p>Слова, которые нужно повторить: '+(flash.pool.length-flash.known)+'.</p><div class="actionline"><button class="primary" onclick="flashSetup()">Новый набор</button><button class="secondary" onclick="reviewPractice()">Повторить ошибки</button><button class="secondary" onclick="games()">К играм</button></div></div>';return
  }
  let i=flash.pool[flash.pos],w=data[i],front=flash.dir?practiceGloss(i):formText(w[0]),answer=flash.dir?matchingForms(w[1]).map(formText).filter((x,j,a)=>a.indexOf(x)===j).join(' / '):practiceGloss(i);
  $('view').innerHTML=heading('Карточки слов','Слово '+(flash.pos+1)+' из '+flash.pool.length)+'<div class="bar"><span style="width:'+flash.pos/flash.pool.length*100+'%"></span></div><div class="card flash-card"><small>'+escape(categories[i])+'</small><div class="quizword">'+escape(front)+(!flash.dir?latinHTML(front):'')+'</div><div class="flash-answer" aria-live="polite">'+(flash.shown?'<strong>'+escape(answer)+'</strong>'+(flash.dir?latinHTML(answer):''):'<p>Вспомни перевод, прежде чем открыть ответ.</p>')+'</div><div class="actionline">'+(flash.shown?'<button class="secondary" onclick="rateFlash(false)">Не вспомнил</button><button class="primary" onclick="rateFlash(true)">Вспомнил</button>':'<button class="primary" onclick="revealFlash()">Показать ответ</button>')+'</div></div><button class="secondary" onclick="exitFlash()">Закончить занятие</button>'
}
function revealFlash(){if(!flash||flash.pos>=flash.pool.length)return;flash.shown=true;flashView()}
function rateFlash(known){if(!flash||!flash.shown||flash.pos>=flash.pool.length)return;let i=flash.pool[flash.pos];if(known){flash.known++;state.review=state.review.filter(x=>x!==i)}else if(!state.review.includes(i))state.review.push(i);recordReview(i,known);flash.pos++;flash.shown=false;if(flash.pos===flash.pool.length)markStudyDay();save();flashView()}

let gameSource=0;
function gamePool(){const favorites=new Set(state.favorites),review=new Set(state.review);return data.map((_,i)=>i).filter(i=>gameSource===0||(gameSource===1?favorites.has(i):gameSource===2?review.has(i):categories[i]===allCategories[gameSource-3]))}
function gameSetupError(message){games();$('game-filter-status').textContent=message}
function games(){ $('view').innerHTML=heading('Мини-игры','Повторяй язык и культуру в своём темпе.')+guideBanner('murat','Мурат','Выбери игру и закрепи знакомые слова.')+'<div class="card game-settings"><label for="game-source">Набор для игр «Найди пару» и «Собери слово»</label><select class="search" id="game-source" onchange="gameSource=Number(this.value);$(\'game-filter-status\').textContent=gamePool().length+\' слов в наборе\'">'+['Все слова','Избранное','Ошибки',...allCategories].map((c,i)=>'<option value="'+i+'" '+(i===gameSource?'selected':'')+'>'+escape(c)+'</option>').join('')+'</select><p class="sub" id="game-filter-status" role="status">'+gamePool().length+' слов в наборе</p></div><div class="grid"><div class="card"><span class="tag">Язык</span><h3>Карточки слов</h3><p>Вспоминай перевод и повторяй незнакомые слова.</p><button class="primary" onclick="flashSetup()">Учить</button></div><div class="card"><span class="tag">Язык</span><h3>Собери слово</h3><p>Собери перевод из букв.</p><button class="primary" onclick="startWord()">Играть</button></div><div class="card"><span class="tag">Язык</span><h3>Найди пару</h3><p>Соедини до пяти слов с их переводами.</p><button class="primary" onclick="startPairs()">Играть</button></div><div class="card"><span class="tag">История и культура</span><h3>Викторина</h3><p>Проверь, что запомнил.</p><button class="primary" onclick="historyQuiz()">Играть</button></div><div class="card"><h3>Работа над ошибками</h3><p>'+state.review.length+' слов для повторения.</p><button class="primary" onclick="reviewPractice()">Повторять</button></div></div>'}
let pairs=null;
function pairCompatible(i,j){const a=data[i],b=data[j];return !overlap(equivalentFormKeys(a[0]),equivalentFormKeys(b[0]))&&!overlap(new Set(allMeanings(a[0]).flatMap(m=>[...meaningKeys(m)])),meaningKeys(b[1]))&&!overlap(new Set(allMeanings(b[0]).flatMap(m=>[...meaningKeys(m)])),meaningKeys(a[1]))}
function startPairs(){let pool=[];for(const i of shuffle(gamePool())){if(pool.every(j=>pairCompatible(i,j)&&practiceGloss(i)!==practiceGloss(j)))pool.push(i);if(pool.length===5)break}if(pool.length<2){gameSetupError('В наборе нужно хотя бы два слова с различающимися переводами.');return}pairs={left:pool,right:shuffle(pool),matched:[],selected:null,feedback:''};pairsView()}
function pairsView(){$('view').innerHTML=heading('Найди пару','Выбери слово слева, затем его перевод справа.')+'<div class="card"><p class="sub">'+pairs.matched.length+' из '+pairs.left.length+' пар</p><div class="bar" role="progressbar" aria-label="Найдено пар" aria-valuemin="0" aria-valuemax="'+pairs.left.length+'" aria-valuenow="'+pairs.matched.length+'"><span style="width:'+pairs.matched.length/pairs.left.length*100+'%"></span></div><div class="pair-grid">'+['left','right'].map(side=>'<div class="pair-col">'+pairs[side].map(i=>'<button class="option '+(pairs.matched.includes(i)?'correct':side==='left'&&pairs.selected===i?'selected-pair':'')+'" '+(pairs.matched.includes(i)?'disabled':'')+' aria-pressed="'+(side==='left'&&pairs.selected===i)+'" onclick="pairPick('+(side==='left'?0:1)+','+i+')">'+escape(side==='left'?formText(data[i][0]):practiceGloss(i))+'</button>').join('')+'</div>').join('')+'</div><p class="feedback" aria-live="polite">'+escape(pairs.feedback)+'</p><div class="actionline"><button class="secondary" onclick="startPairs()">Новая игра</button><button class="secondary" onclick="games()">К играм</button></div></div>'}
function pairPick(side,i){if(pairs.matched.includes(i)||pairs.matched.length===pairs.left.length)return;if(side===0){pairs.selected=i;pairs.feedback='Теперь выбери перевод'}else if(pairs.selected===null){pairs.feedback='Сначала выбери слово слева'}else if(pairs.selected===i){pairs.matched.push(i);pairs.selected=null;pairs.feedback='Правильно!';if(pairs.matched.length===pairs.left.length){const earned=3*pairs.left.length;state.xp+=earned;state.games++;markStudyDay();save();pairs.feedback='Все пары найдены! +'+earned+' XP'}}else{pairs.feedback='Попробуй ещё раз';if(!state.review.includes(pairs.selected))state.review.push(pairs.selected);save()}pairsView()}
function startWord(){let pool=gamePool().map(i=>data[i]).filter(w=>forms(w[0]).some(x=>!x.includes(' ')));if(!pool.length){gameSetupError('В наборе нет одиночных слов для этой игры.');return}let w=pool[Math.floor(Math.random()*pool.length)];let choices=forms(w[0]).filter(x=>!x.includes(' '));let word=state.dialectPreference==='both'?shuffle(choices)[0]:preferredForms(choices)[0];game={word,forms:matchingForms(w[1]).filter(x=>!x.includes(' ')&&[...x].sort().join('')===[...word].sort().join('')),meaning:w[1],wordIndex:data.indexOf(w),letters:shuffle([...word]),chosen:[],done:false};wordView()}
function wordView(){ $('view').innerHTML=heading('Собери слово','Расположи буквы в правильном порядке.')+'<div class="card"><p>Переведи на карачаево-балкарский:</p><div class="quizword">'+escape(practiceGloss(game.wordIndex))+'</div><div class="letters">'+game.chosen.map(i=>'<button class="letter" onclick="removeLetter('+i+')" '+(game.done?'disabled':'')+'>'+escape(game.letters[i])+'</button>').join('')+(game.chosen.length?'':'<span class="sub">Выбери буквы ниже</span>')+'</div><div class="letters">'+game.letters.map((l,i)=>'<button class="letter" '+(game.chosen.includes(i)||game.done?'disabled':'')+' onclick="pickLetter('+i+')">'+escape(l)+'</button>').join('')+'</div><p class="feedback" id="wordfeedback">'+(game.done?'Правильно! +5 XP · '+escape(game.forms.join(' / ')):'')+'</p><div class="actionline"><button class="primary" onclick="checkWord()" '+(game.done?'disabled':'')+'>Проверить</button><button class="secondary" onclick="startWord()">Новое слово</button><button class="secondary" onclick="games()">Выход</button></div></div>'}
function pickLetter(i){if(!game.done&&!game.chosen.includes(i)){game.chosen.push(i);wordView()}}
function removeLetter(i){if(!game.done){game.chosen=game.chosen.filter(x=>x!==i);wordView()}}
function checkWord(){if(game.done)return;if(game.forms.includes(game.chosen.map(i=>game.letters[i]).join(''))){game.done=true;state.xp+=5;state.games++;markStudyDay();save();wordView()}else $('wordfeedback').textContent='Попробуй ещё раз.'}
function historyQuiz(){let questions=[
['К какой группе наследия относятся Нартские сказания?','Фольклор','Археологические отчёты','Географические карты'],
['Кто из эпических героев связан с кузнечным ремеслом?','Дебет','Сатанай','Сосурук'],
['Кто автор известной песни об Эльбрусе?','Исмаил Семёнов','Умар Алиев','Кязим Мечиев'],
['Как называется традиционная лепёшка с начинкой?','Хычин','Борщ','Плов'],
['В каком веке исследователи выделяют образование Аланского царства?','IX','XIX','XX'],
['Что необходимо при сравнении исторических гипотез?','Проверять контекст и источники','Считать все легенды фактами','Не смотреть источники'],
['Кто работал над азбукой и учебными материалами?','Умар Алиев','Сосурук','Дебет'],
['Как называется эпическая мудрая советница?','Сатанай','Карашауай','Ёрюзмек']
].map(([q,correct,...wrong])=>({q,correct,choices:shuffle([correct,...wrong])}));quiz={type:'history',pos:0,correct:0,questions:shuffle(questions),missed:[]};quizView()}
function progress(){let accuracy=state.totalAnswers?Math.round(state.correctAnswers/state.totalAnswers*100):0;$('view').innerHTML=heading('Мой прогресс','Результаты сохраняются только на этом устройстве.')+streakHTML()+activityHTML()+trainerProgressHTML()+'<div class="stats"><div class="card stat"><span>Опыт</span><strong>'+state.xp+' XP</strong></div><div class="card stat"><span>Пройдено уроков</span><strong>'+state.completed.length+'/'+lessons.length+'</strong></div><div class="card stat"><span>Игры</span><strong>'+state.games+'</strong></div><div class="card stat"><span>Точность новых заданий</span><strong>'+accuracy+'%</strong></div><div class="card stat"><span>Избранное</span><strong>'+state.favorites.length+'</strong></div><div class="card stat"><span>Статьи прочитаны</span><strong>'+state.read.length+'/'+articles.length+'</strong></div><div class="card stat"><span>Дней ежедневных заданий</span><strong>'+state.dailyDays.length+'</strong></div></div>'+achievementHTML()+'<div class="sectionhead"><h2>Прогресс по уровням</h2></div><div class="list">'+courseLevels.map((name,i)=>{let pool=lessons.map((l,j)=>({l,j})).filter(x=>x.l.level===i);let n=pool.filter(x=>state.completed.includes(x.j)).length;return '<div class="card"><b>'+name+'</b><div class="bar"><span style="width:'+n/pool.length*100+'%"></span></div><small>'+n+' из '+pool.length+'</small></div>'}).join('')+'</div><div class="sectionhead"><h2>Повторение и настройки</h2></div><div class="card"><p>Слов для повторения: '+state.review.length+'</p><div class="actionline"><button class="primary" onclick="reviewPractice()">Повторить ошибки</button><button class="secondary" onclick="favoritePractice()">Избранное</button></div><p>Уровень: <b>'+state.level+'</b></p><p>Регистрация внутри приложения не требуется. Синхронизация пока не подключена.</p>'+(storageAvailable?'':'<div class="note">Браузер не разрешил сохранение. Скачай резервную копию перед выходом.</div>')+'<div class="actionline"><button class="secondary" onclick="downloadProgress()">Скачать прогресс</button><button class="secondary" onclick="backupView()">Восстановить из копии</button><a class="secondary" href="#install">Установка на телефон</a><button class="secondary" onclick="resetProgress()">Сбросить</button></div></div>'+textSettings()}
function downloadProgress(){const b=new Blob([JSON.stringify({format:'alan-halk-progress',version:1,appVersion:APP_VERSION,progress:{...state,lessonDrafts:cleanDrafts(state.lessonDrafts)}},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='alan-halk-progress.json';a.click();URL.revokeObjectURL(a.href)}
let pendingBackup=null,backupReadId=0;
const BACKUP_LIMIT=4*1024*1024;
function parseProgressBackup(raw){
 if(typeof raw!=='string'||raw.length>BACKUP_LIMIT)throw Error('Файл слишком большой.');
 let payload=JSON.parse(raw);
 if(!payload||typeof payload!=='object'||Array.isArray(payload))throw Error('Неверный формат.');
 if('format' in payload){if(payload.format!=='alan-halk-progress'||payload.version!==1)throw Error('Неизвестный формат копии.');payload=payload.progress}
 if(!payload||typeof payload!=='object'||Array.isArray(payload)||!Number.isInteger(payload.xp)||!Array.isArray(payload.completed))throw Error('Это не копия прогресса.');
 const out={...defaultState};
 for(const k of ['xp','games','attempts','correctAnswers','totalAnswers']){let v=payload[k]??0;if(!Number.isSafeInteger(v)||v<0||v>1000000000)throw Error('Некорректные показатели.');out[k]=v}
 if(out.correctAnswers>out.totalAnswers)throw Error('Некорректная статистика.');
 const limits={completed:lessons.length,favorites:data.length,review:data.length,read:articles.length,reviewedWords:data.length};
 for(const [k,max] of Object.entries(limits)){let a=payload[k]??[];if(!Array.isArray(a)||a.length>10000||a.some(i=>!Number.isInteger(i)||i<0||i>=max))throw Error('Некорректные записи: '+k);out[k]=[...new Set(a)]}
 out.rootsCompleted=cleanRoots(payload.rootsCompleted);out.rootsIntroDismissed=payload.rootsIntroDismissed===true;out.dailyDays=cleanDays(payload.dailyDays);out.studyDays=cleanDays([...(Array.isArray(payload.studyDays)?payload.studyDays:[]),...out.dailyDays]);out.reviewSchedule=cleanSchedule(payload.reviewSchedule);
 out.lessonDrafts=cleanDrafts(payload.lessonDrafts);out.wordSets=cleanSets(payload.wordSets);out.activity=cleanActivity(payload.activity);out.wordStats=cleanWordStats(payload.wordStats);out.dailyGoal=PLAN_TARGETS.includes(payload.dailyGoal)?payload.dailyGoal:5;
 out.level=courseLevels.includes(payload.level)?payload.level:defaultState.level;out.lang=['ru','kb','tr','en'].includes(payload.lang)?payload.lang:'ru';out.studyLanguage='krc';out.latinHints=payload.latinHints===true;out.textSize=payload.textSize==='large'?'large':'normal';out.dialectPreference=DIALECT_MODES.includes(payload.dialectPreference)?payload.dialectPreference:'both';
 for(const k of ['corrections','editorQueue']){let a=payload[k]??[];if(!Array.isArray(a)||a.length>2000)throw Error('Некорректные замечания.');out[k]=a.map(cleanProposal).filter(Boolean)}
 return out;
}
function mergeProgressBackup(b){
 const result={...state,rootsCompleted:cleanRoots([...state.rootsCompleted,...(b.rootsCompleted||[])]),dailyDays:cleanDays([...state.dailyDays,...(b.dailyDays||[])]),lessonDrafts:{...cleanDrafts(b.lessonDrafts),...state.lessonDrafts}};
 result.studyDays=cleanDays([...state.studyDays,...(b.studyDays||[]),...result.dailyDays]);result.reviewSchedule=mergeSchedules(state.reviewSchedule,b.reviewSchedule);result.wordSets=mergeWordSets(state.wordSets,b.wordSets);result.activity=mergeActivity(state.activity,b.activity);result.wordStats=mergeWordStats(state.wordStats,b.wordStats);
 for(const k of ['completed','favorites','review','read','reviewedWords'])result[k]=[...new Set([...state[k],...b[k]])];
 for(const k of ['xp','games','attempts'])result[k]=Math.max(state[k],b[k]);
 if(b.totalAnswers>state.totalAnswers){result.totalAnswers=b.totalAnswers;result.correctAnswers=b.correctAnswers}
 for(const k of ['corrections','editorQueue']){let a=[...state[k]];for(const x of b[k])if(!a.some(y=>y.index===x.index&&y.suggestion===x.suggestion&&y.dialect===x.dialect))a.push(x);if(a.length>2000)throw Error('Слишком много замечаний для одной копии. Текущий прогресс не изменён.');result[k]=a}
 return result;
}
function backupView(){pendingBackup=null;backupReadId++;$('view').innerHTML=heading('Восстановление прогресса','Объедините сохранённую копию с текущим прогрессом.')+'<div class="card"><p>Уроки, избранное, отметки и замечания объединяются. XP и счётчики не складываются, чтобы не начислять их дважды. Текущие настройки сохраняются; импортированные предложения остаются на проверке. Копии версии 1.3 также переносят незавершённые уроки; при конфликте сохраняется текущий черновик.</p><label for="backup-file">Выберите JSON-файл резервной копии</label><input class="search" type="file" id="backup-file" accept=".json,application/json" onchange="readBackup(this.files[0])"><div id="backup-summary" aria-live="polite"></div><div class="actionline"><button class="primary" id="apply-backup" disabled onclick="applyBackup()">Объединить прогресс</button><button class="secondary" onclick="progress()">Назад</button></div></div>'}
async function readBackup(file){
 const id=++backupReadId,button=$('apply-backup'),summary=$('backup-summary');
 pendingBackup=null;if(!button||!summary)return;button.disabled=true;summary.textContent='';
 if(!file)return;
 const current=()=>id===backupReadId&&$('backup-summary')===summary&&$('apply-backup')===button;
 try{
   if(file.size>BACKUP_LIMIT)throw Error('Файл слишком большой.');
   summary.textContent='Читаем резервную копию…';
   const parsed=parseProgressBackup(await file.text());
   if(!current())return;
   pendingBackup=parsed;
   summary.textContent='В копии: '+parsed.xp+' XP, уроков: '+parsed.completed.length+', избранных записей: '+parsed.favorites.length+'.';
   button.disabled=false;
 }catch(e){if(current())summary.textContent='Не удалось прочитать копию: '+e.message}
}
function applyBackup(){if(!pendingBackup)return;try{state=mergeProgressBackup(pendingBackup)}catch(e){if($('backup-summary'))$('backup-summary').textContent=e.message;return}pendingBackup=null;backupReadId++;save();progress();$('view').insertAdjacentHTML('afterbegin','<div class="note">'+(storageAvailable?'Прогресс объединён с резервной копией.':'Копия объединена, но браузер не сохранил результат. Скачай прогресс перед выходом.')+'</div>')}
let deferredInstall=null,offlineReady=false;
function showOfflineStatus(){const el=$('offline-status');if(el)el.textContent=offlineReady?'Основные материалы подготовлены для автономной работы.':'Офлайн-кэш ещё не подтверждён: открой приложение с интернетом и дождись готовности.'}
function installView(){
 const standalone=window.matchMedia?.('(display-mode: standalone)')?.matches||navigator.standalone===true;
 $('view').innerHTML=heading('Установка приложения','Добавь Алан халкъ на главный экран смартфона.')+'<div class="card"><h3>Веб-приложение</h3><p>'+(standalone?'Приложение открыто в отдельном окне.':'Можно добавить значок на главный экран без магазина приложений.')+'</p>'+(deferredInstall&&!standalone?'<button class="primary" onclick="installApp()">Установить приложение</button>':'')+'<p class="sub" id="install-status" role="status"></p><p class="sub" id="offline-status" role="status"></p><p class="sub" id="connection-status" role="status"></p><button class="secondary" onclick="checkAppUpdate()">Проверить обновления</button><p class="sub" id="manual-update-status" role="status"></p></div><div class="grid"><div class="card"><h3>Android · Chrome</h3><ol><li>Открой ссылку приложения в браузере.</li><li>Открой меню Chrome (три точки).</li><li>Выбери «Добавить на главный экран» или «Установить приложение», если доступно.</li></ol><a class="source" href="https://support.google.com/chrome/answer/9658361?hl=ru" target="_blank" rel="noopener noreferrer">Инструкция Google</a></div><div class="card"><h3>iPhone · Safari</h3><ol><li>Открой ссылку приложения в Safari.</li><li>Нажми «Поделиться» и «На экран Домой».</li><li>Если доступно, включи «Открыть как веб-приложение», затем нажми «Добавить».</li></ol><a class="source" href="https://support.apple.com/ru-ru/guide/iphone/iphea86e5236/ios" target="_blank" rel="noopener noreferrer">Инструкция Apple</a></div></div><div class="note">Для первого входа нужно подключение к интернету и разрешённый доступ. Оффлайн-режим зависит от браузера; сохранённые данные остаются на устройстве. Это не APK и не публикация в App Store.</div><a class="secondary" href="#progress">Резервная копия прогресса</a>';
 showOfflineStatus();showConnectionStatus();
}
function showConnectionStatus(){const el=$('connection-status');if(el)el.textContent=navigator.onLine===false?'Нет соединения с интернетом.':'Подключение к интернету доступно.'}
async function checkAppUpdate(){const el=$('manual-update-status');if(!el)return;el.textContent='Проверяем…';try{const reg=await navigator.serviceWorker?.getRegistration();if(!reg)throw Error('not registered');await reg.update();el.textContent=reg.waiting||reg.installing?'Обновление найдено. Дождись кнопки обновления.':'Проверка завершена. Если появится новая версия, приложение предложит обновиться.'}catch{el.textContent='Не удалось проверить. Проверь интернет и повтори позже.'}}
window.addEventListener('online',showConnectionStatus);window.addEventListener('offline',showConnectionStatus);
async function installApp(){if(!deferredInstall)return;const event=deferredInstall;deferredInstall=null;installView();try{await event.prompt();const choice=await event.userChoice;if($('install-status'))$('install-status').textContent=choice.outcome==='accepted'?'Запрос установки принят браузером.':'Установка отменена.'}catch{if($('install-status'))$('install-status').textContent='Браузер не смог открыть установку.'}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;if(route()==='install')installView()});
window.addEventListener('appinstalled',()=>{deferredInstall=null;if(route()==='install')installView()});

function nextLessonIndex(){let draft=recentDraftId();if(draft!==null)return draft;const level=courseLevels.indexOf(state.level);let i=lessons.findIndex((l,i)=>l.level===level&&!state.completed.includes(i));if(i<0)i=lessons.findIndex((l,i)=>!state.completed.includes(i));return i}
function continueCourse(){let i=nextLessonIndex();if(i<0){location.hash='language';language();return}state.level=courseLevels[lessons[i].level];save();if(draftFor(i))startLesson(i);else previewLesson(i);window.scrollTo(0,0)}
function applyTextSize(){document.documentElement?.classList.toggle('large-text',state.textSize==='large')}
function changeTextSize(value){if(!['normal','large'].includes(value))return;state.textSize=value;applyTextSize();save();if(route()==='about')aboutView();else if(route()==='progress')progress();else profileHub()}
function textSettings(){return '<div class="card text-settings"><h3>Размер текста</h3><div class="quick-actions"><button class="level '+(state.textSize==='normal'?'active':'')+'" aria-pressed="'+(state.textSize==='normal')+'" onclick="changeTextSize(\'normal\')">Обычный</button><button class="level '+(state.textSize==='large'?'active':'')+'" aria-pressed="'+(state.textSize==='large')+'" onclick="changeTextSize(\'large\')">Крупный</button></div></div>'}
function feedbackReport(category,message){
 const topics=['Предложение','Ошибка в приложении','Замечание к материалам'];
 if(!topics.includes(category)||typeof message!=='string'||!message.trim()||message.trim().length>1000)return null;
 return {project:'Алан халкъ',version:APP_VERSION,category,message:message.trim()};
}
function newsView(){
 $('view').innerHTML=heading('Связь и новости','Следи за развитием проекта и предлагай улучшения.')+
 '<div class="card news-card"><p class="sub">Версия 3.0.0</p><h3>'+ui('История, культура и языки','Tarih, kültür ve diller','History, culture and languages')+'</h3><p>'+ui('Расширенная библиотека, поиск, тематические занятия и переводы материалов.','Genişletilmiş kütüphane, arama, tematik alıştırmalar ve içerik çevirileri.','Expanded library, search, themed sessions and translated content.')+'</p></div><div class="card news-card"><p class="sub">Версия 2.1.0</p><h3>'+ui('Расстояние не отменяет корни','Mesafeler köklerini yok etmez','Distance does not erase your roots')+'</h3><p>'+ui('Три вводных занятия на трёх языках, новый маршрут и локальное сохранение результатов.','Üç dilde üç başlangıç dersi, yeni öğrenme yolu ve cihazda saklanan sonuçlar.','Three starter lessons in three languages, a new learning path and locally saved results.')+'</p></div><div class="card news-card"><p class="sub">Версия 2.0.0</p><h3>'+ui('Международное обновление','Uluslararası güncelleme','International update')+'</h3><p>'+ui('Русский, турецкий и английский интерфейсы, раздел «Мои корни» и латинские подсказки.','Rusça, Türkçe ve İngilizce arayüzler, Köklerim bölümü ve Latin harfli ipuçları.','Russian, Turkish and English interface options, My roots and Latin-script hints.')+'</p></div><div class="card news-card"><p class="sub">Версия 1.7.1</p><h3>Язык и диалект</h3><p>Карачаево-балкарский язык и предпочтительный диалект теперь показаны отдельно. Данные и прогресс сохранены.</p></div><div class="card news-card"><p class="sub">Версия 1.7.0</p><h3>Варианты языка в заданиях</h3><p>Выбор предпочтительного варианта, список допустимых ответов и замечания прямо из упражнения. Словарь продолжает проходить вычитку.</p></div><div class="card news-card"><p class="sub">Версия 1.6.0</p><h3>Словарный тренажёр</h3><p>Практика по темам, работа над ошибками и статистика по каждому слову. Прежние данные сохранены.</p></div><div class="card news-card"><p class="sub">Версия 1.5.0</p><h3>Личный маршрут и практика фраз</h3><p>Подборки слов, цель на день, упражнения по разговорнику и статистика за неделю.</p></div><div class="card news-card"><p class="sub">Версия 1.4.0 · 20 декабря 2026</p><h3>Учёба с героями</h3><p>Новый главный экран, интервальное повторение, серия занятий и четыре персонажа. Словарь и уроки сохранены.</p></div><div class="card news-card"><p class="sub">Версия 1.3.1 · 19 декабря 2026</p><h3>Связь и новости проекта</h3><p>Добавлена ссылка на официальный информационный канал проекта. Материалы, задания дня и достижения сохранены.</p><p class="sub">Версия 1.2: слово дня, ежедневная практика, достижения и мобильное меню.</p><div class="actionline"><a class="secondary" href="../#news">Официальный сайт</a><a class="secondary" href="#progress">Резервная копия прогресса</a></div></div>'+
 '<div class="card news-card"><h3>Официальный Telegram-канал</h3><p>Новости, обновления, реклама и сотрудничество</p><div class="actionline"><a class="primary" href="https://t.me/AlanHalqapp" target="_blank" rel="noopener noreferrer">@AlanHalqapp</a></div></div>'+
 '<div class="card"><h3>Обратная связь</h3><p>Опиши замечание или идею. Не указывай имя, контакты, адрес и другие личные данные. Файл можно скачать и передать доверенному редактору. Автоматическая отправка разработчику не подключена.</p><form id="feedback-form" class="feedback-form"><label for="feedback-topic">Тема</label><select class="search" id="feedback-topic"><option>Предложение</option><option>Ошибка в приложении</option><option>Замечание к материалам</option></select><label for="feedback-text">Сообщение (до 1000 символов)</label><textarea class="search" id="feedback-text" maxlength="1000" rows="5" required placeholder="Например, какую функцию улучшить"></textarea><div class="actionline"><button class="primary" type="submit">Скачать отзыв</button><button class="secondary" type="reset">Очистить</button></div><p id="feedback-status" class="sub" role="status"></p></form><p><a class="secondary" href="#dictionary">Предложить исправление слова</a></p></div>';
 $('feedback-form').onsubmit=e=>{e.preventDefault();const report=feedbackReport($('feedback-topic').value,$('feedback-text').value);if(!report){$('feedback-status').textContent='Напиши сообщение до 1000 символов.';return}const b=new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='alan-halk-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('feedback-status').textContent='Файл подготовлен к скачиванию. Отзыв не отправлен автоматически.'};
 $('feedback-form').onreset=()=>{$('feedback-status').textContent=''};
}
function aboutView(){ $('view').innerHTML=heading('О приложении','Алан халкъ · версия '+APP_VERSION)+`<div class="card"><h3>Язык, история и культура</h3><p>Образовательный проект о карачаево-балкарском языке и наследии. Бесплатная версия 3.1.0 (бета). Учебные материалы остаются на этапе языковой вычитки.</p><p>Словарь и уроки требуют вычитки носителем. Исторические материалы содержат ссылки на источники, а сказания представлены как эпос, не документальная история.</p><p>Русский, турецкий и английский интерфейсы; КБ — частичный перевод. Международный начальный курс, теории уроков и словарные подсказки доступны на трёх языках. Переводы предварительные; в отдельных заданиях используется русский оригинал.</p></div><div class="card"><h3>Данные и конфиденциальность</h3><p>Учебный прогресс, избранное и замечания сохраняются в браузере на устройстве. Приложение не отправляет их разработчику. Очистка данных браузера может удалить прогресс. За доступ к сайту отвечает платформа размещения.</p><p>Не добавляй личные данные в замечания. Их можно скачать и передать редактору по своему выбору.</p><div class="actionline"><a class="secondary" href="#progress">Резервная копия</a><a class="secondary" href="#dictionary">Словарь и замечания</a></div></div><div class="card"><h3>Что работает</h3><p>Словарь из ${data.length} записей, ${lessons.length} уроков, ${grammarModules.length} модулей грамматики, переводчик по словарю, история, культура, эпос и игры. Установка доступна через браузер.</p><p>Озвучка, облачная синхронизация и публикация в магазинах приложений пока не подключены.</p><a class="secondary" href="#install">Как установить</a></div>`+textSettings()+sources; }
function resetProgress(){if(confirm(translateUI('Сбросить локальный прогресс?'))){state={...defaultState,dailyDays:[],studyDays:[],reviewSchedule:{},wordSets:[],activity:{},wordStats:{},lessonDrafts:{},completed:[],favorites:[],review:[],read:[],corrections:[...state.corrections],editorQueue:[...state.editorQueue],reviewedWords:[...state.reviewedWords]};save();if(storageAvailable){try{localStorage.removeItem?.(PROGRESS_CHECKPOINT);localStorage.removeItem?.('alan-progress-unreadable-v31')}catch{}}progress()}}
// v1.4: progressive repetition, consistent local dates and non-destructive migration.
const REVIEW_INTERVALS=[1,3,7,14,30];
function cleanSchedule(raw){
 const result={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;
 for(const [key,v] of Object.entries(raw)){const id=Number(key);if(!Number.isInteger(id)||String(id)!==key||id<0||id>=data.length||!v||typeof v!=='object'||!Number.isInteger(v.stage)||v.stage<0||v.stage>5||!Number.isInteger(v.due)||v.due<10000||v.due>50000||!Number.isSafeInteger(v.updated)||v.updated<0)continue;result[id]={stage:v.stage,due:v.due,updated:v.updated}}
 return result;
}
function mergeSchedules(a,b){const out=cleanSchedule(a);for(const [id,v] of Object.entries(cleanSchedule(b))){const old=out[id];if(!old||v.updated>old.updated||(v.updated===old.updated&&v.due<old.due))out[id]=v}return out}
state.studyDays=cleanDays([...(Array.isArray(state.studyDays)?state.studyDays:[]),...state.dailyDays]);
state.reviewSchedule=cleanSchedule(state.reviewSchedule);
function recordReview(i,right,key=dayKey()){
 if(!data[i])return;recordWordStat(i,right);const today=dayNumber(key),old=state.reviewSchedule[i];let stage=0,due=today;
 if(right){stage=Math.min(5,(old?.stage||0)+1);if(old&&old.due>today){stage=old.stage;due=old.due}else due=today+REVIEW_INTERVALS[Math.max(0,stage-1)]}
 state.reviewSchedule[i]={stage,due,updated:Date.now()};
}
function dueWords(key=dayKey()){const today=dayNumber(key);return [...new Set([...state.review,...Object.entries(state.reviewSchedule).filter(([,v])=>v.due<=today).sort((a,b)=>a[1].due-b[1].due).map(([i])=>Number(i))])].filter(i=>!!data[i])}
function markStudyDay(key=dayKey()){state.studyDays=cleanDays([...state.studyDays,key])}
function streakStats(key=dayKey()){
 const today=dayNumber(key),days=cleanDays([...state.studyDays,...state.dailyDays]).map(dayNumber).filter(d=>d<=today),set=new Set(days);
 let longest=0,run=0,previous=-Infinity;for(const d of days){run=d===previous+1?run+1:1;longest=Math.max(longest,run);previous=d}
 let current=0;for(let n=set.has(today)?today:today-1;set.has(n);n--)current++;
 return {current,longest,today:set.has(today),week:Array.from({length:7},(_,i)=>({date:new Date((today-6+i)*86400000).toISOString().slice(0,10),done:set.has(today-6+i)}))};
}
function streakHTML(){const st=streakStats();return '<section class="card streak14"><div class="streak-title"><div><h3>Серия занятий</h3><p class="sub">'+(st.today?'Сегодня ты уже занимался.':'Заверши урок или практику, чтобы отметить день.')+'</p></div><span class="streak-number">'+st.current+' <small>дн.</small></span></div><div class="week14" aria-label="Последние 7 дней">'+st.week.map(d=>'<div class="day14 '+(d.done?'done':'')+'" aria-label="'+d.date+(d.done?' — занятие завершено':' — нет занятия')+'"><span>'+d.date.slice(8)+'</span><b>'+ (d.done?'✓':'·')+'</b></div>').join('')+'</div><p class="sub">Лучшая серия: '+st.longest+' дн.</p></section>'}
function guideTile(id,name,desc,routeId){return '<a class="card guide-tile" href="#'+routeId+'"><div class="guide-picture"><img src="characters/'+id+'.webp" alt="" width="140" height="170" loading="lazy" decoding="async"></div><div><h3>'+name+'</h3><p>'+desc+'</p></div></a>'}
function guideBanner(id,name,text){return '<div class="card guide-banner"><img src="characters/'+id+'.webp" alt="" width="76" height="90" decoding="async"><div><strong>'+name+'</strong><p>'+text+'</p></div></div>'}
function smartReviewView(){const due=dueWords(),scheduled=Object.keys(state.reviewSchedule).length;
 $('view').innerHTML=heading('Повторение слов','Закрепляй знакомые слова в удобном темпе.')+guideBanner('fatima','Фатима','Вспомни перевод, затем оцени себя. Сложные слова будут появляться чаще.')+trainerHomeHTML()+'<div class="card review-overview"><div><span class="sub">На сегодня</span><div class="review-count">'+due.length+'</div><p>'+ (due.length?'Слова из ошибок и наступивших повторений.':'На сегодня всё повторено. Можно учить новые слова.')+'</p></div><div class="actionline"><button class="primary" onclick="startSmartReview()" '+(!due.length?'disabled':'')+'>Начать повторение</button><button class="secondary" onclick="flashSetup()">Карточки слов</button><button class="secondary" onclick="favoritePractice()">Избранное</button></div><p class="sub">В расписании: '+scheduled+' · Интервалы после верных ответов: 1, 3, 7, 14 и 30 дней.</p></div>'+streakHTML();
}
function startSmartReview(){const pool=dueWords().slice(0,15);if(!pool.length){smartReviewView();return}flash={pool,dir:0,pos:0,known:0,shown:false,smart:true};flashView()}
function exitFlash(){if(flash?.smart)smartReviewView();else flashSetup()}
// v1.5: local learning plan, word collections and practice using the existing phrasebook.
const PLAN_TARGETS=[5,10,15], MAX_SETS=30, MAX_SET_WORDS=1500;
function cleanSets(raw){
 if(!Array.isArray(raw))return [];const seen=new Set(),out=[];
 for(const c of raw){if(out.length>=MAX_SETS)break;if(!c||typeof c!=='object'||typeof c.id!=='string'||!/^s[0-9a-z-]{1,60}$/.test(c.id)||seen.has(c.id)||typeof c.name!=='string'||!c.name.trim()||!Array.isArray(c.words))continue;
  seen.add(c.id);out.push({id:c.id,name:c.name.trim().slice(0,48),words:[...new Set(c.words.filter(i=>Number.isInteger(i)&&i>=0&&i<data.length))].slice(0,MAX_SET_WORDS),updated:Number.isSafeInteger(c.updated)&&c.updated>=0?c.updated:0});
 }return out;
}
function cleanActivity(raw){const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;const days=cleanDays(Object.keys(raw)).slice(-366);for(const d of days){const v=raw[d];if(v&&Number.isSafeInteger(v.answers)&&v.answers>=0&&v.answers<=1000000&&Number.isSafeInteger(v.correct)&&v.correct>=0&&v.correct<=v.answers)out[d]={answers:v.answers,correct:v.correct}}return out}
function mergeActivity(a,b){const out=cleanActivity(a);for(const [d,v] of Object.entries(cleanActivity(b))){const old=out[d];if(!old||v.answers>old.answers||(v.answers===old.answers&&v.correct>old.correct))out[d]=v}return cleanActivity(out)}
function mergeWordSets(a,b){const out=cleanSets(a);for(const c of cleanSets(b)){const old=out.find(x=>x.id===c.id);if(old){old.words=[...new Set([...old.words,...c.words])].slice(0,MAX_SET_WORDS);if(c.updated>old.updated){old.name=c.name;old.updated=c.updated}}else if(out.length<MAX_SETS)out.push(c)}return out}
state.wordSets=cleanSets(state.wordSets);state.activity=cleanActivity(state.activity);state.dailyGoal=PLAN_TARGETS.includes(state.dailyGoal)?state.dailyGoal:5;
function trackAnswer(right,key=dayKey()){if(!cleanDays([key]).length)return;const old=state.activity[key]||{answers:0,correct:0};if(old.answers>=1000000)return;state.activity[key]={answers:old.answers+1,correct:old.correct+(right?1:0)};state.activity=cleanActivity(state.activity)}
function todayActivity(key=dayKey()){return state.activity[key]||{answers:0,correct:0}}
function setPlanGoal(goal){if(!PLAN_TARGETS.includes(goal))return;state.dailyGoal=goal;save();planView()}
function setPlanLevel(i){if(!courseLevels[i])return;state.level=courseLevels[i];save();planView()}
function planRecommendation(){const next=nextLessonIndex(),due=dueWords().length;if(recentDraftId()!==null)return {title:'Продолжить начатый урок',detail:lessons[next].title,action:'continueCourse()'};if(due)return {title:'Закрепить знакомые слова',detail:'К повторению: '+due,action:'startSmartReview()'};if(next>=0)return {title:'Следующий урок',detail:lessons[next].title,action:'continueCourse()'};return {title:'Практика фраз',detail:'Закрепи изученное в разговорнике',action:'startPhrase15(0,0)'}}
function planSummary(){const a=todayActivity(),goal=state.dailyGoal,rec=planRecommendation();return '<section class="card plan15"><div class="plan15-head"><div><h3>Мой маршрут</h3><p class="sub">'+escape(state.level)+' · '+a.answers+' из '+goal+' ответов сегодня</p></div><a class="secondary" href="#plan">Настроить</a></div><div class="bar" role="progressbar" aria-label="Цель дня" aria-valuemin="0" aria-valuemax="'+goal+'" aria-valuenow="'+Math.min(goal,a.answers)+'"><span style="width:'+Math.min(100,a.answers/goal*100)+'%"></span></div><div class="plan15-next"><div><b>'+escape(rec.title)+'</b><p class="sub">'+escape(rec.detail)+'</p></div><button class="primary" onclick="'+rec.action+'">Начать</button></div></section>'}
function planView(){const a=todayActivity();$('view').innerHTML=heading('Мой маршрут','Выбирай свой темп и возвращайся к занятиям, когда удобно.')+guideBanner('azamat','Азамат','Начни с подходящего уровня. Если есть ошибки или незаконченный урок, маршрут подскажет следующий шаг.')+planSummary()+'<section class="card"><h3>Уровень обучения</h3><div class="quick-actions">'+courseLevels.map((name,i)=>'<button class="level '+(state.level===name?'active':'')+'" aria-pressed="'+(state.level===name)+'" onclick="setPlanLevel('+i+')">'+escape(name)+'</button>').join('')+'</div><h3>Цель на день</h3><div class="quick-actions">'+PLAN_TARGETS.map(x=>'<button class="level '+(x===state.dailyGoal?'active':'')+'" aria-pressed="'+(x===state.dailyGoal)+'" onclick="setPlanGoal('+x+')">'+x+' ответов</button>').join('')+'</div><p class="sub">Цель можно менять в любое время. Пропущенные дни не уменьшают прогресс.</p></section><div class="grid home-grid">'+tile('language','А','Все уроки','Выбери тему')+tile('review','↻','Повторение','Закрепи слова')+tile('sets','▤','Мои подборки','Учись по своему списку')+tile('practice15','◌','Разговорная практика','Собирай фразы')+'</div>'}
function activityHTML(){const today=dayNumber(dayKey()),days=Array.from({length:7},(_,i)=>new Date((today-6+i)*86400000).toISOString().slice(0,10));const total=days.reduce((a,d)=>a+todayActivity(d).answers,0),correct=days.reduce((a,d)=>a+todayActivity(d).correct,0),max=Math.max(1,...days.map(d=>todayActivity(d).answers));return '<section class="card activity15"><h3>Активность за 7 дней</h3><p class="sub">Ответы в упражнениях с версии 1.5. Прежняя общая статистика сохранена.</p><div class="activity15-summary"><div><strong>'+total+'</strong><span>Ответов</span></div><div><strong>'+(total?Math.round(correct/total*100)+'%':'—')+'</strong><span>Точность</span></div><div><strong>'+dueWords().length+'</strong><span>К повторению</span></div></div><div class="activity15-chart">'+days.map(d=>{const n=todayActivity(d).answers;return '<div class="activity15-day" aria-label="'+d+': '+n+' ответов"><b>'+n+'</b><span style="height:'+Math.max(3,Math.round(n/max*72))+'px"></span><small>'+d.slice(8)+'</small></div>'}).join('')+'</div></section>'}
function createWordSet(name){name=String(name??'').trim().slice(0,48);if(!name||state.wordSets.length>=MAX_SETS)return null;let id='s'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);while(state.wordSets.some(x=>x.id===id))id+='x';const c={id,name,words:[],updated:Date.now()};state.wordSets.push(c);save();return id}
function changeSetWord(id,i,add=true){const c=state.wordSets.find(x=>x.id===id);if(!c||!Number.isInteger(i)||!data[i])return false;c.words=add?[...new Set([...c.words,i])].slice(0,MAX_SET_WORDS):c.words.filter(x=>x!==i);c.updated=Date.now();save();return true}
let selectedSet=null,setPage=0;
function setsView(){selectedSet=null;setPage=0;$('view').innerHTML=heading('Мои подборки','Собирай слова по темам и тренируй только нужные.')+guideBanner('fatima','Фатима','Добавь слово в подборку прямо из словаря. Избранное остаётся отдельным списком.')+'<form class="card set-create" id="new-set-form"><label for="set-name">Название подборки</label><div class="searchline"><input id="set-name" class="search" maxlength="48" required placeholder="Например, Слова на каждый день"><button class="primary" type="submit" '+(state.wordSets.length>=MAX_SETS?'disabled':'')+'>Создать</button></div><p class="sub">'+state.wordSets.length+' из '+MAX_SETS+' подборок</p></form><div class="grid home-grid">'+state.wordSets.map((c,i)=>'<article class="card"><h3>'+escape(c.name)+'</h3><p class="sub">Слов: '+c.words.length+'</p><div class="actionline"><button class="primary" onclick="openSet('+i+')">Открыть</button><button class="secondary" onclick="practiceSet('+i+')" '+(!c.words.length?'disabled':'')+'>Учить</button></div></article>').join('')+'</div><div class="actionline"><a class="secondary" href="#dictionary">Добавить слова из словаря</a><button class="secondary" onclick="openFavorites()">Избранное</button></div>';$('new-set-form').onsubmit=e=>{e.preventDefault();const id=createWordSet($('set-name').value);if(id)openSet(state.wordSets.findIndex(c=>c.id===id))}}
function practiceSet(i){const c=state.wordSets[i];if(c&&c.words.length)startPractice(c.words,escape(c.name))}
function openSet(i){if(!state.wordSets[i])return;selectedSet=state.wordSets[i].id;setPage=0;setDetail()}
function setDetail(){const c=state.wordSets.find(x=>x.id===selectedSet);if(!c){setsView();return}const pages=Math.max(1,Math.ceil(c.words.length/20));setPage=Math.max(0,Math.min(pages-1,setPage));const i=state.wordSets.indexOf(c);$('view').innerHTML=heading(escape(c.name),'Слов в подборке: '+c.words.length)+'<div class="actionline"><button class="primary" onclick="practiceSet('+i+')" '+(!c.words.length?'disabled':'')+'>Учить слова</button><a class="secondary" href="#dictionary">Добавить слова</a><button class="secondary" onclick="setsView()">Все подборки</button><button class="secondary" onclick="deleteSet()">Удалить подборку</button></div><div class="card">'+(c.words.length?c.words.slice(setPage*20,setPage*20+20).map(j=>'<div class="wordrow"><div>'+formHTML(data[j][0])+'</div><span>'+escape(practiceGloss(j))+'</span><button class="secondary" onclick="removeSetWord('+j+')" aria-label="Удалить слово из подборки">Убрать</button></div>').join(''):'<p>Пока нет слов. Добавь их из словаря.</p>')+(pages>1?pager('turnSet',setPage,pages):'')+'</div>'}
function turnSet(delta){setPage+=delta;setDetail()}
function removeSetWord(i){changeSetWord(selectedSet,i,false);setDetail()}
function deleteSet(){const c=state.wordSets.find(x=>x.id===selectedSet);if(!c||!confirm('Удалить подборку «'+c.name+'»? Слова в словаре и избранном останутся.'))return;state.wordSets=state.wordSets.filter(x=>x.id!==c.id);save();setsView()}
function addToSet(i){if(!data[i])return;$('modalbody').innerHTML='<h2>Добавить в подборку</h2><p>'+escape(formText(data[i][0]))+' — '+escape(data[i][1])+'</p><div class="list">'+state.wordSets.map((c,j)=>'<button class="secondary" onclick="chooseSetWord('+j+','+i+')" '+(c.words.includes(i)?'disabled':'')+'>'+escape(c.name)+(c.words.includes(i)?' · добавлено':'')+'</button>').join('')+'</div><form id="quick-set-form"><label for="quick-set-name">Новая подборка</label><input id="quick-set-name" class="search" maxlength="48" required placeholder="Название"><button class="primary" type="submit" '+(state.wordSets.length>=MAX_SETS?'disabled':'')+'>Создать и добавить</button></form><p id="set-status" role="status" class="sub"></p>';$('quick-set-form').onsubmit=e=>{e.preventDefault();const id=createWordSet($('quick-set-name').value);if(id){changeSetWord(id,i);$('modal').close();dictionaryResults()}};$('modal').showModal()}
function chooseSetWord(j,i){const c=state.wordSets[j];if(c&&changeSetWord(c.id,i)){$('modal').close();dictionaryResults()}}
// Existing phrasebook lines are used verbatim, not generated translations.
const phrase15Pool=conversationSets.flatMap((c,set)=>c.lines.map((l,line)=>({set,line,kb:l[0],ru:l[1]})));
let phrase15=null;
function phrase15Questions(mode,set){let src=phrase15Pool.filter(x=>set===-1||x.set===set);src=src.filter(x=>mode===0?x.kb.trim().split(/\s+/).length>=2:!!x.ru);const unique=new Map();for(const x of src)unique.set(x.kb+'\0'+x.ru,x);return (mode===0?shuffle([...unique.values()]):[...unique.values()]).map(x=>{if(mode===0){const tokens=x.kb.trim().split(/\s+/);let order=shuffle(tokens.map((_,i)=>i));if(order.every((v,i)=>v===i)&&tokens.length>1)order=[...order.slice(1),order[0]];return {...x,tokens,order}}const invalid=new Set(phrase15Pool.filter(y=>normalAnswer(y.kb)===normalAnswer(x.kb)).map(y=>normalAnswer(y.ru)));const other=[...new Map(phrase15Pool.filter(y=>!invalid.has(normalAnswer(y.ru))).map(y=>[normalAnswer(y.ru),y.ru])).values()];return {...x,choices:shuffle([x.ru,...shuffle(other).slice(0,3)])}})}
function practice15View(){$('view').innerHTML=heading('Разговорная практика','Тренируй порядок слов и понимание знакомых выражений.')+guideBanner('murat','Мурат','Собирай фразы из готовых слов или выбирай их перевод. После ответа увидишь исходный пример.')+note+'<div class="card"><label for="phrase15-set">Тема</label><select class="search" id="phrase15-set"><option value="-1">Все темы</option>'+conversationSets.map((c,i)=>'<option value="'+i+'">'+contentHTML(c.title)+'</option>').join('')+'</select><div class="actionline"><button class="primary" onclick="startPhrase15(0,Number($(\'phrase15-set\').value))">Собери фразу</button><button class="secondary" onclick="startPhrase15(1,Number($(\'phrase15-set\').value))">Мини-диалоги</button></div><p class="sub">Упражнения основаны только на существующих примерах разговорника. Новые переводы не добавлены.</p><a class="secondary" href="#phrases">Читать разговорник</a></div>'}
function startPhrase15(mode,set){if(![0,1].includes(mode)||!Number.isInteger(set)||set< -1||set>=conversationSets.length)return;const questions=phrase15Questions(mode,set);if(!questions.length){practice15View();return}phrase15={mode,set,questions,pos:0,correct:0,chosen:[],answered:false};phrase15View()}
function phrase15View(){const p=phrase15,q=p.questions[p.pos];if(!q)return;const prompt=p.mode===0?q.ru:q.kb;$('view').innerHTML=heading(p.mode===0?'Собери фразу':'Мини-диалог','Вопрос '+(p.pos+1)+' из '+p.questions.length)+guideBanner('ismail','Исмаил',p.mode===0?'Нажимай слова в правильном порядке.':'Выбери перевод из примеров разговорника.')+'<section class="card phrase15"><div class="bar"><span style="width:'+p.pos/p.questions.length*100+'%"></span></div><p class="sub">'+escape(conversationSets[q.set].title)+'</p>'+(p.mode===1&&q.line>0?'<div class="speech"><b>'+escape(conversationSets[q.set].lines[q.line-1][0])+'</b><p>'+escape(conversationSets[q.set].lines[q.line-1][1])+'</p></div>':'')+'<p class="quizword">'+escape(prompt)+'</p>'+(p.mode===0?'<div class="phrase15-answer" aria-label="Собранная фраза">'+(p.chosen.length?p.chosen.map(i=>'<button class="level" '+(p.answered?'disabled':'')+' onclick="phrase15Remove('+i+')">'+escape(q.tokens[i])+'</button>').join(''):'<span class="sub">Выбери слова ниже</span>')+'</div><div class="phrase15-tokens">'+q.order.map(i=>'<button class="level" onclick="phrase15Pick('+i+')" '+(p.answered||p.chosen.includes(i)?'disabled':'')+'>'+escape(q.tokens[i])+'</button>').join('')+'</div><button class="primary" onclick="phrase15Check()" '+(p.answered||p.chosen.length!==q.tokens.length?'disabled':'')+'>Проверить</button>':'<div class="options">'+q.choices.map((s,i)=>'<button class="option" onclick="phrase15Check('+i+')" '+(p.answered?'disabled':'')+'>'+escape(s)+'</button>').join('')+'</div>')+(p.answered?'<div class="note" role="status">'+(p.lastRight?'Верно!':'Правильный исходный пример:')+' <b>'+escape(q.kb)+'</b> — '+escape(q.ru)+'</div><button class="primary" onclick="phrase15Next()">'+(p.pos===p.questions.length-1?'Завершить':'Дальше')+'</button>':'')+'<button class="secondary" onclick="practice15View()">Выйти</button></section>'}
function phrase15Pick(i){const p=phrase15,q=p?.questions[p.pos];if(!q||p.answered||p.mode!==0||!q.order.includes(i)||p.chosen.includes(i))return;p.chosen.push(i);phrase15View()}
function phrase15Remove(i){const p=phrase15;if(!p||p.answered||p.mode!==0)return;p.chosen=p.chosen.filter(x=>x!==i);phrase15View()}
function phrase15Check(i){const p=phrase15,q=p?.questions[p.pos];if(!q||p.answered)return;let right;if(p.mode===0){if(p.chosen.length!==q.tokens.length)return;right=normalAnswer(p.chosen.map(j=>q.tokens[j]).join(' '))===normalAnswer(q.kb)}else{if(!Number.isInteger(i)||!q.choices[i])return;right=normalAnswer(q.choices[i])===normalAnswer(q.ru)}p.answered=true;p.lastRight=right;p.correct+=right?1:0;state.totalAnswers++;if(right)state.correctAnswers++;trackAnswer(right);save();phrase15View()}
function phrase15Next(){const p=phrase15;if(!p?.answered||p.finished)return;p.pos++;p.answered=false;p.chosen=[];if(p.pos<p.questions.length){phrase15View();return}p.finished=true;markStudyDay();state.games++;state.attempts++;state.xp+=p.correct*2;save();$('view').innerHTML=heading('Практика завершена','Верно: '+p.correct+' из '+p.questions.length)+guideBanner('murat','Мурат','Хорошая работа! Повторяй фразы в удобном темпе.')+'<div class="card"><div class="quizword">+'+p.correct*2+' XP</div><div class="actionline"><button class="primary" onclick="practice15View()">Ещё практика</button><a class="secondary" href="#progress">Мой прогресс</a></div></div>'}
nav.splice(2,0,['plan','◎','Мой маршрут','Мой маршрут']);nav.splice(4,0,['sets','▤','Мои подборки','Мои подборки']);nav.splice(nav.findIndex(n=>n[0]==='phrases')+1,0,['practice15','◌','Разговорная практика','Разговорная практика']);


// v1.6: word-level statistics, focused practice, and coverage by learning topic.
const WORD_STAT_LIMIT=1000000, TRAINER_PAGE_SIZE=12;
function cleanWordStats(raw){
 const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [k,v] of Object.entries(raw)){const i=Number(k);if(!Number.isInteger(i)||String(i)!==k||i<0||i>=data.length||!v||typeof v!=='object'||!Number.isSafeInteger(v.answers)||v.answers<1||v.answers>WORD_STAT_LIMIT||!Number.isSafeInteger(v.correct)||v.correct<0||v.correct>v.answers||!Number.isSafeInteger(v.updated)||v.updated<0||typeof v.lastRight!=='boolean')continue;if((v.lastRight&&v.correct===0)||(!v.lastRight&&v.correct===v.answers))continue;out[i]={answers:v.answers,correct:v.correct,updated:v.updated,lastRight:v.lastRight}}
 return out;
}
function mergeWordStats(a,b){
 const out=cleanWordStats(a);for(const [i,v] of Object.entries(cleanWordStats(b))){const old=out[i];if(!old||v.answers>old.answers||(v.answers===old.answers&&v.updated>old.updated))out[i]=v}
 return out;
}
state.wordStats=cleanWordStats(state.wordStats);
function recordWordStat(i,right){
 if(!Number.isInteger(i)||!data[i]||typeof right!=='boolean')return;
 const prev=state.wordStats[i]||{answers:0,correct:0};if(prev.answers>=WORD_STAT_LIMIT)return;
 state.wordStats[i]={answers:prev.answers+1,correct:prev.correct+(right?1:0),updated:Date.now(),lastRight:right};
}
function wordStatus16(i,errors){
 if(errors?errors.has(i):state.review.includes(i))return 'errors';
 const schedule=state.reviewSchedule[i];
 if(schedule&&schedule.stage>=3)return 'solid';
 if(schedule||state.wordStats[i])return 'learning';
 return 'new';
}
const TRAINER_MODES=[['all','Все'],['errors','Ошибки'],['new','Новые'],['learning','В работе'],['solid','Закрепляются']];
let trainerMode='all',trainerCategory=-1,trainerPage=0,trainerLength=10;
function trainerCounts(pool=data.map((_,i)=>i)){
 const result={all:pool.length,errors:0,new:0,learning:0,solid:0},errors=new Set(state.review);
 for(const i of pool)result[wordStatus16(i,errors)]++;return result;
}
function trainerPool(){
 const errors=new Set(state.review),statuses=data.map((_,i)=>wordStatus16(i,errors));
 const pool=data.map((_,i)=>i).filter(i=>(trainerCategory===-1||categories[i]===allCategories[trainerCategory])&&(trainerMode==='all'||statuses[i]===trainerMode));
 const due=dayNumber(dayKey()),priority=i=>statuses[i]==='errors'?0:state.reviewSchedule[i]?.due<=due?1:statuses[i]==='new'?2:statuses[i]==='learning'?3:4;
 return pool.sort((a,b)=>{const pa=priority(a),pb=priority(b);if(pa!==pb)return pa-pb;
 const sa=state.wordStats[a],sb=state.wordStats[b],diff=(sb?sb.answers-sb.correct:0)-(sa?sa.answers-sa.correct:0);
 if(pa===0&&diff)return diff;return (state.reviewSchedule[a]?.due??Infinity)-(state.reviewSchedule[b]?.due??Infinity)||a-b;});
}
function trainerHomeHTML(){
 const c=trainerCounts();return '<section class="card trainer16-home"><div class="trainer16-head"><div><h3>Словарный тренажёр</h3><p class="sub">'+(c.errors?'К работе над ошибками: '+c.errors+' слов':'Выбирай тему и закрепляй лексику')+'</p></div><a class="primary" href="#trainer" onclick="trainerMode=\''+(c.errors?'errors':'all')+'\';trainerCategory=-1;trainerPage=0">Открыть</a></div><div class="trainer16-stats"><div><strong>'+c.errors+'</strong><span>Ошибки</span></div><div><strong>'+c.learning+'</strong><span>В работе</span></div><div><strong>'+c.solid+'</strong><span>Закрепляются</span></div></div></section>';
}
function trainerProgressHTML(){
 const c=trainerCounts(),seen=c.errors+c.learning+c.solid,pct=Math.round(seen/c.all*100);
 return '<section class="card trainer16-progress"><div class="trainer16-head"><div><h3>Охват словаря</h3><p class="sub">Слова, которых ты уже коснулся в упражнениях</p></div><strong>'+seen+' / '+c.all+'</strong></div><div class="bar" role="progressbar" aria-label="Охват словаря" aria-valuenow="'+seen+'" aria-valuemax="'+c.all+'" aria-valuemin="0"><span style="width:'+pct+'%"></span></div><div class="trainer16-stats"><div><strong>'+c.new+'</strong><span>Новые</span></div><div><strong>'+c.learning+'</strong><span>В работе</span></div><div><strong>'+c.solid+'</strong><span>Закрепляются</span></div></div><p class="sub">Ошибки: '+c.errors+'. Интервал повторения не означает полное владение словом.</p><a class="secondary" href="#trainer">Подробный тренажёр</a></section>';
}
function trainerFilter(mode){if(!TRAINER_MODES.some(m=>m[0]===mode))return;trainerMode=mode;trainerPage=0;trainerView()}
function trainerTopic(i){if(!Number.isInteger(i)||i< -1||i>=allCategories.length)return;trainerCategory=i;trainerPage=0;trainerView()}
function trainerSetLength(i){if(![5,10,15].includes(i))return;trainerLength=i;trainerView()}
function trainerTurn(d){if(![-1,1].includes(d))return;trainerPage+=d;trainerView()}
function trainerView(){
 const pool=trainerPool(),pages=Math.max(1,Math.ceil(pool.length/TRAINER_PAGE_SIZE));trainerPage=Math.max(0,Math.min(pages-1,trainerPage));
 const topicPool=data.map((_,i)=>i).filter(i=>trainerCategory===-1||categories[i]===allCategories[trainerCategory]),c=trainerCounts(topicPool);
 $('view').innerHTML=heading('Словарный тренажёр','Практикуй слова по темам и уделяй внимание ошибкам.')+guideBanner('fatima','Фатима','Начни с небольшого набора. Проверяй себя, не торопясь.')+
 '<section class="card trainer16-controls"><label for="trainer-topic">Тема</label><select class="search" id="trainer-topic" onchange="trainerTopic(Number(this.value))"><option value="-1">Все темы</option>'+allCategories.map((v,i)=>'<option value="'+i+'" '+(trainerCategory===i?'selected':'')+'>'+escape(v)+'</option>').join('')+'</select><div class="trainer16-filters">'+TRAINER_MODES.map(([id,label])=>'<button class="level '+(trainerMode===id?'active':'')+'" aria-pressed="'+(trainerMode===id)+'" onclick="trainerFilter(\''+id+'\')">'+label+' <small>'+c[id]+'</small></button>').join('')+'</div><label>Размер занятия</label><div class="quick-actions">'+[5,10,15].map(i=>'<button class="level '+(trainerLength===i?'active':'')+'" aria-pressed="'+(trainerLength===i)+'" onclick="trainerSetLength('+i+')">'+i+' слов</button>').join('')+'</div><button class="primary" onclick="startTrainer16()" '+(!pool.length?'disabled':'')+'>Начать · '+Math.min(trainerLength,pool.length)+' слов</button></section>'+
 '<div class="sectionhead"><h2>Список слов</h2><span class="sub">'+pool.length+'</span></div><p class="sub">Ответы и самооценка по карточкам учитываются с версии 1.6. Прежнее расписание повторений сохранено.</p><div class="card trainer16-list">'+(pool.length?pool.slice(trainerPage*TRAINER_PAGE_SIZE,(trainerPage+1)*TRAINER_PAGE_SIZE).map(i=>{const stat=state.wordStats[i],status=wordStatus16(i),label=TRAINER_MODES.find(m=>m[0]===status)[1];return '<div class="trainer16-row"><div><b>'+escape(formText(data[i][0]))+'</b><p>'+escape(data[i][1])+'</p><small>'+escape(categories[i])+'</small></div><div class="trainer16-meta"><span class="trainer16-tag '+status+'">'+label+'</span><small>'+(stat?stat.correct+' / '+stat.answers+' верно':'Нет статистики')+'</small><button class="secondary" onclick="startTrainerWord('+i+')">Учить</button></div></div>'}).join(''):'<p>В этом наборе пока нет слов. Выбери другой фильтр или тему.</p>')+(pages>1?pager('trainerTurn',trainerPage,pages):'')+'</div>';
}
function trainerStartPool(pool){
 if(!pool.length){trainerView();return}
 quiz={type:'practice',title:'Словарный тренажёр',trainer:true,pos:0,correct:0,questions:makeQuestions(pool),missed:[],answered:false};quizView();window.scrollTo(0,0);
}
function startTrainer16(){const pool=trainerPool();trainerStartPool(pool.slice(0,trainerLength))}
function startTrainerWord(i){if(Number.isInteger(i)&&data[i])trainerStartPool([i])}
nav.splice(nav.findIndex(n=>n[0]==='review')+1,0,['trainer','↻','Тренажёр слов','Тренажёр слов']);

nav.splice(1,0,['roots','◇','Мои корни','Мои корни']);
if(typeof URLSearchParams==='function'&&typeof location.search==='string'){const requested=new URLSearchParams(location.search).get('ui');if(['ru','tr','en'].includes(requested)){state.lang=requested;save();if(typeof window.history?.replaceState==='function'){const u=new URL(window.location.href);u.searchParams.delete('ui');window.history.replaceState(null,'',u.href)}}}

const contentMap=new Map();
function addContent(ru,tr,en){if(typeof ru==='string'&&typeof tr==='string'&&typeof en==='string')contentMap.set(ru,[tr,en])}
function initializeContent(){
 if(typeof heritageTR==='undefined')return;
 for(const [kind,arr,fields] of [['history',articles,['title','period','text']],['culture',culture,['title','text']],['epic',epic,['title','text']],['heroes',heroesExtended,['name','years','field','text']]])arr.forEach((a,i)=>fields.forEach((f,j)=>addContent(a[f],heritageTR[kind][i]?.[j],heritageEN[kind][i]?.[j])));
 lessons.forEach((a,i)=>{const r=lessonLocaleRows[i];if(r){addContent(a.title,r[0],r[2]);addContent(a.theory,r[1],r[3])}});
 let q=0;grammarModules.forEach((a,i)=>{const r=grammarLocaleRows[i];if(r){['title','desc','explanation'].forEach((f,j)=>addContent(a[f],r[j],r[j+3]))}a.questions.forEach(x=>{const r=grammarQuestionRows[q++];if(r){addContent(x[0],r[0],r[2]);addContent(x[5],r[1],r[3])}})});
 contentExtraRows.forEach(r=>addContent(...r));
}
function contentText(s){const hit=contentMap.get(s);return hit?ui(s,hit[0],hit[1]):s}
function localText(s){return contentText(s)===s?translateUI(s):contentText(s)}
function contentHTML(s){return escape(contentText(s))}
initializeContent();

$('lang').onclick=languageMenu;
$('xp').onclick=()=>location.hash='progress';window.addEventListener('hashchange',render);render();setupInternationalUI();if('serviceWorker' in navigator) setupAppUpdates();
function setupAppUpdates(){
 const sw=navigator.serviceWorker;
 let applying=false, reloadReady=false, hadController=!!sw.controller;
 const box=$('update-notice'), message=$('update-message'), button=$('update-button');
 const show=(text,label,handler)=>{box.hidden=false;message.textContent=text;button.textContent=label;button.disabled=false;button.onclick=handler};
 // Learning actions persist progress immediately. Do not overwrite another tab's newer state.
 const reload=()=>location.reload();
 sw.addEventListener('controllerchange',()=>{
   if(!hadController){hadController=true;return}
   if(applying){reload();return}
   reloadReady=true;show('Новая версия готова. Уроки и прогресс сохранены.','Обновить',reload);
 });
 sw.register('./sw.js').then(reg=>{
   if(reg.active){offlineReady=true;showOfflineStatus()}
   sw.ready?.then(()=>{offlineReady=true;showOfflineStatus()}).catch(()=>{});
   const applyUpdate=()=>{
       if(!reg.waiting){reload();return}
       applying=true;button.disabled=true;message.textContent='Устанавливаем обновление…';
       try{reg.waiting.postMessage({type:'ACTIVATE_UPDATE'})}catch{applying=false;showUpdate()}
       setTimeout(()=>{if(applying){applying=false;show('Не удалось применить обновление. Закрой все окна приложения и открой снова.','Повторить',applyUpdate)}},10000);
   };
   const showUpdate=()=>{
     if(reloadReady||applying||!reg.waiting||!sw.controller)return;
     show('Доступна новая версия. Текущий урок и прогресс сохранятся, незавершённая игра может начаться заново.','Обновить',applyUpdate);
   };
   const watch=worker=>worker?.addEventListener('statechange',()=>{if(worker.state==='installed')showUpdate()});
   showUpdate();watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
 }).catch(()=>{});
}
