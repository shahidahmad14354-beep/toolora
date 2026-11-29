"use client";

import { useState } from "react";
import { tools } from "@/data/tools";
import Link from "next/link";


export default function SearchTools(){


const [query,setQuery] = useState("");



const results = tools.filter((tool)=>

tool.name
.toLowerCase()
.includes(query.toLowerCase())

);



return (

<div className="max-w-2xl mx-auto relative">


<input

type="text"

placeholder="Search tools..."

value={query}

onChange={(e)=>setQuery(e.target.value)}

className="
w-full
p-5
rounded-2xl
border
shadow-lg
text-lg
outline-none
"

/>




{
query && (

<div className="
absolute
top-20
left-0
right-0
bg-white
rounded-2xl
shadow-xl
border
z-50
overflow-hidden
">


{

results.length > 0

?

results.map((tool)=>(


<Link

href={`/tools/${tool.slug}`}

key={tool.slug}

className="
block
p-5
hover:bg-slate-100
"

>


<h3 className="font-bold">

{tool.name}

</h3>


<p className="text-sm text-slate-500">

{tool.description}

</p>


</Link>


))

:

(

<div className="p-5 text-slate-500">

No tools found

</div>

)


}


</div>

)

}



</div>

)

}