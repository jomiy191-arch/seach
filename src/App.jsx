import { useEffect, useState, useRef } from "react";
import "aos/dist/aos.css";
import AOS from "aos";
import { FaHeart } from "react-icons/fa";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      easing: "ease-in-out",
      once: true,
      mirror: true,
    });

    fetch("https://randomuser.me/api/?results=15")
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.results.map((user, index) => ({
          id: index,
          name: user.name.first + " " + user.name.last,
          image: user.picture.large,
          createdAt: new Date().toISOString(),
        }));
        setUsers(formatted);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target.result;
        setUsers((prev) => [
          ...prev,
          {
            id: prev.length,
            name: file.name,
            image: base64,
            createdAt: new Date().toISOString(),
          },
        ]);
        setTimeout(() => AOS.refresh(), 100);
      };
      reader.readAsDataURL(file);
    });
  };

  const toggleLike = (id) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase())
  );

  const favoriteUsers = users.filter((user) => likedIds.includes(user.id));

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-slate-900 to-black p-5 sm:p-10 font-sans">

      {/* HEADER + SEARCH + ADD */}
      <h1 className="text-3xl sm:text-4xl md:text-5xl text-center text-white mb-6 sm:mb-10 font-bold">
        Users ({users.length})
      </h1>
      <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4 mb-8 sm:mb-10">
        <input
          type="text"
          placeholder="Search user..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 sm:px-6 py-2 sm:py-3 w-full sm:w-72 rounded-full outline-none border border-cyan-400 bg-slate-800 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 transition"
        />
        <button
          onClick={() => fileInputRef.current.click()}
          className="px-4 sm:px-6 py-2 sm:py-3 bg-cyan-500 text-black font-bold rounded-full hover:bg-cyan-400 transition w-full sm:w-auto"
        >
          Add Images
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {/* FAVORITES SECTION */}
      {favoriteUsers.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-cyan-400 mb-4 text-center">
            Favorites ({favoriteUsers.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {favoriteUsers.map((user) => (
              <div
                key={user.id}
                className="relative bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center text-white transform transition-all duration-500 shadow-lg hover:scale-105 cursor-pointer"
              >
                <img
                  src={user.image}
                  alt={user.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover mx-auto mb-2 border-4 border-cyan-400"
                />
                <h3 className="text-md sm:text-lg font-medium">{user.name}</h3>
                <button
                  onClick={() => toggleLike(user.id)}
                  className="absolute top-2 right-2 text-pink-500"
                >
                  <FaHeart />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ALL USERS SECTION */}
      {loading ? (
        <div className="flex justify-center items-center mt-20 gap-4">
          <div className="w-4 h-4 bg-cyan-400 rounded-full animate-bounce delay-0"></div>
          <div className="w-4 h-4 bg-purple-500 rounded-full animate-bounce delay-200"></div>
          <div className="w-4 h-4 bg-pink-500 rounded-full animate-bounce delay-400"></div>
        </div>
      ) : (
        <section>
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 text-center">
            All Users
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                data-aos="fade-up"
                className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center text-white
                           transform transition-all duration-500 shadow-lg hover:scale-105 overflow-hidden cursor-pointer"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 opacity-0 hover:opacity-30 transition-opacity duration-500 pointer-events-none"></div>

                {new Date() - new Date(user.createdAt) < 1000 * 60 * 60 * 24 && (
                  <span className="absolute top-2 left-2 bg-green-500 text-black px-2 py-1 rounded-full text-xs">
                    NEW
                  </span>
                )}

                <button
                  onClick={() => toggleLike(user.id)}
                  className={`absolute top-2 right-2 text-white hover:text-pink-500 transition`}
                >
                  <FaHeart className={likedIds.includes(user.id) ? "text-pink-500" : ""} />
                </button>

                <img
                  src={user.image}
                  alt={user.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover mx-auto mb-4 border-4 border-cyan-400"
                />
                <h3 className="text-md sm:text-lg md:text-xl font-medium transition-all duration-300 hover:text-cyan-400 hover:scale-105">
                  {user.name}
                </h3>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default App;