import { Link } from 'react-router-dom';
import { FiCalendar, FiFileText, FiShield, FiUsers, FiClock, FiBell } from 'react-icons/fi';

const features = [
  { icon: FiCalendar, title: 'Online Booking', desc: 'Book appointments with doctors anytime, anywhere' },
  { icon: FiFileText, title: 'Digital Health Records', desc: 'Access your medical history, prescriptions, and reports' },
  { icon: FiShield, title: 'Secure & Private', desc: 'Your health data is encrypted and protected' },
  { icon: FiUsers, title: 'Find Specialists', desc: 'Search doctors by specialty, location, and availability' },
  { icon: FiClock, title: 'Real-time Availability', desc: 'See live doctor schedules and available slots' },
  { icon: FiBell, title: 'Smart Notifications', desc: 'Get email reminders for appointments and updates' },
];

const Home = () => (
  <div>
    {/* Hero */}
    <section className="bg-gradient-to-br from-sky-600 to-sky-800 text-white">
      <div className="max-w-7xl mx-auto px-4 py-20 sm:py-28 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold mb-6">
          Smart Healthcare<br />Appointment System
        </h1>
        <p className="text-sky-100 text-lg max-w-2xl mx-auto mb-8">
          Book appointments, manage health records, and connect with doctors — all in one place.
          Designed for patients, doctors, and administrators.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/register" className="bg-white text-sky-700 px-6 py-3 rounded-lg font-medium hover:bg-sky-50 transition">
            Get Started
          </Link>
          <Link to="/login" className="border border-white/30 text-white px-6 py-3 rounded-lg font-medium hover:bg-white/10 transition">
            Sign In
          </Link>
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="max-w-7xl mx-auto px-4 py-16">
      <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Everything You Need</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition">
            <div className="w-12 h-12 bg-sky-50 rounded-xl flex items-center justify-center mb-4">
              <f.icon className="text-sky-600" size={24} />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="bg-gray-900 text-white py-16">
      <div className="max-w-3xl mx-auto text-center px-4">
        <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
        <p className="text-gray-400 mb-8">Join thousands of patients and doctors using our platform.</p>
        <Link to="/register" className="bg-sky-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-sky-700 transition">
          Create Your Account
        </Link>
      </div>
    </section>

    {/* Footer */}
    <footer className="bg-white border-t border-gray-200 py-8">
      <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
        <p>HealthCare Appointment System</p>
      </div>
    </footer>
  </div>
);

export default Home;
