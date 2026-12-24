const glossary={
 'approximately':'about or nearly','utilize':'use','subsequently':'afterwards','commence':'begin',
 'demonstrate':'show','significant':'important or large','comprehend':'understand','sufficient':'enough',
 'prioritize':'decide what is most important','implement':'put a plan into action','facilitate':'make easier'
};
function transform(content,type){
  if(type==='chunks'){
    const sentences=content.trim().match(/[^.!?]+[.!?]*|[.!?]+/g)||[content];
    const groups=[];for(let i=0;i<sentences.length;i+=3)groups.push(sentences.slice(i,i+3).join(' ').trim());
    return groups.join('\n\n');
  }
  if(type==='sentences')return (content.match(/[^.!?]+[.!?]*|[.!?]+/g)||[content]).map(s=>s.trim()).filter(Boolean).join('\n\n');
  if(type==='glossary'){
    const matches=Object.entries(glossary).filter(([word])=>new RegExp('\\b'+word+'\\b','i').test(content));
    return content+'\n\nWord guide:\n'+(matches.length?matches.map(([a,b])=>a+': '+b).join('\n'):'No matches in the built-in glossary.');
  }
  throw new Error('Unknown transformation');
}
module.exports={transform};
