import { useAppwriteAuth } from "../context/AppwriteAuthContext";
import { Spinner } from "@nextui-org/spinner";
import AppwriteLogin from "../pages/AppwriteLogin";
import SubscriptionRequired from "../pages/SubscriptionRequired";

export default function ProtectedRoute({ children }) {
  const { user, loading, isSubscribed, getSubscriptionStatus } = useAppwriteAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner
          size="lg"
          label="Loading..."
          labelColor="warning"
          color="warning"
        />
      </div>
    );
  }

  // If user is not logged in, show login page
  if (!user) {
    return <AppwriteLogin />;
  }

  // If user is logged in but doesn't have active subscription
  if (!isSubscribed()) {
    const status = getSubscriptionStatus();
    if (status === 'expired' || status === 'none') {
      return <SubscriptionRequired />;
    }
  }

  // If user is logged in and has active subscription, show the protected content
  return children;
}
