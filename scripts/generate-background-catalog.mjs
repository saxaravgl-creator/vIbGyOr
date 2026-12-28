#!/usr/bin/env node
import {readFile, readdir, mkdir, rename, rm, open, lstat} from "node:fs/promises";
import {constants as fsConstants} from "node:fs";
import {randomUUID, createHash} from "node:crypto";
import {resolve, dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_FILES = ["PALETTE_CATALOG_NEW_PART1_1-174.md","PALETTE_CATALOG_NEW_PART2_175-348.md","PALETTE_CATALOG_NEW_PART3_349-522.md","PALETTE_CATALOG_NEW_PART4_523-695.md"];
const EXPECTED_PER_FILE = [174,174,174,173];
const EXPECTED_RECIPE_COUNT = 695, EXPECTED_LAYER_COUNT = 2465;
const EXPECTED_LAYER_KINDS = {pattern:929,"linear-gradient":876,"radial-gradient":660};
const BLEND_MODES = new Set(["normal","multiply","screen","overlay","soft-light"]);
const CATEGORY_LABELS = {
  "BRI": "Яркие палитры",
  "NEO": "Неон",
  "NAT": "Природа",
  "COS": "Космос",
  "MIN": "Минимализм",
  "PRE": "Премиальные поверхности",
  "GEO": "Геометрия",
  "ABS": "Абстракция",
  "EXP": "Экспериментальные композиции",
  "ARC": "Арктика",
  "ALP": "Альпийские пейзажи",
  "SEA": "Морская эстетика",
  "POP": "Поп-арт",
  "ANV": "Ар-нуво",
  "DEC": "Ар-деко",
  "BAU": "Баухаус",
  "SUR": "Сюрреализм",
  "CUB": "Кубизм",
  "IMP": "Импрессионизм",
  "EXPX": "Экспрессионизм",
  "CON": "Конструктивизм",
  "OPT": "Оп-арт",
  "JAP": "Японская живопись",
  "PSY": "Психоделическое искусство",
  "DAR": "Dark Academia",
  "LIG": "Light Academia",
  "COT": "Cottagecore",
  "GOT": "Готика",
  "DRE": "Dreamcore",
  "VAP": "Vaporwave",
  "BIO": "Биофилия",
  "BRU": "Брутализм",
  "STE": "Steampunk",
  "SOL": "Solarpunk",
  "Y2K": "Y2K",
  "ALC": "Алхимия и герметические символы",
  "POR": "Фарфор и керамика",
  "MOS": "Мозаика и витражи",
  "TEX": "Текстиль и жаккард",
  "LEA": "Кожа и тиснение",
  "MAR": "Мрамор и полудрагоценные камни",
  "MOD": "Архитектура модернизма"
};

export function parseRecipeFile(markdown, sourceFile = "<memory>") {
  const allHeadings = [...markdown.matchAll(/^###(?:[ \t]+(.*))?$/gm)];
  const headings = [...markdown.matchAll(/^### ([A-Z0-9]+-[0-9]{3}) · (.+)$/gm)];
  const lastRecipeHeading = headings.at(-1)?.index ?? -1;
  // Recipe files may append audit notes after the catalog. Only headings before
  // the first level-2 section following the final recipe belong to the recipe area.
  const afterLastRecipe = markdown.slice(lastRecipeHeading < 0 ? 0 : lastRecipeHeading);
  const nextTopLevelSection = afterLastRecipe.search(/^## /m);
  const recipeSectionEnd = lastRecipeHeading < 0
    ? -1
    : nextTopLevelSection < 0 ? markdown.length : lastRecipeHeading + nextTopLevelSection;
  const malformedInRecipeSection = allHeadings.find(match =>
    match.index < recipeSectionEnd &&
    !/^[A-Z0-9]+-[0-9]{3} · .+$/.test(match[1])
  );
  if (malformedInRecipeSection) {
    throw new Error(sourceFile + ": malformed heading before the end of recipe section: " + (malformedInRecipeSection[1]||"<empty>"));
  }
  if (headings.length === 0) throw new Error(sourceFile + ": no valid recipe headings found");
  const recipes = [];
  for (const heading of headings) {
    const start = heading.index + heading[0].length;
    const remainder = markdown.slice(start);
    const boundary = remainder.search(/^#{1,3} /m);
    const block = remainder.slice(0, boundary < 0 ? remainder.length : boundary);
    const baseLines = [...block.matchAll(/^- \*\*Основа:\*\* (.+)$/gm)];
    const layerLines = [...block.matchAll(/^- \*\*Слои для переноса \(сверху вниз\):\*\* (.+)$/gm)];
    if (baseLines.length !== 1 || layerLines.length !== 1) {
      throw new Error(sourceFile + ": " + heading[1] + ": expected exactly one base-color line and one layer-descriptor line");
    }
    const baseColorMatch = baseLines[0][1].match(/^(#[0-9a-f]{6})\.$/i);
    if (!baseColorMatch) throw new Error(sourceFile + ": " + heading[1] + ": invalid base-color line");
    const pageColor = baseColorMatch[1];
    const layerLine = layerLines[0][1];
    const layerPattern = new RegExp("^\\x60([^\\x60]+)\\x60:\\s*\\x60([^\\x60]+)\\x60(?:\\s*\\/\\s*patternId\\s*\\x60([^\\x60]+)\\x60)?\\s*,\\s*color\\s+(#[0-9a-f]{6})\\s*,\\s*opacity\\s+([\\d.]+)\\s*,\\s*scale\\s+([\\d.]+)\\s*,\\s*angle\\s+([\\d.]+)°\\s*,\\s*positionX\\s+([\\d.]+)\\s*,\\s*positionY\\s+([\\d.]+)\\s*,\\s*blendMode\\s+\\x60([^\\x60]+)\\x60\\s*,\\s*enabled\\s+(true|false)$","i");
    const layers = layerLine.split(/;\s*(?=\x60)/).map((segment, layerIndex) => {
      const match = segment.trim().replace(/\.$/, "").match(layerPattern);
      if (!match) throw new Error(sourceFile + ": " + heading[1] + ": layer " + (layerIndex + 1) + ": cannot parse");
      return {id:match[1],kind:match[2],...(match[3]?{patternId:match[3]}:{}),color:match[4],opacity:Number(match[5]),scale:Number(match[6]),angle:Number(match[7]),positionX:Number(match[8]),positionY:Number(match[9]),blendMode:match[10],enabled:match[11].toLowerCase()==="true"};
    });
    const prefix = heading[1].split("-")[0];
    if (!CATEGORY_LABELS[prefix]) throw new Error(sourceFile + ": " + heading[1] + ": unknown category " + prefix);
    recipes.push({id:heading[1],name:heading[2].trim(),category:"background-"+prefix.toLowerCase(),pageColor,backgroundComposition:{version:1,layers},isBackgroundOnly:true});
  }
  return recipes;
}

export function validateCatalog(recipes, patternIds) {
  const errors=[], recipeIds=new Set(), names=new Set(), layerIds=new Set(), nextNumberByPrefix=new Map(), seenPrefixes=new Set();
  const kinds={pattern:0,"linear-gradient":0,"radial-gradient":0};
  const layerIdPrefixes={pattern:"-pattern-","linear-gradient":"-gradient-","radial-gradient":"-gradient-"};
  for (const recipe of recipes) {
    if (!recipe || typeof recipe !== "object") {
      errors.push("invalid recipe record");
      continue;
    }
    const allowedRecipeKeys=new Set(["id","name","category","pageColor","backgroundComposition","isBackgroundOnly"]);
    for(const key of Object.keys(recipe)) if(!allowedRecipeKeys.has(key)) errors.push((recipe.id??"<unknown>")+": unexpected recipe field "+key);
    const composition=recipe.backgroundComposition;
    if(composition&&typeof composition==="object"){
      for(const key of Object.keys(composition)) if(!["version","layers"].includes(key)) errors.push((recipe.id??"<unknown>")+": unexpected composition field "+key);
    }
    const idMatch=typeof recipe.id==="string"?recipe.id.match(/^([A-Z0-9]+)-([0-9]{3})$/):null;
    if (!idMatch||recipeIds.has(recipe.id)) errors.push("duplicate/invalid recipe ID: "+recipe.id);
    recipeIds.add(recipe.id);
    const prefix=idMatch?.[1];
    if (prefix) {
      seenPrefixes.add(prefix);
      const expectedNumber=(nextNumberByPrefix.get(prefix)??0)+1;
      if (Number(idMatch[2])!==expectedNumber) errors.push(recipe.id+": expected sequential number "+String(expectedNumber).padStart(3,"0"));
      nextNumberByPrefix.set(prefix,expectedNumber);
      if (!CATEGORY_LABELS[prefix]) errors.push(recipe.id+": unknown category");
      if (recipe.category!=="background-"+prefix.toLowerCase()) errors.push(recipe.id+": category does not match recipe ID");
    }
    const normalizedName=typeof recipe.name==="string"
      ? recipe.name.normalize("NFKC").replace(/\s+/g," ").trim().toLowerCase()
      : "";
    if (!normalizedName||names.has(normalizedName)) errors.push("duplicate/empty normalized name: "+recipe.name);
    names.add(normalizedName);
    if (!/^#[0-9a-f]{6}$/i.test(recipe.pageColor)) errors.push(recipe.id+": invalid base HEX");
    if (recipe.isBackgroundOnly!==true) errors.push(recipe.id+": isBackgroundOnly must be true");
    if (recipe.backgroundComposition?.version!==1) errors.push(recipe.id+": unsupported composition version");
    const layers=Array.isArray(recipe.backgroundComposition?.layers)?recipe.backgroundComposition.layers:[];
    if (!Array.isArray(recipe.backgroundComposition?.layers)||layers.length===0) errors.push(recipe.id+": composition must contain at least one layer");
    for (const layer of layers) {
      if (!layer || typeof layer!=="object") {
        errors.push(recipe.id+": invalid layer record");
        continue;
      }
      const allowedLayerKeys=layer.kind==="pattern"
        ? new Set(["id","kind","patternId","color","opacity","scale","angle","positionX","positionY","blendMode","enabled"])
        : new Set(["id","kind","color","opacity","scale","angle","positionX","positionY","blendMode","enabled"]);
      for(const key of Object.keys(layer)) if(!allowedLayerKeys.has(key)) errors.push(recipe.id+": unexpected layer field "+key);
      const layerId=typeof layer.id==="string"?layer.id:"";
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(layerId)||layerIds.has(layerId)) errors.push(recipe.id+": duplicate/invalid layer ID "+layer.id);
      if (typeof recipe.id==="string"&&!layerId.startsWith(recipe.id+"-")) errors.push(recipe.id+"/"+layerId+": layer ID belongs to another recipe");
      layerIds.add(layerId);
      if (!Object.hasOwn(kinds,layer.kind)) errors.push(recipe.id+"/"+layerId+": unsupported kind");
      else {
        kinds[layer.kind]++;
        if (!layerId.startsWith(recipe.id+layerIdPrefixes[layer.kind])) errors.push(recipe.id+"/"+layerId+": layer ID prefix does not match kind");
      }
      if (layer.kind==="pattern"?!patternIds.has(layer.patternId):Object.hasOwn(layer,"patternId")) errors.push(recipe.id+"/"+layerId+": patternId mismatch");
      if (!/^#[0-9a-f]{6}$/i.test(layer.color)) errors.push(recipe.id+"/"+layerId+": invalid HEX");
      for (const [field,min,max] of [["opacity",0,100],["scale",0.2,5],["angle",0,360],["positionX",0,100],["positionY",0,100]]) {
        if (!Number.isFinite(layer[field])||layer[field]<min||layer[field]>max) errors.push(recipe.id+"/"+layerId+": "+field+" out of range");
      }
      if (layer.kind!=="linear-gradient"&&layer.angle!==0) errors.push(recipe.id+"/"+layerId+": unused angle must be 0");
      if (!BLEND_MODES.has(layer.blendMode)) errors.push(recipe.id+"/"+layerId+": invalid blendMode");
      if (typeof layer.enabled!=="boolean") errors.push(recipe.id+"/"+layerId+": enabled must be boolean");
    }
  }
  const layerCount=recipes.reduce((sum,recipe)=>sum+(Array.isArray(recipe?.backgroundComposition?.layers)?recipe.backgroundComposition.layers.length:0),0);
  if (recipes.length!==EXPECTED_RECIPE_COUNT) errors.push("expected 695 recipes, got "+recipes.length);
  if (seenPrefixes.size!==Object.keys(CATEGORY_LABELS).length) errors.push("expected "+Object.keys(CATEGORY_LABELS).length+" categories, got "+seenPrefixes.size);
  if (layerCount!==EXPECTED_LAYER_COUNT) errors.push("expected 2465 layers, got "+layerCount);
  for (const [kind,expected] of Object.entries(EXPECTED_LAYER_KINDS)) if (kinds[kind]!==expected) errors.push("unexpected "+kind+" count: "+kinds[kind]);
  if (errors.length) throw new Error(errors.slice(0,30).join("\n")+(errors.length>30?"\n... and "+(errors.length-30)+" more":""));
  return {recipes:recipes.length,layers:layerCount,kinds};
}
export async function loadCatalogSources(root=ROOT) {
  const recipes=[], perFile=[];
  for (let index=0;index<SOURCE_FILES.length;index++) {
    const file=SOURCE_FILES[index], parsed=parseRecipeFile(await readFile(join(root,file),"utf8"),file);
    if (parsed.length!==EXPECTED_PER_FILE[index]) throw new Error(file+": expected "+EXPECTED_PER_FILE[index]+", got "+parsed.length);
    perFile.push(parsed.length); recipes.push(...parsed);
  }
  const registry=await readFile(join(root,"src/backgroundPatterns.ts"),"utf8");
  const patternIds=new Set([...registry.matchAll(/\{id:"([^"]+)"/g)].map(match=>match[1]));
  if (patternIds.size!==46) throw new Error("Expected 46 pattern IDs, got "+patternIds.size);
  const summary=validateCatalog(recipes,patternIds);
  return {recipes,patternIds,perFile,summary};
}

function categoriesFor(recipes) {
  return [...new Map(recipes.map(recipe=>{const prefix=recipe.id.split("-")[0];return [recipe.category,{id:recipe.category,name:CATEGORY_LABELS[prefix]}];})).values()];
}
export function renderBatchModule(recipes,batchNumber) {
  const suffix=String(batchNumber).padStart(3,"0");
  return "// Generated by scripts/generate-background-catalog.mjs. Do not edit manually.\n"+
    "import type { ThemeEntry } from \"../settings\";\n\n"+
    "export const BACKGROUND_CATALOG_BATCH_"+suffix+" = "+JSON.stringify(recipes,null,2)+" as unknown as ThemeEntry[];\n\n"+
    "export const BACKGROUND_CATALOG_BATCH_"+suffix+"_CATEGORIES = "+JSON.stringify(categoriesFor(recipes),null,2)+";\n";
}
export function renderGenerationMetadata(meta) {
  return JSON.stringify(meta,null,2)+"\n";
}
export function renderCatalogIndex(batchFiles,importedCount) {
  const imports=batchFiles.map((file,index)=>{const s=String(index+1).padStart(3,"0");return "import { BACKGROUND_CATALOG_BATCH_"+s+", BACKGROUND_CATALOG_BATCH_"+s+"_CATEGORIES } from \"./"+file.replace(/\.ts$/,"")+"\";";}).join("\n");
  const batches=batchFiles.map((_,index)=>"  ...BACKGROUND_CATALOG_BATCH_"+String(index+1).padStart(3,"0")).join(",\n");
  const categories=batchFiles.map((_,index)=>"  ...BACKGROUND_CATALOG_BATCH_"+String(index+1).padStart(3,"0")+"_CATEGORIES").join(",\n");
  return "// Generated by scripts/generate-background-catalog.mjs. Do not edit manually.\n"+
    "import type { ThemeEntry, ThemeCategory } from \"../settings\";\n"+imports+"\n\n"+
    "export const BUILT_IN_BACKGROUND_CATALOG: ThemeEntry[] = [\n"+batches+"\n];\n\n"+
    "export const BUILT_IN_BACKGROUND_CATEGORIES: ThemeCategory[] = [\n  ...new Map([\n"+categories+"\n  ].map(category=>[category.id,category])).values()\n];\n\n"+
    "export const BUILT_IN_BACKGROUND_CATALOG_COUNT = "+importedCount+";\n";
}
async function syncDirectory(dir) {
  // Directory fsync is available on POSIX filesystems. Node/Windows does not
  // expose a portable directory FlushFileBuffers equivalent; do not pretend
  // that a successful file sync proves directory-entry durability there.
  if(process.platform==="win32") return false;
  const handle=await open(dir,"r");
  try { await handle.sync(); }
  finally { await handle.close(); }
  return true;
}
async function writeDurableFile(path,content) {
  let handle;
  try {
    handle=await open(path,"wx",0o600);
    await handle.writeFile(content);
    await handle.sync();
    await handle.close();
    handle=undefined;
  } catch(error) {
    if(handle) {
      try { await handle.close(); }
      catch(closeError) {
        throw new AggregateError([error,closeError],"Durable file write failed and its descriptor could not be closed; artifact preserved");
      }
    }
    // Preserve an uncertain partial artifact. Deleting by pathname after an
    // I/O failure could remove a replacement created by another process.
    throw error;
  }
}
async function writeAtomically(target,content,options={}) {
  const temporary=target+".tmp", expectedDigest=sha256(content);
  let handle, temporaryIdentity;
  try {
    handle=await open(temporary,"wx",0o600);
    await handle.writeFile(content,{encoding:"utf8"});
    await handle.sync();
    temporaryIdentity=await handle.stat();
    await handle.close();
    handle=undefined;
    if(options.afterTempClosed) await options.afterTempClosed(temporary);
    const current=await lstat(temporary);
    if(!current.isFile()||current.isSymbolicLink()||
      current.dev!==temporaryIdentity.dev||current.ino!==temporaryIdentity.ino||
      await hashFile(temporary)!==expectedDigest) {
      throw new Error("Atomic journal temporary changed before publication; preserving the replacement");
    }
    await rename(temporary,target);
    await syncDirectory(dirname(target));
  } catch(error) {
    if(handle) {
      try { await handle.close(); }
      catch(closeError) {
        throw new AggregateError([error,closeError],"Atomic journal write failed; temporary artifact preserved because descriptor close was not confirmed");
      }
    }
    // Never unlink an uncertain pathname here. A failed operation may have
    // left a foreign replacement at that name; preserve it for inspection.
    throw error;
  }
}

const TRANSACTION_JOURNAL = ".backgroundCatalog.transaction.json";

const GENERATION_LOCK = ".backgroundCatalog.generation.lock";
export async function withGenerationLock(root, operation) {
  const dir=join(root,"src/generated");
  await mkdir(dir,{recursive:true});
  const lockPath=join(dir,GENERATION_LOCK);
  let handle;
  try { handle=await open(lockPath,"wx",0o600); }
  catch(error) {
    if(error?.code==="EEXIST") {
      let owner="owner metadata unavailable";
      try { owner=(await readRegularFile(lockPath,"Generation lock")).toString("utf8"); }
      catch { owner="owner metadata unavailable or non-regular"; }
      throw new Error("Background catalog generation is already locked ("+owner.trim()+"). Confirm no generator is running before manually removing "+GENERATION_LOCK);
    }
    throw error;
  }
  let lockIdentity, operationError, result;
  try {
    lockIdentity=await handle.stat();
    await handle.writeFile(JSON.stringify({version:1,pid:process.pid,startedAt:new Date().toISOString()})+"\n");
    await handle.sync();
    result=await operation();
  } catch(error) {
    operationError=error;
  }
  const cleanupErrors=[];
  let lockClosed=false;
  try { await handle.close(); lockClosed=true; }
  catch(error) { cleanupErrors.push(error); }
  // If close failed, the process may still hold the lock descriptor. Preserve
  // the path rather than allowing another generator to enter concurrently.
  if(lockClosed) {
    try {
      const current=await lstat(lockPath);
    if(!lockIdentity||!current.isFile()||current.isSymbolicLink()||
      current.dev!==lockIdentity.dev||current.ino!==lockIdentity.ino) {
      cleanupErrors.push(new Error("Generation lock ownership changed; refusing to remove replacement lock"));
    } else await rm(lockPath,{force:true});
    } catch(error) {
      if(error?.code!=="ENOENT") cleanupErrors.push(error);
    }
  }
  if(cleanupErrors.length) {
    if(operationError) throw new AggregateError([operationError,...cleanupErrors],"Generation operation failed and lock cleanup was incomplete");
    throw new AggregateError(cleanupErrors,"Generation lock cleanup failed");
  }
  if(operationError) throw operationError;
  return result;
}
function sha256(value) { return createHash("sha256").update(value).digest("hex"); }
async function readRegularFile(path,label="Transaction file") {
  const pathInfo=await lstat(path);
  if(!pathInfo.isFile()||pathInfo.isSymbolicLink()) throw new Error(label+" is not a regular file");
  // O_NOFOLLOW closes the lstat/open symlink-swap window on platforms that
  // expose it. Windows does not provide this POSIX flag; identity checks remain
  // useful there but cannot claim equivalent protection from hostile writers.
  const flags=fsConstants.O_RDONLY|(fsConstants.O_NOFOLLOW??0);
  const handle=await open(path,flags);
  try {
    const openedInfo=await handle.stat();
    if(!openedInfo.isFile()||openedInfo.dev!==pathInfo.dev||openedInfo.ino!==pathInfo.ino) {
      throw new Error(label+" changed while opening; refusing to read");
    }
    return await handle.readFile();
  } finally { await handle.close(); }
}
async function hashFile(path) { return sha256(await readRegularFile(path)); }

const TRANSACTION_PREFIX = ".backgroundCatalog-txn-";
const GENERATED_TARGETS = new Set(["backgroundCatalog.meta.json","backgroundCatalog.ts"]);
function isGeneratedTarget(name) {
  return GENERATED_TARGETS.has(name) || /^backgroundCatalog\.batch-\d{3}\.ts$/.test(name);
}
function isTransactionArtifact(name) {
  return name.startsWith(TRANSACTION_PREFIX) ||
    name === TRANSACTION_JOURNAL + ".tmp" ||
    name.startsWith(TRANSACTION_JOURNAL + ".tmp-") ||
    /^\.backgroundCatalog-txn-[0-9a-f-]{36}-backgroundCatalog\.(batch-\d{3}\.ts|meta\.json|ts)\.bak\.restore$/.test(name) ||
    /^backgroundCatalog\.batch-\d{3}\.ts\.restore-/.test(name) ||
    /^backgroundCatalog\.(meta\.json|ts)\.restore-/.test(name);
}
async function cleanupTransactionArtifacts(dir, journal) {
  // A journal owns only the staging and backup paths named in its entries.
  // Never sweep every filename matching the transaction prefix: an unrelated
  // orphan may be the only remaining recovery copy from another interrupted run.
  const ownedNames=new Set(journal.entries.flatMap(entry=>[entry.staged,entry.backup,entry.backup+".restore"]));
  for(const name of ownedNames) {
    const path=join(dir,name);
    let info;
    try { info=await lstat(path); }
    catch(error) {
      if(error?.code==="ENOENT") continue;
      throw error;
    }
    if(!info.isFile()||info.isSymbolicLink()) {
      throw new Error("Refusing to remove non-regular transaction artifact: "+name);
    }
    if(journal.version===2) {
      const entry=journal.entries.find(item=>item.staged===name||item.backup===name||item.backup+".restore"===name);
      const expected=entry?(entry.staged===name?entry.stagedSha256:entry.backupSha256):null;
      if(!expected||await hashFile(path)!==expected) {
        throw new Error("Refusing to remove transaction artifact with an unexpected digest: "+name);
      }
    } else {
      throw new Error("Refusing to clean legacy transaction artifacts without integrity hashes: "+name);
    }
    await rm(path);
  }
  await syncDirectory(dir);
}
async function removeRecognizedJournalTemp(dir,journalPath,journal) {
  const tempPath=journalPath+".tmp";
  let info;
  try { info=await lstat(tempPath); }
  catch(error) {
    if(error?.code==="ENOENT") return false;
    throw error;
  }
  if(!info.isFile()||info.isSymbolicLink()) {
    throw new Error("Interrupted journal temporary is not a regular file; preserving recovery data");
  }
  const raw=(await readRegularFile(tempPath,"Interrupted journal temporary")).toString("utf8");
  const allowedStates=journal.state==="prepared"?["committed","rolledback"]:
    journal.state==="rolledback"?["rolledback"]:["committed"];
  const recognized=allowedStates.some(state=>
    raw===JSON.stringify({...journal,state},null,2)+"\n"
  );
  if(!recognized) {
    throw new Error("Interrupted journal temporary does not match a valid next transaction state; preserving recovery data");
  }
  await rm(tempPath);
  await syncDirectory(dir);
  return true;
}
export async function recoverInterruptedGeneration(root=ROOT, options={}) {
  if(!options.lockHeld) return withGenerationLock(root,()=>recoverInterruptedGeneration(root,{...options,lockHeld:true}));
  const dir=join(root,"src/generated"), journalPath=join(dir,TRANSACTION_JOURNAL);
  let raw, journalInfo;
  try { journalInfo=await lstat(journalPath); }
  catch(error) {
    if(error?.code!=="ENOENT") throw error;
    const orphaned=(await readdir(dir)).filter(isTransactionArtifact);
    if(orphaned.length) throw new Error("Transaction artifacts exist without a journal; refusing to delete possible recovery data: "+orphaned.join(", "));
    return false;
  }
  if(!journalInfo.isFile()||journalInfo.isSymbolicLink()) {
    throw new Error("Generation transaction journal is not a regular file; refusing recovery");
  }
  raw=(await readRegularFile(journalPath,"Generation transaction journal")).toString("utf8");
  let journal;
  try { journal=JSON.parse(raw); }
  catch { throw new Error("Generation transaction journal is corrupt; refusing to modify generated files"); }
  if(!journal||![1,2].includes(journal.version)||!["prepared","committed","rolledback"].includes(journal.state)||
    !Array.isArray(journal.entries)||journal.entries.length!==3||
    Object.keys(journal).sort().join("|")!=="entries|state|version") {
    throw new Error("Generation transaction journal has an unsupported structure");
  }
  // Journal v1 has no content digests. It cannot distinguish an interrupted
  // transaction write from a non-cooperating external writer. Automatic
  // rollback/cleanup would therefore risk overwriting or deleting user data.
  // Preserve the journal and all artifacts for explicit manual recovery.
  if(journal.version===1) {
    throw new Error("Legacy Journal v1 lacks integrity hashes; automatic recovery is unsafe and all recovery data has been preserved for manual recovery");
  }
  const targets=journal.entries.map(entry=>entry?.target);
  if(new Set(targets).size!==3||!targets.includes("backgroundCatalog.meta.json")||
    !targets.includes("backgroundCatalog.ts")||targets.filter(name=>typeof name==="string"&&/^backgroundCatalog\.batch-\d{3}\.ts$/.test(name)).length!==1) {
    throw new Error("Generation transaction journal must contain one shard, metadata and index exactly once");
  }
  const stagedNames=new Set(), backupNames=new Set(), tokens=new Set();
  for(const entry of journal.entries) {
    const stagedMatch=typeof entry?.staged==="string"?entry.staged.match(/^\.backgroundCatalog-txn-([0-9a-f-]{36})-[A-Za-z0-9.-]+\.new$/):null;
    const backupMatch=typeof entry?.backup==="string"?entry.backup.match(/^\.backgroundCatalog-txn-([0-9a-f-]{36})-[A-Za-z0-9.-]+\.bak$/):null;
    const keys=journal.version===2
      ? ["target","staged","backup","existed","stagedSha256","backupSha256"]
      : ["target","staged","backup","existed"];
    if(!entry||Object.keys(entry).sort().join("|")!==keys.sort().join("|")||
      !isGeneratedTarget(entry.target)||typeof entry.existed!=="boolean"||
      !stagedMatch||!entry.staged.endsWith("-"+entry.target+".new")||
      !backupMatch||!entry.backup.endsWith("-"+entry.target+".bak")||
      stagedNames.has(entry.staged)||backupNames.has(entry.backup)||
      (journal.version===2&&(!/^[a-f0-9]{64}$/.test(entry.stagedSha256)||
        (entry.existed?!/^[a-f0-9]{64}$/.test(entry.backupSha256):entry.backupSha256!==null)))) {
      throw new Error("Generation transaction journal contains an unsafe entry");
    }
    tokens.add(stagedMatch[1]);
    if(stagedMatch[1]!==backupMatch[1]) throw new Error("Generation transaction journal mixes transaction identifiers");
    stagedNames.add(entry.staged);
    backupNames.add(entry.backup);
  }
  if(tokens.size!==1) throw new Error("Generation transaction journal mixes transaction identifiers");
  await removeRecognizedJournalTemp(dir,journalPath,journal);
  if(journal.state==="prepared") {
    // Verify every backup before touching any target, preventing partial rollback.
    // Validate the complete backup set before the first target is touched.
    // Journal v1 has no digests, but every required backup must still exist as
    // a regular file. Journal v2 additionally verifies its SHA-256 digest.
    for(const entry of journal.entries) {
      if(!entry.existed) continue;
      const backupPath=join(dir,entry.backup);
      let backupInfo;
      try { backupInfo=await lstat(backupPath); }
      catch { throw new Error("Generation rollback backup is missing for "+entry.target+"; refusing partial restore"); }
      if(!backupInfo.isFile()||backupInfo.isSymbolicLink()) {
        throw new Error("Generation rollback backup is not a regular file for "+entry.target+"; refusing partial restore");
      }
      if(journal.version===2&&await hashFile(backupPath)!==entry.backupSha256) {
        throw new Error("Generation rollback backup is corrupt for "+entry.target+"; refusing partial restore");
      }
    }
    // A prepared v2 journal can only legitimately leave a target in one of
    // three states: original backup bytes, staged bytes, or absent when the
    // target did not previously exist. Any other content is an external write.
    // Preflight every target before restoring any of them so recovery never
    // overwrites a third-party change or performs a partial rollback.
    if(journal.version===2) {
      for(const entry of journal.entries) {
        const target=join(dir,entry.target);
        let targetInfo;
        try { targetInfo=await lstat(target); }
        catch(error) {
          if(error?.code==="ENOENT") continue;
          throw error;
        }
        if(!targetInfo.isFile()||targetInfo.isSymbolicLink()) {
          throw new Error("Prepared catalog target is not a regular file; refusing external overwrite: "+entry.target);
        }
        const targetDigest=await hashFile(target);
        if(targetDigest!==entry.stagedSha256&&(!entry.existed||targetDigest!==entry.backupSha256)) {
          throw new Error("Prepared catalog target was modified outside this transaction; preserving recovery data: "+entry.target);
        }
      }
    }
    for(const entry of [...journal.entries].reverse()) {
      const target=join(dir,entry.target), backup=join(dir,entry.backup);
      if(entry.existed) {
        if(journal.version===2) {
          try {
            if(await hashFile(target)===entry.backupSha256) continue;
          } catch(error) {
            if(error?.code!=="ENOENT") throw error;
          }
        }
        const restore=backup+".restore";
        const backupBytes=await readRegularFile(backup,"Generation rollback backup for "+entry.target);
        if(sha256(backupBytes)!==entry.backupSha256) throw new Error("Generation rollback backup changed during restore for "+entry.target);
        try {
          const restoreInfo=await lstat(restore);
          if(!restoreInfo.isFile()||restoreInfo.isSymbolicLink()||await hashFile(restore)!==entry.backupSha256) {
            throw new Error("Generation restore staging file is unsafe or corrupt for "+entry.target);
          }
        } catch(error) {
          if(error?.code!=="ENOENT") throw error;
          await writeDurableFile(restore,backupBytes);
          if(options.afterRestoreStaged) await options.afterRestoreStaged(entry.target,restore);
        }
        await rename(restore,target);
        await syncDirectory(dir);
      } else {
        if(journal.version===2) {
          try {
            if(await hashFile(target)!==entry.stagedSha256) {
              throw new Error("Prepared catalog target changed during rollback: "+entry.target);
            }
          } catch(error) {
            if(error?.code==="ENOENT") continue;
            throw error;
          }
        }
        await rm(target,{force:true});
        await syncDirectory(dir);
      }
    }
    // Persist the completed rollback before deleting any recovery material.
    // If cleanup is interrupted, the next run can validate the restored targets
    // and continue cleanup without requiring backups that may already be gone.
    for(const entry of journal.entries) {
      const targetPath=join(dir,entry.target);
      if(entry.existed) {
        if(await hashFile(targetPath)!==entry.backupSha256) {
          throw new Error("Rolled-back catalog target does not match its backup: "+entry.target);
        }
      } else {
        try {
          await lstat(targetPath);
          throw new Error("Rolled-back catalog target should be absent: "+entry.target);
        } catch(error) {
          if(error?.code!=="ENOENT") throw error;
        }
      }
    }
    journal.state="rolledback";
    await writeAtomically(journalPath,JSON.stringify(journal,null,2)+"\n");
    if(options.afterRollbackMarked) await options.afterRollbackMarked();
  } else if(journal.state==="rolledback") {
    for(const entry of journal.entries) {
      const targetPath=join(dir,entry.target);
      if(entry.existed) {
        if(await hashFile(targetPath)!==entry.backupSha256) {
          throw new Error("Rolled-back catalog target does not match its backup: "+entry.target);
        }
      } else {
        try {
          await lstat(targetPath);
          throw new Error("Rolled-back catalog target should be absent: "+entry.target);
        } catch(error) {
          if(error?.code!=="ENOENT") throw error;
        }
      }
    }
  } else if(journal.state==="committed") {
    for(const entry of journal.entries) {
      const targetPath=join(dir,entry.target);
      let targetInfo;
      try { targetInfo=await lstat(targetPath); }
      catch { throw new Error("Committed catalog target is missing: "+entry.target+"; refusing cleanup"); }
      if(!targetInfo.isFile()||targetInfo.isSymbolicLink()) {
        throw new Error("Committed catalog target is not a regular file: "+entry.target+"; refusing cleanup");
      }
      if(journal.version===2&&await hashFile(targetPath)!==entry.stagedSha256) {
        throw new Error("Committed catalog transaction has a mismatched target: "+entry.target+"; refusing cleanup");
      }
    }
  }
  await cleanupTransactionArtifacts(dir,journal);
  await rm(journalPath,{force:true});
  await syncDirectory(dir);
  return true;
}
export async function commitGeneratedFiles(root, outputs, options={}) {
  if(!options.lockHeld) return withGenerationLock(root,()=>commitGeneratedFiles(root,outputs,{...options,lockHeld:true}));
  const dir=join(root,"src/generated");
  await mkdir(dir,{recursive:true});
  await recoverInterruptedGeneration(root,{lockHeld:true});
  const names=Object.keys(outputs);
  if(names.length!==3||new Set(names).size!==3||names.some(name=>!isGeneratedTarget(name))||
    !names.includes("backgroundCatalog.meta.json")||!names.includes("backgroundCatalog.ts")||
    names.filter(name=>/^backgroundCatalog\.batch-\d{3}\.ts$/.test(name)).length!==1||
    names.some(name=>typeof outputs[name]!=="string")) {
    throw new Error("A catalog transaction must replace exactly one shard, metadata and index with UTF-8 strings");
  }
  const token=randomUUID(), entries=[], preparedArtifacts=[];
  try {
    for(const target of names) {
      const staged=TRANSACTION_PREFIX+token+"-"+target+".new";
      const backup=TRANSACTION_PREFIX+token+"-"+target+".bak";
      const targetPath=join(dir,target), stagedPath=join(dir,staged), backupPath=join(dir,backup);
      let existed=true, backupSha256=null, targetInfo;
      try { targetInfo=await lstat(targetPath); }
      catch(error) {
        if(error?.code==="ENOENT") existed=false;
        else throw error;
      }
      if(existed) {
        if(!targetInfo.isFile()||targetInfo.isSymbolicLink()) {
          throw new Error("Refusing to replace non-regular generated target: "+target);
        }
        // A failure while copying an existing target is never equivalent to
        // an initially absent target. Propagate it and leave targets untouched.
        const originalBytes=await readRegularFile(targetPath,"Generated target "+target);
        await writeDurableFile(backupPath,originalBytes);
        backupSha256=sha256(originalBytes);
        preparedArtifacts.push({path:backupPath,sha256:backupSha256});
      }
      await writeDurableFile(stagedPath,outputs[target]);
      preparedArtifacts.push({path:stagedPath,sha256:sha256(outputs[target])});
      entries.push({target,staged,backup,existed,stagedSha256:sha256(outputs[target]),backupSha256});
      if(options.afterBackup) await options.afterBackup(entries.length-1,target);
    }
    // Persist staged and backup directory entries before publishing a journal
    // that makes those files authoritative recovery material.
    await syncDirectory(dir);
    // Revalidate the complete target set after backups are prepared and before
    // writing the journal. This prevents a concurrent external change during
    // backup preparation from being silently overwritten by the transaction.
    for(const entry of entries) {
      const targetPath=join(dir,entry.target);
      let targetInfo;
      try { targetInfo=await lstat(targetPath); }
      catch(error) {
        if(error?.code==="ENOENT"&&!entry.existed) continue;
        throw new Error("Generated target changed during transaction preparation: "+entry.target);
      }
      if(!entry.existed||!targetInfo.isFile()||targetInfo.isSymbolicLink()||
        await hashFile(targetPath)!==entry.backupSha256) {
        throw new Error("Generated target changed during transaction preparation: "+entry.target);
      }
    }
  } catch(error) {
    const cleanupErrors=[];
    for(const artifact of preparedArtifacts) {
      try {
        const info=await lstat(artifact.path);
        if(!info.isFile()||info.isSymbolicLink()||await hashFile(artifact.path)!==artifact.sha256) {
          cleanupErrors.push("refusing to remove changed transaction artifact: "+artifact.path);
          continue;
        }
        await rm(artifact.path);
      } catch(cleanupError) {
        if(cleanupError?.code!=="ENOENT") cleanupErrors.push(String(cleanupError));
      }
    }
    if(cleanupErrors.length) {
      throw new Error("Catalog transaction preparation failed; temporary artifact cleanup was incomplete: "+
        cleanupErrors.join("; ")+"; original error: "+String(error));
    }
    throw error;
  }
  const journal={version:2,state:"prepared",entries}, journalPath=join(dir,TRANSACTION_JOURNAL);
  const journalTempPath=journalPath+".tmp";
  let journalHandle, journalTempIdentity;
  const journalBytes=JSON.stringify(journal,null,2)+"\n";
  const journalDigest=sha256(journalBytes);
  try {
    journalHandle=await open(journalTempPath,"wx",0o600);
    await journalHandle.writeFile(journalBytes,{encoding:"utf8"});
    await journalHandle.sync();
    journalTempIdentity=await journalHandle.stat();
    await journalHandle.close();
    journalHandle=undefined;
    if(options.afterJournalTempClosed) await options.afterJournalTempClosed(journalTempPath);
    const currentJournalTemp=await lstat(journalTempPath);
    if(!currentJournalTemp.isFile()||currentJournalTemp.isSymbolicLink()||
      currentJournalTemp.dev!==journalTempIdentity.dev||currentJournalTemp.ino!==journalTempIdentity.ino||
      await hashFile(journalTempPath)!==journalDigest) {
      throw new Error("Initial transaction journal temporary changed before publication; preserving the replacement");
    }
    await rename(journalTempPath,journalPath);
    await syncDirectory(dir);
  } catch(error) {
    const cleanupErrors=[];
    if(journalHandle) {
      try { await journalHandle.close(); }
      catch(closeError) { cleanupErrors.push(String(closeError)); }
    }
    let journalPathExists=false, journalPathStateKnown=false;
    try {
      await lstat(journalPath);
      journalPathExists=true;
      journalPathStateKnown=true;
    } catch(stateError) {
      if(stateError?.code==="ENOENT") journalPathStateKnown=true;
      else cleanupErrors.push("could not determine journal publication state: "+String(stateError));
    }
    if(journalPathStateKnown&&!journalPathExists) {
      // Preserve the journal temp path after any uncertain publication error.
      // It may have been replaced by an external writer after our descriptor closed.
      for(const artifact of preparedArtifacts) {
        try {
          const info=await lstat(artifact.path);
          if(!info.isFile()||info.isSymbolicLink()||await hashFile(artifact.path)!==artifact.sha256) {
            cleanupErrors.push("refusing to remove changed transaction artifact: "+artifact.path);
            continue;
          }
          await rm(artifact.path);
        } catch(cleanupError) {
          if(cleanupError?.code!=="ENOENT") cleanupErrors.push(String(cleanupError));
        }
      }
    }
    if(journalPathExists) {
      throw new Error("Catalog journal publication failed; journal path already exists, recovery artifacts were preserved: "+String(error));
    }
    if(!journalPathStateKnown) {
      throw new Error("Catalog journal publication failed; journal state is unknown, recovery artifacts were preserved: "+
        cleanupErrors.join("; ")+"; original error: "+String(error));
    }
    if(cleanupErrors.length) {
      throw new Error("Catalog journal preparation failed; cleanup was incomplete: "+
        cleanupErrors.join("; ")+"; original error: "+String(error));
    }
    throw error;
  }
  try {
    if(options.afterJournalPublished) await options.afterJournalPublished();
    for(let index=0;index<entries.length;index++) {
      const entry=entries[index], targetPath=join(dir,entry.target);
      if(await hashFile(join(dir,entry.staged))!==entry.stagedSha256) throw new Error("Staged generated file is missing or corrupt: "+entry.target);
      let targetInfo;
      try { targetInfo=await lstat(targetPath); }
      catch(error) {
        if(error?.code!=="ENOENT") throw error;
      }
      if(entry.existed) {
        if(!targetInfo||!targetInfo.isFile()||targetInfo.isSymbolicLink()||
          await hashFile(targetPath)!==entry.backupSha256) {
          throw new Error("Generated target changed after journal publication: "+entry.target);
        }
      } else if(targetInfo) {
        throw new Error("Generated target appeared after journal publication: "+entry.target);
      }
      await rename(join(dir,entry.staged),targetPath);
      await syncDirectory(dir);
      if(options.afterReplace) await options.afterReplace(index,entry.target);
    }
    for(const entry of entries) {
      if(await hashFile(join(dir,entry.target))!==entry.stagedSha256) {
        throw new Error("Generated target changed before transaction commit: "+entry.target);
      }
    }
    journal.state="committed";
    await writeAtomically(journalPath,JSON.stringify(journal,null,2)+"\n",{
      afterTempClosed:options.afterCommitJournalTempClosed
    });
  } catch(error) {
    try { await recoverInterruptedGeneration(root,{lockHeld:true}); }
    catch(rollbackError) { throw new Error("Catalog transaction failed and rollback is incomplete: "+String(rollbackError)+"; original error: "+String(error)); }
    throw error;
  }
  await recoverInterruptedGeneration(root,{lockHeld:true});
}

export function parseGenerationMetadata(raw, batchSize, recipeCount = EXPECTED_RECIPE_COUNT) {
  let meta;
  try { meta = JSON.parse(raw); }
  catch { throw new Error("backgroundCatalog.meta.json contains invalid JSON; refusing to reset generation state"); }
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) throw new Error("Invalid backgroundCatalog.meta.json object");
  const allowedKeys = new Set(["sourceVersion", "batchSize", "importedCount", "batchFiles"]);
  for (const key of Object.keys(meta)) if (!allowedKeys.has(key)) throw new Error("Unexpected metadata field: " + key);
  if (meta.sourceVersion !== "2026-12-28") throw new Error("Unsupported catalog sourceVersion");
  if (![100, 200].includes(meta.batchSize) || meta.batchSize !== batchSize) throw new Error("Batch size cannot change after first batch");
  if (!Number.isInteger(meta.importedCount) || meta.importedCount < 0 || meta.importedCount > recipeCount) throw new Error("Invalid metadata importedCount");
  if (!Array.isArray(meta.batchFiles)) throw new Error("Invalid metadata batchFiles");
  const expectedFiles = [];
  for (let start = 0, batch = 1; start < meta.importedCount; start += batchSize, batch++) {
    expectedFiles.push("backgroundCatalog.batch-" + String(batch).padStart(3, "0") + ".ts");
  }
  if (JSON.stringify(meta.batchFiles) !== JSON.stringify(expectedFiles)) throw new Error("Metadata batchFiles are not continuous or do not match importedCount");
  const expectedCount = Math.min(meta.batchFiles.length * batchSize, recipeCount);
  if (meta.importedCount !== expectedCount) throw new Error("Metadata importedCount does not match completed batches");
  return meta;
}

async function readRegularGeneratedFile(path,label) {
  return (await readRegularFile(path,label)).toString("utf8");
}
export async function verifyPartialGenerated(root,recipes,meta,skipShardIndex=-1) {
  const parsed=parseGenerationMetadata(JSON.stringify(meta),meta.batchSize,recipes.length);
  const expectedFiles=parsed.batchFiles, dir=join(root,"src/generated");
  const persistedMeta=parseGenerationMetadata(await readRegularGeneratedFile(join(dir,"backgroundCatalog.meta.json"),"Catalog metadata"),parsed.batchSize,recipes.length);
  if(JSON.stringify(persistedMeta)!==JSON.stringify(parsed)) throw new Error("Generated catalog metadata is stale or does not match the requested batch state");
  for(let i=0;i<expectedFiles.length;i++) {
    if(i===skipShardIndex) continue;
    const expected=renderBatchModule(recipes.slice(i*parsed.batchSize,(i+1)*parsed.batchSize),i+1);
    if(await readRegularGeneratedFile(join(dir,expectedFiles[i]),expectedFiles[i])!==expected) throw new Error(expectedFiles[i]+" is missing or stale");
  }
  const actual=(await readdir(dir)).filter(file=>/^backgroundCatalog\.batch-\d{3}\.ts$/.test(file)).sort();
  if(JSON.stringify(actual)!==JSON.stringify([...expectedFiles].sort())) throw new Error("Unexpected or missing generated shard(s)");
  if(expectedFiles.length>0&&await readRegularGeneratedFile(join(dir,"backgroundCatalog.ts"),"Generated catalog index")!==renderCatalogIndex(expectedFiles,parsed.importedCount)) throw new Error("Generated index is stale");
}
async function verifyGenerated(root,recipes,meta) {
  const parsed=parseGenerationMetadata(JSON.stringify(meta),meta?.batchSize,recipes.length);
  if(parsed.importedCount!==recipes.length) throw new Error("Catalog is incomplete: expected "+recipes.length+" imported recipes");
  await verifyPartialGenerated(root,recipes,parsed);
}
async function main(args) {
  const {recipes,summary}=await loadCatalogSources();
  if(args.includes("--check")){
    const generatedDir=join(ROOT,"src/generated");
    const pending=(await readdir(generatedDir)).filter(name=>name===TRANSACTION_JOURNAL||name===GENERATION_LOCK||isTransactionArtifact(name));
    if(pending.length) throw new Error("Incomplete catalog transaction artifacts detected; rerun the generator to recover before --check");
    const meta=JSON.parse(await readRegularGeneratedFile(join(ROOT,"src/generated/backgroundCatalog.meta.json"),"Catalog metadata"));
    await verifyGenerated(ROOT,recipes,meta);
    process.stdout.write("Catalog check passed: "+summary.recipes+" source recipes, "+summary.layers+" layers; "+meta.importedCount+" embedded.\n");
    return;
  }
  return withGenerationLock(ROOT, async()=>{
  const bi=args.indexOf("--batch"), si=args.indexOf("--batch-size"), force=args.includes("--force");
  if(bi<0||!args[bi+1]) throw new Error("Use --batch N [--batch-size 100|200] or --check");
  const batch=Number(args[bi+1]), size=si>=0?Number(args[si+1]):100;
  if(!Number.isInteger(batch)||batch<1||![100,200].includes(size)) throw new Error("Invalid batch number/size");
  const dir=join(ROOT,"src/generated"); await mkdir(dir,{recursive:true});
  await recoverInterruptedGeneration(ROOT,{lockHeld:true});
  let meta;
  let rawMeta;
  try { rawMeta = await readRegularGeneratedFile(join(dir,"backgroundCatalog.meta.json"),"Catalog metadata"); }
  catch(error) {
    if (error?.code !== "ENOENT") throw error;
    meta = {sourceVersion:"2026-12-28",batchSize:size,importedCount:0,batchFiles:[]};
  }
  if (rawMeta !== undefined) meta = parseGenerationMetadata(rawMeta,size,recipes.length);
  await recoverInterruptedGeneration(ROOT,{lockHeld:true});
  const isAppend=batch===meta.batchFiles.length+1;
  const isRewrite=force&&batch>=1&&batch<=meta.batchFiles.length;
  if(!isAppend&&!isRewrite) throw new Error("Batches must be generated sequentially; --force may only rewrite an existing batch");
  const start=(batch-1)*size, selected=recipes.slice(start,start+size);
  if(!selected.length) throw new Error("No recipes remain");
  const file="backgroundCatalog.batch-"+String(batch).padStart(3,"0")+".ts";
  if(meta.batchFiles.length>0) await verifyPartialGenerated(ROOT,recipes,meta,isRewrite?batch-1:-1);
  try { await readFile(join(dir,file),"utf8"); if(!force) throw new Error(file+" already exists; use --force after reviewing diff"); }
  catch(error) { if(error?.code!=="ENOENT") throw error; }
  if(isAppend) meta={...meta,importedCount:start+selected.length,batchFiles:[...meta.batchFiles,file]};
  await commitGeneratedFiles(ROOT,{
    [file]:renderBatchModule(selected,batch),
    "backgroundCatalog.meta.json":renderGenerationMetadata(meta),
    "backgroundCatalog.ts":renderCatalogIndex(meta.batchFiles,meta.importedCount)
  },{lockHeld:true});
  await verifyPartialGenerated(ROOT,recipes,meta);
  process.stdout.write("Generated batch "+batch+": recipes "+(start+1)+"-"+(start+selected.length)+" of "+recipes.length+".\\n");
  });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  main(process.argv.slice(2)).catch(error=>{process.stderr.write("Background catalog generation failed: "+(error instanceof Error?error.message:String(error))+"\n");process.exitCode=1;});
}
