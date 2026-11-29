type Props = {
 name:string;
 description:string;
};


export default function ToolCard({name,description}:Props){

return(

<div className="
bg-white
rounded-2xl
p-7
shadow-sm
hover:shadow-xl
transition
border
hover:-translate-y-1
">


<div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-5">

🛠️

</div>


<h3 className="text-2xl font-bold">

{name}

</h3>


<p className="mt-3 text-slate-500">

{description}

</p>


<button className="mt-6 text-blue-600 font-bold">

Open Tool →

</button>


</div>

)

}