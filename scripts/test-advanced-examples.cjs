'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const source=['data.js','gearex-courses.js','gearex-courses-advanced.js'].map(p=>fs.readFileSync(path.join(root,'assets',p),'utf8')).join('\n');
const {lessons,questions}=vm.runInNewContext(source+'\n({lessons:LESSONS.filter(l=>l.extension),questions:QUESTIONS.filter(q=>q.extension)})');
const normalize=s=>String(s).replace(/\r\n/g,'\n').trim();
function command(program,args,cwd,timeout=90000){
 const r=spawnSync(program,args,{cwd,encoding:'utf8',timeout,maxBuffer:1024*1024,env:{...process.env,DOTNET_CLI_TELEMETRY_OPTOUT:'1',DOTNET_NOLOGO:'1'}});
 assert.equal(r.error,undefined,program+' failed: '+String(r.error||''));
 assert.equal(r.status,0,program+' '+args.join(' ')+'\n'+r.stdout+'\n'+r.stderr);
 return r.stdout;
}
test('all 34 extensions have a dedicated quiz and all seven languages are represented',()=>{
 assert.equal(lessons.length,34);assert.equal(questions.length,34);
 assert.equal(new Set(lessons.map(l=>l.lang)).size,7);
 for(const lesson of lessons){assert.ok(['compiler','trace'].includes(lesson.execution));assert.ok(questions.some(q=>q.id===lesson.id+'-q'));}
});
for(const lesson of lessons)test('native example: '+lesson.id,()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gearex-advanced-'));
 try{
   let output;
   if(lesson.lang==='c'||lesson.lang==='cpp'){
     const cpp=lesson.lang==='cpp',name=cpp?'main.cpp':'main.c';
     fs.writeFileSync(path.join(dir,name),lesson.code);
     command(cpp?'g++':'gcc',[cpp?'-std=c++20':'-std=c11','-Wall','-Wextra',name,'-o','program'],dir);
     output=command(path.join(dir,'program'),[],dir);
   }else if(lesson.lang==='py'||lesson.lang==='js'){
     const py=lesson.lang==='py',name=py?'main.py':'main.js';
     fs.writeFileSync(path.join(dir,name),lesson.code);
     output=command(py?'python3':process.execPath,[name],dir);
   }else if(lesson.lang==='java'){
     fs.writeFileSync(path.join(dir,'Main.java'),lesson.code);
     command('javac',['Main.java'],dir);
     output=command('java',['-cp',dir,'Main'],dir);
   }else if(lesson.lang==='cs'){
     const sdk=command('dotnet',['--version'],dir).trim();
     const major=Number(sdk.split('.')[0]);assert.ok(major>=6,'Requires an installed .NET SDK 6+');
     fs.writeFileSync(path.join(dir,'Example.csproj'),'<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net'+major+'.0</TargetFramework><ImplicitUsings>disable</ImplicitUsings><Nullable>disable</Nullable></PropertyGroup></Project>');
     fs.writeFileSync(path.join(dir,'NuGet.Config'),'<configuration><packageSources><clear /></packageSources></configuration>');
     fs.writeFileSync(path.join(dir,'Program.cs'),lesson.code);
     command('dotnet',['build','Example.csproj','--nologo','--verbosity','quiet'],dir,120000);
     output=command('dotnet',[path.join(dir,'bin','Debug','net'+major+'.0','Example.dll')],dir);
   }else{
     fs.writeFileSync(path.join(dir,'query.sql'),lesson.code);
     fs.writeFileSync(path.join(dir,'run.py'),"import sqlite3\nfrom pathlib import Path\ncon=sqlite3.connect(':memory:',isolation_level=None)\nbuf=''\nfor line in Path('query.sql').read_text().splitlines(True):\n    buf+=line\n    if sqlite3.complete_statement(buf):\n        cur=con.execute(buf)\n        if cur.description:\n            for row in cur: print(' '.join(map(str,row)))\n        buf=''\nassert not buf.strip(), 'Incomplete statement'\n");
     output=command('python3',['run.py'],dir);
   }
   assert.equal(normalize(output),normalize(lesson.output));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('every published advanced C++ trace lesson matches native C++20 output',()=>{
 const engine=require('../assets/gearex-engine.js');
 const examples=vm.runInNewContext(source+'\nLESSONS.filter(l=>l.id==="cpp-templates"||l.execution==="trace")');
 assert.equal(examples.length,11);
 for(const lesson of examples){
   const check=engine.validate(lesson.code,'cpp');assert.equal(check.ok,true,lesson.id+': '+JSON.stringify(check.issues));
   const trace=engine.run(lesson.code,'cpp');assert.deepEqual(trace.errors,[],lesson.id);
   assert.equal(normalize(trace.steps.at(-1).output),normalize(lesson.output),lesson.id);
   assert.ok(trace.steps.some(s=>s.frames.length>1),lesson.id);
   const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gearex-template-'));
   try{fs.writeFileSync(path.join(dir,'main.cpp'),lesson.code);command('g++',['-std=c++20','main.cpp','-o','program'],dir);assert.equal(normalize(trace.steps.at(-1).output),normalize(command(path.join(dir,'program'),[],dir)),lesson.id);}
   finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
});

test('reference updates, arithmetic folds and function specialization agree with native compiler',()=>{
 const engine=require('../assets/gearex-engine.js');
 const examples=[
 '#include <iostream>\ntemplate<class T> void swapValues(T& a,T& b){T temp=a; a=b; b=temp;}\nint main(){double x=2.5; double y=7.5; swapValues(x,y); std::cout<<x<<" "<<y;}',
 '#include <iostream>\ntemplate<class T> T repeat(T x,int n){T total=0; while(n>0){total+=x; n--;} return total;}\ntemplate<class T> T identity(const T& a){return a;}\ntemplate<> int identity<int>(const int& a){return a+1;}\nint main(){std::cout<<repeat(2,3)<<" "<<identity(4)<<" "<<identity(2.5);}',
 '#include <iostream>\ntemplate<class... Ts> auto product(Ts... n){return (1 * ... * n);}\nint main(){std::cout<<product(2,3,4)<<" "<<product();}'
 ];
 for(const code of examples){
   const trace=engine.run(code,'cpp');assert.deepEqual(trace.errors,[]);
   const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gearex-template-extra-'));
   try{fs.writeFileSync(path.join(dir,'main.cpp'),code);command('g++',['-std=c++20','main.cpp','-o','program'],dir);assert.equal(normalize(trace.steps.at(-1).output),normalize(command(path.join(dir,'program'),[],dir)));}
   finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
});

const expandedTraceCases=[
  {
    "lang": "cpp",
    "name": "preprocessing and templates",
    "code": "#include <iostream>\n#define SIZE 5\n#define SCALE(x) ((x) * SIZE)\n#if defined(SIZE) && SIZE == 5\ntemplate<class T> T multiply(T value) { return SCALE(value); }\n#else\nthis is not active C++\n#endif\n#undef SIZE\nint main(){ std::cout << multiply(10); }",
    "output": "50"
  },
  {
    "lang": "c",
    "name": "C macros and conditionals",
    "code": "#include <stdio.h>\n#define N 3\n#define SQUARE(x) ((x)*(x))\n#ifndef OTHER\n#define OTHER 2\n#endif\n#if N == 1\nbad code\n#elif N == 3\nint main(){printf(\"%d\", SQUARE(N+OTHER));return 0;}\n#else\nbad code\n#endif",
    "output": "25"
  },
  {
    "lang": "cpp",
    "name": "type traits and constexpr branch",
    "code": "#include <iostream>\n#include <type_traits>\ntemplate<class T> T twice(T n){static_assert(std::is_arithmetic_v<T>); if constexpr(std::is_integral_v<T>){return n+n;}else{return n*2;}}\nint main(){std::cout<<twice(4)<<\" \"<<twice(1.5)<<\" \"<<std::is_same<int,int>::value;}",
    "output": "8 3 1"
  },
  {
    "lang": "cpp",
    "name": "container operations and catch",
    "code": "#include <iostream>\n#include <vector>\n#include <array>\n#include <stdexcept>\ntemplate<class T> T first(){std::vector<T> values{2,4}; values.push_back(6); values[1]=5; return values[0]+values[1]+values[2];}\nint main(){std::array<int,3> a{1,2,3}; std::cout<<first<int>()<<\" \"<<a.size()<<\" \"<<a[1]; try{throw std::out_of_range(\"bad\");}catch(const std::exception& e){std::cout<<\" \"<<e.what();}}",
    "output": "13 3 2 bad"
  },
  {
    "lang": "cpp",
    "name": "catch all and rethrow",
    "code": "#include <iostream>\nvoid work(){try{throw 7;}catch(int n){std::cout<<n;throw;}}\nint main(){try{work();}catch(...){std::cout<<\" handled\";}}",
    "output": "7 handled"
  }
];

for(const item of expandedTraceCases)test('extended trace agrees with native runtime: '+item.name,()=>{
 const engine=require('../assets/gearex-engine.js'),trace=engine.run(item.code,item.lang);
 assert.equal(engine.validate(item.code,item.lang).ok,true,JSON.stringify(engine.validate(item.code,item.lang).issues));
 assert.deepEqual(trace.errors,[],JSON.stringify(trace.errors));
 assert.equal(normalize(trace.steps.at(-1).output),item.output);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gearex-extended-'));
 try{const cpp=item.lang==='cpp',file=cpp?'main.cpp':'main.c';fs.writeFileSync(path.join(dir,file),item.code);command(cpp?'g++':'gcc',[cpp?'-std=c++20':'-std=c11',file,'-o','program'],dir);assert.equal(normalize(trace.steps.at(-1).output),normalize(command(path.join(dir,'program'),[],dir)));}
 finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('standalone STL range loops, vector constructors and sort agree with native C++',()=>{
 const engine=require('../assets/gearex-engine.js');
 const cases=vm.runInNewContext(source+'\nLESSONS.filter(l=>["cpp-vectors","cpp-array","cpp-algorithms"].includes(l.id))');
 const code='#include <iostream>\n#include <vector>\n#include <array>\n#include <algorithm>\nint main(){std::vector<int> a(3,4); a.push_back(2); std::sort(a.begin(),a.end()); for(int n:a) std::cout<<n<<" "; std::array<int,2> b{5,7}; for(auto n:b) std::cout<<n<<" ";}';
 for(const item of [...cases,{id:'standalone STL',code}]){
  const r=engine.run(item.code,'cpp');assert.deepEqual(r.errors,[],item.id+': '+JSON.stringify(r.errors));
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gearex-stl-'));
  try{fs.writeFileSync(path.join(dir,'main.cpp'),item.code);command('g++',['-std=c++20','main.cpp','-o','program'],dir);assert.equal(normalize(r.steps.at(-1).output),normalize(command(path.join(dir,'program'),[],dir)),item.id);}
  finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
});
