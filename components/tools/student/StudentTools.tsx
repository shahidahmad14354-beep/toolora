"use client";

import { useMemo, useState } from "react";


export default function StudentTools() {

const [active,setActive] = useState("percentage");


const [total,setTotal] = useState("");
const [obtained,setObtained] = useState("");

const [credits,setCredits] = useState("");
const [points,setPoints] = useState("");

const [result,setResult] = useState("");

const [search, setSearch] = useState("");


const tools = [

{
id:"percentage",
name:"Student Percentage Calculator",
icon:"📊"
},

{
id:"gpa",
name:"GPA Calculator",
icon:"🎓"
},

{
id:"cgpa",
name:"CGPA Calculator",
icon:"🏆"
},

{
id:"attendance",
name:"Attendance Calculator",
icon:"📅"
},

{
id:"required",
name:"Required Marks Calculator",
icon:"🎯"
},

{
id:"grade",
name:"Grade Converter",
icon:"🔄"
},

{
id:"average",
name:"Average Marks Calculator",
icon:"📈"
},

{
id:"final",
name:"Final Grade Calculator",
icon:"⭐"
},

{
id:"study",
name:"Study Time Calculator",
icon:"⏱️"
},

{
id:"countdown",
name:"Exam Countdown",
icon:"🚀"
},

{
id:"schoolAge",
name:"Age for School Calculator",
icon:"🏫"
}

];

const filteredTools = useMemo(() => {
  return tools.filter((tool) =>
    tool.name.toLowerCase().includes(search.toLowerCase())
  );
}, [search]);


function calculatePercentage(){

const t = Number(total);
const o = Number(obtained);

if(!t || !o) return;

const percentage = (o/t)*100;

setResult(
`Percentage: ${percentage.toFixed(2)}%`
);

}



function calculateGPA(){

const c = Number(credits);
const p = Number(points);

if(!c || !p) return;

const gpa = p/c;

setResult(
`GPA: ${gpa.toFixed(2)}`
);

}





return (

<div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 p-6 flex gap-6">


<aside className="
max-w-sm
bg-white
rounded-3xl
shadow-xl
p-6
border
">


<h2 className="
text-2xl
font-black
mb-6
">

🎓 Student Tools

<input
  type="text"
  placeholder="Search tools..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full mt-5 mb-6 rounded-xl border p-3 outline-none focus:ring-2 focus:ring-blue-500"
/>

</h2>



<div className="space-y-3">


{

filteredTools.map((tool)=>(

<button

key={tool.id}

onClick={()=>{

setActive(tool.id);
setResult("");

}}

className={`
w-full
text-left
p-4
rounded-2xl
font-semibold
transition-all
duration-300
hover:scale-105

${
active===tool.id

?
"bg-blue-600 text-white shadow-lg"

:

"hover:bg-blue-50 text-slate-700"

}

`}

>

<span className="text-xl mr-3">
{tool.icon}
</span>

{tool.name}

</button>


))

}


</div>


</aside>





<main className="
flex-1
bg-white
rounded-3xl
shadow-xl
p-10
border
">

<div className="
mb-8
">

<h2 className="
text-sm
uppercase
tracking-widest
text-blue-600
font-bold
">

TOOLORA STUDENT SUITE

</h2>

<p className="
text-slate-500
mt-2
">

Smart calculators for students, grades and exams.

</p>

</div>

{active==="percentage" && (

<>

<h1 className="
text-4xl
font-black
">

Student Percentage Calculator

</h1>


<input

className="
border
p-4
rounded-xl
w-full
mt-8
"

placeholder="Total Marks"

value={total}

onChange={(e)=>setTotal(e.target.value)}

/>



<input

className="
border
p-4
rounded-xl
w-full
mt-4
"

placeholder="Obtained Marks"

value={obtained}

onChange={(e)=>setObtained(e.target.value)}

/>



<button

onClick={calculatePercentage}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate

</button>


</>

)}






{active==="gpa" && (

<>

<h1 className="
text-4xl
font-black
">

GPA Calculator

</h1>



<input

className="
border
p-4
rounded-xl
w-full
mt-8
"

placeholder="Total Credit Hours"

value={credits}

onChange={(e)=>setCredits(e.target.value)}

/>



<input

className="
border
p-4
rounded-xl
w-full
mt-4
"

placeholder="Total Grade Points"

value={points}

onChange={(e)=>setPoints(e.target.value)}

/>



<button

onClick={calculateGPA}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate GPA

</button>


</>

)}

{active==="cgpa" && (

<>

<h1 className="
text-4xl
font-black
">
CGPA Calculator
</h1>

<p className="mt-4 text-slate-600">
Convert your total grade points into CGPA.
</p>


<input

className="
border
p-4
rounded-xl
w-full
mt-8
"

placeholder="Total Grade Points"

id="cgpaPoints"

/>


<input

className="
border
p-4
rounded-xl
w-full
mt-4
"

placeholder="Number of Semesters"

id="semesters"

/>


<button

onClick={()=>{

const points =
Number((document.getElementById("cgpaPoints") as HTMLInputElement).value);

const sem =
Number((document.getElementById("semesters") as HTMLInputElement).value);


if(points && sem){

setResult(
`CGPA: ${(points/sem).toFixed(2)}`
);

}

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate CGPA

</button>


</>

)}

{active==="attendance" && (

<>

<h1 className="
text-4xl
font-black
">
Attendance Calculator
</h1>


<input

className="
border
p-4
rounded-xl
w-full
mt-8
"

placeholder="Total Classes"

id="totalClasses"

/>


<input

className="
border
p-4
rounded-xl
w-full
mt-4
"

placeholder="Classes Attended"

id="attendedClasses"

/>


<button

onClick={()=>{

const total =
Number((document.getElementById("totalClasses") as HTMLInputElement).value);

const attended =
Number((document.getElementById("attendedClasses") as HTMLInputElement).value);


if(total && attended){

setResult(
`Attendance: ${((attended/total)*100).toFixed(2)}%`
);

}

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate Attendance

</button>


</>

)} 

{active==="required" && (

<>

<h1 className="
text-4xl
font-black
">
Required Marks Calculator
</h1>


<input

className="
border
p-4
rounded-xl
w-full
mt-8
"

placeholder="Target Percentage"

id="target"

/>


<input

className="
border
p-4
rounded-xl
w-full
mt-4
"

placeholder="Total Marks"

id="reqTotal"

/>


<input

className="
border
p-4
rounded-xl
w-full
mt-4
"

placeholder="Current Marks"

id="current"

/>


<button

onClick={()=>{

const target =
Number((document.getElementById("target") as HTMLInputElement).value);

const total =
Number((document.getElementById("reqTotal") as HTMLInputElement).value);

const current =
Number((document.getElementById("current") as HTMLInputElement).value);


if(target && total){

const needed =
(target/100*total)-current;

setResult(
`You need ${needed.toFixed(2)} more marks`
);

}

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate

</button>


</>

)}

{active==="grade" && (

<>

<h1 className="
text-4xl
font-black
">
Grade Converter
</h1>


<input

className="
border
p-4
rounded-xl
w-full
mt-8
"

placeholder="Enter Percentage"

id="gradePercent"

/>


<button

onClick={()=>{

const p =
Number((document.getElementById("gradePercent") as HTMLInputElement).value);


let grade="";


if(p>=90) grade="A+";
else if(p>=80) grade="A";
else if(p>=70) grade="B";
else if(p>=60) grade="C";
else if(p>=50) grade="D";
else grade="F";


setResult(`Grade: ${grade}`);

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Convert Grade

</button>


</>

)}

{active==="average" && (

<>

<h1 className="
text-4xl
font-black
">
Average Marks Calculator
</h1>


<input
className="
border
p-4
rounded-xl
w-full
mt-8
"
placeholder="Marks separated by commas (Example: 80,75,90)"
id="averageMarks"
/>


<button

onClick={()=>{

const value =
(document.getElementById("averageMarks") as HTMLInputElement).value;


const marks =
value.split(",").map(Number);


const total =
marks.reduce((a,b)=>a+b,0);


const avg =
total / marks.length;


setResult(
`Average Marks: ${avg.toFixed(2)}`
);

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate Average

</button>


</>

)}

{active==="final" && (

<>

<h1 className="
text-4xl
font-black
">
Final Grade Calculator
</h1>


<input
className="
border
p-4
rounded-xl
w-full
mt-8
"
placeholder="Assignment Percentage"
id="assignment"
/>


<input
className="
border
p-4
rounded-xl
w-full
mt-4
"
placeholder="Exam Percentage"
id="exam"
/>


<button

onClick={()=>{

const a =
Number((document.getElementById("assignment") as HTMLInputElement).value);

const e =
Number((document.getElementById("exam") as HTMLInputElement).value);


const final =
a+e;


setResult(
`Final Grade: ${final}%`
);

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate

</button>


</>

)}

{active==="study" && (

<>

<h1 className="
text-4xl
font-black
">
Study Time Calculator
</h1>


<input
className="
border
p-4
rounded-xl
w-full
mt-8
"
placeholder="Number of Subjects"
id="subjects"
/>


<input
className="
border
p-4
rounded-xl
w-full
mt-4
"
placeholder="Hours Per Subject"
id="hours"
/>


<button

onClick={()=>{

const s =
Number((document.getElementById("subjects") as HTMLInputElement).value);

const h =
Number((document.getElementById("hours") as HTMLInputElement).value);


setResult(
`Total Study Time: ${s*h} hours`
);

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate

</button>


</>

)}

{active==="countdown" && (

<>

<h1 className="
text-4xl
font-black
">
Exam Countdown
</h1>


<input

type="date"

className="
border
p-4
rounded-xl
w-full
mt-8
"

id="examDate"

/>


<button

onClick={()=>{

const date =
(document.getElementById("examDate") as HTMLInputElement).value;


const today = new Date();

const exam = new Date(date);


const diff =
Math.ceil(
(exam.getTime()-today.getTime())
/
(1000*60*60*24)
);


setResult(
`${diff} days remaining`
);

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate

</button>


</>

)}

{active==="schoolAge" && (

<>

<h1 className="
text-4xl
font-black
">
Age for School Calculator
</h1>


<input

type="date"

className="
border
p-4
rounded-xl
w-full
mt-8
"

id="birthDate"

/>


<button

onClick={()=>{

const birth =
new Date(
(document.getElementById("birthDate") as HTMLInputElement).value
);


const today = new Date();


let age =
today.getFullYear()-birth.getFullYear();


const month =
today.getMonth()-birth.getMonth();


if(month<0){

age--;

}


setResult(
`School Age: ${age} years`
);

}}

className="
mt-5
bg-blue-600
text-white
px-8
py-3
rounded-xl
"

>

Calculate Age

</button>


</>

)}

{
result &&

<div className="
mt-8
bg-blue-50
p-5
rounded-2xl
text-2xl
font-bold
">

{result}

</div>

}


</main>


</div>

)

}