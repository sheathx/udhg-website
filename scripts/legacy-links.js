// Redirect old hash-based page and article links to their standalone HTML pages.
(function(){
  const routes={"home":"index","about":"about","solutions":"solutions","medilink":"medilink","technology":"technology","partnerships":"partnerships","news":"news","contact":"contact","privacy":"privacy","terms":"terms"};
  const hash=location.hash.slice(1);
  if(hash.startsWith('article-'))location.replace('article.html?slug='+encodeURIComponent(hash.slice(8)));
  else if(Object.prototype.hasOwnProperty.call(routes,hash))location.replace(routes[hash]+'.html');
})();
