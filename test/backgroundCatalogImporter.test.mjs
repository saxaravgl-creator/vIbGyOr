import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {readFile, mkdir, mkdtemp, writeFile, readdir, rm, symlink} from "node:fs/promises";
import {tmpdir} from "node:os";
import {randomUUID, createHash} from "node:crypto";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import test from "node:test";
import ts from "typescript";
import {loadCatalogSources,parseRecipeFile,renderBatchModule,renderCatalogIndex,renderGenerationMetadata,parseGenerationMetadata,validateCatalog,verifyPartialGenerated,commitGeneratedFiles,recoverInterruptedGeneration,withGenerationLock} from "../scripts/generate-background-catalog.mjs";

const root=join(fileURLToPath(new URL(".",import.meta.url)),"..");
const loaded=await loadCatalogSources(root);

async function loadPaletteCatalogRuntime() {
    const source=await readFile(join(root,"src/paletteCatalog.ts"),"utf8");
    const replaced=source.replace(
        'import {isBackgroundPatternId} from "./backgroundPatterns";',
        "const isBackgroundPatternId = () => true;"
    );
    assert.notEqual(replaced,source,"paletteCatalog import adapter must be updated if its dependency changes");
    const compiled=ts.transpileModule(replaced,{
        compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}
    }).outputText;
    return import("data:text/javascript;base64,"+Buffer.from(compiled).toString("base64"));
}

function catalogDefaults() {
    const categories=[...new Map(loaded.recipes.map(recipe=>[
        recipe.category,{id:recipe.category,name:recipe.category}
    ])).values()];
    return {
        themes:loaded.recipes,
        archivedThemes:[],
        themeCategories:categories,
        removedThemeIds:[],
        removedCategoryIds:[]
    };
}

test("four source files contain exactly 695 unique recipes",()=>{
    assert.deepEqual(loaded.perFile,[174,174,174,173]);
    assert.equal(loaded.recipes.length,695);
    assert.equal(new Set(loaded.recipes.map(recipe=>recipe.id)).size,695);
    assert.equal(new Set(loaded.recipes.map(recipe=>recipe.name)).size,695);
});

test("source validation rejects Unicode-equivalent and case-insensitive duplicate names",()=>{
    const recipes=loaded.recipes.map(recipe=>({...recipe}));
    recipes[1].name="  "+recipes[0].name.normalize("NFD").toUpperCase()+"  ";
    assert.throws(
        ()=>validateCatalog(recipes,loaded.patternIds),
        /duplicate\/empty normalized name/
    );
});

test("recipe parser rejects duplicate base-color and layer-descriptor lines",()=>{
    const heading="### BRI-001 · Test recipe";
    const base="- **Основа:** #123456.";
    const layers="- **Слои для переноса (сверху вниз):** `BRI-001-pattern-1`: `pattern` / patternId `lined`, color #123456, opacity 10, scale 1, angle 0°, positionX 50, positionY 50, blendMode `normal`, enabled true";
    assert.throws(
        ()=>parseRecipeFile([heading,base,base,layers].join("\n")),
        /expected exactly one base-color line and one layer-descriptor line/
    );
    assert.throws(
        ()=>parseRecipeFile([heading,base,layers,layers].join("\n")),
        /expected exactly one base-color line and one layer-descriptor line/
    );
    assert.throws(
        ()=>parseRecipeFile([heading,"- **Основа:** red.",layers].join("\n")),
        /invalid base-color line/
    );
    assert.throws(
        ()=>parseRecipeFile([heading,base,"- **Основа:** red.",layers].join("\n")),
        /expected exactly one base-color line and one layer-descriptor line/
    );
});

test("recipe parser rejects malformed headings inside the recipe section",()=>{
    const valid="### BRI-001 · Test recipe";
    const malformed="### Broken recipe heading";
    const base="- **Основа:** #123456.";
    const layers="- **Слои для переноса (сверху вниз):** `BRI-001-pattern-1`: `pattern` / patternId `lined`, color #123456, opacity 10, scale 1, angle 0°, positionX 50, positionY 50, blendMode `normal`, enabled true";
    assert.throws(
        ()=>parseRecipeFile([valid,base,layers,malformed,valid,base,layers].join("\n")),
        /malformed heading before the end of recipe section/
    );
});

test("recipe parser preserves uppercase boolean values accepted by its grammar",()=>{
    const heading="### BRI-001 · Test recipe";
    const base="- **Основа:** #123456.";
    const layers="- **Слои для переноса (сверху вниз):** `BRI-001-pattern-1`: `pattern` / patternId `lined`, color #123456, opacity 10, scale 1, angle 0°, positionX 50, positionY 50, blendMode `normal`, enabled true";
    const enabledTrue=parseRecipeFile([heading,base,layers.replace("enabled true","enabled TRUE")].join("\n"));
    const enabledFalse=parseRecipeFile([heading,base,layers.replace("enabled true","enabled FALSE")].join("\n"));
    assert.equal(enabledTrue[0].backgroundComposition.layers[0].enabled,true);
    assert.equal(enabledFalse[0].backgroundComposition.layers[0].enabled,false);
});

test("generation metadata parser refuses corruption and inconsistent batch state",()=>{
    const files=Array.from({length:7},(_,index)=>"backgroundCatalog.batch-"+String(index+1).padStart(3,"0")+".ts");
    const valid={sourceVersion:"2026-12-28",batchSize:100,importedCount:695,batchFiles:files};
    assert.deepEqual(parseGenerationMetadata(JSON.stringify(valid),100),valid);
    assert.throws(()=>parseGenerationMetadata("{broken",100),/invalid JSON/);
    assert.throws(()=>parseGenerationMetadata("[]",100),/Invalid backgroundCatalog.meta.json object/);
    assert.throws(()=>parseGenerationMetadata(JSON.stringify({...valid,batchFiles:files.slice(1)}),100),/not continuous/);
    assert.throws(()=>parseGenerationMetadata(JSON.stringify({...valid,unexpected:true}),100),/Unexpected metadata field/);
    assert.throws(()=>parseGenerationMetadata(JSON.stringify(valid),200),/Batch size cannot change/);
    assert.throws(()=>parseGenerationMetadata(JSON.stringify({...valid,importedCount:600}),100),/do not match importedCount/);
});

test("generated metadata is valid JSON with a real trailing newline",()=>{
    const metadata={sourceVersion:"2026-12-28",batchSize:100,importedCount:100,batchFiles:["backgroundCatalog.batch-001.ts"]};
    const rendered=renderGenerationMetadata(metadata);
    assert.ok(rendered.endsWith("\n"));
    assert.equal(rendered.endsWith("\\n"),false);
    assert.deepEqual(JSON.parse(rendered),metadata);
});

test("partial verification checks persisted metadata and rejects symlinked metadata",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-verify-metadata-"));
    const dir=join(root,"src/generated");
    const meta={sourceVersion:"2026-12-28",batchSize:100,importedCount:100,batchFiles:["backgroundCatalog.batch-001.ts"]};
    const metadataPath=join(dir,"backgroundCatalog.meta.json");
    const external=join(root,"external-meta.json");
    try{
        await mkdir(dir,{recursive:true});
        await writeFile(metadataPath,renderGenerationMetadata(meta));
        await writeFile(join(dir,meta.batchFiles[0]),renderBatchModule(loaded.recipes.slice(0,100),1));
        await writeFile(join(dir,"backgroundCatalog.ts"),renderCatalogIndex(meta.batchFiles,meta.importedCount));
        await verifyPartialGenerated(root,loaded.recipes,meta);
        const stale={...meta,importedCount:200,batchFiles:[...meta.batchFiles,"backgroundCatalog.batch-002.ts"]};
        await writeFile(metadataPath,renderGenerationMetadata(stale));
        await assert.rejects(verifyPartialGenerated(root,loaded.recipes,meta),/does not match the requested batch state/);
        await writeFile(external,renderGenerationMetadata(meta));
        await rm(metadataPath);
        await symlink(external,metadataPath);
        await assert.rejects(verifyPartialGenerated(root,loaded.recipes,meta),/not a regular file/);
    }finally{await rm(root,{recursive:true,force:true});}
});

test("source validation rejects category mismatches and numbering gaps",()=>{
    const wrongCategory=loaded.recipes.map(recipe=>({...recipe}));
    wrongCategory[0].category="background-wrong";
    assert.throws(
        ()=>validateCatalog(wrongCategory,loaded.patternIds),
        /category does not match recipe ID/
    );

    const skippedNumber=loaded.recipes.map(recipe=>({...recipe}));
    skippedNumber[1].id="BRI-003";
    assert.throws(
        ()=>validateCatalog(skippedNumber,loaded.patternIds),
        /expected sequential number 002/
    );
});

test("source validation enforces recipe schema and non-empty compositions",()=>{
    const clone=()=>loaded.recipes.map(recipe=>({
        ...recipe,
        backgroundComposition:{
            ...recipe.backgroundComposition,
            layers:recipe.backgroundComposition.layers.map(layer=>({...layer}))
        }
    }));
    const wrongMarker=clone();
    wrongMarker[0].isBackgroundOnly=false;
    assert.throws(()=>validateCatalog(wrongMarker,loaded.patternIds),/isBackgroundOnly must be true/);

    const wrongVersion=clone();
    wrongVersion[0].backgroundComposition.version=2;
    assert.throws(()=>validateCatalog(wrongVersion,loaded.patternIds),/unsupported composition version/);

    const noLayers=clone();
    noLayers[0].backgroundComposition.layers=[];
    assert.throws(()=>validateCatalog(noLayers,loaded.patternIds),/composition must contain at least one layer/);
});

test("source validation binds every layer ID to its owning recipe and layer kind",()=>{
    const clone=()=>loaded.recipes.map(recipe=>({
        ...recipe,
        backgroundComposition:{
            ...recipe.backgroundComposition,
            layers:recipe.backgroundComposition.layers.map(layer=>({...layer}))
        }
    }));
    const wrongOwner=clone();
    wrongOwner[0].backgroundComposition.layers[0].id="NEO-001-pattern-999";
    assert.throws(()=>validateCatalog(wrongOwner,loaded.patternIds),/layer ID belongs to another recipe/);

    const wrongKind=clone();
    wrongKind[0].backgroundComposition.layers[0].id="BRI-001-gradient-999";
    assert.throws(()=>validateCatalog(wrongKind,loaded.patternIds),/layer ID prefix does not match kind/);
});

test("source validation rejects unknown recipe, composition and layer fields",()=>{
    const clone=()=>loaded.recipes.map(recipe=>({
        ...recipe,
        backgroundComposition:{
            ...recipe.backgroundComposition,
            layers:recipe.backgroundComposition.layers.map(layer=>({...layer}))
        }
    }));
    const extraRecipeField=clone();
    extraRecipeField[0].unexpected=true;
    assert.throws(()=>validateCatalog(extraRecipeField,loaded.patternIds),/unexpected recipe field unexpected/);

    const extraCompositionField=clone();
    extraCompositionField[0].backgroundComposition.unexpected=true;
    assert.throws(()=>validateCatalog(extraCompositionField,loaded.patternIds),/unexpected composition field unexpected/);

    const extraLayerField=clone();
    extraLayerField[0].backgroundComposition.layers[0].unexpected=true;
    assert.throws(()=>validateCatalog(extraLayerField,loaded.patternIds),/unexpected layer field unexpected/);
});

test("recipe numbering is continuous within every category and matches category IDs",()=>{
    const byPrefix=new Map();
    for(const recipe of loaded.recipes){
        const [prefix,number]=recipe.id.split("-");
        assert.equal(recipe.category,"background-"+prefix.toLowerCase(),recipe.id);
        const numbers=byPrefix.get(prefix)??[];
        numbers.push(Number(number));
        byPrefix.set(prefix,numbers);
    }
    for(const [prefix,numbers] of byPrefix){
        assert.deepEqual(numbers,Array.from({length:numbers.length},(_,index)=>index+1),prefix);
    }
    assert.equal(byPrefix.size,42);
});

test("all 2,465 layers match current engine allowlists and ranges",()=>{
    assert.deepEqual(loaded.summary,{
        recipes:695,
        layers:2465,
        kinds:{pattern:929,"linear-gradient":876,"radial-gradient":660}
    });
    assert.equal(new Set(loaded.recipes.flatMap(recipe=>
        recipe.backgroundComposition.layers.map(layer=>layer.id)
    )).size,2465);
});

test("every source composition is accepted by the existing runtime normalizer",async()=>{
    const source=await readFile(join(root,"src/backgroundComposition.ts"),"utf8");
    const registry=await readFile(join(root,"src/backgroundPatterns.ts"),"utf8");
    const ids=[...registry.matchAll(/\{id:"([^"]+)"/g)].map(match=>match[1]);
    const replaced=source.replace(
        'import {isBackgroundPatternId, BackgroundPatternId} from "./backgroundPatterns";',
        "const BACKGROUND_PATTERN_IDS = "+JSON.stringify(ids)+";\n"+
        "const isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);"
    );
    assert.notEqual(replaced,source,"background pattern registry adapter must be updated if its dependency changes");
    const compiled=ts.transpileModule(replaced,{
        compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}
    }).outputText;
    const runtime=await import("data:text/javascript;base64,"+Buffer.from(compiled).toString("base64"));
    for(const recipe of loaded.recipes){
        const normalized=runtime.normalizeBackgroundComposition(recipe.backgroundComposition);
        assert.ok(normalized,recipe.id);
        assert.deepEqual(normalized,recipe.backgroundComposition,recipe.id);

        const hasVisibleLayer=recipe.backgroundComposition.layers.some(layer=>
            layer.enabled&&layer.opacity>0
        );
        const rendered=runtime.renderBackgroundComposition(normalized);
        if(hasVisibleLayer){
            assert.ok(rendered,recipe.id+": expected rendered CSS layers");
            for(const property of ["image","size","position","repeat","blendMode"]){
                assert.equal(typeof rendered[property],"string",recipe.id+": "+property);
                assert.ok(rendered[property].length>0,recipe.id+": empty "+property);
            }
        }else{
            assert.equal(rendered,undefined,recipe.id+": disabled composition should not render");
        }
    }
});

test("embedded batches and index are deterministic and contiguous",async()=>{
    const dir=join(root,"src/generated");
    const meta=JSON.parse(await readFile(join(dir,"backgroundCatalog.meta.json"),"utf8"));
    assert.equal(meta.sourceVersion,"2026-12-28");
    assert.ok([100,200].includes(meta.batchSize));
    assert.equal(meta.importedCount,695);
    const expectedFiles=[];
    for(let start=0,batch=1;start<meta.importedCount;start+=meta.batchSize,batch++){
        expectedFiles.push("backgroundCatalog.batch-"+String(batch).padStart(3,"0")+".ts");
    }
    assert.deepEqual(meta.batchFiles,expectedFiles);
    assert.equal(meta.importedCount,Math.min(expectedFiles.length*meta.batchSize,695));
    for(let index=0;index<expectedFiles.length;index++){
        assert.equal(
            await readFile(join(dir,expectedFiles[index]),"utf8"),
            renderBatchModule(
                loaded.recipes.slice(index*meta.batchSize,(index+1)*meta.batchSize),
                index+1
            )
        );
    }
    assert.equal(
        await readFile(join(dir,"backgroundCatalog.ts"),"utf8"),
        renderCatalogIndex(meta.batchFiles,meta.importedCount)
    );
});

test("runtime records contain background fields only",()=>{
    for(const recipe of loaded.recipes){
        assert.equal(recipe.isBackgroundOnly,true);
        assert.deepEqual(
            Object.keys(recipe).sort(),
            ["backgroundComposition","category","id","isBackgroundOnly","name","pageColor"].sort()
        );
        assert.equal(recipe.backgroundComposition.version,1);
    }
});

test("generated catalog is wired into settings and the existing background browser",async()=>{
    const main=await readFile(join(root,"src/main.ts"),"utf8");
    const modal=await readFile(join(root,"src/PaletteBrowserModal.ts"),"utf8");
    assert.match(main,/import \{BUILT_IN_BACKGROUND_CATALOG, BUILT_IN_BACKGROUND_CATEGORIES\} from "\.\/generated\/backgroundCatalog"/);
    assert.match(main,/themes:\s*\[\.\.\.DEFAULT_SETTINGS\.themes,\s*\.\.\.BUILT_IN_BACKGROUND_CATALOG\]/);
    assert.match(main,/themeCategories:\s*\[\.\.\.DEFAULT_SETTINGS\.themeCategories,\s*\.\.\.BUILT_IN_BACKGROUND_CATEGORIES\]/);
    assert.match(main,/normalizePaletteCatalogSettings\(loadedData,\s*catalogDefaults\)/);
    assert.match(modal,/theme\.category === category\.id && isBackgroundCatalogEntry\(theme\)/);
    assert.match(modal,/theme\.category === category\.id && isBackgroundCatalogEntry\(theme\)\s*\)\.length/);
});

test("all 695 built-in entries are recognized by the catalog UI classifier",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    assert.ok(loaded.recipes.every(recipe=>runtime.isBackgroundCatalogEntry(recipe)));
    const counts=new Map();
    for(const recipe of loaded.recipes) counts.set(recipe.category,(counts.get(recipe.category)??0)+1);
    assert.equal(counts.size,42);
    assert.ok([...counts.values()].every(count=>count>0));
});

test("catalog defaults expose all built-in backgrounds and categories",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    const fresh=runtime.normalizePaletteCatalogSettings(null,catalogDefaults());
    assert.equal(fresh.themes.length,695);
    assert.equal(new Set(fresh.themes.map(theme=>theme.id)).size,695);
    assert.equal(fresh.themeCategories.length,42);
});

test("a single-theme tombstone hides only that built-in background",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    const defaults=catalogDefaults();
    const hiddenId=loaded.recipes[0].id;
    const result=runtime.normalizePaletteCatalogSettings({
        removedThemeIds:[hiddenId],
        removedCategoryIds:[]
    },defaults);
    assert.equal(result.themes.length,694);
    assert.ok(!result.themes.some(theme=>theme.id===hiddenId));
    assert.equal(result.themeCategories.length,42);
});

test("a category tombstone hides all backgrounds in that category",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    const defaults=catalogDefaults();
    const hiddenCategory=loaded.recipes[0].category;
    const hiddenCount=loaded.recipes.filter(theme=>theme.category===hiddenCategory).length;
    const result=runtime.normalizePaletteCatalogSettings({
        removedThemeIds:[],
        removedCategoryIds:[hiddenCategory]
    },defaults);
    assert.equal(result.themes.length,695-hiddenCount);
    assert.ok(!result.themes.some(theme=>theme.category===hiddenCategory));
    assert.ok(!result.themeCategories.some(category=>category.id===hiddenCategory));
});

test("user-created and legacy themes survive background catalog tombstones",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    const defaults=catalogDefaults();
    const category=loaded.recipes[0].category;
    const userTheme={
        id:"user-custom-001",name:"User palette",category:"custom",
        pageColor:"#123456",linkColor:"#ffffff",accentColor:"#abcdef",penColor:"#111111"
    };
    const legacyTheme={
        id:"legacy-theme-001",name:"Legacy theme",category,
        pageColor:"#222222",linkColor:"#ffffff",accentColor:"#abcdef",penColor:"#eeeeee"
    };
    const result=runtime.normalizePaletteCatalogSettings({
        themes:[userTheme,legacyTheme],
        removedThemeIds:[],
        removedCategoryIds:[category],
        themeCategories:[]
    },defaults);
    assert.ok(result.themes.some(theme=>theme.id===userTheme.id));
    assert.ok(result.themes.some(theme=>theme.id===legacyTheme.id));
    assert.ok(!result.themes.some(theme=>
        theme.isBackgroundOnly===true&&theme.category===category
    ));
    assert.ok(result.themeCategories.some(item=>item.id===category));
});

test("user edits to a built-in background take precedence over generated defaults",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    const defaults=catalogDefaults();
    const original=defaults.themes[0];
    const customized={...original,name:"My renamed background",pageColor:"#123456"};
    const result=runtime.normalizePaletteCatalogSettings({
        themes:[customized],
        removedThemeIds:[],
        removedCategoryIds:[]
    },defaults);
    const resolved=result.themes.find(theme=>theme.id===original.id);
    assert.equal(resolved?.name,"My renamed background");
    assert.equal(resolved?.pageColor,"#123456");
    assert.equal(result.themes.filter(theme=>theme.id===original.id).length,1);
});

test("settings reload preserves edits, custom themes and catalog tombstones",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    const defaults=catalogDefaults();
    const hiddenThemeId=loaded.recipes[0].id;
    const hiddenCategoryId=loaded.recipes.find(recipe=>recipe.category!==loaded.recipes[0].category).category;
    const edited={...defaults.themes[2],name:"Persisted custom name",pageColor:"#123456"};
    const userTheme={
        id:"user-roundtrip-001",name:"User roundtrip",category:"custom",
        pageColor:"#654321",linkColor:"#ffffff",accentColor:"#abcdef",penColor:"#111111"
    };
    const first=runtime.normalizePaletteCatalogSettings({
        themes:[edited,userTheme],
        removedThemeIds:[hiddenThemeId],
        removedCategoryIds:[hiddenCategoryId]
    },defaults);
    const second=runtime.normalizePaletteCatalogSettings(first,defaults);

    assert.ok(!second.themes.some(theme=>theme.id===hiddenThemeId));
    assert.ok(!second.themes.some(theme=>theme.category===hiddenCategoryId&&theme.isBackgroundOnly===true));
    assert.equal(second.themes.find(theme=>theme.id===edited.id)?.name,"Persisted custom name");
    assert.equal(second.themes.find(theme=>theme.id===edited.id)?.pageColor,"#123456");
    assert.ok(second.themes.some(theme=>theme.id===userTheme.id));
    assert.equal(second.themes.filter(theme=>theme.id===edited.id).length,1);
    assert.deepEqual(second.removedThemeIds,[hiddenThemeId]);
    assert.deepEqual(second.removedCategoryIds,[hiddenCategoryId]);
});

test("user categories with similar names are not overwritten by built-in categories",async()=>{
    const runtime=await loadPaletteCatalogRuntime();
    const defaults=catalogDefaults();
    const builtIn=defaults.themeCategories[0];
    const userCategory={id:"user-background-category",name:builtIn.name};
    const result=runtime.normalizePaletteCatalogSettings({
        themes:[],
        themeCategories:[userCategory],
        removedThemeIds:[],
        removedCategoryIds:[]
    },defaults);
    assert.ok(result.themeCategories.some(category=>category.id===builtIn.id));
    assert.ok(result.themeCategories.some(category=>category.id===userCategory.id));
    assert.equal(result.themeCategories.filter(category=>category.name===builtIn.name).length,2);
});


test("generated catalog transaction rolls back every file after a mid-commit failure",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-catalog-"));
    const dir=join(root,"src/generated");
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const after=Object.fromEntries(names.map(name=>[name,"after:"+name]));
    try{
        await mkdir(dir,{recursive:true});
        const before=Object.fromEntries(names.map(name=>[name,"before:"+name]));
        for(const name of names) await writeFile(join(dir,name),before[name]);
        await assert.rejects(
            commitGeneratedFiles(root,after,{afterReplace(index){if(index===0)throw new Error("simulated interruption");}}),
            /simulated interruption/
        );
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),before[name]);
        assert.ok(!(await readdir(dir)).some(name=>name.startsWith(".backgroundCatalog-txn-")));
        assert.ok(!(await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
    }finally{await rm(root,{recursive:true,force:true});}
});

test("interrupted transaction recovery is repeat-safe and restores prior files",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-recovery-"));
    const dir=join(root,"src/generated"), token=randomUUID();
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    try{
        await mkdir(dir,{recursive:true});
        const entries=[];
        for(const name of names){
            const backup=".backgroundCatalog-txn-"+token+"-"+name+".bak";
            const staged=".backgroundCatalog-txn-"+token+"-"+name+".new";
            await writeFile(join(dir,name),"old:"+name);
            await writeFile(join(dir,backup),"old:"+name);
            await writeFile(join(dir,staged),"new:"+name);
            entries.push({target:name,backup,staged,existed:true});
        }
        await writeFile(join(dir,names[0]),"partially-committed");
        await writeFile(join(dir,".backgroundCatalog.transaction.json"),JSON.stringify({version:1,state:"prepared",entries}));
        await assert.rejects(recoverInterruptedGeneration(root),/Legacy Journal v1 lacks integrity hashes/);
        assert.equal(await readFile(join(dir,names[0]),"utf8"),"partially-committed");
        for(const name of names.slice(1)) assert.equal(await readFile(join(dir,name),"utf8"),"old:"+name);
        const preserved=await readdir(dir);
        assert.ok(preserved.includes(".backgroundCatalog.transaction.json"));
        assert.ok(preserved.some(name=>name.endsWith(".bak")));
        assert.ok(preserved.some(name=>name.endsWith(".new")));
    }finally{await rm(root,{recursive:true,force:true});}
});

test("journal temporary replacement by an external writer is preserved",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-journal-temp-replacement-"));
    const dir=join(root,"src/generated");
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const outputs=Object.fromEntries(names.map(name=>[name,"new:"+name]));
    const foreignContent="foreign journal staging data";
    let foreignPath;
    try{
        await mkdir(dir,{recursive:true});
        for(const name of names) await writeFile(join(dir,name),"old:"+name);
        await assert.rejects(commitGeneratedFiles(root,outputs,{afterJournalTempClosed:async path=>{
            foreignPath=path;
            await rm(path);
            await writeFile(path,foreignContent);
            throw new Error("simulated journal staging replacement");
        }}),/simulated journal staging replacement/);
        assert.equal(await readFile(foreignPath,"utf8"),foreignContent);
        assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json.tmp"));
        await assert.rejects(recoverInterruptedGeneration(root),/artifacts exist without a journal/);
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),"old:"+name);
    }finally{await rm(root,{recursive:true,force:true});}
});

test("foreign replacement of committed journal temp is never published or deleted",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-commit-journal-temp-replacement-"));
    const dir=join(root,"src/generated");
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const outputs=Object.fromEntries(names.map(name=>[name,"new:"+name]));
    const foreignContent="foreign commit journal staging data";
    const tempPath=join(dir,".backgroundCatalog.transaction.json.tmp");
    try{
        await mkdir(dir,{recursive:true});
        for(const name of names) await writeFile(join(dir,name),"old:"+name);
        await assert.rejects(commitGeneratedFiles(root,outputs,{afterCommitJournalTempClosed:async path=>{
            assert.equal(path,tempPath);
            await rm(path);
            await writeFile(path,foreignContent);
        }}),/rollback is incomplete/);
        assert.equal(await readFile(tempPath,"utf8"),foreignContent);
        const journal=JSON.parse(await readFile(join(dir,".backgroundCatalog.transaction.json"),"utf8"));
        assert.equal(journal.state,"prepared");
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),"new:"+name);
        assert.equal((await readdir(dir)).filter(name=>name.endsWith(".bak")).length,3);
    }finally{await rm(root,{recursive:true,force:true});}
});

test("recovery resumes safely after interruption while staging a restore file",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-restore-interruption-"));
    try{
        const {dir,names}=await writePreparedJournal(root);
        await assert.rejects(
            recoverInterruptedGeneration(root,{afterRestoreStaged(){throw new Error("restore staging interrupted");}}),
            /restore staging interrupted/
        );
        const restore=(await readdir(dir)).find(name=>name.endsWith(".bak.restore"));
        assert.ok(restore,"durable restore staging file should remain for retry");
        assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
        assert.equal(await recoverInterruptedGeneration(root),true);
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),"old:"+name);
        assert.equal((await readdir(dir)).some(name=>name.endsWith(".bak.restore")),false);
    }finally{await rm(root,{recursive:true,force:true});}
});

test("abrupt process exit after restore staging resumes without partial data loss",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-restore-process-crash-"));
    try{
        const {dir,names}=await writePreparedJournal(root);
        const moduleUrl=new URL("../scripts/generate-background-catalog.mjs",import.meta.url).href;
        const childScript=[
            "const {recoverInterruptedGeneration}=await import(process.argv[2]);",
            "await recoverInterruptedGeneration(process.argv[1],{afterRestoreStaged(){process.exit(89);}});"
        ].join("\n");
        const child=spawnSync(process.execPath,["--input-type=module","-e",childScript,root,moduleUrl],{encoding:"utf8"});
        assert.equal(child.status,89,"child process should exit immediately after durable restore staging: "+child.stderr);
        await rm(join(dir,".backgroundCatalog.generation.lock"),{force:true});
        assert.equal(await recoverInterruptedGeneration(root),true);
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),"old:"+name);
        assert.deepEqual((await readdir(dir)).sort(),[...names].sort());
    }finally{await rm(root,{recursive:true,force:true});}
});

test("abrupt process exit after durable rollback marker resumes cleanup",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-rollback-process-crash-"));
    try{
        const {dir,names}=await writePreparedJournal(root);
        const moduleUrl=new URL("../scripts/generate-background-catalog.mjs",import.meta.url).href;
        const childScript=[
            "const {recoverInterruptedGeneration}=await import(process.argv[2]);",
            "await recoverInterruptedGeneration(process.argv[1],{afterRollbackMarked(){process.exit(90);}});"
        ].join("\n");
        const child=spawnSync(process.execPath,["--input-type=module","-e",childScript,root,moduleUrl],{encoding:"utf8"});
        assert.equal(child.status,90,"child process should exit after durable rollback marker: "+child.stderr);
        await rm(join(dir,".backgroundCatalog.generation.lock"),{force:true});
        assert.equal(await recoverInterruptedGeneration(root),true);
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),"old:"+name);
        assert.deepEqual((await readdir(dir)).sort(),[...names].sort());
    }finally{await rm(root,{recursive:true,force:true});}
});

test("recovery resumes cleanup after a crash immediately following rollback completion",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-rollback-marked-"));
    try{
        const {dir,names}=await writePreparedJournal(root);
        await assert.rejects(
            recoverInterruptedGeneration(root,{afterRollbackMarked(){throw new Error("crash after rollback marker");}}),
            /crash after rollback marker/
        );
        const journal=JSON.parse(await readFile(join(dir,".backgroundCatalog.transaction.json"),"utf8"));
        assert.equal(journal.state,"rolledback");
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),"old:"+name);
        assert.equal(await recoverInterruptedGeneration(root),true);
        assert.equal((await readdir(dir)).includes(".backgroundCatalog.transaction.json"),false);
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),"old:"+name);
    }finally{await rm(root,{recursive:true,force:true});}
});

test("committed recovery preserves a backup whose digest changed after commit",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-committed-backup-replaced-"));
    const dir=join(root,"src/generated"), token=randomUUID();
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    try{
        await mkdir(dir,{recursive:true});
        const entries=[];
        for(const name of names){
            const backup=".backgroundCatalog-txn-"+token+"-"+name+".bak";
            const staged=".backgroundCatalog-txn-"+token+"-"+name+".new";
            await writeFile(join(dir,name),"new:"+name);
            await writeFile(join(dir,backup),"foreign replacement");
            entries.push({target:name,backup,staged,existed:true,
                stagedSha256:digest("new:"+name),backupSha256:digest("old:"+name)});
        }
        await writeFile(join(dir,".backgroundCatalog.transaction.json"),JSON.stringify({version:2,state:"committed",entries}));
        await assert.rejects(recoverInterruptedGeneration(root),/unexpected digest/);
        assert.equal(await readFile(join(dir,entries[0].backup),"utf8"),"foreign replacement");
        assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
    }finally{await rm(root,{recursive:true,force:true});}
});

test("preparation cleanup preserves a transaction artifact replaced by an external writer",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-artifact-replacement-"));
    const dir=join(root,"src/generated");
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const outputs=Object.fromEntries(names.map(name=>[name,"new:"+name]));
    const foreignContent="foreign recovery material";
    let foreignArtifact;
    try{
        await mkdir(dir,{recursive:true});
        for(const name of names) await writeFile(join(dir,name),"old:"+name);
        await assert.rejects(commitGeneratedFiles(root,outputs,{afterBackup:async(_index,target)=>{
            const artifact=(await readdir(dir)).find(name=>name.startsWith(".backgroundCatalog-txn-")&&name.endsWith("-"+target+".new"));
            assert.ok(artifact);
            foreignArtifact=artifact;
            await rm(join(dir,artifact));
            await writeFile(join(dir,artifact),foreignContent);
            throw new Error("simulated external artifact replacement");
        }}),/temporary artifact cleanup was incomplete/);
        assert.equal(await readFile(join(dir,names[0]),"utf8"),"old:"+names[0]);
        assert.equal(await readFile(join(dir,foreignArtifact),"utf8"),foreignContent);
        assert.ok((await readdir(dir)).includes(foreignArtifact));
        await assert.rejects(recoverInterruptedGeneration(root),/artifacts exist without a journal/);
    }finally{await rm(root,{recursive:true,force:true});}
});

test("generated catalog transaction commits the shard, metadata and index together",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-commit-"));
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const values=Object.fromEntries(names.map(name=>[name,"committed:"+name]));
    try{
        await commitGeneratedFiles(root,values);
        const dir=join(root,"src/generated");
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),values[name]);
        assert.ok(!(await readdir(dir)).some(name=>name.includes("transaction")));
    }finally{await rm(root,{recursive:true,force:true});}
});


const digest=value=>createHash("sha256").update(value).digest("hex");
async function writePreparedJournal(root,{state="prepared",missingBackup=false,corruptBackup=false,mixedToken=false}={}) {
    const dir=join(root,"src/generated"), token=randomUUID();
    await mkdir(dir,{recursive:true});
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const entries=[];
    for(let index=0;index<names.length;index++){
        const name=names[index], current="old:"+name, next="new:"+name;
        const entryToken=mixedToken&&index===2?randomUUID():token;
        const backup=".backgroundCatalog-txn-"+entryToken+"-"+name+".bak";
        const staged=".backgroundCatalog-txn-"+entryToken+"-"+name+".new";
        await writeFile(join(dir,name),state==="committed"?"unexpected:"+name:current);
        await writeFile(join(dir,staged),next);
        if(!(missingBackup&&index===2)) await writeFile(join(dir,backup),corruptBackup&&index===2?"corrupt":current);
        entries.push({
            target:name,backup,staged,existed:true,
            stagedSha256:digest(next),
            backupSha256:digest(current)
        });
    }
    if(state==="prepared") await writeFile(join(dir,names[0]),"new:"+names[0]);
    await writeFile(join(dir,".backgroundCatalog.transaction.json"),JSON.stringify({version:2,state,entries}));
    return {dir,names};
}

test("rollback is correct after failure at each of the three target replacements",async()=>{
    for(const failedIndex of [0,1,2]){
        const root=await mkdtemp(join(tmpdir(),"vibgyor-fault-point-"));
        const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
        try{
            const before=Object.fromEntries(names.map(name=>[name,"before:"+name]));
            const after=Object.fromEntries(names.map(name=>[name,"after:"+name]));
            await mkdir(join(root,"src/generated"),{recursive:true});
            for(const name of names) await writeFile(join(root,"src/generated",name),before[name]);
            await assert.rejects(
                commitGeneratedFiles(root,after,{afterReplace(index){if(index===failedIndex)throw new Error("fault-"+failedIndex);}}),
                new RegExp("fault-"+failedIndex)
            );
            for(const name of names) assert.equal(await readFile(join(root,"src/generated",name),"utf8"),before[name]);
            assert.deepEqual((await readdir(join(root,"src/generated"))).sort(),names.sort());
        }finally{await rm(root,{recursive:true,force:true});}
    }
});

test("recovery preflights every backup and never partially restores on a missing backup",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-missing-backup-"));
    try{
        const {dir,names}=await writePreparedJournal(root,{missingBackup:true});
        await assert.rejects(recoverInterruptedGeneration(root),/ENOENT|missing|corrupt/i);
        assert.equal(await readFile(join(dir,names[0]),"utf8"),"new:"+names[0]);
        assert.equal(await readFile(join(dir,names[1]),"utf8"),"old:"+names[1]);
        assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
    }finally{await rm(root,{recursive:true,force:true});}
});

test("recovery rejects corrupted backups and mixed transaction identifiers",async()=>{
    for(const options of [{corruptBackup:true},{mixedToken:true}]){
        const root=await mkdtemp(join(tmpdir(),"vibgyor-invalid-journal-"));
        try{
            const {dir,names}=await writePreparedJournal(root,options);
            await assert.rejects(recoverInterruptedGeneration(root),/corrupt|mixes transaction identifiers/i);
            assert.equal(await readFile(join(dir,names[0]),"utf8"),"new:"+names[0]);
            assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
        }finally{await rm(root,{recursive:true,force:true});}
    }
});

test("committed transaction is not cleaned when any final target hash differs",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-committed-corrupt-"));
    try{
        const {dir}=await writePreparedJournal(root,{state:"committed"});
        await assert.rejects(recoverInterruptedGeneration(root),/mismatched target/);
        assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
    }finally{await rm(root,{recursive:true,force:true});}
});

test("committed recovery refuses a symlink target even when it points to matching staged bytes",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-committed-symlink-"));
    try{
        const {dir,names}=await writePreparedJournal(root,{state:"committed"});
        const staged=(await readdir(dir)).find(name=>name.endsWith("-"+names[0]+".new"));
        assert.ok(staged);
        await rm(join(dir,names[0]));
        await symlink(staged,join(dir,names[0]));
        await assert.rejects(
            recoverInterruptedGeneration(root),
            /not a regular file/
        );
        assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
        assert.ok((await readdir(dir)).includes(staged));
    }finally{await rm(root,{recursive:true,force:true});}
});

test("abrupt process exit after each target replacement leaves recoverable journal state",async()=>{
    for(const failedIndex of [0,1,2]){
        const root=await mkdtemp(join(tmpdir(),"vibgyor-process-crash-"));
        const dir=join(root,"src/generated");
        const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
        const before=Object.fromEntries(names.map(name=>[name,"before:"+name]));
        try{
            await mkdir(dir,{recursive:true});
            for(const name of names) await writeFile(join(dir,name),before[name]);
            const moduleUrl=new URL("../scripts/generate-background-catalog.mjs",import.meta.url).href;
            const childScript=[
                "const {commitGeneratedFiles}=await import(process.argv[2]);",
                "const root=process.argv[1];",
                "const names="+JSON.stringify(names)+";",
                "const outputs=Object.fromEntries(names.map(name=>[name,\"after:\"+name]));",
                "await commitGeneratedFiles(root,outputs,{afterReplace(index){if(index==="+failedIndex+")process.exit(86);}});"
            ].join("\n");
            const child=spawnSync(process.execPath,["--input-type=module","-e",childScript,root,moduleUrl],{encoding:"utf8"});
            assert.equal(child.status,86,"child process should terminate without running transaction cleanup: "+child.stderr);
            // A hard-killed process cannot release its lock. Remove only the test-owned stale lock.
            await rm(join(dir,".backgroundCatalog.generation.lock"),{force:true});
            assert.equal(await recoverInterruptedGeneration(root),true);
            for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),before[name]);
            assert.equal((await readdir(dir)).some(name=>name.startsWith(".backgroundCatalog-txn-")),false);
        }finally{await rm(root,{recursive:true,force:true});}
    }
});

test("abrupt process exit after journal publication is recovered without data loss",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-journal-published-crash-"));
    const dir=join(root,"src/generated");
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const before=Object.fromEntries(names.map(name=>[name,"before:"+name]));
    try{
        await mkdir(dir,{recursive:true});
        for(const name of names) await writeFile(join(dir,name),before[name]);
        const moduleUrl=new URL("../scripts/generate-background-catalog.mjs",import.meta.url).href;
        const childScript=[
            "const {commitGeneratedFiles}=await import(process.argv[2]);",
            "const root=process.argv[1];",
            "const names="+JSON.stringify(names)+";",
            "const outputs=Object.fromEntries(names.map(name=>[name,\"after:\"+name]));",
            "await commitGeneratedFiles(root,outputs,{afterJournalPublished(){process.exit(87);}});"
        ].join("\n");
        const child=spawnSync(process.execPath,["--input-type=module","-e",childScript,root,moduleUrl],{encoding:"utf8"});
        assert.equal(child.status,87,"child process should exit immediately after journal publication: "+child.stderr);
        await rm(join(dir,".backgroundCatalog.generation.lock"),{force:true});
        assert.equal(await recoverInterruptedGeneration(root),true);
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),before[name]);
        assert.deepEqual((await readdir(dir)).sort(),[...names].sort());
    }finally{await rm(root,{recursive:true,force:true});}
});

test("abrupt process exit after committed journal staging is fully recoverable",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-commit-journal-staging-crash-"));
    const dir=join(root,"src/generated");
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const before=Object.fromEntries(names.map(name=>[name,"before:"+name]));
    try{
        await mkdir(dir,{recursive:true});
        for(const name of names) await writeFile(join(dir,name),before[name]);
        const moduleUrl=new URL("../scripts/generate-background-catalog.mjs",import.meta.url).href;
        const childScript=[
            "const {commitGeneratedFiles}=await import(process.argv[2]);",
            "const root=process.argv[1];",
            "const names="+JSON.stringify(names)+";",
            "const outputs=Object.fromEntries(names.map(name=>[name,\"after:\"+name]));",
            "await commitGeneratedFiles(root,outputs,{afterCommitJournalTempClosed(){process.exit(88);}});"
        ].join("\n");
        const child=spawnSync(process.execPath,["--input-type=module","-e",childScript,root,moduleUrl],{encoding:"utf8"});
        assert.equal(child.status,88,"child process should exit after syncing the committed journal temp: "+child.stderr);
        await rm(join(dir,".backgroundCatalog.generation.lock"),{force:true});
        assert.equal(await recoverInterruptedGeneration(root),true);
        for(const name of names) assert.equal(await readFile(join(dir,name),"utf8"),before[name]);
        assert.deepEqual((await readdir(dir)).sort(),[...names].sort());
    }finally{await rm(root,{recursive:true,force:true});}
});

test("generation lock excludes concurrent writers and releases after errors",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-lock-"));
    const dir=join(root,"src/generated");
    try{
        await assert.rejects(
            withGenerationLock(root,async()=>{
                await assert.rejects(withGenerationLock(root,async()=>{}),/already locked/);
                throw new Error("operation failed");
            }),
            /operation failed/
        );
        assert.ok(!(await readdir(dir)).includes(".backgroundCatalog.generation.lock"));
        await withGenerationLock(root,async()=>{});
        assert.ok(!(await readdir(dir)).includes(".backgroundCatalog.generation.lock"));
    }finally{await rm(root,{recursive:true,force:true});}
});

test("existing symlinked lock paths are not read for diagnostic output",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-lock-symlink-"));
    const dir=join(root,"src/generated"), lock=join(dir,".backgroundCatalog.generation.lock");
    const external=join(root,"external-secret.txt");
    try{
        await mkdir(dir,{recursive:true});
        await writeFile(external,"DO-NOT-LEAK-THIS-CONTENT");
        await symlink(external,lock);
        await assert.rejects(withGenerationLock(root,async()=>{}),error=>{
            assert.equal(String(error).includes("DO-NOT-LEAK-THIS-CONTENT"),false);
            return /already locked/.test(String(error));
        });
        assert.equal(await readFile(external,"utf8"),"DO-NOT-LEAK-THIS-CONTENT");
    }finally{await rm(root,{recursive:true,force:true});}
});

test("orphaned transaction artifacts without a journal are preserved for manual recovery",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-orphaned-stage-"));
    const dir=join(root,"src/generated");
    const artifact=".backgroundCatalog-txn-"+randomUUID()+"-backgroundCatalog.ts.new";
    try{
        await mkdir(dir,{recursive:true});
        await writeFile(join(dir,"backgroundCatalog.ts"),"stable index");
        await writeFile(join(dir,artifact),"orphan");
        await assert.rejects(recoverInterruptedGeneration(root),/without a journal/);
        assert.ok((await readdir(dir)).includes(artifact));
        assert.equal(await readFile(join(dir,"backgroundCatalog.ts"),"utf8"),"stable index");
    }finally{await rm(root,{recursive:true,force:true});}
});


test("recovery cleanup preserves unrelated transaction artifacts not owned by its journal",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-unrelated-artifact-"));
    try{
        const {dir}=await writePreparedJournal(root);
        const unrelated=".backgroundCatalog-txn-"+randomUUID()+"-backgroundCatalog.meta.json.bak";
        await writeFile(join(dir,unrelated),"independent recovery copy");
        assert.equal(await recoverInterruptedGeneration(root),true);
        assert.equal(await readFile(join(dir,unrelated),"utf8"),"independent recovery copy");
        assert.ok((await readdir(dir)).includes(unrelated));
        assert.equal((await readdir(dir)).some(name=>name.startsWith(".backgroundCatalog-txn-")&&name!==unrelated),false);
    }finally{await rm(root,{recursive:true,force:true});}
});


test("prepared transaction recovery preserves external writes and refuses unsafe rollback",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-external-write-"));
    const dir=join(root,"src/generated");
    const names=["backgroundCatalog.batch-001.ts","backgroundCatalog.meta.json","backgroundCatalog.ts"];
    const before=Object.fromEntries(names.map(name=>[name,"before:"+name]));
    const after=Object.fromEntries(names.map(name=>[name,"after:"+name]));
    try{
        await mkdir(dir,{recursive:true});
        for(const name of names) await writeFile(join(dir,name),before[name]);
        await assert.rejects(
            commitGeneratedFiles(root,after,{
                afterJournalPublished:async()=>writeFile(join(dir,names[1]),"external writer data")
            }),
            /modified outside this transaction/
        );
        assert.equal(await readFile(join(dir,names[0]),"utf8"),after[names[0]]);
        assert.equal(await readFile(join(dir,names[1]),"utf8"),"external writer data");
        assert.equal(await readFile(join(dir,names[2]),"utf8"),before[names[2]]);
        const artifacts=await readdir(dir);
        assert.ok(artifacts.includes(".backgroundCatalog.transaction.json"));
        assert.equal(artifacts.filter(name=>name.startsWith(".backgroundCatalog-txn-")&&name.endsWith(".bak")).length,3);
    }finally{await rm(root,{recursive:true,force:true});}
});


test("recovery rejects a symlink journal before reading or mutating targets",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-journal-symlink-"));
    const dir=join(root,"src/generated"), journal=join(dir,".backgroundCatalog.transaction.json");
    const external=join(root,"external-journal.json");
    try{
        await mkdir(dir,{recursive:true});
        await writeFile(join(dir,"backgroundCatalog.ts"),"stable index");
        await writeFile(external,"not a journal");
        await symlink(external,journal);
        await assert.rejects(recoverInterruptedGeneration(root),/not a regular file/);
        assert.equal(await readFile(join(dir,"backgroundCatalog.ts"),"utf8"),"stable index");
        assert.ok((await readdir(dir)).includes(".backgroundCatalog.transaction.json"));
        assert.equal(await readFile(external,"utf8"),"not a journal");
    }finally{await rm(root,{recursive:true,force:true});}
});


test("generation lock cleanup never removes a replacement lock owned by another process",async()=>{
    const root=await mkdtemp(join(tmpdir(),"vibgyor-replaced-lock-"));
    const lockPath=join(root,"src/generated/.backgroundCatalog.generation.lock");
    try{
        await assert.rejects(
            withGenerationLock(root,async()=>{
                await rm(lockPath);
                await writeFile(lockPath,"replacement lock owner");
            }),
            error=>error instanceof AggregateError&&error.errors.some(item=>/ownership changed/.test(String(item)))
        );
        assert.equal(await readFile(lockPath,"utf8"),"replacement lock owner");
    }finally{await rm(root,{recursive:true,force:true});}
});
