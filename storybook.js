/* Living Storybook destination; shares the preview progress key. */

(() => {
 const KEY='mimisaur_storybook_preview_v1';
 const chapters=[
 {id:'prologue',icon:'📖',label:'The Book That Waited',place:'Prologue · The beginning',title:'The Book That Waited',body:['At the quietest corner of a certain garden, beneath a lavender tree, sat a book with a tiny golden lock.','It had no title. No owner written on its cover. Just one little note: “For the person who makes ordinary days feel a little more magical.”','Tonight, the lock clicked open. A warm little light slipped from its pages, and a voice—small as a firefly—whispered: “Oh! You found it. I was starting to think the book had terrible directions.”'],choices:[['Open the book carefully','The pages fluttered like sleepy butterfly wings. Somewhere far away, a bell answered. The story had been waiting for a gentle hand.'],['Give the book a tiny tap','A puff of glitter popped out. The book sneezed. “EXCUSE ME,” it seemed to say. Honestly, dramatic little thing.'] ]},
 {id:'garden',icon:'🌷',label:'A Garden That Remembers',place:'Chapter I · Flower Meadow',title:'A Garden That Remembers',body:['The first page smelled faintly of rain and purple flowers. It showed a meadow that changed with the smallest things: a kind thought, a silly laugh, a moment of rest.','At its centre grew a flower that did not bloom for sunlight. It bloomed whenever someone noticed a little beauty and chose to keep it.','A tiny tag hung from its stem: “Not every lovely thing has to be big to matter.”'],choices:[['Leave the flower where it is','The flower glowed softly. The meadow kept the moment, not as a trophy, but as a warm little memory.'],['Draw the flower in the margin','Your sketch gained a tiny star in its corner. The book quietly added a new symbol to its collection.']]},
 {id:'dragon',icon:'🐉',label:'The Dragon’s Quiet Secret',place:'Chapter II · Dragon’s Den',title:'The Dragon’s Quiet Secret',body:['Beyond the meadow was a cave lined with moonstone. A dragon curled around a chest—not guarding gold, but small things people might overlook.','A ribbon from a happy afternoon. A note that arrived at the right time. A tiny paper star. The dragon looked terribly serious for someone sitting on a cushion shaped like a strawberry.','“People think I collect treasures,” the dragon said. “I collect reasons to remember.”'],choices:[['Ask the dragon about the chest','The dragon nudged it open. “The best treasures,” it said, “are the ones that remind you that you were here, and that the moment mattered.”'],['Offer the dragon a little drawing','The dragon studied it very carefully, then tucked it beside the chest. “A new treasure,” it decided. “Excellent. I shall be unbearable about this.”']]},
 {id:'between',icon:'☁️',label:'Somewhere Between',place:'Chapter III · The in-between',title:'Somewhere Between',body:['The next page unfolded into floating islands, soft clouds, and a staircase that seemed to be going somewhere and nowhere at once.','A little lantern drifted beside you. It did not show the whole path. It only lit the next few steps—which, the book suggested, was sometimes enough.','On the far island, a glass tree held tiny lights like captured wishes. One branch was left empty, waiting without rushing.'],choices:[['Follow the lantern','The lantern bobbed happily. “Good choice,” it seemed to glow. “I only know this much of the way, but we can discover the rest.”'],['Rest beneath the glass tree','The leaves chimed softly. Nothing asked you to hurry. Even the stars seemed content to wait.']]},
 {id:'unwritten',icon:'✨',label:'A Page Kept Open',place:'Final chapter · Still unfolding',title:'A Page Kept Open',body:['At the end of the path, the book revealed one final page. It was not blank because something was missing. It was blank because some stories are allowed to keep growing.','The dragon had left a tiny scale in the corner. The flower had pressed a petal between the lines. The lantern left a dot of warm gold.','At the bottom, in careful handwriting, was one last note: “There is no correct ending for a story that is still becoming.”'],choices:[['Keep the page open','The book settled into your hands. Somewhere in the garden, a new chapter quietly began growing.'],['Write a little wish in the margin','The ink shimmered, then became a tiny star. The book did not ask what the wish was. Some things can stay yours.']]}
 ];
 let state={unlocked:1,completed:[],answers:{},discoveries:[],decisions:{},friendVisits:{}};
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&saved.version===1)state={...state,...saved,discoveries:Array.isArray(saved.discoveries)?saved.discoveries:[],decisions:saved.decisions&&typeof saved.decisions==="object"?saved.decisions:{},friendVisits:saved.friendVisits&&typeof saved.friendVisits==="object"?saved.friendVisits:{}}}catch{}
 let current=0,choiceDone=false;
 const $=id=>document.getElementById(id);
 function save(){try{localStorage.setItem(KEY,JSON.stringify({version:1,unlocked:state.unlocked,completed:state.completed,answers:state.answers,discoveries:state.discoveries,decisions:state.decisions,friendVisits:state.friendVisits}));$('saveStatus').textContent='♡ Saved on this device'}catch{$('saveStatus').textContent='♡ Session only'}}
 function decision(id){if(Number.isInteger(state.decisions[id]))return state.decisions[id];const c=chapters.find(x=>x.id===id),answer=state.answers[id];return c&&answer?Math.max(0,c.choices.findIndex(x=>x[1]===answer)):-1}
 function storyBody(i){const c=chapters[i],body=[...c.body];if(c.id==="dragon"){body.push(decision("garden")===1?"A small pencil sketch was tucked beneath the chest. The dragon recognised the careful lines from the meadow and looked rather pleased.":"The dragon noticed the flower petal you had carried from the meadow. “You kept a little thing,” it said. “That counts.”")}if(c.id==="between"){body.push(decision("dragon")===1?"The dragon’s drawing had left a faint trail of gold. The lantern followed it, as if it remembered the dragon’s kindness.":"A tiny scale from the dragon’s chest warmed your pocket. The lantern gave it a curious little glow.")}if(c.id==="unwritten"){const gentle=decision("prologue")===0&&decision("garden")===0&&decision("dragon")===0&&decision("between")===0;body.push(gentle?"The book remembered how carefully you had handled every little thing. Its final line shimmered: “Gentleness can be its own kind of magic.”":"The book remembered your playful choices and brave curiosity. Its final line shimmered: “A little chaos can leave beautiful things behind.”")}return body}
 function renderShelf(){ $('chapterList').innerHTML='';chapters.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='chapter'+(i===current?' active':'');b.disabled=i>=state.unlocked;b.innerHTML='<span class="num">'+c.icon+'</span><span><strong>'+c.label+'</strong><small>'+c.place+'</small></span><span class="state">'+(state.completed.includes(c.id)?'✓ Read':i<state.unlocked?'Open':'Locked')+'</span>';if(i===current)b.setAttribute('aria-current','step');b.addEventListener('click',()=>show(i));$('chapterList').appendChild(b)});const completedCount=Math.min(5,state.completed.length);$('progressText').textContent=completedCount+' of 5 chapters discovered';$('progressFill').style.width=(completedCount/5*100)+'%';$('progressTrack').setAttribute('aria-valuenow',String(completedCount));$('progressTrack').setAttribute('aria-valuetext',completedCount+' of 5 chapters discovered')}
 function show(i){current=i;choiceDone=!!state.answers[chapters[i].id];const c=chapters[i];$('kicker').textContent=c.place;$('storyTitle').textContent=c.title;$('storyCopy').innerHTML=storyBody(i).map(p=>'<p>'+p+'</p>').join('');$('choices').innerHTML='';$('feedback').classList.add('hidden');$('clueResult').textContent=state.discoveries.includes(c.id)?'You already found this little mark. It is safely tucked into the book.':'';$('clueButton').disabled=state.discoveries.includes(c.id);$('clueCount').textContent=state.discoveries.length+' of 5 little marks found';c.choices.forEach((v,n)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.textContent='✧ '+v[0];const selected=choiceDone&&decision(c.id)===n;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));b.disabled=choiceDone;b.addEventListener('click',()=>choose(n));$('choices').appendChild(b)});if(choiceDone){$('feedback').textContent=state.answers[c.id];$('feedback').classList.remove('hidden')}$('next').disabled=!choiceDone;$('secretPage').classList.toggle('hidden',state.discoveries.length<3);const secretReady=state.completed.includes('unwritten')&&state.discoveries.length>=3&&decision('garden')===1&&decision('dragon')===1;$('endingPage').classList.toggle('hidden',!secretReady);renderArtistMystery();$('next').textContent=i===chapters.length-1?'Return to the beginning ↺':'Continue the story →';renderShelf()}
 function choose(n){if(choiceDone)return;const c=chapters[current];choiceDone=true;state.answers[c.id]=c.choices[n][1];state.decisions[c.id]=n;if(!state.completed.includes(c.id))state.completed.push(c.id);state.unlocked=Math.max(state.unlocked,Math.min(chapters.length,current+2));$('feedback').textContent=state.answers[c.id];$('feedback').classList.remove('hidden');[...$('choices').children].forEach((b,index)=>{const selected=index===n;b.disabled=true;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))});$('next').disabled=false;save();renderShelf();updateFriendMemories()}
 $('clueButton').addEventListener('click',()=>{const c=chapters[current];if(state.discoveries.includes(c.id))return;state.discoveries.push(c.id);$('clueButton').disabled=true;$('clueResult').textContent=['A tiny lavender ink mark. It matches the flower pressed between the pages.','A little golden scale, warm as a memory. The dragon must have left it.','A glassy star, almost invisible until the light catches it.','A small lantern sketch, drawn in the margin.','A handwritten initial: M. The artist was thinking of someone special.'][current];$('clueCount').textContent=state.discoveries.length+' of 5 little marks found';updateFriendMemories();if(state.discoveries.length>=3)$('secretPage').classList.remove('hidden');renderArtistMystery();save()});
 function readSavedValue(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
 function renderArtistMystery(){
  const trail=$('artistTrail'),crossroads=$('artistCrossroads');
  if(!trail)return;
  const marks=[
   {id:'prologue',symbol:'✒️',name:'The first signature',note:'A lavender ink mark, pressed beside the opening page.'},
   {id:'garden',symbol:'🌷',name:'The pressed petal',note:'A petal that remembers the Flower Meadow.'},
   {id:'dragon',symbol:'🐉',name:'The borrowed scale',note:'A warm golden scale from Brindle’s treasure chest.'},
   {id:'between',symbol:'🏮',name:'The lantern sketch',note:'A tiny drawing of a light that only shows the next step.'},
   {id:'unwritten',symbol:'💜',name:'The familiar initial',note:'An M, written gently in the margin.'}
  ];
  trail.replaceChildren();
  marks.forEach(mark=>{
   const found=state.discoveries.includes(mark.id);
   const row=document.createElement('article');row.className='artist-mark'+(found?' found':'');
   const symbol=document.createElement('span');symbol.className='artist-mark-symbol';symbol.textContent=found?mark.symbol:'·';
   const copy=document.createElement('span');copy.className='artist-mark-copy';
   const title=document.createElement('strong');title.textContent=mark.name;
   const detail=document.createElement('small');detail.textContent=found?mark.note:'A little space is being kept here.';
   copy.append(title,detail);
   const status=document.createElement('span');status.className='artist-mark-status';status.textContent=found?'Found':'Waiting';
   row.append(symbol,copy,status);trail.appendChild(row);
  });
  const echoes=[
   ['herSecretGardenMemoryKeeperNotes',v=>Array.isArray(v)?v.length:0,'Memory Keeper notes'],
   ['herSecretGardenLittleCollectionBook',v=>Array.isArray(v)?v.length:0,'little collected discoveries'],
   ['herSecretGardenCollectedWishes',v=>Array.isArray(v)?v.length:0,'Firefly Wishes'],
   ['herSecretGardenDragonKeepsakes_v1',v=>v&&typeof v==='object'?((Array.isArray(v.deliveries)?v.deliveries.length:0)+(Array.isArray(v.trails)?v.trails.length:0)+(Array.isArray(v.chest)?v.chest.length:0)):0,'dragon keepsakes']
  ];
  const remembered=echoes.filter(([key,read])=>read(readSavedValue(key))>0).map(item=>item[2]);
  if(crossroads)crossroads.textContent=remembered.length
   ?'The artist has been leaving echoes beside '+remembered.join(', ')+'. Not clues to chase—just little reminders that the garden remembers what you have already found.'
   :'The artist’s other notes are still quiet. If you find little things elsewhere in the garden, their echoes may appear here too.';
 }
 function companionLine(friend){const visits=state.friendVisits[friend]||0;const garden=decision('garden'),dragon=decision('dragon'),between=decision('between');const lines={dragon:[garden===1?'You drew that flower so carefully. I put the sketch somewhere safe.':'I kept the little flower petal. It looked lonely on its own, so I gave it a very important place.',dragon===1?'Your drawing is officially in my treasure chest. I have inspected it seventeen times.':'You asked about my chest. Most people only ask about the shiny things. I like that you asked about the stories.','I am not saying I missed you. I am saying the strawberry cushion was less interesting without someone to show my treasures to.'],lantern:[between===0?'You followed my light! I tried to look mysterious, but I was mostly excited.':'You rested under the glass tree. Good choice. Even lanterns need a little pause sometimes.',dragon===1?'That drawing left a warm little trail. I can follow it whenever you want.':'I found a tiny golden scale near the path. Brindle says it is not lost. Brindle says many things.','I cannot show you the whole way. But I can make the next step feel a little less dark.'],artist:[state.discoveries.length>=3?'You found '+state.discoveries.length+' little marks. I wondered when you would notice. The garden looks different when someone pays attention.':'I left a small mark near the edge of this page. Not a test. Just a hello.',readSavedCount('herSecretGardenMemoryKeeperNotes',v=>Array.isArray(v)?v.length:0)>0?'I saw the Memory Keeper leaving notes too. We do not plan these things together. We just both think little moments deserve somewhere safe.':state.completed.length>=3?'You have wandered further than you think. I have been collecting the little moments between your choices.':'Some sketches are unfinished on purpose. They leave room for the person who finds them.','I did not want to be a mystery forever. I only wanted the garden to have a quiet way of saying: this was made with you in mind.']};return lines[friend][Math.min(visits,2)]}
 function updateFriendMemories(){const d=state.decisions;const labels={dragon:d.dragon===1?'Your drawing is in the chest':d.garden===1?'Keeps your flower sketch safe':'Collecting little memories',lantern:d.between===0?'Remembers you followed its light':d.between===1?'Remembers your quiet pause':'Ready to guide your next step',artist:state.discoveries.length>=3?'Three marks connected':state.discoveries.length+' little marks noticed'};Object.keys(labels).forEach(k=>{const el=$('memory-'+k);if(el)el.textContent=labels[k]})}
 document.querySelectorAll('#livingStorybook [data-friend]').forEach(btn=>btn.addEventListener('click',()=>{const friend=btn.dataset.friend;const line=companionLine(friend);state.friendVisits[friend]=(state.friendVisits[friend]||0)+1;$('companionTalk').textContent=line;updateFriendMemories();save()}));
 $('next').addEventListener('click',()=>{if(current===chapters.length-1){show(0)}else show(Math.min(current+1,state.unlocked-1))});
 $('restart').addEventListener('click',()=>{if(!confirm('Start the story again? This only resets this Storybook preview’s choices and chapter progress.'))return;state={unlocked:1,completed:[],answers:{},discoveries:[],decisions:{},friendVisits:{}};current=0;save();show(0)});

 function readSavedCount(key, countFromValue) {
  try {
   const value=JSON.parse(localStorage.getItem(key)||"null");
   return Math.max(0,Number(countFromValue(value))||0);
  } catch { return 0; }
 }
 function renderGardenEchoes() {
  const list=$('gardenEchoList'),footnote=$('gardenEchoFootnote');
  if(!list)return;
  const echoes=[
   {icon:'🌼',label:'Little Collection Book',count:readSavedCount('herSecretGardenLittleCollectionBook',v=>Array.isArray(v)?v.length:0),unit:'discoveries'},
   {icon:'🐉',label:'Dragon’s Den keepsakes',count:readSavedCount('herSecretGardenDragonKeepsakes_v1',v=>v&&typeof v==='object'?((Array.isArray(v.deliveries)?v.deliveries.length:0)+(Array.isArray(v.trails)?v.trails.length:0)+(Array.isArray(v.chest)?v.chest.length:0)):0),unit:'keepsakes'},
   {icon:'📝',label:'Memory Keeper notes',count:readSavedCount('herSecretGardenMemoryKeeperNotes',v=>Array.isArray(v)?v.length:0),unit:'notes'},
   {icon:'☁️',label:'Somewhere Between',count:readSavedCount('herSecretGardenSomewhereBetween_v1',v=>v&&Array.isArray(v.found)?v.found.length:0),unit:'little finds'},
   {icon:'✨',label:'Firefly Wishes',count:readSavedCount('herSecretGardenCollectedWishes',v=>Array.isArray(v)?v.length:0),unit:'wishes'}
  ];
  list.replaceChildren();
  let total=0;
  echoes.forEach(item=>{
   total+=item.count;
   const card=document.createElement('article');
   card.className='garden-echo';
   const icon=document.createElement('span');icon.className='garden-echo-icon';icon.textContent=item.icon;
   const label=document.createElement('span');label.className='garden-echo-label';label.textContent=item.label;
   const count=document.createElement('strong');count.className='garden-echo-count';count.textContent=item.count?item.count+' '+item.unit:'Not found yet';
   card.append(icon,label,count);list.appendChild(card);
  });
  if(footnote)footnote.textContent=total
   ? total+' little things are already part of this garden’s story. They’ll stay yours, whether or not you find anything else. ♡'
   : 'The pages are still quiet. Whenever a little discovery happens elsewhere, its echo can find a place here. ♡';
 }
 renderGardenEchoes();
 const storybookScreen=$('livingStorybook');
 if(storybookScreen&&typeof MutationObserver!=='undefined'){
  const echoObserver=new MutationObserver(()=>{
   if(!storybookScreen.hidden)renderGardenEchoes();
  });
  echoObserver.observe(storybookScreen,{attributes:true,attributeFilter:['hidden']});
 }
 updateFriendMemories();show(0);save();
})();

const storybookBackButton = document.getElementById("storybookBack");
if (storybookBackButton) storybookBackButton.addEventListener("click", () => window.showWelcome?.());
