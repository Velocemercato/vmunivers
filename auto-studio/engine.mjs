export function createJob({title,format,sourceUrls=[],script="",rights=false,verified=false,mediaUrl=""}){
 if(!title.trim())throw Error("Titre obligatoire");
 if(!["JT","Documentaire","Short","Produit"].includes(format))throw Error("Format inconnu");
 const validUrl=s=>/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#][^\s]*)?$/i.test(s);
 if(!sourceUrls.every(validUrl))throw Error("Les sources doivent être des liens HTTPS");
 if(mediaUrl&&!validUrl(mediaUrl))throw Error("Média HTTPS requis");
 const missing=[];if(!script.trim())missing.push("Script");if(format!=="Produit"&&new Set(sourceUrls).size<2)missing.push("Deux sources");if(!verified)missing.push("Vérification éditoriale");if(!rights)missing.push("Droits des médias");if(!mediaUrl)missing.push("Média final");
 return {title:title.trim(),format,sourceUrls,script,rights,verified,mediaUrl,state:missing.length?"à compléter":"à contrôler",missing};
}
export function enqueue(queue,job){if(queue.some(x=>x.title.toLowerCase()===job.title.toLowerCase()&&x.format===job.format))throw Error("Doublon");return [...queue,job]}
