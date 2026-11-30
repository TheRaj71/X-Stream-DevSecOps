import { Card, CardBody } from "@nextui-org/card";
import { Button } from "@nextui-org/button";
import { useAppwriteAuth } from "../context/AppwriteAuthContext";
import logo from "../assets/images/logo.png";

export default function SubscriptionRequired() {
  const { user, subscription, logout } = useAppwriteAuth();

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = () => {
    switch (subscription?.type) {
      case 'expired':
        return 'text-red-500';
      case 'none':
        return 'text-gray-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusText = () => {
    switch (subscription?.type) {
      case 'expired':
        return 'Subscription Expired';
      case 'none':
        return 'No Active Subscription';
      default:
        return 'Subscription Required';
    }
  };

  return (
    <div className="flex flex-col w-full h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <img src={logo} alt="Logo" className="w-52 mb-8" />
      
      <Card className="max-w-full w-[420px] shadow-lg">
        <CardBody className="p-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Access Restricted</h1>
            <p className="text-gray-600">Premium subscription required to access content</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-3 text-gray-700">Account Information</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${getStatusColor()}`}>
                  {getStatusText()}
                </span>
              </div>
              {subscription?.expiryDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Expired On:</span>
                  <span className="font-medium text-red-500">
                    {formatDate(subscription.expiryDate)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-2 text-blue-800">Get Access</h3>
            <p className="text-blue-700 text-sm mb-3">
              Contact our administrator to activate your subscription and gain access to premium content.
            </p>
            <div className="text-sm text-blue-600">
              <p>• Premium movies and TV shows</p>
              <p>• High-quality streaming</p>
              <p>• Ad-free experience</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              color="danger"
              variant="bordered"
              onPress={logout}
              className="flex-1"
            >
              Logout
            </Button>
            <Button
              color="primary"
              className="flex-1"
              onPress={() => window.location.href = 'mailto:admin@xstream.com?subject=Subscription Request'}
            >
              Contact Admin
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
