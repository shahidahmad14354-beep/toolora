export default function Navbar() {
  return (
    <nav className="flex justify-between items-center px-8 py-5 bg-white shadow-sm">

      <div className="text-3xl font-bold text-blue-600">
        Toolora
      </div>

      <div className="hidden md:flex gap-8 text-slate-700">
        <a>Tools</a>
        <a>Categories</a>
        <a>Blog</a>
        <a>About</a>
      </div>

      <button className="bg-blue-600 text-white px-5 py-2 rounded-lg">
        Get Started
      </button>

    </nav>
  );
}