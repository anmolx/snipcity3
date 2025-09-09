import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, User } from "lucide-react";
import type { IssueWithReporter } from "@shared/schema";

export default function MapView() {
  const { data: issues, isLoading } = useQuery<IssueWithReporter[]>({
    queryKey: ["/api/issues"],
  });

  if (isLoading) {
    return (
      <div className="w-full h-96 flex items-center justify-center" data-testid="map-loading">
        <p>Loading map...</p>
      </div>
    );
  }

  // Simple map placeholder - in a real app, this would be integrated with a mapping library
  return (
    <div className="space-y-6" data-testid="map-view">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Interactive Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300" data-testid="map-placeholder">
            <div className="text-center">
              <MapPin className="h-12 w-12 mx-auto text-gray-400 mb-2" />
              <p className="text-gray-500">Interactive map will be displayed here</p>
              <p className="text-sm text-gray-400">Showing {issues?.length ?? 0} reported issues</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issues List */}
      <div className="grid gap-4" data-testid="issues-list">
        <h3 className="text-lg font-semibold">Recent Issues</h3>
        {issues?.slice(0, 5).map((issue) => (
          <Card key={issue.id} className="hover-lift" data-testid={`map-issue-${issue.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium" data-testid={`map-issue-title-${issue.id}`}>
                  {issue.title}
                </h4>
                <Badge variant="outline" data-testid={`map-issue-category-${issue.id}`}>
                  {issue.category}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid={`map-issue-description-${issue.id}`}>
                {issue.description}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span data-testid={`map-issue-location-${issue.id}`}>
                    {issue.address}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span data-testid={`map-issue-reporter-${issue.id}`}>
                    {issue.reporter.username}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span data-testid={`map-issue-date-${issue.id}`}>
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
