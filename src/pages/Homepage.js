import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { GiHamburgerMenu } from "react-icons/gi"; // Import hamburger icon

const Homepage = () => {
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State to handle mobile menu

  // Simulated loading timeout
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Slideshow functionality
  const slides = [
    "https://via.placeholder.com/1920x1080/1e90ff/ffffff?text=Empowering+Education",
    "https://via.placeholder.com/1920x1080/4caf50/ffffff?text=Seamless+Learning",
    "https://via.placeholder.com/1920x1080/f44336/ffffff?text=Collaboration+Redefined",
  ];

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Change slides every 5 seconds

    return () => clearInterval(slideTimer);
  }, []);

  // Loader with letter animation
  if (loading) {
    return (
      <div className="bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="flex space-x-2">
          {["E", "d", "u", "l", "u", "m"].map((letter, index) => (
            <span
              key={index}
              className="text-6xl font-bold text-blue-600 animate-bounce"
              style={{
                animationDelay: `${index * 0.2}s`,
                animationDuration: "1.5s",
              }}
            >
              {letter}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col text-white"
      style={{
        backgroundImage: `url(${slides[currentSlide]})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        transition: "background-image 1s ease-in-out",
      }}
    >
      {/* Navbar */}
      <header className="w-full bg-opacity-70 bg-black fixed top-0 left-0 shadow-md">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
          <h1 className="text-2xl font-bold text-blue-400">Edulum</h1>
          <nav className="hidden md:flex space-x-6">
            <Link to="/" className="hover:text-blue-400">
              Home
            </Link>
            <Link to="/pricing" className="hover:text-blue-400">
              Pricing
            </Link>
            <Link to="/about" className="hover:text-blue-400">
              About
            </Link>
            <Link to="/contact" className="hover:text-blue-400">
              Contact
            </Link>
          </nav>

          {/* Mobile Menu Icon */}
          <div className="md:hidden">
            <button
              className="text-blue-400"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} // Toggle the mobile menu
            >
              <GiHamburgerMenu size={30} />
            </button>
          </div>
        </div>

        {/* Mobile Menu - Dropdown */}
        {isMobileMenuOpen && (
          <div className="absolute top-16 left-0 w-full bg-black bg-opacity-80 text-white md:hidden">
            <nav className="flex flex-col items-center space-y-4 py-4">
              <Link
                to="/"
                className="hover:text-blue-400"
                onClick={() => setIsMobileMenuOpen(false)} // Close menu after clicking
              >
                Home
              </Link>
              <Link
                to="/pricing"
                className="hover:text-blue-400"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Pricing
              </Link>
              <Link
                to="/about"
                className="hover:text-blue-400"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                to="/contact"
                className="hover:text-blue-400"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Contact
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-4xl font-bold mb-4 drop-shadow-lg">
          Empowering Education Through Technology
        </h2>
        <p className="text-lg mb-8 max-w-xl drop-shadow-md">
          Edulum provides educators, students, and families with powerful tools
          to access and manage academic performance, collaborate effectively,
          and achieve success.
        </p>
        <div className="space-x-4">
          <Link
            to="/select-account"
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition shadow-md"
          >
            Get Started
          </Link>
          <a
            href="#features"
            className="px-6 py-3 bg-gray-200 text-gray-800 font-medium rounded-md hover:bg-gray-300 transition shadow-md"
          >
            Learn More
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-gray-900 py-6 text-center">
        <div className="max-w-6xl mx-auto text-gray-400">
          &copy; {new Date().getFullYear()} Edulum. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Homepage;
