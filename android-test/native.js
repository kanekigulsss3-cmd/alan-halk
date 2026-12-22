// Adapt JSON exports to Android's system document picker. Only packaged pages can invoke the bridge.
(()=>{
 const objects=new Map(), create=URL.createObjectURL.bind(URL), revoke=URL.revokeObjectURL.bind(URL), click=HTMLAnchorElement.prototype.click;
 URL.createObjectURL=blob=>{const url=create(blob);objects.set(url,blob);return url};
 URL.revokeObjectURL=url=>{objects.delete(url);return revoke(url)};
 HTMLAnchorElement.prototype.click=function(){
   const blob=objects.get(this.href), name=this.download;
   if(blob && blob.type==='application/json' && /^alan-halk-[a-zA-Z0-9_-]+\.json$/.test(name)){
     blob.text().then(text=>AlanAndroid.saveJson(name,text));return;
   }
   return click.call(this);
 };
})();
