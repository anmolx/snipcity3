import { Camera, MapPin, Users, Images, Brain, TrendingUp } from "lucide-react";

export default function FeaturesSection() {
  const features = [
    {
      icon: Camera,
      title: "Photo & Video Reports",
      description: "Upload clear photos or videos of issues with exact location data to help authorities take action."
    },
    {
      icon: MapPin,
      title: "GPS Location Tracking",
      description: "Automatically capture precise coordinates for accurate issue mapping and faster resolution."
    },
    {
      icon: Users,
      title: "Authority Tracking",
      description: "Tag responsible officials for accountability and transparency in issue resolution."
    },
    {
      icon: Images,
      title: "Public Gallery",
      description: "Browse all reported issues in your area and stay updated on community improvements."
    },
    {
      icon: Brain,
      title: "AI Categorization",
      description: "Smart automatic categorization of issues like potholes, waste, streetlights for efficient routing."
    },
    {
      icon: TrendingUp,
      title: "Real-time Tracking",
      description: "Monitor issue status from report to resolution with complete transparency."
    }
  ];

  return (
    <section className="py-20 bg-secondary/30" data-testid="features-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="features-title">
            Powerful Features for Maximum Impact
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto" data-testid="features-description">
            Everything you need to report, track, and resolve infrastructure issues in your community
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div key={index} className="bg-card rounded-2xl p-6 shadow-lg hover-lift" data-testid={`feature-card-${index}`}>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <IconComponent className="text-primary text-xl h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid={`feature-title-${index}`}>
                  {feature.title}
                </h3>
                <p className="text-muted-foreground" data-testid={`feature-description-${index}`}>
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
