import Navigation from "@/components/navigation";
import MapView from "@/components/map-view";

export default function Map() {
  return (
    <div className="min-h-screen bg-background" data-testid="map-page">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="map-title">
            Issue Map
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="map-description">
            Explore reported civic issues in your area. Click on markers to view details and track resolution progress.
          </p>
        </div>
        <MapView />
      </div>
    </div>
  );
}
