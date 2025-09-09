import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, ThumbsUp, Calendar } from "lucide-react";
import { Link } from "wouter";
import type { IssueWithReporter } from "@shared/schema";

interface IssueCardProps {
  issue: IssueWithReporter;
}

const categoryColors = {
  pothole: "bg-red-100 text-red-700",
  streetlight: "bg-yellow-100 text-yellow-700",
  waste: "bg-green-100 text-green-700",
  drainage: "bg-blue-100 text-blue-700",
  road: "bg-orange-100 text-orange-700",
  other: "bg-gray-100 text-gray-700"
};

const statusColors = {
  reported: "bg-blue-100 text-blue-700",
  in_progress: "bg-yellow-100 text-yellow-700",
  resolved: "bg-green-100 text-green-700",
  closed: "bg-gray-100 text-gray-700"
};

export default function IssueCard({ issue }: IssueCardProps) {
  const formatDate = (date: string) => {
    const now = new Date();
    const issueDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - issueDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  return (
    <Card className="overflow-hidden hover-lift" data-testid={`issue-card-${issue.id}`}>
      {issue.imageUrl && (
        <img 
          src={issue.imageUrl} 
          alt={issue.title}
          className="w-full h-48 object-cover"
          data-testid={`issue-image-${issue.id}`}
        />
      )}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge 
            className={categoryColors[issue.category as keyof typeof categoryColors] || categoryColors.other}
            data-testid={`issue-category-${issue.id}`}
          >
            {issue.category}
          </Badge>
          <Badge 
            className={statusColors[issue.status as keyof typeof statusColors] || statusColors.reported}
            data-testid={`issue-status-${issue.id}`}
          >
            {issue.status.replace('_', ' ')}
          </Badge>
        </div>
        
        <h3 className="font-semibold mb-2" data-testid={`issue-title-${issue.id}`}>
          {issue.title}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid={`issue-description-${issue.id}`}>
          {issue.description}
        </p>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
          <div className="flex items-center" data-testid={`issue-location-${issue.id}`}>
            <MapPin className="h-4 w-4 mr-1" />
            <span>{issue.address}</span>
          </div>
          <div className="flex items-center" data-testid={`issue-date-${issue.id}`}>
            <Calendar className="h-4 w-4 mr-1" />
            <span>{formatDate(issue.createdAt.toString())}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-muted-foreground">
            <ThumbsUp className="h-4 w-4 mr-1" />
            <span data-testid={`issue-upvotes-${issue.id}`}>
              {issue.upvotes?.length || 0} upvotes
            </span>
          </div>
          <Link href={`/issues/${issue.id}`}>
            <Button variant="outline" size="sm" data-testid={`button-view-details-${issue.id}`}>
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
