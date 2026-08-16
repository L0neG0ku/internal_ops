import Card from "../../components/ui/Card/Card.jsx";
import PageHeader from "../../components/ui/PageHeader/PageHeader.jsx";
import EmptyState from "../../components/ui/EmptyState/EmptyState.jsx";
import Button from "../../components/ui/Button/Button.jsx";

/** Placeholder for the sections that are still to be designed. */
export default function ComingSoon({ title, subtitle, icon }) {
  return (
    <div className="page">
      <PageHeader title={title} subtitle={subtitle} />
      <Card>
        <EmptyState
          icon={icon}
          title={`${title} is next up`}
          description="This section hasn't been built yet. The layout, filters and table components are ready to drop in as soon as the requirements are set."
          action={
            <Button variant="secondary" size="sm" icon="arrowRight">
              Back to dashboard
            </Button>
          }
        />
      </Card>
    </div>
  );
}
