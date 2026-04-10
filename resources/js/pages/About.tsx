import PublicLayout from "@/layouts/PublicLayout";
import { Head } from '@inertiajs/react'

export default function About() {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-6 py-16">
 <Head title="About" /> 
        {/* TITLE */}
        <h1 className="text-4xl font-bold mb-6 text-center">
          About KindPlate
        </h1>

        {/* INTRO */}
        <p className="text-lg text-gray-700 mb-6 text-center">
          Founded in 2020, KindPlate started with a simple intention —
          to combine business with humanity by helping those in need
          through every meal ordered.
        </p>

        {/* STORY */}
        <div className="bg-white shadow-md rounded-2xl p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Our Story</h2>

          <p className="text-gray-700 leading-relaxed mb-4">
            KindPlate was built with the vision of creating a platform where
            food delivery is not just about eating, but about giving.
            Every order placed contributes toward providing meals for
            underprivileged people.
          </p>

          <p className="text-gray-700 leading-relaxed">
            Since 2020, we have been committed to building a system where
            technology and compassion work together to support health,
            nutrition, and community well-being.
          </p>
        </div>

        {/* MISSION */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">

          <div className="bg-gray-50 p-6 rounded-2xl shadow">
            <h3 className="text-xl font-semibold mb-3">Our Mission</h3>
            <p className="text-gray-700">
              To provide affordable meals while ensuring that every purchase
              contributes to feeding someone in need.
            </p>
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl shadow">
            <h3 className="text-xl font-semibold mb-3">Our Vision</h3>
            <p className="text-gray-700">
              A world where no one sleeps hungry, and every business helps
              improve society.
            </p>
          </div>

        </div>

        {/* IMPACT */}
        <div className="bg-black text-white p-8 rounded-2xl text-center mb-8">
          <h2 className="text-2xl font-semibold mb-3">
            Every Order Makes an Impact
          </h2>
          <p className="text-gray-300">
            A portion of every purchase is used to provide meals and
            support health programs for people in need.
          </p>
        </div>

        {/* VALUES */}
        <div className="bg-white shadow-md rounded-2xl p-8">
          <h2 className="text-2xl font-semibold mb-4">Our Values</h2>

          <ul className="space-y-3 text-gray-700">
            <li>❤️ Compassion for people in need</li>
            <li>🍲 Healthy and quality food</li>
            <li>🌍 Community-driven growth</li>
            <li>🤝 Transparency in giving</li>
            <li>💡 Innovation with purpose</li>
          </ul>
        </div>

      </div>
    </PublicLayout>
  );
}