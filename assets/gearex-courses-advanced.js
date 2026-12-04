/* GearEx expanded curriculum: eight distinct, runnable lessons for each non-C/C++ language.
 * Existing lesson IDs and completion records are never changed.
 */
LESSONS.push(...[
  {
    "id": "py-gearex-9",
    "lang": "py",
    "title": "File reading with with",
    "level": "Intermediate",
    "description": "Use a context manager to close files reliably.",
    "intro": "Use a context manager to close files reliably. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "with open('notes.txt', 'w', encoding='utf-8') as file:\n    file.write('GearEx')\nwith open('notes.txt', encoding='utf-8') as file:\n    print(file.read())",
    "output": "GearEx",
    "challenge": "Change the written message and read it back.",
    "syntax": "with open(...) as f:",
    "points": [
      "The context manager closes the file even if an error occurs.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. The context manager closes the file even if an error occurs. The sample's expected result is GearEx.",
    "pitfalls": "The context manager closes the file even if an error occurs."
  },
  {
    "id": "py-gearex-10",
    "lang": "py",
    "title": "Handling exceptions",
    "level": "Intermediate",
    "description": "Catch expected errors without hiding unrelated bugs.",
    "intro": "Catch expected errors without hiding unrelated bugs. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "try:\n    number = int('oops')\nexcept ValueError:\n    print('Invalid number')",
    "output": "Invalid number",
    "challenge": "Handle a missing dictionary key separately.",
    "syntax": "try / except ValueError",
    "points": [
      "Catch specific exceptions instead of a broad bare except.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Catch specific exceptions instead of a broad bare except. The sample's expected result is Invalid number.",
    "pitfalls": "Catch specific exceptions instead of a broad bare except."
  },
  {
    "id": "py-gearex-11",
    "lang": "py",
    "title": "Tuples and sets",
    "level": "Intermediate",
    "description": "Use immutable sequences and unique collections.",
    "intro": "Use immutable sequences and unique collections. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "point = (3, 5)\ncolors = {'blue', 'red', 'blue'}\nprint(point[0], len(colors))",
    "output": "3 2",
    "challenge": "Try unpacking the tuple into two variables.",
    "syntax": "tuple = (a,b); set = {a,b}",
    "points": [
      "A tuple keeps its items fixed; a set removes duplicates.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. A tuple keeps its items fixed; a set removes duplicates. The sample's expected result is 3 2.",
    "pitfalls": "A tuple keeps its items fixed; a set removes duplicates."
  },
  {
    "id": "py-gearex-12",
    "lang": "py",
    "title": "List comprehensions",
    "level": "Advanced",
    "description": "Build a new list from an iterable with a concise expression.",
    "intro": "Build a new list from an iterable with a concise expression. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "squares = [n * n for n in range(1, 5)]\nprint(squares)",
    "output": "[1, 4, 9, 16]",
    "challenge": "Filter the squares to only even results.",
    "syntax": "[expression for item in iterable]",
    "points": [
      "Comprehensions produce a list; a generator expression is lazy.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Comprehensions produce a list; a generator expression is lazy. The sample's expected result is [1, 4, 9, 16].",
    "pitfalls": "Comprehensions produce a list; a generator expression is lazy."
  },
  {
    "id": "py-gearex-13",
    "lang": "py",
    "title": "Classes and methods",
    "level": "Advanced",
    "description": "Model objects with instance attributes and behavior.",
    "intro": "Model objects with instance attributes and behavior. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "class Counter:\n    def __init__(self):\n        self.value = 0\n    def add(self):\n        self.value += 1\nc = Counter()\nc.add()\nprint(c.value)",
    "output": "1",
    "challenge": "Add a reset method to Counter.",
    "syntax": "class Name: def method(self):",
    "points": [
      "self refers to the instance receiving the method call.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. self refers to the instance receiving the method call. The sample's expected result is 1.",
    "pitfalls": "self refers to the instance receiving the method call."
  },
  {
    "id": "py-gearex-14",
    "lang": "py",
    "title": "Modules and imports",
    "level": "Advanced",
    "description": "Reuse standard-library functionality across files.",
    "intro": "Reuse standard-library functionality across files. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "import math\nprint(math.isqrt(81))",
    "output": "9",
    "challenge": "Try math.factorial on a small positive integer.",
    "syntax": "import module; module.function()",
    "points": [
      "A module groups reusable names and code.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. A module groups reusable names and code. The sample's expected result is 9.",
    "pitfalls": "A module groups reusable names and code."
  },
  {
    "id": "py-gearex-15",
    "lang": "py",
    "title": "JSON serialization",
    "level": "Advanced",
    "description": "Exchange structured data using JSON text.",
    "intro": "Exchange structured data using JSON text. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "import json\npayload = json.dumps({'course': 'Python', 'done': True})\nprint(json.loads(payload)['course'])",
    "output": "Python",
    "challenge": "Serialize a list of two learner names.",
    "syntax": "json.dumps(value); json.loads(text)",
    "points": [
      "JSON strings are text, not Python dictionary objects.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. JSON strings are text, not Python dictionary objects. The sample's expected result is Python.",
    "pitfalls": "JSON strings are text, not Python dictionary objects."
  },
  {
    "id": "py-gearex-16",
    "lang": "py",
    "title": "Sorting with key functions",
    "level": "Advanced",
    "description": "Control sorting with custom keys and stable ordering.",
    "intro": "Control sorting with custom keys and stable ordering. This lesson builds on earlier Python fundamentals and shows the concept in a small, runnable example.",
    "code": "names = ['Zoe', 'al', 'Bea']\nprint(sorted(names, key=str.lower))",
    "output": "['al', 'Bea', 'Zoe']",
    "challenge": "Sort words by length using key=len.",
    "syntax": "sorted(items, key=callable)",
    "points": [
      "sorted returns a new list without modifying the original.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. sorted returns a new list without modifying the original. The sample's expected result is ['al', 'Bea', 'Zoe'].",
    "pitfalls": "sorted returns a new list without modifying the original."
  },
  {
    "id": "js-gearex-9",
    "lang": "js",
    "title": "Array map and filter",
    "level": "Intermediate",
    "description": "Transform and select items without manually managing indexes.",
    "intro": "Transform and select items without manually managing indexes. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "const nums = [1, 2, 3, 4];\nconsole.log(nums.filter(n => n % 2 === 0).map(n => n * 10).join(','));",
    "output": "20,40",
    "challenge": "Map all numbers to their squares.",
    "syntax": "array.filter(fn).map(fn)",
    "points": [
      "map creates a new array; filter keeps matching elements.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. map creates a new array; filter keeps matching elements. The sample's expected result is 20,40.",
    "pitfalls": "map creates a new array; filter keeps matching elements."
  },
  {
    "id": "js-gearex-10",
    "lang": "js",
    "title": "Objects and destructuring",
    "level": "Intermediate",
    "description": "Read named fields from objects using destructuring.",
    "intro": "Read named fields from objects using destructuring. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "const user = {name: 'Ada', score: 92};\nconst {name, score} = user;\nconsole.log(name, score);",
    "output": "Ada 92",
    "challenge": "Add a role field and destructure it.",
    "syntax": "const {field} = object",
    "points": [
      "Destructuring extracts properties; it does not rename the object.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Destructuring extracts properties; it does not rename the object. The sample's expected result is Ada 92.",
    "pitfalls": "Destructuring extracts properties; it does not rename the object."
  },
  {
    "id": "js-gearex-11",
    "lang": "js",
    "title": "Template literals",
    "level": "Intermediate",
    "description": "Embed expressions directly into readable strings.",
    "intro": "Embed expressions directly into readable strings. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "const lang = 'JavaScript';\nconsole.log(`Learn ${lang}!`);",
    "output": "Learn JavaScript!",
    "challenge": "Add a numeric score expression to the template.",
    "syntax": "`text ${expression}`",
    "points": [
      "Template literals use backticks rather than quotes.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Template literals use backticks rather than quotes. The sample's expected result is Learn JavaScript!.",
    "pitfalls": "Template literals use backticks rather than quotes."
  },
  {
    "id": "js-gearex-12",
    "lang": "js",
    "title": "Sets and Maps",
    "level": "Advanced",
    "description": "Store unique values and key-value pairs.",
    "intro": "Store unique values and key-value pairs. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "const tags = new Set(['web', 'web', 'code']);\nconst counts = new Map([['visits', 3]]);\nconsole.log(tags.size, counts.get('visits'));",
    "output": "2 3",
    "challenge": "Increment the visits value in the map.",
    "syntax": "new Set(items); new Map(entries)",
    "points": [
      "A Map supports keys beyond plain object property strings.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. A Map supports keys beyond plain object property strings. The sample's expected result is 2 3.",
    "pitfalls": "A Map supports keys beyond plain object property strings."
  },
  {
    "id": "js-gearex-13",
    "lang": "js",
    "title": "Promises",
    "level": "Advanced",
    "description": "Represent the eventual outcome of asynchronous work.",
    "intro": "Represent the eventual outcome of asynchronous work. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "Promise.resolve(7).then(value => console.log(value * 2));",
    "output": "14",
    "challenge": "Chain another then to transform the value.",
    "syntax": "promise.then(callback)",
    "points": [
      "A Promise can be pending, fulfilled or rejected.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. A Promise can be pending, fulfilled or rejected. The sample's expected result is 14.",
    "pitfalls": "A Promise can be pending, fulfilled or rejected."
  },
  {
    "id": "js-gearex-14",
    "lang": "js",
    "title": "Async and await",
    "level": "Advanced",
    "description": "Write asynchronous workflows with readable sequential syntax.",
    "intro": "Write asynchronous workflows with readable sequential syntax. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "async function score() {\n  const result = await Promise.resolve(21);\n  console.log(result * 2);\n}\nscore();",
    "output": "42",
    "challenge": "Add try/catch around a rejected promise.",
    "syntax": "async function f(){await promise;}",
    "points": [
      "await pauses the async function, not the whole JavaScript runtime.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. await pauses the async function, not the whole JavaScript runtime. The sample's expected result is 42.",
    "pitfalls": "await pauses the async function, not the whole JavaScript runtime."
  },
  {
    "id": "js-gearex-15",
    "lang": "js",
    "title": "Classes and constructors",
    "level": "Advanced",
    "description": "Create reusable objects with class syntax.",
    "intro": "Create reusable objects with class syntax. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "class Player {\n  constructor(name) { this.name = name; }\n  greet() { return `Hi ${this.name}`; }\n}\nconsole.log(new Player('Ada').greet());",
    "output": "Hi Ada",
    "challenge": "Add a score property to the constructor.",
    "syntax": "class Name { constructor(){} }",
    "points": [
      "Class methods are shared through the prototype.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Class methods are shared through the prototype. The sample's expected result is Hi Ada.",
    "pitfalls": "Class methods are shared through the prototype."
  },
  {
    "id": "js-gearex-16",
    "lang": "js",
    "title": "Error handling",
    "level": "Advanced",
    "description": "Use try/catch to handle failures at a clear boundary.",
    "intro": "Use try/catch to handle failures at a clear boundary. This lesson builds on earlier JavaScript fundamentals and shows the concept in a small, runnable example.",
    "code": "try {\n  JSON.parse('{invalid');\n} catch (error) {\n  console.log('Invalid JSON');\n}",
    "output": "Invalid JSON",
    "challenge": "Log error.message for debugging.",
    "syntax": "try { ... } catch (error) { ... }",
    "points": [
      "Do not swallow unexpected errors silently.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Do not swallow unexpected errors silently. The sample's expected result is Invalid JSON.",
    "pitfalls": "Do not swallow unexpected errors silently."
  },
  {
    "id": "java-gearex-9",
    "lang": "java",
    "title": "String operations",
    "level": "Intermediate",
    "description": "Work with immutable String values and their methods.",
    "intro": "Work with immutable String values and their methods. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "public class Main { public static void main(String[] args) { String s = \"GearEx\"; System.out.println(s.toUpperCase()); } }",
    "output": "GEAREX",
    "challenge": "Print the string length.",
    "syntax": "text.length(); text.toUpperCase()",
    "points": [
      "Strings are immutable: methods return new values.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Strings are immutable: methods return new values. The sample's expected result is GEAREX.",
    "pitfalls": "Strings are immutable: methods return new values."
  },
  {
    "id": "java-gearex-10",
    "lang": "java",
    "title": "Arrays and iteration",
    "level": "Intermediate",
    "description": "Process fixed-size arrays using an enhanced for loop.",
    "intro": "Process fixed-size arrays using an enhanced for loop. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "public class Main { public static void main(String[] args) { int[] a = {2,4,6}; int sum=0; for(int n:a) sum+=n; System.out.println(sum); } }",
    "output": "12",
    "challenge": "Find the largest array element.",
    "syntax": "for (int item : array)",
    "points": [
      "Array length is a field, not a method.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Array length is a field, not a method. The sample's expected result is 12.",
    "pitfalls": "Array length is a field, not a method."
  },
  {
    "id": "java-gearex-11",
    "lang": "java",
    "title": "ArrayList collections",
    "level": "Intermediate",
    "description": "Grow a list dynamically and access elements by index.",
    "intro": "Grow a list dynamically and access elements by index. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "import java.util.ArrayList;\npublic class Main { public static void main(String[] args) { ArrayList<String> a=new ArrayList<>(); a.add(\"Java\"); System.out.println(a.get(0)); } }",
    "output": "Java",
    "challenge": "Add two elements and print size().",
    "syntax": "list.add(item); list.get(index)",
    "points": [
      "ArrayList is resizable; arrays have fixed length.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. ArrayList is resizable; arrays have fixed length. The sample's expected result is Java.",
    "pitfalls": "ArrayList is resizable; arrays have fixed length."
  },
  {
    "id": "java-gearex-12",
    "lang": "java",
    "title": "Constructors",
    "level": "Advanced",
    "description": "Initialize object state when a new instance is created.",
    "intro": "Initialize object state when a new instance is created. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "class Book { String title; Book(String t) { title=t; } }\npublic class Main { public static void main(String[] args) { System.out.println(new Book(\"Code\").title); } }",
    "output": "Code",
    "challenge": "Add a second field initialized by the constructor.",
    "syntax": "new ClassName(argument)",
    "points": [
      "A constructor has the same name as its class and no return type.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. A constructor has the same name as its class and no return type. The sample's expected result is Code.",
    "pitfalls": "A constructor has the same name as its class and no return type."
  },
  {
    "id": "java-gearex-13",
    "lang": "java",
    "title": "Inheritance and overrides",
    "level": "Advanced",
    "description": "Extend a class and specialize its behavior.",
    "intro": "Extend a class and specialize its behavior. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "class Animal { String sound(){return \"?\";} }\nclass Cat extends Animal { @Override String sound(){return \"meow\";} }\npublic class Main { public static void main(String[] args) { Animal a=new Cat(); System.out.println(a.sound()); } }",
    "output": "meow",
    "challenge": "Add a Dog subclass with a different sound.",
    "syntax": "class Child extends Parent",
    "points": [
      "Overridden methods are selected by the runtime object type.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Overridden methods are selected by the runtime object type. The sample's expected result is meow.",
    "pitfalls": "Overridden methods are selected by the runtime object type."
  },
  {
    "id": "java-gearex-14",
    "lang": "java",
    "title": "Interfaces",
    "level": "Advanced",
    "description": "Define a contract implemented by different classes.",
    "intro": "Define a contract implemented by different classes. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "interface Printable { String text(); }\nclass Report implements Printable { public String text(){return \"Ready\";} }\npublic class Main { public static void main(String[] args) { Printable p=new Report(); System.out.println(p.text()); } }",
    "output": "Ready",
    "challenge": "Implement a second class using the same interface.",
    "syntax": "class Name implements Interface",
    "points": [
      "Interface references can hold any compatible implementation.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Interface references can hold any compatible implementation. The sample's expected result is Ready.",
    "pitfalls": "Interface references can hold any compatible implementation."
  },
  {
    "id": "java-gearex-15",
    "lang": "java",
    "title": "Exceptions",
    "level": "Advanced",
    "description": "Handle an expected runtime exception precisely.",
    "intro": "Handle an expected runtime exception precisely. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "public class Main { public static void main(String[] args) { try { Integer.parseInt(\"x\"); } catch(NumberFormatException e) { System.out.println(\"Bad number\"); } } }",
    "output": "Bad number",
    "challenge": "Try parsing a valid integer.",
    "syntax": "try { } catch (ExceptionType e) { }",
    "points": [
      "Catch the narrowest exception that your code can handle.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Catch the narrowest exception that your code can handle. The sample's expected result is Bad number.",
    "pitfalls": "Catch the narrowest exception that your code can handle."
  },
  {
    "id": "java-gearex-16",
    "lang": "java",
    "title": "HashMap and generics",
    "level": "Advanced",
    "description": "Store and retrieve values by typed keys.",
    "intro": "Store and retrieve values by typed keys. This lesson builds on earlier Java fundamentals and shows the concept in a small, runnable example.",
    "code": "import java.util.HashMap;\npublic class Main { public static void main(String[] args) { HashMap<String,Integer> m=new HashMap<>(); m.put(\"A\",5); System.out.println(m.get(\"A\")); } }",
    "output": "5",
    "challenge": "Add another key and print the map size.",
    "syntax": "Map<K,V>; map.put(key,value)",
    "points": [
      "Generics help the compiler check key and value types.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Generics help the compiler check key and value types. The sample's expected result is 5.",
    "pitfalls": "Generics help the compiler check key and value types."
  },
  {
    "id": "cs-gearex-9",
    "lang": "cs",
    "title": "Arrays and foreach",
    "level": "Intermediate",
    "description": "Iterate safely through a fixed collection.",
    "intro": "Iterate safely through a fixed collection. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\nclass Program { static void Main() { int[] a={2,4,6}; int total=0; foreach(int n in a) total+=n; Console.WriteLine(total); } }",
    "output": "12",
    "challenge": "Print each array value on a separate line.",
    "syntax": "foreach (var item in items)",
    "points": [
      "Arrays have fixed length; use List<T> for dynamic size.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Arrays have fixed length; use List<T> for dynamic size. The sample's expected result is 12.",
    "pitfalls": "Arrays have fixed length; use List<T> for dynamic size."
  },
  {
    "id": "cs-gearex-10",
    "lang": "cs",
    "title": "Lists and generics",
    "level": "Intermediate",
    "description": "Store typed items in a resizable list.",
    "intro": "Store typed items in a resizable list. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\nusing System.Collections.Generic;\nclass Program { static void Main() { var a=new List<int>{2,3}; a.Add(5); Console.WriteLine(a.Count); } }",
    "output": "3",
    "challenge": "Remove one item and print the new count.",
    "syntax": "List<T>.Add(value)",
    "points": [
      "Generic lists enforce element types at compile time.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Generic lists enforce element types at compile time. The sample's expected result is 3.",
    "pitfalls": "Generic lists enforce element types at compile time."
  },
  {
    "id": "cs-gearex-11",
    "lang": "cs",
    "title": "Dictionaries",
    "level": "Intermediate",
    "description": "Look up values by unique keys.",
    "intro": "Look up values by unique keys. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\nusing System.Collections.Generic;\nclass Program { static void Main() { var d=new Dictionary<string,int>{{\"Ada\",95}}; Console.WriteLine(d[\"Ada\"]); } }",
    "output": "95",
    "challenge": "Use TryGetValue to handle a missing key.",
    "syntax": "Dictionary<TKey,TValue>",
    "points": [
      "Indexing a missing key throws; TryGetValue avoids that.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Indexing a missing key throws; TryGetValue avoids that. The sample's expected result is 95.",
    "pitfalls": "Indexing a missing key throws; TryGetValue avoids that."
  },
  {
    "id": "cs-gearex-12",
    "lang": "cs",
    "title": "Properties and encapsulation",
    "level": "Advanced",
    "description": "Expose controlled access to object state.",
    "intro": "Expose controlled access to object state. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\nclass Student { public string Name {get;set;}=\"\"; }\nclass Program { static void Main() { var s=new Student{Name=\"Ada\"}; Console.WriteLine(s.Name); } }",
    "output": "Ada",
    "challenge": "Add an integer Score property.",
    "syntax": "public Type Name { get; set; }",
    "points": [
      "Properties provide a public API without exposing fields directly.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Properties provide a public API without exposing fields directly. The sample's expected result is Ada.",
    "pitfalls": "Properties provide a public API without exposing fields directly."
  },
  {
    "id": "cs-gearex-13",
    "lang": "cs",
    "title": "Inheritance and virtual methods",
    "level": "Advanced",
    "description": "Override behavior through a base-class reference.",
    "intro": "Override behavior through a base-class reference. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\nclass Animal { public virtual string Sound()=>\"?\"; }\nclass Cat:Animal { public override string Sound()=>\"meow\"; }\nclass Program { static void Main() { Animal a=new Cat(); Console.WriteLine(a.Sound()); } }",
    "output": "meow",
    "challenge": "Create a Dog override.",
    "syntax": "virtual / override",
    "points": [
      "Dynamic dispatch calls the derived override at runtime.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Dynamic dispatch calls the derived override at runtime. The sample's expected result is meow.",
    "pitfalls": "Dynamic dispatch calls the derived override at runtime."
  },
  {
    "id": "cs-gearex-14",
    "lang": "cs",
    "title": "Interfaces",
    "level": "Advanced",
    "description": "Specify capabilities that multiple types can implement.",
    "intro": "Specify capabilities that multiple types can implement. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\ninterface ILabel { string Text(); }\nclass Item:ILabel { public string Text()=>\"Ready\"; }\nclass Program { static void Main() { ILabel x=new Item(); Console.WriteLine(x.Text()); } }",
    "output": "Ready",
    "challenge": "Create another class implementing ILabel.",
    "syntax": "interface IName { ... }",
    "points": [
      "Interfaces define a contract, not an object instance.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Interfaces define a contract, not an object instance. The sample's expected result is Ready.",
    "pitfalls": "Interfaces define a contract, not an object instance."
  },
  {
    "id": "cs-gearex-15",
    "lang": "cs",
    "title": "Exception handling",
    "level": "Advanced",
    "description": "Recover from expected conversion errors.",
    "intro": "Recover from expected conversion errors. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\nclass Program { static void Main() { try { int.Parse(\"oops\"); } catch(FormatException) { Console.WriteLine(\"Invalid\"); } } }",
    "output": "Invalid",
    "challenge": "Try int.TryParse for user input.",
    "syntax": "try { } catch (FormatException) { }",
    "points": [
      "Prefer TryParse for normal validation rather than exceptions.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Prefer TryParse for normal validation rather than exceptions. The sample's expected result is Invalid.",
    "pitfalls": "Prefer TryParse for normal validation rather than exceptions."
  },
  {
    "id": "cs-gearex-16",
    "lang": "cs",
    "title": "LINQ queries",
    "level": "Advanced",
    "description": "Express filtering and projections over collections.",
    "intro": "Express filtering and projections over collections. This lesson builds on earlier C# fundamentals and shows the concept in a small, runnable example.",
    "code": "using System;\nusing System.Linq;\nclass Program { static void Main() { int[] a={1,2,3,4}; Console.WriteLine(string.Join(\",\",a.Where(n=>n%2==0))); } }",
    "output": "2,4",
    "challenge": "Use Select to double each number.",
    "syntax": "items.Where(predicate).Select(mapper)",
    "points": [
      "LINQ can defer execution until the result is enumerated.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. LINQ can defer execution until the result is enumerated. The sample's expected result is 2,4.",
    "pitfalls": "LINQ can defer execution until the result is enumerated."
  },
  {
    "id": "sql-gearex-9",
    "lang": "sql",
    "title": "INNER JOIN",
    "level": "Intermediate",
    "description": "Combine rows whose keys match in two tables.",
    "intro": "Combine rows whose keys match in two tables. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "SELECT u.name, o.total FROM (SELECT 1 AS id, 'Ada' AS name) AS u INNER JOIN (SELECT 1 AS user_id, 42 AS total) AS o ON u.id = o.user_id;",
    "output": "Ada | 42",
    "challenge": "Change the join condition to see which rows match.",
    "syntax": "SELECT ... FROM a JOIN b ON a.id=b.id",
    "points": [
      "INNER JOIN excludes rows without a matching partner.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. INNER JOIN excludes rows without a matching partner. The sample's expected result is Ada | 42.",
    "pitfalls": "INNER JOIN excludes rows without a matching partner."
  },
  {
    "id": "sql-gearex-10",
    "lang": "sql",
    "title": "LEFT JOIN",
    "level": "Intermediate",
    "description": "Keep every left-side row even when no right-side match exists.",
    "intro": "Keep every left-side row even when no right-side match exists. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "SELECT u.name, o.total FROM (SELECT 1 AS id, 'Ada' AS name) AS u LEFT JOIN (SELECT 2 AS user_id, 42 AS total) AS o ON u.id=o.user_id;",
    "output": "Ada | NULL",
    "challenge": "Compare the same query with INNER JOIN.",
    "syntax": "LEFT JOIN ... ON ...",
    "points": [
      "Unmatched right-side columns become NULL.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Unmatched right-side columns become NULL. The sample's expected result is Ada | NULL.",
    "pitfalls": "Unmatched right-side columns become NULL."
  },
  {
    "id": "sql-gearex-11",
    "lang": "sql",
    "title": "GROUP BY",
    "level": "Intermediate",
    "description": "Summarize rows into groups with aggregate functions.",
    "intro": "Summarize rows into groups with aggregate functions. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "SELECT category, COUNT(*) AS items FROM (SELECT 'A' AS category UNION ALL SELECT 'A' UNION ALL SELECT 'B') AS t GROUP BY category ORDER BY category;",
    "output": "A | 2; B | 1",
    "challenge": "Use SUM on a numeric column grouped by category.",
    "syntax": "GROUP BY column",
    "points": [
      "Every selected nonaggregate expression must follow grouping rules.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Every selected nonaggregate expression must follow grouping rules. The sample's expected result is A | 2; B | 1.",
    "pitfalls": "Every selected nonaggregate expression must follow grouping rules."
  },
  {
    "id": "sql-gearex-12",
    "lang": "sql",
    "title": "HAVING",
    "level": "Advanced",
    "description": "Filter aggregate groups after grouping.",
    "intro": "Filter aggregate groups after grouping. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "SELECT category, COUNT(*) AS n FROM (SELECT 'A' AS category UNION ALL SELECT 'A' UNION ALL SELECT 'B') AS t GROUP BY category HAVING COUNT(*) > 1;",
    "output": "A | 2",
    "challenge": "Change the threshold to include all groups.",
    "syntax": "GROUP BY ... HAVING COUNT(*) > 1",
    "points": [
      "WHERE filters rows before grouping; HAVING filters groups.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. WHERE filters rows before grouping; HAVING filters groups. The sample's expected result is A | 2.",
    "pitfalls": "WHERE filters rows before grouping; HAVING filters groups."
  },
  {
    "id": "sql-gearex-13",
    "lang": "sql",
    "title": "Subqueries",
    "level": "Advanced",
    "description": "Use a query result inside another query.",
    "intro": "Use a query result inside another query. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "SELECT name FROM (SELECT 'Ada' AS name, 92 AS score UNION ALL SELECT 'Lin', 65) AS students WHERE score > (SELECT 70);",
    "output": "Ada",
    "challenge": "Use a subquery to compute a comparison threshold.",
    "syntax": "WHERE value > (SELECT ...)",
    "points": [
      "A scalar subquery must return at most one row.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. A scalar subquery must return at most one row. The sample's expected result is Ada.",
    "pitfalls": "A scalar subquery must return at most one row."
  },
  {
    "id": "sql-gearex-14",
    "lang": "sql",
    "title": "Primary and foreign keys",
    "level": "Advanced",
    "description": "Protect entity identity and table relationships.",
    "intro": "Protect entity identity and table relationships. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE books (id INTEGER PRIMARY KEY, author_id INTEGER REFERENCES authors(id));\nSELECT 'tables created' AS result;",
    "output": "tables created",
    "challenge": "Add a NOT NULL constraint to a required column.",
    "syntax": "PRIMARY KEY; REFERENCES table(column)",
    "points": [
      "Foreign keys refer to an existing parent key when enforcement is enabled.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Foreign keys refer to an existing parent key when enforcement is enabled. The sample's expected result is tables created.",
    "pitfalls": "Foreign keys refer to an existing parent key when enforcement is enabled."
  },
  {
    "id": "sql-gearex-15",
    "lang": "sql",
    "title": "Indexes and query plans",
    "level": "Advanced",
    "description": "Speed up selective lookups with an index.",
    "intro": "Speed up selective lookups with an index. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "CREATE TABLE catalog (id INTEGER PRIMARY KEY, title TEXT);\nCREATE INDEX idx_catalog_title ON catalog(title);\nSELECT name FROM sqlite_master WHERE type='index' AND name='idx_catalog_title';",
    "output": "idx_catalog_title",
    "challenge": "Use EXPLAIN QUERY PLAN to inspect an indexed search.",
    "syntax": "CREATE INDEX name ON table(column)",
    "points": [
      "Indexes can speed reads but add storage and write overhead.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. Indexes can speed reads but add storage and write overhead. The sample's expected result is idx_catalog_title.",
    "pitfalls": "Indexes can speed reads but add storage and write overhead."
  },
  {
    "id": "sql-gearex-16",
    "lang": "sql",
    "title": "Views and reusable queries",
    "level": "Advanced",
    "description": "Save a SELECT statement as a reusable virtual table.",
    "intro": "Save a SELECT statement as a reusable virtual table. This lesson builds on earlier SQL fundamentals and shows the concept in a small, runnable example.",
    "code": "CREATE VIEW active_courses AS SELECT 'Python' AS name, 1 AS active;\nSELECT name FROM active_courses WHERE active=1;",
    "output": "Python",
    "challenge": "Add a second column to the view.",
    "syntax": "CREATE VIEW name AS SELECT ...",
    "points": [
      "A regular view stores a query definition rather than duplicated rows.",
      "Predict the result before running the sample, then compare the output.",
      "Change the example and explain what the modification does."
    ],
    "walkthrough": "Read the code from top to bottom. A regular view stores a query definition rather than duplicated rows. The sample's expected result is Python.",
    "pitfalls": "A regular view stores a query definition rather than duplicated rows."
  }
]);


/* Advanced optional extensions. Stable IDs and certificate-core lessons remain unchanged. */
LESSONS.push(...[
  {
    "id": "c-extension-status",
    "lang": "c",
    "title": "Error codes and output parameters",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Return a status and write the result only on success.",
    "intro": "C has no native try, catch or throw. A function can return a status separately from its result, using a pointer parameter to write a value on success. The caller checks the status before consuming the result.",
    "syntax": "int function(input, int *out);",
    "code": "#include <stdio.h>\nint divide(int a, int b, int *out) {\n    if (b == 0 || out == NULL) return 0;\n    *out = a / b;\n    return 1;\n}\nint main(void) {\n    int result = 0;\n    if (divide(8, 2, &result)) printf(\"%d\\n\", result);\n    if (!divide(8, 0, &result)) puts(\"Invalid divisor\");\n    return 0;\n}",
    "output": "4\nInvalid divisor",
    "points": [
      "Return a status and write the result only on success.",
      "Check the status before reading the output; do not assume a failed call wrote a result.",
      "Expected output: 4 / Invalid divisor."
    ],
    "walkthrough": "The first call writes 4 through out and returns 1. The second call returns 0 before division or assignment. The caller prints an error message instead of using an invalid quotient.",
    "challenge": "Change the function to return distinct status codes for a null output pointer and zero divisor. Handle both at the call site.",
    "pitfalls": "Check the status before reading the output; do not assume a failed call wrote a result."
  },
  {
    "id": "c-extension-errno",
    "lang": "c",
    "title": "errno and checked conversions",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Check both the conversion end pointer and errno after strtol.",
    "intro": "Some C library functions set errno on specified failures, but a nonzero errno alone is not a universal failure indicator. strtol also returns an end pointer that tells where conversion stopped.",
    "syntax": "errno = 0; strtol(text, &end, 10);",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <errno.h>\nint main(void) {\n    const char *text = \"42x\";\n    char *end;\n    errno = 0;\n    long value = strtol(text, &end, 10);\n    if (errno == ERANGE || end == text || *end != '\\0')\n        puts(\"Invalid integer\");\n    else printf(\"%ld\\n\", value);\n    return 0;\n}",
    "output": "Invalid integer",
    "points": [
      "Check both the conversion end pointer and errno after strtol.",
      "Reset errno when the documented API requires it; inspect the documented return value and end pointer too.",
      "Expected output: Invalid integer."
    ],
    "walkthrough": "strtol reads 42 and stops at x. errno is not necessarily set for trailing characters. The end pointer check rejects that input even if the numerical prefix converted successfully.",
    "challenge": "Try \"42\", an empty string and a number larger than LONG_MAX. Explain which check rejects each invalid input.",
    "pitfalls": "Reset errno when the documented API requires it; inspect the documented return value and end pointer too."
  },
  {
    "id": "c-extension-generic",
    "lang": "c",
    "title": "C11 _Generic selection",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Select an expression according to a compile-time type using _Generic.",
    "intro": "C does not have C++ templates. C11 generic selection chooses an expression using the type of its controlling expression. A macro can provide a convenient interface to separate typed functions.",
    "syntax": "_Generic((value), int: f_int, double: f_double)(value)",
    "code": "#include <stdio.h>\nconst char *int_name(int x) { (void)x; return \"int\"; }\nconst char *double_name(double x) { (void)x; return \"double\"; }\n#define TYPE_NAME(x) _Generic((x), int: int_name, double: double_name)(x)\nint main(void) {\n    puts(TYPE_NAME(5));\n    puts(TYPE_NAME(2.5));\n    return 0;\n}",
    "output": "int\ndouble",
    "points": [
      "Select an expression according to a compile-time type using _Generic.",
      "A generic selection needs a matching association or default; it does not generate a new function implementation.",
      "Expected output: int / double."
    ],
    "walkthrough": "The integer literal selects int_name. The double literal selects double_name. Each selected function accepts the matching argument and returns a string.",
    "challenge": "Add a float function and association, then test 2.5f as well as 2.5.",
    "pitfalls": "A generic selection needs a matching association or default; it does not generate a new function implementation."
  },
  {
    "id": "c-extension-macros",
    "lang": "c",
    "title": "Generic macros and evaluation hazards",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Parenthesize macro arguments and avoid repeated side-effectful expressions.",
    "intro": "A function-like macro substitutes tokens before compilation. It may look generic because it accepts expressions of different types, but it is not a type-safe template. Parentheses preserve intended grouping.",
    "syntax": "#define SQUARE(x) ((x) * (x))",
    "code": "#include <stdio.h>\n#define SQUARE(x) ((x) * (x))\nint main(void) {\n    int n = 3;\n    printf(\"%d\\n\", SQUARE(n + 1));\n    return 0;\n}",
    "output": "16",
    "points": [
      "Parenthesize macro arguments and avoid repeated side-effectful expressions.",
      "Do not pass increment expressions such as n++ to a macro that evaluates its argument more than once.",
      "Expected output: 16."
    ],
    "walkthrough": "SQUARE(n + 1) expands to ((n + 1) * (n + 1)), so 4 multiplied by 4 produces 16. Both uses of the argument are evaluated.",
    "challenge": "Compare the expansion with an unparenthesized macro using n + 1. Replace the macro with an inline integer function.",
    "pitfalls": "Do not pass increment expressions such as n++ to a macro that evaluates its argument more than once."
  },
  {
    "id": "c-extension-callbacks",
    "lang": "c",
    "title": "Generic callbacks and void pointers",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use a correctly typed comparator with a generic qsort interface.",
    "intro": "A void pointer can refer to objects of different types, but it does not carry a runtime type tag. qsort receives the element size and calls a user-supplied comparator.",
    "syntax": "qsort(array, count, sizeof element, compare);",
    "code": "#include <stdio.h>\n#include <stdlib.h>\nint compare(const void *a, const void *b) {\n    int x = *(const int *)a, y = *(const int *)b;\n    return (x > y) - (x < y);\n}\nint main(void) {\n    int values[] = {4, 1, 3};\n    qsort(values, 3, sizeof values[0], compare);\n    printf(\"%d %d %d\\n\", values[0], values[1], values[2]);\n    return 0;\n}",
    "output": "1 3 4",
    "points": [
      "Use a correctly typed comparator with a generic qsort interface.",
      "A wrong element size or incompatible cast can cause undefined behavior.",
      "Expected output: 1 3 4."
    ],
    "walkthrough": "The comparator casts the two object addresses to const int pointers. It compares values without subtracting them, avoiding overflow in a subtraction-based comparator. qsort orders the array ascending.",
    "challenge": "Reverse the comparator to sort descending. Explain why the element size must match the array type.",
    "pitfalls": "A wrong element size or incompatible cast can cause undefined behavior."
  },
  {
    "id": "c-extension-nonlocal",
    "lang": "c",
    "title": "Nonlocal control flow and cleanup",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use setjmp and longjmp only for carefully controlled nonlocal control flow.",
    "intro": "setjmp saves an execution environment and longjmp returns control to it. This is not a typed exception system and does not perform C++ destructor unwinding. Ordinary status returns are generally easier to reason about.",
    "syntax": "if (setjmp(env) == 0) { ... } else { ... }",
    "code": "#include <stdio.h>\n#include <setjmp.h>\nstatic jmp_buf env;\nstatic void fail(void) { longjmp(env, 1); }\nint main(void) {\n    if (setjmp(env) == 0) {\n        puts(\"Start\");\n        fail();\n    } else {\n        puts(\"Recovered\");\n    }\n    return 0;\n}",
    "output": "Start\nRecovered",
    "points": [
      "Use setjmp and longjmp only for carefully controlled nonlocal control flow.",
      "Never jump to an environment whose function has returned. Modified non-volatile automatic locals in the setjmp function can become indeterminate.",
      "Expected output: Start / Recovered."
    ],
    "walkthrough": "The first setjmp returns zero and prints Start. fail invokes longjmp, making the saved setjmp return a nonzero value. The recovery branch prints Recovered.",
    "challenge": "Replace the nonlocal jump with a normal status return and compare how the caller handles failure.",
    "pitfalls": "Never jump to an environment whose function has returned. Modified non-volatile automatic locals in the setjmp function can become indeterminate."
  },
  {
    "id": "cpp-extension-deduction",
    "lang": "cpp",
    "title": "Template deduction and overloads",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use explicit template arguments or a suitable overload when deduction cannot choose one type.",
    "intro": "A function template describes a family of functions. Template argument deduction infers type parameters from the arguments; conflicting deductions can require explicit parameters or a different template signature. Ordinary overload resolution still applies.",
    "syntax": "template<class T> T larger(T a, T b);",
    "code": "#include <iostream>\ntemplate<class T> T larger(T a, T b) { return a > b ? a : b; }\nint main() {\n    std::cout << larger(3, 7) << '\\n';\n    std::cout << larger<double>(3, 4.5) << '\\n';\n}",
    "output": "7\n4.5",
    "points": [
      "Use explicit template arguments or a suitable overload when deduction cannot choose one type.",
      "Do not assume two unlike argument types always deduce a common T.",
      "Expected output: 7 / 4.5."
    ],
    "walkthrough": "The first call deduces int for T. The second explicitly chooses double, allowing 3 to convert to double. Each instantiation compares values of its chosen type.",
    "challenge": "Create an overload for strings and compare calls with explicit and deduced template arguments.",
    "pitfalls": "Do not assume two unlike argument types always deduce a common T."
  },
  {
    "id": "cpp-extension-class-templates",
    "lang": "cpp",
    "title": "Class templates and member functions",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Parameterize a class so its stored values and operations share a compile-time type.",
    "intro": "A class template defines a family of class types, such as Box<int> and Box<std::string>. The parameter T can be used for fields, constructor arguments and member return types.",
    "syntax": "template<class T> class Box { T value; ... };",
    "code": "#include <iostream>\n#include <string>\ntemplate<class T> class Box {\n    T value;\npublic:\n    explicit Box(T v) : value(v) {}\n    const T& get() const { return value; }\n};\nint main() {\n    Box<int> a(7);\n    Box<std::string> b(\"GearEx\");\n    std::cout << a.get() << ' ' << b.get() << '\\n';\n}",
    "output": "7 GearEx",
    "points": [
      "Parameterize a class so its stored values and operations share a compile-time type.",
      "Template definitions generally need to be visible where they are instantiated; avoid returning references to destroyed objects.",
      "Expected output: 7 GearEx."
    ],
    "walkthrough": "Each Box stores its own typed value. The initializer list initializes that value, and get returns a const reference. The two objects belong to distinct instantiated class types.",
    "challenge": "Add a set(T value) member and update the integer box. Explain why the string box has a different instantiated type.",
    "pitfalls": "Template definitions generally need to be visible where they are instantiated; avoid returning references to destroyed objects."
  },
  {
    "id": "cpp-extension-non-type",
    "lang": "cpp",
    "title": "Non-type and default template parameters",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use a compile-time value parameter to encode a fixed size in a template type.",
    "intro": "Template parameters can be types or supported compile-time values. Defaults allow callers to omit arguments, while a non-type parameter N can encode the capacity in the type itself.",
    "syntax": "template<class T = int, std::size_t N = 3>",
    "code": "#include <iostream>\n#include <array>\ntemplate<class T = int, std::size_t N = 3>\nstruct Buffer {\n    std::array<T, N> data{};\n    constexpr std::size_t size() const { return N; }\n};\nint main() {\n    Buffer<> a;\n    Buffer<double, 5> b;\n    std::cout << a.size() << ' ' << b.size() << '\\n';\n}",
    "output": "3 5",
    "points": [
      "Use a compile-time value parameter to encode a fixed size in a template type.",
      "A non-type size argument must meet the language's constant-expression requirements.",
      "Expected output: 3 5."
    ],
    "walkthrough": "Buffer<> uses int and size 3. Buffer<double,5> selects double and size 5. The std::array storage has the corresponding compile-time length.",
    "challenge": "Instantiate Buffer<char,8> and print its size. Compare it with a dynamically sized std::vector.",
    "pitfalls": "A non-type size argument must meet the language's constant-expression requirements."
  },
  {
    "id": "cpp-extension-specialization",
    "lang": "cpp",
    "title": "Full and partial specialization",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Customize a class template for a specific type or a family of types through specialization.",
    "intro": "The primary class template handles general types. A full specialization handles a precise set of arguments; a partial specialization matches a pattern, such as pointer types. Function templates instead use overloads for partial matching.",
    "syntax": "template<> struct Name<int>; template<class T> struct Name<T*>;",
    "code": "#include <iostream>\ntemplate<class T> struct Kind {\n    static const char* name() { return \"general\"; }\n};\ntemplate<> struct Kind<int> {\n    static const char* name() { return \"integer\"; }\n};\ntemplate<class T> struct Kind<T*> {\n    static const char* name() { return \"pointer\"; }\n};\nint main() {\n    std::cout << Kind<double>::name() << ' ' << Kind<int>::name()\n              << ' ' << Kind<int*>::name() << '\\n';\n}",
    "output": "general integer pointer",
    "points": [
      "Customize a class template for a specific type or a family of types through specialization.",
      "Function templates cannot be partially specialized; use overloads or delegate to a class template.",
      "Expected output: general integer pointer."
    ],
    "walkthrough": "Kind<double> uses the primary template, Kind<int> selects the full specialization, and Kind<int*> matches the pointer partial specialization. Each returns its distinct label.",
    "challenge": "Add a partial specialization for const T* and predict which specialization wins for const int*.",
    "pitfalls": "Function templates cannot be partially specialized; use overloads or delegate to a class template."
  },
  {
    "id": "cpp-extension-variadic",
    "lang": "cpp",
    "title": "Variadic templates and fold expressions",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Expand a parameter pack and combine its values using a fold expression.",
    "intro": "A variadic template accepts a parameter pack containing zero or more arguments. A C++17 fold expression expands an operator over that pack, making the operation concise.",
    "syntax": "template<class... Ts> auto sum(Ts... values) { return (values + ...); }",
    "code": "#include <iostream>\ntemplate<class... Ts> auto sum(Ts... values) {\n    return (0 + ... + values);\n}\nint main() {\n    std::cout << sum(1, 2, 3) << '\\n';\n    std::cout << sum(2, 0.5) << '\\n';\n    std::cout << sum() << '\\n';\n}",
    "output": "6\n2.5\n0",
    "points": [
      "Expand a parameter pack and combine its values using a fold expression.",
      "Use an appropriate identity for empty packs; the chosen operation must be valid for all participating types.",
      "Expected output: 6 / 2.5 / 0."
    ],
    "walkthrough": "The binary fold starts with zero. It adds 1, 2 and 3 to produce 6, combines int and double to produce 2.5, and returns the initial zero for an empty pack.",
    "challenge": "Write a product fold with initial value 1. Test an empty pack and mixed numeric arguments.",
    "pitfalls": "Use an appropriate identity for empty packs; the chosen operation must be valid for all participating types."
  },
  {
    "id": "cpp-extension-constraints",
    "lang": "cpp",
    "title": "C++20 concepts and constrained templates",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Constrain a template so unsuitable argument types are rejected at compile time.",
    "intro": "A concept describes a compile-time requirement on template arguments. C++20 constrained templates can express intended type properties directly, improving overload selection and diagnostics compared with unconstrained templates.",
    "syntax": "template<std::integral T> T twice(T x);",
    "code": "#include <iostream>\n#include <concepts>\ntemplate<std::integral T> T twice(T x) { return x + x; }\nint main() {\n    std::cout << twice(6) << '\\n';\n}",
    "output": "12",
    "points": [
      "Constrain a template so unsuitable argument types are rejected at compile time.",
      "Concepts require C++20 or newer and do not replace runtime validation of values.",
      "Expected output: 12."
    ],
    "walkthrough": "The std::integral concept accepts the int argument 6. The instantiated twice function adds it to itself and prints 12. A floating-point argument would not satisfy this constraint.",
    "challenge": "Try twice(2.5) and inspect the compiler diagnostic. Then design a separate floating-point overload.",
    "pitfalls": "Concepts require C++20 or newer and do not replace runtime validation of values."
  },
  {
    "id": "cpp-extension-custom-exceptions",
    "lang": "cpp",
    "title": "Custom exceptions and handler order",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Throw a meaningful exception object and catch specific derived types before base types.",
    "intro": "C++ exceptions can be objects from an exception hierarchy. Custom types convey domain-specific failures. Catching by const reference preserves dynamic type and avoids copying or slicing.",
    "syntax": "class Error : public std::runtime_error { ... };",
    "code": "#include <iostream>\n#include <stdexcept>\nclass InvalidScore : public std::runtime_error {\npublic:\n    using std::runtime_error::runtime_error;\n};\nint main() {\n    try { throw InvalidScore(\"Score out of range\"); }\n    catch (const InvalidScore& e) { std::cout << e.what() << '\\n'; }\n    catch (const std::exception&) { std::cout << \"Other error\\n\"; }\n}",
    "output": "Score out of range",
    "points": [
      "Throw a meaningful exception object and catch specific derived types before base types.",
      "Place specific derived exception handlers before base handlers. Catching by value can slice an exception object.",
      "Expected output: Score out of range."
    ],
    "walkthrough": "Throw constructs an InvalidScore. The first matching handler catches it by const reference and prints what(). The general std::exception handler does not run.",
    "challenge": "Add a second custom error type and a separate handler. Move the base handler first to see why order matters.",
    "pitfalls": "Place specific derived exception handlers before base handlers. Catching by value can slice an exception object."
  },
  {
    "id": "cpp-extension-propagation",
    "lang": "cpp",
    "title": "Exception propagation and rethrowing",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Rethrow with throw; to preserve the currently handled exception.",
    "intro": "An exception can propagate through function calls until a matching handler is found. A handler can log or clean up and rethrow the current exception with bare throw; so an outer boundary can recover.",
    "syntax": "catch (const std::exception&) { throw; }",
    "code": "#include <iostream>\n#include <stdexcept>\nvoid inner() { throw std::runtime_error(\"Failed\"); }\nvoid middle() {\n    try { inner(); }\n    catch (const std::exception&) {\n        std::cout << \"Logged\\n\";\n        throw;\n    }\n}\nint main() {\n    try { middle(); }\n    catch (const std::exception& e) { std::cout << e.what() << '\\n'; }\n}",
    "output": "Logged\nFailed",
    "points": [
      "Rethrow with throw; to preserve the currently handled exception.",
      "Bare throw requires an active handled exception; throw e can copy or slice the exception.",
      "Expected output: Logged / Failed."
    ],
    "walkthrough": "inner throws. middle catches and prints Logged, then rethrows the same exception. main catches it and prints Failed. Normal statements after the failing call are skipped.",
    "challenge": "Insert a statement after inner() and predict whether it runs. Remove the rethrow and compare output.",
    "pitfalls": "Bare throw requires an active handled exception; throw e can copy or slice the exception."
  },
  {
    "id": "cpp-extension-raii-unwinding",
    "lang": "cpp",
    "title": "RAII and stack unwinding",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use automatic objects to release resources when exceptions leave a scope.",
    "intro": "RAII ties resource lifetime to object lifetime. During exception propagation, C++ destroys fully constructed automatic objects in scopes that are exited, in reverse construction order.",
    "syntax": "Resource guard; throw std::runtime_error(...);",
    "code": "#include <iostream>\n#include <stdexcept>\nstruct Guard {\n    Guard() { std::cout << \"Acquire\\n\"; }\n    ~Guard() { std::cout << \"Release\\n\"; }\n};\nvoid work() {\n    Guard g;\n    throw std::runtime_error(\"Failed\");\n}\nint main() {\n    try { work(); }\n    catch (const std::exception&) { std::cout << \"Handled\\n\"; }\n}",
    "output": "Acquire\nRelease\nHandled",
    "points": [
      "Use automatic objects to release resources when exceptions leave a scope.",
      "Destructors used for cleanup should not let exceptions escape; throwing during unwinding can terminate the program.",
      "Expected output: Acquire / Release / Handled."
    ],
    "walkthrough": "work constructs Guard and prints Acquire. Throwing leaves the function, so Guard is destroyed and prints Release before the handler in main prints Handled.",
    "challenge": "Create two guards in nested scopes and predict the destruction order during unwinding.",
    "pitfalls": "Destructors used for cleanup should not let exceptions escape; throwing during unwinding can terminate the program."
  },
  {
    "id": "cpp-extension-exception-guarantees",
    "lang": "cpp",
    "title": "noexcept and exception safety guarantees",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Design operations with explicit exception guarantees and commit state only after potentially throwing work succeeds.",
    "intro": "The basic guarantee preserves invariants and avoids leaks; the strong guarantee leaves observable state unchanged if an operation fails; the no-throw guarantee promises no exception escapes. noexcept expresses a non-throwing contract; violating it calls terminate.",
    "syntax": "void cleanup() noexcept; prepare(); commit();",
    "code": "#include <iostream>\n#include <stdexcept>\nint prepare(int value) {\n    if (value < 0) throw std::invalid_argument(\"Negative\");\n    return value;\n}\nvoid commit(int& target, int value) noexcept { target = value; }\nint main() {\n    int balance = 10;\n    try { int next = prepare(-1); commit(balance, next); }\n    catch (const std::exception&) { std::cout << \"Rejected\\n\"; }\n    std::cout << balance << '\\n';\n}",
    "output": "Rejected\n10",
    "points": [
      "Design operations with explicit exception guarantees and commit state only after potentially throwing work succeeds.",
      "Do not declare noexcept on code that can unexpectedly let exceptions escape; noexcept is not a recovery handler.",
      "Expected output: Rejected / 10."
    ],
    "walkthrough": "prepare validates before mutating balance. It throws for -1, so commit is skipped. The handler prints Rejected and the unchanged balance 10. commit performs a simple non-throwing assignment.",
    "challenge": "Use a valid value and observe the successful commit. Explain which state would change if validation occurred afterward.",
    "pitfalls": "Do not declare noexcept on code that can unexpectedly let exceptions escape; noexcept is not a recovery handler."
  },
  {
    "id": "py-extension-finally",
    "lang": "py",
    "title": "try, except, else and finally",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use else for the success path and finally for cleanup that runs on exit.",
    "intro": "Python's try handles exceptional paths; except catches matching exceptions; else runs if the try suite finishes without an exception; finally runs as control leaves the construct.",
    "syntax": "try: ... except ValueError: ... else: ... finally: ...",
    "code": "for text in (\"7\", \"bad\"):\n    try:\n        value = int(text)\n    except ValueError:\n        print(\"Invalid\")\n    else:\n        print(value)\n    finally:\n        print(\"Done\")",
    "output": "7\nDone\nInvalid\nDone",
    "points": [
      "Use else for the success path and finally for cleanup that runs on exit.",
      "Do not return from finally to suppress an active exception unintentionally.",
      "Expected output: 7 / Done / Invalid / Done."
    ],
    "walkthrough": "The first conversion succeeds and prints 7 through else. The second raises ValueError and prints Invalid. Each iteration runs finally and prints Done.",
    "challenge": "Add another input and predict which branches run. Move an operation that can fail from else into try and compare handling.",
    "pitfalls": "Do not return from finally to suppress an active exception unintentionally."
  },
  {
    "id": "py-extension-custom-errors",
    "lang": "py",
    "title": "Custom exceptions, chaining and re-raising",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Raise a domain-specific exception from its underlying cause.",
    "intro": "Python exceptions are classes; subclassing an appropriate exception communicates domain-specific failure. Raising from a cause preserves the underlying exception explicitly. A bare raise inside a handler re-raises the active exception.",
    "syntax": "raise DomainError(...) from cause",
    "code": "class InvalidScore(ValueError):\n    pass\n\ndef read_score(text):\n    try:\n        return int(text)\n    except ValueError as cause:\n        raise InvalidScore(\"Bad score\") from cause\n\ntry:\n    read_score(\"x\")\nexcept InvalidScore as error:\n    print(error)\n    print(type(error.__cause__).__name__)",
    "output": "Bad score\nValueError",
    "points": [
      "Raise a domain-specific exception from its underlying cause.",
      "Catch specific errors and preserve context instead of silently discarding failures.",
      "Expected output: Bad score / ValueError."
    ],
    "walkthrough": "int raises ValueError. read_score converts it to InvalidScore while attaching the cause. The outer handler prints the new message and the underlying cause's type.",
    "challenge": "Add a bounds check for negative scores and raise InvalidScore. Compare an error with a chained cause to one without.",
    "pitfalls": "Catch specific errors and preserve context instead of silently discarding failures."
  },
  {
    "id": "py-extension-typing",
    "lang": "py",
    "title": "Generic functions with TypeVar",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Describe a relationship between input and output types using TypeVar.",
    "intro": "Python is dynamically typed. TypeVar expresses a generic relationship for static type checkers; annotations do not create separate runtime implementations or enforce values by themselves.",
    "syntax": "T = TypeVar('T'); def first(items: Sequence[T]) -> T:",
    "code": "from typing import TypeVar, Sequence\n\nT = TypeVar(\"T\")\ndef first(items: Sequence[T]) -> T:\n    return items[0]\n\nprint(first([4, 8]))\nprint(first([\"GearEx\", \"Python\"]))",
    "output": "4\nGearEx",
    "points": [
      "Describe a relationship between input and output types using TypeVar.",
      "Type annotations do not prevent IndexError for an empty sequence; runtime validation is still needed.",
      "Expected output: 4 / GearEx."
    ],
    "walkthrough": "The same first function returns the first item of both sequences. A type checker can infer int for the first call and str for the second. The interpreter executes ordinary Python code.",
    "challenge": "Annotate a function returning the last item of a sequence and test integers and strings.",
    "pitfalls": "Type annotations do not prevent IndexError for an empty sequence; runtime validation is still needed."
  },
  {
    "id": "py-extension-generic-classes",
    "lang": "py",
    "title": "Generic classes and bounded type variables",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Parameterize a Python class with Generic and a TypeVar.",
    "intro": "Generic classes express how fields and methods share a type parameter. TypeVar can also have bounds or constraints for static checking, but these do not automatically validate data at runtime.",
    "syntax": "class Box(Generic[T]): ...",
    "code": "from typing import Generic, TypeVar\n\nT = TypeVar(\"T\")\nclass Box(Generic[T]):\n    def __init__(self, value: T):\n        self.value = value\n    def get(self) -> T:\n        return self.value\n\nnumber: Box[int] = Box(8)\nword: Box[str] = Box(\"GearEx\")\nprint(number.get(), word.get())",
    "output": "8 GearEx",
    "points": [
      "Parameterize a Python class with Generic and a TypeVar.",
      "Do not assume Box[int] rejects strings at runtime merely because the annotation exists.",
      "Expected output: 8 GearEx."
    ],
    "walkthrough": "Box accepts a typed value and returns it through get. Box[int] and Box[str] describe different static uses of the same runtime class.",
    "challenge": "Create a generic Pair with two type parameters. Explore how a static type checker describes its members.",
    "pitfalls": "Do not assume Box[int] rejects strings at runtime merely because the annotation exists."
  },
  {
    "id": "js-extension-custom-errors",
    "lang": "js",
    "title": "Error subclasses and finally",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Throw an Error object with meaningful context and handle or rethrow specific failures.",
    "intro": "JavaScript can throw any value, but Error objects provide meaningful messages and stack context. A custom subclass helps callers distinguish domain failures. finally runs when control exits the protected operation.",
    "syntax": "class InputError extends Error { ... }",
    "code": "class InputError extends Error {}\nfunction read(value) {\n  if (value < 0) throw new InputError(\"Negative\");\n  return value;\n}\ntry {\n  console.log(read(-1));\n} catch (error) {\n  if (!(error instanceof InputError)) throw error;\n  console.log(error.message);\n} finally {\n  console.log(\"Done\");\n}",
    "output": "Negative\nDone",
    "points": [
      "Throw an Error object with meaningful context and handle or rethrow specific failures.",
      "Do not catch every error and silently continue; use meaningful error types and retain the cause where appropriate.",
      "Expected output: Negative / Done."
    ],
    "walkthrough": "read throws InputError for a negative value. The catch block handles that type and prints Negative. A different error would be rethrown. finally prints Done.",
    "challenge": "Call read(5), then throw a different Error and observe the difference in control flow.",
    "pitfalls": "Do not catch every error and silently continue; use meaningful error types and retain the cause where appropriate."
  },
  {
    "id": "js-extension-async-errors",
    "lang": "js",
    "title": "Asynchronous exceptions and Promise rejection",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Await a promise inside try to handle rejection at that boundary.",
    "intro": "An async function returns a Promise. A throw inside it rejects that Promise; awaiting it turns rejection into a thrown error at the awaiting expression. A synchronous try around an unawaited call does not generally catch a later rejection.",
    "syntax": "try { await task(); } catch (error) { ... }",
    "code": "async function task() {\n  throw new Error(\"Offline\");\n}\nasync function main() {\n  try {\n    await task();\n  } catch (error) {\n    console.log(error.message);\n  } finally {\n    console.log(\"Finished\");\n  }\n}\nmain();",
    "output": "Offline\nFinished",
    "points": [
      "Await a promise inside try to handle rejection at that boundary.",
      "Always await, return or handle a Promise whose rejection matters.",
      "Expected output: Offline / Finished."
    ],
    "walkthrough": "task rejects with Offline. main awaits it within try, so catch prints Offline and finally prints Finished. No network is required.",
    "challenge": "Replace await with a .catch handler and compare how errors are handled. Do not leave a rejection unhandled.",
    "pitfalls": "Always await, return or handle a Promise whose rejection matters."
  },
  {
    "id": "js-extension-reusable-functions",
    "lang": "js",
    "title": "Reusable JavaScript functions and template literals",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use dynamic functions for reusable operations and template literals for interpolation.",
    "intro": "Plain JavaScript has no C++-style type templates or TypeScript generic syntax. Functions can operate on multiple kinds of values through dynamic typing; template literals interpolate expressions and are unrelated to generic types.",
    "syntax": "const format = value => `Value: ${value}`;",
    "code": "const format = value => `Value: ${value}`;\nconst mapValues = (items, fn) => items.map(fn);\nconsole.log(mapValues([2, 3], x => x * 2).join(\", \"));\nconsole.log(format(\"GearEx\"));",
    "output": "4, 6\nValue: GearEx",
    "points": [
      "Use dynamic functions for reusable operations and template literals for interpolation.",
      "A template literal does not validate types; use appropriate runtime checks or a separate static type system.",
      "Expected output: 4, 6 / Value: GearEx."
    ],
    "walkthrough": "mapValues delegates to Array.map and doubles each number using a callback. format interpolates the string GearEx into a backtick-delimited string.",
    "challenge": "Use mapValues with strings and a callback that returns their lengths. Compare interpolation with concatenation.",
    "pitfalls": "A template literal does not validate types; use appropriate runtime checks or a separate static type system."
  },
  {
    "id": "java-extension-generic-methods",
    "lang": "java",
    "title": "Generic classes, methods and bounds",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use a type parameter and an extends bound to constrain Java generic operations.",
    "intro": "Java generics provide compile-time type safety for classes and methods. Bounds constrain reference type arguments to suitable classes or interfaces. Java generics use type erasure rather than C++-style specialization.",
    "syntax": "static <T extends Number> double twice(T value)",
    "code": "public class Main {\n    static <T extends Number> double twice(T value) {\n        return value.doubleValue() * 2;\n    }\n    public static void main(String[] args) {\n        System.out.println(twice(3));\n        System.out.println(twice(2.5));\n    }\n}",
    "output": "6.0\n5.0",
    "points": [
      "Use a type parameter and an extends bound to constrain Java generic operations.",
      "Java generics use reference types; use Integer rather than int as a type argument.",
      "Expected output: 6.0 / 5.0."
    ],
    "walkthrough": "The generic method accepts Integer or Double through autoboxing. Both extend Number, so doubleValue is available and the results are 6.0 and 5.0.",
    "challenge": "Define a generic Box<T> and add a bounded utility method. Try passing a String to twice and inspect the compiler error.",
    "pitfalls": "Java generics use reference types; use Integer rather than int as a type argument."
  },
  {
    "id": "java-extension-wildcards",
    "lang": "java",
    "title": "Wildcards, variance and type erasure",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use extends for reading producers and super for writing consumers.",
    "intro": "Java generic types are invariant. A bounded wildcard lets an API accept a family of compatible parameterizations: extends is useful when reading values, super when adding values of a known type. Most generic type arguments are erased at runtime.",
    "syntax": "List<? extends Number>; List<? super Integer>",
    "code": "import java.util.*;\npublic class Main {\n    static double total(List<? extends Number> items) {\n        double result = 0;\n        for (Number n : items) result += n.doubleValue();\n        return result;\n    }\n    static void addOne(List<? super Integer> items) { items.add(1); }\n    public static void main(String[] args) {\n        System.out.println(total(Arrays.asList(2, 3)));\n        List<Number> values = new ArrayList<>();\n        addOne(values);\n        System.out.println(values.get(0));\n    }\n}",
    "output": "5.0\n1",
    "points": [
      "Use extends for reading producers and super for writing consumers.",
      "Do not assume List<Integer> is a subtype of List<Number>; do not rely on reified element types at runtime.",
      "Expected output: 5.0 / 1."
    ],
    "walkthrough": "total reads a List<Integer> through an extends Number wildcard. addOne writes an Integer into a List<Number> through a super Integer wildcard.",
    "challenge": "Try total with List<Double>, then explain why adding a Double to List<? extends Number> is not generally safe.",
    "pitfalls": "Do not assume List<Integer> is a subtype of List<Number>; do not rely on reified element types at runtime."
  },
  {
    "id": "java-extension-checked-errors",
    "lang": "java",
    "title": "Checked, unchecked and custom exceptions",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Declare checked failures with throws and catch specific exceptions at recovery boundaries.",
    "intro": "Checked exceptions must be caught or declared in a method's throws clause. RuntimeException subclasses are unchecked; Error generally represents serious failures not intended for ordinary recovery. Custom checked or unchecked types express an API's failure contract.",
    "syntax": "class InputFailure extends Exception; void run() throws InputFailure",
    "code": "public class Main {\n    static class InputFailure extends Exception {\n        InputFailure(String message) { super(message); }\n    }\n    static void check(int score) throws InputFailure {\n        if (score < 0) throw new InputFailure(\"Negative\");\n    }\n    public static void main(String[] args) {\n        try { check(-1); }\n        catch (InputFailure e) { System.out.println(e.getMessage()); }\n        finally { System.out.println(\"Done\"); }\n    }\n}",
    "output": "Negative\nDone",
    "points": [
      "Declare checked failures with throws and catch specific exceptions at recovery boundaries.",
      "Catch specific exceptions; do not broadly catch Error or silently swallow unexpected failures.",
      "Expected output: Negative / Done."
    ],
    "walkthrough": "check declares a checked InputFailure and throws it for a negative score. main catches that specific type, prints its message, and runs finally.",
    "challenge": "Change InputFailure to extend RuntimeException and examine which throws declarations become optional.",
    "pitfalls": "Catch specific exceptions; do not broadly catch Error or silently swallow unexpected failures."
  },
  {
    "id": "java-extension-resources",
    "lang": "java",
    "title": "Try-with-resources and exception chaining",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Close AutoCloseable resources automatically using try-with-resources.",
    "intro": "Try-with-resources closes AutoCloseable objects when the block exits, even on failure. If the body and close both throw, the close failure can be recorded as suppressed on the primary exception. A cause can also be attached when translating an exception.",
    "syntax": "try (Resource resource = new Resource()) { ... }",
    "code": "public class Main {\n    static class Resource implements AutoCloseable {\n        public void close() { System.out.println(\"Closed\"); }\n    }\n    public static void main(String[] args) {\n        try (Resource r = new Resource()) {\n            throw new IllegalStateException(\"Failed\");\n        } catch (IllegalStateException e) {\n            System.out.println(e.getMessage());\n        }\n    }\n}",
    "output": "Closed\nFailed",
    "points": [
      "Close AutoCloseable resources automatically using try-with-resources.",
      "A finally block that throws or returns can obscure the original failure; prefer structured resource cleanup.",
      "Expected output: Closed / Failed."
    ],
    "walkthrough": "The body throws IllegalStateException. Resource.close runs first and prints Closed. The catch handler then prints Failed.",
    "challenge": "Open two resources and observe reverse close order. Add a cause when wrapping an exception.",
    "pitfalls": "A finally block that throws or returns can obscure the original failure; prefer structured resource cleanup."
  },
  {
    "id": "cs-extension-generic-classes",
    "lang": "cs",
    "title": "Generic classes and methods in C#",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use type parameters for reusable strongly typed classes and methods.",
    "intro": "C# generics parameterize types and methods while retaining runtime generic type information. Generic value types and reference types are supported; method type arguments may often be inferred.",
    "syntax": "class Box<T> { ... }; static T Identity<T>(T value)",
    "code": "using System;\nclass Box<T> {\n    public T Value { get; }\n    public Box(T value) { Value = value; }\n}\nclass Program {\n    static T Identity<T>(T value) { return value; }\n    static void Main() {\n        Console.WriteLine(new Box<int>(7).Value);\n        Console.WriteLine(Identity(\"GearEx\"));\n    }\n}",
    "output": "7\nGearEx",
    "points": [
      "Use type parameters for reusable strongly typed classes and methods.",
      "Avoid unnecessary object casts; use constraints when an operation needs a capability not guaranteed by T.",
      "Expected output: 7 / GearEx."
    ],
    "walkthrough": "Box<int> stores an integer. Identity infers string from GearEx and returns the same value. Neither API needs an untyped object cast.",
    "challenge": "Add a generic Pair<TFirst,TSecond> and construct an integer/string pair.",
    "pitfalls": "Avoid unnecessary object casts; use constraints when an operation needs a capability not guaranteed by T."
  },
  {
    "id": "cs-extension-constraints",
    "lang": "cs",
    "title": "Generic constraints and variance",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use where constraints and variance only where the type contract permits them.",
    "intro": "A where constraint states requirements on a generic type argument. The compiler permits operations guaranteed by that constraint. Covariance (out) and contravariance (in) apply to eligible generic interfaces and delegates, not arbitrary generic classes.",
    "syntax": "where T : IComparable<T>; interface IProducer<out T>",
    "code": "using System;\nclass Program {\n    static T Larger<T>(T a, T b) where T : IComparable<T> {\n        return a.CompareTo(b) >= 0 ? a : b;\n    }\n    static void Main() {\n        Console.WriteLine(Larger(3, 8));\n        Console.WriteLine(Larger(1.5, 0.5));\n    }\n}",
    "output": "8\n1.5",
    "points": [
      "Use where constraints and variance only where the type contract permits them.",
      "Do not assume List<Derived> converts to List<Base>; variance applies to eligible reference-type conversions.",
      "Expected output: 8 / 1.5."
    ],
    "walkthrough": "Larger requires IComparable<T>, so CompareTo is available. The integer and double calls infer their own T and return the larger value.",
    "challenge": "Create an interface IProducer<out T> and explore reference-type covariance. Try Larger with a type that lacks the required interface.",
    "pitfalls": "Do not assume List<Derived> converts to List<Base>; variance applies to eligible reference-type conversions."
  },
  {
    "id": "cs-extension-exception-filters",
    "lang": "cs",
    "title": "Custom exceptions, filters and rethrow",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use exception filters for targeted recovery and bare throw to retain stack context.",
    "intro": "C# uses try, catch, throw and finally. A catch filter selects a handler using a condition; it does not convert exceptions into return codes. Custom exception types communicate domain failures. Bare throw inside catch preserves the active exception's original stack information.",
    "syntax": "catch (Exception e) when (condition) { ... }",
    "code": "using System;\nclass InputError : Exception {\n    public InputError(string message) : base(message) {}\n}\nclass Program {\n    static void Main() {\n        try { throw new InputError(\"Negative\"); }\n        catch (InputError e) when (e.Message == \"Negative\") {\n            Console.WriteLine(e.Message);\n        }\n        finally { Console.WriteLine(\"Done\"); }\n    }\n}",
    "output": "Negative\nDone",
    "points": [
      "Use exception filters for targeted recovery and bare throw to retain stack context.",
      "Catch specific types first; prefer bare throw for rethrowing inside a catch rather than throw e.",
      "Expected output: Negative / Done."
    ],
    "walkthrough": "The thrown InputError matches both the type and filter, so the handler prints Negative. finally runs afterward and prints Done. A false filter would let another handler or caller handle it.",
    "challenge": "Change the message and add a second handler for other InputError instances. Compare bare throw with throw e.",
    "pitfalls": "Catch specific types first; prefer bare throw for rethrowing inside a catch rather than throw e."
  },
  {
    "id": "cs-extension-disposal-async",
    "lang": "cs",
    "title": "using, disposal and asynchronous exceptions",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Use using for deterministic cleanup and await inside try for task failures.",
    "intro": "using ensures IDisposable.Dispose is called when a scope is exited. Exceptions from an awaited Task are observed at await and can be caught by the surrounding try. Asynchronous disposable resources can use await using when supported.",
    "syntax": "using (Resource r = ...) { ... }; await Task",
    "code": "using System;\nusing System.Threading.Tasks;\nclass Resource : IDisposable {\n    public void Dispose() { Console.WriteLine(\"Disposed\"); }\n}\nclass Program {\n    static async Task Work() {\n        await Task.Yield();\n        throw new InvalidOperationException(\"Failed\");\n    }\n    static async Task Main() {\n        try {\n            using (var r = new Resource()) { await Work(); }\n        } catch (InvalidOperationException e) { Console.WriteLine(e.Message); }\n    }\n}",
    "output": "Disposed\nFailed",
    "points": [
      "Use using for deterministic cleanup and await inside try for task failures.",
      "Do not leave important tasks unobserved; avoid async void except for appropriate event handlers.",
      "Expected output: Disposed / Failed."
    ],
    "walkthrough": "Work yields and then throws. The await observes the task failure inside using, so disposal prints Disposed before the outer handler prints Failed.",
    "challenge": "Make Work complete normally and predict the output. Explore how await using differs for IAsyncDisposable.",
    "pitfalls": "Do not leave important tasks unobserved; avoid async void except for appropriate event handlers."
  },
  {
    "id": "sql-extension-transactions",
    "lang": "sql",
    "title": "SQLite transactions and rollback",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Group related changes in a transaction and roll them back when needed.",
    "intro": "SQLite has transactions rather than C++-style templates and exception handlers in ordinary SQL statements. A transaction groups changes; COMMIT persists them, while ROLLBACK discards the uncommitted changes.",
    "syntax": "BEGIN; ... ROLLBACK; -- or COMMIT",
    "code": "CREATE TABLE accounts(balance INTEGER);\nINSERT INTO accounts VALUES (10);\nBEGIN;\nUPDATE accounts SET balance = 20;\nROLLBACK;\nSELECT balance FROM accounts;",
    "output": "10",
    "points": [
      "Group related changes in a transaction and roll them back when needed.",
      "A host application must handle database errors and decide whether to roll back; do not assume every error rolls back an entire transaction.",
      "Expected output: 10."
    ],
    "walkthrough": "The initial row has balance 10. UPDATE changes it within the transaction, but ROLLBACK discards that update. The query returns the original 10.",
    "challenge": "Replace ROLLBACK with COMMIT and predict the new value. Explore savepoints for partial rollback.",
    "pitfalls": "A host application must handle database errors and decide whether to roll back; do not assume every error rolls back an entire transaction."
  },
  {
    "id": "sql-extension-conflicts",
    "lang": "sql",
    "title": "SQLite constraints and conflict policies",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Choose an explicit conflict policy for a known constraint instead of silently hiding unexpected errors.",
    "intro": "SQLite constraints protect data invariants. ON CONFLICT supports specific uniqueness-conflict handling with an upsert, while other constraint failures require appropriate handling. Ordinary SQLite SQL does not have a general TRY/CATCH construct.",
    "syntax": "INSERT ... ON CONFLICT(id) DO UPDATE SET ...",
    "code": "CREATE TABLE scores(id INTEGER PRIMARY KEY, value INTEGER CHECK(value >= 0));\nINSERT INTO scores VALUES (1, 7);\nINSERT INTO scores VALUES (1, 9)\nON CONFLICT(id) DO UPDATE SET value = excluded.value;\nSELECT value FROM scores WHERE id = 1;",
    "output": "9",
    "points": [
      "Choose an explicit conflict policy for a known constraint instead of silently hiding unexpected errors.",
      "Avoid indiscriminate INSERT OR IGNORE when failures should be visible. UPSERT does not handle every kind of constraint violation.",
      "Expected output: 9."
    ],
    "walkthrough": "The second insert conflicts with the existing primary key. Its explicit upsert updates the row to excluded.value, which is 9. The CHECK constraint still applies.",
    "challenge": "Try a negative value separately and inspect the constraint error. Compare DO NOTHING with DO UPDATE.",
    "pitfalls": "Avoid indiscriminate INSERT OR IGNORE when failures should be visible. UPSERT does not handle every kind of constraint violation."
  },
  {
    "id": "sql-extension-reuse",
    "lang": "sql",
    "title": "Reusable SQL queries and bound parameters",
    "level": "Advanced",
    "extension": true,
    "execution": "compiler",
    "description": "Reuse query definitions with views or CTEs; bind values through the host database API.",
    "intro": "SQLite views and common table expressions help reuse or organize query logic, but they are not programming-language templates. Prepared statements use host API parameter binding to supply data safely, not string interpolation.",
    "syntax": "WITH ... SELECT ...; host: WHERE id = ?",
    "code": "CREATE TABLE products(id INTEGER PRIMARY KEY, price INTEGER);\nINSERT INTO products VALUES (1, 20), (2, 35);\nWITH expensive AS (SELECT id FROM products WHERE price >= 30)\nSELECT id FROM expensive;",
    "output": "2",
    "points": [
      "Reuse query definitions with views or CTEs; bind values through the host database API.",
      "The GearEx SQL compiler runs SQL text, not arbitrary host-language parameter binding APIs; use a database driver for binding.",
      "Expected output: 2."
    ],
    "walkthrough": "The CTE names the result of filtering products by price. The final SELECT reads the matching identifier 2. A real host application could bind the threshold as a parameter rather than build SQL text.",
    "challenge": "Change the threshold and predict the rows. In a host application, replace the literal threshold with a bound parameter.",
    "pitfalls": "The GearEx SQL compiler runs SQL text, not arbitrary host-language parameter binding APIs; use a database driver for binding."
  }
]);
QUESTIONS.push(...[
  {
    "id": "c-extension-status-q",
    "lang": "c",
    "extension": true,
    "question": "Which approach reports failure while retaining a separate result in C?",
    "options": [
      "Return a status and write the result only on success.",
      "Use a C++ catch block",
      "Ignore the returned status",
      "Always divide before checking the divisor"
    ],
    "answer": 0,
    "explanation": "Return a status and write the result only on success. Check the status before reading the output; do not assume a failed call wrote a result."
  },
  {
    "id": "c-extension-errno-q",
    "lang": "c",
    "extension": true,
    "question": "What should you check when validating a complete strtol conversion?",
    "options": [
      "Only the first character",
      "Check both the conversion end pointer and errno after strtol.",
      "Only errno regardless of the function result",
      "Only whether the returned number is zero"
    ],
    "answer": 1,
    "explanation": "Check both the conversion end pointer and errno after strtol. Reset errno when the documented API requires it; inspect the documented return value and end pointer too."
  },
  {
    "id": "c-extension-generic-q",
    "lang": "c",
    "extension": true,
    "question": "What does C11 _Generic do?",
    "options": [
      "Creates a C++ class template",
      "Throws a typed exception",
      "Select an expression according to a compile-time type using _Generic.",
      "Chooses a branch based only on a runtime string"
    ],
    "answer": 2,
    "explanation": "Select an expression according to a compile-time type using _Generic. A generic selection needs a matching association or default; it does not generate a new function implementation."
  },
  {
    "id": "c-extension-macros-q",
    "lang": "c",
    "extension": true,
    "question": "Which rule makes a function-like C macro safer?",
    "options": [
      "Always evaluate arguments repeatedly",
      "Use a catch block to fix macro expansion",
      "Remove all parentheses around arguments",
      "Parenthesize macro arguments and avoid repeated side-effectful expressions."
    ],
    "answer": 3,
    "explanation": "Parenthesize macro arguments and avoid repeated side-effectful expressions. Do not pass increment expressions such as n++ to a macro that evaluates its argument more than once."
  },
  {
    "id": "c-extension-callbacks-q",
    "lang": "c",
    "extension": true,
    "question": "How does qsort compare elements generically?",
    "options": [
      "Use a correctly typed comparator with a generic qsort interface.",
      "It guesses the pointed-to object type",
      "It requires C++ templates",
      "It always subtracts two integers"
    ],
    "answer": 0,
    "explanation": "Use a correctly typed comparator with a generic qsort interface. A wrong element size or incompatible cast can cause undefined behavior."
  },
  {
    "id": "c-extension-nonlocal-q",
    "lang": "c",
    "extension": true,
    "question": "What is the key limitation of setjmp and longjmp?",
    "options": [
      "They automatically destroy C++ objects",
      "Use setjmp and longjmp only for carefully controlled nonlocal control flow.",
      "They are type-safe exceptions",
      "They are a replacement for all status returns"
    ],
    "answer": 1,
    "explanation": "Use setjmp and longjmp only for carefully controlled nonlocal control flow. Never jump to an environment whose function has returned. Modified non-volatile automatic locals in the setjmp function can become indeterminate."
  },
  {
    "id": "cpp-extension-deduction-q",
    "lang": "cpp",
    "extension": true,
    "question": "How can larger(3, 4.5) use the single-type template?",
    "options": [
      "Catch a runtime exception to infer T",
      "Use template syntax only after compilation",
      "Use explicit template arguments or a suitable overload when deduction cannot choose one type.",
      "Convert both values to unrelated pointer types"
    ],
    "answer": 2,
    "explanation": "Use explicit template arguments or a suitable overload when deduction cannot choose one type. Do not assume two unlike argument types always deduce a common T."
  },
  {
    "id": "cpp-extension-class-templates-q",
    "lang": "cpp",
    "extension": true,
    "question": "What does the T parameter accomplish in a class template?",
    "options": [
      "Stores every value as void*",
      "Creates one untyped runtime class",
      "Prevents use of member functions",
      "Parameterize a class so its stored values and operations share a compile-time type."
    ],
    "answer": 3,
    "explanation": "Parameterize a class so its stored values and operations share a compile-time type. Template definitions generally need to be visible where they are instantiated; avoid returning references to destroyed objects."
  },
  {
    "id": "cpp-extension-non-type-q",
    "lang": "cpp",
    "extension": true,
    "question": "What does N represent in Buffer<double,5>?",
    "options": [
      "Use a compile-time value parameter to encode a fixed size in a template type.",
      "A runtime exception type",
      "A dynamically inferred pointer",
      "An arbitrary input read after instantiation"
    ],
    "answer": 0,
    "explanation": "Use a compile-time value parameter to encode a fixed size in a template type. A non-type size argument must meet the language's constant-expression requirements."
  },
  {
    "id": "cpp-extension-specialization-q",
    "lang": "cpp",
    "extension": true,
    "question": "What is class template partial specialization used for?",
    "options": [
      "Changing arbitrary runtime objects",
      "Customize a class template for a specific type or a family of types through specialization.",
      "Catching exceptions without a handler",
      "Replacing all template arguments with one fixed int"
    ],
    "answer": 1,
    "explanation": "Customize a class template for a specific type or a family of types through specialization. Function templates cannot be partially specialized; use overloads or delegate to a class template."
  },
  {
    "id": "cpp-extension-variadic-q",
    "lang": "cpp",
    "extension": true,
    "question": "What does a variadic template parameter pack allow?",
    "options": [
      "Only a fixed pair of parameters",
      "Only one runtime type",
      "Expand a parameter pack and combine its values using a fold expression.",
      "Automatic exception suppression"
    ],
    "answer": 2,
    "explanation": "Expand a parameter pack and combine its values using a fold expression. Use an appropriate identity for empty packs; the chosen operation must be valid for all participating types."
  },
  {
    "id": "cpp-extension-constraints-q",
    "lang": "cpp",
    "extension": true,
    "question": "What is the purpose of a C++20 concept?",
    "options": [
      "Catch exceptions during execution",
      "Convert every input to int",
      "Delay type checking until after execution",
      "Constrain a template so unsuitable argument types are rejected at compile time."
    ],
    "answer": 3,
    "explanation": "Constrain a template so unsuitable argument types are rejected at compile time. Concepts require C++20 or newer and do not replace runtime validation of values."
  },
  {
    "id": "cpp-extension-custom-exceptions-q",
    "lang": "cpp",
    "extension": true,
    "question": "What is the preferred order for C++ handlers in an exception hierarchy?",
    "options": [
      "Throw a meaningful exception object and catch specific derived types before base types.",
      "Catch the base type first",
      "Catch by value to preserve derived data",
      "Catch only unrelated integer values"
    ],
    "answer": 0,
    "explanation": "Throw a meaningful exception object and catch specific derived types before base types. Place specific derived exception handlers before base handlers. Catching by value can slice an exception object."
  },
  {
    "id": "cpp-extension-propagation-q",
    "lang": "cpp",
    "extension": true,
    "question": "How should a C++ handler rethrow the same active exception?",
    "options": [
      "Throw a new unrelated value",
      "Rethrow with throw; to preserve the currently handled exception.",
      "Return normally from the handler",
      "Use goto to escape the handler"
    ],
    "answer": 1,
    "explanation": "Rethrow with throw; to preserve the currently handled exception. Bare throw requires an active handled exception; throw e can copy or slice the exception."
  },
  {
    "id": "cpp-extension-raii-unwinding-q",
    "lang": "cpp",
    "extension": true,
    "question": "How does RAII support exception-safe cleanup?",
    "options": [
      "It makes exceptions impossible",
      "It skips destructors during a throw",
      "Use automatic objects to release resources when exceptions leave a scope.",
      "It requires every caller to manually free each resource"
    ],
    "answer": 2,
    "explanation": "Use automatic objects to release resources when exceptions leave a scope. Destructors used for cleanup should not let exceptions escape; throwing during unwinding can terminate the program."
  },
  {
    "id": "cpp-extension-exception-guarantees-q",
    "lang": "cpp",
    "extension": true,
    "question": "How does prepare-then-commit help provide a strong guarantee?",
    "options": [
      "It modifies state before checking failure",
      "It catches all exceptions without preserving state",
      "It guarantees any operation is automatically noexcept",
      "Design operations with explicit exception guarantees and commit state only after potentially throwing work succeeds."
    ],
    "answer": 3,
    "explanation": "Design operations with explicit exception guarantees and commit state only after potentially throwing work succeeds. Do not declare noexcept on code that can unexpectedly let exceptions escape; noexcept is not a recovery handler."
  },
  {
    "id": "py-extension-finally-q",
    "lang": "py",
    "extension": true,
    "question": "What is finally used for?",
    "options": [
      "Use else for the success path and finally for cleanup that runs on exit.",
      "It runs only when conversion fails",
      "It only executes before try",
      "It replaces all except handlers"
    ],
    "answer": 0,
    "explanation": "Use else for the success path and finally for cleanup that runs on exit. Do not return from finally to suppress an active exception unintentionally."
  },
  {
    "id": "py-extension-custom-errors-q",
    "lang": "py",
    "extension": true,
    "question": "How can a Python domain exception retain its original cause?",
    "options": [
      "Always catch BaseException without re-raising",
      "Raise a domain-specific exception from its underlying cause.",
      "Use a C++ template parameter",
      "Delete the underlying exception"
    ],
    "answer": 1,
    "explanation": "Raise a domain-specific exception from its underlying cause. Catch specific errors and preserve context instead of silently discarding failures."
  },
  {
    "id": "py-extension-typing-q",
    "lang": "py",
    "extension": true,
    "question": "What does TypeVar primarily provide in Python?",
    "options": [
      "C++-style compile-time code generation",
      "Automatic runtime enforcement of every annotation",
      "Describe a relationship between input and output types using TypeVar.",
      "Automatic exception recovery"
    ],
    "answer": 2,
    "explanation": "Describe a relationship between input and output types using TypeVar. Type annotations do not prevent IndexError for an empty sequence; runtime validation is still needed."
  },
  {
    "id": "py-extension-generic-classes-q",
    "lang": "py",
    "extension": true,
    "question": "How does Python Generic differ from a C++ class template?",
    "options": [
      "It always generates separate machine-code classes",
      "It has no relationship to annotations",
      "It prevents every invalid runtime value automatically",
      "Parameterize a Python class with Generic and a TypeVar."
    ],
    "answer": 3,
    "explanation": "Parameterize a Python class with Generic and a TypeVar. Do not assume Box[int] rejects strings at runtime merely because the annotation exists."
  },
  {
    "id": "js-extension-custom-errors-q",
    "lang": "js",
    "extension": true,
    "question": "What is a good practice when throwing and handling JavaScript errors?",
    "options": [
      "Throw an Error object with meaningful context and handle or rethrow specific failures.",
      "Throw only anonymous numbers",
      "Catch every error and ignore it",
      "Use C++ template specialization"
    ],
    "answer": 0,
    "explanation": "Throw an Error object with meaningful context and handle or rethrow specific failures. Do not catch every error and silently continue; use meaningful error types and retain the cause where appropriate."
  },
  {
    "id": "js-extension-async-errors-q",
    "lang": "js",
    "extension": true,
    "question": "How can try/catch handle a rejected Promise in an async function?",
    "options": [
      "Only surround an unawaited call with try",
      "Await a promise inside try to handle rejection at that boundary.",
      "Use synchronous throw outside the Promise",
      "Ignore the returned Promise"
    ],
    "answer": 1,
    "explanation": "Await a promise inside try to handle rejection at that boundary. Always await, return or handle a Promise whose rejection matters."
  },
  {
    "id": "js-extension-reusable-functions-q",
    "lang": "js",
    "extension": true,
    "question": "What distinguishes JavaScript template literals from C++ templates?",
    "options": [
      "They instantiate typed functions at compile time",
      "They implement typed exception hierarchies",
      "Use dynamic functions for reusable operations and template literals for interpolation.",
      "They require TypeScript syntax in ordinary JavaScript"
    ],
    "answer": 2,
    "explanation": "Use dynamic functions for reusable operations and template literals for interpolation. A template literal does not validate types; use appropriate runtime checks or a separate static type system."
  },
  {
    "id": "java-extension-generic-methods-q",
    "lang": "java",
    "extension": true,
    "question": "What is the role of extends Number in a Java type parameter?",
    "options": [
      "It converts every value into a string",
      "It catches NumberFormatException",
      "It generates C++ specializations",
      "Use a type parameter and an extends bound to constrain Java generic operations."
    ],
    "answer": 3,
    "explanation": "Use a type parameter and an extends bound to constrain Java generic operations. Java generics use reference types; use Integer rather than int as a type argument."
  },
  {
    "id": "java-extension-wildcards-q",
    "lang": "java",
    "extension": true,
    "question": "Which wildcard pattern is appropriate for reading numbers from a producer?",
    "options": [
      "Use extends for reading producers and super for writing consumers.",
      "List<?> always permits adding any Number",
      "List<Integer> is directly assignable to List<Number>",
      "List<? super Integer> guarantees every read is Integer"
    ],
    "answer": 0,
    "explanation": "Use extends for reading producers and super for writing consumers. Do not assume List<Integer> is a subtype of List<Number>; do not rely on reified element types at runtime."
  },
  {
    "id": "java-extension-checked-errors-q",
    "lang": "java",
    "extension": true,
    "question": "What is required when calling a method that can throw a checked exception?",
    "options": [
      "Catch every Error in the process",
      "Declare checked failures with throws and catch specific exceptions at recovery boundaries.",
      "Ignore it because Java is dynamically typed",
      "Use a C++ noexcept declaration"
    ],
    "answer": 1,
    "explanation": "Declare checked failures with throws and catch specific exceptions at recovery boundaries. Catch specific exceptions; do not broadly catch Error or silently swallow unexpected failures."
  },
  {
    "id": "java-extension-resources-q",
    "lang": "java",
    "extension": true,
    "question": "What does try-with-resources guarantee for a successfully opened resource?",
    "options": [
      "It suppresses all exceptions silently",
      "It keeps the resource open forever",
      "Close AutoCloseable resources automatically using try-with-resources.",
      "It closes the resource only on success"
    ],
    "answer": 2,
    "explanation": "Close AutoCloseable resources automatically using try-with-resources. A finally block that throws or returns can obscure the original failure; prefer structured resource cleanup."
  },
  {
    "id": "cs-extension-generic-classes-q",
    "lang": "cs",
    "extension": true,
    "question": "What does a C# generic type parameter provide?",
    "options": [
      "It makes all values strings",
      "It is only a template literal",
      "It automatically catches every exception",
      "Use type parameters for reusable strongly typed classes and methods."
    ],
    "answer": 3,
    "explanation": "Use type parameters for reusable strongly typed classes and methods. Avoid unnecessary object casts; use constraints when an operation needs a capability not guaranteed by T."
  },
  {
    "id": "cs-extension-constraints-q",
    "lang": "cs",
    "extension": true,
    "question": "Why is the IComparable<T> constraint needed?",
    "options": [
      "Use where constraints and variance only where the type contract permits them.",
      "It catches exceptions at runtime",
      "It disables compile-time checking",
      "It turns generic methods into SQL queries"
    ],
    "answer": 0,
    "explanation": "Use where constraints and variance only where the type contract permits them. Do not assume List<Derived> converts to List<Base>; variance applies to eligible reference-type conversions."
  },
  {
    "id": "cs-extension-exception-filters-q",
    "lang": "cs",
    "extension": true,
    "question": "What is an exception filter used for in C#?",
    "options": [
      "It catches all failures regardless of type",
      "Use exception filters for targeted recovery and bare throw to retain stack context.",
      "It discards stack information automatically",
      "It converts a generic type to object"
    ],
    "answer": 1,
    "explanation": "Use exception filters for targeted recovery and bare throw to retain stack context. Catch specific types first; prefer bare throw for rethrowing inside a catch rather than throw e."
  },
  {
    "id": "cs-extension-disposal-async-q",
    "lang": "cs",
    "extension": true,
    "question": "How can a C# task failure be handled while disposing a resource?",
    "options": [
      "Ignore the task and its errors",
      "Call Dispose only after a successful await",
      "Use using for deterministic cleanup and await inside try for task failures.",
      "Use C++ catch by reference"
    ],
    "answer": 2,
    "explanation": "Use using for deterministic cleanup and await inside try for task failures. Do not leave important tasks unobserved; avoid async void except for appropriate event handlers."
  },
  {
    "id": "sql-extension-transactions-q",
    "lang": "sql",
    "extension": true,
    "question": "How can SQLite discard uncommitted changes in a transaction?",
    "options": [
      "Use C++ throw inside SELECT",
      "Run another SELECT to undo writes",
      "Use a Java generic type",
      "Group related changes in a transaction and roll them back when needed."
    ],
    "answer": 3,
    "explanation": "Group related changes in a transaction and roll them back when needed. A host application must handle database errors and decide whether to roll back; do not assume every error rolls back an entire transaction."
  },
  {
    "id": "sql-extension-conflicts-q",
    "lang": "sql",
    "extension": true,
    "question": "What does an SQLite upsert handle here?",
    "options": [
      "Choose an explicit conflict policy for a known constraint instead of silently hiding unexpected errors.",
      "Every database error including all CHECK failures",
      "C++ template instantiation",
      "Automatic rollback of all prior transactions"
    ],
    "answer": 0,
    "explanation": "Choose an explicit conflict policy for a known constraint instead of silently hiding unexpected errors. Avoid indiscriminate INSERT OR IGNORE when failures should be visible. UPSERT does not handle every kind of constraint violation."
  },
  {
    "id": "sql-extension-reuse-q",
    "lang": "sql",
    "extension": true,
    "question": "What is the correct way to supply dynamic data to a prepared SQL statement?",
    "options": [
      "Concatenate untrusted input directly into SQL",
      "Reuse query definitions with views or CTEs; bind values through the host database API.",
      "Use C++ exception syntax inside SELECT",
      "Assume a view automatically binds user input"
    ],
    "answer": 1,
    "explanation": "Reuse query definitions with views or CTEs; bind values through the host database API. The GearEx SQL compiler runs SQL text, not arbitrary host-language parameter binding APIs; use a database driver for binding."
  }
]);
