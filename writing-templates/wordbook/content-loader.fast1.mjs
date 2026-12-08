export function unpack(pack) {
  if(pack?.format!==1||!Array.isArray(pack.pool))throw Error('content format');
  const active=new Set(),resolved=new Map();
  function walk(value){
    if(Array.isArray(value))return value.map(walk);
    if(value&&typeof value==='object'){
      if(Object.hasOwn(value,'$ref')){
        const id=value.$ref;
        if(!Number.isInteger(id)||id<0||id>=pack.pool.length||active.has(id))throw Error('content reference');
        if(!resolved.has(id)){active.add(id);resolved.set(id,walk(pack.pool[id]));active.delete(id);}
        return resolved.get(id);
      }
      return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,walk(item)]));
    }
    return value;
  }
  return walk(pack.data);
}

export function createContentLoader({fetcher=fetch,indexUrl,verify=true}={}){
  const requests=new Map(),full=new Set(),scopes=new Set(),compat=new Set();
  let meta,data,words,catalog=false;
  async function request(url,spec,packed=true){
    if(!requests.has(url)){
      const promise=(async()=>{
        const response=await fetcher(url,{cache:'default',credentials:'same-origin'});
        if(!response.ok)throw Error('content HTTP '+response.status);
        const bytes=await response.arrayBuffer();
        if(spec?.sha256&&verify){
          const digest=await crypto.subtle.digest('SHA-256',bytes);
          const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
          if(hex!==spec.sha256)throw Error('content hash');
        }
        const parsed=JSON.parse(new TextDecoder().decode(bytes));
        return packed?unpack(parsed):parsed;
      })();
      requests.set(url,promise);
      promise.catch(()=>{if(requests.get(url)===promise)requests.delete(url);});
    }
    return requests.get(url);
  }
  function merge(rows,isFull=true){
    for(const row of rows){
      if(!words[row.id])throw Error('unknown word');
      if(isFull||!full.has(row.id))Object.assign(words[row.id],row);
      if(isFull)full.add(row.id);
    }
  }
  async function init(){
    meta=await request(indexUrl,null,false);
    if(meta.format!==1||!Array.isArray(meta.currentIds)||!meta.scopes)throw Error('index format');
    words=Object.fromEntries([...meta.currentIds,...meta.legacyIds].map(id=>[id,{id}]));
    data={...meta,words:meta.currentIds.map(id=>words[id]),legacyWords:meta.legacyIds.map(id=>words[id]),levels:[],previousContexts:{}};
    return {data,words};
  }
  function known(ids){if(ids.some(id=>!words[id]))throw Error('unknown saved word');}
  async function ensureWords(ids){
    known(ids);const shards=new Set(ids.filter(id=>!full.has(id)).map(id=>meta.wordShards[id]));
    await Promise.all([...shards].map(async index=>{const spec=meta.wordResources[index];merge((await request(spec.url,spec)).words);}));
  }
  async function ensureScope(track,category){
    const key=track+':'+category;if(scopes.has(key))return;
    const scope=meta.scopes[key];if(!scope)throw Error('unknown scope');
    const bundle=await request(scope.resource.url,scope.resource);
    merge(bundle.words);
    const ids=new Set(data.levels.map(l=>l.id));
    for(const level of bundle.levels)if(!ids.has(level.id)){data.levels.push(level);ids.add(level.id);}
    scopes.add(key);
  }
  async function ensureCatalog(){
    if(catalog)return;
    merge((await request(meta.catalog.url,meta.catalog)).words,false);catalog=true;
  }
  async function ensureCompatibility(ids){
    known(ids);const shards=new Set(ids.filter(id=>!compat.has(id)).map(id=>meta.wordShards[id]));
    for(const index of shards){
      const spec=meta.compatResources[index];const bundle=await request(spec.url,spec);Object.assign(data.previousContexts,bundle.previousContexts);
      for(const id of Object.keys(bundle.previousContexts))compat.add(id);
    }
  }
  return {init,ensureWords,ensureScope,ensureCatalog,ensureCompatibility,
    hasWords:ids=>ids.every(id=>full.has(id)),hasScope:(t,c)=>scopes.has(t+':'+c),hasCatalog:()=>catalog,
    hasCompatibility:ids=>ids.every(id=>compat.has(id))};
}
