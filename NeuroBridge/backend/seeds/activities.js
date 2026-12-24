const {CalmActivity}=require('../models/definitions');
const generated=(key,title,description,category='nature')=>({key,title,description,category,kind:'generated',license:'Original procedural audio, no external recording',attribution:'NeuroBridge Web Audio synthesis'});
const activity=(key,title,description,category='game')=>({key,title,description,category,kind:'activity',license:'Original NeuroBridge activity'});
const external=(key,title,sourceUrl)=>({key,title,category:'spiritual',kind:'external',description:'Listen or read translations at the original site. Opens separately; no embedded audio or autoplay.',sourceUrl,attribution:'Quran.com',license:'Link only; no recording redistribution'});
const entries=[
 generated('rain','Soft rain','Gentle filtered noise resembling rainfall.'),
 generated('water','Flowing water','A softly fluctuating synthetic water texture.'),
 generated('ocean','Ocean waves','Slowly rising and falling noise.'),
 generated('birds','Birdsong-inspired ambience','Soft synthesized chirps, not a field recording.'),
 generated('ambient','Quiet ambience','Low, gently varying ambient tone.'),
 generated('white','White noise','Broadband steady sound.','noise'),
 generated('brown','Brown noise','Lower-frequency steady sound.','noise'),
 external('ar-rahman','Surah Ar-Rahman','https://quran.com/ar-rahman'),
 external('al-mulk','Surah Al-Mulk','https://quran.com/67'),
 external('al-ikhlas','Surah Al-Ikhlas','https://quran.com/112'),
 {key:'local-spiritual',title:'Your own recitations or nasheeds',description:'Play a recording you have permission to use from your device. Nothing is uploaded.',category:'spiritual',kind:'local',license:'User-supplied authorized audio'},
 {key:'local-audio',title:'Your own audio',description:'Choose an authorized recording from your device.',category:'nature',kind:'local',license:'User-supplied authorized audio'},
 activity('bubble-garden','Bubble Garden','Pop gentle bubbles at your pace.'),
 activity('color-create','Color and Create','Color a mosaic or draw freely.','creative'),
 activity('gentle-puzzle','Gentle Puzzles','Match pairs with no time limit.'),
 activity('little-garden','Little Garden','Plant flowers in your own garden.','creative'),
 activity('peaceful-view','Quiet landscape','A still, adjustable landscape to observe.','creative')
];
async function seedActivities(){await CalmActivity.bulkWrite(entries.map(item=>({updateOne:{filter:{key:item.key},update:{$set:item},upsert:true}})));}
module.exports={seedActivities,entries};
