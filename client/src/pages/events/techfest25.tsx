import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, Trophy, Clock, MapPin, Phone, Mail, User, GraduationCap, Building } from 'lucide-react';
import { TechfestSplineBackground } from '@/components/techfestsplinebackground';

interface TechfestEvent {
  id: string;
  name: string;
  description: string;
  category: string;
  rules: string[];
  prizes: string[];
  maxTeamSize: number;
  isTeamEvent: boolean;
  registrationFee: number;
  imageUrl?: string;
}

interface RegistrationForm {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  year: string;
  branch: string;
  events: string[];
  teamLeaderName?: string;
  teamMembers?: string;
}

const TechFest2025: React.FC = () => {
  const [events, setEvents] = useState<TechfestEvent[]>([]);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [registrationForm, setRegistrationForm] = useState<RegistrationForm>({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    year: '',
    branch: '',
    events: [],
  });

  // Fetch TechFest events
  useEffect(() => {
    fetchTechfestEvents();
  }, []);

  const fetchTechfestEvents = async () => {
    try {
      const response = await fetch('/api/techfest/events');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEventSelection = (eventId: string) => {
    setSelectedEvents(prev => 
      prev.includes(eventId) 
        ? prev.filter(id => id !== eventId)
        : [...prev, eventId]
    );
  };

  const calculateTotalFee = () => {
    return selectedEvents.reduce((total, eventId) => {
      const event = events.find(e => e.id === eventId);
      return total + (event?.registrationFee || 0);
    }, 0);
  };

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedEvents.length === 0) {
      alert('Please select at least one event');
      return;
    }

    try {
      const registrationData = {
        ...registrationForm,
        events: selectedEvents,
      };

      const response = await fetch('/api/techfest/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      if (response.ok) {
        alert('Registration successful! You will receive a confirmation email shortly.');
        setShowRegistrationForm(false);
        setSelectedEvents([]);
        setRegistrationForm({
          fullName: '',
          email: '',
          phone: '',
          college: '',
          year: '',
          branch: '',
          events: [],
        });
      } else {
        alert('Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed. Please try again.');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'quiz':
      case 'technical quiz':
        return '🧠';
      case 'debate':
        return '🗣️';
      case 'problem solving':
        return '💡';
      case 'design':
        return '🎨';
      case 'entrepreneurship':
        return '🚀';
      case 'ai/ml coding':
        return '🤖';
      case 'treasure hunt':
        return '🔍';
      default:
        return '⚡';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading TechFest 2025...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Spline 3D Background */}
      <TechfestSplineBackground className="opacity-30" />

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-6">
              TECHFEST 2025
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Join the most exciting technical festival of the year! Compete, innovate, and showcase your skills.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-gray-300">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>March 15-17, 2025</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                <span>Innovare Technical Club</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Events Section */}
      <section className="relative z-10 py-16">
        <div className="container mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl font-bold text-center text-white mb-12"
          >
            Competition Events
          </motion.h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 border transition-all duration-300 hover:shadow-2xl hover:scale-105 cursor-pointer ${
                  selectedEvents.includes(event.id)
                    ? 'border-cyan-400 shadow-cyan-400/20 shadow-lg'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
                onClick={() => handleEventSelection(event.id)}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-3xl">{getCategoryIcon(event.category)}</div>
                  <div className="text-right">
                    <span className="text-cyan-400 font-semibold">₹{event.registrationFee}</span>
                    <div className="text-sm text-gray-400">{event.category}</div>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{event.name}</h3>
                <p className="text-gray-300 mb-4 text-sm">{event.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Users className="w-4 h-4" />
                    <span>
                      {event.isTeamEvent 
                        ? `Team (Max ${event.maxTeamSize} members)`
                        : 'Individual'
                      }
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Prizes:</h4>
                  <div className="flex gap-1 text-xs">
                    {event.prizes.map((prize, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-1 rounded ${
                          idx === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                          idx === 1 ? 'bg-gray-500/20 text-gray-400' :
                          'bg-orange-500/20 text-orange-400'
                        }`}
                      >
                        {prize}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-gray-400">
                  <details>
                    <summary className="cursor-pointer text-cyan-400 hover:text-cyan-300">
                      View Rules
                    </summary>
                    <ul className="mt-2 space-y-1">
                      {event.rules.map((rule, idx) => (
                        <li key={idx}>• {rule}</li>
                      ))}
                    </ul>
                  </details>
                </div>

                {selectedEvents.includes(event.id) && (
                  <div className="mt-4 text-center">
                    <span className="bg-cyan-400 text-gray-900 px-3 py-1 rounded-full text-sm font-semibold">
                      Selected ✓
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Registration Summary */}
          {selectedEvents.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 border border-cyan-400/30 mb-8"
            >
              <h3 className="text-xl font-bold text-white mb-4">Registration Summary</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Selected Events:</h4>
                  {selectedEvents.map(eventId => {
                    const event = events.find(e => e.id === eventId);
                    return (
                      <div key={eventId} className="flex justify-between text-sm text-gray-400 mb-1">
                        <span>{event?.name}</span>
                        <span>₹{event?.registrationFee}</span>
                      </div>
                    );
                  })}
                </div>
                <div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-cyan-400">
                      Total: ₹{calculateTotalFee()}
                    </div>
                    <button
                      onClick={() => setShowRegistrationForm(true)}
                      className="mt-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
                    >
                      Proceed to Register
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Registration Form Modal */}
      {showRegistrationForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold text-white mb-6">TechFest 2025 Registration</h2>

            <form onSubmit={handleRegistration} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    <User className="inline w-4 h-4 mr-1" />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={registrationForm.fullName}
                    onChange={(e) => setRegistrationForm(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    <Mail className="inline w-4 h-4 mr-1" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={registrationForm.email}
                    onChange={(e) => setRegistrationForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    <Phone className="inline w-4 h-4 mr-1" />
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={registrationForm.phone}
                    onChange={(e) => setRegistrationForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    <Building className="inline w-4 h-4 mr-1" />
                    College/University *
                  </label>
                  <input
                    type="text"
                    required
                    value={registrationForm.college}
                    onChange={(e) => setRegistrationForm(prev => ({ ...prev, college: e.target.value }))}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                    placeholder="Your college name"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    <GraduationCap className="inline w-4 h-4 mr-1" />
                    Year of Study *
                  </label>
                  <select
                    required
                    value={registrationForm.year}
                    onChange={(e) => setRegistrationForm(prev => ({ ...prev, year: e.target.value }))}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="">Select Year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Masters">Masters</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Branch/Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={registrationForm.branch}
                    onChange={(e) => setRegistrationForm(prev => ({ ...prev, branch: e.target.value }))}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                    placeholder="e.g., Computer Science"
                  />
                </div>
              </div>

              {/* Team Events Fields */}
              {selectedEvents.some(eventId => {
                const event = events.find(e => e.id === eventId);
                return event?.isTeamEvent;
              }) && (
                <div className="space-y-4 border-t border-gray-600 pt-4">
                  <h3 className="text-lg font-semibold text-white">Team Information (for team events)</h3>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      Team Leader Name (if different)
                    </label>
                    <input
                      type="text"
                      value={registrationForm.teamLeaderName || ''}
                      onChange={(e) => setRegistrationForm(prev => ({ ...prev, teamLeaderName: e.target.value }))}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                      placeholder="Leave blank if you are the team leader"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      Team Members (comma-separated names)
                    </label>
                    <textarea
                      value={registrationForm.teamMembers || ''}
                      onChange={(e) => setRegistrationForm(prev => ({ ...prev, teamMembers: e.target.value }))}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-cyan-400 focus:outline-none h-20"
                      placeholder="Member 1, Member 2, Member 3..."
                    />
                  </div>
                </div>
              )}

              {/* Registration Summary */}
              <div className="border-t border-gray-600 pt-4">
                <h3 className="text-lg font-semibold text-white mb-2">Registration Summary</h3>
                {selectedEvents.map(eventId => {
                  const event = events.find(e => e.id === eventId);
                  return (
                    <div key={eventId} className="flex justify-between text-gray-300 mb-1">
                      <span>{event?.name}</span>
                      <span>₹{event?.registrationFee}</span>
                    </div>
                  );
                })}
                <div className="border-t border-gray-600 pt-2 mt-2">
                  <div className="flex justify-between text-xl font-bold text-cyan-400">
                    <span>Total Amount:</span>
                    <span>₹{calculateTotalFee()}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRegistrationForm(false)}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white py-3 rounded-lg font-semibold transition-all duration-300"
                >
                  Register Now
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Footer Info */}
      <section className="relative z-10 py-16 border-t border-gray-800">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-gray-300"
          >
            <h3 className="text-2xl font-bold text-white mb-4">Ready to Compete?</h3>
            <p className="mb-6">
              Join hundreds of talented participants from across the country in TechFest 2025.
              Showcase your skills, learn from the best, and win exciting prizes!
            </p>
            <div className="flex flex-wrap justify-center gap-8 text-sm">
              <div>
                <strong>Registration Deadline:</strong> March 10, 2025
              </div>
              <div>
                <strong>Event Dates:</strong> March 15-17, 2025
              </div>
              <div>
                <strong>Contact:</strong> techfest@innovare.club
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default TechFest2025;