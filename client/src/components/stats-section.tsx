import { useQuery } from "@tanstack/react-query";

interface Stats {
  totalIssues: number;
  resolvedIssues: number;
  avgResolutionDays: number;
  totalUsers: number;
}

export default function StatsSection() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  if (isLoading) {
    return (
      <section className="py-20" data-testid="stats-section-loading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Real Impact, Real Numbers</h2>
            <p className="text-xl text-muted-foreground">Loading statistics...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20" data-testid="stats-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="stats-title">
            Real Impact, Real Numbers
          </h2>
          <p className="text-xl text-muted-foreground" data-testid="stats-description">
            See the difference we're making together across cities
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center" data-testid="stat-total-issues">
            <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
              {stats?.totalIssues ?? 0}
            </div>
            <div className="text-lg text-muted-foreground">Issues Reported</div>
          </div>
          <div className="text-center" data-testid="stat-cities-covered">
            <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
              25
            </div>
            <div className="text-lg text-muted-foreground">Cities Covered</div>
          </div>
          <div className="text-center" data-testid="stat-active-users">
            <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
              {stats?.totalUsers ?? 0}
            </div>
            <div className="text-lg text-muted-foreground">Active Users</div>
          </div>
          <div className="text-center" data-testid="stat-resolved-issues">
            <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
              {stats?.resolvedIssues ?? 0}
            </div>
            <div className="text-lg text-muted-foreground">Issues Resolved</div>
          </div>
        </div>
      </div>
    </section>
  );
}
