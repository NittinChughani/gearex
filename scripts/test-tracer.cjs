'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {test}=require('node:test');
const engine=require('../assets/gearex-engine.js');
const read=pathName=>fs.readFileSync(path.join(__dirname,'..',pathName),'utf8');
const trace=(lang,source)=>engine.run(source,lang);
const resultOutput=result=>result.steps.at(-1)?.output||'';

test('automatic detection picks seven supported language families',()=>{
 const cases=[
  ['py',"for n in range(3):\n    print(n)"],
  ['js',"const a = 4;\nconsole.log(a);"],
  ['c','#include <stdio.h>\nint main(){ printf("ok"); return 0; }'],
  ['cpp','#include <iostream>\nint main(){ std::cout << 4; }'],
  ['java','public class Main { public static void main(String[] args) { System.out.println(5); } }'],
  ['cs','using System;\nclass Program { static void Main() { Console.WriteLine(5); } }'],
  ['sql','SELECT id FROM students WHERE id > 2;']
 ];
 for(const [lang,code] of cases)assert.equal(engine.detect(code),lang,'Misidentified '+lang);
});
test('Python arrays share a real heap reference and update together',()=>{
 const r=trace('auto',"numbers = [1, 2, 3]\nalias = numbers\nalias.append(4)\nprint(numbers)");
 assert.deepEqual(r.warnings,[]);
 assert.equal(resultOutput(r),'[1, 2, 3, 4]\n');
 const last=r.steps.at(-1);
 assert.equal(last.heap[0].items.at(-1).value,'4');
 const globals=last.frames[0].vars;
 assert.equal(globals.numbers,globals.alias,'Both names must refer to the same allocation');
});
test('Python loops really repeat with changed values and output',()=>{
 const r=trace('auto',"total = 0\nfor n in range(1, 4):\n    total += n\nprint(total)");
 assert.deepEqual(r.warnings,[]);
 assert.equal(resultOutput(r),'6\n');
 assert.ok(r.steps.some(x=>x.note.includes('Next n = 3')));
});
test('function call exposes a separate stack frame',()=>{
 const r=trace('py',"def add(a, b):\n    result = a + b\n    return result\n\nx = add(4, 5)\nprint(x)");
 assert.deepEqual(r.warnings,[]);
 assert.equal(resultOutput(r),'9\n');
 assert.ok(r.steps.some(x=>x.frames.some(f=>f.name==='add()'&&f.vars.a==='4'&&f.vars.b==='5')));
});
test('JavaScript updates arrays and iterates a counting loop',()=>{
 const r=trace('auto',"const vals = [2, 4];\nconst ref = vals;\nref.push(6);\nlet n = 0;\nfor(let i=0;i<3;i++) {\n  n += vals[i];\n}\nconsole.log(n);");
 assert.deepEqual(r.warnings,[]);
 assert.equal(resultOutput(r),'12\n');
});
test('C arrays, pointers and formatted output show current memory',()=>{
 const r=trace('c','#include <stdio.h>\nint main(void) {\n int score = 42;\n int *ptr = &score;\n *ptr += 8;\n int nums[] = {1, 2, 3};\n printf("%d %d\\n",score,nums[1]);\n return 0;\n}');
 assert.deepEqual(r.warnings,[]);
 assert.equal(resultOutput(r),'50 2\n');
 assert.ok(r.steps.some(x=>x.frames.some(f=>f.vars.ptr==='&score (stack)')));
 assert.ok(r.steps.some(x=>x.heap.length>0));
});
test('C++ for-loop with prefix increment and cout',()=>{
 const r=trace('cpp','#include <iostream>\nint main(){\n int total=0;\n for(int i=1;i<=3;++i){\n total+=i;\n }\n std::cout << total << std::endl;\n return 0;\n}');
 assert.deepEqual(r.warnings,[]);
 assert.equal(resultOutput(r),'6\n');
});
test('Java and C# trace main methods and their output',()=>{
 const java=trace('auto','public class Main {\n public static void main(String[] args) {\n int x=4;\n if(x<5) System.out.println("yes");\n else System.out.println("no");\n }\n}');
 const cs=trace('auto','using System;\nclass Program {\n static void Main() {\n int x=4;\n Console.WriteLine(x);\n }\n}');
 assert.deepEqual(java.warnings,[]);
 assert.deepEqual(cs.warnings,[]);
 assert.equal(resultOutput(java),'yes\n');
 assert.equal(resultOutput(cs),'4\n');
});
test('SQL mode explains clauses but never claims to run a database',()=>{
 const r=trace('auto','SELECT name FROM students WHERE score >= 80;');
 assert.equal(r.mode,'sql-plan');
 assert.equal(resultOutput(r),'');
 assert.ok(r.steps.some(x=>x.note.includes('Choose columns')));
});
test('unsupported syntax reports coverage rather than fabricating results',()=>{
 const r=trace('js',"const x = require('fs').readFileSync('/etc/passwd');");
 assert.ok(r.warnings.length>0);
 assert.equal(resultOutput(r),'');
});
test('infinite loops stop under the educational runtime limit',()=>{
 const r=trace('py','x = 0\nwhile True:\n    x += 1');
 assert.ok(r.warnings.length>0);
 assert.ok(r.steps.length<=551);
});
test('the site uses only its native trace engine and local controls',()=>{
 const html=read('index.html'),ui=read('assets/gearex-trace-ui.js');
 assert.ok(html.includes('assets/gearex-engine.js'));
 assert.ok(html.includes('assets/gearex-trace-ui.js'));
 assert.ok(html.includes('assets/studio.css'));
 assert.ok(html.includes('id="tracePlay"'));
 assert.ok(ui.includes('GearExEngine'));
 assert.ok(!html.includes('<iframe'));
 assert.ok(!/<iframe\b/i.test(ui),'Trace UI must be fully local');
});

test('Python input waits for each value and resumes with a numeric conversion',()=>{
 const src="name = input('Name? ')\nage = int(input('Age? '))\nprint(name, age)";
 const first=engine.run(src,'py');
 assert.equal(first.pendingInput.prompt,'Name? ');
 assert.deepEqual(first.warnings,[]);
 const second=engine.run(src,'py',{inputs:['Sam']});
 assert.equal(second.pendingInput.prompt,'Age? ');
 assert.equal(second.pendingInput.index,1);
 const done=engine.run(src,'py',{inputs:['Sam','17']});
 assert.equal(done.pendingInput,null);
 assert.deepEqual(done.warnings,[]);
 assert.equal(resultOutput(done),'Sam 17\n');
});
test('Input inside a Python loop pauses once for every iteration',()=>{
 const src="total = 0\nfor i in range(3):\n    total += int(input('Number? '))\nprint(total)";
 for(let n=0;n<3;n++){
   const part=engine.run(src,'py',{inputs:['2','3','4'].slice(0,n)});
   assert.equal(part.pendingInput?.index,n);
   assert.deepEqual(part.warnings,[]);
 }
 const done=engine.run(src,'py',{inputs:['2','3','4']});
 assert.equal(resultOutput(done),'9\n');
});
test('JavaScript prompt pauses and resumes with actual user text',()=>{
 const src="const name=prompt('Your name?');\nconsole.log('Hello '+name);";
 const part=engine.run(src,'js');
 assert.equal(part.pendingInput.prompt,'Your name?');
 const done=engine.run(src,'js',{inputs:['Ava']});
 assert.deepEqual(done.warnings,[]);
 assert.equal(resultOutput(done),'Hello Ava\n');
});
test('C scanf prompts for both numeric variables and then computes correctly',()=>{
 const src='#include <stdio.h>\nint main(){\nint x;\nint y;\nprintf("Enter values: ");\nscanf("%d %d", &x, &y);\nprintf("%d\\n",x+y);\nreturn 0;\n}';
 assert.equal(engine.run(src,'c').pendingInput.prompt,'Enter x (scanf)');
 assert.equal(engine.run(src,'c',{inputs:['10']}).pendingInput.prompt,'Enter y (scanf)');
 const done=engine.run(src,'c',{inputs:['10','20']});
 assert.deepEqual(done.warnings,[]);
 assert.equal(resultOutput(done),'Enter values: 30\n');
});
test('C++ cin reads multiple typed values in one expression',()=>{
 const src='#include <iostream>\nint main(){\nint a;\nint b;\nstd::cin >> a >> b;\nstd::cout << a + b << std::endl;\nreturn 0;\n}';
 assert.equal(engine.run(src,'cpp').pendingInput.prompt,'Enter a (cin)');
 const done=engine.run(src,'cpp',{inputs:['4','6']});
 assert.deepEqual(done.warnings,[]);
 assert.equal(resultOutput(done),'10\n');
});
test('C# and Java input APIs continue trace after user supplies values',()=>{
 const cs='using System;\nclass Program {\nstatic void Main(){\nint value = Convert.ToInt32(Console.ReadLine());\nConsole.WriteLine(value+3);\n}\n}';
 assert.equal(engine.run(cs,'cs').pendingInput.prompt,'C# Console.ReadLine()');
 assert.equal(resultOutput(engine.run(cs,'cs',{inputs:['12']})),'15\n');
 const java='import java.util.Scanner;\nclass Main {\npublic static void main(String[] args){\nScanner sc = new Scanner(System.in);\nint value = sc.nextInt();\nSystem.out.println(value+2);\n}\n}';
 assert.equal(engine.run(java,'java').pendingInput.prompt,'Java sc.nextInt()');
 assert.equal(resultOutput(engine.run(java,'java',{inputs:['8']})),'10\n');
});
test('Malformed numeric input returns a coverage warning, not fabricated output',()=>{
 const src="age = int(input('Age? '))\nprint(age)";
 const result=engine.run(src,'py',{inputs:['banana']});
 assert.ok(result.warnings.length>0,'Invalid numeric input must not silently count as zero');
});
test('Manual and auto trace controls and input form are wired up',()=>{
 const html=read('index.html'),ui=read('assets/gearex-trace-ui.js');
 for(const id of ['traceModeChooser','traceManualMode','traceAutoMode'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(ui.includes("mode='manual'"),'Manual must be the default');
 assert.ok(ui.includes("manual.addEventListener('click'"));
 assert.ok(ui.includes("automatic.addEventListener('click'"));
 assert.ok(ui.includes("result.pendingInput"));
 assert.ok(ui.includes("inputs.push(input.value)"));
});

test('C++ getline reads a complete name including spaces',()=>{
 const src='#include <iostream>\nint main(){\nstd::string name;\nstd::getline(std::cin, name);\nstd::cout << name << std::endl;\nreturn 0;\n}';
 assert.equal(engine.run(src,'cpp').pendingInput.prompt,'Enter name (getline)');
 const result=engine.run(src,'cpp',{inputs:['Ada Lovelace']});
 assert.deepEqual(result.warnings,[]);
 assert.equal(resultOutput(result),'Ada Lovelace\n');
});
test('Plain input-only programs are detected without a print statement',()=>{
 assert.equal(engine.detect("name = input('Name?')"),'py');
 assert.equal(engine.detect("value = prompt('Value?')"),'js');
 assert.equal(engine.detect("x = Console.ReadLine()"),'cs');
});

test('Grouped C declarations are traced as separate variables rather than unsupported syntax',()=>{
 const code='#include <stdio.h>\nint main(){\n int a,b;\n scanf("%d %d",&a,&b);\n printf("%d\\n",a+b);\n return 0;\n}';
 const checked=engine.validate(code,'c');
 assert.equal(checked.ok,true,JSON.stringify(checked.issues));
 assert.equal(engine.run(code,'c').pendingInput.prompt,'Enter a (scanf)');
 const traced=engine.run(code,'c',{inputs:['3','4']});
 assert.deepEqual(traced.warnings,[]);
 assert.equal(resultOutput(traced),'7\n');
 assert.ok(traced.steps.some(s=>s.frames.some(f=>f.vars.a==='3'&&f.vars.b==='4')));
});
test('Grouped declarations with independent initializers work in C/C++/Java/C#',()=>{
 const examples=[
 ['c','#include <stdio.h>\nint main(){int a=3, b=5;\nprintf("%d\\n",a+b);\nreturn 0;}'],
 ['cpp','#include <iostream>\nint main(){int a=3, b=5;\nstd::cout << a+b << std::endl;\nreturn 0;}'],
 ['java','public class Main {\npublic static void main(String[] args){int a=3, b=5;\nSystem.out.println(a+b);\n}}'],
 ['cs','using System;\nclass Program {static void Main(){int a=3, b=5;\nConsole.WriteLine(a+b);\n}}']
 ];
 for(const [lang,code] of examples){
   assert.equal(engine.validate(code,lang).ok,true,lang+' preflight should allow grouped declarations');
   const result=engine.run(code,lang);
   assert.deepEqual(result.warnings,[],lang);
   assert.equal(resultOutput(result),'8\n',lang);
 }
});
test('Preflight catches missing semicolon and reports original source line',()=>{
 const checked=engine.validate('#include <stdio.h>\nint main(){\nint a,b\nreturn 0;\n}','c');
 assert.equal(checked.ok,false);
 assert.ok(checked.issues.some(i=>i.line===3&&i.message.includes('Missing ";"')));
});
test('Preflight catches invalid initializers even on unreachable lines',()=>{
 const src='int main(){\nint a = 1;\nif (a == 2) {\nint b = (3 + );\n}\nreturn 0;\n}';
 const checked=engine.validate(src,'c');
 assert.equal(checked.ok,false);
 assert.ok(checked.issues.some(i=>i.line===4&&i.message.includes('Invalid initializer')));
});
test('Preflight reports unmatched braces and unterminated string literals with line',()=>{
 const unmatched=engine.validate('int main(){\nint a=3;\n','c');
 assert.ok(unmatched.issues.some(i=>i.line===1&&i.message.includes('matching closing')));
 const unterminated=engine.validate('int main(){\nprintf("hello);\nreturn 0;\n}','c');
 assert.ok(unterminated.issues.some(i=>i.line===2&&i.message.includes('Unclosed string')));
});
test('Preflight spots Python missing colon and missing indentation',()=>{
 const colon=engine.validate('if True\n    print(1)','py');
 assert.equal(colon.ok,false);
 assert.ok(colon.issues.some(i=>i.line===1&&i.message.includes('Expected ":"')));
 const indent=engine.validate('if True:\nprint(1)','py');
 assert.equal(indent.ok,false);
 assert.ok(indent.issues.some(i=>i.line===2&&i.message.includes('indented block')));
});
test('Waiting for stdin passes preflight and is not mistaken for a syntax problem',()=>{
 const code="a = int(input('Value? '))\nprint(a+1)";
 const checked=engine.validate(code,'py');
 assert.equal(checked.ok,true,JSON.stringify(checked.issues));
 const pending=engine.run(code,'py');
 assert.deepEqual(pending.warnings,[]);
 assert.equal(pending.pendingInput.line,1);
});
test('Runtime errors expose the original execution source line',()=>{
 const code='int main(){\nint a=4;\nint b=0;\nint answer=a/b;\nreturn 0;\n}';
 const checked=engine.validate(code,'c');
 assert.equal(checked.ok,true);
 const result=engine.run(code,'c');
 assert.ok(result.warnings.length>0);
 assert.ok(result.errors.some(e=>e.line===4&&e.message.includes('Division by zero')));
});
test('SQL preflight clearly remains conceptual rather than full database validation',()=>{
 const result=engine.validate('SELECT name FROM people','sql');
 assert.equal(result.scope,'sql-outline');
 assert.equal(result.ok,true);
});
test('Visualizer checks code before building and lets users inspect diagnostic lines',()=>{
 const ui=read('assets/gearex-trace-ui.js');
 assert.ok(ui.includes('E.validate(text,language)'),'Validation must happen before starting the trace');
 assert.ok(ui.includes('if(!check.ok){showDiagnostics'),'Do not start tracing on a failed syntax check');
 assert.ok(ui.includes('traceErrors(candidate,language)'),'Dynamic errors must be shown before tracing');
 assert.ok(ui.includes('setSelectionRange(start,start+rows[index].length)'),'Diagnostic line buttons must select the source line');
 assert.ok(ui.includes('trace-check-feedback')&&ui.includes('Code is Ready for Tracing'),'Users need an exact green ready message');
});

test('Missing semicolons on ordinary C statements are reported on the exact source line',()=>{
 const examples=[
  ['#include <stdio.h>\nint main(){\n int a=2;\n a=a+3\n printf("%d",a);\n return 0;\n}',4],
  ['#include <stdio.h>\nint main(){\n int a=2;\n a=a+3;\n printf("%d",a)\n return 0;\n}',5],
  ['int main(){\n int a=2;\n return a\n}',3],
  ['int main(){int a=2 }',1],
  ['int main(){\n int a=2;\n ++a\n return a;\n}',3],
  ['#include <stdio.h>\nint main(){\n int a,b;\n scanf("%d %d",&a,&b)\n return 0;\n}',4]
 ];
 for(const [code,line] of examples){
   const checked=engine.validate(code,'c');
   assert.equal(checked.ok,false,'Should reject missing semicolon: '+code);
   assert.ok(checked.issues.some(issue=>issue.line===line&&issue.message.includes('Missing ";"')),
    'Wrong source line or diagnostic: '+JSON.stringify(checked.issues));
 }
});
test('C++ cout and C# or Java output calls also require semicolons',()=>{
 const cases=[
  ['cpp','#include <iostream>\nint main(){\n int a=4;\n std::cout << a << std::endl\n return 0;\n}',4],
  ['java','public class Main {\n public static void main(String[] args) {\n int n=3;\n System.out.println(n)\n }\n}',4],
  ['cs','using System;\nclass Program {\n static void Main(){\n int n=3;\n Console.WriteLine(n)\n }\n}',5]
 ];
 for(const [lang,code,line] of cases){
   const issues=engine.validate(code,lang).issues;
   assert.ok(issues.some(x=>x.line===line&&x.message.includes('Missing ";"')),lang+': '+JSON.stringify(issues));
 }
});
test('A valid control-flow program is not rejected for omitted semicolons in for headers',()=>{
 const c='#include <stdio.h>\nint main(){\n int total=0;\n for(int i=0;i<4;i++){\n   total += i;\n }\n printf("%d\\n", total);\n return 0;\n}';
 assert.equal(engine.validate(c,'c').ok,true,JSON.stringify(engine.validate(c,'c').issues));
 const cpp='#include <iostream>\nint main(){\n int x=0;\n for(int i=0;i<3;i++){\n   x+=i;\n }\n std::cout<<x<<std::endl;\n return 0;\n}';
 assert.equal(engine.validate(cpp,'cpp').ok,true,JSON.stringify(engine.validate(cpp,'cpp').issues));
});
test('Comments after semicolons and multiline output statements do not create false errors',()=>{
 const code='#include <iostream>\nint main()\n{\n int n=2; // this is complete\n /* comment */\n std::cout <<\n n << std::endl;\n return 0;\n}';
 assert.deepEqual(engine.validate(code,'cpp').issues,[]);
 const url='#include <stdio.h>\nint main(){\n printf("http://example.com"); // good\n return 0;\n}';
 assert.deepEqual(engine.validate(url,'c').issues,[]);
});
test('Semicolons are optional in JavaScript and unnecessary in Python',()=>{
 assert.equal(engine.validate('let value=2\nconsole.log(value)\n','js').ok,true);
 assert.equal(engine.validate('value = 2\nprint(value)\n','py').ok,true);
});
test('Source editor visually highlights affected lines red and valid code green',()=>{
 const html=read('index.html'),ui=read('assets/gearex-trace-ui.js'),
       css=read('assets/navigation-shell.css');
 for(const id of ['traceMirrorLines','traceSource','traceCheckFeedback']){
   assert.ok(html.includes('id="'+id+'"'),'Missing visual source editor element '+id);
 }
 assert.ok(html.includes('wrap="off"'),'Code editor lines should remain aligned with visual mirror');
 assert.ok(ui.includes("trace-source-mirror-line")&&ui.includes('has-error'),'Error line highlighting missing');
 assert.ok(ui.includes("trace-check-feedback has-errors")&&ui.includes('trace-check-message'),'Missing red inline error detail');
 assert.ok(ui.includes('Code is Ready for Tracing'),'Success must show exact green message');
 assert.ok(!ui.includes('Basic supported-syntax checks passed.'),'Do not show generic validation notes');
 assert.ok(css.includes('.trace-source-mirror-line.has-error'),'Error line style missing');
 assert.ok(css.includes('.trace-check-feedback.is-ready'),'Green ready style missing');
});

test('C++ namespace and multiple standard headers are recognized as trace setup',()=>{
 const code='#include <iostream>\n#include <cmath>\nusing namespace std;\nint main() {\n double answer = sqrt(25);\n cout << answer << endl;\n return 0;\n}';
 assert.equal(engine.detect(code),'cpp');
 const check=engine.validate(code,'cpp');
 assert.equal(check.ok,true,JSON.stringify(check.issues));
 const trace=engine.run(code,'cpp');
 assert.deepEqual(trace.warnings,[]);
 assert.ok(trace.steps.some(step=>step.line===1&&step.note.includes('Header <iostream>')));
 assert.ok(trace.steps.some(step=>step.line===2&&step.note.includes('Header <cmath>')));
 assert.ok(trace.steps.some(step=>step.line===3&&step.note.includes('namespace std')));
 assert.equal(resultOutput(trace),'5\n');
 assert.ok(trace.steps.at(-1).note.includes('Program ended'));
});
test('C math.h header is preserved as setup and sqrt and pow execute in supported subset',()=>{
 const code='#include <stdio.h>\n#include <math.h>\nint main(){\n double x=sqrt(81);\n double y=pow(2,3);\n printf("%d %d",x,y);\n return 0;\n}';
 const result=engine.run(code,'c');
 assert.deepEqual(result.warnings,[]);
 assert.ok(result.steps.some(step=>step.note.includes('Header <math.h>')));
 assert.equal(resultOutput(result),'9 8');
});
test('Header-only statements are described, not treated as runtime errors',()=>{
 const code='#include <custom_math.h>\n#include <utility>\nusing namespace std;\nint main(){\n int value=3;\n cout << value << endl;\n return 0;\n}';
 const check=engine.validate(code,'cpp');
 assert.equal(check.ok,true,JSON.stringify(check.issues));
 const result=engine.run(code,'cpp');
 assert.deepEqual(result.warnings,[]);
 assert.ok(result.steps.some(step=>step.note.includes('Header <custom_math.h>')));
});
test('Trace view includes replay on completion and respects SQL conceptual mode',()=>{
 const html=read('index.html');
 const trace=read('assets/gearex-trace-ui.js');
 const css=read('assets/navigation-shell.css');
 assert.ok(html.includes('rows="16"'));
 assert.ok(css.includes('height:420px'));
 assert.ok(trace.includes('traceRunAgain'));
 assert.ok(trace.includes('Program ended'));
 assert.ok(trace.includes('Query outline complete'));
 assert.ok(trace.includes('Run visualizer again'));
 assert.ok(trace.includes('prepare();index=0;render()'));
});


test('advanced language constructs stop with an honest coverage diagnostic',()=>{
 const samples=[['cpp','template<template<class> class C> struct X {}; int main(){}'],['py','try:\n    raise ValueError("bad")\nexcept ValueError:\n    pass'],['js','try { throw new Error("bad"); } catch(e) {}'],['java','class Box<T> {}'],['cs','class Box<T> {}'],['c','int main(void) { return _Generic(1, int: 0); }']];
 for(const [lang,code] of samples){const check=engine.validate(code,lang),trace=engine.run(code,lang);assert.equal(check.ok,false,lang);assert.equal(check.issues[0].kind,'unsupported',lang);assert.equal(trace.steps.length,0,lang);assert.equal(trace.errors[0].kind,'unsupported',lang);assert.match(trace.errors[0].message,/Compiler/);}
});

test('advanced coverage recognizes multiline try and does not match ordinary quoted text or comments',()=>{
 const supported=engine.validate('int main() {\n try\n {\n  return 0;\n }\n catch(int n){}\n}', 'cpp');
 assert.equal(supported.ok,true,JSON.stringify(supported.issues));
 const normal=engine.run('print("try: throw template")\n# raise ValueError("example")\nprint(3)','py');
 assert.equal(normal.warnings.length,0);
 assert.match(normal.steps.at(-1).output,/3/);
});

test('C++ template calls preserve source lines and expose concrete type bindings',()=>{
 const code='#include <iostream>\ntemplate<typename T>\nT bigger(T a,T b){return a>b?a:b;}\nint main(){std::cout<<bigger(4,9)<<" "<<bigger<double>(2,3.5);}';
 const check=engine.validate(code,'cpp'),r=engine.run(code,'cpp');
 assert.equal(check.ok,true,JSON.stringify(check.issues));assert.equal(r.mode,'cpp-template-subset');assert.deepEqual(r.errors,[]);
 assert.equal(r.steps.at(-1).output,'9 3.5');
 assert.ok(r.steps.some(s=>s.line===2||s.line===3));assert.ok(r.steps.some(s=>s.frames.some(f=>f.vars['template T']==='double')));
});
test('C++ template mismatch and unsatisfied concept do not produce a successful trace',()=>{
 for(const code of ['template<class T> T f(T a,T b){return a+b;} int main(){return f(2,3.5);}','template<std::integral T> T f(T a){return a+a;} int main(){return f(1.5);}','template<class T> T f(T a){return a;} int main(){return f();}']){
  const r=engine.run(code,'cpp');assert.ok(r.errors.length,code);assert.ok(!r.steps.some(s=>/Program ended/.test(s.note)));
 }
});

test('template reference parameters update the caller variables and expose alias bindings',()=>{
 const code='#include <iostream>\ntemplate<class T> void swapValues(T& a,T& b){T temp=a; a=b; b=temp;}\nint main(){int x=4; int y=9; swapValues(x,y); std::cout<<x<<" "<<y;}';
 const r=engine.run(code,'cpp');assert.deepEqual(r.errors,[]);assert.equal(r.steps.at(-1).output,'9 4');assert.ok(r.steps.some(s=>s.frames.some(f=>f.vars['ref a']==='x (caller variable)')));
});
test('template loops, const reference parameters, and specialization selection',()=>{
 const code='#include <iostream>\ntemplate<class T> T repeat(T x,int n){T total=0; while(n>0){total+=x; n--;} return total;}\ntemplate<class T> T identity(const T& a){return a;}\ntemplate<> int identity<int>(const int& a){return a+1;}\nint main(){std::cout<<repeat(2,3)<<" "<<identity(4)<<" "<<identity(2.5);}';
 const r=engine.run(code,'cpp');assert.deepEqual(r.errors,[]);assert.equal(r.steps.at(-1).output,'6 5 2.5');
});
test('template tracing rejects mutation of const references and private member access',()=>{
 for(const code of ['template<class T> void f(const T& a){a=2;} int main(){int a=1; f(a);}','template<class T> class Box{T x;}; int main(){Box<int> b; return b.x;}']){
 const r=engine.run(code,'cpp');assert.ok(r.errors.length,code);assert.ok(!r.steps.some(s=>/Program ended/.test(s.note)));
 }
});

test('preprocessing exposes original source lines and ignores inactive errors',()=>{
 const code='#include <iostream>\n#define N 5\n#define SCALE(x) ((x)*N)\n#if N==5\ntemplate<class T> T mul(T x){return SCALE(x);}\n#else\n#error not active\n#endif\nint main(){std::cout<<mul(10);}';
 const r=engine.run(code,'cpp');assert.deepEqual(r.errors,[],JSON.stringify(r.errors));assert.equal(r.steps.at(-1).output,'50');assert.equal(r.lines[4],'template<class T> T mul(T x){return SCALE(x);}');assert.ok(r.steps.some(s=>s.line===5&&/Expand macro/.test(s.note)));assert.ok(r.steps.some(s=>s.line===6&&/skipped/.test(s.note)));
});
test('unsupported macros, active #error and unmatched conditionals are diagnosed',()=>{
 for(const code of ['#define JOIN(a,b) a##b\nint main(){}','#if 1\nint main(){}','#error blocked\nint main(){}','#include "local.hpp"\nint main(){}']){
 const check=engine.validate(code,'cpp');assert.equal(check.ok,false,code);assert.ok(check.issues[0].line>0);assert.match(check.issues[0].message,/Compiler/);
 }
});
test('uncaught and noexcept exceptions never become successful output',()=>{
 for(const code of ['#include <stdexcept>\nint main(){throw std::runtime_error("bad");}','void f() noexcept {throw 1;} int main(){try{f();}catch(...){return 0;}}']){
 const r=engine.run(code,'cpp');assert.ok(r.errors.length,code);assert.ok(!r.steps.some(s=>/Program ended/.test(s.note)));
 }
});

test('unsupported slicing and implementation-defined exception messages do not invent results',()=>{
 for(const code of ['#include <stdexcept>\nint main(){try{throw std::runtime_error("bad");}catch(std::exception e){}}','#include <exception>\n#include <iostream>\nint main(){try{throw std::exception();}catch(const std::exception& e){std::cout<<e.what();}}']){
   const r=engine.run(code,'cpp');assert.ok(r.errors.length,code);
 }
});
test('standalone type traits and scalar vectors are routed to the advanced interpreter',()=>{
 const r=engine.run('#include <iostream>\n#include <type_traits>\n#include <vector>\nint main(){std::vector<int> a(3,4);std::cout<<a.size()<<" "<<a[1]<<" "<<std::is_pointer_v<int*>;}','cpp');
 assert.deepEqual(r.errors,[],JSON.stringify(r.errors));assert.equal(r.steps.at(-1).output,'3 4 1');
});
