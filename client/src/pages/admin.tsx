import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Settings, BarChart3, Users, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { IssueWithReporter } from "@shared/schema";

interface Stats {
  totalIssues: number;
  resolvedIssues: number;
  avgResolutionDays: number;
  totalUsers: number;
}

export default function Admin() {
  const [selectedIssue, setSelectedIssue] = useState<IssueWithReporter | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [updateMessage, setUpdateMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: issues, isLoading } = useQuery<IssueWithReporter[]>({
    queryKey: ["/api/issues"],
  });

  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const updateIssueMutation = useMutation({
    mutationFn: async ({ issueId, status, message }: { issueId: string; status: string; message: string }) => {
      return apiRequest("PATCH", `/api/issues/${issueId}`, {
        status,
        message,
        userId: "admin", // In real app, this would come from auth
        previousStatus: selectedIssue?.status,
      });
    },
    onSuccess: () => {
      toast({
        title: "Issue updated successfully",
        description: "The issue status has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      setSelectedIssue(null);
      setNewStatus("");
      setUpdateMessage("");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update issue status.",
        variant: "destructive",
      });
    },
  });

  const handleUpdateIssue = () => {
    if (!selectedIssue || !newStatus) return;
    
    updateIssueMutation.mutate({
      issueId: selectedIssue.id,
      status: newStatus,
      message: updateMessage,
    });
  };

  const statusOptions = [
    { value: "reported", label: "Reported", color: "bg-blue-100 text-blue-700" },
    { value: "in_progress", label: "In Progress", color: "bg-yellow-100 text-yellow-700" },
    { value: "resolved", label: "Resolved", color: "bg-green-100 text-green-700" },
    { value: "closed", label: "Closed", color: "bg-gray-100 text-gray-700" },
  ];

  const getStatusColor = (status: string) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option?.color || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-background" data-testid="admin-page">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="admin-title">
            Admin Dashboard
          </h1>
          <p className="text-xl text-muted-foreground" data-testid="admin-description">
            Manage civic issue reports and track resolution progress.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8" data-testid="admin-stats">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-total-reports">
                    {stats?.totalIssues ?? 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Reports</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-in-progress">
                    {issues?.filter((issue) => issue.status === 'in_progress').length ?? 0}
                  </p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-resolved">
                    {stats?.resolvedIssues ?? 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Resolved</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold" data-testid="stat-total-users">
                    {stats?.totalUsers ?? 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Issues List */}
        <Card data-testid="issues-management">
          <CardHeader>
            <CardTitle>Issue Management</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-center py-8 text-muted-foreground" data-testid="admin-loading">
                Loading issues...
              </p>
            ) : (
              <div className="space-y-4">
                {issues?.map((issue) => (
                  <div 
                    key={issue.id} 
                    className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                    data-testid={`admin-issue-${issue.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold" data-testid={`admin-issue-title-${issue.id}`}>
                            {issue.title}
                          </h3>
                          <Badge className={getStatusColor(issue.status)} data-testid={`admin-issue-status-${issue.id}`}>
                            {issue.status.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline" data-testid={`admin-issue-category-${issue.id}`}>
                            {issue.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2" data-testid={`admin-issue-description-${issue.id}`}>
                          {issue.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span data-testid={`admin-issue-reporter-${issue.id}`}>
                            Reporter: {issue.reporter.username}
                          </span>
                          <span data-testid={`admin-issue-location-${issue.id}`}>
                            Location: {issue.address}
                          </span>
                          <span data-testid={`admin-issue-date-${issue.id}`}>
                            Reported: {new Date(issue.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedIssue(issue)}
                            data-testid={`button-update-issue-${issue.id}`}
                          >
                            Update Status
                          </Button>
                        </DialogTrigger>
                        <DialogContent data-testid="update-issue-dialog">
                          <DialogHeader>
                            <DialogTitle>Update Issue Status</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="status">New Status</Label>
                              <Select value={newStatus} onValueChange={setNewStatus}>
                                <SelectTrigger data-testid="select-new-status">
                                  <SelectValue placeholder="Select new status" />
                                </SelectTrigger>
                                <SelectContent>
                                  {statusOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                      {option.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <div>
                              <Label htmlFor="message">Update Message (Optional)</Label>
                              <Textarea
                                id="message"
                                placeholder="Add a message about this status update..."
                                value={updateMessage}
                                onChange={(e) => setUpdateMessage(e.target.value)}
                                data-testid="input-update-message"
                              />
                            </div>
                            
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setSelectedIssue(null);
                                  setNewStatus("");
                                  setUpdateMessage("");
                                }}
                                data-testid="button-cancel-update"
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={handleUpdateIssue}
                                disabled={!newStatus || updateIssueMutation.isPending}
                                data-testid="button-confirm-update"
                              >
                                {updateIssueMutation.isPending ? "Updating..." : "Update Issue"}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
