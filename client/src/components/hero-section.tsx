import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Camera, Map } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface Stats {
  totalIssues: number;
  resolvedIssues: number;
  avgResolutionDays: number;
  totalUsers: number;
}

export default function HeroSection() {
  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  return (
    <section className="hero-gradient text-white py-20 lg:py-32" data-testid="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
            Report. Track. Resolve.
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-90" data-testid="hero-description">
            Help improve your community by reporting civic issues. Our AI-powered system automatically categorizes and routes your reports to the right authorities.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Link href="/report">
              <Button className="bg-white text-primary px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-colors hover-lift" data-testid="button-report-hero">
                <Camera className="mr-2 h-5 w-5" />
                Report an Issue
              </Button>
            </Link>
            <Link href="/map">
              <Button 
                variant="outline" 
                className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-primary transition-colors hover-lift bg-transparent"
                data-testid="button-view-map-hero"
              >
                <Map className="mr-2 h-5 w-5" />
                View Map
              </Button>
            </Link>
          </div>
          
          {/* Statistics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto" data-testid="stats-dashboard">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2" data-testid="stat-issues-reported">
                {stats?.totalIssues ?? 0}
              </div>
              <div className="text-lg opacity-90">Issues Reported</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2" data-testid="stat-issues-resolved">
                {stats?.resolvedIssues ?? 0}
              </div>
              <div className="text-lg opacity-90">Issues Resolved</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2" data-testid="stat-avg-days-resolve">
                {stats?.avgResolutionDays ?? 0}
              </div>
              <div className="text-lg opacity-90">Avg. Days to Resolve</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
