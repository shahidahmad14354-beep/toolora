import { tools } from "@/data/tools";
import Link from "next/link";


export function generateStaticParams(){

return [

{category:"calculators"},
{category:"pdf"},
{category:"images"},
{category:"security"},
{category:"generators"}

];

}



export async function generateMetadata({

params,

}:{
params:Promise<{category:string}>
}){


const {category}=await params;


return {

title:
`${category} Tools - Free Online Tools | Toolora`,

description:
`Use free ${category} tools online with Toolora. Fast, simple and easy tools.`

};

}





export default async function CategoryPage({

params,

}:{
params:Promise<{category:string}>
}){


const {category}=await params;



const categoryTools = tools.filter(

(tool)=>tool.category===category

);



return (

<main className="min-h-screen bg-slate-50">


{/* Hero */}

<section className="text-center py-20 px-6">


<h1 className="
text-5xl
md:text-6xl
font-black
text-slate-900
capitalize
">

{category} Tools

</h1>


<p className="
mt-5
text-xl
text-slate-600
max-w-2xl
mx-auto
">

Free online {category} tools designed to make
your daily tasks faster and easier.

</p>


</section>





{/* Tools */}


<section className="
max-w-6xl
mx-auto
px-6
pb-20
">


<h2 className="
text-3xl
font-bold
mb-8
">

Popular {category} Tools

</h2>



<div className="
grid
md:grid-cols-3
gap-6
">


{

categoryTools.map((tool)=>(


<Link

href={`/tools/${tool.slug}`}

key={tool.slug}

className="
bg-white
p-7
rounded-2xl
shadow-sm
hover:shadow-xl
transition
"


>


<div className="
w-12
h-12
bg-blue-100
rounded-xl
flex
items-center
justify-center
mb-5
">

🛠️

</div>



<h3 className="
text-xl
font-bold
">

{tool.name}

</h3>


<p className="
mt-3
text-slate-500
">

{tool.description}

</p>



<button className="
mt-5
text-blue-600
font-bold
">

Use Tool →

</button>



</Link>


))

}


</div>


</section>







{/* SEO Content */}


<section className="
bg-white
py-16
px-6
">


<div className="
max-w-4xl
mx-auto
">


<h2 className="
text-3xl
font-bold
">

Why Use Toolora Calculators?

</h2>


<p className="
mt-5
text-slate-600
leading-8
">


Toolora provides free online calculators that help
you solve everyday calculations quickly.
Our tools are designed to be simple, accurate,
and available on every device.


</p>


</div>


</section>






{/* FAQ */}


<section className="
max-w-4xl
mx-auto
py-16
px-6
">


<h2 className="
text-3xl
font-bold
">

Frequently Asked Questions

</h2>



<div className="
mt-6
space-y-4
">


<div className="
bg-white
rounded-xl
p-6
shadow
">

<h3 className="font-bold">

Are Toolora calculators free?

</h3>


<p className="mt-2 text-slate-600">

Yes, all Toolora calculators are free to use.

</p>


</div>




<div className="
bg-white
rounded-xl
p-6
shadow
">

<h3 className="font-bold">

Can I use Toolora on mobile?

</h3>


<p className="mt-2 text-slate-600">

Yes, Toolora works on phones, tablets and computers.

</p>


</div>



</div>


</section>




</main>

)

}