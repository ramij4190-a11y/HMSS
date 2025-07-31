import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hospital, Users, Calendar, FileText, Shield, Clock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Hospital className="text-white h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">MedPortal</h1>
                <p className="text-sm text-slate-500">Hospital Management System</p>
              </div>
            </div>
            
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Admin Login
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-slate-800 mb-6">
            Modern Hospital Management
            <span className="text-blue-600 block">Made Simple</span>
          </h2>
          <p className="text-xl text-slate-600 mb-8 leading-relaxed">
            Streamline your hospital operations with our comprehensive management portal. 
            Manage doctors, patients, appointments, and generate detailed reports all in one place.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => window.location.href = '/api/login'}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
            >
              Get Started
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-slate-300 text-slate-700 hover:bg-slate-50 px-8 py-3"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-slate-800 mb-4">
            Everything You Need to Manage Your Hospital
          </h3>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Our comprehensive platform provides all the tools necessary for efficient hospital administration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="text-blue-600 h-6 w-6" />
              </div>
              <CardTitle className="text-slate-800">Doctor Management</CardTitle>
              <CardDescription>
                Efficiently manage doctor profiles, specializations, schedules, and availability.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Add and edit doctor profiles</li>
                <li>• Track specializations and experience</li>
                <li>• Manage availability status</li>
                <li>• License and certification tracking</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="text-green-600 h-6 w-6" />
              </div>
              <CardTitle className="text-slate-800">Patient Records</CardTitle>
              <CardDescription>
                Comprehensive patient management with health status tracking and medical history.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Complete patient profiles</li>
                <li>• Medical history tracking</li>
                <li>• Health status monitoring</li>
                <li>• Emergency contact management</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                <Calendar className="text-yellow-600 h-6 w-6" />
              </div>
              <CardTitle className="text-slate-800">Appointment Scheduling</CardTitle>
              <CardDescription>
                Smart appointment scheduling with conflict detection and automated reminders.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Schedule and manage appointments</li>
                <li>• Real-time availability checking</li>
                <li>• Appointment status tracking</li>
                <li>• Automated conflict resolution</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <FileText className="text-red-600 h-6 w-6" />
              </div>
              <CardTitle className="text-slate-800">PDF Reports</CardTitle>
              <CardDescription>
                Generate comprehensive PDF reports with patient and doctor information.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Patient health reports</li>
                <li>• Doctor performance analytics</li>
                <li>• Appointment summaries</li>
                <li>• Custom report generation</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Shield className="text-purple-600 h-6 w-6" />
              </div>
              <CardTitle className="text-slate-800">Secure Access</CardTitle>
              <CardDescription>
                Enterprise-grade security with role-based access control and data protection.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Secure admin authentication</li>
                <li>• Data encryption at rest</li>
                <li>• Audit trail logging</li>
                <li>• HIPAA compliance ready</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <Clock className="text-indigo-600 h-6 w-6" />
              </div>
              <CardTitle className="text-slate-800">Real-time Updates</CardTitle>
              <CardDescription>
                Live dashboard updates with real-time synchronization across all devices.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Live dashboard metrics</li>
                <li>• Real-time notifications</li>
                <li>• Cross-device synchronization</li>
                <li>• Instant data updates</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <h3 className="text-3xl font-bold mb-4">
            Ready to Transform Your Hospital Management?
          </h3>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join hundreds of healthcare professionals who trust MedPortal for their daily operations.
          </p>
          
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-3"
          >
            Start Managing Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-300 py-12">
        <div className="container mx-auto px-6 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Hospital className="text-white h-4 w-4" />
            </div>
            <span className="text-lg font-semibold text-white">MedPortal</span>
          </div>
          <p className="text-slate-400">
            © 2024 MedPortal. All rights reserved. Built for modern healthcare management.
          </p>
        </div>
      </footer>
    </div>
  );
}
