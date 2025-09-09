import Navigation from "@/components/navigation";
import IssueForm from "@/components/issue-form";

export default function ReportIssue() {
  return (
    <div className="min-h-screen bg-background" data-testid="report-issue-page">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="report-title">
            Report a Civic Issue
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="report-description">
            Help improve your community by reporting infrastructure problems. 
            Our system will automatically route your report to the appropriate authorities.
          </p>
        </div>
        <IssueForm />
      </div>
    </div>
  );
}
