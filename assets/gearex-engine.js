/* GearEx Trace Engine — original, dependency-free educational interpreter.
 * No eval, Function constructor, external execution service, or network requests.
 * It intentionally supports a documented learning subset, not general programs. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.GearExEngine=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
'use strict';
const LABEL={py:'Python',js:'JavaScript',c:'C',cpp:'C++',java:'Java',cs:'C#',sql:'SQL'};
function detect(code,fallback='py'){
  const s=String(code||'');
  if(/^\s*(?:SELECT|WITH|CREATE\s+TABLE|INSERT\s+INTO|UPDATE\s+\w+|DELETE\s+FROM|DROP\s+TABLE)\b/im.test(s))return 'sql';
  if(/\busing\s+namespace\s+std\s*;|#include\s*<(?:iostream|vector|algorithm|cmath|bits\/stdc\+\+)>/.test(s))return 'cpp';
  if(/\b(?:Console\.(?:WriteLine|ReadLine|Read)|using\s+System\s*;|namespace\s+\w+|static\s+void\s+Main)\b/.test(s))return 'cs';
  if(/\b(?:System\.out\.(?:print|println)|public\s+class\s+\w+|@Override|System\.in|new\s+Scanner\s*\(|\w+\.nextInt\s*\()\b/.test(s))return 'java';
  if(/#include\s*<(?:iostream|vector|bits\/stdc\+\+|string|algorithm|cmath|iomanip|fstream|map|set|memory|array|utility)>|\busing\s+namespace\s+std\s*;|\btemplate\s*<|std::|\bcout\s*<<|\bcin\s*>>|\bgetline\s*\(/.test(s))return 'cpp';
  if(/#include\s*<\w+\.h>|\b(?:printf|scanf|getchar)\s*\(/.test(s))return 'c';
  if(/\b(?:console\.log\s*\(|prompt\s*\(|(?:const|let)\s+[A-Za-z_$]|function\s+\w+\s*\(|document\.)|=>/.test(s))return 'js';
  if(/\binput\s*\(/.test(s)||/^\s*(?:def\s+\w+|class\s+\w+\s*:|from\s+\w+\s+import|import\s+\w+|print\s*\(|for\s+\w+\s+in\s+|if\s+.+:|while\s+.+:)/m.test(s))return 'py';
  return LABEL[fallback]?fallback:'py';
}
const ERROR=message=>{throw new Error(message)};
const copy=v=>JSON.parse(JSON.stringify(v));
function lex(s){
  let i=0,t=[];s=String(s||'').trim();
  const re=/\s*(?:(\d+(?:\.\d+)?)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|([A-Za-z_$][\w$]*(?:::[A-Za-z_]\w*)*)|(===|!==|==|!=|<=|>=|\*\*|&&|\|\||\+\+|--|[+\-*/%<>=!&?:.,()[\]{}]))/y;
  while(i<s.length){
    re.lastIndex=i;const m=re.exec(s);
    if(!m)ERROR('This expression uses syntax outside the learning tracer: '+s.slice(i,Math.min(i+22,s.length)));
    t.push({type:m[1]?'num':m[2]?'str':m[3]?'id':'op',value:m[1]||m[2]||m[3]||m[4]});
    i=re.lastIndex;
  }
  return t;
}
function parseExpression(source){
  const list=lex(source);let p=0;
  const peek=()=>list[p]?.value,consume=(v)=>{const t=list[p++];if(v&&t?.value!==v)ERROR('Expected '+v+' in expression');return t;};
  const level={'||':1,or:1,'&&':2,and:2,'==':3,'===':3,'!=':3,'!==':3,'<':4,'>':4,'<=':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6,'**':7};
  const expr=(min=0)=>{
    let a,first=consume();if(!first)ERROR('Expected an expression');
    if(first.type==='num')a={k:'lit',v:Number(first.value)};
    else if(first.type==='str'){
      let raw=first.value.slice(1,-1).replace(/\\n/g,'\n').replace(/\\t/g,'\t').replace(/\\(["'\\])/g,'$1');
      a={k:'lit',v:raw};
    }else if(first.value==='('){a=expr(0);consume(')');}
    else if(first.value==='['){const args=[];while(peek()!==']'&&peek()!==undefined){args.push(expr(0));if(peek()!==',')break;consume(',');}consume(']');a={k:'array',items:args};}
    else if(first.value==='{'){
      const props=[];while(peek()!=='}'&&peek()!==undefined){
        const key=consume();let name=key.value;if(key.type==='str')name=name.slice(1,-1);
        consume(':');props.push([name,expr(0)]);if(peek()!==',')break;consume(',');
      }consume('}');a={k:'object',props};
    }
    else if(['-','+','!','not','&','*'].includes(first.value))a={k:'unary',op:first.value,a:expr(8)};
    else if(first.type==='id'){
      const values={true:true,false:false,True:true,False:false,None:null,null:null,undefined:null};
      a=Object.prototype.hasOwnProperty.call(values,first.value)?{k:'lit',v:values[first.value]}:{k:'name',name:first.value};
    }else ERROR('Could not understand expression near '+first.value);
    for(;;){
      if(peek()==='.'&&10>=min){consume('.');a={k:'get',a,key:{k:'lit',v:consume().value}};continue;}
      if(peek()==='['&&10>=min){consume('[');const key=expr(0);consume(']');a={k:'get',a,key};continue;}
      if(peek()==='('&&10>=min){consume('(');const args=[];while(peek()!==')'&&peek()!==undefined){args.push(expr(0));if(peek()!==',')break;consume(',');}consume(')');a={k:'call',callee:a,args};continue;}
      const op=peek(),prec=level[op];if(!prec||prec<min)break;
      consume();const b=expr(prec+(op==='**'?0:1));a={k:'binary',op,a,b};
    }
    return a;
  };
  const result=expr();
  if(p<list.length)ERROR('Cannot understand the remaining expression near '+list[p].value);
  return result;
}
function normalizedLines(code,lang){
  const lines=[];
  for(const [idx,raw] of String(code).split(/\r?\n/).entries()){
    if(lang==='py'){
      const value=raw.replace(/\t/g,'    ').trim();
      if(!value||value.startsWith('#')||value.startsWith('@'))continue;
      lines.push({line:idx+1,indent:raw.match(/^\s*/)[0].replace(/\t/g,'    ').length,value});
    }else{
      if(/^\s*(#include|#define|using\s+namespace|import\s+|package\s+)/.test(raw))continue;
      let part='',depthP=0,depthB=0,depthObj=0,quote='',escape=false;
      const flush=()=>{const v=part.trim();if(v&&!v.startsWith('//'))lines.push({line:idx+1,value:v});part='';};
      for(let i=0;i<raw.length;i++){
        const ch=raw[i];
        if(quote){part+=ch;if(escape)escape=false;else if(ch==='\\')escape=true;else if(ch===quote)quote='';continue;}
        if(ch==='"'||ch==="'"){quote=ch;part+=ch;continue;}
        if(ch==='/'&&raw[i+1]==='/'&&depthP===0){break;}
        if(ch==='(')depthP++;if(ch===')')depthP--;
        if(ch==='[')depthB++;if(ch===']')depthB--;
        if(ch==='{'&&depthP===0&&depthB===0){
          const before=part.trim();
          if(depthObj||/=\s*$/.test(before)){depthObj++;part+=ch;continue;}
          flush();lines.push({line:idx+1,value:'{'});continue;
        }
        if(ch==='}'&&depthP===0&&depthB===0){
          if(depthObj){depthObj--;part+=ch;continue;}
          flush();lines.push({line:idx+1,value:'}'});continue;
        }
        if(ch===';'&&depthP===0&&depthB===0&&depthObj===0){flush();continue;}
        part+=ch;
      }flush();
    }
  }return lines;
}
function kindOf(line,lang){
 const s=line.trim().replace(/:\s*$/,'');
 let m;
 if((m=/^else\s+if\s*\(([^)]*)\)\s*(.*)$/.exec(s)))return {kind:'elseif',condition:m[1],inline:m[2]};
 if((m=/^elif\s+(.+)$/.exec(s)))return {kind:'elseif',condition:m[1]};
 if(/^else\b/.test(s))return {kind:'else',inline:s.replace(/^else\s*/,'')};
 if((m=/^if\s*\(([^)]*)\)\s*(.*)$/.exec(s)))return {kind:'if',condition:m[1],inline:m[2]};
 if(lang==='py'&&(m=/^if\s+(.+)$/.exec(s)))return {kind:'if',condition:m[1]};
 if((m=/^while\s*\(([^)]*)\)\s*(.*)$/.exec(s)))return {kind:'while',condition:m[1],inline:m[2]};
 if(lang==='py'&&(m=/^while\s+(.+)$/.exec(s)))return {kind:'while',condition:m[1]};
 if((m=/^for\s*\(\s*([^)]*)\)\s*(.*)$/.exec(s)))return {kind:'for',spec:m[1],inline:m[2]};
 if(lang==='py'&&(m=/^for\s+(\w+)\s+in\s+(.+)$/.exec(s)))return {kind:'forin',variable:m[1],iterable:m[2]};
 if((m=/^for\s*\(\s*(?:let|const|var)\s+(\w+)\s+of\s+(.+)\)$/.exec(s)))return {kind:'forin',variable:m[1],iterable:m[2]};
 if(lang==='py'&&(m=/^def\s+(\w+)\(([^)]*)\)$/.exec(s)))return {kind:'func',name:m[1],params:m[2]};
 if((m=/^(?:(?:export|async)\s+)*function\s+(\w+)\s*\(([^)]*)\)$/.exec(s)))return {kind:'func',name:m[1],params:m[2]};
 if((m=/^(?:(?:public|private|protected|static|final|virtual|override|inline|const|async)\s+)*(?:(?:int|void|double|float|long|short|char|bool|boolean|string|String|auto|decimal|object|var|Task)\s+)?([A-Za-z_]\w*)\s*\(([^)]*)\)$/.exec(s))&&
    !/^(print|printf|scanf|getline|getchar|input|prompt|println|while|for|if|switch)$/.test(m[1]))return {kind:'func',name:m[1],params:m[2]};
 if(/^(?:(?:public|private|protected|static)\s+)*(?:class|struct|namespace|interface)\s+\w+/.test(s))return {kind:'class'};
 if(/^return(?:\s|$)/.test(s))return {kind:'return',expression:s.replace(/^return\s*/,'')};
 if(/^break\s*$/.test(s))return {kind:'break'};
 if(/^continue\s*$/.test(s))return {kind:'continue'};
 return {kind:'statement',text:s};
}
function parse(code,lang){
 const lines=normalizedLines(code,lang),root={kind:'block',body:[]};
 if(lang==='py'){
  function block(start,indent){
   const body=[];let i=start;
   while(i<lines.length){
    const row=lines[i];if(row.indent<indent)break;if(row.indent>indent)ERROR('Unexpected indentation at line '+row.line);
    const data=kindOf(row.value,'py');
    if(data.kind==='else'||data.kind==='elseif')break;
    const node={...data,line:row.line,text:row.value,body:[]};i++;
    if(['if','while','forin','func'].includes(node.kind)){
      if(lines[i]&&lines[i].indent>indent){const inner=block(i,lines[i].indent);node.body=inner.body;i=inner.end;}
      if(node.kind==='if'&&lines[i]&&lines[i].indent===indent&&/^(elif|else)\b/.test(lines[i].value)){
        const e=lines[i],other=kindOf(e.value,'py');i++;
        let detail={...other,line:e.line,text:e.value,body:[]};
        if(lines[i]&&lines[i].indent>indent){const inner=block(i,lines[i].indent);detail.body=inner.body;i=inner.end;}
        node.alternate=detail;
      }
    }
    body.push(node);
   }return {body,end:i};
  }
  if(!lines.length)return root;
  root.body=block(0,lines[0].indent).body;
 }else{
  let body=root.body,stack=[],pending=null,previous=null;
  for(const row of lines){
    if(row.value==='{'){stack.push({body,owner:pending});if(pending)body=pending.body;pending=null;continue;}
    if(row.value==='}'){const prev=stack.pop();if(prev){body=prev.body;previous=prev.owner||previous;}continue;}
    const data=kindOf(row.value,lang);
    if(data.kind==='else'||data.kind==='elseif'){
      const candidate=[...body].reverse().find(x=>x.kind==='if'||x.kind==='elseif');
      if(candidate){const alternate={...data,line:row.line,text:row.value,body:[]};candidate.alternate=alternate;pending=alternate;previous=alternate;}
      continue;
    }
    const node={...data,line:row.line,text:row.value,body:[]};
    if(node.inline&&['if','while','for','forin'].includes(node.kind))node.body=[{kind:'statement',text:node.inline,line:row.line,body:[]}];
    body.push(node);previous=node;
    pending=['func','class','if','for','forin','while'].includes(node.kind)&&!node.inline?node:null;
  }
 }
 return root;
}

/* C++ template teaching interpreter. This parser models a deliberately bounded
 * scalar/class-template subset. It never evaluates or compiles untrusted code. */

/* Single-file teaching preprocessor: no filesystem, network, eval or arbitrary JS.
 * Keep physical source line numbers; report unsupported directives explicitly. */
function preprocessCpp(source){
 const original=String(source),lines=original.split(/\r?\n/),out=Array(lines.length).fill(''),events=[],macros=new Map(),conditions=[];
 let line=1,blockComment=false,budget=0;
 const fail=message=>{throw Object.assign(new Error(message+' Use Compiler for full preprocessing.'),{line,kind:'unsupported'});};
 const ok=(value,message)=>{if(!value)fail(message);};
 const active=()=>conditions.every(c=>c.active);
 const tokens=s=>s.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*|\d+(?:\.\d+)?(?:[fF])?|##|\.\.\.|<<|>>|&&|\|\||==|!=|<=|>=|\+\+|--|\+=|-=|\*=|\/=|::|->|[^\s]/g)||[];
 const note=(message,expanded='')=>events.push({line,note:message,expanded});
 const clean=s=>{let q='',r='';for(let i=0;i<s.length;i++){
   const c=s[i],n=s[i+1];if(blockComment){if(c==='*'&&n==='/'){r+=' ';i++;blockComment=false;}continue;}
   if(q){r+=c;if(c==='\\'&&n!==undefined){r+=n;i++;}else if(c===q)q='';continue;}
   if(c==='"'||c==="'"){q=c;r+=c;continue;}
   if(c==='/'&&n==='/')break;
   if(c==='/'&&n==='*'){blockComment=true;r+=' ';i++;continue;}r+=c;
 }return r;};
 function expand(ts,disabled=new Set(),depth=0){
   ok(depth<=24,'Macro expansion nesting limit reached.');const result=[];
   for(let i=0;i<ts.length;i++){
     ok(++budget<=40000,'Macro expansion work limit reached.');
     const t=ts[i],m=macros.get(t);
     if(!m||disabled.has(t)){result.push(t);continue;}
     const next=new Set(disabled);next.add(t);
     if(m.params===null){result.push(...expand(m.body,next,depth+1));continue;}
     if(ts[i+1]!=='('){result.push(t);continue;}
     i+=2;let d=0,arg=[],args=[],closed=false;
     for(;i<ts.length;i++){const a=ts[i];if(a===')'&&d===0){if(arg.length||args.length||m.params.length)args.push(arg);closed=true;break;}
       if(a===','&&d===0){args.push(arg);arg=[];continue;}
       if(a==='(')d++;if(a===')')d--;arg.push(a);}
     ok(closed,'Macro invocation must close on the same logical line.');
     ok(args.length===m.params.length,'Macro '+t+' expects '+m.params.length+' arguments.');
     const values=new Map(m.params.map((p,k)=>[p,expand(args[k],disabled,depth+1)]));
     result.push(...expand(m.body.flatMap(x=>values.has(x)?values.get(x):[x]),next,depth+1));
   }
   ok(result.length<=6000,'Expanded line token limit reached.');return result;
 }
 function condition(expr){
   let ts=tokens(expr),a=[];
   for(let i=0;i<ts.length;i++){
     if(ts[i]!=='defined'){a.push(ts[i]);continue;}
     const par=ts[i+1]==='(';if(par)i++;const name=ts[++i];ok(/^[A-Za-z_]\w*$/.test(name||''),'Invalid defined operand.');
     if(par)ok(ts[++i]===')','Invalid defined expression.');ok(!/^__/.test(name),'Implementation-defined predefined macros are not modeled.');a.push(macros.has(name)?'1':'0');
   }
   ts=expand(a);let p=0;
   const prec={'||':1,'&&':2,'==':3,'!=':3,'<':4,'>':4,'<=':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6};
   function read(min=0){let t=ts[p++],x;
     if(t==='('){x=read();ok(ts[p++]===')','Unclosed conditional expression.');}
     else if(['!','+','-'].includes(t))x={op:t,a:read(7)};
     else if(/^(?:0|[1-9]\d*)$/.test(t||'')){const n=Number(t);ok(Number.isSafeInteger(n),'Conditional integer exceeds the safe range.');x={n};}
     else if(/^[A-Za-z_]\w*$/.test(t||'')){ok(!/^__/.test(t),'Implementation-defined predefined macros are not modeled: '+t);x={n:0};}
     else fail('Unsupported conditional expression token '+(t||'(end)')+'.');
     while(prec[ts[p]]>=min&&prec[ts[p]]){const op=ts[p++];x={op,a:x,b:read(prec[op]+1)};}return x;
   }
   function calculate(x){if('n'in x)return x.n;const l=calculate(x.a);if(!x.b)return x.op==='!'?Number(!l):x.op==='-'?-l:l;
     if(x.op==='&&'&&!l)return 0;if(x.op==='||'&&l)return 1;const r=calculate(x.b);
     if(['/', '%'].includes(x.op))ok(r!==0,'Division by zero in #if.');
     const n=({'||':()=>Number(Boolean(l||r)),'&&':()=>Number(Boolean(l&&r)),'==':()=>Number(l===r),'!=':()=>Number(l!==r),'<':()=>Number(l<r),'>':()=>Number(l>r),'<=':()=>Number(l<=r),'>=':()=>Number(l>=r),'+':()=>l+r,'-':()=>l-r,'*':()=>l*r,'/':()=>Math.trunc(l/r),'%':()=>l%r})[x.op]();
     ok(Number.isSafeInteger(n),'Conditional arithmetic exceeds the safe range.');return n;
   }
   const ast=read();ok(p===ts.length,'Unsupported remainder in conditional expression.');return Boolean(calculate(ast));
 }
 try{
   ok(original.length<=24000,'Source exceeds preprocessing limit.');
   for(let i=0;i<lines.length;i++){
     line=i+1;let raw=lines[i];
     if(/^\s*#/.test(raw)){while(/\\\s*$/.test(raw)){ok(i+1<lines.length,'Unfinished directive continuation.');raw=raw.replace(/\\\s*$/,'')+lines[++i];}}
     const s=clean(raw),m=/^\s*#\s*(\w+)\b(.*)$/.exec(s);
     if(!m){if(!active())continue;if(/^\s*#/.test(s))fail('Malformed preprocessor directive.');
       const before=tokens(s),after=expand(before);if(before.join('\0')!==after.join('\0')){
         const expanded=after.join(' ');out[line-1]=expanded;note('Expand macro tokens on line '+line+'.',expanded);
       }else out[line-1]=s;continue;}
     const [,cmd,rest]=m,arg=rest.trim();
     if(['if','ifdef','ifndef'].includes(cmd)){
       const parent=active();let yes=false;
       if(parent){if(cmd==='if')yes=condition(arg);else{ok(/^[A-Za-z_]\w*$/.test(arg),'Invalid #'+cmd+' operand.');ok(!/^__/.test(arg),'Implementation-defined predefined macros are not modeled.');yes=macros.has(arg);if(cmd==='ifndef')yes=!yes;}}
       conditions.push({parent,active:parent&&yes,taken:yes,otherwise:false});note('#'+cmd+' '+arg+' → '+(parent&&yes?'active':'skipped')+'.');continue;
     }
     if(['elif','else','endif'].includes(cmd)){
       ok(conditions.length,'Unmatched #'+cmd+'.');const c=conditions.at(-1);
       if(cmd==='endif'){ok(!arg,'Unexpected tokens after #endif.');conditions.pop();note('End conditional compilation block.');continue;}
       ok(!c.otherwise,'Directive follows #else.');
       if(cmd==='else'){ok(!arg,'Unexpected tokens after #else.');c.otherwise=true;}
       const yes=c.parent&&!c.taken&&(cmd==='else'||condition(arg));c.active=yes;c.taken||=yes;note('#'+cmd+(arg?' '+arg:'')+' → '+(yes?'active':'skipped')+'.');continue;
     }
     if(!active())continue;
     if(cmd==='include'){ok(/^(?:<[A-Za-z0-9_./+]+>|"[^"]+")$/.test(arg),'Only literal include names are supported.');ok(!arg.startsWith('"'),'Local header contents cannot be loaded in the single-file visualizer.');out[line-1]='#include '+arg;continue;}
     if(cmd==='define'){
       const def=/^([A-Za-z_]\w*)(.*)$/.exec(arg);ok(def,'Invalid macro name.');const name=def[1];let tail=def[2],params=null;
       ok(!/^__/.test(name),'Reserved predefined macro names are outside this subset.');
       if(tail.startsWith('(')){const end=tail.indexOf(')');ok(end!==-1,'Unclosed macro parameter list.');params=tail.slice(1,end).trim()?tail.slice(1,end).split(',').map(x=>x.trim()):[];ok(params.every(x=>/^[A-Za-z_]\w*$/.test(x))&&new Set(params).size===params.length,'Only named, non-variadic macro parameters are supported.');tail=tail.slice(end+1);}
       const body=tokens(tail);ok(!body.some(x=>['#','##','...'].includes(x)),'Stringification, token pasting and variadic macros are not supported.');
       if(macros.has(name)){const old=macros.get(name);ok(JSON.stringify(old)===JSON.stringify({params,body}),'Conflicting macro redefinition: '+name);}
       macros.set(name,{params,body});note('Define '+(params===null?'object-like':'function-like')+' macro '+name+(params?'('+params.join(', ')+')':'')+'.',body.join(' '));continue;
     }
     if(cmd==='undef'){ok(/^[A-Za-z_]\w*$/.test(arg),'Invalid #undef operand.');macros.delete(arg);note('Remove macro '+arg+'.');continue;}
     if(cmd==='pragma'&&arg==='once'){note('#pragma once has no additional effect in a single source file.');continue;}
     if(cmd==='error')fail('Active #error: '+arg);
     fail('Unsupported #'+cmd+' directive'+(arg?' '+arg:'')+'.');
   }
   ok(!blockComment,'Unclosed block comment.');ok(!conditions.length,'Unclosed conditional compilation block.');
   return {source:out.join('\n'),events,issues:[]};
 }catch(e){return {source:out.join('\n'),events,issues:[{line:e.line||line,message:String(e.message||e),kind:e.kind||'unsupported'}]};}
}

function hasCppTemplates(code){
 return /\btemplate\s*<|\b(?:try\s*\{|catch\s*\(|throw\b)|\b(?:std::)?(?:is_integral_v|is_floating_point_v|is_same_v|is_arithmetic_v|is_pointer_v|is_integral|is_floating_point|is_same|is_arithmetic|is_pointer)\s*<|\bstd::(?:vector|array)\s*</.test(String(code).replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,' '));
}
function cppTemplateTrace(source,parseOnly=false){
 const steps=[],warnings=[],errors=[],frames=[{name:'Global',vars:Object.create(null),bindings:Object.create(null)}],lines=String(source).split(/\r?\n/);
 let output='',line=1,depth=0,work=0,unwinding=0;
 const handled=[];
 class CppThrown{constructor(value){this.value=value;}}
 const exceptionBase={'std::exception':null,'std::logic_error':'std::exception','std::runtime_error':'std::exception','std::invalid_argument':'std::logic_error','std::domain_error':'std::logic_error','std::length_error':'std::logic_error','std::out_of_range':'std::logic_error','std::range_error':'std::runtime_error','std::overflow_error':'std::runtime_error','std::underflow_error':'std::runtime_error','std::bad_alloc':'std::exception','std::bad_cast':'std::exception'};
 const exceptionParent=name=>Object.hasOwn(exceptionBase,name)?exceptionBase[name]:customErrors[name];
 const isException=name=>Object.hasOwn(exceptionBase,name)||Object.hasOwn(customErrors,name);
 const customErrors=Object.create(null);
 const exceptionMatches=(from,to)=>{for(let n=from;n;n=exceptionParent(n)){if(n===to)return true;}return false;};
 const fail=(message,at=line,kind='unsupported')=>{const e=new Error(message);e.line=at;e.kind=kind;throw e;};
 const requireOk=(ok,msg,at=line,kind='unsupported')=>{if(!ok)fail(msg,at,kind);};
 const cleanSource=String(source).replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,' ');
 const feature=/\btemplate\s*</.test(cleanSource)?'template':/\b(?:try\s*\{|throw\b|catch\s*\()/.test(cleanSource)?'exception':'standard-library';
 const result=()=>({lang:'cpp',mode:'cpp-template-subset',feature,steps,warnings,errors,pendingInput:null,consumedInputs:0,lines});
 const scalarTypes=new Set(['int','long','short','double','float','bool','char','void','auto','std::size_t','size_t','std::string','string','char*']);
 const integer=t=>['int','long','short','std::size_t','size_t','char','bool'].includes(t);
 const numeric=t=>integer(t)||t==='double'||t==='float';
 const norm=t=>t==='string'?'std::string':t==='size_t'?'std::size_t':t;
 const v=(type,value)=>({type:norm(type),value});
 const show=x=>x===null?'uninitialized':x?.object?x.type+' { '+Object.entries(x.object.fields).map(([k,a])=>k+': '+show(a)).join(', ')+' }':x?.exception?x.type+'("'+x.value+'")':x?.array?'['+x.array.map(show).join(', ')+']':x?.pack?'['+x.pack.map(show).join(', ')+']':x?.type==='bool'?(x.value?'true':'false'):String(x?.value??'');
 const stream=x=>x.type==='bool'?(x.value?'1':'0'):show(x);
 function snapshot(at,note){
   if(++work>550)fail('Template trace step limit reached.',at);
   steps.push({line:at,note,frames:frames.map(f=>({name:f.name,vars:Object.fromEntries([...Object.entries(f.bindings).map(([k,x])=>['template '+k,Array.isArray(x)?x.join(', '):String(x)]),...Object.entries(f.object?.fields||{}).map(([k,x])=>['this.'+k,show(x)]),...Object.entries(f.vars).map(([k,x])=>[k,show(f.aliases?.[k]?f.aliases[k][0][f.aliases[k][1]]:x)]).concat(Object.entries(f.aliases||{}).map(([k,slot])=>['ref '+k,slot[1]+' (caller variable)']))])})),heap:[],output});
 }
 try{
  requireOk(source.length<=9000,'Template trace source exceeds 9,000 characters.');
  const tokens=[];let pos=0,ln=1;
  const re=/#[^\r\n]*|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|\s+|"(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'|\d+(?:\.\d+)?(?:[fF])?|[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*|::|\.{3}|<<|>>|==|!=|<=|>=|&&|\|\||\+=|-=|\+\+|--|[{}()[\];,:.?<>+\-*/%&=!~]/gy;
  while(pos<source.length){
   re.lastIndex=pos;const m=re.exec(source);if(!m)fail('Unsupported C++ template syntax near '+source.slice(pos,pos+18),ln);
   const t=m[0],start=ln;ln+=(t.match(/\n/g)||[]).length;pos=re.lastIndex;
   if(/^\s|^\/[/*]/.test(t))continue;
   if(t[0]==='#'){requireOk(/^#\s*include\s*[<"][^>"]+[>"]\s*$/.test(t),'Only include directives are supported in template traces.',start);continue;}
   tokens.push({t,line:start});if(tokens.length>6000)fail('Template token limit reached.',start);
  }
  let i=0;const peek=(n=0)=>tokens[i+n]?.t,at=()=>tokens[i]?.line||lines.length;
  const take=()=>{if(i>=tokens.length)fail('Unexpected end of C++ template source.',at(),'syntax');line=at();return tokens[i++].t;};
  const eat=t=>peek()===t?(take(),true):false;
  const need=t=>{if(!eat(t))fail('Expected "'+t+'", found "'+(peek()||'end of source')+'".',at(),'syntax');};
  const ident=()=>{const a=take();requireOk(/^[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*$/.test(a),'Expected an identifier.');requireOk(!['__proto__','prototype','constructor'].includes(a),'Reserved identifier is outside this tracer.');return a;};
  const angleEnd=()=>{if(peek()==='>>'){tokens.splice(i,1,{t:'>',line:at()},{t:'>',line:at()});}need('>');};
  function type(){
   const immutable=eat('const');let name=ident();
   if(eat('<')){const args=[];if(peek()!=='>'&&peek()!=='>>'){do{args.push(typeArg());}while(eat(','));}angleEnd();name+='<'+args.join(',')+'>';}
   if(eat('*'))name+='*';
   // A reference may be read as a scalar, but reference parameters are rejected below.
   const ref=eat('&');return {name:norm(name),ref,immutable};
  }
  function typeArg(){if(/^\d+$/.test(peek()||''))return take();const t=type();requireOk(!t.immutable&&!t.ref,'Qualified and reference template arguments are outside this subset.');return t.name;}
  function angleArgs(){need('<');const args=[];if(peek()!=='>'&&peek()!=='>>'){do{args.push(typeArg());}while(eat(','));}angleEnd();return args;}
  function templateParams(){
   need('template');need('<');const list=[];
   if(peek()!=='>'){do{
     const kind=ident(),pack=eat('...'),name=ident();let def=null;
     if(eat('='))def=typeArg();
     requireOk(['class','typename','int','std::size_t','size_t','std::integral','std::floating_point'].includes(kind),'Unsupported template parameter kind: '+kind);
     requireOk(!pack||['class','typename'].includes(kind),'Only type parameter packs are supported.');
     list.push({kind,name,pack,def});
   }while(eat(','));}
   angleEnd();requireOk(list.filter(p=>p.pack).length<=1&&(!list.some(p=>p.pack)||list.at(-1).pack),'Only a final type parameter pack is supported.');return list;
  }
  const precedence={'||':1,'&&':2,'==':3,'!=':3,'<':4,'>':4,'<=':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6};
  function expression(min=0){
   const loc=at();let x,t=take();
   if(t==='('){
     if(eat('...')){const op=take(),arg=expression();need(')');x={k:'fold',op,arg,init:null,right:false,line:loc};}
     else{
       x=expression();
       if(eat('...'))fail('Unsupported fold expression.',loc);
       // expression stops at operator followed by ellipsis.
       if(precedence[peek()]&&peek(1)==='...'){
         const op=take();need('...');if(peek()===')')x={k:'fold',op,arg:x,init:null,right:true,line:loc};
         else{need(op);x={k:'fold',op,init:x,arg:expression(),right:false,line:loc};}
       }
       need(')');
     }
   }else if(['!','-','+'].includes(t))x={k:'unary',op:t,a:expression(7),line:loc};
   else if(/^\d/.test(t)){x={k:'lit',value:v(/[fF]$/.test(t)?'float':t.includes('.')?'double':'int',Number(t.replace(/[fF]$/,''))),line:loc};}
   else if(t[0]==='"'||t[0]==="'"){
     let text=t.slice(1,-1);requireOk(!/\\(?![nt"'\\])/.test(text),'Unsupported escape sequence.',loc);
     text=text.replace(/\\([nt"'\\])/g,(_,c)=>c==='n'?'\n':c==='t'?'\t':c);
     requireOk(t[0]!=="'"||text.length===1,'Only single-character literals are supported.',loc);
     x={k:'lit',value:v(t[0]==="'"?'char':'char*',text),line:loc};
   }else if(t==='true'||t==='false')x={k:'lit',value:v('bool',t==='true'),line:loc};
   else{
     requireOk(/^[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*$/.test(t),'Expected an expression near '+t,loc);
     x={k:'name',name:t,line:loc};
     // Only parse explicit arguments if the closing angle is followed by a call or scope.
     if(peek()==='<'){
       const save=i;let end=i+1,dep=1;
       while(end<tokens.length&&dep&&end-save<50){const a=tokens[end++].t;if(a==='<')dep++;else if(a==='>')dep--;else if(a==='>>')dep-=2;else if([';','{','}','(',')'].includes(a))break;}
       if(dep===0&&(['(','::'].includes(tokens[end]?.t)||/^(?:std::)?(?:is_integral_v|is_floating_point_v|is_same_v|is_arithmetic_v|is_pointer_v)$/.test(t)))x.explicit=angleArgs();
     }
   }
   for(;;){
     if(eat('::')){x={k:'static',owner:x,name:ident(),line:loc};continue;}
     if(eat('.')){x={k:'member',owner:x,name:ident(),line:loc};continue;}
     if(eat('[')){const key=expression();need(']');x={k:'index',owner:x,key,line:loc};continue;}
     if(eat('(')){const args=[];if(peek()!==')'){do{args.push(expression());}while(eat(','));}need(')');x={k:'call',callee:x,args,line:loc};continue;}
     const op=peek(),p=precedence[op];if(!p||p<min||peek(1)==='...')break;take();x={k:'binary',op,a:x,b:expression(p+1),line:loc};
   }
   if(min===0&&eat('?')){const yes=expression();need(':');x={k:'choice',test:x,yes,no:expression(),line:loc};}
   return x;
  }
  function parameters(){
   need('(');const list=[];
   if(peek()==='void'&&peek(1)===')')take();
   else if(peek()!==')'){do{const t=type(),pack=eat('...'),name=ident();requireOk(!pack||!t.ref,'Reference parameter packs are outside this subset.');list.push({type:t.name,pack,name,ref:t.ref,immutable:t.immutable});}while(eat(','));}
   need(')');return list;
  }
  function body(){need('{');const nodes=[];while(peek()!=='}'){if(!peek())fail('Unclosed function body.',at(),'syntax');nodes.push(statement());}need('}');return nodes;}
  function typeOfCatch(){return type();}
  function statement(){
   const loc=at();
   if(eat('{')){i--;return {k:'block',nodes:body(),line:loc};}
   if(eat('try')){const nodes=body(),handlers=[];while(eat('catch')){const row=line;need('(');let type=null,name=null,byRef=false,immutable=false;if(!eat('...')){const t=typeOfCatch();type=t.name;byRef=t.ref;immutable=t.immutable;if(peek()!==')')name=ident();}need(')');handlers.push({type,name,byRef,immutable,nodes:body(),line:row});}requireOk(handlers.length&&handlers.every((h,j)=>h.type!==null||j===handlers.length-1),'try requires handlers; catch(...) must be last.',loc);return {k:'try',nodes,handlers,line:loc};}
   if(eat('throw')){const expr=peek()===';'?null:expression();need(';');return {k:'throw',expr,line:loc};}
   if(eat('static_assert')){need('(');const test=expression();if(eat(',')){const msg=take();requireOk(msg[0]==='"','static_assert message must be a string.');}need(')');need(';');return {k:'assert',test,line:loc};}
   if(eat('for')){need('(');const t=type();requireOk(!t.ref,'Reference range loops are outside this subset.');const name=ident();need(':');const iterable=expression();need(')');return {k:'range',type:t.name,name,iterable,body:statement(),line:loc};}
   if(eat('while')){need('(');const test=expression();need(')');return {k:'while',test,body:statement(),line:loc};}
   if(eat('return')){const expr=peek()===';'?null:expression();need(';');return {k:'return',expr,line:loc};}
   if(eat('if')){eat('constexpr');need('(');const test=expression();need(')');const yes=statement(),no=eat('else')?statement():null;return {k:'if',test,yes,no,line:loc};}
   if(['std::cout','cout'].includes(peek())){take();const args=[];do{need('<<');args.push(expression());}while(peek()==='<<');need(';');return {k:'print',args,line:loc};}
   if(/^[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*$/.test(peek()||'')){
     const save=i;let t=null;
     // Distinguish declarations from expressions without treating comparisons as types.
     if(/^[A-Za-z_]\w*$/.test(peek(1)||'')||peek(1)==='<'){
       try{t=type();}catch{t=null;}
       if(t&&/^[A-Za-z_]\w*$/.test(peek()||'')){
         const name=ident();requireOk(!t.ref,'Local reference declarations are outside this subset.');let init=null,args=null,style='default';
         if(eat('=')){if(eat('{')){style='list';args=[];if(peek()!=='}'){do{args.push(expression());}while(eat(','));}need('}');}else init=expression();}
         else if(eat('(')){style='paren';args=[];if(peek()!==')'){do{args.push(expression());}while(eat(','));}need(')');}
         else if(eat('{')){style='list';args=[];if(peek()!=='}'){do{args.push(expression());}while(eat(','));}need('}');}
         need(';');return {k:'decl',type:t.name,name,init,args,style,immutable:t.immutable,line:loc};
       }
     }
     i=save;
   }
   const expr=expression();
   if(peek()==='++'||peek()==='--'){const op=take();need(';');return {k:'assign',target:expr,value:{k:'lit',value:v('int',op==='++'?1:-1),line:loc},add:true,line:loc};}
   if(eat('=')){const value=expression();need(';');return {k:'assign',target:expr,value,line:loc};}
   if(eat('+=')){const value=expression();need(';');return {k:'assign',target:expr,value,add:true,line:loc};}
   need(';');requireOk(expr.k==='call','Only calls, declarations, assignments, conditionals and returns are supported here.',loc);return {k:'expr',expr,line:loc};
  }
  const funcs=Object.create(null),classes=Object.create(null);
  function functionDef(tparams,t,name,loc){
    const spec=peek()==='<'?angleArgs():null,params=parameters();eat('const');const noThrow=eat('noexcept');
    return {name,type:t.name,ref:t.ref,tparams,spec,params,noThrow,nodes:body(),line:loc};
  }
  function classDef(tparams,loc){
    const category=take(),name=ident(),spec=peek()==='<'?angleArgs():null;
    if(eat(':')){requireOk(tparams===null&&eat('public'),'Only public standard-exception inheritance is modeled.',loc);const base=ident();requireOk(isException(base),'Only standard exception inheritance is modeled.',loc);need('{');need('public');need(':');need('using');const inherited=ident();requireOk(inherited===base+'::'+base.split('::').at(-1),'Only inherited exception constructors are modeled.',loc);need(';');need('}');need(';');customErrors[name]=base;return;}
    need('{');const fields=[],methods=[],ctors=[];let destructor=null,access=category==='class'?'private':'public';
    while(peek()!=='}'){
      const row=at();if(['public','private','protected'].includes(peek())&&peek(1)===':'){access=take();take();continue;}
      const isStatic=eat('static');eat('constexpr');eat('explicit');
      if(eat('~')){requireOk(ident()===name,'Destructor name must match class.',row);need('(');need(')');eat('noexcept');requireOk(!destructor,'Duplicate destructor.',row);destructor={name:'~'+name,type:'void',tparams:null,params:[],noThrow:true,nodes:body(),line:row,access};continue;}
      if(peek()===name&&peek(1)==='('){
        take();const params=parameters(),initializers=[];
        if(eat(':')){do{const field=ident();need('(');const expr=expression();need(')');initializers.push({field,expr});}while(eat(','));}
        ctors.push({name,type:'void',tparams:null,params,nodes:body(),initializers,line:row,access});continue;
      }
      const t=type(),member=ident();
      if(peek()==='('){const method=functionDef(null,t,member,row);method.isStatic=isStatic;method.access=access;methods.push(method);}
      else{requireOk(!isStatic&&!t.ref&&!t.immutable,'Static, const or reference fields are outside this subset.',row);let init=null,zero=false;if(eat('='))init=expression();else if(eat('{')){need('}');zero=true;}need(';');fields.push({name:member,type:t.name,init,zero,line:row,access});}
    }
    need('}');need(';');(classes[name]??=[]).push({name,tparams,spec,fields,methods,ctors,destructor,category,line:loc});
  }
  while(peek()){
   const loc=at();
   if(eat('using')){if(eat('namespace'))requireOk(ident()==='std','Only using namespace std is supported.',loc);else requireOk(['std::cout','std::endl','std::string'].includes(ident()),'This using declaration is outside the template subset.',loc);need(';');continue;}
   const tp=peek()==='template'?templateParams():null;
   if(['class','struct'].includes(peek())){classDef(tp,loc);continue;}
   eat('constexpr');eat('inline');const t=type(),name=ident(),f=functionDef(tp,t,name,loc);(funcs[name]??=[]).push(f);
  }
  requireOk(funcs.main?.length===1&&!funcs.main[0].tparams,'A single ordinary main() function is required.',1);
  if(parseOnly)return result();
  const active=()=>frames.at(-1);
  const bindings=()=>active().bindings;
  function substitute(t,b=bindings()){
   if(Object.hasOwn(b,t)){requireOk(!Array.isArray(b[t]),'A parameter pack requires a supported fold.');return norm(String(b[t]));}
   if(t.endsWith('*')&&Object.hasOwn(b,t.slice(0,-1)))return b[t.slice(0,-1)]+'*';
   return norm(t.replace(/\b[A-Za-z_]\w*\b/g,k=>Object.hasOwn(b,k)&&!Array.isArray(b[k])?String(b[k]):k));
  }
  function convert(x,t){
   t=norm(t);if(t==='auto'||t===x.type)return x;
   if(x.exception&&exceptionMatches(x.type,t))return x;
   if(t==='std::string'&&x.type==='char*')return v(t,x.value);
   if(numeric(t)&&numeric(x.type)){
     const n=x.type==='char'?x.value.charCodeAt(0):Number(x.value);
     if(t==='bool')return v(t,Boolean(n));if(t==='char')return v(t,String.fromCharCode(Math.trunc(n)&255));
     const value=integer(t)?Math.trunc(n):t==='float'?Math.fround(n):n;
     requireOk(Number.isFinite(value)&&(!integer(t)||Number.isSafeInteger(value)),'Numeric value outside the teaching tracer range.');return v(t,value);
   }
   fail('Cannot convert '+x.type+' to '+t+' in this template trace.',line,'semantic');
  }
  function zero(t){
   if(numeric(t))return v(t,t==='bool'?false:t==='char'?'\0':0);
   if(t==='std::string')return v(t,'');
   const m=/^std::array<([^,]+),(\d+)>$/.exec(t);if(m){const n=Number(m[2]);requireOk(n<=80,'Array size exceeds template teaching limit (80).');return {type:t,array:Array.from({length:n},()=>zero(m[1]))};}
   fail('No supported default initialization for '+t);
  }
  function lookup(name){
   const f=active();
   if(Object.hasOwn(f.vars,name)){const value=f.aliases?.[name]?f.aliases[name][0][f.aliases[name][1]]:f.vars[name];requireOk(value!==null,'Read of an uninitialized variable: '+name,line,'runtime');return value;}
   if(f.object&&Object.hasOwn(f.object.fields,name)){requireOk(f.object.fields[name]!==null,'Read of an uninitialized field: '+name,line,'runtime');return f.object.fields[name];}
   if(Object.hasOwn(f.bindings,name)&&/^\d+$/.test(String(f.bindings[name])))return v('int',Number(f.bindings[name]));
   if(['std::endl','endl'].includes(name))return v('char','\n');
   fail('Unknown variable '+name+'.',line,'semantic');
  }
  function targetSlot(node,readOnly=false){
   if(node.k==='name'){
     const f=active();if(Object.hasOwn(f.vars,node.name)){requireOk(readOnly||!f.readonly?.has(node.name),'Cannot modify const variable '+node.name,line,'semantic');return f.aliases?.[node.name]||[f.vars,node.name,f.types[node.name]];}
     if(f.object&&Object.hasOwn(f.object.fields,node.name))return [f.object.fields,node.name,f.object.types[node.name]];
   }
   if(node.k==='index'){requireOk(readOnly||node.owner.k!=='name'||!active().readonly?.has(node.owner.name),'Cannot modify a const container.');const owner=evaluate(node.owner),key=evaluate(node.key);const j=checkedIndex(owner,key);return [owner.array,j,owner.element||owner.array[j].type];}
   if(node.k==='member'){const owner=evaluate(node.owner);if(owner.object&&Object.hasOwn(owner.object.fields,node.name)){requireOk(owner.object.def.fields.find(x=>x.name===node.name)?.access==='public','Field is not public: '+node.name,line,'semantic');return [owner.object.fields,node.name,owner.object.types[node.name]];}}
   fail('Assignment target outside this template subset.');
  }
  const truth=x=>{requireOk(numeric(x.type),'Condition must have a supported scalar type.');return x.type==='char'?x.value.charCodeAt(0)!==0:Boolean(x.value);};
  function binary(op,a,b){
   if(['&&','||'].includes(op))return v('bool',op==='&&'?truth(a)&&truth(b):truth(a)||truth(b));
   if(op==='+'&&(a.type==='std::string'||b.type==='std::string')&&['std::string','char*','char'].includes(a.type)&&['std::string','char*','char'].includes(b.type))return v('std::string',String(a.value)+String(b.value));
   if(['<','>','<=','>=','==','!='].includes(op)&&a.type==='std::string'&&b.type==='std::string')return v('bool',op==='<'?a.value<b.value:op==='>'?a.value>b.value:op==='<='?a.value<=b.value:op==='>='?a.value>=b.value:op==='=='?a.value===b.value:a.value!==b.value);
   requireOk(numeric(a.type)&&numeric(b.type),'Operator '+op+' requires compatible numeric or supported string operands.');
   const type=a.type==='double'||b.type==='double'?'double':a.type==='float'||b.type==='float'?'float':a.type==='std::size_t'||b.type==='std::size_t'?'std::size_t':a.type==='long'||b.type==='long'?'long':'int';
   const x=convert(a,type).value,y=convert(b,type).value;
   if(op==='<'||op==='>'||op==='<='||op==='>='||op==='=='||op==='!=')return v('bool',op==='<'?x<y:op==='>'?x>y:op==='<='?x<=y:op==='>='?x>=y:op==='=='?x===y:x!==y);
   requireOk(!['/','%'].includes(op)||y!==0,'Division by zero.',line);
   requireOk(op!=='%'||integer(type),'Remainder requires integral operands.');
   let z=op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:x%y;
   if(integer(type))z=Math.trunc(z);if(type==='float')z=Math.fround(z);
   requireOk(Number.isFinite(z)&&(!integer(type)||Number.isSafeInteger(z))&&(type!=='int'||z>=-2147483648&&z<=2147483647),'Arithmetic result exceeds the supported scalar range.');
   return v(type,z);
  }
  function bindParams(def,explicit,args,slots=[]){
   const b=Object.create(null),tp=def.tparams||[];
   if(explicit&&def.tparams===null)return null;
   if(def.spec){if(!explicit||def.spec.join(',')!==explicit.join(','))return null;}
   let j=0;for(const p of tp){
     if(p.pack){if(explicit&&j<explicit.length)return null;continue;}
     if(explicit&&j<explicit.length)b[p.name]=substitute(explicit[j++]);
   }
   if(explicit&&j!==explicit.length&&!def.spec)return null;
   let k=0,rank=0;
   for(const p of def.params){
     const tpEntry=tp.find(t=>t.name===p.type);
     if(p.pack){if(!tpEntry?.pack)return null;b[p.type]=args.slice(k).map(x=>x.type);k=args.length;break;}
     if(k>=args.length)return null;
     const a=args[k++];
     if(tpEntry){
       if(Object.hasOwn(b,p.type)){
         if(b[p.type]!==a.type&&!explicit)return null;
       }else b[p.type]=a.type;
     }
   }
   if(k!==args.length)return null;
   for(const p of tp){
     if(!Object.hasOwn(b,p.name)&&p.def!==null)b[p.name]=substitute(p.def,b);
     if(!Object.hasOwn(b,p.name))return null;
     const val=b[p.name];
     if(p.kind==='std::integral'&&!integer(val))return null;
     if(p.kind==='std::floating_point'&&!['float','double'].includes(val))return null;
     if(['int','std::size_t','size_t'].includes(p.kind)&&!/^\d+$/.test(val))return null;
   }
   const values=[];k=0;
   try{for(const p of def.params){
     if(p.pack){values.push({name:p.name,value:{type:'pack',pack:args.slice(k)}});k=args.length;continue;}
     const target=substitute(p.type,b),a=args[k],slot=slots[k++];if(target!==a.type)rank++;
     if(p.ref&&!p.immutable&&(!slot||slot.readonly||slot[2]!==target))return null;
     if((a.object||a.array||a.iterator)&&!p.ref)return null;
     const alias=p.ref&&slot&&slot[2]===target?slot:null;
     values.push({name:p.name,value:convert(a,target),alias,immutable:p.immutable});
   }}catch{return null;}
   return {def,b,values,rank};
  }
  function selectFunction(name,explicit,args,slots=[]){
   const group=funcs[name]||[];
   const candidates=group.map(f=>bindParams(f,explicit,args,slots)).filter(Boolean);
   // Explicit specializations are chosen only after matching the primary template.
   if(!explicit)for(const candidate of candidates.slice()){
     const parameters=candidate.def.tparams;if(!parameters?.length||parameters.some(p=>p.pack))continue;
     const deduced=parameters.map(p=>candidate.b[p.name]);
     for(const f of group.filter(f=>f.spec&&f.tparams?.length===0&&f.spec.join(',')===deduced.join(','))){const specialized=bindParams(f,deduced,args,slots);if(specialized)candidates.push(specialized);}
   }
   requireOk(candidates.length,'No matching template or function overload for '+name+'('+args.map(x=>x.type).join(', ')+').',line);
   candidates.sort((a,b)=>a.rank-b.rank||Number(a.def.tparams!==null)-Number(b.def.tparams!==null)||Number(Boolean(b.def.spec))-Number(Boolean(a.def.spec)));
   if(candidates.length>1){const a=candidates[0],b=candidates[1];requireOk(a.rank!==b.rank||Boolean(a.def.tparams)!==Boolean(b.def.tparams)||Boolean(a.def.spec)!==Boolean(b.def.spec),'Ambiguous overload in the supported template subset: '+name);}
   return candidates[0];
  }
  function classInstance(name,explicit){
   const all=classes[name]||[],primary=all.find(c=>c.spec===null);
   requireOk(primary,'Unknown class template '+name);
   if(primary.tparams===null){requireOk(!explicit?.length,'Ordinary class cannot receive template arguments.');return {def:primary,b:Object.create(null),name,selected:'ordinary class'};}
   const args=(explicit||[]).map(t=>substitute(t));
   const primaryBindings=Object.create(null);
   for(let j=0;j<primary.tparams.length;j++){const p=primary.tparams[j];if(j>=args.length){requireOk(p.def!==null,'Missing template argument '+p.name);args.push(substitute(p.def,primaryBindings));}primaryBindings[p.name]=args[j];
     if(['int','std::size_t','size_t'].includes(p.kind))requireOk(/^\d+$/.test(args[j]),'Non-type argument must be a nonnegative integer literal.');
     else requireOk(!/^\d+$/.test(args[j]),'Type parameter requires a type argument.');
   }
   requireOk(args.length===primary.tparams.length,'Incorrect class template argument count.');
   const exact=all.find(c=>c.spec&&c.tparams.length===0&&c.spec.join(',')===args.join(','));
   if(exact)return {def:exact,b:Object.create(null),name:name+'<'+args.join(', ')+'>',selected:'full specialization'};
   const partial=[];
   for(const c of all.filter(x=>x.spec&&x.tparams.length)){
     if(c.spec.length!==args.length)continue;const b=Object.create(null);let ok=true;
     for(let j=0;j<c.spec.length;j++){const pat=c.spec[j],p=c.tparams.find(x=>pat===x.name||pat===x.name+'*');if(p){const ptr=pat.endsWith('*');if(ptr&&!args[j].endsWith('*')){ok=false;break;}const t=ptr?args[j].slice(0,-1):args[j];if(Object.hasOwn(b,p.name)&&b[p.name]!==t){ok=false;break;}b[p.name]=t;}else if(pat!==args[j]){ok=false;break;}}
     if(ok&&c.tparams.every(p=>Object.hasOwn(b,p.name)))partial.push({def:c,b});
   }
   requireOk(partial.length<=1,'Ambiguous partial specialization is outside this subset.');
   const choice=partial[0]||{def:primary,b:primaryBindings};return {...choice,name:name+'<'+args.join(', ')+'>',selected:partial.length?'partial specialization':'primary template'};
  }
  function invoke(match,object=null,label=null){
   const {def,b,values}=match;requireOk(++depth<=18,'Template call depth limit reached.');
   const vars=Object.create(null),types=Object.create(null),aliases=Object.create(null),readonly=new Set();for(const p of values){vars[p.name]=p.value;types[p.name]=p.value.type;if(p.alias)aliases[p.name]=p.alias;if(p.immutable)readonly.add(p.name);}
   const suffix=def.spec?'<'+def.spec.join(', ')+'>':def.tparams?.length?'<'+def.tparams.map(p=>Array.isArray(b[p.name])?b[p.name].join(', '):b[p.name]).join(', ')+'>':'';
   const name=label||def.name+suffix+'()';
   frames.push({name,vars,types,aliases,readonly,bindings:b,object});
   snapshot(def.line,(def.tparams!==null?'Instantiate and enter ':'Enter ')+name+'.');
   try{
     if(def.initializers)for(const init of def.initializers){requireOk(object&&Object.hasOwn(object.fields,init.field),'Unknown constructor initializer '+init.field);object.fields[init.field]=convert(evaluate(init.expr),object.types[init.field]);snapshot(def.line,'Initialize '+init.field+' = '+show(object.fields[init.field])+'.');}
     const r=executeScope(def.nodes);
     let answer=r?.value??v('void',null),ret=substitute(def.type,b);
     if(def.name==='main'&&ret==='int'&&answer.type==='void')answer=v('int',0);
     if(ret!=='void')answer=convert(answer,ret);else requireOk(answer.type==='void','Void function cannot return a value.');
     snapshot(def.line,'Return from '+name+(answer.type==='void'?'.':' with '+show(answer)+'.'));return answer;
   }catch(e){if(e instanceof CppThrown){snapshot(line,'Unwind '+name+' while propagating '+e.value.type+'.');if(def.noThrow)fail('Exception escaped noexcept function '+name+'; native C++ would terminate.',line,'runtime');}throw e;}finally{frames.pop();depth--;}
  }
  function methodMatch(def,b,args){
   requireOk(def.params.length===args.length&&!def.params.some(p=>p.pack||p.ref),'Unsupported method arguments; member reference parameters are outside this subset.');
   return {def,b,values:def.params.map((p,i)=>({name:p.name,value:convert(args[i],substitute(p.type,b))}))};
  }
  function construct(spec,args){
   const m=/^([A-Za-z_]\w*)(?:<(.*)>)?$/.exec(spec);requireOk(m,'Only supported class objects are modeled.');
   const c=classInstance(m[1],m[2]?m[2].split(',').map(s=>s.trim()):[]);
   const fields=Object.create(null),types=Object.create(null),object={...c,fields,types};
   frames.push({name:c.name+' initialization',vars:Object.create(null),types:Object.create(null),bindings:c.b,object});
   try{
     snapshot(c.def.line,'Instantiate '+c.name+' using '+c.selected+'.');
     for(const field of c.def.fields){const t=substitute(field.type,c.b);types[field.name]=t;fields[field.name]=field.init?convert(evaluate(field.init),t):field.zero||t==='std::string'?zero(t):null;}
     if(c.def.ctors.length){const ctors=c.def.ctors.filter(x=>x.params.length===args.length&&x.access==='public');requireOk(ctors.length===1,'No unique supported constructor for '+c.name);invoke(methodMatch(ctors[0],c.b,args),object,c.name+' constructor');}
     else requireOk(args.length===0,'Aggregate initialization with arguments is outside this template subset.');
   }finally{frames.pop();}
   return {type:c.name,object};
  }
  function makeException(type,args){requireOk(isException(type),'Unknown exception type '+type);const messageRequired=exceptionMatches(type,'std::logic_error')||exceptionMatches(type,'std::runtime_error');requireOk(messageRequired?args.length===1&&['char*','std::string'].includes(args[0].type):args.length===0,'No matching modeled standard exception constructor.');return {...v(type,args.length?args[0].value:type),exception:true,messageKnown:messageRequired};}
  function trait(name,args){const key=name.replace(/^std::/,'').replace(/_v$/,'');const types=(args||[]).map(x=>substitute(x));requireOk(types.every(x=>scalarTypes.has(x)||scalarTypes.has(x.replace(/\*$/,''))||Boolean(classes[x])||isException(x)),'Type trait argument is outside the modeled type set.');requireOk(types.length===(key==='is_same'?2:1),'Wrong number of type trait arguments.');const answer=key==='is_integral'?integer(types[0]):key==='is_floating_point'?['float','double'].includes(types[0]):key==='is_same'?types[0]===types[1]:key==='is_arithmetic'?numeric(types[0]):key==='is_pointer'?types[0].endsWith('*'):null;requireOk(answer!==null,'Type trait not modeled: '+name);snapshot(line,'Evaluate '+name+'<'+types.join(', ')+'> → '+answer+'.');return v('bool',answer);}
  function checkedIndex(owner,key){requireOk(owner.array&&integer(key.type),'Indexed access requires a supported container and integral index.');const j=Number(key.value);requireOk(Number.isInteger(j)&&j>=0&&j<owner.array.length,'Index outside modeled container bounds.',line,'runtime');return j;}
  function container(t,args,style){const m=/^std::(vector|array)<([^,<>]+)(?:,(\d+))?>$/.exec(t);requireOk(m&&scalarTypes.has(m[2])&&m[2]!=='auto'&&m[2]!=='void','Only scalar std::vector/std::array are modeled.');requireOk(m[1]!=='array'||style==='list','std::array requires list initialization in this trace subset.');let size=m[1]==='array'?Number(m[3]):args.length;if(m[1]==='vector'&&style==='paren'){requireOk(args.length>=1&&args.length<=2&&integer(args[0].type),'Unsupported vector size constructor.');size=Number(args[0].value);requireOk(Number.isInteger(size)&&size>=0&&size<=80,'Container size exceeds teaching limit.');const fill=args.length===2?convert(args[1],m[2]):zero(m[2]);args=Array.from({length:size},()=>({...fill}));}requireOk(Number.isInteger(size)&&size>=0&&size<=80&&args.length<=size,'Container exceeds teaching limit or has invalid size.');return {type:t,element:m[2],array:Array.from({length:size},(_,i)=>i<args.length?convert(args[i],m[2]):zero(m[2]))};}
  function evaluate(n){
   line=n.line;
   if(n.k==='lit')return n.value;
   if(n.k==='name'){if(n.explicit&&/^(?:std::)?(?:is_integral_v|is_floating_point_v|is_same_v|is_arithmetic_v|is_pointer_v)$/.test(n.name))return trait(n.name,n.explicit);return lookup(n.name);}
   if(n.k==='static'&&n.name==='value'&&n.owner.explicit)return trait(n.owner.name,n.owner.explicit);
   if(n.k==='index'){const owner=evaluate(n.owner);return owner.array[checkedIndex(owner,evaluate(n.key))];}
   if(n.k==='choice')return truth(evaluate(n.test))?evaluate(n.yes):evaluate(n.no);
   if(n.k==='unary'){const a=evaluate(n.a);return n.op==='!'?v('bool',!truth(a)):n.op==='-'?binary('-',v('int',0),a):a;}
   if(n.k==='binary'){const a=evaluate(n.a);if(n.op==='&&'&&!truth(a))return v('bool',false);if(n.op==='||'&&truth(a))return v('bool',true);return binary(n.op,a,evaluate(n.b));}
   if(n.k==='member'){const obj=evaluate(n.owner);requireOk(obj.object&&Object.hasOwn(obj.object.fields,n.name),'Unsupported field access.');requireOk(obj.object.def.fields.find(x=>x.name===n.name)?.access==='public','Field is not public: '+n.name,line,'semantic');const value=obj.object.fields[n.name];requireOk(value!==null,'Read of an uninitialized field.');return value;}
   if(n.k==='fold'){const p=evaluate(n.arg);requireOk(p.pack,'Fold requires a function parameter pack.');const items=p.pack.slice();let acc=n.init?evaluate(n.init):null;
     if(n.right){items.reverse();if(acc===null)acc=items.shift();for(const value of items)acc=binary(n.op,value,acc);}
     else{if(acc===null)acc=items.shift();for(const value of items)acc=binary(n.op,acc,value);}
     requireOk(acc,'An empty unary fold is outside this subset.');snapshot(n.line,'Expand fold over '+p.pack.length+' argument(s): '+show(acc)+'.');return acc;
   }
   if(n.k==='call'){
     const args=n.args.map(evaluate),callee=n.callee;
     const slots=n.args.map(node=>{const f=active();if(node.k!=='name'||!Object.hasOwn(f.vars,node.name))return null;const slot=[...targetSlot(node,true)];slot.readonly=Boolean(f.readonly?.has(node.name));return slot;});
     if(callee.k==='name'){
       if(isException(callee.name))return makeException(callee.name,args);
       if(['std::min','std::max'].includes(callee.name)){requireOk(args.length===2&&args[0].type===args[1].type,'min/max require two equal supported types.');return truth(binary(callee.name==='std::min'?'<':'>',args[0],args[1]))?args[0]:args[1];}
       if(callee.name==='std::sort'){requireOk(args.length===2&&args[0].iterator&&args[1].iterator,'sort requires a modeled begin/end range.');const a=args[0].iterator,b=args[1].iterator;requireOk(a.owner===b.owner&&a.mutable&&b.mutable&&a.index<=b.index&&b.index<=a.owner.array.length,'Invalid or const sort range.');const items=a.owner.array.slice(a.index,b.index);requireOk(items.every(x=>numeric(x.type)||x.type==='std::string'),'sort element type outside scalar subset.');items.sort((x,y)=>truth(binary('<',x,y))?-1:truth(binary('>',x,y))?1:0);a.owner.array.splice(a.index,items.length,...items);snapshot(n.line,'Sort the modeled range in ascending order.');return v('void',null);}
       if(callee.name==='std::swap'){requireOk(slots.length===2&&slots.every(x=>x&&!x.readonly)&&slots[0][2]===slots[1][2]&&numeric(args[0].type),'std::swap requires two mutable same-type scalar variables.');slots[0][0][slots[0][1]]=args[1];slots[1][0][slots[1][1]]=args[0];snapshot(n.line,'Swap caller variable values.');return v('void',null);}
       return invoke(selectFunction(callee.name,callee.explicit,args,slots));
     }
     if(callee.k==='static'){const c=classInstance(callee.owner.name,callee.owner.explicit);const methods=c.def.methods.filter(m=>m.name===callee.name&&m.isStatic&&m.access==='public'&&m.params.length===args.length);requireOk(methods.length===1,'No unique static member '+callee.name);snapshot(n.line,'Select '+c.selected+' for '+c.name+'.');return invoke(methodMatch(methods[0],c.b,args),null,c.name+'::'+callee.name+'()');}
     if(callee.k==='member'){const obj=evaluate(callee.owner);
       if(obj.exception&&callee.name==='what'&&!args.length){requireOk(obj.messageKnown,'The native what() message is implementation-defined for this exception.');return v('char*',obj.value);}
       if(obj.array){const method=callee.name;const mutable=callee.owner.k!=='name'||!active().readonly?.has(callee.owner.name);
         if(['begin','end'].includes(method)&&!args.length)return {type:'iterator',iterator:{owner:obj,index:method==='begin'?0:obj.array.length,mutable}};
         if(['front','back'].includes(method)&&!args.length){requireOk(obj.array.length,'Cannot access empty container.');return obj.array[method==='front'?0:obj.array.length-1];}
         if(['push_back','pop_back'].includes(method))requireOk(mutable,'Cannot modify a const container.');
         if(method==='size'&&!args.length)return v('std::size_t',obj.array.length);
         if(method==='empty'&&!args.length)return v('bool',obj.array.length===0);
         if(method==='at'&&args.length===1){if(!integer(args[0].type)||Number(args[0].value)<0||Number(args[0].value)>=obj.array.length)throw new CppThrown({...makeException('std::out_of_range',[v('char*','container index out of range')]),messageKnown:false});return obj.array[checkedIndex(obj,args[0])];}
         if(method==='push_back'&&args.length===1&&obj.type.startsWith('std::vector<')){requireOk(obj.array.length<80,'Container size limit reached.');obj.array.push(convert(args[0],obj.element));snapshot(n.line,'Append a vector element.');return v('void',null);}
         if(method==='pop_back'&&!args.length&&obj.type.startsWith('std::vector<')){requireOk(obj.array.length,'Cannot pop an empty vector.');obj.array.pop();snapshot(n.line,'Remove last vector element.');return v('void',null);}
         fail('Unsupported container member '+method+'.');
       }
       if(obj.type==='std::string'&&!args.length&&['size','length','empty'].includes(callee.name))return callee.name==='empty'?v('bool',obj.value.length===0):v('std::size_t',obj.value.length);
       requireOk(obj.object,'Member calls require a supported class object.');const o=obj.object,methods=o.def.methods.filter(m=>m.name===callee.name&&!m.isStatic&&m.access==='public'&&m.params.length===args.length);requireOk(methods.length===1,'No unique supported member '+callee.name);return invoke(methodMatch(methods[0],o.b,args),o,o.name+'::'+callee.name+'()');}
   }
   fail('Unsupported expression in template trace.');
  }
  function executeScope(nodes){const f=active(),existing=new Set(Object.keys(f.vars));let propagating=false;try{return execute(nodes);}catch(e){propagating=e instanceof CppThrown;throw e;}finally{if(propagating)unwinding++;try{for(const key of Object.keys(f.vars).reverse())if(!existing.has(key)){const obj=f.vars[key]?.object;if(obj?.def.destructor){const d=obj.def.destructor;requireOk(d.access==='public','Destructor not public: '+obj.name);snapshot(line,(propagating?'Stack unwinding: ':'Scope exit: ')+'destroy '+key+' ('+obj.name+').');invoke(methodMatch(d,obj.b,[]),obj,obj.name+' destructor');}delete f.vars[key];delete f.types[key];f.readonly?.delete(key);}}finally{if(propagating)unwinding--;}}}
  function execute(nodes){
   for(const n of nodes){line=n.line;if(++work>550)fail('Template trace step limit reached.');
     const f=active();
     if(n.k==='throw'){const value=n.expr?evaluate(n.expr):handled.at(-1)?.value;requireOk(value,'Rethrow requires an active handled exception.',n.line,'semantic');requireOk(!value.object&&!value.array&&!value.pack&&value.type!=='void'&&value.type!=='char*','Unsupported thrown object or pointer.');snapshot(n.line,(n.expr?'Throw ':'Rethrow ')+value.type+': '+show(value)+'.');throw new CppThrown(value);}
     if(n.k==='try'){try{const r=executeScope(n.nodes);if(r)return r;}catch(e){if(!(e instanceof CppThrown))throw e;const h=n.handlers.find(h=>h.type===null||exceptionMatches(e.value.type,h.type));if(!h)throw e;requireOk(!h.type||h.byRef||h.type===e.value.type,'Catching a derived exception by base value (object slicing) is outside this subset.',h.line);snapshot(h.line,'Catch '+e.value.type+' with '+(h.type||'...')+'.');handled.push(e);try{if(h.name){requireOk(!Object.hasOwn(f.vars,h.name),'Catch-variable shadowing is outside this subset.');f.vars[h.name]=e.value;f.types[h.name]=h.type;f.readonly?.add(h.name);}const r=executeScope(h.nodes);if(r)return r;}finally{if(h.name){delete f.vars[h.name];delete f.types[h.name];f.readonly?.delete(h.name);}handled.pop();}}continue;}
     if(n.k==='assert'){requireOk(truth(evaluate(n.test)),'static_assert condition failed.',n.line,'semantic');snapshot(n.line,'static_assert condition satisfied.');continue;}
     if(n.k==='return'){const value=n.expr?evaluate(n.expr):v('void',null);snapshot(n.line,'Return '+show(value)+'.');return {value};}
     if(n.k==='block'){const r=executeScope(n.nodes);if(r)return r;continue;}
     if(n.k==='if'){const yes=truth(evaluate(n.test));snapshot(n.line,yes?'Condition true.':'Condition false.');const branch=yes?n.yes:n.no;if(branch){const r=executeScope([branch]);if(r)return r;}continue;}
     if(n.k==='range'){const iterable=evaluate(n.iterable);requireOk(iterable.array,'Range loop requires a modeled container.');requireOk(!Object.hasOwn(f.vars,n.name),'Range variable shadowing is outside this subset.');const items=iterable.array.slice();for(let j=0;j<items.length;j++){const x=items[j],type=substitute(n.type);f.vars[n.name]=convert(x,type);f.types[n.name]=type==='auto'?x.type:type;snapshot(n.line,'Range loop: '+n.name+' = '+show(f.vars[n.name])+'.');try{const r=executeScope([n.body]);if(r)return r;requireOk(iterable.array.length===items.length,'Container size changed during range loop.');}finally{delete f.vars[n.name];delete f.types[n.name];}}continue;}
     if(n.k==='while'){let iterations=0;for(;;){const yes=truth(evaluate(n.test));snapshot(n.line,yes?'While condition true.':'While condition false.');if(!yes)break;requireOk(++iterations<=160,'Template loop iteration limit reached.');const r=executeScope([n.body]);if(r)return r;}continue;}
     if(n.k==='decl'){
       requireOk(!Object.hasOwn(f.vars,n.name),'Variable shadowing is outside this template subset.');
       let t=substitute(n.type),value=null;
       if(/^std::(?:vector|array)</.test(t)){requireOk(!n.init,'Container copy initialization is outside this subset.');value=container(t,(n.args||[]).map(evaluate),n.style);}
       else if(isException(t)){value=makeException(t,(n.args||[]).map(evaluate));requireOk(!n.init,'Exception copy initialization is outside this subset.');}
       else if(/^[A-Za-z_]\w*</.test(t)||classes[t]){requireOk(!n.init,'Class copy initialization is outside this subset.');value=construct(t,(n.args||[]).map(evaluate));t=value.type;}
       else{requireOk(scalarTypes.has(t),'Unsupported declaration type '+t);if(n.init)value=convert(evaluate(n.init),t);else if(n.args!==null){requireOk(n.args.length<=1,'Scalar initialization requires at most one value.');value=n.args.length?convert(evaluate(n.args[0]),t):zero(t);}else if(t==='std::string')value=zero(t);}
       if(t==='auto'){requireOk(value,'auto requires an initializer.');t=value.type;}
       f.vars[n.name]=value;f.types[n.name]=t;if(n.immutable)f.readonly?.add(n.name);snapshot(n.line,'Declare '+t+' '+n.name+(value?' = '+show(value):' (uninitialized)')+'.');continue;
     }
     if(n.k==='assign'){const [store,key,t]=targetSlot(n.target);let value=evaluate(n.value);if(n.add){requireOk(store[key]!==null,'Read of an uninitialized value.');value=binary('+',store[key],value);}store[key]=convert(value,t);snapshot(n.line,'Assign '+key+' = '+show(store[key])+'.');continue;}
     if(n.k==='print'){for(const arg of n.args){const value=evaluate(arg);requireOk(!value.object&&!value.array&&!value.pack&&!value.iterator&&!value.exception&&value.type!=='void','Stream insertion for this type is outside the template subset.');output+=stream(value);}requireOk(output.length<=20000,'Output limit reached.');snapshot(n.line,'Write to standard output.');continue;}
     if(n.k==='expr'){evaluate(n.expr);snapshot(n.line,'Complete function call.');continue;}
     fail('Unsupported statement in template trace.');
   }
   return null;
  }
  snapshot(0,'Template definitions are ready. Type bindings and stack values are modeled locally; no native memory addresses are claimed.');
  for(const group of [...Object.values(funcs),...Object.values(classes)])for(const def of group)if(def.tparams!==null)snapshot(def.line,'Register template '+def.name+'; instantiation happens when used.');
  invoke(selectFunction('main',null,[]));snapshot(0,'Program ended. Supported C++ template execution completed.');
 }catch(e){const kind=e instanceof CppThrown?'runtime':e.kind||'unsupported';const message=(e instanceof CppThrown?'Unhandled C++ exception: '+show(e.value):String(e.message||e))+(kind==='unsupported'?' Use Compiler for syntax or semantics outside this template trace subset.':'');const issue={line:Math.max(1,e.line||line||1),message,kind};warnings.push(issue.message);errors.push(issue);}
 return result();
}

/* The local interpreter is not a complete language runtime. Detect explicit unsupported
 * control-flow/generic constructs before execution so they cannot produce a false trace. */
function advancedCoverageIssue(code,lang){
 const raw=String(code||'');
 const pattern=lang==='py'?/("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'|#[^\r\n]*)/g:/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g;
 const masked=raw.replace(pattern,m=>m.replace(/[^\r\n]/g,' '));
 const rules=[];
 if(['js','java','cs'].includes(lang))rules.push([/\b(?:try\s*[{(]|catch\s*[{(]|throw\b|finally\s*\{)/,'Exception handling and stack unwinding are outside this educational tracer. Use Compiler to execute the program.']);
 if(lang==='py')rules.push([/^\s*(?:try\s*:|except\b|raise\b|finally\s*:)/m,'Python exception handling is outside this educational tracer. Use Compiler to execute the program.']);
 if(lang==='c')rules.push([/\b(?:_Generic|setjmp\s*\(|longjmp\s*\(|qsort\s*\(|strtol\s*\(|errno\s*(?:==|=|!=))/,'This C generic or error-handling library operation is outside this educational tracer. Use Compiler.']);
 if(['java','cs'].includes(lang))rules.push([/\b(?:class|interface|struct|record)\s+\w+\s*<|\b(?:List|ArrayList|Map|HashMap|Dictionary|Set|IEnumerable|IComparable|Task)\s*<|\b\w+\s*<\s*\w+\s+extends\s+\w+\s*>/,'Generic type semantics are outside this educational tracer. Use Compiler for the actual language runtime.']);
 if(lang==='py')rules.push([/\b(?:TypeVar|Generic)\s*[\[(]/,'Python generic typing is outside this educational tracer. Use Compiler to execute the example.']);
 if(lang==='js')rules.push([/\b(?:async\s+function|await\b|Promise\b)/,'Asynchronous Promise execution is outside this educational tracer. Use Compiler.']);
 let first=null;
 for(const [pattern,message] of rules){
   const match=pattern.exec(masked);
   if(match&&(!first||match.index<first.index))first={index:match.index,line:masked.slice(0,match.index).split(/\r?\n/).length,message,kind:'unsupported'};
 }
 if(!first)return null;
 const {index,...issue}=first;return issue;
}

/* A deliberately scoped preflight. This does not claim to compile an entire language. */
function validate(code,selected='auto'){
 const source=String(code||''),lang=selected==='auto'?detect(source):LABEL[selected]?selected:detect(source);
 if(!['c','cpp'].includes(lang))return validateCore(source,lang);
 const prep=preprocessCpp(source);
 if(prep.issues.length)return {ok:false,lang,issues:prep.issues,scope:'preprocessor-subset'};
 return validateCore(prep.source,lang);
}
function validateCore(code,selected='auto'){
 const source=String(code||''),lang=selected==='auto'?detect(source):LABEL[selected]?selected:detect(source);
 const rows=source.split(/\r?\n/),issues=[],seen=new Set();
 const add=(line,message,kind='syntax')=>{
   const key=String(line)+':'+kind+':'+message;
   if(!seen.has(key)&&issues.length<20){seen.add(key);issues.push({line:Math.max(1,Number(line)||1),message,kind});}
 };
 if(!source.trim()){add(1,'Enter source code before building a trace.');return {ok:false,lang,issues,scope:'supported-subset'};}
 if(lang==='sql')return {ok:true,lang,issues,scope:'sql-outline'};
 const unsupported=advancedCoverageIssue(source,lang);
 if(unsupported){issues.push(unsupported);return {ok:false,lang,issues,scope:'supported-subset'};}
 if(lang==='cpp'&&hasCppTemplates(source)){const r=cppTemplateTrace(source,true);return {ok:r.errors.length===0,lang,issues:r.errors,scope:'cpp-template-subset'};}
 const stack=[];
 let blockComment=false,blockStart=0;
 for(let i=0;i<rows.length;i++){
   const row=rows[i];let quote='',escaped=false,quoteCol=0;
   for(let j=0;j<row.length;j++){
     const ch=row[j],next=row[j+1];
     if(blockComment){if(ch==='*'&&next==='/'){blockComment=false;j++;}continue;}
     if(quote){if(escaped){escaped=false;continue;}if(ch==='\\'){escaped=true;continue;}if(ch===quote){quote='';}continue;}
     if(ch==='/'&&next==='*'&&lang!=='py'){blockComment=true;blockStart=i+1;j++;continue;}
     if((lang!=='py'&&ch==='/'&&next==='/')||(lang==='py'&&ch==='#')||(ch==='-'&&next==='-'&&lang==='sql'))break;
     if(ch==='"'||ch==="'"){quote=ch;quoteCol=j;continue;}
     if('([{'.includes(ch))stack.push({ch,line:i+1});
     else if(')]}'.includes(ch)){
       const expected={')':'(',']':'[','}':'{'}[ch];
       if(!stack.length||stack.at(-1).ch!==expected)add(i+1,'Unexpected closing "'+ch+'". Check your brackets.');
       else stack.pop();
     }
   }
   if(quote)add(i+1,'Unclosed string literal near column '+(quoteCol+1)+'.');
 }
 if(blockComment)add(blockStart,'Unclosed block comment.');
 for(const entry of stack.slice(0,8))add(entry.line,'Opening "'+entry.ch+'" has no matching closing bracket.');
 if(lang==='py'){
   const rowsWithCode=rows.map((raw,i)=>({line:i+1,text:raw.trim(),indent:raw.match(/^\s*/)[0].replace(/\t/g,'    ').length})).filter(x=>x.text&&!x.text.startsWith('#'));
   for(let i=0;i<rowsWithCode.length;i++){
     const row=rowsWithCode[i],text=row.text.replace(/#.*$/,'').trim();
     const header=/^(?:async\s+)?(?:if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(text);
     if(header&&!text.includes(':'))add(row.line,'Expected ":" after the Python block header.');
     if(i===0&&row.indent)add(row.line,'Unexpected indentation at the beginning of the program.');
     if(i>0){
       const prev=rowsWithCode[i-1];
       const prevHeader=/^(?:async\s+)?(?:if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(prev.text);
       const prevEndsColon=prevHeader&&/:\s*(?:#.*)?$/.test(prev.text);
       if(prevEndsColon&&row.indent<=prev.indent)add(row.line,'Expected an indented block after line '+prev.line+'.');
       if(row.indent>prev.indent&&!prevEndsColon)add(row.line,'Unexpected indentation. Only a block header may introduce a new indentation level.');
     }
     if(/^(?:if|elif|while|for)\b.*:\s*$/.test(text)&&i===rowsWithCode.length-1)add(row.line,'This Python block needs at least one indented statement.');
   }
 }
 const splitDecls=raw=>{
   let chunks=[],part='',depth=0,quote='',escaped=false;
   for(const ch of raw){
     if(quote){part+=ch;if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
     if(ch==='"'||ch==="'"){quote=ch;part+=ch;continue;}
     if('([{'.includes(ch))depth++;
     if(')]}'.includes(ch))depth--;
     if(ch===','&&depth===0){chunks.push(part.trim());part='';continue;}
     part+=ch;
   }
   chunks.push(part.trim());return chunks;
 };
 // Remove comments before inspecting individual declarations. A semicolon before
 // // or /*...*/ is still the end of a valid statement.
 let isComment=false;
 const visibleRows=rows.map(raw=>{
   if(!['c','cpp','java','cs','js'].includes(lang))return raw;
   let text='',quote='',escaped=false;
   for(let i=0;i<raw.length;i++){
     const c=raw[i],next=raw[i+1];
     if(isComment){if(c==='*'&&next==='/'){isComment=false;i++;}continue;}
     if(quote){text+=c;if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote='';continue;}
     if(c==='"'||c==="'"){quote=c;text+=c;continue;}
     if(c==='/'&&next==='/')break;
     if(c==='/'&&next==='*'){isComment=true;i++;continue;}
     text+=c;
   }
   return text;
 });
 const type=/^(?:(?:const|static|unsigned|signed)\s+)*(?:int|float|double|long|short|char|bool|boolean|String|string|std::string|auto|decimal|object|let|var)\s+/;
 for(let i=0;i<rows.length;i++){
   const original=visibleRows[i],trim=original.trim();
   if(!trim||trim.startsWith('//')||trim.startsWith('#')||trim.startsWith('/*')||trim==='{'||trim==='}')continue;
   if(['c','cpp','java','cs'].includes(lang)){
     const plain=/^(?:(?:const|static|unsigned|signed)\s+)*(?:int|float|double|long|short|char|bool|boolean|String|string|std::string|auto|decimal|object)\s+\w+(?:\s*(?:,|=)[^(){}]*)?$/;
     if(!trim.endsWith(';')&&!trim.includes('{')&&!trim.includes('}')&&plain.test(trim))add(i+1,'Missing ";" at the end of a variable declaration.');
   }
   const withoutSemicolon=trim.replace(/;\s*$/,'');
   let rest=null,typed=false;
   if(type.test(withoutSemicolon)&&!/^(?:int|void|double|float|long|short|char|bool|String)\s+[A-Za-z_]\w*\s*\(/.test(withoutSemicolon)){
     rest=withoutSemicolon.replace(type,'');typed=true;
   }
   if(typed&&rest!==null){
     const entries=splitDecls(rest);
     if(entries.length>1||/=\s*$/.test(rest)){
       for(const entry of entries){
         if(!entry){add(i+1,'A variable name is missing after a comma.');continue;}
         const matched=/^([A-Za-z_]\w*)(?:\s*=(?!=)\s*(.*))?$/.exec(entry);
         if(!matched){if(!/^(?:\*|&|new\b)/.test(entry))add(i+1,'Malformed variable declaration near "'+entry.slice(0,55)+'".');continue;}
         if(matched[2]!==undefined){
           if(!matched[2].trim())add(i+1,'Missing a value after "=" for '+matched[1]+'.');
           else if(!/\bnew\b|=>|::/.test(matched[2]))try{parseExpression(matched[2]);}catch(e){add(i+1,'Invalid expression for '+matched[1]+': '+e.message);}
         }
       }
     }else if(rest&&/^[A-Za-z_]\w*\s*=(?!=)/.test(rest)){
       const matched=/^[A-Za-z_]\w*\s*=(?!=)\s*(.*)$/.exec(rest);
       if(matched&&matched[1].trim()&&!/\bnew\b|=>|::/.test(matched[1]))try{parseExpression(matched[1]);}catch(e){add(i+1,'Invalid initializer: '+e.message);}
     }
   }else if(/^[A-Za-z_$]\w*\s*=(?!=)\s*$/.test(withoutSemicolon)){
     add(i+1,'Missing expression after "=".');
   }
 }
 // C, C++, Java, and C# require a semicolon after ordinary statements.
 // Check each source line (including statements after { or before }) rather than
 // only typed declarations. JavaScript and Python do not have this requirement.
 if(['c','cpp','java','cs'].includes(lang)){
   let insideComment=false,parenDepth=0,squareDepth=0,continuing=false;
   const stripComments=line=>{
     let cleaned='',quote='',escaped=false;
     for(let i=0;i<line.length;i++){
       const ch=line[i],next=line[i+1];
       if(insideComment){if(ch==='*'&&next==='/'){insideComment=false;i++;}continue;}
       if(quote){cleaned+=ch;if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
       if(ch==='"'||ch==="'"){quote=ch;cleaned+=ch;continue;}
       if(ch==='/'&&next==='*'){insideComment=true;i++;continue;}
       if(ch==='/'&&next==='/')break;
       cleaned+=ch;
     }
     return cleaned.trim();
   };
   const needsEnd=text=>{
     let value=text.trim();
     if(!value||value.startsWith('#')||value.startsWith('@')||/^(?:public|private|protected):$/.test(value))return false;
     if(/^(?:else|try|finally|do)\s*$/.test(value))return false;
     if(/^(?:(?:public|private|protected|static|abstract|final)\s+)*(?:class|interface|namespace|struct|enum|record)\b/.test(value))return false;
     if(/^(?:if|for|while|switch|catch|else\s+if)\s*\(/.test(value)){
       // A standalone control header is not a statement.
       const close=value.lastIndexOf(')');
       if(close<0)return false;
       const tail=value.slice(close+1).trim();
       return tail?needsEnd(tail):false;
     }
     if(/^(?:(?:public|private|protected|static|virtual|override|inline|extern|async|final)\s+)*(?:(?:void|int|char|bool|float|double|long|short|string|String|Task|auto|decimal)\s+|[A-Za-z_]\w*(?:::\w+)*\s+)[A-Za-z_]\w*\s*\([^;]*\)\s*$/.test(value))return false;
     if(/^(?:return|throw|break|continue|goto)\b/.test(value))return true;
     if(/^(?:std::)?(?:cout|cin|cerr|clog)\s*(?:<<|>>)/.test(value))return true;
     if(/^\w+(?:\.\w+|->\w+)*(?:\([^;]*\)|\s*(?:=|\+=|-=|\*=|\/=|%=|\+\+|--|<<|>>))/.test(value))return true;
     if(/^(?:\+\+|--)\s*[A-Za-z_]\w*$/.test(value))return true;
     if(/^(?:(?:const|static|unsigned|signed|volatile|register)\s+)*(?:int|float|double|long|short|char|bool|boolean|String|string|std::string|auto|decimal|object|var|let)\s+/.test(value))return true;
     if(/^System\.out\.print(?:ln)?\s*\(|^Console\.(?:Write|WriteLine|ReadLine)\s*\(/.test(value))return true;
     if(/^(?:printf|scanf|puts|putchar|getchar|malloc|free|delete|new)\s*\(/.test(value))return true;
     return false;
   };
   const removeLeadingBlocks=line=>{
     // Remove opening/closing statement blocks but keep braces in initializers.
     // e.g. "int main() { int a=3" must check "int a=3".
     let result='',segment='',quote='',escaped=false,initDepth=0;
     for(const ch of line){
       if(quote){segment+=ch;if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
       if(ch==='"'||ch==="'"){quote=ch;segment+=ch;continue;}
       if(ch==='{'){
         if(initDepth||/=\s*$/.test(segment)){initDepth++;segment+=ch;continue;}
         segment='';continue;
       }
       if(ch==='}'){
         if(initDepth){initDepth--;segment+=ch;continue;}
         if(segment.trim())result=segment;
         segment='';continue;
       }
       segment+=ch;
     }
     return segment.trim()||result.trim();
   };
   for(let i=0;i<rows.length;i++){
     let line=stripComments(rows[i]);
     if(!line||line.startsWith('#'))continue;
     // A parenthesized expression or stream continued on the next line
     // is not a complete statement yet.
     let quote='',escaped=false;
     for(const ch of line){
       if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
       if(ch==='"'||ch==="'"){quote=ch;continue;}
       if(ch==='(')parenDepth++;
       else if(ch===')')parenDepth=Math.max(0,parenDepth-1);
       else if(ch==='[')squareDepth++;
       else if(ch===']')squareDepth=Math.max(0,squareDepth-1);
     }
     if(parenDepth||squareDepth||/[,+*/=<>?:&|-]\s*$/.test(line)){continuing=true;continue;}
     if(continuing){continuing=false;continue;} // A multi-line statement is handled by the runtime/subset checker.
     if(/;\s*$/.test(line))continue;
     if(/^\s*(?:using\s+namespace|using\s+[A-Za-z_.]+|import\s+|package\s+)/.test(line)){
       if(/^using\s+/.test(line))add(i+1,'Missing ";" at the end of the using statement.');
       continue;
     }
     const value=removeLeadingBlocks(line);
     if(!value||/[{;]\s*$/.test(value))continue;
     if(/}\s*$/.test(value)&&!/=\s*\{/.test(value))continue;
     if(needsEnd(value)&&!issues.some(x=>x.line===i+1&&x.message.includes('Missing ";"'))){
       add(i+1,'Missing ";" at the end of this statement.');
     }
   }
 }
 try{parse(source,lang);}catch(e){
   const found=String(e.message||e).match(/\bline\s+(\d+)/i);
   add(found?Number(found[1]):1,String(e.message||e),'syntax');
 }
 issues.sort((a,b)=>a.line-b.line);
 return {ok:issues.length===0,lang,issues,scope:'supported-subset'};
}

function run(code,selected='auto',options={}){
 const source=String(code||''),lang=selected==='auto'?detect(source):LABEL[selected]?selected:detect(source);
 if(!['c','cpp'].includes(lang))return runCore(source,lang,options);
 const prep=preprocessCpp(source),lines=source.split(/\r?\n/);
 if(prep.issues.length)return {lang,mode:'interpreted-subset',steps:[],warnings:prep.issues.map(x=>x.message),errors:prep.issues,pendingInput:null,consumedInputs:0,lines};
 const r=runCore(prep.source,lang,options);r.lines=lines;
 if(prep.events.length){
   const stages=prep.events.map(e=>({line:e.line,note:e.note+(e.expanded?' Expanded tokens: '+e.expanded:''),frames:[{name:'Preprocessor',vars:e.expanded?{'Expanded tokens':e.expanded}:{}}],heap:[],output:''}));
   r.steps=stages.concat(r.steps);r.preprocessor=prep.events;
 }
 return r;
}
function runCore(code,selected='auto',options={}){
 const lang=selected==='auto'?detect(code):LABEL[selected]?selected:detect(code);
 if(lang==='sql')return sqlWalkthrough(code);
 const unsupported=advancedCoverageIssue(code,lang);
 if(unsupported)return {lang,mode:'interpreted-subset',steps:[],warnings:[unsupported.message],errors:[unsupported],pendingInput:null,consumedInputs:0,lines:String(code).split(/\r?\n/)};
 if(lang==='cpp'&&hasCppTemplates(code))return cppTemplateTrace(String(code));
 const warnings=[],errors=[],steps=[],frames=[{name:'Global',vars:{}}],heap={},functions={},output=[];
 const supplied=Array.isArray(options?.inputs)?options.inputs.slice(0,80).map(v=>String(v)):[];
 let consumed=0,currentLine=0,pendingInput=null;
 class InputPause extends Error{constructor(detail){super('Input required');this.detail=detail;}}
 const types={};
 function readInput(prompt='Enter input',type='text'){
   const detail={prompt:String(prompt||'Enter input').slice(0,160),type,line:currentLine,index:consumed};
   if(consumed>=supplied.length){
     pendingInput=detail;
     snapshot(currentLine,'Waiting for input: '+detail.prompt);
     throw new InputPause(detail);
   }
   const raw=supplied[consumed++];
   if(type==='number'){
     if(!raw.trim()||!Number.isFinite(Number(raw)))ERROR('A numeric value is required for '+detail.prompt);
     snapshot(currentLine,'Input '+consumed+' received: '+raw);
     return Number(raw);
   }
   snapshot(currentLine,'Input '+consumed+' received: '+raw);
   return raw;
 }
 let alloc=0,count=0,loops=0,depth=0;
 const MAX_STEPS=550,MAX_LOOPS=160;
 function allocate(kind,value){const id=++alloc;heap[id]={kind,value};return {ref:id};}
 const display=v=>typeof v==='object'&&v&&v.ptr?'&'+v.ptr+' (stack)':typeof v==='object'&&v&&v.ref?'#'+v.ref+' '+(heap[v.ref]?.kind||'object'):Array.isArray(v)?'['+v.map(display).join(', ')+']':v===null?'null':typeof v==='string'?v:String(v);
 const printed=(v,seen=new Set())=>{
   if(v&&v.ref){if(seen.has(v.ref))return '#'+v.ref+' ↺';seen.add(v.ref);const entry=heap[v.ref];if(!entry)return '#'+v.ref;
     return entry.kind==='array'?'['+entry.value.map(item=>printed(item,new Set(seen))).join(', ')+']':
       '{'+Object.entries(entry.value).map(([k,item])=>k+': '+printed(item,new Set(seen))).join(', ')+'}';
   }
   return v===null?'None':String(v);
 };
 const repr=v=>typeof v==='object'&&v&&v.ref?display(v):display(v);
 const snapshot=(line,note)=>{
   if(++count>MAX_STEPS)ERROR('Step limit reached. Simplify the example or reduce loop iterations.');
   steps.push({line,note,frames:copy(frames.map(f=>({name:f.name,vars:Object.fromEntries(Object.entries(f.vars).map(([k,v])=>[k,repr(v)]))}))),
     heap:copy(Object.entries(heap).map(([id,obj])=>({id:'#'+id,kind:obj.kind,items:obj.kind==='array'?obj.value.map((v,i)=>({key:String(i),value:repr(v)})):Object.entries(obj.value).map(([k,v])=>({key:k,value:repr(v)}))}))),
     output:output.join('')});
 };
 const readName=name=>{
   for(let i=frames.length-1;i>=0;i--)if(Object.prototype.hasOwnProperty.call(frames[i].vars,name))return frames[i].vars[name];
   ERROR('Variable "'+name+'" has not been defined yet.');
 };
 const assign=(name,val,declare=false)=>{
   let f=frames.at(-1);
   if(!declare){for(let i=frames.length-1;i>=0;i--)if(Object.prototype.hasOwnProperty.call(frames[i].vars,name)){f=frames[i];break;}}
   f.vars[name]=val;return val;
 };
 const truth=v=>!!v&&!(typeof v==='object'&&v&&v.ref===0);
 const toNumber=v=>{if(typeof v==='number')return v;return Number(v)||0;};
 const evaluate=text=>{
   text=String(text).trim();
   if(/^f(['"])([\s\S]*)\1$/.test(text)){
     const raw=text.slice(2,-1);return raw.replace(/\{([^{}]+)\}/g,(_,key)=>printed(evaluate(key)));
   }
   return interpret(parseExpression(text));
 };
 const splitArgs=text=>{
   let parts=[],cur='',depth=0,quote='',escaped=false;
   for(const ch of String(text)){
     if(quote){cur+=ch;if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
     if(ch==='"'||ch==="'"){quote=ch;cur+=ch;continue;}
     if('([{'.includes(ch))depth++;
     if(')]}'.includes(ch))depth--;
     if(ch===','&&depth===0){parts.push(cur.trim());cur='';continue;}
     cur+=ch;
   }
   if(cur.trim())parts.push(cur.trim());return parts;
 };
 const argValue=(node)=>interpret(node);
 function invoke(name,args){
   const f=functions[name];if(!f)ERROR('Function "'+name+'" is outside this tracer’s supported example set.');
   if(++depth>14)ERROR('Too many nested function calls for this learning trace.');
   const vars={};f.params.forEach((p,i)=>{vars[p]=args[i]??null;});
   frames.push({name:name+'()',vars});snapshot(f.line,'Enter '+name+'(): new stack frame');
   const result=block(f.body);
   const answer=result?.kind==='return'?result.value:null;
   snapshot(f.line,'Return from '+name+'(); stack frame is about to close');
   frames.pop();depth--;
   return answer;
 }
 function interpret(n){
   if(!n) return null;
   if(n.k==='lit')return n.v;
   if(n.k==='name'){if(n.name==='endl'||n.name==='std::endl')return '\n';return readName(n.name);}
   if(n.k==='array')return allocate('array',n.items.map(interpret));
   if(n.k==='object')return allocate('object',Object.fromEntries(n.props.map(([k,v])=>[k,interpret(v)])));
   if(n.k==='unary'){
     if(n.op==='&'){if(n.a.k!=='name')ERROR('The address operator currently supports named variables.');readName(n.a.name);return {ptr:n.a.name};}
     const v=interpret(n.a);
     if(n.op==='*'){if(!v?.ptr)ERROR('Dereferencing requires a pointer to a traced stack variable.');return readName(v.ptr);}
     return n.op==='!'||n.op==='not'?!truth(v):n.op==='-'?-toNumber(v):+toNumber(v);
   }
   if(n.k==='binary'){
     const a=interpret(n.a);
     if((n.op==='&&'||n.op==='and')&&!truth(a))return false;
     if((n.op==='||'||n.op==='or')&&truth(a))return true;
     const b=interpret(n.b);
     switch(n.op){
       case '+':return typeof a==='string'||typeof b==='string'?String(a)+String(b):toNumber(a)+toNumber(b);
       case '-':return toNumber(a)-toNumber(b);case '*':return toNumber(a)*toNumber(b);
       case '/':if(!toNumber(b))ERROR('Division by zero.');return toNumber(a)/toNumber(b);
       case '%':return toNumber(a)%toNumber(b);case '**':return toNumber(a)**toNumber(b);
       case '<':return a<b;case '>':return a>b;case '<=':return a<=b;case '>=':return a>=b;
       case '==':case '===':return a===b;case '!=':case '!==':return a!==b;
       case 'and':case '&&':return truth(a)&&truth(b);case 'or':case '||':return truth(a)||truth(b);
     }ERROR('Operator '+n.op+' is not available in this learning trace.');
   }
   if(n.k==='get'){
     const a=interpret(n.a),key=interpret(n.key);
     if(a&&a.ref){
       const item=heap[a.ref];if(!item)ERROR('Reference is not present in heap memory.');
       if(key==='length')return item.kind==='array'?item.value.length:Object.keys(item.value).length;
       if(key==='append'||key==='push'||key==='pop')return {method:key,ref:a.ref};
       const v=item.value[key];if(v===undefined)ERROR('Property '+key+' does not exist on '+display(a));
       return v;
     }
     if(Array.isArray(a))return key==='length'?a.length:a[key];
     ERROR('Cannot access property '+key+' on a non-object value.');
   }
   if(n.k==='call'){
     const qualified=n.callee.k==='get'&&n.callee.a.k==='name'?n.callee.a.name+'.'+n.callee.key.v:null;
     if(qualified==='Console.ReadLine')return readInput('C# Console.ReadLine()','text');
     if(qualified==='Convert.ToInt32'||qualified==='int.Parse'){
       const value=n.args.map(argValue)[0];
       if(!Number.isFinite(Number(value)))ERROR('Expected an integer from input.');
       return Math.trunc(Number(value));
     }
     if(qualified==='Convert.ToDouble'||qualified==='double.Parse')return Number(n.args.map(argValue)[0]);
     if(qualified&&/\.(nextInt|nextDouble|nextFloat|nextLine|next)$/.test(qualified)){
       const owner=n.callee.a.name;
       if(readName(owner)?.scanner===true){
         return readInput('Java '+qualified+'()',/\.(nextInt|nextDouble|nextFloat)$/.test(qualified)?'number':'text');
       }
     }
     const args=n.args.map(argValue);
     if(n.callee.k==='name'){
       const fn=n.callee.name;
       if(fn==='range'){const a=args.length===1?0:toNumber(args[0]),b=args.length===1?toNumber(args[0]):toNumber(args[1]),step=args[2]===undefined?1:toNumber(args[2]);if(!step)ERROR('range step cannot be zero');const v=[];for(let i=a;(step>0?i<b:i>b)&&v.length<MAX_LOOPS;i+=step)v.push(i);return v;}
       if(fn==='len')return args[0]?.ref?heap[args[0].ref]?.value?.length||Object.keys(heap[args[0].ref].value).length:String(args[0]||'').length;
       if(fn==='input')return readInput(args[0]===undefined?'Python input()':String(args[0]),'text');
       if(fn==='getchar')return readInput('C getchar()','text').slice(0,1);
       if(fn==='prompt')return readInput(args[0]===undefined?'JavaScript prompt()':String(args[0]),'text');
       if(['int','parseInt','Convert.ToInt32'].includes(fn)){
         if(args[0]===undefined||String(args[0]).trim()===''||!Number.isFinite(Number(args[0])))ERROR('Expected a valid integer, got '+String(args[0]));
         return Math.trunc(Number(args[0]));
       }
       if(['float','parseFloat','Number','Convert.ToDouble'].includes(fn)){
         if(args[0]===undefined||String(args[0]).trim()===''||!Number.isFinite(Number(args[0])))ERROR('Expected a valid number, got '+String(args[0]));
         return Number(args[0]);
       }
       // A safe introductory subset of mathematical library calls.
       const mathName=fn.startsWith('std::')?fn.slice(5):fn;
       const unary={sqrt:Math.sqrt,abs:Math.abs,fabs:Math.abs,sin:Math.sin,cos:Math.cos,
         tan:Math.tan,floor:Math.floor,ceil:Math.ceil,round:Math.round,log:Math.log,exp:Math.exp};
       if(Object.hasOwn(unary,mathName)&&args.length===1){
         const value=unary[mathName](toNumber(args[0]));
         if(!Number.isFinite(value))ERROR('This math operation has no finite real result.');
         return value;
       }
       if(mathName==='pow'&&args.length===2)return Math.pow(toNumber(args[0]),toNumber(args[1]));
       if(mathName==='min'&&args.length)return Math.min(...args.map(toNumber));
       if(mathName==='max'&&args.length)return Math.max(...args.map(toNumber));
       if(fn==='strlen'&&args.length===1)return String(args[0]??'').length;
       if(fn==='puts'){output.push(String(args[0]??'')+'\n');return null;}
       if(fn==='str'||fn==='String')return display(args[0]);
       if(fn==='sum')return (Array.isArray(args[0])?args[0]:heap[args[0]?.ref]?.value||[]).reduce((a,b)=>a+toNumber(b),0);
       if(fn==='print'||fn==='console.log'||fn==='System.out.println'||fn==='System.out.print'||fn==='Console.WriteLine'||fn==='printf'){
         if(fn==='printf'){let format=String(args.shift()||'');let idx=0;output.push(format.replace(/%[disfc]/g,()=>display(args[idx++])));return null;}
         output.push(args.map(a=>printed(a)).join(' ')+(fn==='System.out.print'?'':'\n'));return null;
       }
       return invoke(fn,args);
     }
     if(n.callee.k==='get'){
       const object=interpret(n.callee.a),method=interpret(n.callee.key),entry=object?.ref&&heap[object.ref];
       if(!entry)ERROR('Method calls require a supported heap array or object.');
       if(method==='append'||method==='push'){if(entry.kind!=='array')ERROR('append/push works with arrays in this tracer.');entry.value.push(args[0]);return entry.value.length;}
       if(method==='pop'){if(entry.kind!=='array')ERROR('pop works with arrays in this tracer.');return entry.value.pop();}
     }
     ERROR('This function call is not included in the learning subset.');
   }
   ERROR('Expression type '+n.k+' is not supported.');
 }
 function statement(node){
   currentLine=node.line;
   let raw=node.text.trim().replace(/;\s*$/,'');
   if(!raw||raw==='pass'||raw==='{'||raw==='}'||raw==='using System'||raw.startsWith('//'))return;
   const getline=/^(?:std::)?getline\s*\(\s*(?:std::)?cin\s*,\s*(\w+)\s*\)$/.exec(raw);
   if(getline){assign(getline[1],readInput('Enter '+getline[1]+' (getline)','text'));snapshot(node.line,'Read full input line into '+getline[1]+'.');return;}
   const scanf=/^(?:std::)?scanf\s*\((.*)\)$/.exec(raw);
   if(scanf){
     const args=splitArgs(scanf[1]),spec=String(args.shift()||'').slice(1,-1);
     const vars=args.map(part=>part.trim().replace(/^&/,'')).filter(x=>/^[A-Za-z_]\w*$/.test(x));
     for(let i=0;i<vars.length;i++){
       const formats=[...spec.matchAll(/%(?:\d+)?(?:l|h)?([diufsc])/g)];
       const format=formats[i]?.[1]||'s';
       const number=/^[diuf]$/.test(format);
       const value=readInput('Enter '+vars[i]+' (scanf)',number?'number':'text');
       assign(vars[i],value);
       types[vars[i]]=number?'number':'text';
       snapshot(node.line,'Read '+vars[i]+' from standard input.');
     }return;
   }
   if(/^(?:std::)?cin\s*>>/.test(raw)){
     const vars=raw.replace(/^(?:std::)?cin\s*>>/,'').split(/\s*>>\s*/).map(x=>x.trim()).filter(x=>/^[A-Za-z_]\w*$/.test(x));
     for(const name of vars){
       const val=readInput('Enter '+name+' (cin)',types[name]==='number'?'number':'text');
       assign(name,val);snapshot(node.line,'Read '+name+' from standard input.');
     }return;
   }
   const scanner=/^Scanner\s+(\w+)\s*=\s*new\s+Scanner\s*\(\s*System\.in\s*\)$/.exec(raw);
   if(scanner){assign(scanner[1],{scanner:true},true);snapshot(node.line,'Create input scanner '+scanner[1]+'.');return;}
   if(/^(?:std::cout|cout)\s*<</.test(raw)){
     const parts=raw.replace(/^(?:std::cout|cout)\s*<</,'').split(/\s*<<\s*/);
     output.push(parts.map(p=>/^(?:std::)?endl$/.test(p)?'\n':display(evaluate(p))).join(''));
     snapshot(node.line,'Write to standard output.');return;
   }
   const printf=/^(?:std::)?printf\s*\((.*)\)$/.exec(raw);
   if(printf){evaluate('printf('+printf[1]+')');snapshot(node.line,'Format and print a value.');return;}
   if(/^(?:console\.log|System\.out\.print(?:ln)?|Console\.WriteLine|print)\s*\(/.test(raw)){
     const name=raw.slice(0,raw.indexOf('('));const rawArgs=raw.slice(raw.indexOf('(')+1,-1);
     const args=splitArgs(rawArgs).map(evaluate);
     output.push(args.map(v=>printed(v)).join(' ')+(name==='System.out.print'?'':'\n'));
     snapshot(node.line,'Display an output value.');return;
   }
   if(/^return\s+/.test(raw))return {kind:'return',value:evaluate(raw.slice(7))};
   if(raw==='return')return {kind:'return',value:null};
   const prefix=/^(\+\+|--)([A-Za-z_]\w*)$/.exec(raw);
   if(prefix){const v=toNumber(readName(prefix[2]))+(prefix[1]==='++'?1:-1);assign(prefix[2],v);snapshot(node.line,prefix[2]+' becomes '+v);return;}
   const change=/^([A-Za-z_]\w*)\s*(\+\+|--)$/.exec(raw);
   if(change){const newVal=toNumber(readName(change[1]))+(change[2]==='++'?1:-1);assign(change[1],newVal);snapshot(node.line,change[1]+' becomes '+newVal);return;}
   const pointerDecl=/^(?:int|float|double|char|long|short)\s*\*\s*(\w+)\s*=\s*(.+)$/.exec(raw);
   if(pointerDecl){const value=evaluate(pointerDecl[2]);if(!value?.ptr)ERROR('Pointer declaration needs the address of a named variable.');assign(pointerDecl[1],value,true);snapshot(node.line,'Pointer '+pointerDecl[1]+' points to '+value.ptr+' in the stack.');return;}
   const pointerAug=/^\*(\w+)\s*(\+=|-=|\*=|\/=|=)\s*(.+)$/.exec(raw);
   if(pointerAug){
     const pointer=readName(pointerAug[1]);if(!pointer?.ptr)ERROR('This pointer has no known stack destination.');
     const old=readName(pointer.ptr),right=evaluate(pointerAug[3]),op=pointerAug[2];
     const value=op==='='?right:op==='+='?toNumber(old)+toNumber(right):op==='-='?toNumber(old)-toNumber(right):op==='*='?toNumber(old)*toNumber(right):toNumber(old)/toNumber(right);
     assign(pointer.ptr,value);snapshot(node.line,'Through '+pointerAug[1]+', update '+pointer.ptr+' to '+display(value));return;
   }
   const aug=/^([A-Za-z_]\w*)\s*(\+=|-=|\*=|\/=)\s*(.+)$/.exec(raw);
   if(aug){const left=readName(aug[1]),right=evaluate(aug[3]);let result;
     if(aug[2]==='+=')result=typeof left==='string'?left+display(right):toNumber(left)+toNumber(right);
     else if(aug[2]==='-=')result=toNumber(left)-toNumber(right);
     else if(aug[2]==='*=')result=toNumber(left)*toNumber(right);
     else result=toNumber(left)/toNumber(right);
     assign(aug[1],result);snapshot(node.line,aug[1]+' is now '+display(result));return;
   }
   const multiDecl=/^((?:(?:const|static|unsigned|signed)\s+)*(?:int|float|double|long|short|char|bool|boolean|String|string|std::string|auto|decimal|object|let|var))\s+(.+)$/.exec(raw);
   if(multiDecl&&multiDecl[2].includes(',')){
     const parts=splitArgs(multiDecl[2]);
     if(!parts.length||/,\s*$/.test(multiDecl[2]))ERROR('A variable name is missing after a comma.');
     if(parts.length>1){
       for(const part of parts){
         if(!/^[A-Za-z_]\w*(?:\s*=(?!=)\s*.+)?$/.test(part))ERROR('Invalid variable declaration: '+part);
         statement({text:multiDecl[1]+' '+part,line:node.line});
       }
       return;
     }
   }
   const arrayDecl=/^(?:(?:const|static)\s+)?(?:int|char|float|double|long|String|bool)\s+(\w+)\s*\[\s*\]\s*=\s*(.+)$/.exec(raw);
   if(arrayDecl){let init=arrayDecl[2].trim();if(init[0]==='{'&&init.endsWith('}'))init='['+init.slice(1,-1)+']';
     const value=evaluate(init);assign(arrayDecl[1],value,true);snapshot(node.line,'Allocate array '+arrayDecl[1]+' in memory.');return;}
   const assignment=/^(?:(?:(?:const|static|unsigned)\s+)?(?:int|float|double|long|short|char|bool|boolean|String|string|auto|decimal|object|std::string)\s+|(?:let|var|const)\s+)?([A-Za-z_$]\w*(?:\[[^\]]+\]|\.[A-Za-z_]\w*)?)\s*=(?!=)\s*(.+)$/.exec(raw);
   if(assignment){
     let value=evaluate(assignment[2]),name=assignment[1];
     const declared=raw.match(/^(?:const|static|unsigned|let|var)?\s*(int|float|double|long|short|char|bool|boolean|String|string|std::string|decimal|object|auto)\s+/);
     if(declared)types[name]=/^(int|float|double|long|short|decimal)$/.test(declared[1])?'number':'text';
     if(name.includes('[')){const m=/^(\w+)\[(.+)\]$/.exec(name),ref=readName(m[1]),index=evaluate(m[2]);if(!ref?.ref||!heap[ref.ref])ERROR('Array assignment requires a heap array.');heap[ref.ref].value[index]=value;}
     else if(name.includes('.')){const [object,field]=name.split('.'),ref=readName(object);if(!ref?.ref||!heap[ref.ref])ERROR('Object assignment requires a heap object.');heap[ref.ref].value[field]=value;}
     else assign(name,value);
     snapshot(node.line,'Assign '+name+' = '+display(value));return;
   }
   const declare=/^(?:int|float|double|long|short|char|bool|boolean|String|string|std::string|auto|decimal|object|let|var)\s+([A-Za-z_]\w*)$/.exec(raw);
   if(declare){assign(declare[1],null,true);types[declare[1]]=/^(?:int|float|double|long|short|decimal)\b/.test(raw)?'number':'text';snapshot(node.line,'Declare '+declare[1]+' without a value.');return;}
   if(/^\w+(?:\.\w+)?\s*\(.*\)$/.test(raw)){
     evaluate(raw);snapshot(node.line,'Call a function or update a collection.');return;
   }
   if(raw==='break')return {kind:'break'};
   if(raw==='continue')return {kind:'continue'};
   ERROR('This statement is not in the supported teaching subset: '+raw.slice(0,90));
 }
 function block(nodes){
   for(const node of nodes){
     currentLine=node.line;
     if(count>=MAX_STEPS)ERROR('Step limit reached. Simplify your code.');
     if(node.kind==='class'){const r=block(node.body);if(r?.kind==='return')return r;continue;}
     if(node.kind==='func'){functions[node.name]={...node,params:node.params.split(',').map(x=>x.trim().split(/\s+/).at(-1).replace(/[\[\]*]/g,'')).filter(Boolean)};snapshot(node.line,'Define '+node.name+'().');continue;}
     if(node.kind==='statement'||node.kind==='return'||node.kind==='break'||node.kind==='continue'){
       const r=statement(node);if(r?.kind==='return'){snapshot(node.line,'Return '+display(r.value)+' from the current function.');return r;}
       if(r?.kind==='break'||r?.kind==='continue')return r;continue;
     }
     if(node.kind==='if'||node.kind==='elseif'){
       const yes=truth(evaluate(node.condition));snapshot(node.line,yes?'Condition is true: enter this branch.':'Condition is false: skip this branch.');
       if(yes){const r=block(node.body);if(r)return r;}
       else if(node.alternate){const a=node.alternate;if(a.kind==='else'){snapshot(a.line,'Follow the else branch.');const r=block(a.body);if(r)return r;}
         else{const r=block([a]);if(r)return r;}}
       continue;
     }
     if(node.kind==='while'){
       while(true){
         if(++loops>MAX_LOOPS)ERROR('Loop iteration limit reached (160). Reduce the range.');
         const yes=truth(evaluate(node.condition));snapshot(node.line,yes?'While condition true: enter the loop.':'While condition false: exit loop.');
         if(!yes)break;const r=block(node.body);if(r?.kind==='return')return r;if(r?.kind==='break')break;
       }continue;
     }
     if(node.kind==='forin'){
       let vals=evaluate(node.iterable);if(vals?.ref)vals=heap[vals.ref]?.value;
       if(!Array.isArray(vals))ERROR('For-in loops need an array or range() in this learning tracer.');
       for(const v of vals){if(++loops>MAX_LOOPS)ERROR('Loop iteration limit reached (160).');assign(node.variable,v);snapshot(node.line,'Next '+node.variable+' = '+display(v));
         const r=block(node.body);if(r?.kind==='return')return r;if(r?.kind==='break')break;
       }snapshot(node.line,'For loop finished.');continue;
     }
     if(node.kind==='for'){
       const items=node.spec.split(';');if(items.length!==3)ERROR('Use a three-part for loop: for (init; condition; update).');
       statement({kind:'statement',text:items[0],line:node.line});
       while(true){if(++loops>MAX_LOOPS)ERROR('Loop iteration limit reached (160).');
         const yes=truth(evaluate(items[1]));snapshot(node.line,yes?'For condition true: run the body.':'For condition false: end the loop.');
         if(!yes)break;const r=block(node.body);if(r?.kind==='return')return r;if(r?.kind==='break')break;
         statement({kind:'statement',text:items[2],line:node.line});
       }continue;
     }
   }return null;
 }
 const parsed=parse(code,lang);
 const setup=[];
 if(lang==='c'||lang==='cpp'){
   for(const [i,line] of String(code).split(/\r?\n/).entries()){
     const header=line.match(/^\s*#\s*include\s*([<"][^>"]+[>"])/);
     if(header)setup.push({line:i+1,text:'Header '+header[1]+' is referenced. The full compiler resolves it; the visualizer only models its supported operations.'});
     const names=line.match(/^\s*using\s+namespace\s+([A-Za-z_]\w*(?:::\w+)*)\s*;/);
     if(names)setup.push({line:i+1,text:'Using namespace '+names[1]+' permits unqualified names during C++ compilation.'});
     const def=line.match(/^\s*#\s*define\s+([A-Za-z_]\w*)/);
     if(def)setup.push({line:i+1,text:'Define preprocessor macro '+def[1]+'. Macro expansion is outside this educational interpreter.'});
   }
 }
 try{
   snapshot(0,'Program ready. Variables and heap objects appear as they are created.');
   for(const directive of setup)snapshot(directive.line,directive.text);
   block(parsed.body);
   if(['c','cpp','java','cs'].includes(lang)){if(functions.main)invoke('main',[]);else if(functions.Main)invoke('Main',[]);}
   snapshot(0,'Program ended. The supported execution trace has finished.');
 }catch(e){if(e instanceof InputPause){pendingInput=e.detail;}else{
     const message=String(e.message||e);
     const kind=/outside this tracer|not in the supported teaching subset|not included in the learning subset|unsupported|not supported|syntax outside the learning tracer/i.test(message)?'unsupported':'runtime';
     warnings.push(message);
     errors.push({line:currentLine||1,message,kind});
     if(steps.length)snapshotSafe();
   }}
 function snapshotSafe(){const last=steps.at(-1);if(last)last.note+=' · Trace stopped: '+warnings.at(-1);}
 return {lang,mode:'interpreted-subset',steps,warnings,errors,pendingInput,consumedInputs:consumed,lines:String(code).split(/\r?\n/)};
}
function sqlWalkthrough(code){
 const lines=String(code).split(/\r?\n/),steps=[],parts=lines.map((text,i)=>({text:text.trim(),line:i+1})).filter(x=>x.text&&!x.text.startsWith('--'));
 const notes=[['WITH','Define reusable named query results.'],['CREATE','Define a table’s structure.'],['INSERT','Describe rows to add.'],['SELECT','Choose columns for the result.'],['FROM','Identify the source table.'],['JOIN','Combine rows with matching keys.'],['WHERE','Filter rows using a condition.'],['GROUP','Group rows before aggregates.'],['ORDER','Sort rows in the result.'],['UPDATE','Specify changes to matching rows.'],['DELETE','Specify which rows would be removed.']];
 steps.push({line:0,note:'SQL plan ready. No database is executed.',frames:[{name:'SQL statement',vars:{}}],heap:[],output:''});
 for(const p of parts){
   const match=notes.find(([key])=>new RegExp('\\b'+key+'\\b','i').test(p.text)),note=match?match[1]:'Read this SQL clause in the context of the statement.';
   steps.push({line:p.line,note,frames:[{name:'SQL query plan',vars:{clause:(match?.[0]||'expression'),status:'Conceptual model'}}],heap:[],output:''});
 }
 steps.push({line:0,note:'To see real SQL results, run the query in GearEx’s playground.',frames:[{name:'SQL query plan',vars:{status:'Plan reviewed'}}],heap:[],output:''});
 return {lang:'sql',mode:'sql-plan',steps,warnings:[],lines};
}
return {detect,validate,run,LABEL,parseExpression,parse};
});
