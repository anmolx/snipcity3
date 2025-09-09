import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import FeaturesSection from "@/components/features-section";
import StatsSection from "@/components/stats-section";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import snapCityLogo from "@assets/image_1757415436707.png";

export default function Home() {
  return (
    <div className="min-h-screen bg-background" data-testid="home-page">
      <Navigation />
      <HeroSection />
      <FeaturesSection />
      
      {/* Reporting Process Section */}
      <section className="py-20" data-testid="process-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="process-title">
              Simple 4-Step Reporting Process
            </h2>
            <p className="text-xl text-muted-foreground" data-testid="process-description">
              Report civic issues in minutes with our streamlined process
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: 1, title: "Take Photo", description: "Capture clear images of the civic issue" },
              { step: 2, title: "Add Details", description: "Provide description and category information" },
              { step: 3, title: "Set Location", description: "Mark precise location on interactive map" },
              { step: 4, title: "Track Progress", description: "Monitor resolution status and updates" }
            ].map((item) => (
              <div key={item.step} className="text-center" data-testid={`process-step-${item.step}`}>
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2" data-testid={`process-step-title-${item.step}`}>
                  {item.title}
                </h3>
                <p className="text-muted-foreground" data-testid={`process-step-description-${item.step}`}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <StatsSection />

      {/* Call to Action */}
      <section className="gradient-bg text-white py-20" data-testid="cta-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="cta-title">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8 opacity-90" data-testid="cta-description">
            Join thousands of citizens working together to build better infrastructure. Every report matters, every voice counts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/report">
              <Button className="bg-white text-primary px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-colors hover-lift" data-testid="button-start-reporting">
                Start Reporting Today
              </Button>
            </Link>
            <Link href="/gallery">
              <Button 
                variant="outline" 
                className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-primary transition-colors hover-lift bg-transparent"
                data-testid="button-explore-reports"
              >
                Explore Reports
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12" data-testid="footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <img 
                  src={snapCityLogo} 
                  alt="SnapCity" 
                  className="h-10 w-auto filter invert"
                />
              </div>
              <p className="text-background/70 mb-4 max-w-md">
                Empowering communities through transparent civic issue reporting and resolution. Making cities better, one report at a time.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/report" className="text-background/70 hover:text-background transition-colors">Report Issue</Link></li>
                <li><Link href="/map" className="text-background/70 hover:text-background transition-colors">View Map</Link></li>
                <li><Link href="/gallery" className="text-background/70 hover:text-background transition-colors">Gallery</Link></li>
                <li><Link href="/admin" className="text-background/70 hover:text-background transition-colors">Admin</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-background/70 hover:text-background transition-colors">Help Center</a></li>
                <li><a href="#" className="text-background/70 hover:text-background transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-background/70 hover:text-background transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-background/70 hover:text-background transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-background/20 mt-8 pt-8 text-center">
            <p className="text-background/70">© 2024 SnapCity. All rights reserved. Made with ❤️ for better communities.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
